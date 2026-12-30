const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

async function proses(folder) {
  if (!fs.existsSync(folder)) return;
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, item.name);
    if (item.isDirectory()) { await proses(file); continue; }
    if (!/\.jpe?g$/i.test(item.name)) continue;

    const asli = fs.readFileSync(file);
    if (asli.length < 500 * 1024) continue;

    const hasil = await sharp(asli)
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    if (hasil.length < asli.length) {
      fs.writeFileSync(file, hasil);
      console.log(item.name, (asli.length / 1e6).toFixed(1), '->', (hasil.length / 1e6).toFixed(1), 'MB');
    }
  }
}

(async () => {
  await proses('src');
  await proses('public');
})();