'use strict';

/* ---------------------------------------------------------
   Change the wedding date here: the calendar and the
   countdown both follow it. +03:00 = Chișinău summer time
   (use +02:00 for a date between late October and late March).
   --------------------------------------------------------- */
const WEDDING_DATE = '2027-08-02T16:00:00+03:00';

const root = document.documentElement;
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const SVG_NS = 'http://www.w3.org/2000/svg';

// seeded random, so torn edges look the same on every visit
function random(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}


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
   Countdown
   ========================================================= */
function startCountdown() {
  const target = new Date(WEDDING_DATE).getTime();
  const fields = $$('#countdown .num');

  function update() {
    const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const values = {
      days: Math.floor(left / 86400),
      hours: Math.floor(left / 3600) % 24,
      minutes: Math.floor(left / 60) % 60,
      seconds: left % 60,
    };

    fields.forEach((field) => {
      const text = String(values[field.dataset.unit]).padStart(2, '0');
      if (field.textContent === text) return;
      field.textContent = text;
      field.classList.remove('tick');
      void field.offsetWidth; // restart the animation
      field.classList.add('tick');
    });

    if (left > 0) setTimeout(update, 1000 - (Date.now() % 1000) + 15);
  }

  update();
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
   Torn paper
   ========================================================= */
function buildTears() {
  $$('.tear').forEach((tear) => {
    const rand = random(Number(tear.dataset.seed));
    const height = tear.classList.contains('tear--tall') ? 40 : 26;

    function edge(base, amplitude) {
      const points = [];
      let drift = 0;
      for (let x = 0; x < 1000; x += 5 + rand() * 13) {
        drift = clamp(drift + (rand() - 0.5) * amplitude, -amplitude, amplitude);
        points.push(`${x.toFixed(1)},${(base + drift + (rand() - 0.5) * 4).toFixed(1)}`);
      }
      points.push(`1000,${(base + drift).toFixed(1)}`, `1000,${height}`, `0,${height}`);
      return points.join(' ');
    }

    tear.innerHTML = `<svg viewBox="0 0 1000 ${height}" preserveAspectRatio="none" aria-hidden="true">
      <polygon class="fibre" points="${edge(height * 0.36, height * 0.24)}"/>
      <polygon class="body" points="${edge(height * 0.62, height * 0.24)}"/>
    </svg>`;
  });
}

function buildTornPhotos() {
  $$('.torn-photo').forEach((photo) => {
    const rand = random(Number(photo.dataset.seed));

    function ragged(inset, amplitude) {
      const steps = 34;
      const jitter = () => (inset + rand() * amplitude).toFixed(1);
      const at = (i) => `${((i / steps) * 100).toFixed(2)}%`;
      const back = (i) => `${(100 - (i / steps) * 100).toFixed(2)}%`;
      const points = [];
      for (let i = 0; i < steps; i++) points.push(`${at(i)} ${jitter()}px`);
      for (let i = 0; i < steps; i++) points.push(`calc(100% - ${jitter()}px) ${at(i)}`);
      for (let i = 0; i < steps; i++) points.push(`${back(i)} calc(100% - ${jitter()}px)`);
      for (let i = 0; i < steps; i++) points.push(`${jitter()}px ${back(i)}`);
      return `polygon(${points.join(',')})`;
    }

    $('.torn-paper', photo).style.clipPath = ragged(0, 5);
    $('img', photo).style.clipPath = ragged(6, 5);
  });
}


/* =========================================================
   Envelope: embossed floral paper + lace edge
   ========================================================= */
function buildLaceTexture() {
  const size = 240;
  const cell = size / 4;
  const rand = random(7);
  let shapes = '';

  // small flowers and leaves on a jittered grid
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = col * cell + (row % 2) * (cell / 2) + rand() * 14;
      const y = row * cell + rand() * 14;
      const s = 0.42 + rand() * 0.5;

      let flower = '';
      for (let p = 0; p < 6; p++) {
        flower += `<path transform="rotate(${p * 60})" d="M0-5C-12-11-15-26-6-27Q0-23 6-27C15-26 12-11 0-5Z"/>`;
        flower += `<path transform="rotate(${p * 60})" d="M0-9v-10"/>`;
      }
      flower += '<circle r="4"/><circle r="1"/>';
      shapes += `<g transform="translate(${x} ${y}) rotate(${Math.floor(rand() * 60)}) scale(${s})">${flower}</g>`;

      shapes += `<g transform="translate(${x + cell / 2} ${y + cell / 2}) rotate(${Math.floor(rand() * 360)}) scale(${s})">
        <path d="M-15 0Q0-11 15 0Q0 11-15 0ZM-15 0H10M-24 7Q-20 0-15 0"/></g>`;
    }
  }

  // repeat around the tile so there are no seams
  let tiles = '';
  [-size, 0, size].forEach((dx) => [-size, 0, size].forEach((dy) => {
    tiles += `<use href="#m" x="${dx}" y="${dy}"/>`;
  }));

  const svg = `<svg xmlns="${SVG_NS}" width="${size}" height="${size}" fill="none" stroke-linecap="round">
    <defs><g id="m">${shapes}</g></defs>
    <g stroke="#8a7452" stroke-opacity=".11" stroke-width="2.2" transform="translate(1.2 1.5)">${tiles}</g>
    <g stroke="#fff" stroke-opacity=".85" stroke-width="1.8" fill="#fff" fill-opacity=".22">${tiles}</g>
  </svg>`;

  root.style.setProperty('--lace-tile', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}

