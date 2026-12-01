/* Speaking — разговор с ИИ-собеседником; Writing — проверка текстов */
import { $, $$, esc, icon, toast, copy } from '../util.js';
import { LANGS, LEVELS, langById, flag } from '../data.js';
import { t, pl } from '../i18n.js';
import * as st from '../store.js';
import { app, celebrate, autosize, scrollToY } from '../app.js';
import { ai, speakingReply, writingCheck, topics, writingPrompts, speak, dictation, punctuate } from '../ai.js';

const cjk = id => id === 'ja' || id === 'zh';
const langSeg = (cur, attr) => `<div class="seg langs" role="tablist" aria-label="${t('Язык')}">${LANGS.map(l => `<button type="button" role="tab" aria-selected="${cur === l.id}" ${attr}="${l.id}">${flag(l.id, 'xs')}${esc(l.name)}</button>`).join('')}</div>`;
async function aiNote(el) {
  const s = await ai();
  if (!el.isConnected) return;
  el.innerHTML = s ? `${icon('check')} ${t('Отвечает ИИ (Claude). Первый запрос попросит разрешения.')}` : `${icon('info')} ${t('ИИ доступен в опубликованной версии сайта. Сейчас работает упрощённый режим без ИИ.')}`;
}

/* ---------------- Speaking ---------------- */
let sp = { lang: 'en', level: 'A1', topic: 'Знакомство', voice: true, msgs: [] };
const LOCAL_HELLO = { en: 'Hi! Let’s talk. Tell me about yourself!', kk: 'Сәлем! Әңгімелесейік. Өзіңіз туралы айтып беріңізші!', ru: 'Привет! Давайте поговорим. Расскажите о себе!', zh: '你好！我们聊聊天吧。介绍一下你自己！', ja: 'こんにちは！話しましょう。自己紹介してください！' };
const HELLO_READ = { zh: 'Nǐ hǎo! Wǒmen liáoliáo tiān ba. Jièshào yíxià nǐ zìjǐ!', ja: 'Konnichiwa! Hanashimashō. Jiko shōkai shite kudasai!' };
const TIP_LABEL = { en: 'Tip', kk: 'Кеңес', ru: 'Подсказка', zh: '提示', ja: 'ヒント' };
export function renderSpeaking(main) {
  if (!sp.msgs.length) sp.msgs = [{ who: 'bot', text: LOCAL_HELLO[sp.lang], reading: HELLO_READ[sp.lang] || '' }];
  const L = langById(sp.lang);
  main.innerHTML = `<section class="page"><div class="wrap">
    <div class="page-head"><h1 class="h1">Speaking</h1><p class="lead">${t('Разговаривайте с ИИ-собеседником на изучаемом языке. Он отвечает по теме, задаёт вопросы и мягко поправляет фразы.')}</p></div>
    <div class="studio">
      <aside class="studio-side panel">
        <div class="stack" style="gap:8px"><b>${t('Язык')}</b>${langSeg(sp.lang, 'data-sl')}</div>
        <div class="stack" style="gap:8px"><b>${t('Уровень')}</b><div class="seg" role="tablist" aria-label="${t('Уровень')}">${LEVELS.map(l => `<button type="button" role="tab" aria-selected="${sp.level === l.id}" data-lv="${l.id}">${l.id}</button>`).join('')}</div></div>
        <div class="stack" style="gap:8px"><b>${t('Тема')}</b><div class="row">${topics().map(x => `<button class="chip pick" type="button" data-tp="${esc(x.id)}" aria-pressed="${sp.topic === x.id}">${esc(x.label)}</button>`).join('')}</div></div>
        <label class="row small"><input type="checkbox" id="spVoice" ${sp.voice ? 'checked' : ''} style="width:20px;height:20px"> ${t('Озвучивать ответы')}</label>
        <p class="ai-note" id="spNote"></p>
        <button class="btn sm ghost" type="button" id="spReset">${icon('refresh')}${t('Начать заново')}</button>
      </aside>
      <section class="chat" aria-label="${esc(t('Разговор на языке {l}', { l: L.name }))}">
        <div class="msgs" id="spMsgs" aria-live="polite"></div>
        <form class="composer" id="spForm"><label class="sr" for="spIn">${t('Ваша фраза')}</label>
          <button class="ibtn mic" type="button" id="spMic" aria-label="${esc(t('Говорить голосом на языке {l}', { l: L.name }))}" hidden>${icon('mic')}</button>
          <textarea class="input" id="spIn" rows="1" placeholder="${esc(t('Напишите или скажите фразу на языке «{l}»', { l: L.name }))}" maxlength="1000" lang="${L.tts}"></textarea>
          <button class="ibtn" type="submit" aria-label="${t('Отправить')}" style="background:var(--ink);color:var(--inv)">${icon('send')}</button></form>
      </section>
    </div></div></section>`;
  aiNote($('#spNote'));
  const msgs = $('#spMsgs'), input = $('#spIn');
  const paint = () => {
    msgs.innerHTML = sp.msgs.map((m, i) => `<div class="msg ${m.who === 'me' ? 'me' : 'bot'}">${m.typing ? '<span class="typing"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i></span>' : `<span class="line"><span class="tx ${m.who !== 'me' && cjk(sp.lang) ? 'cjk' : ''}" lang="${m.who === 'me' ? L.tts : L.tts}"></span>${m.who !== 'me' ? `<button class="say" type="button" data-say="${i}" aria-label="${t('Послушать')}" title="${t('Послушать')}">${icon('volume')}</button>` : ''}</span>${m.reading ? `<span class="rd"></span>` : ''}${m.tip ? `<span class="tip" lang="${L.tts}"></span>` : ''}`}</div>`).join('');
    $$('.msg', msgs).forEach((el, i) => { const m = sp.msgs[i]; if (m.typing) return; $('.tx', el).textContent = m.text; if (m.reading) $('.rd', el).textContent = m.reading; if (m.tip) $('.tip', el).textContent = `${TIP_LABEL[sp.lang]}: ${m.tip}`; });
    $$('[data-say]', msgs).forEach(b => b.onclick = () => speak(sp.msgs[Number(b.dataset.say)].text, sp.lang));
    msgs.scrollTop = msgs.scrollHeight;
  };
  const reset = () => { sp.msgs = []; renderSpeaking(main); };
  $$('[data-sl]', main).forEach(b => b.onclick = () => { sp.lang = b.dataset.sl; reset(); });
  $$('[data-lv]', main).forEach(b => b.onclick = () => { sp.level = b.dataset.lv; reset(); });
  $$('[data-tp]', main).forEach(b => b.onclick = () => { sp.topic = b.dataset.tp; reset(); });
  $('#spVoice').onchange = e => { sp.voice = e.target.checked; };
  $('#spReset').onclick = reset;
  let busy = false;
  $('#spForm').onsubmit = async e => {
    e.preventDefault();
    const text = input.value.trim(); if (!text || busy) return;
    input.value = ''; autosize(input); busy = true;
    sp.msgs.push({ who: 'me', text });
    const m = { who: 'bot', text: '', typing: true }; sp.msgs.push(m); paint();
    celebrate(st.activity());
    try {
      const r = await speakingReply({ lang: sp.lang, level: sp.level, topic: sp.topic, history: sp.msgs.filter(x => !x.typing) });
      Object.assign(m, { typing: false, text: r.reply, reading: r.reading, tip: r.tip });
      if (sp.voice) speak(r.reply, sp.lang);
    } catch (x) { Object.assign(m, { typing: false, text: x.message || t('Не получилось ответить — попробуйте ещё раз.') }); }
    busy = false; paint(); input.focus();
  };
  input.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#spForm').requestSubmit(); } };
  input.oninput = () => autosize(input, 220);
  paint();
  setupMic($('#spMic'), input, L);
}

