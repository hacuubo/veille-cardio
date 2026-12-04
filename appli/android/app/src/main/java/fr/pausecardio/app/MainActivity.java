package fr.pausecardio.app;

import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.pm.PackageInfoCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.ScriptHandler;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.Iterator;
import java.util.Locale;
import java.util.Set;

/**
 * Écran principal de Pause Cardio sur Android — le pendant de PauseCardioViewController (iPhone).
 *
 * L'appli affiche https://pausecardio.fr sans modifier le site. Ce code natif :
 *  1. glisse dans la page les réglages propres à l'appli (public/appli.js) ;
 *  2. donne à la page la hauteur des barres du système (heure et batterie en haut, gestes en bas) ;
 *  3. applique le thème clair ou sombre choisi dans Réglages › Apparence ;
 *  4. garde une copie des choix du lecteur (favoris, lus…) dans les réglages de l'appli ;
 *  5. la lecture sans réseau : une copie du site est gardée sur le téléphone à chaque ouverture
 *     réussie, et affichée à la place de la page « pas de connexion » ;
 *  6. le bouton retour d'Android referme d'abord la fiche ou la feuille ouverte.
 * Rien ne quitte le téléphone.
 */
public class MainActivity extends BridgeActivity {

    private static final String SITE = "https://pausecardio.fr/";
    private static final Set<String> ORIGINE = Collections.singleton("https://pausecardio.fr");

    private String scriptAppli;
    private int haut = 0, bas = 0;
    private boolean copieAffichee = false;
    private ScriptHandler scriptMarges;

    private SharedPreferences reglages() { return getSharedPreferences("pausecardio", MODE_PRIVATE); }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        appliquerTheme();
        super.onCreate(savedInstanceState);

        WebView vue = getBridge().getWebView();
        int fond = estNuit() ? Color.rgb(0x0d, 0x0d, 0x0d) : Color.rgb(0xf9, 0xf9, 0xf7);
        vue.setBackgroundColor(fond);
        getWindow().getDecorView().setBackgroundColor(fond);
        barresSysteme();

        scriptAppli = lireAsset("public/appli.js");

