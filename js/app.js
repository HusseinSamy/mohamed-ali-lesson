import { LESSON, RANKS, CHAPTERS, FINAL } from './lesson.js?v=5';
import { icon } from './icons.js?v=5';
import { metalize, unmetalize, muted, setMuted, fanfare } from './fx.js?v=5';

// ---------- state (sessionStorage only: no accounts, gone when the tab closes) ----------
const KEY = 'ma-lesson-v2';
const fresh = () => ({ points: 0, streak: 0, scored: {}, stars: {}, final: null });
const state = (() => {
  try { return { ...fresh(), ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { return fresh(); }
})();
const save = () => { sessionStorage.setItem(KEY, JSON.stringify(state)); renderHud(); };

// Max points (streak bonuses excluded, so ranks stay reachable without perfect streaks).
const MAX = CHAPTERS.reduce((s, c) => s + c.quiz.length * 10 + c.story.reduce((t, b) =>
  t + (b.type === 'order' ? 10 : b.type === 'sort' ? b.items.length * 5 : 0), 0), 0)
  + FINAL.length * 10;

const ar = (n) => Number(n).toLocaleString('ar-EG');
const $ = (s, r = document) => r.querySelector(s);
const main = $('#main');
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const rankIndex = (p = state.points) => RANKS.reduce((r, k, i) => (p / MAX >= k.at ? i : r), 0);
const need = (k) => Math.ceil(k.at * MAX); // points needed for a rank
// Silver ring for the first ranks, gold from باشا up.
const medal = (i, metal) => `<span class="medal"${metal ? ` data-metal="${i >= 3 ? 'gold' : 'silver'}"` : ''}>${icon(RANKS[i].icon)}</span>`;

// Points are granted the first time an item is answered correctly, so retries help but can't be farmed.
function award(id, pts, correct, streaky) {
  const before = rankIndex();
  if (streaky) state.streak = correct ? state.streak + 1 : 0;
  let gained = 0;
  if (correct && !(id in state.scored)) {
    gained = pts + (streaky && state.streak >= 3 ? 5 : 0);
    state.scored[id] = gained;
    state.points += gained;
  }
  save();
  if (gained) toast(`+${ar(gained)} نقطة${streaky && state.streak >= 3 ? ` · سلسلة ×${ar(state.streak)}` : ''}`);
  const after = rankIndex();
  if (after > before) rankUp(after);
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 1600);
}

function rankUp(i) {
  const d = document.createElement('dialog');
  d.className = 'rankup';
  d.innerHTML = `${medal(i, true)}
    <p class="kicker">فرمان ترقية</p><h2>صرت ${RANKS[i].name}!</h2><p>${RANKS[i].note}</p>
    <button class="btn" autofocus>متابعة</button>`;
  document.body.append(d);
  d.showModal();
  fanfare();
  metalize(d);
  d.querySelector('button').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
}

// ---------- HUD ----------
function renderHud() {
  const i = rankIndex();
  const next = RANKS[i + 1];
  const from = RANKS[i].at * MAX;
  const pct = next ? Math.min(100, ((state.points - from) / (next.at * MAX - from)) * 100) : 100;
  $('#hud').innerHTML = `
    <a class="hud-rank" href="#/ranks" aria-label="سلّم الرتب">
      <span class="hud-name">${icon(RANKS[i].icon)}${RANKS[i].name}</span>
      <span class="bar" role="progressbar" aria-label="التقدم نحو الرتبة التالية" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span>
      <span class="hud-next">${next ? `التالي: ${next.name} · باقي ${ar(need(next) - state.points)} نقطة` : 'أعلى رتبة'}</span>
    </a>
    <div class="hud-pts"><b>${icon('star')}${ar(state.points)}</b><small>نقطة</small></div>
    <div class="hud-streak ${state.streak >= 3 ? 'hot' : ''}" title="إجابات صحيحة متتالية"><b>${icon('flame')}×${ar(state.streak)}</b><small>سلسلة</small></div>
    <button class="hud-mute" aria-label="${muted() ? 'تشغيل الأصوات' : 'كتم الأصوات'}" aria-pressed="${muted()}">${icon(muted() ? 'volume-x' : 'volume-2')}</button>`;
  $('.hud-mute').onclick = () => { setMuted(!muted()); renderHud(); };
}

// ---------- rank ladder: every rank, where you are, and what is next ----------
function ladder() {
  const i = rankIndex();
  const next = RANKS[i + 1];
  return `<ol class="ladder">${RANKS.map((k, j) => `
      <li class="rank ${j < i ? 'got' : j === i ? 'now' : 'locked'}">
        ${medal(j, j === i)}
        <span><span class="rank-name">${k.name}</span><small>${j === i ? 'رتبتك الآن · ' : ''}${k.note}</small></span>
        <span class="pts">${j <= i ? '✓' : `${ar(need(k))} نقطة`}</span>
      </li>`).reverse().join('')}</ol>
    <p class="next-rank">${next ? `معك <b>${ar(state.points)}</b> نقطة. تحتاج <b>${ar(need(next) - state.points)}</b> نقطة أخرى لتصير <b>${next.name}</b>.` : 'وصلت إلى أعلى رتبة. أحسنت!'}</p>`;
}

function ranks() {
  main.innerHTML = `<section class="wrap about"><a href="#/" class="backlink">الخريطة</a><h1>سُلّم الرتب</h1>
    <p class="lead">كل إجابة صحيحة ونشاط تُنجزه يمنحك نقاطًا ترفعك درجة في السُّلّم.</p>${ladder()}</section>`;
  metalize(main);
}

// ---------- router ----------
function route() {
  unmetalize();
  const [, view, id, step] = location.hash.split('/');
  if (view === 'c') {
    const c = CHAPTERS.find((x) => x.id === id) ?? CHAPTERS[0];
    if (step !== 'quiz') return chapter(c);
    main.innerHTML = `<div class="ch-head wrap"><a href="#/c/${c.id}" class="backlink">الحكاية</a><span class="ch-name">${c.title}</span></div><div id="quiz"></div>`;
    return quizView({ id: c.id, title: `اختبار سريع: ${c.title}`, questions: c.quiz, chapter: c, mount: $('#quiz') });
  }
  if (view === 'final') return quizView({ id: 'final', title: 'الاختبار الشامل', questions: FINAL, final: true });
  if (view === 'about') return about();
  if (view === 'ranks') return ranks();
  home();
}
addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); scrollTo(0, 0); });

