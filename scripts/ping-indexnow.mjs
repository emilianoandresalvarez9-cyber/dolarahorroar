import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

export async function pingIndexNow() {
  try {
    const monetizationPath = path.join(ROOT_DIR, 'config', 'monetization.json');
    const monetization = JSON.parse(fs.readFileSync(monetizationPath, 'utf8'));
    const siteUrl = (monetization.siteUrl || 'https://dolarahorro-ar.pages.dev').replace(/\/+$/, '');
    const host = new URL(siteUrl).hostname;

    const key =
      process.env.INDEXNOW_KEY ||
      crypto.createHash('sha256').update(`indexnow:${siteUrl}`).digest('hex').slice(0, 32);

    fs.mkdirSync(DIST_DIR, { recursive: true });

    const keyFilePath = path.join(DIST_DIR, 'indexnow-key.txt');
    fs.writeFileSync(keyFilePath, key, 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, `${key}.txt`), key, 'utf8');

    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    if (!fs.existsSync(sitemapPath)) {
      console.log('ℹ️ [IndexNow] Clave generada en dist/indexnow-key.txt (sitemap.xml aún no existe).');
      return { key, submitted: 0 };
    }

    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    const urlMatches = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)];
    const urlList = urlMatches.map((m) => m[1].trim()).filter(Boolean);

    if (urlList.length === 0) {
      console.log('ℹ️ [IndexNow] No se encontraron URLs en dist/sitemap.xml.');
      return { key, submitted: 0 };
    }

    const isPlaceholderHost =
      host.includes('localhost') || host.includes('127.0.0.1') || host.includes('example.com');
    const isProductionEnv =
      process.env.NODE_ENV === 'production' ||
      process.env.CI === 'true' ||
      Boolean(process.env.CF_PAGES) ||
      Boolean(process.env.GITHUB_ACTIONS) ||
      process.argv.includes('--send');

    const payload = {
      host,
      key,
      keyLocation: `${siteUrl}/indexnow-key.txt`,
      urlList: urlList.slice(0, 10000)
    };

    if (!isProductionEnv || isPlaceholderHost) {
      console.log(
        `✅ [IndexNow] Clave generada en dist/indexnow-key.txt (${urlList.length} URLs listas para notificar en producción).`
      );
      return { key, submitted: urlList.length, dryRun: true };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeout);

    console.log(
      `🚀 [IndexNow] POST enviado a api.indexnow.org (${urlList.length} URLs) -> HTTP ${response.status}`
    );
    return { key, submitted: urlList.length, status: response.status };
  } catch (err) {
    console.warn(`⚠️ [IndexNow] Aviso no bloqueante: ${err.message}`);
    return { error: err.message };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  pingIndexNow();
}