        // Messages de la page vers le code natif (choix du lecteur, thème), seulement depuis le site
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(vue, "PcNatif", ORIGINE, (v, message, origine, cadrePrincipal, reponse) -> {
                if (!cadrePrincipal || message.getData() == null) return;
                recevoir(message.getData());
            });
        }

        // Réglages glissés avant le site (comme les WKUserScript sur iPhone)
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(vue, preambule() + "\n" + (scriptAppli != null ? scriptAppli : ""), ORIGINE);
        }

        // Filet de sécurité à la fin de chaque chargement (appli.js ne s'applique qu'une fois)
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView v) { apresChargement(v); }
        });

        // Hauteur des barres du système, transmise à la page (--pc-haut-natif, --pc-bas-natif)
        ViewCompat.setOnApplyWindowInsetsListener(vue, (v, encarts) -> {
            Insets i = encarts.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            float d = getResources().getDisplayMetrics().density;
            int h = Math.round(i.top / d), b = Math.round(i.bottom / d);
            if (h != haut || b != bas) { haut = h; bas = b; envoyerMarges(true); }
            return encarts;
        });

        // Bouton retour : la page referme d'abord ce qui est ouvert (fiche, feuille, liste)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge().getWebView();
                w.evaluateJavascript("(window.__pcRetour && window.__pcRetour()) ? 1 : 0", r -> {
                    if ("1".equals(r)) return;
                    if (w.canGoBack()) { w.goBack(); return; }
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                });
            }
        });
    }

    // ---------- réglages glissés dans la page ----------

    private String preambule() {
        boolean push = getResources().getIdentifier("google_app_id", "string", getPackageName()) != 0;
        String version = "";
        try {
            PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
            version = p.versionName + " (" + PackageInfoCompat.getLongVersionCode(p) + ")";
        } catch (Exception ignore) {}
        String theme = reglages().getString("pcTheme", "auto");
        if (!"clair".equals(theme) && !"sombre".equals(theme)) theme = "auto";
        StringBuilder s = new StringBuilder();
        s.append("window.__pcPlateforme='android';window.__pcPushConfig=").append(push).append(';');
        s.append("window.__pcVersion=").append(JSONObject.quote(version)).append(';');
        s.append("window.__pcTheme='").append(theme).append("';");
        // remise en place des choix du lecteur si le stockage de la page a été vidé
        String copie = reglages().getString("pcSauvegarde", null);
        if (copie != null && copie.startsWith("{")) {
            s.append("(function(){if(location.hostname!=='pausecardio.fr')return;try{var s=").append(copie)
             .append(";for(var k in s){if(localStorage.getItem(k)===null)localStorage.setItem(k,s[k]);}}catch(e){}})();");
        }
        return s.toString();
    }

    private void apresChargement(WebView v) {
        String url = v.getUrl();
        if (url == null) return;
        if (url.contains("hors-ligne.html")) { afficherCopie(v); return; }
        if (!url.startsWith(SITE)) return;
        envoyerMarges(false);
        if (scriptAppli != null) v.evaluateJavascript(preambule() + "\n" + scriptAppli, null);
        v.evaluateJavascript("window.__pcHorsLigne !== undefined ? 1 : 0", r -> {
            copieAffichee = "1".equals(r);
            if (!copieAffichee) garderCopie();
        });
    }

    private void envoyerMarges(boolean pourLaSuite) {
        if (haut <= 0 && bas <= 0) return;
        String js = "(function(){window.__pcHautNatif=" + haut + ";window.__pcBasNatif=" + bas + ";var r=document.documentElement;"
            + "if(r){r.style.setProperty('--pc-haut-natif','" + haut + "px');r.style.setProperty('--pc-bas-natif','" + bas + "px');}})();";
        WebView vue = getBridge().getWebView();
        vue.evaluateJavascript(js, null);
        if (pourLaSuite && WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            if (scriptMarges != null) scriptMarges.remove();
            scriptMarges = WebViewCompat.addDocumentStartJavaScript(vue, js, ORIGINE);
        }
    }

    private void recevoir(String texte) {
        try {
            JSONObject m = new JSONObject(texte);
            String type = m.optString("type");
            if ("pcSauvegarde".equals(type)) {
                JSONObject donnees = m.optJSONObject("valeur");
                if (donnees == null) return;
                JSONObject propre = new JSONObject();
                for (Iterator<String> it = donnees.keys(); it.hasNext(); ) {
                    String cle = it.next();
                    Object val = donnees.opt(cle);
                    if (cle.startsWith("pc-") && cle.length() < 64 && val instanceof String && ((String) val).length() < 200_000) propre.put(cle, val);
                }
                reglages().edit().putString("pcSauvegarde", propre.toString()).apply();
            } else if ("pcTheme".equals(type)) {
                String t = m.optString("valeur");
                if (!"auto".equals(t) && !"clair".equals(t) && !"sombre".equals(t)) return;
                reglages().edit().putString("pcTheme", t).apply();
                runOnUiThread(this::appliquerTheme);
            }
        } catch (Exception ignore) {}
    }

    // ---------- thème ----------

    private void appliquerTheme() {
        String t = reglages().getString("pcTheme", "auto");
        int mode = "clair".equals(t) ? AppCompatDelegate.MODE_NIGHT_NO
            : "sombre".equals(t) ? AppCompatDelegate.MODE_NIGHT_YES
            : AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
        // change de thème : Android reconstruit l'écran, la page se recharge dans le bon thème
        if (AppCompatDelegate.getDefaultNightMode() != mode) AppCompatDelegate.setDefaultNightMode(mode);
    }

    private boolean estNuit() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    // Page affichée sous les barres du système, icônes de l'heure et de la batterie lisibles
    private void barresSysteme() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setAppearanceLightStatusBars(!estNuit());
        c.setAppearanceLightNavigationBars(!estNuit());
    }

    // ---------- lecture sans réseau ----------

    private File dossierCopie() {
        File d = new File(getFilesDir(), "hors-ligne");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    // Télécharge la page brute du site et ses deux listes (semaine, congrès), au plus une fois
    // toutes les 15 minutes. La page affichée ne convient pas : le script du site l'a déjà
    // transformée, il faut le HTML d'origine pour qu'il se reconstruise hors ligne.
    private void garderCopie() {
        long derniere = reglages().getLong("pcCopieDate", 0);
        if (System.currentTimeMillis() - derniere < 15 * 60 * 1000) return;
        new Thread(() -> {
            String[][] fichiers = { { "", "index.html" }, { "bulletin/semaine.json", "semaine.json" }, { "outils/congres.json", "congres.json" } };
            boolean pageOk = false;
            for (String[] f : fichiers) {
                byte[] donnees = telecharger(SITE + f[0]);
                if (donnees == null) continue;
                if ("index.html".equals(f[1])) {
                    // garde-fou : on n'écrase pas une bonne copie par une page incomplète
                    if (donnees.length < 100_000 || !new String(donnees, StandardCharsets.UTF_8).contains("class=\"spec\"")) continue;
                    pageOk = true;
                }
                ecrire(new File(dossierCopie(), f[1]), donnees);
            }
            if (pageOk) reglages().edit().putLong("pcCopieDate", System.currentTimeMillis()).apply();
        }).start();
    }

    // Affiche la copie comme si c'était le site (même adresse de base : favoris, articles lus
    // et réglages de l'appli sont retrouvés). Les deux listes sont servies depuis la copie.
    private void afficherCopie(WebView v) {
        byte[] page = lire(new File(dossierCopie(), "index.html"));
        if (page == null) return;
        String html = new String(page, StandardCharsets.UTF_8);
        StringBuilder copies = new StringBuilder();
        String[][] listes = { { "bulletin/semaine.json", "semaine.json" }, { "outils/congres.json", "congres.json" } };
        for (String[] l : listes) {
            byte[] d = lire(new File(dossierCopie(), l[1]));
            if (d == null) continue;
            String t = new String(d, StandardCharsets.UTF_8).trim();
            if ((!t.startsWith("{") && !t.startsWith("[")) || t.contains("</")) continue;
            if (copies.length() > 0) copies.append(',');
            copies.append('"').append(l[0]).append("\":").append(t);
        }
        long date = reglages().getLong("pcCopieDate", 0);
        String quand = date > 0 ? new SimpleDateFormat("d MMMM 'à' HH'h'mm", Locale.FRANCE).format(new Date(date)) : "";
        String script = "<script>window.__pcHorsLigne=" + JSONObject.quote(quand) + ";(function(){var copies={" + copies + "};"
            + "var f=window.fetch;window.fetch=function(u,o){var s=typeof u==='string'?u:(u&&u.url)||'';"
            + "for(var k in copies){if(s.indexOf(k)!==-1)return Promise.resolve(new Response(JSON.stringify(copies[k]),"
            + "{headers:{'Content-Type':'application/json'}}));}return f.apply(this,arguments);};})();</script>";
        int tete = html.toLowerCase(Locale.ROOT).indexOf("<head>");
        html = tete >= 0 ? html.substring(0, tete + 6) + script + html.substring(tete + 6) : script + html;
        copieAffichee = true;
        v.loadDataWithBaseURL(SITE, html, "text/html", "utf-8", null);
    }

    // ---------- petits outils ----------

    private byte[] telecharger(String adresse) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(adresse).openConnection();
            c.setUseCaches(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) { return toutLire(in); }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private String lireAsset(String chemin) {
        try (InputStream in = getAssets().open(chemin)) { return new String(toutLire(in), StandardCharsets.UTF_8); }
        catch (Exception e) { return null; }
    }

    private static byte[] lire(File f) {
        if (!f.exists()) return null;
        try (InputStream in = new java.io.FileInputStream(f)) { return toutLire(in); }
        catch (Exception e) { return null; }
    }

    private static void ecrire(File f, byte[] d) {
        File tmp = new File(f.getPath() + ".tmp");
        try (FileOutputStream out = new FileOutputStream(tmp)) { out.write(d); }
        catch (Exception e) { return; }
        tmp.renameTo(f);
    }

    private static byte[] toutLire(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        int n;
        while ((n = in.read(b)) > 0) o.write(b, 0, n);
        return o.toByteArray();
    }
}
