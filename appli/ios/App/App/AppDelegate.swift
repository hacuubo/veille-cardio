import UIKit
import Capacitor
import WebKit

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    // Notifications : iOS remet ici l'adresse de l'appareil ; on la transmet au module
    // Firebase (notifications du samedi), qui s'occupe du reste.
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

// MARK: - Écran principal de Pause Cardio
//
// Remplace l'écran Capacitor par défaut (voir Main.storyboard) pour :
//  1. glisser dans la page les réglages propres à l'appli (public/appli.js) — le site
//     pausecardio.fr lui-même n'est pas modifié ;
//  2. donner à la page la hauteur exacte de la zone de l'heure et de la batterie ;
//  3. permettre de tirer la page vers le bas pour la recharger ;
//  4. dire à la page si les notifications sont configurées dans cette version ;
//  5. la lecture sans réseau : une copie du site est gardée sur le téléphone à chaque
//     ouverture réussie, et affichée à la place de la page « pas de connexion » ;
//  6. le thème clair ou sombre choisi dans Réglages › Apparence.

class PauseCardioViewController: CAPBridgeViewController {

    private var scriptAppli: String?
    private var hautConnu: Int = 0
    private var observationChargement: NSKeyValueObservation?
    private var observationAdresse: NSKeyValueObservation?
    private var copieAffichee = false
    private let serveur = URL(string: "https://pausecardio.fr/")!

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        guard let webView = bridge?.webView else { return }

        // Capacitor bloque le rebond de la page : sans rebond, on ne peut pas tirer pour recharger
        webView.scrollView.bounces = true
        webView.scrollView.alwaysBounceVertical = true

