// Banc d'essai des applis : relaie pausecardio.fr en local et y glisse appli/www/appli.js,
// comme le font les applis iPhone et Android. Rien n'est modifié sur le site.
//   node appli/outils/banc.mjs [port]      puis ouvrir http://localhost:8130/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appli = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'www', 'appli.js');
const port = Number(process.argv[2] || 8130);

http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.url.split('?')[0] === '/appli.js') {
    res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    res.end(fs.readFileSync(appli));
    return;
  }
  try {
    const r = await fetch(new URL(req.url, 'https://pausecardio.fr'));
    const type = r.headers.get('content-type') || '';
    res.statusCode = r.status;
    res.setHeader('Content-Type', type);
    if (type.includes('text/html')) {
      res.end((await r.text())
        .replace('<body>', '<body><script>sessionStorage.setItem("pc-splash","1");</script>')
        .replace(/<script[^>]*data-goatcounter[^>]*><\/script>/g, '')   // les essais ne comptent pas comme des visites
        .replace('</body>', '<script src="/appli.js"></script></body>'));
    } else res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.statusCode = 502; res.end(String(e)); }
}).listen(port, '127.0.0.1', () => console.log('banc sur http://localhost:' + port + '/'));
