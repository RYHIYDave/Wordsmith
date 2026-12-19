#!/usr/bin/env node
// THE FORCE CARD of docs/art/ATTACK_STANDARD.md.
//
//   node tools/force_card.mjs --body <force.json> [...]         part 1 only, the body alone: run before any effect is drawn
//   node tools/force_card.mjs <force.json> [more.json ...]      the whole card; exit 1 if any FAILS
//   node tools/force_card.mjs --strengths <1.json> <2.json> <3.json>   three strengths of one attack: each a fifth bigger
//   node tools/force_card.mjs --numbers <force.json> [...]      every number of each attack, one line of JSON each
//   node tools/force_card.mjs --selftest                        proves the tool (see the end of this file)
//   node tools/force_card.mjs --bars                            prints the bars
//
// An attack's force is not its maker's opinion. Its maker's script writes the points of the figure, frame by frame, into
// a force.json (the format is in ATTACK_STANDARD.md, section 4); this tool does the arithmetic and says PASS or FAIL
// against the bar of the attack's class. A checker who did not draw the attack runs this again.
//
// THE BARS ARE MEASURED, NOT GUESSED. Five blows that went live with the owner's yes and are the strongest of their kinds
// (docs/art/THE_MEASURE.md) were measured from their own sculpts with this tool; their numbers are the bars, and their
// points are kept in docs/art/measure/cards/. One swing the owner turned down as weak (18 Dec 2026) is kept there too.
// --selftest proves, every time, that the five still pass and the weak swing still fails. Change a row or a bar and that
// proof must still hold, or the change is wrong.
//
// ONE UNIT. Every length in a force.json (H, every weapon and chest point, the target) is in the same unit, whatever it
// is; the card works in shares of H, so the picture's size does not matter. H is the attacker's standing height: the
// first frame of his standing list, the floor under his soles to the top of his skull. A helmet's crest, a hat, a hood,
// horns, hair standing up and anything he carries are left out. (A hero comes out about 30 game px, a skeleton 35.)
//
// No dependencies. Nothing here reads the game or draws: it only measures what it is given.

