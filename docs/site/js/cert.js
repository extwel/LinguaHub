/* LinguaHub — сертификат о завершении курса: canvas → PNG / PDF */
import { cap, isLocal, toast } from './util.js';
import { t } from './i18n.js';

function fit(x, text, font, size, max, min = 24) { let s = size; do { x.font = font(s); if (x.measureText(text).width <= max) break; s -= 2; } while (s > min); }
function rnd(seed) { let a = 0; for (const ch of String(seed)) a = (a * 31 + ch.codePointAt(0)) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function darken(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * (1 - k)); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }

/* Подпись: несколько петель кривыми Безье */
function signature(x, r, x0, y0, w, h) {
  x.save(); x.strokeStyle = '#1d2766'; x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round';
  x.translate(x0, y0); x.transform(1, 0, -.28, 1, h * .28, 0);   // наклон, как у почерка
  x.beginPath();
  let px = 0, py = h * (.55 + r() * .2); x.moveTo(px, py);
  const n = 5 + Math.floor(r() * 3), dx = w / n;
  for (let i = 0; i < n; i++) {
    const tall = r() < .35, nx = px + dx * (.7 + r() * .5), ny = h * (.5 + r() * .3);
    x.bezierCurveTo(px + dx * 1.1, tall ? -h * .45 : h * (.05 + r() * .2), px - dx * .5, h * (.9 + r() * .3), nx, ny);
    px = nx; py = ny;
  }
  x.stroke();
  x.beginPath(); x.lineWidth = 2.4; x.moveTo(-w * .05, h * .95); x.bezierCurveTo(w * .3, h * 1.25, w * .75, h * .6, w * 1.05, h * .85); x.stroke();
  x.restore();
}

