const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'assets'), { recursive: true });

// Launch directly into the full-screen J-GPT Liquid Glass App on Android/iOS
fs.copyFileSync(path.join(root, 'app.html'), path.join(www, 'index.html'));
fs.copyFileSync(path.join(root, 'liquid-app.css'), path.join(www, 'liquid-app.css'));
fs.copyFileSync(path.join(root, 'liquid-app.js'), path.join(www, 'liquid-app.js'));
fs.copyFileSync(path.join(root, 'manifest.webmanifest'), path.join(www, 'manifest.webmanifest'));

for (const file of fs.readdirSync(path.join(root, 'assets'))) {
  fs.copyFileSync(path.join(root, 'assets', file), path.join(www, 'assets', file));
}

console.log('Prepared mobile www bundle for J-GPT Liquid Glass.');
