const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 80;
const BACKEND = 'backend';
const BACKEND_PORT = 5000;
const ROOT = '/app/build';

const mime = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
  const delay = Math.max(0, Number(
    fs.readFileSync('/app/RESPONSE_DELAY', 'utf8').trim()
  ) || 0);

  if (req.url.startsWith('/api/') || req.url.startsWith('/uploads/')) {
    const proxy = http.request({
      hostname: BACKEND,
      port: BACKEND_PORT,
      path: req.url,
      method: req.method,
      headers: req.headers
    }, response => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    });

    proxy.on('error', () => {
      res.writeHead(502);
      res.end('Backend unavailable');
    });

    req.pipe(proxy);
    return;
  }

  const isHome = req.url === '/' || req.url === '/index.html';

  const serve = () => {
    let file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end();
    }

    if (!path.extname(file)) file = path.join(ROOT, 'index.html');

    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('Not found');
      }

      res.writeHead(200, {
        'Content-Type': mime[path.extname(file)] || 'application/octet-stream'
      });
      res.end(data);
    });
  };

  if (isHome && req.method === 'GET') {
    setTimeout(serve, delay * 1000);
  } else {
    serve();
  }
}).listen(PORT, '0.0.0.0', () => {
  console.log(`CareerBoost frontend listening on ${PORT}`);
});
