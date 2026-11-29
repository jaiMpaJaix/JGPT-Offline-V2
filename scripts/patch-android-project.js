const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const androidRes = path.join(root, 'android', 'app', 'src', 'main', 'res');
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

// 1. Allow local LAN HTTP traffic to J-GPT Desktop Server (e.g. http://192.168.x.x:18081/v1)
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');
  if (!xml.includes('usesCleartextTraffic')) {
    xml = xml.replace('<application', '<application android:usesCleartextTraffic="true"');
    fs.writeFileSync(manifestPath, xml, 'utf8');
  }
}

// 2. Replace default Capacitor icons with official J-GPT brand icons
const icon512 = path.join(root, 'assets', 'icon-512.png');
const icon192 = path.join(root, 'assets', 'icon-192.png');
const densities = [
  ['mipmap-mdpi', icon192],
  ['mipmap-hdpi', icon192],
  ['mipmap-xhdpi', icon192],
  ['mipmap-xxhdpi', icon512],
  ['mipmap-xxxhdpi', icon512]
];

for (const [dirName, srcIcon] of densities) {
  const targetDir = path.join(androidRes, dirName);
  if (fs.existsSync(targetDir) && fs.existsSync(srcIcon)) {
    for (const targetFile of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
      fs.copyFileSync(srcIcon, path.join(targetDir, targetFile));
    }
  }
}

// 3. Set deep Tahoe Ocean splash/launcher background color
const valuesColorPath = path.join(androidRes, 'values', 'ic_launcher_background.xml');
if (fs.existsSync(path.dirname(valuesColorPath))) {
  fs.writeFileSync(
    valuesColorPath,
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#06132b</color>\n</resources>\n',
    'utf8'
  );
}

console.log('Patched Android project with J-GPT Liquid Glass branding and LAN access.');