/* Голосовой ввод на языке практики; после паузы знаки препинания расставляются сами */
async function setupMic(btn, input, L) {
  const d = await dictation();
  if (!d || !btn.isConnected) return;
  btn.hidden = false;
  let rec = null, listening = false, base = '', spoken = '';
  const set = on => { listening = on; btn.classList.toggle('rec', on); btn.setAttribute('aria-label', on ? t('Остановить запись') : t('Говорить голосом на языке {l}', { l: L.name })); };
  const show = (partial = '') => { input.value = [base, spoken, partial].map(x => x.trim()).filter(Boolean).join(' '); autosize(input, 220); };
  let viaRu = false;   // казахская речь, распознанная русской моделью: ИИ восстановит казахские буквы
  const finish = async () => {
    const raw = spoken.trim(); spoken = '';
    if (!raw) return;
    input.classList.add('busy'); input.readOnly = true;
    const nice = await punctuate(raw, L.id, { viaRu });
    input.classList.remove('busy'); input.readOnly = false;
    if (!input.isConnected) return;
    base = [base, nice].filter(Boolean).join(' ');
    input.value = base; autosize(input, 220); input.focus();
  };
  const unavailable = () => toast(t('Голосовой ввод на языке «{l}» здесь недоступен — напишите фразу текстом', { l: L.name }), 'info');
  if (d.kind === 'claude') {
    /* Коды языка по очереди. Казахский распознаватель платформы может быть недоступен —
       тогда речь слушает русская модель (буквы почти те же), а ИИ возвращает казахское написание. */
    const CANDS = { kk: ['kk-KZ', 'kk', 'ru'] };
    const cands = CANDS[L.id] || [L.speech, L.tts];
    const BAD = 'lh.dictBad';
    const bad = () => { try { return JSON.parse(localStorage.getItem(BAD) || '[]'); } catch (e) { return []; } };
    const markBad = c => { try { localStorage.setItem(BAD, JSON.stringify([...new Set([...bad(), c])])); } catch (e) {} };
    let cur = null;
    const offs = [
      d.d.onPartial(({ text }) => { if (listening) show(text); }),
      d.d.onFinal(({ text }) => { spoken += text; show(); }),
      d.d.onState(({ state, reason }) => {
        set(state === 'listening' || state === 'starting');
        if (state === 'idle') {
          if (reason === 'unavailable' && cur) { markBad(cur); toast(t('Нажмите на микрофон ещё раз'), 'info'); }
          finish();
        }
      }),
    ];
    const tryStart = list => {
      cur = list[0];
      if (!cur) { unavailable(); return; }
      viaRu = L.id === 'kk' && cur === 'ru';
      if (viaRu && !sessionStorage.getItem('lh.kkViaRu')) { sessionStorage.setItem('lh.kkViaRu', '1'); toast(t('Казахская речь распознаётся через русскую модель — ИИ сам вернёт казахские буквы ә, ғ, қ, ң, ө, ұ, ү, і'), 'info', 6000); }
      d.d.start({ language: cur }).catch(e => {
        const c = e && e.code;
        if (c === 'unavailable') { markBad(cur); tryStart(list.slice(1)); }   // следующий код языка
        else if (c === 'no_gesture') toast(t('Нажмите на микрофон ещё раз'), 'info');
        else if (c === 'not_granted') { btn.hidden = true; toast(t('Микрофон не разрешён — пишите текстом'), 'info'); }
        else if (c === 'rate_limited') toast(t('Микрофон занят — попробуйте через пару секунд'), 'info');
      });
    };
    btn.onclick = () => {
      if (listening) { d.d.stop().catch(() => {}); return; }
      base = input.value.trim(); spoken = '';
      const skip = bad();
      tryStart(cands.filter(c => !skip.includes(c)));
    };
    app.cleanup.push(() => { offs.forEach(f => f()); try { d.d.stop(); } catch (e) {} });
  } else {
    btn.onclick = () => {
      if (listening && rec) { rec.stop(); return; }
      rec = new d.SR(); rec.lang = L.speech; rec.interimResults = true; rec.continuous = true;
      base = input.value.trim(); spoken = '';
      rec.onresult = ev => { let fin = '', part = ''; for (const r of ev.results) (r.isFinal ? (fin += ' ' + r[0].transcript) : (part += ' ' + r[0].transcript)); spoken = fin; show(part); };
      rec.onend = () => { set(false); finish(); };
      rec.onerror = ev => { set(false); if (ev.error === 'language-not-supported') unavailable(); else if (ev.error !== 'aborted' && ev.error !== 'no-speech') toast(t('Не удалось распознать речь'), 'info'); };
      try { rec.start(); set(true); } catch (e) { set(false); }
    };
    app.cleanup.push(() => { try { rec && rec.stop(); } catch (e) {} });
  }
}