import { readFileSync, realpathSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// THE BARS. Lengths are shares of the attacker's height H unless said.
// `src`: 'measure'  = this class's measure's own number, taken from its sculpt by this tool (docs/art/measure/cards/);
//        'film'     = read off the measure's film by eye in docs/art/THE_MEASURE.md (about 2 game px either way);
//        'game'     = the game's own number at that blow (the hold in seconds, the kick, the throw in game px);
//        'standard' = set by ATTACK_STANDARD.md where the measure has no number of its own; every measure passes it.
export const BARS = {
  QUICK: {
    measure: "the Warrior's tap swing", card: 'tap',
    strikeFramesMax: [2, 'measure'], strikePath: [2.24, 'measure'], strikePeak: [1.69, 'measure'], bodyRange: [0.17, 'measure'],
    buried: [4, 'standard'],
    smear: [2.5, 'film'], burstOfStruck: [0.6, 'film'], hold: [0.045, 'game'], kick: [2.2, 'game'], rockedPx: [3, 'standard'],
  },
  HEAVY: {
    measure: "the Warrior's warhammer Smash", card: 'smash',
    strikeFramesMax: [2, 'measure'], strikePath: [2.3, 'measure'], strikePeak: [1.29, 'measure'], bodyRange: [0.41, 'measure'],
    buried: [4, 'standard'],
    smear: [1.45, 'film'], burst: [1.55, 'film'], hold: [0.1, 'game'], kick: [3.6, 'game'], thrownPx: [7, 'game'],
  },
  CAST: {
    measure: "the Mage's Wave", card: 'wave',
    strikeFramesMax: [2, 'standard'], strikePath: [1.95, 'measure'], strikePeak: [1.95, 'measure'], bodyRange: [0.23, 'measure'],
    buried: [4, 'standard'],
    burst: [2.4, 'film'], hold: [0.045, 'standard'], kick: [2.2, 'standard'], rockedPx: [3, 'standard'],
  },
  MONSTER: {
    measure: "the Foreman's carver's blow", card: 'carve',
    strikeFramesMax: [2, 'standard'], strikePath: [0.69, 'measure'], strikePeak: [0.69, 'measure'], bodyRange: [0.21, 'measure'],
    buried: [4, 'measure'],
    smear: [0.7, 'film'], burst: [0.4, 'film'], hold: [0.06, 'game'], kick: [3.6, 'standard'], thrownPx: [7, 'standard'],
  },
  BOSS: {
    measure: "the Foreman's roughing-out smash, third sweep", card: 'rough3',
    strikeFramesMax: [4, 'measure'], strikePath: [1.34, 'measure'], strikePeak: [0.46, 'measure'], bodyRange: [0.24, 'measure'],
    buried: [5, 'standard'],
    smear: [0.75, 'film'], burst: [1.55, 'film'], hold: [0.1, 'game'], kick: [5, 'game'], thrownPx: [12, 'game'],
  },
  // A kind of attack with no approved blow to measure against (a thrust: punch, kick, stab; a shot: bow, gun, cannon,
  // thrown thing): its first attack is drawn at three strengths, the owner picks one, and the picked one's numbers
  // become that kind's bar here (ATTACK_STANDARD.md 2.3). Until then only the rows every attack must pass are judged.
  NEW: {
    measure: 'none yet: the owner\'s pick among its three strengths sets the bar of its kind (ATTACK_STANDARD.md 2.3)',
    strikeFramesMax: [2, 'standard'],
  },
};
// For every class (set by the standard; each of the five measures passes every one of them).
export const ALL = {
  windupPath: 0.5,        // the weapon moves at least half his height in the wind-up
  windupToStrike: 3,      // the wind-up is at least three times as long as the strike
  holdShort: 2,           // a hero's wind-up does not stop part-way for more than this many frames
  contactReachOfStruck: 0.5,
  hitFrameSlack: 1,
  paintedHold: 1,         // a weapon that goes through is not painted held on the target
  followShare: 0.33,      // going through, it carries on, without stopping, a third of its class's strike path
  afterCalm: 0.5,         // after the hit nothing moves half as fast as the strike's fastest step
  afterFrames: 8,         // the blow is given time to land and settle
  strikeShare: 0.25,      // the strike: the run of steps up to CONTACT each at least a quarter of the fastest
  stepShare: 0.02,        // a step smaller than this share of its height is no movement
  nearShare: 0.04,        // frames that stay this near an earlier frame have gone nowhere
  topShare: 0.1,          // this near TOP's place is "at TOP"; this near where it landed is "buried"
  strengthStep: 1.2,      // three strengths: each a fifth bigger than the one before
};
// The owner would rather a notch too high. For an attack that is new or redrawn, the three sizes of the body's blow
// (the strike's path, its fastest step, the body's own travel) must clear their bars by this much: at the bar itself
// they are "UNDER THE NOTCH", a fail. A mend of a live attack may sit at the line; it may never be smaller than what it
// replaces.
export const NOTCH = 1.15;
const NOTCHED = ['strikePath', 'strikePeak', 'bodyRange'];

const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const unit = (v) => { const m = Math.hypot(v[0], v[1]); return m > 0 ? [v[0] / m, v[1] / m] : [0, 0]; };
const path = (pts, a, b) => { let s = 0; for (let i = a; i < b; i++) s += d(pts[i], pts[i + 1]); return s; };
const r2 = (x) => Math.round(x * 100) / 100;

function need(cond, msg) { if (!cond) throw new Error(msg); }

// Every number of one attack, measured from its points. Throws when the file is not a card's worth of facts.
export function measure(a) {
  need(a && typeof a === 'object', 'not an object');
  need(typeof a.move === 'string' && a.move, '"move" is missing: name the move and whose it is');
  need(BARS[a.class], `"class" must be one of ${Object.keys(BARS).join(', ')} (ATTACK_STANDARD.md 2.3; a kind with no bar yet is NEW)`);
  need(typeof a.view === 'string' && a.view, '"view" is missing: the view the points are read in (a hero: facing the right of the screen, due east; a monster or a boss: facing you, turned right; the same view as the class\'s measure)');
  need(typeof a.points === 'string' && a.points, '"points" is missing: where the points come from: "from the sculpt: <the script that wrote this file>" (by hand from the frames only for a figure with no sculpt)');
  need(['new', 'redrawn', 'mend'].includes(a.made), '"made" must be "new" (an attack the game has not had), "redrawn" (it takes a live attack\'s place) or "mend" (a live attack with a fault put right)');
  if (a.made !== 'new') need(a.replaces && typeof a.replaces === 'object', '"replaces" is missing: the numbers of the live attack this one takes the place of, from this tool\'s --numbers on the live attack\'s own force.json (none may be smaller)');
  need(a.H > 0, '"H" is missing: the attacker\'s standing height, soles to the top of the skull, in the same unit as the points');
  need(a.struckH > 0, '"struckH" is missing: the struck figure\'s standing height in the same unit');
  need(Array.isArray(a.weapon) && a.weapon.length >= 6, '"weapon" is missing: the weapon point [x, y] for every frame of the move');
  need(Array.isArray(a.chest) && a.chest.length === a.weapon.length, '"chest" must have one [x, y] for every frame, as "weapon" has');
  need(Array.isArray(a.target) && a.target.length === 2, '"target" is missing: the point [x, y] the blow lands on (How art is made 11: a real target)');
  const b = a.beats || {};
  for (const k of ['start', 'contact', 'end'])
    need(Number.isInteger(b[k]) && b[k] >= 0 && b[k] < a.weapon.length, `"beats.${k}" is missing or outside the move's frames (frames count from 0)`);
  need(b.start + 2 <= b.contact && b.contact < b.end, '"beats" must run start < contact < end, with a wind-up and a strike between start and contact');
  if (a.class === 'NEW') need(typeof a.kind === 'string' && a.kind, '"kind" is missing: a class NEW names the kind of attack whose bar it will set ("thrust", "shot", ...)');
  if (a.class === 'NEW') need(a.whose === 'hero' || a.whose === 'enemy', '"whose" is missing: a class NEW says whose attack it is, "hero" or "enemy"');
  if (a.class !== 'CAST') need(Number.isInteger(a.gameHitFrame), '"gameHitFrame" is missing: the frame of this move on which the game lands the hit (from the game\'s code; for a new move, the frame it will)');
  need(a.endsOn === 'through' || a.endsOn === 'buried', '"endsOn" must be "through" (the weapon carries on past the target) or "buried" (it stops on the floor or the thing it hits)');
  const fx = a.fx || {};
  const W = a.weapon, C = a.chest, H = a.H, T = a.target;
  const STEP = ALL.stepShare * H, NEAR = ALL.nearShare * H, ZONE = ALL.topShare * H;
  const step = (i) => d(W[i], W[i - 1]);                      // the weapon's step into frame i
  const n = {};
  n.enemy = a.class === 'MONSTER' || a.class === 'BOSS' || (a.class === 'NEW' && a.whose === 'enemy');

  // READY. The wind-up begins on the last frame the weapon is still where it was at `start` (a lead-in, in which he
  // looks or steps in with the weapon hanging, is not wind-up and is not counted as a held pose).
  let begin = b.start;
  while (begin + 1 < b.contact && d(W[begin + 1], W[b.start]) < NEAR) begin++;
  n.begin = begin;

  // THE STRIKE AND TOP. Nobody picks TOP: walking back from CONTACT, the strike is the run of steps each at least a
  // quarter of the weapon's fastest step between READY and CONTACT, and TOP is the frame it sets off from. So a slow
  // first frame of a downswing is wind-up, and a wind-up that runs into the strike at speed counts as strike.
  let peakTo = 0;
  for (let i = b.start + 1; i <= b.contact; i++) peakTo = Math.max(peakTo, step(i));
  let top = b.contact;
  while (top > begin && step(top) >= ALL.strikeShare * peakTo) top--;
  n.top = top;
  n.landsAtSpeed = top < b.contact;                           // its last step before CONTACT is a strike's step, not a creep
  n.strikeFrames = b.contact - top;
  n.windupFrames = top - begin;
  n.windupToStrike = n.strikeFrames > 0 ? n.windupFrames / n.strikeFrames : 0;
  n.windupPath = path(W, begin, top) / H;
  const steps = [];
  for (let i = top + 1; i <= b.contact; i++) steps.push(step(i));
  const strikeFast = Math.max(...steps, 0);
  n.strikePath = path(W, top, b.contact) / H;
  n.strikePeak = strikeFast / H;
  // no stutter: no step inside the strike is less than half of both the step before it and the step after it
  n.noStutter = !steps.some((v, i) => i > 0 && i < steps.length - 1 && v < 0.5 * steps[i - 1] && v < 0.5 * steps[i + 1]);
  let fast = 0, fastAt = 0;
  for (let i = b.start + 1; i <= b.end; i++) if (step(i) > fast) { fast = step(i); fastAt = i; }
  n.fastestInStrike = fastAt > top && fastAt <= b.contact;

  // THE BODY GOES WITH THE BLOW: the furthest apart the chest is in any two frames from READY to the frame after CONTACT.
  let range = 0;
  const last = Math.min(b.contact + 1, b.end);
  for (let i = begin; i <= last; i++) for (let k = i + 1; k <= last; k++) range = Math.max(range, d(C[i], C[k]));
  n.bodyRange = range / H;
  const toTarget = unit(sub(T, C[top]));
  n.bodyDrive = dot(sub(C[b.contact], C[top]), toTarget) / H;  // told, not judged: the chest toward the target in the strike
  n.behindAtTop = -dot(sub(W[top], C[top]), toTarget) / H;     // told, not judged: the weapon behind the body at TOP
  let topHold = 0;
  for (let i = top - 1; i >= begin && d(W[i], W[top]) < NEAR; i--) topHold++;
  n.topHold = topHold;                                         // told, not judged: frames held at TOP (the warning pose)
  // a stop part-way: the longest run of wind-up frames, away from TOP's place, in which weapon and chest go nowhere
  let longest = 0;
  for (let i = begin + 1; i < top; i++) {
    if (d(W[i], W[top]) <= ZONE) continue;
    let k = 0;
    for (let j = i + 1; j <= top && d(W[i], W[j]) < NEAR && d(C[i], C[j]) < NEAR; j++) k++;
    longest = Math.max(longest, k);
  }
  n.holdShort = longest;

  // CONTACT
  n.contactReach = d(W[b.contact], T) / a.struckH;
  n.hitOnContact = a.class === 'CAST' ? true : Math.abs(b.contact - a.gameHitFrame) <= ALL.hitFrameSlack;

  // AFTER CONTACT
  let stays = 0;
  for (let i = b.contact + 1; i <= b.end && d(W[i], W[b.contact]) < NEAR; i++) stays++;
  n.paintedHold = stays;                                       // going through: frames painted held on the target
  let dug = 0;
  for (let i = b.contact + 1; i <= b.end && d(W[i], W[b.contact]) < ZONE; i++) dug++;
  n.buried = dug;                                              // buried: frames it stays where it landed
  let follow = 0;
  for (let i = b.contact + 1; i <= b.end && step(i) >= STEP; i++) follow += step(i);
  n.followPath = follow / H;                                   // going through: how far it carries on before it first stops
  let after = 0;
  for (let i = b.contact + 1; i <= b.end; i++) after = Math.max(after, step(i));
  n.afterCalm = strikeFast > 0 ? after / strikeFast : 99;
  n.afterFrames = b.end - b.contact;

  // THE SHOW (lengths in the same unit as H) AND THE GAME'S ANSWER (the game's own numbers; throws in game px)
  n.smear = (fx.smear ?? 0) / H;
  n.burst = (fx.burst ?? 0) / H;
  n.burstOfStruck = (fx.burst ?? 0) / a.struckH;
  n.hold = fx.hold ?? 0;
  n.kick = fx.kick ?? 0;
  n.thrownPx = fx.thrown ?? 0;
  n.rockedPx = Math.max(fx.rocked ?? 0, fx.thrown ?? 0);
  n.flash = fx.flash === true;
  return n;
}

const LABEL = {
  windupPath: 'the wind-up moves the weapon: its path from READY to TOP, of its height',
  windupToStrike: 'the wind-up is this many times as long as the strike',
  holdShort: 'no stop part-way: the longest run of wind-up frames, away from TOP, in which weapon and chest go nowhere',
  landsAtSpeed: 'it lands at speed: the weapon\'s last step before CONTACT is a strike\'s step, not a creep',
  strikeFrames: 'the strike: frames from TOP to CONTACT',
  strikePath: 'THE STRIKE\'S PATH: how far the weapon travels from TOP to CONTACT, of its height',
  strikePeak: 'THE STRIKE\'S FASTEST STEP: the furthest the weapon moves in one frame, of its height',
  noStutter: 'no stutter: no step inside the strike is under half of both the step before and the step after',
  fastestInStrike: 'the weapon\'s fastest step of the whole move is inside the strike',
  bodyRange: 'THE BODY GOES WITH THE BLOW: the furthest the chest travels between READY and the hit, of its height',
  contactReach: 'at CONTACT the weapon is on the target (distance, of the struck one\'s height)',
  hitOnContact: 'the game lands the hit on the CONTACT frame (one frame either way)',
  paintedHold: 'going through: frames the weapon is painted held on the target (the game makes the freeze, not the frames)',
  followPath: 'going through: how far the weapon carries on after CONTACT before it first stops, of its height',
  buried: 'buried: frames the weapon stays where it landed (within a tenth of its height)',
  afterCalm: 'nothing after the hit is fast: the fastest step after CONTACT, as a share of the strike\'s fastest (no snap back, no one-frame heave)',
  afterFrames: 'the blow is given time: frames from CONTACT to the end of the move',
  smear: 'smear or trail along the strike, of its height',
  burst: 'burst where it lands, of its height',
  burstOfStruck: 'burst where it lands, of the struck one\'s height',
  hold: 'the hold at the hit, seconds',
  kick: 'the screen\'s kick',
  thrownPx: 'the struck one thrown, game px',
  rockedPx: 'the struck one rocked or thrown, game px',
  flash: 'the struck one flashes',
};

// The card: rows of [key, value, bar, verdict, source], and the verdict of the whole.
export function card(a, bodyOnly = false) {
  const n = measure(a);
  const bar = BARS[a.class];
  const skip = a.exceptions || {};
  const rows = [];
  const atLeast = (key, lim, src) => {
    if (lim === undefined) { rows.push([key, n[key], '', a.class === 'NEW' ? 'SETS THE BAR' : 'INFO', '']); return; }
    if (skip[key]) return rows.push([key, n[key], lim, 'EXCEPTION', skip[key]]);
    const v = n[key];
    const line = a.made !== 'mend' && NOTCHED.includes(key) ? 'UNDER THE NOTCH' : 'AT THE LINE';
    const notched = NOTCHED.includes(key);
    rows.push([key, v, `>= ${lim}`, v + 1e-9 < lim ? 'FAIL' : notched && v < lim * NOTCH ? line : 'PASS', src]);
  };
  const atMost = (key, lim, src) => {
    if (skip[key]) return rows.push([key, n[key], lim, 'EXCEPTION', skip[key]]);
    rows.push([key, n[key], `<= ${lim}`, n[key] > lim + 1e-9 ? 'FAIL' : 'PASS', src]);
  };
  const yes = (key, src) => {
    if (skip[key]) return rows.push([key, n[key], 'yes', 'EXCEPTION', skip[key]]);
    rows.push([key, n[key] ? 'yes' : 'no', 'yes', n[key] ? 'PASS' : 'FAIL', src]);
  };
  // PART 1, THE BODY ALONE: what the drawn figure does, with every effect and the game's answer left out
  // A NEW kind (a thrust, a shot) has no bar for any size and none for what follows the hit: a jab snaps back, a stab
  // sticks, a gun kicks. Those print SETS THE BAR; only the rows about timing and honesty are judged.
  const isNew = a.class === 'NEW';
  const cast = a.class === 'CAST' || (isNew && /shot/i.test(a.kind));
  const B = (key) => bar[key] || [undefined, ''];
  const sets = (key) => rows.push([key, n[key], '', 'SETS THE BAR', '']);
  if (isNew) sets('windupPath'); else atLeast('windupPath', ALL.windupPath, 'standard');
  atLeast('windupToStrike', ALL.windupToStrike, 'standard');
  if (!n.enemy) atMost('holdShort', ALL.holdShort, 'standard');
  yes('landsAtSpeed', 'standard');
  atMost('strikeFrames', ...bar.strikeFramesMax);
  atLeast('strikePath', ...B('strikePath'));
  atLeast('strikePeak', ...B('strikePeak'));
  yes('noStutter', 'standard');
  yes('fastestInStrike', 'standard');
  atLeast('bodyRange', ...B('bodyRange'));
  if (!cast) atMost('contactReach', ALL.contactReachOfStruck, 'standard');
  if (!cast) yes('hitOnContact', 'standard');
  if (isNew) {
    if (a.endsOn === 'through') { sets('paintedHold'); sets('followPath'); } else sets('buried');
    sets('afterCalm');
  } else {
    if (a.endsOn === 'through') {
      atMost('paintedHold', ALL.paintedHold, 'standard');
      atLeast('followPath', r2(ALL.followShare * bar.strikePath[0]), 'standard');
    } else atLeast('buried', ...bar.buried);
    atMost('afterCalm', ALL.afterCalm, 'standard');
  }
  atLeast('afterFrames', ALL.afterFrames, 'standard');
  const bodyRows = rows.length;
  // PART 2, THE SHOW AND THE GAME'S ANSWER: only after part 1 passes
  if (!bodyOnly) {
    if (!cast) atLeast('smear', ...B('smear'));
    if (bar.burstOfStruck) atLeast('burstOfStruck', ...bar.burstOfStruck); else atLeast('burst', ...B('burst'));
    atLeast('hold', ...B('hold'));
    atLeast('kick', ...B('kick'));
    if (bar.rockedPx) atLeast('rockedPx', ...bar.rockedPx); else atLeast('thrownPx', ...B('thrownPx'));
    yes('flash', 'standard');
  }
  // never smaller than the attack it replaces
  const smaller = [];
  const SHOW = ['smear', 'burst', 'burstOfStruck', 'hold', 'kick', 'thrownPx', 'rockedPx'];
  const LOWER_IS_BETTER = ['strikeFrames', 'holdShort', 'contactReach', 'afterCalm', 'paintedHold'];
  const NOT_SIZES = ['begin', 'top', 'topHold', 'windupFrames', 'windupToStrike', 'afterFrames', 'behindAtTop', 'bodyDrive'];
  if (a.endsOn === 'through') NOT_SIZES.push('buried'); else NOT_SIZES.push('followPath', 'paintedHold');
  let bodySmaller = 0;
  if (a.replaces) {
    for (const [k, old] of Object.entries(a.replaces)) {
      if (typeof old !== 'number' || typeof n[k] !== 'number' || NOT_SIZES.includes(k)) continue;
      if (bodyOnly && SHOW.includes(k)) continue;
      const worse = LOWER_IS_BETTER.includes(k) ? n[k] > old + 0.005 : n[k] + 0.005 < old;
      if (worse) { smaller.push(`${k}: ${r2(n[k])}, it was ${r2(old)}`); if (!SHOW.includes(k)) bodySmaller++; }
    }
  }
  const failed = (r) => r[3] === 'FAIL' || r[3] === 'UNDER THE NOTCH';
  const fails = rows.filter(failed).length + smaller.length;
  const line = rows.filter((r) => r[3] === 'AT THE LINE').length;
  const exc = rows.filter((r) => r[3] === 'EXCEPTION');
  const judged = rows.filter((r) => r[3] !== 'INFO' && r[3] !== 'SETS THE BAR').length + smaller.length;
  const bodyFails = rows.slice(0, bodyRows).filter(failed).length;
  return { rows, bodyRows, bodyOnly, smaller, exc, fails, line, judged, pass: fails === 0, bodyPass: bodyFails + bodySmaller === 0, numbers: n };
}

export function print(a, out = console.log, bodyOnly = false) {
  const c = card(a, bodyOnly), n = c.numbers;
  out('');
  out(`THE FORCE CARD: ${a.move}`);
  out(`class ${a.class}${a.class === 'NEW' ? ` (${a.kind})` : ''}; its measure: ${BARS[a.class].measure}; the figure's height ${a.H}; the struck one ${a.struckH}; read in the view: ${a.view}`);
  out(`the points: ${a.points}; made: ${a.made}`);
  out(`the beats the tool found: the wind-up begins at frame ${n.begin}; TOP is frame ${n.top} (the frame the strike sets off from); CONTACT is frame ${a.beats.contact}; the move ends at frame ${a.beats.end}`);
  if (c.exc.length) {
    out('EXCEPTIONS (each must have been agreed by the main chat BEFORE anything was drawn: ATTACK_STANDARD.md 2.4):');
    for (const r of c.exc) out(`  ${r[0]}: ${r[4]}`);
  }
  c.rows.forEach((r, i) => {
    if (i === 0) out(' PART 1, THE BODY ALONE (every effect and the game\'s answer left out):');
    if (i === c.bodyRows) out(' PART 2, THE SHOW AND THE GAME\'S ANSWER:');
    const v = typeof r[1] === 'number' ? String(r2(r[1])) : String(r[1]);
    out(`  ${r[3].padEnd(15)} ${v.padStart(7)}  ${String(r[2]).padEnd(8)} ${LABEL[r[0]]}${r[3] === 'INFO' || r[3] === 'EXCEPTION' || r[3] === 'SETS THE BAR' ? '' : ` [${r[4]}]`}`);
    if (i === c.bodyRows - 1) {
      out(`  told, not judged: at TOP the weapon is ${r2(n.behindAtTop)} of its height behind his chest (away from the target); it is held at TOP ${n.topHold} frame${n.topHold === 1 ? '' : 's'}; in the strike the chest goes ${r2(n.bodyDrive)} toward the target; the wind-up is ${n.windupFrames} frames`);
      if (n.enemy) out(`  told, not judged: a stop part-way through the wind-up, away from TOP: ${n.holdShort} frame${n.holdShort === 1 ? '' : 's'} (the warning is a pose and may hold; the checker judges whether the held pose is fully wound)`);
    }
  });
  for (const s of c.smaller) out(`  FAIL            SMALLER THAN THE ATTACK IT REPLACES: ${s}`);
  if (bodyOnly) {
    out(`FORCE CARD, THE BODY ALONE: ${a.move}: ${a.class}: ${c.pass ? 'PASS' : 'FAIL'} (${c.judged - c.fails} of ${c.judged}); at the line: ${c.line}; exceptions: ${c.exc.length}`);
    if (c.pass) out('The body passes its numbers. Now a checker who did not draw it looks at the bare film (ATTACK_STANDARD.md section 5); part 2 comes after.');
    else out('STOP. Do not draw an effect, do not touch the game\'s answer, do not mend anything else: make the body\'s motion bigger first.');
    return c;
  }
  out(`FORCE CARD: ${a.move}: ${a.class}: ${c.pass ? 'PASS' : 'FAIL'} (${c.judged - c.fails} of ${c.judged}); the body alone: ${c.bodyPass ? 'PASS' : 'FAIL'}; at the line: ${c.line}; exceptions: ${c.exc.length}`);
  if (c.pass) out('This is the arithmetic only. The eye lines of ATTACK_STANDARD.md section 5 belong to a checker who did not draw it.');
  return c;
}

// --strengths: three cards of one attack. Strength 1 passes; 2 and 3 are each a fifth bigger than the one before in
// the strike's path and the body's travel (and, when the show is given, in the smear, the burst and the throw).
export function strengths(list, out = console.log, bodyOnly = false) {
  need(list.length === 3, '--strengths takes three attacks: strength 1, 2 and 3 of one move, in that order');
  const cs = list.map((a) => card(a, bodyOnly));
  let ok = cs[0].pass;
  out(`\nTHREE STRENGTHS: ${list[0].move}`);
  out(`  strength 1 by itself: ${cs[0].pass ? 'PASS' : 'FAIL'} (${cs[0].judged - cs[0].fails} of ${cs[0].judged})`);
  const withShow = !bodyOnly && list.every((a) => a.fx);
  const bar = BARS[list[0].class];
  const keys = ['strikePath', 'bodyRange'];
  if (withShow) keys.push(...(list[0].class === 'CAST' ? [] : ['smear']), bar.burstOfStruck ? 'burstOfStruck' : 'burst', bar.rockedPx ? 'rockedPx' : 'thrownPx');
  for (const k of keys) {
    const v = cs.map((c) => c.numbers[k]);
    const up = v[1] + 1e-9 >= v[0] * ALL.strengthStep && v[2] + 1e-9 >= v[1] * ALL.strengthStep;
    if (!up) ok = false;
    out(`  ${up ? 'PASS' : 'FAIL'}  ${k}: ${v.map(r2).join(' -> ')} (each at least ${ALL.strengthStep} times the one before)`);
  }
  for (let i = 1; i < 3; i++) {
    // a stronger strength may not fail a row its weaker one passes (it is the same move, bigger)
    const worse = cs[i].rows.filter((r, j) => (r[3] === 'FAIL' || r[3] === 'UNDER THE NOTCH') && !['FAIL', 'UNDER THE NOTCH'].includes(cs[0].rows[j][3]));
    if (worse.length) ok = false;
    out(`  strength ${i + 1} by itself: ${cs[i].pass ? 'PASS' : 'FAIL'} (${cs[i].judged - cs[i].fails} of ${cs[i].judged})${worse.length ? `; fails where strength 1 passes: ${worse.map((r) => r[0]).join(', ')}` : ''}`);
    if (!cs[i].pass) ok = false;
  }
  out(`THREE STRENGTHS: ${list[0].move}: ${ok ? 'PASS' : 'FAIL'}`);
  return ok;
}

// --selftest. Three made-up swings (a full one must pass, a limp one must fail, a full one drawn only as far as the
// bar must fail as under the notch), three made-up strengths, and the real proof: the five measures' own points must
// pass, and the swing the owner turned down must fail on the strike's path, the strike's fastest step and the body.
function swing(kind, scale = 1) {
  const H = 31, W = [], C = [];
  const strong = kind !== 'weak';
  const R = 40 * (strong ? scale : 1);
  const tip = (c, deg) => [c[0] + R * Math.cos(deg * Math.PI / 180), c[1] - 8 - R * Math.sin(deg * Math.PI / 180)];
  if (strong) {
    // a full swing: the blade trails low behind him, is drawn up and back for 8 frames slowing into TOP, comes over
    // and down through the target in 2 frames with his body going in, carries on round, and walks home
    const wind = [250, 228, 208, 190, 176, 165, 158, 153, 150];
    const chestWind = [0, -0.4, -0.9, -1.4, -1.9, -2.3, -2.6, -2.9, -3];
    wind.forEach((deg, i) => { const c = [chestWind[i] * scale, -20]; C.push(c); W.push(tip(c, deg)); });
    const strike = [[90, 3 * scale], [-20, 9 * scale]];
    strike.forEach(([deg, x]) => { const c = [x, -19.5]; C.push(c); W.push(tip(c, deg)); });
    const follow = [-58, -90, -116, -136, -148, -152];
    follow.forEach((deg, i) => { const c = [9 * scale + 0.3 * (i + 1), -19.5]; C.push(c); W.push(tip(c, deg)); });
    const from = W[W.length - 1], cFrom = C[C.length - 1], to = W[0];
    for (let i = 1; i <= 12; i++) { const t = i / 12; C.push([cFrom[0] * (1 - t), cFrom[1] + (-20 - cFrom[1]) * t]); W.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]); }
  } else {
    // the limp one: the weapon lifted straight up at his side, a slow strike that stutters, held on the target, home fast
    const c = [0, -20];
    for (let i = 0; i <= 10; i++) { C.push(c); W.push([1, -6 - 2.3 * i]); }
    [[4, -12], [6, -10], [12, -12], [13, -11], [22, -12]].forEach((w) => { C.push([1, -20]); W.push(w); });
    for (let i = 0; i < 2; i++) { C.push([1, -20]); W.push([22, -12]); }
    [[12, -4], [5, -5], [2, -6], [1, -6], [1, -6], [1, -6], [1, -6], [1, -6], [1, -6], [1, -6]].forEach((w) => { C.push(c); W.push(w); });
  }
  const contact = strong ? 10 : 15;
  return {
    move: `selftest: ${kind === 'weak' ? 'a limp swing' : kind}`, class: 'QUICK', view: 'facing the right of the screen, due east',
    points: 'made up by the selftest', gameHitFrame: contact, made: 'new',
    H, struckH: 35, weapon: W, chest: C, target: [W[contact][0] + 1, W[contact][1] - 1],
    beats: { start: 0, contact, end: W.length - 1 }, endsOn: 'through',
    fx: strong ? { smear: 90 * scale, burst: 24 * scale, hold: 0.06, kick: 2.6, rocked: 4 * scale, flash: true } : { smear: 6, burst: 6, hold: 0, kick: 0, rocked: 0, flash: false },
  };
}

