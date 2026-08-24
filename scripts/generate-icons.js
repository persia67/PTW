import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js');
const pngToIcoMod = require('png-to-ico');
const pngToIco = pngToIcoMod.default || pngToIcoMod;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function generateAllIcons() {
  const svgPath = path.join(rootDir, 'app-icon.svg');
  if (!fs.existsSync(svgPath)) {
    console.error('app-icon.svg not found in root directory.');
    return;
  }

  const svgContent = fs.readFileSync(svgPath, 'utf8');
  const tauriIconsDir = path.join(rootDir, 'src-tauri', 'icons');
  const publicDir = path.join(rootDir, 'public');

  if (!fs.existsSync(tauriIconsDir)) {
    fs.mkdirSync(tauriIconsDir, { recursive: true });
  }
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  function renderSvg(size) {
    const resvg = new Resvg(svgContent, {
      fitTo: { mode: 'width', value: size }
    });
    return resvg.render().asPng();
  }

  console.log('Generating PNG icons for Web, Desktop, and Mobile...');

  // Standard PNG sizes
  const sizes = {
    '16x16.png': 16,
    '24x24.png': 24,
    '32x32.png': 32,
    '44x44.png': 44,
    '48x48.png': 48,
    '64x64.png': 64,
    '128x128.png': 128,
    '128x128@2x.png': 256,
    'icon.png': 512,
    'StoreLogo.png': 50,
    'Square30x30Logo.png': 30,
    'Square44x44Logo.png': 44,
    'Square71x71Logo.png': 71,
    'Square89x89Logo.png': 89,
    'Square107x107Logo.png': 107,
    'Square142x142Logo.png': 142,
    'Square150x150Logo.png': 150,
    'Square284x284Logo.png': 284,
    'Square310x310Logo.png': 310,
  };

  const renderedBuffers = {};
  for (const [filename, size] of Object.entries(sizes)) {
    const buf = renderSvg(size);
    renderedBuffers[size] = buf;
    fs.writeFileSync(path.join(tauriIconsDir, filename), buf);
  }

  // Public web icons
  fs.writeFileSync(path.join(publicDir, 'favicon.png'), renderedBuffers[64]);
  fs.writeFileSync(path.join(publicDir, 'favicon-32x32.png'), renderedBuffers[32]);

  console.log('Generating Microsoft Windows RC-compliant icon.ico...');
  // Pass discrete standard sizes to png-to-ico to create 100% BITMAPINFOHEADER DIBs
  const icoPngSizes = [16, 24, 32, 48, 64, 128, 256];
  const icoPngBuffers = icoPngSizes.map(s => renderedBuffers[s] || renderSvg(s));
  
  const icoBuffer = await pngToIco(icoPngBuffers);
  fs.writeFileSync(path.join(tauriIconsDir, 'icon.ico'), icoBuffer);
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);

  console.log('All icons generated successfully with valid binary headers!');
  process.exit(0);
}

generateAllIcons().catch((err) => {
  console.error('Failed to generate icons:', err);
  process.exit(1);
});