/* ---------------- Writing ---------------- */
let wr = { lang: 'en', level: 'B1', task: 0, text: '', res: null };
export function renderWriting(main) {
  const tasks = writingPrompts(wr.level);
  const L = langById(wr.lang);
  const r = wr.res;
  main.innerHTML = `<section class="page"><div class="wrap">
    <div class="page-head"><h1 class="h1">Writing</h1><p class="lead">${t('Напишите текст или эссе на изучаемом языке — получите оценку, исправленную версию и объяснение каждой ошибки простыми словами.')}</p></div>
    <div class="studio">
      <aside class="studio-side panel">
        <div class="stack" style="gap:8px"><b>${t('Язык')}</b>${langSeg(wr.lang, 'data-wl')}</div>
        <div class="stack" style="gap:8px"><b>${t('Уровень')}</b><div class="seg" role="tablist" aria-label="${t('Уровень')}">${LEVELS.map(l => `<button type="button" role="tab" aria-selected="${wr.level === l.id}" data-lv="${l.id}">${l.id}</button>`).join('')}</div></div>
        <label class="field"><span>${t('Задание')}</span><select class="input" id="wTask">${tasks.map((x, i) => `<option value="${i}" ${wr.task === i ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}<option value="-1" ${wr.task === -1 ? 'selected' : ''}>${t('Своя тема')}</option></select></label>
        <p class="ai-note" id="wNote"></p>
      </aside>
      <div class="stack">
        <section class="panel stack">
          <div class="row between"><b>${wr.task >= 0 ? esc((tasks[wr.task] || tasks[0]).label) : t('Своя тема')}</b><span class="tiny" id="wCount"></span></div>
          <label class="sr" for="wIn">${t('Ваш текст')}</label>
          <textarea class="input" id="wIn" lang="${L.tts}" placeholder="${esc(t('Пишите на языке «{l}»…', { l: L.name }))}" maxlength="4000"></textarea>
          <div class="row between"><span class="tiny">${t('Не короче 15 слов — так проверка будет полезнее.')}</span><button class="btn primary" type="button" id="wGo">${icon('check')}${t('Проверить')}</button></div>
        </section>
        <section id="wRes">${r ? result(r) : ''}</section>
      </div>
    </div></div></section>`;
  aiNote($('#wNote'));
  const ta = $('#wIn'); ta.value = wr.text;
  const count = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; $('#wCount').textContent = `${n} ${pl(n, 'word')}`; };
  ta.oninput = () => { wr.text = ta.value; count(); }; count();
  $$('[data-wl]', main).forEach(b => b.onclick = () => { wr.lang = b.dataset.wl; wr.res = null; renderWriting(main); });
  $$('[data-lv]', main).forEach(b => b.onclick = () => { wr.level = b.dataset.lv; wr.task = 0; renderWriting(main); });
  $('#wTask').onchange = e => { wr.task = Number(e.target.value); renderWriting(main); };
  $('#wGo').onclick = async () => {
    const text = ta.value.trim();
    if (text.split(/\s+/).length < 5) { toast(t('Напишите хотя бы пару предложений'), 'info'); ta.focus(); return; }
    const btn = $('#wGo'); btn.disabled = true; btn.innerHTML = `<span class="typing"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i></span> ${t('Проверяем…')}`;
    try {
      wr.res = await writingCheck({ lang: wr.lang, level: wr.level, task: wr.task >= 0 ? tasks[wr.task].ru : 'свободная тема', text });
      celebrate(st.activity());
    } catch (x) { toast(x.message || t('Не получилось проверить'), 'err'); }
    if (!main.isConnected) return;
    btn.disabled = false; btn.innerHTML = icon('check') + t('Проверить');
    $('#wRes').innerHTML = wr.res ? result(wr.res) : '';
    const cp = $('#wCopy'); if (cp) cp.onclick = () => copy(wr.res.corrected);
    scrollToY(Math.max(0, $('#wRes').getBoundingClientRect().top + scrollY - 90));
  };
  const cp = $('#wCopy'); if (cp) cp.onclick = () => copy(wr.res.corrected);
}
function result(r) {
  const color = r.score >= 80 ? 'var(--ok)' : r.score >= 55 ? 'var(--zh)' : 'var(--err)';
  const L = langById(wr.lang);
  return `<div class="panel stack">
    <div class="row" style="gap:18px"><span class="score" style="color:${color}">${r.score}</span><div class="stack" style="gap:4px"><b>${t('из 100')}${r.level ? ` · ${t('уровень')} ${esc(r.level)}` : ''}</b><p class="mut small" lang="${L.tts}">${esc(r.summary)}</p></div></div>
    <h2 class="h3">${t('Ошибки и подсказки')} (${r.issues.length})</h2>
    <div class="issues">${r.issues.length ? r.issues.map(x => `<div class="issue"><span class="fx"><s>${esc(x.wrong)}</s>${icon('arrow')}<ins>${esc(x.right)}</ins></span><span class="small mut" lang="${L.tts}">${esc(x.why)}</span></div>`).join('') : `<p class="mut">${t('Ошибок не найдено — отличная работа!')}</p>`}</div>
    <div class="row between"><h2 class="h3">${t('Исправленный текст')}</h2><button class="btn sm" type="button" id="wCopy">${t('Копировать')}</button></div>
    <p style="white-space:pre-wrap;padding:14px;border-radius:14px;background:var(--glass2)" lang="${L.tts}">${esc(r.corrected)}</p>
    <p class="ai-note">${r.ai ? icon('check') + ' ' + t('Проверено ИИ') : icon('info') + ' ' + t('Упрощённая проверка без ИИ')}</p></div>`;
}
