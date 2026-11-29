#!/usr/bin/env node
/**
 * MIZAN — Interactive Android Device Emulator & Live E2E Studio Server
 *
 * Usage:
 *   yarn emulator            (from repo root)
 *   PORT=8090 yarn emulator  (custom port)
 *
 * Serves:
 *   - Top-level browser navigation → Android Pixel 7 Emulator Studio (emulator.html)
 *   - Iframe / ?mizan_device=1     → Live MIZAN Expo Web app (apps/mobile/dist) with emulator bridge
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const mobileDir = path.join(repoRoot, 'apps/mobile');
const distDir = path.join(mobileDir, 'dist');
const port = parseInt(process.env.PORT || '8090', 10);

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.log('[MIZAN Emulator] apps/mobile/dist not found — building Expo Web bundle first...');
  execSync('npx expo export --platform web', { cwd: mobileDir, stdio: 'inherit' });
}

const emulatorHtml = fs.readFileSync(path.join(__dirname, 'emulator.html'), 'utf8');
const bridgeJs = fs.readFileSync(path.join(__dirname, 'bridge.js'), 'utf8');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};

function getInjectedAppHtml() {
  const raw = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  return raw.replace('</head>', '<script src="/__emulator_bridge.js"></script></head>');
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
  const pathname = reqUrl.pathname;

  if (pathname === '/__emulator_bridge.js') {
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(bridgeJs);
    return;
  }

  if (pathname === '/__emulator') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(emulatorHtml);
    return;
  }

  // Static assets from apps/mobile/dist (js bundles, fonts, images, favicon)
  if (pathname !== '/' && pathname.includes('.')) {
    const assetPath = path.join(distDir, pathname);
    if (fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
      const ext = path.extname(assetPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(assetPath).pipe(res);
      return;
    }
  }

  // Decide whether this request is the top-level Studio or the phone iframe
  const isIframe = req.headers['sec-fetch-dest'] === 'iframe' || reqUrl.searchParams.get('mizan_device') === '1';

  if (isIframe) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(getInjectedAppHtml());
    return;
  }

  // Default top-level document → Android Studio Emulator Shell
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(emulatorHtml);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`\n📱 MIZAN Android Emulator & E2E Studio running at http://localhost:${port}\n`);
});
