const $ = s => document.querySelector(s);
const TARGET = Date.parse('2027-01-01T00:00:00+08:00'); // Philippine Time
const small = innerWidth < 700;

/* ---------- Sky: golden stars and fireworks ---------- */
const canvas = $('#sky'), ctx = canvas.getContext('2d');
const COLORS = ['#f0d59a', '#ff8fb8', '#b58cff', '#6fb4ff', '#ffffff'];
let W, H, parts = [];
function resize() {
  const r = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * r; canvas.height = H * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}
addEventListener('resize', resize); resize();
const stars = Array.from({ length: small ? 35 : 80 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6 }));

function burst(x, y) {
  const color = COLORS[Math.random() * COLORS.length | 0];
  const n = small ? 45 : 90;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * i / n, v = Math.random() * 4 + 1.5;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: i % 7 ? color : '#fff' });
  }
}
function show(count) {
  for (let i = 0; i < count; i++)
    setTimeout(() => burst(W * (.1 + Math.random() * .8), H * (.12 + Math.random() * .45)), i * 350);
}
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#f0d59a';
  for (const s of stars) {
    ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(t / 900 + s.p));
    ctx.fillRect(s.x * W, (s.y * H + t / 120) % H, 2, 2);
  }
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .045; p.life -= .012;
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.strokeStyle = p.color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3, p.y - p.vy * 3); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* ---------- Countdown ---------- */
let opened = false, celebrated = false;
function countdown() {
  const left = Math.max(0, TARGET - Date.now());
  const sec = Math.floor(left / 1000);
  const values = { d: sec / 86400, h: sec / 3600 % 24, m: sec / 60 % 60, s: sec % 60 };
  for (const id in values) {
    const el = $('#' + id), text = String(Math.floor(values[id])).padStart(2, '0');
    if (el.textContent !== text) {
      el.textContent = text;
      el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    }
  }
  if (left === 0) {
    $('#cdTitle').textContent = 'HAPPY NEW YEAR 2027, VENCY MARIE! ❤️';
    $('#timer').hidden = true;
    if (opened && !celebrated) { celebrated = true; show(30); hearts(30); }
  }
}
setInterval(countdown, 250); countdown();

/* ---------- Opening screen ---------- */
$('#openBtn').onclick = () => {
  opened = true;
  $('#welcome').classList.add('gone');
  $('#main').hidden = false;
  document.body.classList.remove('locked');
  scrollTo(0, 0);
  setTimeout(() => $('#welcome').hidden = true, 1100);
  show(6); toggleMusic(); countdown();
};

/* ---------- Hearts, hug and surprise ---------- */
function hearts(n, icons = ['❤️', '💗', '✨']) {
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.className = 'float';
    el.textContent = icons[i % icons.length];
    el.style.cssText = `left:${Math.random() * 95}vw;font-size:${14 + Math.random() * 22}px;animation-delay:${Math.random() * 2}s`;
    el.onanimationend = () => el.remove();
    document.body.append(el);
  }
}
setInterval(() => { if (opened && !document.hidden) hearts(1); }, 1800);

function popup(text) { $('#modalText').textContent = text; $('#modal').hidden = false; $('#closeBtn').focus(); }
$('#closeBtn').onclick = () => $('#modal').hidden = true;
addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').hidden = true; });
$('#hugBtn').onclick = () => { hearts(25, ['🤗', '💗']); popup('Sending you the warmest, tightest hug, Vency. Stay here as long as you need. 🤗'); };
$('#heartBtn').onclick = () => { hearts(20); popup('Surprise: of all the things this year gave me, you are one I am most thankful for. ❤️'); };
document.querySelectorAll('.fire').forEach(b => b.onclick = () => show(12));

/* ---------- Scroll reveal ---------- */
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); observer.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

/* ---------- Music: original music-box tune made with Web Audio (royalty-free) ---------- */
// To use your own song, set SONG = 'music.mp3' and put the file in this folder.
const SONG = '';
const song = SONG ? Object.assign(new Audio(SONG), { loop: true }) : null;
const NOTES = [523, 659, 784, 988, 440, 523, 659, 784, 349, 440, 523, 659, 392, 494, 587, 784];
let audio, loop, step = 0, playing = false;
function note() {
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
  osc.frequency.value = NOTES[step++ % NOTES.length];
  gain.gain.setValueAtTime(.12, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + 1.6);
  osc.connect(gain).connect(audio.destination);
  osc.start(t); osc.stop(t + 1.6);
}
function toggleMusic() {
  playing = !playing;
  if (song) playing ? song.play() : song.pause();
  else if (playing) {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume(); loop = setInterval(note, 480);
  } else clearInterval(loop);
  $('#musicBtn').textContent = playing ? '⏸ Pause music' : '▶ Play music';
  $('#musicBtn').setAttribute('aria-pressed', playing);
}
$('#musicBtn').onclick = toggleMusic;