function drawEnvelope() {
  const envelope = $('#envelope');
  if (!envelope) return;

  const W = envelope.clientWidth;
  const H = envelope.clientHeight;
  const side = H * 0.47;                 // flap edge at the screen sides
  const tip = H * 0.645;                 // flap point, where the seal sits
  const r = Math.min(46, W * 0.09);      // rounding of the point
  const rise = r * ((tip - side) / (W / 2));
  const left = [W / 2 - r, tip - rise];
  const right = [W / 2 + r, tip - rise];
  const edge = `M0 ${side} L${left} Q${W / 2} ${tip + rise * 0.2} ${right} L${W} ${side}`;

  $('.env-flap-paper').style.clipPath =
    `path('M0 0 H${W} V${side} L${right} Q${W / 2} ${tip + rise * 0.2} ${left} L0 ${side} Z')`;
  $('.env-pocket-paper').style.clipPath =
    `path('M0 ${side - 3} L${left[0]} ${left[1] - 3} Q${W / 2} ${tip - 3} ${right[0]} ${right[1] - 3} L${W} ${side - 3} V${H} H0 Z')`;

  // lace trim that follows the edge
  const lace = $('.env-lace');
  lace.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const guide = document.createElementNS(SVG_NS, 'path');
  guide.setAttribute('d', edge);
  lace.replaceChildren(guide);
  guide.setAttribute('fill', 'none');

  const length = guide.getTotalLength();
  const s = clamp(W / 390, 0.85, 1.25);
  const count = Math.round(length / (21 * s));
  const step = length / count;

  const at = (l, offset) => {
    const p = guide.getPointAtLength(l);
    const a = guide.getPointAtLength(Math.max(0, l - 2));
    const b = guide.getPointAtLength(Math.min(length, l + 2));
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    return {
      x: p.x - Math.sin(angle) * offset,
      y: p.y + Math.cos(angle) * offset,
      deg: (angle * 180) / Math.PI,
    };
  };

  let scallops = '';
  let details = '';

  for (let i = 0; i <= count; i++) {
    const c = at(i * step, 5 * s);
    scallops += `<circle cx="${c.x}" cy="${c.y}" r="${12.5 * s}"/>`;

    // eyelets around each scallop
    [-58, -20, 20, 58].forEach((a) => {
      const rad = ((c.deg + 90 + a) * Math.PI) / 180;
      details += `<circle class="hole" cx="${c.x + Math.cos(rad) * 8.6 * s}" cy="${c.y + Math.sin(rad) * 8.6 * s}" r="${1.5 * s}"/>`;
    });

    const m = at(i * step, -13 * s);
    if (i % 2 === 0) {
      let petals = '';
      for (let p = 0; p < 6; p++) {
        const rad = (p * Math.PI) / 3;
        petals += `<circle cx="${Math.cos(rad) * 6 * s}" cy="${Math.sin(rad) * 6 * s}" r="${4.2 * s}"/>`;
      }
      details += `<g class="bloom" transform="translate(${m.x} ${m.y})">${petals}<circle r="${2.6 * s}"/></g>`;
    } else {
      details += `<g class="bloom" transform="translate(${m.x} ${m.y}) rotate(${m.deg})">
        <ellipse rx="${7 * s}" ry="${2.8 * s}" transform="rotate(32)"/>
        <ellipse rx="${7 * s}" ry="${2.8 * s}" transform="rotate(-32)"/></g>`;
    }
  }

  lace.innerHTML = `
    <style>
      .base { fill: #fbf8f2; stroke: #d6ccba; stroke-width: .9; }
      .band { fill: none; stroke: #fbf8f2; stroke-width: ${24 * s}px; }
      .hole { fill: #cfc3ae; }
      .bloom * { fill: #fffdf9; stroke: #cbbfa9; stroke-width: .8; }
      .stitch { fill: none; stroke: #c4b7a0; stroke-width: 2.4; stroke-dasharray: 0 6.5; stroke-linecap: round; }
    </style>
    <g class="base">${scallops}</g>
    <path class="band" d="${edge}" transform="translate(0 ${-7 * s})"/>
    <path class="stitch" d="${edge}" transform="translate(0 ${-28 * s})"/>
    <path class="stitch" d="${edge}" transform="translate(0 ${-1 * s})"/>
    ${details}`;
}


