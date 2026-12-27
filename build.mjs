// src/ içindeki üç bölümü tek script.js dosyasında birleştirir: node build.mjs
import fs from 'node:fs';
const oku = ad => fs.readFileSync(new URL(`./src/${ad}`, import.meta.url), 'utf8');
const ust = '/* Van Kedisi 3D. Lisans: LICENSE. Bu dosya üretilir, src/ klasörünü düzenleyin: node build.mjs */\n';
fs.writeFileSync(new URL('./script.js', import.meta.url), ust + ['1-sahne.js', '2-kedi.js', '3-hareket.js'].map(oku).join('\n'));
console.log('script.js yazıldı');