/* Печать школы: два кольца, текст по кругу, «чернильная» фактура */
function stamp(x, r, cx, cy, R, no) {
  const ink = 'rgba(38,52,140,.88)';
  x.save(); x.translate(cx, cy); x.rotate(-.14);
  x.strokeStyle = ink; x.fillStyle = ink;
  x.lineWidth = 6; x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, R - 14, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(0, 0, R * .58, 0, Math.PI * 2); x.stroke();
  const ring = 'LINGUAHUB · ONLINE LANGUAGE SCHOOL · ALMATY · KAZAKHSTAN · ';
  x.font = `700 ${Math.round(R * .14)}px "Golos Text", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const step = Math.PI * 2 / ring.length;
  [...ring].forEach((ch, i) => { x.save(); x.rotate(i * step - Math.PI / 2); x.translate(0, -(R - 36)); x.fillText(ch, 0, 0); x.restore(); });
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * R * .66, Math.sin(a) * R * .66, 3, 0, Math.PI * 2); x.fill(); }
  x.font = `800 ${Math.round(R * .2)}px "Unbounded", "Golos Text", sans-serif`; x.fillText('LinguaHub', 0, -R * .08);
  x.font = `700 ${Math.round(R * .1)}px "Golos Text", sans-serif`; x.fillText('CERTIFIED', 0, R * .16);
  x.font = `600 ${Math.round(R * .085)}px "Golos Text", sans-serif`; x.fillText(no, 0, R * .32);
  /* фактура: светлые крапинки, как от неровного оттиска */
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (R + 4); x.globalAlpha = .25 + r() * .5; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, .8 + r() * 2.6, 0, Math.PI * 2); x.fill(); }
  x.restore();
}

/* d: { name, titleEn, lang, langId, color, level, levelEn, hours, lessons[], date, no, pct } */
export function drawCert(cv, d) {
  const W = cv.width = 2000, H = cv.height = 1414, x = cv.getContext('2d');
  const r = rnd(d.no || d.name);
  const C = d.color, CD = darken(C, .32), INK = '#15161c', MUT = '#55586a';
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);

  /* чёрная лента с заголовком */
  x.fillStyle = '#0d0d10'; x.fillRect(480, 100, W - 480, 250);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = `600 132px "Golos Text", sans-serif`; if ('letterSpacing' in x) x.letterSpacing = '10px';
  x.fillText('CERTIFICATE', 1360, 274);
  if ('letterSpacing' in x) x.letterSpacing = '0px';

  /* концентрические круги цвета курса */
  const cx = 150, cy = 430;
  x.save();
  x.beginPath(); x.rect(0, 0, W, H); x.clip();
  for (let R = 690, i = 0; R > 270; i++) {
    const band = i % 2 ? 26 : 74;
    x.fillStyle = i % 2 ? '#fff' : (i === 0 ? CD : C);
    x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
    R -= band;
  }
  x.fillStyle = CD; x.beginPath(); x.arc(cx, cy, 282, 0, Math.PI * 2); x.fill();
  const fade = x.createLinearGradient(0, 640, 0, 980);
  fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(1, 'rgba(255,255,255,1)');
  x.fillStyle = fade; x.fillRect(0, 600, 1000, H - 600);
  x.restore();
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = `500 60px "Golos Text", sans-serif`; x.fillText('LinguaHub', cx + 60, cy + 14);
  x.font = `500 26px "Golos Text", sans-serif`; x.globalAlpha = .85; x.fillText('online language school', cx + 60, cy + 56); x.globalAlpha = 1;

  /* правая колонка */
  const X = 1360;
  x.textAlign = 'center'; x.fillStyle = INK;
  x.font = `700 40px "Golos Text", sans-serif`; if ('letterSpacing' in x) x.letterSpacing = '3px';
  x.fillText('THIS IS TO CERTIFY THAT', X, 500);
  if ('letterSpacing' in x) x.letterSpacing = '0px';
  x.fillStyle = CD; fit(x, d.name, s => `500 ${s}px "Golos Text", sans-serif`, 104, 760, 48); x.fillText(d.name, X, 632);
  x.fillStyle = MUT; x.font = `400 36px "Golos Text", sans-serif`; x.fillText('has successfully completed a course', X, 700);
  x.fillStyle = INK; fit(x, `${d.titleEn} · ${d.levelEn}`, s => `800 ${s}px "Golos Text", sans-serif`, 50, 780, 30); x.fillText(`${d.titleEn} · ${d.levelEn}`, X, 790);
  x.font = `700 36px "Golos Text", sans-serif`; x.fillText('Course Content', X, 880);
  x.fillStyle = '#3a3c48'; x.font = `400 32px "Golos Text", sans-serif`;
  d.lessons.forEach((t, i) => x.fillText(t, X, 935 + i * 46));
  x.fillStyle = INK; x.font = `800 38px "Golos Text", sans-serif`;
  x.fillText(`EXIT LEVEL – ${d.level}`, X, 1192);
  x.fillText(`TOTAL – ${d.pct}%`, X, 1242);
  x.fillStyle = MUT; x.font = `400 26px "Golos Text", sans-serif`;
  fit(x, `${d.lang} · ${d.hours} hours · 5 lessons · issued ${d.date} · No ${d.no}`, s => `400 ${s}px "Golos Text", sans-serif`, 26, 820, 18); x.fillText(`${d.lang} · ${d.hours} hours · 5 lessons · issued ${d.date} · No ${d.no}`, X, 1330);

  /* подписи и печать */
  x.textAlign = 'left';
  [['ACADEMIC DIRECTOR', 790], ['COURSE TEACHER', 1070]].forEach(([role, y]) => {
    signature(x, r, 250, y - 120, 300, 110);
    x.fillStyle = '#0d0d10'; x.fillRect(200, y, 420, 5);
    x.fillStyle = CD; x.font = `800 32px "Golos Text", sans-serif`; x.fillText(role, 215, y + 48);
    x.fillStyle = MUT; x.font = `500 24px "Golos Text", sans-serif`; x.fillText('LinguaHub', 215, y + 82);
  });
  stamp(x, r, 820, 1010, 170, d.no);
}

const toBlob = (cv, type, q) => new Promise((res, rej) => { try { cv.toBlob(b => b ? res(b) : rej(new Error('blob')), type, q); } catch (e) { rej(e); } });

/* PDF A4 (альбомная) с одной JPEG-страницей — без сторонних библиотек */
export async function pdfBlob(cv) {
  const jpg = new Uint8Array(await (await toBlob(cv, 'image/jpeg', .93)).arrayBuffer());
  const enc = new TextEncoder(), parts = [], offs = []; let off = 0;
  const put = s => { const b = typeof s === 'string' ? enc.encode(s) : s; parts.push(b); off += b.length; };
  const PW = 842, PH = 595, cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
  put('%PDF-1.4\n');
  const obj = (n, s) => { offs[n] = off; put(`${n} 0 obj\n${s}\nendobj\n`); };
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offs[4] = off; put(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put('\nendstream\nendobj\n');
  obj(5, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  const xr = off;
  put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* Скачивание: возможность Claude `downloads`, локально — обычная ссылка */
export async function downloadsAvailable() { return isLocal() || !!(await cap('downloads')); }
export async function saveCert(cv, kind, base) {
  const blob = kind === 'pdf' ? await pdfBlob(cv) : await toBlob(cv, 'image/png');
  return saveBlob(blob, `${base}.${kind}`, t('Сертификат сохранён'));
}
export async function saveBlob(blob, filename, okText) {
  if (isLocal()) {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
    toast(t('Файл сохранён: {f}', { f: filename }));
    return;
  }
  const DL = await cap('downloads');
  if (!DL) { toast(t('В этом окне скачивание недоступно — откройте страницу в браузере'), 'info'); return; }
  try { await DL.save({ filename, data: blob }); toast(okText || t('Файл сохранён: {f}', { f: filename })); }
  catch (e) {
    const c = e && e.code;
    if (c === 'declined') toast(t('Скачивание отменено'), 'info');
    else if (c === 'rate_limited') toast(t('Окно подтверждения уже открыто — подождите'), 'info');
    else toast(t('Не удалось сохранить файл'), 'err');
  }
}
