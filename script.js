'use strict';

/* ---------------------------------------------------------
   Change the wedding date here: the calendar and the
   countdown both follow it. +03:00 = Chișinău summer time
   (use +02:00 for a date between late October and late March).
   --------------------------------------------------------- */
const WEDDING_DATE = '2027-08-02T16:00:00+03:00';

/* Loading screen, in milliseconds: it shows for at least MIN, and leaves
   MAX after the page was opened even if something is still downloading. */
const LOADER_MIN = 300;
const LOADER_MAX = 800;

const root = document.documentElement;
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const idle = () => new Promise((resolve) => {
  if ('requestIdleCallback' in window) requestIdleCallback(resolve, { timeout: 400 });
  else setTimeout(resolve, 60);
});


/* =========================================================
   Calendar
   ========================================================= */
function buildCalendar() {
  const [year, month, day] = WEDDING_DATE.slice(0, 10).split('-').map(Number);
  const months = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];

  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7; // Monday first
  const total = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<span class="dow">${d}</span>`);
  for (let i = 0; i < offset; i++) cells.push('<span></span>');

  for (let i = 1; i <= total; i++) {
    if (i !== day) {
      cells.push(`<span>${i}</span>`);
      continue;
    }
    cells.push(`<span class="is-wedding">${i}
      <svg class="scribble" viewBox="0 0 60 46" aria-hidden="true">
        <path pathLength="1" d="M41 7C27 1 6 8 4 23c-1 15 17 21 32 19 14-2 23-11 21-23C55 8 41 3 27 5c-8 1-14 4-18 9"/>
      </svg></span>`);
  }

  $('#calMonth').textContent = `${months[month - 1]} ${year}`;
  $('#calGrid').innerHTML = cells.join('');
}


/* =========================================================
   Flip clock (only works while it is on screen)
   ========================================================= */
function createFlip(element) {
  // two still halves, then the two leaves that fall over them
  element.innerHTML = ['top', 'bottom', 'top leaf', 'bottom leaf']
    .map((kind) => `<span class="half half--${kind}"><b></b></span>`).join('');
  const [top, bottom, topLeaf, bottomLeaf] = element.children;
  [bottom, topLeaf, bottomLeaf].forEach((half) => half.setAttribute('aria-hidden', 'true'));
  const write = (half, text) => { half.firstChild.textContent = text; };
  const FALL = 260;
  let shown = null;

  return (text, animate) => {
    if (text === shown) return;
    const previous = shown;
    shown = text;
    write(top, text);

    if (!animate || previous === null) {
      write(bottom, text);
      return;
    }

    write(bottom, previous);
    write(topLeaf, previous);
    write(bottomLeaf, text);
    topLeaf.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }],
      { duration: FALL, easing: 'ease-in' },
    );
    bottomLeaf.animate(
      [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
      { duration: FALL, delay: FALL, easing: 'ease-out' },
    ).onfinish = () => write(bottom, shown);
  };
}

function startCountdown() {
  const target = new Date(WEDDING_DATE).getTime();
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flips = $$('#countdown .flip').map((element) => [element.dataset.unit, createFlip(element)]);
  let timer;

  function update(animate) {
    const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const values = {
      days: Math.floor(left / 86400),
      hours: Math.floor(left / 3600) % 24,
      minutes: Math.floor(left / 60) % 60,
      seconds: left % 60,
    };
    flips.forEach(([unit, show]) => show(String(values[unit]).padStart(2, '0'), animate && !calm));
    if (left > 0) timer = setTimeout(update, 1000 - (Date.now() % 1000) + 15, true);
  }

  new IntersectionObserver(([entry]) => {
    clearTimeout(timer);
    if (entry.isIntersecting) update(false);
  }, { rootMargin: '50% 0px' }).observe($('#countdown'));
}


/* =========================================================
   Handwriting font: it has no comma-below Ș/Ț, but its
   cedilla glyphs are drawn with a comma, so swap them.
   Works for any text pasted into a .script element.
   ========================================================= */
function fixScriptLetters() {
  const map = { 'Ș': 'Ş', 'ș': 'ş', 'Ț': 'Ţ', 'ț': 'ţ' };

  $$('.script').forEach((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      node.nodeValue = node.nodeValue.normalize('NFC').replace(/[ȘșȚț]/g, (c) => map[c]);
    }
  });
}


/* =========================================================
   Loading screen: waits for what the first screens need
   ========================================================= */
async function runLoader() {
  const loader = $('#loader');
  const bar = $('.loader-bar', loader);
  const textures = ['grain', 'lace-paper', 'lace-trim'].map((name) => {
    const image = new Image();
    image.src = `images/textures/${name}.webp`;
    return image;
  });

  const tasks = [
    document.fonts.load('20px Handwriting'),
    ...[...textures, ...$$('.env-seal img, .hero-photo, .hero-crest img')].map((image) => image.decode()),
  ];

  let done = 0;
  const step = () => {
    done += 1;
    bar.style.transform = `scaleX(${done / tasks.length})`;
  };
  const everything = Promise.all(tasks.map((task) => task.then(step, step)));

  await Promise.all([wait(LOADER_MIN), Promise.race([everything, wait(LOADER_MAX - performance.now())])]);
  bar.style.transform = 'scaleX(1)';
  await wait(120);
  loader.remove();
}

/* Then, while the guest looks at the envelope: load and decode the
   other images one by one, so nothing is decoded during a scroll. */
async function loadRestInBackground() {
  for (const image of $$('img[loading="lazy"]')) {
    await idle();
    image.loading = 'eager';
    await image.decode().catch(() => {});
  }
  $('#song').preload = 'metadata';
}


/* =========================================================
   Scroll animations. The browser does all the moving (CSS
   transform + opacity); JS only adds classes, never on scroll.
   ========================================================= */
const ABOVE = '99999px'; // anything already scrolled past counts as seen

function once(selector, className, options) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add(className);
      observer.unobserve(entry.target);
    });
  }, options);
  $$(selector).forEach((element) => observer.observe(element));
}

function whileInside(selector, className, rootMargin) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle(className, entry.isIntersecting));
  }, { rootMargin });
  $$(selector).forEach((element) => observer.observe(element));
}

// .near: about a screen away, the browser draws the element in advance
function prepareAnimations() {
  whileInside('[data-reveal], .event, .calendar', 'near', '90% 0px');
}

function startAnimations() {
  // .in: slide / fade / write
  once('[data-reveal]', 'in', { threshold: 0.12, rootMargin: `${ABOVE} 0px -6% 0px` });
  // .lit: program bulb together with the wire that leads to it
  once('.event', 'lit', { threshold: 0.5, rootMargin: `${ABOVE} 0px -32% 0px` });
  // .live: endless animations run only in sections that are on screen
  whileInside('main > *', 'live', '0px');
}


/* =========================================================
   Map: heavy, so it waits for a pause in scrolling
   ========================================================= */
function setupMap() {
  const frame = $('.map iframe');
  let timer;

  const load = () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', postpone);
    near.disconnect();
    visible.disconnect();
    if (!frame.src) frame.src = frame.dataset.src;
  };
  const postpone = () => {
    clearTimeout(timer);
    timer = setTimeout(load, 300);
  };

  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    window.addEventListener('scroll', postpone, { passive: true });
    postpone();
  }, { rootMargin: '200% 0px' });
  const visible = new IntersectionObserver(([entry]) => entry.isIntersecting && load());

  near.observe(frame);
  visible.observe(frame);
}


/* =========================================================
   Music
   ========================================================= */
function setupMusic() {
  const section = $('.music');
  const song = $('#song');

  $('.music-btn').addEventListener('click', () => {
    song.currentTime = 0; // every tap starts the song from the beginning
    song.play().catch(() => section.classList.remove('playing'));
  });

  song.addEventListener('playing', () => section.classList.add('playing'));
  song.addEventListener('pause', () => section.classList.remove('playing'));
  song.addEventListener('ended', () => section.classList.remove('playing'));
}


/* =========================================================
   Envelope
   ========================================================= */
function setupEnvelope() {
  const envelope = $('#envelope');
  let opened = false;

  // tilt the lace so it follows the flap on any screen shape
  function fit() {
    const { clientWidth: width, clientHeight: height } = envelope;
    envelope.style.setProperty('--edge-angle', `${Math.atan2(height * 0.175, width / 2)}rad`);
    envelope.style.setProperty('--trim', clamp(width / 390, 0.85, 1.25));
  }

  async function open() {
    if (opened) return;
    opened = true;
    window.removeEventListener('resize', fit);
    envelope.classList.add('opening');

    await wait(500);
    document.body.classList.add('is-open');
    await wait(1400);
    envelope.remove();
    root.classList.remove('locked');
    startAnimations();
  }

  fit();
  window.addEventListener('resize', fit);
  envelope.addEventListener('click', open);
  envelope.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    open();
  });
}


/* =========================================================
   Start
   ========================================================= */
async function start() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  setupEnvelope();
  fixScriptLetters();
  buildCalendar();
  await runLoader();

  prepareAnimations();
  setupMusic();
  startCountdown();
  setupMap();
  loadRestInBackground();
}

start();
