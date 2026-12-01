/* Каталог языков с вкладками уровней и страница курса */
import { $, $$, esc, icon, money, toast, RM } from '../util.js';
import { LANGS, LEVELS, langById, coursesOf, courseById, lessonWords, flag } from '../data.js';
import { t } from '../i18n.js';
import * as st from '../store.js';
import { slab } from './home.js';
import { gate, go } from '../app.js';

let level = 'A1';   // выбранный уровень в каталоге и на странице курса

const cjk = l => l.id === 'ja' || l.id === 'zh';
const levelTabs = (cur, id = 'lvTabs') => `<div class="seg" role="tablist" aria-label="${t('Уровень')}" id="${id}">${LEVELS.map(l => `<button type="button" role="tab" aria-selected="${l.id === cur}" data-lv="${l.id}" title="${esc(l.name)}">${l.id}</button>`).join('')}</div>`;

function buyState(cid) {
  const a = st.me();
  if (st.isPurchased(cid)) return 'owned';
  if (a && a.cart.includes(cid)) return 'cart';
  return 'none';
}
function buyButtons(c, big = false) {
  const s = buyState(c.id), sz = big ? 'lg' : '';
  if (s === 'owned') return `<a class="btn primary ${sz}" href="#learn-${c.id}">${icon('play')}${t('Учиться')}</a>`;
  if (s === 'cart') return `<a class="btn primary ${sz}" href="#checkout">${t('Оформить')} ${icon('arrow')}</a><a class="btn ${sz}" href="#cart">${t('В корзине')}</a>`;
  return `<button class="btn primary ${sz}" type="button" data-buy="${c.id}">${t('Купить')}</button><button class="btn ${sz}" type="button" data-add="${c.id}">${icon('cart')}${t('В корзину')}</button>`;
}
export function bindBuy(root, rerender) {
  $$('[data-buy]', root).forEach(b => b.onclick = () => gate(() => { try { st.addToCart(b.dataset.buy); go('#checkout'); } catch (e) { toast(e.message, 'err'); } }, t('чтобы купить курс')));
  $$('[data-add]', root).forEach(b => b.onclick = () => gate(() => {
    try { const ok = st.addToCart(b.dataset.add); toast(ok ? t('«{c}» в корзине', { c: courseById(b.dataset.add).title }) : t('Этот курс уже в корзине'), ok ? 'ok' : 'info'); rerender && rerender(); }
    catch (e) { toast(e.message, 'err'); }
  }, t('чтобы добавить курс в корзину')));
}

