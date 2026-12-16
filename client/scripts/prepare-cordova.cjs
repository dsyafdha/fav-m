const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'cordova', 'www', 'index.html');
const scriptTag = '<script src="cordova.js"></script>';
const html = fs.readFileSync(indexPath, 'utf8');

if (!html.includes(scriptTag)) {
  const updatedHtml = html.replace('</body>', `  ${scriptTag}\n</body>`);
  if (updatedHtml === html) {
    throw new Error('Elemen penutup </body> tidak ditemukan pada halaman Cordova.');
  }
  fs.writeFileSync(indexPath, updatedHtml);
}