/* =========================================================
   Scroll reveals
   ========================================================= */
function startReveals() {
  const elements = $$('[data-reveal]');

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  elements.forEach((el) => observer.observe(el));
}


/* =========================================================
   Program: winding route that draws itself while scrolling
   ========================================================= */
function setupTimeline() {
  const timeline = $('.timeline');
  const events = $$('.event', timeline);
  const base = $('.route-base', timeline);
  const fill = $('.route-fill', timeline);
  const marker = $('.route-marker', timeline);
  let nodes = [];
  let length = 0;
  let waiting = false;

  function build() {
    $('.route', timeline).setAttribute('viewBox', `0 0 ${timeline.clientWidth} ${timeline.clientHeight}`);

    nodes = events.map((event) => {
      const node = $('.event-node', event);
      return {
        x: event.offsetLeft + node.offsetLeft + node.offsetWidth / 2,
        y: event.offsetTop + node.offsetTop + node.offsetHeight / 2,
      };
    });

    let d = `M${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i++) {
      const from = nodes[i - 1];
      const to = nodes[i];
      const bend = (to.y - from.y) * 0.55;
      d += ` C${from.x} ${from.y + bend} ${to.x} ${to.y - bend} ${to.x} ${to.y}`;
    }

    base.setAttribute('d', d);
    fill.setAttribute('d', d);
    length = fill.getTotalLength();
    fill.style.strokeDasharray = length;
    update();
  }

  function update() {
    waiting = false;
    const reached = window.innerHeight * 0.68 - timeline.getBoundingClientRect().top;
    const y = clamp(reached, nodes[0].y, nodes[nodes.length - 1].y);

    // the route only ever goes down, so search for the length at this height
    let low = 0;
    let high = length;
    for (let i = 0; i < 18; i++) {
      const mid = (low + high) / 2;
      if (fill.getPointAtLength(mid).y < y) low = mid;
      else high = mid;
    }

    const point = fill.getPointAtLength(low);
    fill.style.strokeDashoffset = length - low;
    marker.setAttribute('transform', `translate(${point.x} ${point.y})`);

    events.forEach((event, i) => {
      const on = reached >= nodes[i].y - 2;
      event.classList.toggle('reached', on);
      if (on) event.classList.add('seen');
    });
  }

  window.addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  }, { passive: true });

  build();
  return build;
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
   Opening the envelope
   ========================================================= */
function setupEnvelope() {
  const envelope = $('#envelope');
  let opened = false;

  function open() {
    if (opened) return;
    opened = true;
    window.scrollTo(0, 0);
    envelope.classList.add('opening');

    setTimeout(() => {
      document.body.classList.add('is-open');
      startReveals();
    }, 500);

    setTimeout(() => {
      envelope.remove();
      root.classList.remove('locked');
    }, 1900);
  }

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
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

buildCalendar();
fixScriptLetters();
buildTears();
buildTornPhotos();
buildLaceTexture();
drawEnvelope();
setupEnvelope();
setupMusic();
startCountdown();
const rebuildTimeline = setupTimeline();

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    drawEnvelope();
    rebuildTimeline();
  }, 150);
});
window.addEventListener('load', rebuildTimeline);