/* ---------------- каталог ---------------- */
export function renderCourses(main) {
  const draw = () => {
    const lv = LEVELS.find(l => l.id === level);
    main.innerHTML = `<section class="page"><div class="wrap">
      <div class="cat-head page-head">
        <div class="stack" style="gap:10px"><h1 class="h1">${t('Курсы')}</h1><p class="lead">${t('Выберите уровень вкладкой — карточки покажут цену и объём курса этого уровня для каждого языка.')}</p></div>
        ${levelTabs(level)}
      </div>
      <p class="mut small" style="margin:-8px 0 18px">${t('{name} уровень ({id}) · в каждом курсе 5 уроков и сертификат', { name: lv.name, id: level })}</p>
      <div class="cat-grid">${LANGS.map(l => {
        const c = coursesOf(l.id).find(x => x.level === level);
        return `<article class="lang-card" style="--sc:${l.color}">
          <a href="#course-${l.id}" aria-label="${esc(t('Подробнее: {l}', { l: l.name }))}" style="text-decoration:none;display:block">${slab(l)}</a>
          <div class="lbody">
            <div class="lrow"><h2 class="h3">${esc(l.name)}</h2><span class="price num">${money(c.price)}</span></div>
            <p class="tiny">${c.level} · ${esc(lv.name)} · ${t('{h} ч', { h: c.hours })} · ${t('5 уроков')}</p>
            <p class="mut small">${esc(l.about)}</p>
            <div class="row">${buyButtons(c)}<a class="btn ghost" href="#course-${l.id}">${t('Подробнее')}</a></div>
          </div></article>`;
      }).join('')}</div>

      <div class="panel" style="margin-top:28px;overflow-x:auto">
        <h2 class="h3" style="margin-bottom:10px">${t('Все цены')}</h2>
        <table class="cmp"><thead><tr><th>${t('Язык')}</th>${LEVELS.map(l => `<th class="r">${l.id}</th>`).join('')}</tr></thead>
        <tbody>${LANGS.map(l => `<tr><td><span class="row" style="gap:8px;flex-wrap:nowrap">${flag(l.id, 'xs')}${esc(l.name)}</span></td>${coursesOf(l.id).map(c => `<td class="r num">${money(c.price)}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="tiny" style="margin-top:10px">${t('Промокоды WELCOME10, STUDENT15 и SAVE5000 вводятся в корзине.')}</p>
      </div>
    </div></section>`;
    $$('#lvTabs [data-lv]', main).forEach(b => b.onclick = () => { level = b.dataset.lv; draw(); $(`#lvTabs [data-lv="${level}"]`).focus(); });
    bindBuy(main, draw);
  };
  draw();
}

/* ---------------- страница курса ---------------- */
export function renderCourse(main, langId) {
  const l = langById(langId);
  if (!l) { main.innerHTML = `<section class="page"><div class="wrap empty"><h1 class="h2">${t('Такого языка нет')}</h1><a class="btn primary" href="#courses">${t('К курсам')}</a></div></section>`; return; }
  const draw = () => {
    const c = coursesOf(l.id).find(x => x.level === level);
    const lv = LEVELS.find(x => x.id === level);
    main.innerHTML = `<section class="page"><div class="wrap stack" style="gap:28px">
      <a class="back" href="#courses">${icon('back')}${t('Все курсы')}</a>
      <div class="course-hero">
        <div class="stack" style="gap:18px">
          <span class="row" style="gap:8px;color:${l.color};font-weight:700">${flag(l.id, 'xs')}${esc(l.native)}</span>
          <h1 class="h1">${esc(l.name)}</h1>
          <p class="lead">${esc(l.about)}</p>
          ${levelTabs(level)}
          <div class="facts"><div><span class="tiny">${t('Цена {lv}', { lv: c.level })}</span><b class="num">${money(c.price)}</b></div><div><span class="tiny">${t('Объём')}</span><b>${t('{h} ч', { h: c.hours })}</b></div><div><span class="tiny">${t('Уроков')}</span><b>5</b></div></div>
          <div class="row">${buyButtons(c, true)}</div>
          <p class="tiny">${t('{lv} уровень. Сертификат выдаётся автоматически после пятого урока — на имя, указанное при покупке.', { lv: lv.name })}</p>
        </div>
        <div id="tilt">${slab(l)}</div>
      </div>

      <div class="two">
        <section class="panel stack">
          <h2 class="h3">${t('Программа {lv}', { lv: c.level })}</h2>
          <ol class="lessons">${c.lessons.map(x => `<li><div><b>${esc(x.title)}</b><p class="small mut">${esc(x.text)}</p></div><span class="tiny">${t('урок {n}', { n: x.n })}</span></li>`).join('')}</ol>
        </section>
        <section class="panel stack">
          <h2 class="h3">${t('Слова из первого урока')}</h2>
          <div class="words">${lessonWords(c, 1).map(([w, r, m]) => `<div class="wcard"><b class="${cjk(l) ? 'cjk' : ''}" lang="${l.tts}">${esc(w)}</b>${r ? `<span class="tiny">${esc(r)}</span>` : ''}<span class="small">${esc(m)}</span></div>`).join('')}</div>
          <h2 class="h3" style="margin-top:8px">${t('Все уровни')}</h2>
          <table class="cmp"><tbody>${coursesOf(l.id).map(x => `<tr class="${x.level === level ? 'cur' : ''}"><td>${x.level}</td><td>${esc(LEVELS.find(v => v.id === x.level).name)}</td><td class="r num">${money(x.price)}</td><td class="r">${st.isPurchased(x.id) ? `<span class="state s-COMPLETED">${t('куплен')}</span>` : ''}</td></tr>`).join('')}</tbody></table>
        </section>
      </div>

      <section class="stack"><h2 class="h3">${t('Другие языки')}</h2>
        <div class="row">${LANGS.filter(x => x.id !== l.id).map(x => `<a class="chip" href="#course-${x.id}" style="text-decoration:none;padding:8px 14px">${flag(x.id, 'xs')}${esc(x.name)}</a>`).join('')}</div></section>
    </div></section>`;
    $$('#lvTabs [data-lv]', main).forEach(b => b.onclick = () => { level = b.dataset.lv; draw(); $(`#lvTabs [data-lv="${level}"]`).focus(); });
    bindBuy(main, draw);
    const tilt = $('#tilt .slab');
    if (tilt && !RM.matches) {
      const box = $('#tilt');
      box.onpointermove = e => { const r = box.getBoundingClientRect(); tilt.style.setProperty('--ty', `${((e.clientX - r.left) / r.width - .5) * 22}deg`); tilt.style.setProperty('--tx', `${-((e.clientY - r.top) / r.height - .5) * 16}deg`); };
      box.onpointerleave = () => { tilt.style.removeProperty('--ty'); tilt.style.removeProperty('--tx'); };
    }
  };
  draw();
}
