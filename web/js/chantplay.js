// Listen to the chant, to learn it: a small bar above each piece of chant notation.
//   ▶ / ■     play the whole piece, or stop
//   ⟲         repeat (play it again and again)
//   ♪         the first note, to find the pitch before singing
//   1×        the speed (½× to 1½×)
// Tapping a line of the notation plays that line (repeated while ⟲ is on). The note being sung is
// lit as it sounds. The notes are read from the notation as drawn (exsurge's own notes, with its
// flats), so what is heard is what is shown. Nothing is downloaded: the sound is made here.
// Settings (Chant): the pitch (higher or lower) and the sound (soft or clear).
import { store } from './util.js';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
let speed = Number(store.get('chantSpeed', '1')) || 1;
if (!SPEEDS.includes(speed)) speed = 1;
let loop = false;
let ctx = null;
let playing = null; // { stop(), bar }

export const chantPitch = () => Math.max(-7, Math.min(7, Number(store.get('chantPitch', '0')) || 0));
export const chantSound = () => (store.get('chantSound', 'soft') === 'clear' ? 'clear' : 'soft');

/** Do on the clef's line is middle C (MIDI 60), moved by the Pitch setting. */
const BASE = 60;
// exsurge: Pitch.toInt() = octave * 12 + step; its clefs put do (or fa) of the clef's line in octave 2.
const midiOf = (pitch) => BASE + pitch.toInt() - 24 + chantPitch();

/**
 * The melody read from the GABC text itself (a second, independent reading, used by the tests to
 * check the notes read from the drawing): [{ midi, beats } | { rest }], without the Pitch setting.
 */
