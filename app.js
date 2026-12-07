const sounds = {
  "q": [
    "bubbles",
    "#1abc9c"
  ],
  "w": [
    "clay",
    "#2ecc71"
  ],
  "e": [
    "confetti",
    "#3498db"
  ],
  "r": [
    "corona",
    "#9b59b6"
  ],
  "t": [
    "dotted-spiral",
    "#34495e"
  ],
  "y": [
    "flash-1",
    "#16a085"
  ],
  "u": [
    "flash-2",
    "#27ae60"
  ],
  "i": [
    "flash-3",
    "#2980b9"
  ],
  "o": [
    "glimmer",
    "#8e44ad"
  ],
  "p": [
    "moon",
    "#2c3e50"
  ],
  "a": [
    "pinwheel",
    "#f1c40f"
  ],
  "s": [
    "piston-1",
    "#e67e22"
  ],
  "d": [
    "piston-2",
    "#e74c3c"
  ],
  "f": [
    "prism-1",
    "#95a5a6"
  ],
  "g": [
    "prism-2",
    "#f39c12"
  ],
  "h": [
    "prism-3",
    "#d35400"
  ],
  "j": [
    "splits",
    "#1abc9c"
  ],
  "k": [
    "squiggle",
    "#2ecc71"
  ],
  "l": [
    "strike",
    "#3498db"
  ],
  "z": [
    "suspension",
    "#9b59b6"
  ],
  "x": [
    "timer",
    "#34495e"
  ],
  "c": [
    "ufo",
    "#16a085"
  ],
  "v": [
    "veil",
    "#27ae60"
  ],
  "b": [
    "wipe",
    "#2980b9"
  ],
  "n": [
    "zig-zag",
    "#8e44ad"
  ],
  "m": [
    "moon",
    "#2c3e50"
  ]
};

const pads = document.querySelector('#pads');
const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#beat-status');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const loaded = new Map();
const buttons = new Map();
let bursts = [];
let frame = 0;
let hit = 0;
let width = 1;
let height = 1;

function resize() {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  width = Math.max(canvas.clientWidth, 1);
  height = Math.max(canvas.clientHeight, 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}
resize();
new ResizeObserver(resize).observe(canvas);

function draw(now) {
  frame = 0;
  ctx.clearRect(0, 0, width, height);
  bursts = bursts.filter(burst => now - burst.start < burst.life);
  for (const burst of bursts) {
    const progress = Math.max(0, (now - burst.start) / burst.life);
    const radius = (reduceMotion.matches ? .045 : .025 + .26 * progress) * Math.min(width, height);
    ctx.strokeStyle = burst.color;
    ctx.globalAlpha = (1 - progress) * .85;
    ctx.lineWidth = Math.max(1, 6 * (1 - progress));
    for (const ring of [1, .7, .45]) {
      ctx.beginPath();
      ctx.arc(width * burst.x, height * burst.y, radius * ring, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (bursts.length) frame = requestAnimationFrame(draw);
}

function playPad(key) {
  if (!Object.hasOwn(sounds, key)) return;
  const [sample, color] = sounds[key];
  if (!loaded.has(sample)) {
    const audio = new Audio(`sounds/${sample}.mp3`);
    audio.preload = 'auto';
    loaded.set(sample, audio);
  }
  const audio = loaded.get(sample);
  if (audio.currentTime > 0) audio.currentTime = 0;
  const currentHit = ++hit;
  status.textContent = `${key.toUpperCase()} · ${sample.replace(/-/g, ' ')}`;
  audio.play().catch(error => {
    if (currentHit === hit && error.name !== 'AbortError') status.textContent = 'Sound unavailable. The visual pads still work.';
  });

  const button = buttons.get(key);
  button.classList.add('is-hit');
  clearTimeout(button.hitTimer);
  button.hitTimer = setTimeout(() => button.classList.remove('is-hit'), 160);
  const start = performance.now();
  bursts.push({ color, start, life: reduceMotion.matches ? 200 : 780,
    x: .15 + Math.random() * .7, y: .15 + Math.random() * .7 });
  if (bursts.length > 28) bursts = bursts.slice(-28);
  if (!frame) frame = requestAnimationFrame(draw);
}

for (const [key, [sample, color]] of Object.entries(sounds)) {
  const button = document.createElement('button');
  button.className = 'pad';
  button.type = 'button';
  button.textContent = key.toUpperCase();
  button.setAttribute('aria-label', `Play ${sample.replace(/-/g, ' ')} (${key.toUpperCase()})`);
  button.style.setProperty('--pad-color', color);
  button.addEventListener('click', () => playPad(key));
  buttons.set(key, button);
  pads.append(button);
}

document.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
      event.target?.closest?.('input, textarea, select, [contenteditable]')) return;
  playPad(event.key.toLowerCase());
});
