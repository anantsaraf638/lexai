// A small static server for trying LexAI locally: npm start, then open
// http://localhost:3000. The app itself needs no server code; this only
// serves index.html and the fonts/ folder over http.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=UTF-8',
  '.md': 'text/plain; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ics': 'text/calendar',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

function send(res, code, text) {
  res.writeHead(code, { 'Content-Type': 'text/plain; charset=UTF-8' });
  res.end(text);
}

const server = http.createServer((req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent(req.url.split('?')[0]);
  } catch (e) {
    // A malformed address such as /%E0%A4 must not take the server down.
    return send(res, 400, '400 Bad Request');
  }
  if (reqPath === '/') reqPath = '/index.html';

  // Never serve hidden files or folders such as .git or .vercel.
  if (reqPath.split(/[\\/]/).some(part => part.startsWith('.') && part !== '.')) {
    return send(res, 404, '404 Not Found');
  }

  const filePath = path.join(PUBLIC_DIR, path.normalize(reqPath));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    return send(res, 403, '403 Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) return send(res, 404, '404 Not Found');
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}/`);
});
