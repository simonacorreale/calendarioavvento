// Genera segreti.js da giorni.json + assets/ (che restano solo sul tuo computer).
// Uso: node build.js   (rilancialo ogni volta che cambi frasi o immagini)
const fs = require('fs');
const KEY = 'gattini-natalizi-yippie'; // deve essere uguale a KEY in script.js

const days = JSON.parse(fs.readFileSync('giorni.json', 'utf8'));
const out = {};
function load(name) {
  const file = ['jpg', 'png'].map(e => `assets/${name}.${e}`).find(f => fs.existsSync(f));
  return file && `data:image/${file.endsWith('png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`;
}
for (const d of Object.keys(days)) {
  const img = load(d), thumb = load(d + '-thumb'); // thumb opzionale: miniatura diversa nella casella
  const bytes = Buffer.from(JSON.stringify({ day: days[d], img, thumb }), 'utf8');
  // shortcut: XOR non è crittografia vera, nasconde solo da Ispeziona/GitHub; per segretezza reale serve un server
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= KEY.charCodeAt((i + +d) % KEY.length);
  out[d] = bytes.toString('base64');
  if (!img) console.warn(`giorno ${d}: nessuna immagine, userà il gattino`);
}
fs.writeFileSync('segreti.js', `const SEGRETI = ${JSON.stringify(out)};\n`);
console.log(`segreti.js scritto con ${Object.keys(out).length} giorni`);