// the real points the bars were read from, and the swing that was turned down
const HERE = dirname(fileURLToPath(import.meta.url));
const CARDS = join(HERE, '..', 'docs', 'art', 'measure', 'cards');
const MEASURES = ['tap', 'smash', 'wave', 'carve', 'rough3'];
const TURNED_DOWN = [['censer_swing_turned_down', ['strikePath', 'strikePeak', 'bodyRange']]];

function selftest() {
  const say = [];
  let ok = true;
  const good = print(swing('a full swing')), bad = print(swing('weak'));
  const atBar = swing('the full swing drawn only as far as the bar', 0.8);
  const line = print(atBar);
  const notch = line.rows.some((r) => r[3] === 'UNDER THE NOTCH') && !line.pass;
  if (!(good.pass && !bad.pass && bad.fails >= 6 && notch)) ok = false;
  say.push(`the full swing ${good.pass ? 'passes' : 'FAILS'}; the limp swing ${bad.pass ? 'PASSES' : 'fails'} on ${bad.fails}; a swing drawn only as far as the bar ${notch ? 'fails as under the notch' : 'IS NOT CAUGHT'}`);
  const three = strengths([swing('a full swing'), swing('a full swing', 1.22), swing('a full swing', 1.49)]);
  const flat = strengths([swing('a full swing'), swing('a full swing', 1.05), swing('a full swing', 1.1)]);
  if (!three || flat) ok = false;
  say.push(`three strengths a fifth apart ${three ? 'pass' : 'FAIL'}; three that hardly differ ${flat ? 'PASS' : 'fail'}`);
  if (!existsSync(CARDS)) { ok = false; say.push(`THE MEASURES' POINTS ARE MISSING (${CARDS})`); }
  else {
    let passes = 0;
    for (const m of MEASURES) {
      const a = JSON.parse(readFileSync(join(CARDS, `${m}.json`), 'utf8'));
      const c = print(a, console.log, true);
      if (c.pass) passes++; else ok = false;
    }
    say.push(`the five measures: ${passes} of ${MEASURES.length} pass their own class's card`);
    for (const [name, mustFail] of TURNED_DOWN) {
      const a = JSON.parse(readFileSync(join(CARDS, `${name}.json`), 'utf8'));
      const c = print(a, console.log, true);
      const failedRows = c.rows.filter((r) => r[3] === 'FAIL' || r[3] === 'UNDER THE NOTCH').map((r) => r[0]);
      const caught = !c.pass && mustFail.every((k) => failedRows.includes(k));
      if (!caught) ok = false;
      say.push(`the swing the owner turned down ${caught ? `fails on ${c.fails} rows, the strike's path, its fastest step and the body among them` : 'IS NOT FAILED AS IT MUST BE'}`);
    }
  }
  console.log(`\nSELFTEST: ${ok ? 'PASS' : 'FAIL'} (${say.join('; ')})`);
  return ok ? 0 : 1;
}

function load(f) {
  const data = JSON.parse(readFileSync(f, 'utf8'));
  return Array.isArray(data) ? data : [data];
}

function main(argv) {
  if (argv.includes('--bars')) {
    for (const [k, v] of Object.entries(BARS)) console.log(k, JSON.stringify(v));
    console.log('ALL', JSON.stringify(ALL), 'NOTCH', NOTCH, 'NOTCHED', JSON.stringify(NOTCHED));
    return 0;
  }
  if (argv.includes('--selftest')) return selftest();
  const bodyOnly = argv.includes('--body');
  const files = argv.filter((x) => !x.startsWith('--'));
  if (argv.includes('--numbers')) {
    for (const f of files) for (const a of load(f)) {
      const n = measure(a), o = { move: a.move, class: a.class };
      for (const [k, v] of Object.entries(n)) o[k] = typeof v === 'number' ? r2(v) : v;
      console.log(JSON.stringify(o));
    }
    return 0;
  }
  if (argv.includes('--strengths')) {
    try { return strengths(files.flatMap(load), console.log, bodyOnly) ? 0 : 1; } catch (e) { console.log(`THREE STRENGTHS: FAIL (${e.message})`); return 1; }
  }
  if (!files.length) { console.error('usage: node tools/force_card.mjs [--body] <force.json> [...] | --strengths <1> <2> <3> | --numbers <force.json> | --selftest | --bars'); return 2; }
  let bad = 0, count = 0;
  for (const f of files) {
    let data;
    try { data = load(f); } catch (e) { console.error(`FORCE CARD: ${f}: FAIL (cannot be read: ${e.message})`); bad++; continue; }
    for (const a of data) {
      count++;
      try { if (!print(a, console.log, bodyOnly).pass) bad++; } catch (e) { console.log(`\nFORCE CARD: ${a && a.move ? a.move : f}: FAIL (the card cannot be made: ${e.message})`); bad++; }
    }
  }
  console.log(`\nFORCE CARDS${bodyOnly ? ', THE BODY ALONE' : ''}: ${count - bad} of ${count} pass`);
  return bad ? 1 : 0;
}

// run when called as a program (whatever the folder is called), not when another script imports it
let asProgram = false;
try { asProgram = !!process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url); } catch { asProgram = false; }
if (asProgram) process.exit(main(process.argv.slice(2)));