export function melodyOfGabc(src) {
  const STEPS = [0, 2, 4, 5, 7, 9, 11];
  const body = src.includes('%%') ? src.split('%%').slice(1).join('%%') : src;
  const out = [];
  let clef = { f: false, line: 4, flat: false };
  let flatHere = false;
  const syls = [...body.replace(/\[[^\]]*\]/g, '').matchAll(/([^()]*)\(([^)]*)\)/g)];
  syls.forEach(([, lyric, g]) => {
    if (/^\s/.test(lyric) && lyric.trim()) flatHere = false; // a new word: its flat no longer holds
    const c = /^\s*([cf])(b?)([1-4])\s*$/.exec(g);
    if (c) { clef = { f: c[1] === 'f', line: Number(c[3]), flat: !!c[2] }; return; }
    if (/::/.test(g)) { out.push({ rest: 1.2 }); flatHere = false; return; }
    if (/:/.test(g) && !/[a-mA-M]/.test(g)) { out.push({ rest: 1 }); flatHere = false; return; }
    if (/;/.test(g) && !/[a-mA-M]/.test(g)) { out.push({ rest: 0.6 }); flatHere = false; return; }
    if (/,/.test(g) && !/[a-mA-M]/.test(g)) { out.push({ rest: 0.35 }); return; }
    const groups = g.trim().split(/\s+/);
    for (const grp of groups) {
      const ps = [...grp.matchAll(/([a-mA-M])([^a-mA-M]*)/g)];
      // a hollow group beside others on the same syllable is not sung
      if (groups.length > 1 && ps.length && ps.every((m) => /^[^a-mA-M]*r/.test(m[2]) && !/^[xy#]/.test(m[2]))) continue;
      for (const m of ps) {
        const mods = m[2];
        if (/^x/.test(mods)) { flatHere = true; continue; }
        if (/^[y#]/.test(mods)) { flatHere = false; continue; }
        if (/^\+/.test(mods)) continue; // a custos
        const letter = m[1].toLowerCase().charCodeAt(0) - 97;
        const steps = letter - (1 + 2 * clef.line) + (clef.f ? 3 : 0);
        const deg = ((steps % 7) + 7) % 7;
        let midi = BASE + 12 * Math.floor(steps / 7) + STEPS[deg];
        if (deg === 6 && (flatHere || clef.flat)) midi -= 1;
        out.push({ midi, beats: mods.includes('.') ? 1.9 : mods.includes('_') ? 1.4 : 1 });
      }
    }
  });
  return out;
}

const DIVIDER = { QuarterBar: 0.35, HalfBar: 0.6, FullBar: 1, DoubleBar: 1.2 };

/**
 * The melody of a drawn score: [{ midi, beats, i } | { rest, i }] (i: the notation's place among the
 * score's notations, to light it). A hollow note sharing its syllable with other notes is not sung
 * (in the psalm tones it shows the note for an extra syllable, used only when there is one).
 */
export function melodyOfScore(score) {
  const out = [];
  const nots = score.notations;
  // The syllables: a notation with lyrics starts one; the notations after it, without lyrics, belong to it.
  const syl = [];
  let s = -1;
  nots.forEach((n, i) => { if (n.lyrics?.length) s++; syl[i] = s; });
  const hasSolid = new Map();
  nots.forEach((n, i) => {
    if (n.notes?.some((x) => !(x.shapeModifiers & 4))) hasSolid.set(syl[i], true);
  });
  // The flats: exsurge draws them but leaves the notes' pitches as on the staff, so they are applied
  // here, by the rule of the chant books (Liber Usualis, p. xviij), as exsurge itself reads them: a
  // flat (or natural) holds until the end of its word or the next bar; a clef's own flat (cb) always.
  let clef = score.startingClef || null;
  let acc = null;
  nots.forEach((n, i) => {
    const name = n.constructor?.name;
    if (n.isClef) { clef = n; acc = null; return; }
    const lt = n.lyrics?.[0]?.lyricType;
    if ((lt === 0 || lt === 1) && nots[i - 1] !== acc) acc = null; // a new word (its own flat comes just before it)
    if (n.isAccidental) { acc = n; return; }
    if (name in DIVIDER || n.resetsAccidentals) acc = null;
    if (name in DIVIDER) { out.push({ rest: DIVIDER[name], i }); return; }
    if (!Array.isArray(n.notes) || !n.notes.length) return;
    const allHollow = n.notes.every((x) => x.shapeModifiers & 4);
    if (allHollow && hasSolid.get(syl[i]) && (nots.filter((m, j) => syl[j] === syl[i] && m.notes?.length).length > 1)) return;
    for (const note of n.notes) {
      if (!note.pitch) continue;
      const mora = note.morae?.length ? 1.9 : 0;
      const epi = note.epismata?.length ? 1.4 : 0;
      const liq = note.liquescent ? 0.7 : 0;
      let midi = midiOf(note.pitch);
      if (acc && clef && clef.pitchToStaffPosition(note.pitch) === acc.staffPosition) {
        const step = note.pitch.step; // 11 ti, 10 te (flat), 4 mi, 3 me
        if (acc.accidentalType === -1 && (step === 11 || step === 4)) midi -= 1;
        if (acc.accidentalType === 0 && (step === 10 || step === 3)) midi += 1;
      }
      out.push({ midi, beats: mora || epi || liq || 1, i });
    }
  });
  return out;
}

function voice(t, dur, midi, out) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  const g = ctx.createGain();
  const soft = chantSound() === 'soft';
  const attack = soft ? 0.06 : 0.025;
  const release = soft ? 0.09 : 0.05;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + attack);
  g.gain.setValueAtTime(1, t + Math.max(attack, dur - release));
  g.gain.linearRampToValueAtTime(0, t + dur + (soft ? 0.03 : 0));
  g.connect(out);
  // Soft: a round tone (the note with a little of its octave and twelfth), like a flute stop.
  // Clear: the plain triangle wave, easier to hear in a noisy room.
  const parts = soft ? [[1, 1], [2, 0.18], [3, 0.06]] : [[1, 1]];
  for (const [mult, vol] of parts) {
    const o = ctx.createOscillator();
    o.type = soft ? 'sine' : 'triangle';
    o.frequency.value = f * mult;
    const pg = ctx.createGain();
    pg.gain.value = vol;
    o.connect(pg).connect(g);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
}

/** Play notes [from, to) of a melody; `light(i)` lights notation i (or none: -1). */
function play(notes, bar, light, { repeat = false } = {}) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume?.();
  const beat = 0.42 / speed;
  const master = ctx.createGain();
  master.gain.value = chantSound() === 'soft' ? 0.22 : 0.18;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = chantSound() === 'soft' ? 2200 : 1400;
  filter.connect(master).connect(ctx.destination);
  const start = ctx.currentTime + 0.08;
  let t = start;
  const times = []; // [start, end, i]
  for (const n of notes) {
    if (n.rest) { t += n.rest * beat; continue; }
    const dur = n.beats * beat;
    voice(t, dur, n.midi, filter);
    times.push([t, t + dur, n.i]);
    t += dur;
  }
  const end = t;
  let raf = 0;
  let lit = -1;
  const tick = () => {
    const now = ctx.currentTime;
    const cur = times.find(([a, b]) => now >= a && now < b);
    const i = cur ? cur[2] : -1;
    if (i !== lit) { light(i); lit = i; }
    if (now < end) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const timer = setTimeout(() => {
    stop();
    if (repeat && loop) play(notes, bar, light, { repeat });
  }, (end - ctx.currentTime) * 1000 + 150);
  playing = {
    bar,
    stop() {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      setTimeout(() => master.disconnect(), 120);
      light(-1);
      setPlaying(bar, false);
    },
  };
  setPlaying(bar, true);
}

function setPlaying(bar, on) {
  const b = bar.querySelector('.cp-play');
  if (!b) return;
  b.textContent = on ? '■' : '▶';
  b.setAttribute('aria-label', on ? b.dataset.stop : b.dataset.play);
}

function stop() {
  const p = playing;
  playing = null;
  p?.stop();
}

/** One note, to give the pitch. */
function sound(midi, bar) {
  stop();
  play([{ midi, beats: 3, i: -1 }], bar, () => {});
}

/**
 * Add the player above a drawn chant. `source` is its hidden GABC text, `target` the drawn SVG's
 * container, `score` exsurge's score (its notes). Labels in the app's language.
 */
export function addPlayer(source, target, score, labels) {
  source.previousElementSibling?.classList.contains('chantplay') && source.previousElementSibling.remove();
  const melody = melodyOfScore(score);
  if (!melody.some((n) => !n.rest)) return;
  const bar = document.createElement('div');
  bar.className = 'chantplay';
  bar.innerHTML = `<button type="button" class="cp-first" aria-label="${labels.first}" title="${labels.first}">♪</button>`
    + `<button type="button" class="cp-loop" aria-pressed="${loop}" aria-label="${labels.loop}" title="${labels.loop}">⟲</button>`
    + `<button type="button" class="cp-speed" aria-label="${labels.speed}" title="${labels.speed}">${fmtSpeed(speed)}</button>`
    + `<button type="button" class="cp-play" data-play="${labels.play}" data-stop="${labels.stop}" aria-label="${labels.play}" title="${labels.play}">▶</button>`;
  source.before(bar);
  // The drawn notations: exsurge draws one group for each of the score's, plus a clef (and a custos)
  // on each line, which the score's list doesn't have. Matched in order, by kind.
  const groups = () => drawnGroups(target, score);
  const light = (i) => {
    target.querySelectorAll('.cp-on').forEach((g) => g.classList.remove('cp-on'));
    if (i >= 0) groups()[i]?.classList.add('cp-on');
  };
  const [first, lp, sp, pl] = bar.querySelectorAll('button');
  first.onclick = () => sound(melody.find((n) => !n.rest).midi, bar);
  lp.onclick = () => {
    loop = !loop;
    document.querySelectorAll('.cp-loop').forEach((b) => b.setAttribute('aria-pressed', String(loop)));
  };
  sp.onclick = () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    store.set('chantSpeed', String(speed));
    document.querySelectorAll('.cp-speed').forEach((b) => (b.textContent = fmtSpeed(speed)));
  };
  pl.onclick = () => {
    const was = playing?.bar;
    stop();
    if (was !== bar) play(melody, bar, light, { repeat: true });
  };
  // Tap a line of the notation: play that line (again and again while ⟲ is on).
  target.onclick = (e) => {
    // the line under the finger (also between the notes, where the tap lands on the blank page)
    const line = e.target.closest?.('g.chantLine')
      || [...target.querySelectorAll('g.chantLine')].find((l) => { const r = l.getBoundingClientRect(); return e.clientY >= r.top && e.clientY <= r.bottom; });
    if (!line) return;
    const all = groups();
    const inLine = new Set(line.querySelectorAll('g.ChantNotationElement'));
    const mine = new Set(all.map((g, i) => (inLine.has(g) ? i : -1)).filter((i) => i >= 0));
    const part = melody.filter((n) => mine.has(n.i));
    if (!part.some((n) => !n.rest)) return;
    stop();
    play(part, bar, light, { repeat: true });
  };
}

/** The drawn group of each of the score's notations (index i → its <g>), or undefined. */
export function drawnGroups(target, score) {
  const out = [];
  const nots = score.notations;
  let j = 0;
  for (const g of target.querySelectorAll('g.ChantNotationElement')) {
    if (j < nots.length && g.classList.contains(nots[j].constructor?.name)) out[j++] = g;
  }
  return out;
}

const fmtSpeed = (s) => (s === 0.5 ? '½×' : s === 0.75 ? '¾×' : s === 1.25 ? '1¼×' : s === 1.5 ? '1½×' : '1×');

export const stopChant = stop;
