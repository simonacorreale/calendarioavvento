// gattino tondo originale: colore, accessorio, espressione
function cat(body, hat, face) {
  const eyes = {
    happy:'<path d="M70 92q8-10 16 0M114 92q8-10 16 0" stroke="#2b1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>',
    bleh:'<circle cx="78" cy="90" r="6" fill="#2b1d1d"/><circle cx="122" cy="90" r="6" fill="#2b1d1d"/><path d="M96 110q4 18 10 0" fill="#ff6b8a" stroke="#2b1d1d" stroke-width="3"/>',
    shock:'<circle cx="78" cy="90" r="10" fill="#fff" stroke="#2b1d1d" stroke-width="4"/><circle cx="122" cy="90" r="10" fill="#fff" stroke="#2b1d1d" stroke-width="4"/><circle cx="78" cy="90" r="3" fill="#2b1d1d"/><circle cx="122" cy="90" r="3" fill="#2b1d1d"/><ellipse cx="100" cy="114" rx="5" ry="7" fill="#2b1d1d"/>',
    sleepy:'<path d="M68 92h18M114 92h18" stroke="#2b1d1d" stroke-width="5" stroke-linecap="round"/><text x="140" y="60" font-size="22" fill="#2b1d1d">z z</text>'
  }[face];
  const hats = {
    santa:'<path d="M55 58Q100 0 150 58z" fill="#e63946" stroke="#2b1d1d" stroke-width="4"/><rect x="50" y="52" width="104" height="14" rx="7" fill="#fff" stroke="#2b1d1d" stroke-width="4"/><circle cx="104" cy="14" r="10" fill="#fff" stroke="#2b1d1d" stroke-width="4"/>',
    antlers:'<path d="M70 50l-14-30m7 14l-14 0M130 50l14-30m-7 14l14 0" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="104" r="7" fill="#e63946"/>',
    tree:'<path d="M100 2l-30 50h60z" fill="#2a9d8f" stroke="#2b1d1d" stroke-width="4"/><text x="88" y="16" font-size="20">⭐</text>',
    scarf:'<path d="M50 130h100v16H50zM120 140l6 34h14l-6-34" fill="#e63946" stroke="#2b1d1d" stroke-width="4"/>',
    bow:'<path d="M100 50l-26-14v28zM100 50l26-14v28z" fill="#ff6b8a" stroke="#2b1d1d" stroke-width="4"/><circle cx="100" cy="50" r="6" fill="#ff6b8a" stroke="#2b1d1d" stroke-width="4"/>',
    none:''
  }[hat];
  return `<svg viewBox="0 0 200 190" aria-hidden="true">
    <path d="M52 70L48 30l30 22M148 70l4-40-30 22" fill="${body}" stroke="#2b1d1d" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="100" cy="112" rx="68" ry="62" fill="${body}" stroke="#2b1d1d" stroke-width="5"/>
    <circle cx="62" cy="108" r="8" fill="#ff8fab" opacity=".7"/><circle cx="138" cy="108" r="8" fill="#ff8fab" opacity=".7"/>
    ${eyes}${hats}</svg>`;
}

// contenuti codificati da build.js in segreti.js: si decodificano solo quando il giorno è arrivato
const KEY = 'gattini-natalizi-yippie'; // uguale a KEY in build.js
function reveal(d) {
  const bytes = Uint8Array.from(atob(SEGRETI[d]), (c, i) => c.charCodeAt(0) ^ KEY.charCodeAt((i + d) % KEY.length));
  return JSON.parse(new TextDecoder().decode(bytes)); // { day: [titolo, testo, colore, accessorio, espressione], img }
}

const now = new Date();
const today = now.getMonth() === 11 ? now.getDate() : 0;
const TEST = 25; // PROVA: giorno sbloccato in anticipo, rimetti 0 prima del commit
const opened = new Set(JSON.parse(localStorage.getItem('avvento-aperti') || '[]'));
const grid = document.getElementById('grid'), dlg = document.getElementById('dlg'), toast = document.getElementById('toast');

// immagine del giorno; se non c'è, il gattino disegnato
function art(d, { day: [, , color, hat, face], img, thumb }, small) {
  if (small && thumb) img = thumb;
  return img ? `<img src="${img}" alt="giorno ${d}">` : cat(color, hat, face);
}

function render(btn, d) {
  // controlla anche la data: aprire una finestrella non basta a sbloccarla prima del suo giorno
  if (opened.has(d) && (d <= today || d === TEST)) {
    const info = reveal(d);
    btn.classList.add('open'); btn.innerHTML = art(d, info, true) + `<small>${d} · ${info.day[0]}</small>`;
  } else btn.innerHTML = d === 25 ? '25 🎁' : d;
}

for (let d = 8; d <= 25; d++) {
  const btn = document.createElement('button');
  btn.className = 'door' + (d === 25 ? ' big' : '');
  btn.setAttribute('aria-label', `giorno ${d}`);
  render(btn, d);
  btn.onclick = () => {
    if (d > today && d !== TEST) {
      btn.classList.remove('locked'); void btn.offsetWidth; btn.classList.add('locked');
      toast.textContent = `NON ANCORA!!! torna il ${d} dicembre 😾`;
      toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1800);
      return;
    }
    const info = reveal(d), [title, text] = info.day;
    document.getElementById('dTitle').textContent = `${d} dicembre · ${title}`;
    document.getElementById('dArt').innerHTML = art(d, info);
    document.getElementById('dText').textContent = text;
    dlg.showModal();
    opened.add(d); localStorage.setItem('avvento-aperti', JSON.stringify([...opened]));
    render(btn, d);
  };
  grid.append(btn);
}

for (let i = 0; i < 30; i++) {
  const s = document.createElement('span');
  s.className = 'snow'; s.textContent = '❄';
  s.style.cssText = `left:${Math.random()*100}vw;font-size:${8+Math.random()*14}px;animation-duration:${6+Math.random()*8}s;animation-delay:${-Math.random()*10}s`;
  document.body.append(s);
}