        let controleur = webView.configuration.userContentController
        let pushConfigure = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil
        controleur.addUserScript(WKUserScript(source: "window.__pcPushConfig = \(pushConfigure ? "true" : "false");",
                                              injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // numéro de version affiché dans Réglages › À propos
        let infos = Bundle.main.infoDictionary
        let version = (infos?["CFBundleShortVersionString"] as? String ?? "") + " (" + (infos?["CFBundleVersion"] as? String ?? "") + ")"
        controleur.addUserScript(WKUserScript(source: "window.__pcVersion = \"\(version)\";",
                                              injectionTime: .atDocumentStart, forMainFrameOnly: true))

        // même fond que le site (clair ou sombre selon le réglage du téléphone), pour éviter un éclair blanc
        let fond = UIColor { traits in
            traits.userInterfaceStyle == .dark
                ? UIColor(red: 0x0d / 255.0, green: 0x0d / 255.0, blue: 0x0d / 255.0, alpha: 1)
                : UIColor(red: 0xf9 / 255.0, green: 0xf9 / 255.0, blue: 0xf7 / 255.0, alpha: 1)
        }
        view.backgroundColor = fond
        webView.isOpaque = false
        webView.backgroundColor = fond
        webView.scrollView.backgroundColor = fond

        // Double sauvegarde des choix du lecteur (favoris, lus, surspécialités, réglages) :
        // la page les garde dans son stockage, et appli.js en envoie une copie ici, rangée
        // dans les réglages de l'application. Au lancement, toute clé absente du stockage de
        // la page est remise en place depuis cette copie — avant le site et avant appli.js.
        if let sauvegarde = UserDefaults.standard.dictionary(forKey: "pcSauvegarde") as? [String: String], !sauvegarde.isEmpty,
           let json = try? JSONSerialization.data(withJSONObject: sauvegarde),
           let texte = String(data: json, encoding: .utf8) {
            let restaurer = "(function(){if(location.hostname!=='pausecardio.fr')return;try{var s=\(texte);"
                + "for(var k in s){if(localStorage.getItem(k)===null)localStorage.setItem(k,s[k]);}}catch(e){}})();"
            controleur.addUserScript(WKUserScript(source: restaurer, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        controleur.add(SauvegardeLecteur(), name: "pcSauvegarde")

        // Thème choisi dans Réglages › Apparence (automatique, clair, sombre) : imposé à toute
        // la vue, ce qui bascule aussi le thème du site (prefers-color-scheme) sans le modifier.
        let theme = UserDefaults.standard.string(forKey: "pcTheme") ?? "auto"
        controleur.addUserScript(WKUserScript(source: "window.__pcTheme = \"\(theme == "clair" || theme == "sombre" ? theme : "auto")\";",
                                              injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controleur.add(ChoixTheme(ecran: self), name: "pcTheme")
        appliquerTheme()

        if let url = Bundle.main.url(forResource: "appli", withExtension: "js", subdirectory: "public"),
           let source = try? String(contentsOf: url, encoding: .utf8) {
            scriptAppli = source
            controleur.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }

        let tirer = UIRefreshControl()
        tirer.addTarget(self, action: #selector(recharger(_:)), for: .valueChanged)
        webView.scrollView.refreshControl = tirer

        // Filet de sécurité : à la fin de chaque chargement, on redonne la hauteur de l'encoche
        // et on glisse les réglages s'ils manquent (appli.js ne s'applique qu'une fois).
        observationChargement = webView.observe(\.isLoading, options: [.new]) { [weak self] vue, _ in
            guard let self = self, !vue.isLoading else { return }
            self.appliquerHaut()
            if let source = self.scriptAppli { vue.evaluateJavaScript(source, completionHandler: nil) }
            // page du vrai site chargée en ligne (et non la copie) : on rafraîchit la copie
            guard vue.url?.host == self.serveur.host else { return }
            vue.evaluateJavaScript("window.__pcHorsLigne ? 1 : 0") { resultat, _ in
                let surLaCopie = (resultat as? Int ?? 0) == 1
                self.copieAffichee = surLaCopie
                if !surLaCopie { self.garderCopie() }
            }
        }

        // Pas de réseau : Capacitor bascule sur la page locale « pas de connexion » ;
        // si une copie du site existe, on l'affiche à la place.
        observationAdresse = webView.observe(\.url, options: [.new]) { [weak self] vue, _ in
            guard let self = self, vue.url?.lastPathComponent == "hors-ligne.html" else { return }
            DispatchQueue.main.async { self.afficherCopie() }
        }
    }

    // MARK: Lecture sans réseau

    private func dossierCopie() -> URL? {
        guard let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return nil }
        let dossier = base.appendingPathComponent("hors-ligne", isDirectory: true)
        try? FileManager.default.createDirectory(at: dossier, withIntermediateDirectories: true)
        return dossier
    }

    // Télécharge la page brute du site et ses deux listes (semaine, congrès), au plus
    // une fois toutes les 15 minutes. La page affichée ne convient pas : le script du site
    // l'a déjà transformée, il faut le HTML d'origine pour qu'il se reconstruise hors ligne.
    private func garderCopie() {
        let reglages = UserDefaults.standard
        if let derniere = reglages.object(forKey: "pcCopieDate") as? Date, Date().timeIntervalSince(derniere) < 15 * 60 { return }
        guard let dossier = dossierCopie() else { return }
        let fichiers = [("", "index.html"), ("bulletin/semaine.json", "semaine.json"), ("outils/congres.json", "congres.json")]
        let groupe = DispatchGroup()
        var pageOk = false
        for (chemin, nom) in fichiers {
            guard let url = chemin.isEmpty ? serveur : URL(string: chemin, relativeTo: serveur) else { continue }
            var requete = URLRequest(url: url)
            requete.cachePolicy = .reloadIgnoringLocalCacheData
            groupe.enter()
            URLSession.shared.dataTask(with: requete) { donnees, reponse, _ in
                defer { groupe.leave() }
                guard let donnees = donnees, (reponse as? HTTPURLResponse)?.statusCode == 200 else { return }
                if nom == "index.html" {
                    // garde-fou : on n'écrase pas une bonne copie par une page incomplète
                    guard donnees.count > 100_000, String(data: donnees, encoding: .utf8)?.contains("class=\"spec\"") == true else { return }
                    pageOk = true
                }
                try? donnees.write(to: dossier.appendingPathComponent(nom), options: .atomic)
            }.resume()
        }
        groupe.notify(queue: .main) {
            if pageOk { reglages.set(Date(), forKey: "pcCopieDate") }
        }
    }

    // Affiche la copie comme si c'était le site (même adresse de base : favoris, articles
    // lus et réglages de l'appli sont retrouvés). Les deux listes sont servies depuis la copie.
    private func afficherCopie() {
        guard let webView = bridge?.webView, let dossier = dossierCopie(),
              var html = try? String(contentsOf: dossier.appendingPathComponent("index.html"), encoding: .utf8) else { return }
        var copies: [String] = []
        for (chemin, nom) in [("bulletin/semaine.json", "semaine.json"), ("outils/congres.json", "congres.json")] {
            if let donnees = try? Data(contentsOf: dossier.appendingPathComponent(nom)),
               (try? JSONSerialization.jsonObject(with: donnees)) != nil,
               let texte = String(data: donnees, encoding: .utf8), !texte.contains("</") {
                copies.append("\"\(chemin)\": \(texte)")
            }
        }
        var quand = ""
        if let date = UserDefaults.standard.object(forKey: "pcCopieDate") as? Date {
            let format = DateFormatter()
            format.locale = Locale(identifier: "fr_FR")
            format.dateFormat = "d MMMM 'à' HH'h'mm"
            quand = format.string(from: date)
        }
        let script = "<script>window.__pcHorsLigne=\"\(quand)\";(function(){var copies={\(copies.joined(separator: ","))};"
            + "var f=window.fetch;window.fetch=function(u,o){var s=typeof u==='string'?u:(u&&u.url)||'';"
            + "for(var k in copies){if(s.indexOf(k)!==-1)return Promise.resolve(new Response(JSON.stringify(copies[k]),"
            + "{headers:{'Content-Type':'application/json'}}));}return f.apply(this,arguments);};})();</script>"
        if let tete = html.range(of: "<head>", options: .caseInsensitive) {
            html.insert(contentsOf: script, at: tete.upperBound)
        } else {
            html = script + html
        }
        copieAffichee = true
        webView.loadHTMLString(html, baseURL: serveur)
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        appliquerHaut()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        appliquerTheme()
        appliquerHaut()
    }

    // MARK: Thème

    func appliquerTheme() {
        let style: UIUserInterfaceStyle
        switch UserDefaults.standard.string(forKey: "pcTheme") {
        case "clair": style = .light
        case "sombre": style = .dark
        default: style = .unspecified
        }
        overrideUserInterfaceStyle = style
        bridge?.webView?.overrideUserInterfaceStyle = style
        view.window?.overrideUserInterfaceStyle = style
        setNeedsStatusBarAppearanceUpdate()
    }

    // Hauteur de la zone de l'heure et de la batterie, mesurée par iOS (59 points sur un
    // iPhone récent), transmise à la page dans la variable CSS --pc-haut-natif.
    private func appliquerHaut() {
        guard let webView = bridge?.webView else { return }
        var haut = view.safeAreaInsets.top
        if haut <= 0, let barre = view.window?.windowScene?.statusBarManager?.statusBarFrame.height {
            haut = barre
        }
        let points = Int(haut.rounded())
        let bas = Int(view.safeAreaInsets.bottom.rounded())
        guard points > 0 else { return }
        let js = "(function(){window.__pcHautNatif=\(points);window.__pcBasNatif=\(bas);var r=document.documentElement;"
            + "if(r){r.style.setProperty('--pc-haut-natif','\(points)px');r.style.setProperty('--pc-bas-natif','\(bas)px');}})();"
        webView.evaluateJavaScript(js, completionHandler: nil)
        if points != hautConnu {
            hautConnu = points
            webView.configuration.userContentController.addUserScript(
                WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }

    @objc private func recharger(_ sender: UIRefreshControl) {
        // sur la copie hors ligne, « recharger » veut dire : retenter le vrai site
        if copieAffichee { _ = bridge?.webView?.load(URLRequest(url: serveur)) } else { bridge?.webView?.reload() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { sender.endRefreshing() }
    }
}

// MARK: - Choix du thème
//
// Reçoit d'appli.js le thème choisi dans Réglages › Apparence (« auto », « clair », « sombre »),
// le garde dans les réglages de l'application et l'applique aussitôt.
final class ChoixTheme: NSObject, WKScriptMessageHandler {
    private weak var ecran: PauseCardioViewController?
    init(ecran: PauseCardioViewController) { self.ecran = ecran }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              message.frameInfo.securityOrigin.host == "pausecardio.fr",
              let choix = message.body as? String, ["auto", "clair", "sombre"].contains(choix) else { return }
        UserDefaults.standard.set(choix, forKey: "pcTheme")
        DispatchQueue.main.async { self.ecran?.appliquerTheme() }
    }
}

// MARK: - Copie des choix du lecteur
//
// Reçoit d'appli.js les clés « pc-… » du stockage de la page (favoris, lus, surspécialités,
// réglages de l'appli) et les range dans les réglages de l'application, sur le téléphone.
// Rien ne quitte le téléphone. Seule la page du vrai site peut écrire cette copie.
final class SauvegardeLecteur: NSObject, WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              message.frameInfo.securityOrigin.host == "pausecardio.fr",
              let donnees = message.body as? [String: Any] else { return }
        var propre: [String: String] = [:]
        for (cle, valeur) in donnees where cle.hasPrefix("pc-") && cle.count < 64 {
            if let texte = valeur as? String, texte.count < 200_000 { propre[cle] = texte }
        }
        UserDefaults.standard.set(propre, forKey: "pcSauvegarde")
    }
}