const starsOf = (n = 0) => `<span class="stars" aria-label="${ar(n)} من ٣ نجوم">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;

// ---------- home ----------
function home() {
  const next = CHAPTERS.find((c) => !(c.id in state.stars)) ?? null;
  const allDone = !next;
  main.innerHTML = `
  <section class="hero wrap">
    <p class="meta">${LESSON.meta}</p>
    <h1>${LESSON.title}</h1>
    <p class="era">${LESSON.era}</p>
    <p class="pitch">حكاية تفاعلية في خمسة فصول. اقرأ، وجرّب، وأجب… واصعد سُلّم الرتب من <b>تلميذ</b> حتى <b>باني مصر الحديثة</b>.</p>
    <a class="btn big" href="${allDone ? '#/final' : `#/c/${next.id}`}">${state.points ? (allDone ? 'إلى الاختبار الشامل' : 'تابع الحكاية') : 'ابدأ الحكاية'}</a>
    <figure><img src="assets/img/hero.jpg" alt="القلعة ومسجد بقبة ذهبية ومئذنتين عند الغروب، ومراكب شراعية على النيل" fetchpriority="high"></figure>
  </section>
  <section class="wrap intro">
    <h2>عمّ تحكي هذه الحكاية؟</h2>
    ${LESSON.intro.map((p) => `<p>${p}</p>`).join('')}
    <div class="parts">${LESSON.parts.map(([t, d]) => `<div><b>${t}</b>${d}</div>`).join('')}</div>
  </section>
  <section class="wrap">
    <h2>كيف تلعب؟</h2>
    <ol class="how">${LESSON.how.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
  </section>
  <section class="wrap">
    <h2>فصول الحكاية</h2>
    <ol class="nile">
      ${CHAPTERS.map((c, i) => `
        <li class="station ${c.id in state.stars ? 'done' : ''} ${next === c ? 'current' : ''}">
          <a href="#/c/${c.id}">
            <img src="${c.img.replace(".jpg", "-t.jpg")}" alt="" loading="lazy">
            <span class="st-body">
              <span class="st-num">الفصل ${ar(i + 1)} · ${LESSON.parts[c.part][0].split(':')[1].trim()}</span>
              <span class="st-title">${c.title}</span>
              <span class="st-sub">${c.hook}</span>
              ${c.id in state.stars ? starsOf(state.stars[c.id]) : ''}
            </span>
          </a>
        </li>`).join('')}
      <li class="station final ${state.final != null ? 'done' : ''} ${allDone && state.final == null ? 'current' : ''}">
        <a href="#/final">
          <span class="seal" aria-hidden="true">خ</span>
          <span class="st-body">
            <span class="st-num">المحطة الأخيرة</span>
            <span class="st-title">الاختبار الشامل</span>
            <span class="st-sub">${ar(FINAL.length)} سؤالًا من كل المحطات${state.final != null ? ` · أفضل نتيجة ${ar(state.final)}/${ar(FINAL.length)}` : ''}</span>
          </span>
        </a>
      </li>
    </ol>
  </section>
  <section class="wrap">
    <h2>سُلّم الرتب</h2>
    ${ladder()}
    <p class="aside"><a href="#/about">لماذا صُمّم الدرس بهذه الطريقة؟ (الأساس البحثي)</a></p>
  </section>`;
  metalize(main);
}

// ---------- chapter: one interactive article ----------
function chapter(c) {
  const n = CHAPTERS.indexOf(c);
  main.innerHTML = `<div class="ch-head wrap"><a href="#/" class="backlink">الخريطة</a><span class="ch-name">الفصل ${ar(n + 1)}</span></div>
    <article class="story wrap">
      <figure class="cover"><img src="${c.img}" alt="${c.alt}"></figure>
      <h1>${c.title}</h1><p class="lead">${c.hook}</p>
      ${c.story.map((b, i) => typeof b === 'string' ? `<p>${b}</p>`
        : b.type === 'h' ? `<h2>${b.text}</h2>`
        : b.type === 'quote' ? `<blockquote><p>«${b.text}»</p><cite>${b.by}</cite></blockquote>`
        : b.type === 'next' ? `<p class="teaser">${b.text}</p>`
        : `<section class="step card" data-i="${i}"><p class="kicker">توقّف وجرّب</p></section>`).join('')}
    </article>
    <nav class="next wrap"><a class="btn big" href="#/c/${c.id}/quiz">إلى الاختبار السريع</a></nav>`;
  main.querySelectorAll('.step').forEach((box) => {
    const i = Number(box.dataset.i), st = c.story[i];
    const inner = document.createElement('div');
    box.append(inner);
    ({ flip, order, sort, map, video })[st.type](inner, st, `${c.id}:${i}`, () => box.classList.add('done'));
  });
}

const read = (box, st, _id, done) => {
  box.innerHTML = `<h2>${st.title}</h2>${st.body.map((p) => `<p class="card">${p}</p>`).join('')}`;
  done();
};

function flip(box, st, _id, done) {
  box.innerHTML = `<h2>${st.title}</h2><p class="prompt">${st.prompt}</p>
    <div class="flips">${st.cards.map(([f, b]) => `<button class="flipcard" aria-pressed="false"><span class="front">${f}</span><span class="face-b">${b}</span></button>`).join('')}</div>`;
  const cards = [...box.querySelectorAll('.flipcard')];
  cards.forEach((b) => (b.onclick = () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'false');
    b.classList.add('seen');
    if (cards.every((x) => x.classList.contains('seen'))) done();
  }));
}

function order(box, st, id, done) {
  let pos = 0, mistakes = 0;
  box.innerHTML = `<h2>${st.title}</h2><p class="prompt">${st.prompt}</p>
    <ol class="placed" aria-live="polite"></ol>
    <div class="pool">${shuffle(st.items.map((t, i) => [t, i])).map(([t, i]) => `<button class="chip" data-i="${i}">${t}</button>`).join('')}</div>
    <p class="feedback" aria-live="polite"></p>`;
  const fb = $('.feedback', box);
  box.querySelectorAll('.chip').forEach((b) => (b.onclick = () => {
    if (Number(b.dataset.i) !== pos) {
      mistakes++;
      fb.textContent = 'ليس بعد… فكّر: ماذا حدث قبل ذلك؟';
      fb.className = 'feedback bad';
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      return;
    }
    $('.placed', box).insertAdjacentHTML('beforeend', `<li>${b.textContent}</li>`);
    b.remove();
    fb.textContent = '';
    if (++pos === st.items.length) {
      fb.innerHTML = `${mistakes ? 'رتّبتها! ' : 'ممتاز، من أول محاولة! '}${st.explain}`;
      fb.className = 'feedback good';
      award(id, mistakes ? 4 : 10, true, false);
      done();
    }
  }));
}

function sort(box, st, id, done) {
  const items = shuffle(st.items.map((it, i) => [...it, i]));
  let k = 0, right = 0;
  box.innerHTML = `<h2>${st.title}</h2><p class="prompt">${st.prompt}</p>
    <div class="sorter"><p class="sort-item" aria-live="polite"></p>
    <div class="bins">${st.bins.map((b, i) => `<button class="bin" data-b="${i}">${b}</button>`).join('')}</div>
    <p class="feedback" aria-live="polite"></p><p class="tally"></p></div>`;
  const item = $('.sort-item', box), fb = $('.feedback', box), bins = [...box.querySelectorAll('.bin')];
  const show = () => {
    item.textContent = items[k][0];
    $('.tally', box).textContent = `${ar(k + 1)} / ${ar(items.length)}`;
  };
  show();
  bins.forEach((b) => (b.onclick = () => {
    if (k >= items.length || bins[0].disabled) return;
    const [text, bin, i] = items[k];
    const ok = Number(b.dataset.b) === bin;
    if (ok) right++;
    award(`${id}:${i}`, 5, ok, false);
    fb.innerHTML = ok ? `صحيح ✓ «${text}» ← ${st.bins[bin]}` : `ليس تمامًا: «${text}» ← <b>${st.bins[bin]}</b>`;
    fb.className = `feedback ${ok ? 'good' : 'bad'}`;
    bins.forEach((x) => (x.disabled = true));
    setTimeout(() => {
      bins.forEach((x) => (x.disabled = false));
      if (++k < items.length) return show();
      item.classList.add('done');
      item.textContent = `✓ أنهيت التصنيف: ${ar(right)} من ${ar(items.length)} صحيحة.`;
      $('.tally', box).textContent = '';
      $('.bins', box).hidden = true;
      done();
    }, ok ? 900 : 1700);
  }));
}

function map(box, st, _id, done) {
  const seen = new Set();
  box.innerHTML = `<h2>${st.title}</h2><p class="prompt">${st.prompt}</p>
    <div class="map" role="group" aria-label="مخطط توضيحي لاتجاهات التوسع، غير مرسوم بمقياس">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="sea" d="M0 0 H100 V30 Q70 38 50 30 T0 34 Z"/>
        <path class="sea" d="M58 44 L66 44 L92 100 L82 100 Z"/>
        ${st.regions.map((r) => `<line x1="50" y1="52" x2="${r.x}" y2="${r.y}"/>`).join('')}
      </svg>
      <span class="egypt" style="left:50%;top:52%">مصر</span>
      ${st.regions.map((r) => `<button class="region" data-id="${r.id}" style="left:${r.x}%;top:${r.y}%">${r.name}</button>`).join('')}
    </div>
    <p class="card map-info" aria-live="polite">اختر منطقة.</p>`;
  box.querySelectorAll('.region').forEach((b) => (b.onclick = () => {
    const r = st.regions.find((x) => x.id === b.dataset.id);
    $('.map-info', box).innerHTML = `<b>${r.name}:</b> ${r.text}`;
    b.classList.add('seen');
    seen.add(r.id);
    if (seen.size === st.regions.length) done();
  }));
}

function video(box, st, _id, done) {
  box.innerHTML = `<h2>${st.title}</h2><video controls playsinline preload="metadata" poster="${st.poster}">
      <source src="${st.src}" type="video/mp4">
      <track kind="captions" srclang="ar" label="العربية" src="${st.captions}" default>
    </video>`;
  done(); // never gate progress on media playback
}

// ---------- quiz (chapter quick quiz + final test share one engine) ----------
function quizView({ id, title, questions, chapter: c, final, mount = main }) {
  const qs = final ? shuffle(questions.map((q, i) => ({ ...q, i }))) : questions.map((q, i) => ({ ...q, i }));
  let k = 0, right = 0;
  const byCh = {};
  const ask = () => {
    const q = qs[k];
    const opts = q.options.length > 2 ? shuffle(q.options.map((o, i) => [o, i])) : q.options.map((o, i) => [o, i]);
    mount.innerHTML = `<section class="quiz wrap">
      <p class="kicker">${title} · سؤال ${ar(k + 1)} من ${ar(qs.length)}</p>
      <h2 class="q">${q.q}</h2>
      <div class="opts">${opts.map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
      <div class="why" aria-live="polite"></div></section>`;
    mount.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      const ok = Number(b.dataset.i) === q.a;
      if (ok) right++;
      if (final) { byCh[q.ch] ??= [0, 0]; byCh[q.ch][1]++; if (ok) byCh[q.ch][0]++; }
      award(`${id}:q${q.i}`, 10, ok, true);
      mount.querySelectorAll('.opt').forEach((x) => {
        x.disabled = true;
        if (Number(x.dataset.i) === q.a) x.classList.add('right');
      });
      if (!ok) b.classList.add('wrong');
      $('.why', mount).innerHTML = `<p class="feedback ${ok ? 'good' : 'bad'}">${ok ? 'إجابة صحيحة!' : 'إجابة غير صحيحة.'} ${q.why}</p>
        <button class="btn" id="go">${k + 1 < qs.length ? 'السؤال التالي' : 'النتيجة'}</button>`;
      $('#go', mount).focus();
      $('#go', mount).onclick = () => (++k < qs.length ? ask() : result());
    }));
  };
  const result = () => {
    const ratio = right / qs.length;
    if (final) {
      state.final = Math.max(state.final ?? 0, right);
      save();
      const weak = CHAPTERS.filter((ch) => byCh[ch.id] && byCh[ch.id][0] < byCh[ch.id][1]);
      mount.innerHTML = `<section class="result wrap">
        <div class="seal big" aria-hidden="true">${ar(right)}</div>
        <h1>نتيجتك ${ar(right)} من ${ar(qs.length)}</h1>
        <p class="lead">رتبتك الآن: <b>${RANKS[rankIndex()].name}</b> · مجموع نقاطك ${ar(state.points)}</p>
        <ul class="breakdown">${CHAPTERS.map((ch) => {
          const [r, t] = byCh[ch.id] ?? [0, 0];
          return `<li><span>${ch.title}</span><span class="bar"><i style="width:${t ? (r / t) * 100 : 0}%"></i></span><span>${ar(r)}/${ar(t)}</span></li>`;
        }).join('')}</ul>
        ${weak.length ? `<p>راجع هذه المحطات ثم أعد المحاولة:</p><div class="row">${weak.map((ch) => `<a class="btn ghost" href="#/c/${ch.id}">${ch.title}</a>`).join('')}</div>` : '<p class="lead">أتقنت الدرس كله. أحسنت!</p>'}
        <div class="row"><button class="btn" id="again">أعد الاختبار</button><a class="btn ghost" href="#/">الخريطة</a></div></section>`;
    } else {
      const stars = ratio === 1 ? 3 : ratio >= 0.75 ? 2 : ratio >= 0.5 ? 1 : 0;
      state.stars[id] = Math.max(state.stars[id] ?? 0, stars);
      save();
      const nextCh = CHAPTERS[CHAPTERS.indexOf(c) + 1];
      mount.innerHTML = `<section class="result wrap">
        <p class="kicker">انتهت محطة ${c.title}</p>
        <div class="big-stars">${starsOf(stars)}</div>
        <h1>${ar(right)} من ${ar(qs.length)} إجابات صحيحة</h1>
        <p class="lead">${stars === 3 ? 'أداء كامل!' : 'تستطيع إعادة الاختبار لتحسين نجومك. النقاط تُحسب مرة واحدة لكل سؤال.'}</p>
        <div class="row">${nextCh ? `<a class="btn" href="#/c/${nextCh.id}">المحطة التالية: ${nextCh.title}</a>` : '<a class="btn" href="#/final">إلى الاختبار الشامل</a>'}
        <button class="btn ghost" id="again">أعد الاختبار</button><a class="btn ghost" href="#/">الخريطة</a></div></section>`;
    }
    $('#again', mount).onclick = () => quizView({ id, title, questions, chapter: c, final, mount });
  };
  ask();
}

// ---------- research rationale ----------
function about() {
  const rows = [
    ['الدرس حكاية تُروى، لا قائمة نقاط', 'النصوص القصصية تُفهم وتُتذكّر أفضل من النصوص التقريرية (تحليل بعدي لأكثر من ٣٣ ألف مشارك).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577/', 'Mar, Li, Nguyen & Ta 2021, meta-analysis'],
    ['تقسيم الحكاية إلى فصول قصيرة، وفكرة واحدة في كل شاشة', 'مبدأ التجزئة (Segmenting) لماير: المتعلم يتحكم في سرعته، فيقل الحمل المعرفي.', 'https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf', 'Mayer, Research-Based Principles for Multimedia Instruction'],
    ['اختبار سريع بعد كل محطة، واختبار شامل في النهاية', 'أثر الاسترجاع (Testing Effect): التذكر النشط يثبّت المعلومة أكثر من إعادة القراءة.', 'https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/retrievalpractice/', 'Roediger & Karpicke 2006 · Carnegie Mellon'],
    ['شرح فوري بعد كل إجابة', 'التغذية الراجعة هي الآلية الأساسية التي يعمل بها التلعيب.', 'https://link.springer.com/article/10.1007/s10648-019-09498-w', 'Sailer & Homner 2020, meta-analysis'],
    ['ترتيب وتصنيف وخريطة وبطاقات قبل الاختبار', 'إطار ICAP: الأنشطة الفاعلة والبنّاءة تتفوق على التلقي السلبي.', 'https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf', 'Chi & Wylie 2014'],
    ['نقاط ونجوم ورتب (تلميذ ← باشا) بدل لوحة الصدارة', 'يدعم التلعيب الإحساس بالكفاءة والاستقلالية، أما لوحات الصدارة فقد تحبط المتأخرين، ولا يوجد مستخدمون هنا أصلًا.', 'https://link.springer.com/article/10.1007/s11423-023-10337-7', 'SDT & gamification meta-analysis, ETR&D 2023'],
    ['فيديو واحد قصير (أقل من دقيقة)', 'مشاهدة الفيديو تنخفض بشدة بعد ٦ دقائق، والأقصر أفضل.', 'https://www.cs.rochester.edu/hci/pubs/pdfs/edX-MOOC-video-production-and-engagement_LAS-2014.pdf', 'Guo, Kim & Rubin 2014'],
  ];
  main.innerHTML = `<section class="wrap about">
    <a href="#/" class="backlink">الخريطة</a>
    <h1>لماذا صُمّم الدرس بهذه الطريقة؟</h1>
    <p class="lead">كل عنصر في الرحلة مبني على نتيجة بحثية عن التعلم والتحفيز.</p>
    ${rows.map(([what, why, url, src]) => `<article class="card"><h3>${what}</h3><p>${why}</p><p class="src"><a href="${url}" target="_blank" rel="noopener" dir="ltr">${src}</a></p></article>`).join('')}
  </section>`;
}

renderHud();
route();
