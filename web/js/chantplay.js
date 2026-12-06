// Listen to the chant: a small ▶ button above each piece of chant notation plays its melody
// (simple notes in the browser, read from the GABC source), and "1×" changes the speed.
// Nothing is downloaded: the sound is made here.

const STEPS = [0, 2, 4, 5, 7, 9, 11]; // do re mi fa sol la ti
const SPEEDS = [0.75, 1, 1.25, 1.5];
let speed = 1;
let ctx = null;
let playing = null; // { stop(), button }

/** The melody of a GABC source as [{ midi, beats } | { rest }]. */
export function melody(src) {
  const body = src.includes('%%') ? src.split('%%').slice(1).join('%%') : src;
  const out = [];
  let clef = { f: false, line: 4, flat: false };
  let flatHere = false;
  for (const [, g] of body.replace(/\[[^\]]*\]/g, '').matchAll(/\(([^)]*)\)/g)) {
    const c = /^\s*([cf])(b?)([1-4])\s*$/.exec(g);
    if (c) { clef = { f: c[1] === 'f', line: Number(c[3]), flat: !!c[2] }; continue; }
    if (/::/.test(g)) { out.push({ rest: 1 }); flatHere = false; continue; }
    if (/[:;]/.test(g)) { out.push({ rest: 0.6 }); flatHere = false; continue; }
    if (/,/.test(g) && !/[a-mA-M]/.test(g)) { out.push({ rest: 0.35 }); continue; }
    // Each pitch letter is a note; "x" after it marks a flat, "." doubles it, "_" lengthens it a little.
    for (const m of g.matchAll(/([a-mA-M])([^a-mA-M]*)/g)) {
      const mods = m[2];
      if (/^x/.test(mods)) { flatHere = true; continue; }
      if (/^y/.test(mods)) { flatHere = false; continue; }
      const letter = m[1].toLowerCase().charCodeAt(0) - 97; // a = 0
      const lineLetter = 1 + 2 * clef.line; // line 1 = d, 2 = f, 3 = h, 4 = j
      const steps = letter - lineLetter + (clef.f ? 3 : 0); // from do
      const deg = ((steps % 7) + 7) % 7;
      let midi = 60 + 12 * Math.floor(steps / 7) + STEPS[deg];
      if (deg === 6 && (flatHere || clef.flat)) midi -= 1;
      out.push({ midi, beats: mods.includes('.') ? 2 : mods.includes('_') ? 1.4 : 1 });
    }
  }
  return out;
}

function play(src, button) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume?.();
  const notes = melody(src);
  const beat = 0.42 / speed;
  const master = ctx.createGain();
  master.gain.value = 0.18;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  filter.connect(master).connect(ctx.destination);
  let t = ctx.currentTime + 0.05;
  for (const n of notes) {
    if (n.rest) { t += n.rest * beat; continue; }
    const dur = n.beats * beat;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 440 * 2 ** ((n.midi - 69) / 12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 0.03);
    g.gain.setValueAtTime(1, t + dur - 0.05);
    g.gain.linearRampToValueAtTime(0, t + dur);
    osc.connect(g).connect(filter);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    t += dur;
  }
  const end = setTimeout(() => stop(), (t - ctx.currentTime) * 1000 + 100);
  button.textContent = '■';
  button.setAttribute('aria-label', button.dataset.stop);
  playing = {
    button,
    stop() {
      clearTimeout(end);
      master.disconnect();
      button.textContent = '▶';
      button.setAttribute('aria-label', button.dataset.play);
    },
  };
}

function stop() {
  playing?.stop();
  playing = null;
}

/** Add the ▶ and speed buttons above a drawn chant (`source` is its hidden GABC text). */
export function addPlayer(source, labels) {
  if (source.previousElementSibling?.classList.contains('chantplay')) return;
  const bar = document.createElement('div');
  bar.className = 'chantplay';
  bar.innerHTML = `<button type="button" class="cp-speed" aria-label="${labels.speed}">${speed}×</button><button type="button" class="cp-play" data-play="${labels.play}" data-stop="${labels.stop}" aria-label="${labels.play}">▶</button>`;
  source.before(bar);
  const [sp, pl] = bar.querySelectorAll('button');
  sp.onclick = () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    document.querySelectorAll('.cp-speed').forEach((b) => (b.textContent = `${speed}×`));
  };
  pl.onclick = () => {
    const was = playing?.button;
    stop();
    if (was !== pl) play(source.textContent, pl);
  };
}

export const stopChant = stop;
