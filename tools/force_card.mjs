#!/usr/bin/env node
// THE FORCE CARD of docs/art/ATTACK_STANDARD.md.
//
//   node tools/force_card.mjs <force.json> [more.json ...]     prints each attack's card; exit 1 if any FAILS
//   node tools/force_card.mjs --body <force.json> [...]         part 1 only, the body alone: run before any effect is drawn
//   node tools/force_card.mjs --selftest                        proves the tool on a strong swing and a weak one
//   node tools/force_card.mjs --bars                            prints the bars
//
// An attack's force is not its maker's opinion. Its maker writes the points of the figure, frame by frame, into a
// force.json (the format is in ATTACK_STANDARD.md, section 4); this tool does the arithmetic and says PASS or FAIL
// against the bar of the attack's class. The bars are the numbers of the measures: five blows that went live with the
// owner's yes and are the strongest of their kinds, filmed in the game (docs/art/THE_MEASURE.md). A checker who did not draw the attack runs this again and measures the frames by hand.
//
// H is the attacker's standing height in game px: the first frame of his standing list, seen from the front, from the
// lowest pixel of his feet to the top of his skull; horns, a crest, a hat, hair standing up and anything he carries are
// left out. The weapon point is the weapon's tip or head (the knuckles of a fist, the toe of a kicking foot; for a
// spell, the staff's crystal or the casting hand). The chest point is the middle of his chest.
//
// No dependencies. Nothing here reads the game or draws: it only measures what it is given.

import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// THE BARS. Lengths are shares of the attacker's standing height H unless said. `src`: 'measure' = read off the approved
// blow in docs/art/THE_MEASURE.md; 'standard' = set by ATTACK_STANDARD.md where the measure has no number or the
// approved blow is itself weak there (the rulebook's own floor). The strike must cover at least the wind-up's distance
// (it comes back the way it went and on to the target), so each strikeTravel is its class's windupTravel. A spell (CAST)
// has no smear, strike travel or reach of its own: the spell is the show, and its size is the burst. A common monster's
// heavy blow kicks no lighter than a hero's own (3.6); 5 is a boss's. The boss's throw is the third sweep's 12 game px
// on a hero of 38.
export const BARS = {
  QUICK: {
    measure: "the Warrior's tap swing",
    windupTravel: [0.85, 'measure'], strikeFramesMax: [2, 'measure'], strikeTravel: [0.85, 'standard'],
    followTravel: [0.9, 'measure'], buriedFrames: [4, 'standard'], smear: [2.0, 'measure'],
    burstOfStruck: [0.6, 'measure'], hold: [0.045, 'measure'], kick: [2.2, 'measure'], rockedPx: [3, 'standard'],
  },
  HEAVY: {
    measure: "the Warrior's warhammer Smash",
    windupTravel: [1.0, 'measure'], strikeFramesMax: [2, 'measure'], strikeTravel: [1.0, 'standard'],
    followTravel: [0.5, 'standard'], buriedFrames: [4, 'standard'], smear: [1.2, 'measure'],
    burst: [1.3, 'measure'], hold: [0.1, 'measure'], kick: [3.6, 'measure'], thrownOfStruck: [0.2, 'measure'],
  },
  CAST: {
    measure: "the Mage's Wave",
    windupTravel: [1.3, 'measure'], strikeFramesMax: [2, 'measure'],
    followTravel: [0.5, 'standard'], buriedFrames: [4, 'standard'],
    burst: [1.9, 'measure'], hold: [0.045, 'standard'], kick: [2.2, 'standard'], rockedPx: [3, 'standard'],
  },
  MONSTER: {
    measure: "the Foreman's carver's blow",
    windupTravel: [0.6, 'measure'], strikeFramesMax: [2, 'measure'], strikeTravel: [0.6, 'standard'],
    followTravel: [0.5, 'standard'], buriedFrames: [4, 'standard'], smear: [0.7, 'measure'],
    burst: [0.4, 'measure'], hold: [0.06, 'measure'], kick: [3.6, 'standard'], thrownOfStruck: [0.2, 'standard'],
  },
  BOSS: {
    measure: "the Foreman's roughing-out smash, third sweep",
    windupTravel: [0.6, 'measure'], strikeFramesMax: [2, 'measure'], strikeTravel: [0.6, 'standard'],
    followTravel: [0.5, 'standard'], buriedFrames: [5, 'standard'], smear: [0.75, 'measure'],
    burst: [1.5, 'measure'], hold: [0.1, 'measure'], kick: [5, 'measure'], thrownOfStruck: [0.3, 'measure'],
  },
  // A kind of attack with no approved blow to measure against (a thrust: punch, kick, stab; a shot: bow, gun, cannon,
  // thrown thing): its first attack is drawn at three strengths, the owner picks one, and the picked one's numbers
  // become that kind's bar here (ATTACK_STANDARD.md 2.3). Until then only the rows every attack must pass are judged.
  NEW: {
    measure: 'none yet: the owner\'s pick among its three strengths sets the bar of its kind (ATTACK_STANDARD.md 2.3)',
    strikeFramesMax: [2, 'standard'], buriedFrames: [4, 'standard'],
  },
};
// For every class (set by the standard).
export const ALL = { windupToStrike: 3, recoveryFrames: 6, longestStill: 2, contactReachOfStruck: 0.5, stillPx: 1, stillShare: 0.02, stillRunPx: 1.5, topShare: 0.1, recoveryCalm: 0.5, hitFrameSlack: 1 };
// The owner would rather a notch too high: a number less than this much over its bar is "AT THE LINE". For an attack
// that is new or redrawn, the body's three travels (wind-up, strike, follow-through) must clear it: at the line there is
// "UNDER THE NOTCH", a fail. A mend of a live attack may sit at the line; it may never be smaller than what it replaces.
export const NOTCH = 1.15;
const NOTCHED = ['windupTravel', 'strikeTravel', 'followTravel'];

const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const path = (pts, a, b) => { let s = 0; for (let i = a; i < b; i++) s += d(pts[i], pts[i + 1]); return s; };
const r2 = (x) => Math.round(x * 100) / 100;

function need(cond, msg) { if (!cond) throw new Error(msg); }

// Every number of one attack, measured from its points. Throws when the file is not a card's worth of facts.
export function measure(a) {
  need(a && typeof a === 'object', 'not an object');
  need(typeof a.move === 'string' && a.move, '"move" is missing: name the move and whose it is');
  need(BARS[a.class], `"class" must be one of ${Object.keys(BARS).join(', ')} (ATTACK_STANDARD.md 2.3; a kind with no bar yet is NEW)`);
  need(typeof a.view === 'string' && a.view, '"view" is missing: the painted side the points are read in, the one in which the blow is seen most from its side');
  need(typeof a.points === 'string' && a.points, '"points" is missing: where the points come from: "from the sculpt: <the script that wrote this file>" or "by hand from the frames"');
  need(['new', 'redrawn', 'mend'].includes(a.made), '"made" must be "new" (an attack the game has not had), "redrawn" (it takes a live attack\'s place) or "mend" (a live attack with a fault put right)');
  if (a.made !== 'new') need(a.replaces && typeof a.replaces === 'object', '"replaces" is missing: the card\'s numbers of the live attack this one takes the place of, measured the same way (none may be smaller)');
  need(a.H > 0, '"H" is missing: the attacker\'s standing height in game px, without the weapon');
  need(a.struckH > 0, '"struckH" is missing: the struck figure\'s standing height in game px');
  need(Array.isArray(a.weapon) && a.weapon.length >= 4, '"weapon" is missing: the weapon point [x, y] in game px for every frame of the move');
  need(Array.isArray(a.chest) && a.chest.length === a.weapon.length, '"chest" must have one [x, y] for every frame, as "weapon" has');
  need(Array.isArray(a.target) && a.target.length === 2, '"target" is missing: the point [x, y] the blow lands on (How art is made 11: a real target)');
  const b = a.beats || {};
  for (const k of ['start', 'top', 'contact', 'followEnd', 'end'])
    need(Number.isInteger(b[k]) && b[k] >= 0 && b[k] < a.weapon.length, `"beats.${k}" is missing or outside the move's frames (frames count from 0)`);
  need(b.start < b.top && b.top < b.contact && b.contact <= b.followEnd && b.followEnd <= b.end, '"beats" must run start < top < contact <= followEnd <= end');
  if (a.class === 'NEW') need(typeof a.kind === 'string' && a.kind, '"kind" is missing: a class NEW names the kind of attack whose bar it will set ("thrust", "shot", ...)');
  if (a.class === 'NEW') need(a.whose === 'hero' || a.whose === 'enemy', '"whose" is missing: a class NEW says whose attack it is, "hero" or "enemy"');
  if (a.class !== 'CAST') need(Number.isInteger(a.gameHitFrame), '"gameHitFrame" is missing: the frame of this move on which the game lands the hit (from the game\'s code; for a new move, the frame it will)');
  need(a.endsOn === 'through' || a.endsOn === 'buried', '"endsOn" must be "through" (the weapon carries on past the target) or "buried" (it stops on the floor or the thing it hits)');
  const fx = a.fx || {};
  const W = a.weapon, C = a.chest, H = a.H;
  const STILL = Math.max(ALL.stillPx, ALL.stillShare * H);   // a step smaller than this is no movement at his size
  const NEAR = Math.max(ALL.stillRunPx, ALL.stillShare * H); // frames that stay this near an earlier frame have gone nowhere
  const n = {};
  n.windupTravel = d(W[b.start], W[b.top]) / H;
  n.windupAway = d(W[b.top], a.target) >= d(W[b.start], a.target) - 0.02 * H;
  n.windupFrames = b.top - b.start;
  n.strikeFrames = b.contact - b.top;
  n.windupToStrike = n.windupFrames / n.strikeFrames;
  n.strikeTravel = path(W, b.top, b.contact) / H;
  n.bodyDrive = d(C[b.top], C[b.contact]) / H;
  n.contactReach = d(W[b.contact], a.target) / a.struckH;
  n.followTravel = path(W, b.contact, b.followEnd) / H;
  // carried on the strike's own way: the weapon's first moving step after CONTACT does not turn straight back on the
  // strike's last step (a held contact, where it does not move, is passed over)
  const vb = [W[b.contact][0] - W[b.contact - 1][0], W[b.contact][1] - W[b.contact - 1][1]];
  let va = null;
  for (let i = b.contact + 1; i <= b.followEnd && !va; i++) if (d(W[i], W[i - 1]) >= STILL) va = [W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]];
  n.followOnward = !!va && vb[0] * va[0] + vb[1] * va[1] >= 0;
  // the beats are honest: the weapon's fastest step of the whole move lies inside the strike
  let fast = 0, fastAt = 0;
  for (let i = 0; i < W.length - 1; i++) { const s = d(W[i], W[i + 1]); if (s > fast) { fast = s; fastAt = i; } }
  n.fastestInStrike = fastAt >= b.top && fastAt < b.contact;
  let buried = 0;
  for (let i = b.contact + 1; i < W.length && d(W[i], W[b.contact]) < NEAR; i++) buried++;
  n.buriedFrames = buried;
  n.recoveryFrames = b.end - b.followEnd;
  // the way back is slow: after the follow-through no step of the weapon is as much as half the strike's fastest step
  let back = 0;
  for (let i = b.followEnd; i < b.end; i++) back = Math.max(back, d(W[i], W[i + 1]));
  let strikeFast = 0;
  for (let i = b.top; i < b.contact; i++) strikeFast = Math.max(strikeFast, d(W[i], W[i + 1]));
  n.recoveryCalm = strikeFast > 0 ? back / strikeFast : 99;
  n.hitOnContact = a.class === 'CAST' ? true : Math.abs(b.contact - a.gameHitFrame) <= ALL.hitFrameSlack;
  // a held pose: the frames after frame i in which weapon and chest are both still where they were at frame i (a tremble
  // goes nowhere and counts as held; slowing into TOP over a frame or two does not)
  // A hero's wind-up is never held. A monster's or a boss's warning is a pose (art rulebook, Monsters 4): it may hold,
  // but only at TOP, fully wound; a hold anywhere short of TOP is a weak pose held, and is counted.
  n.enemy = a.class === 'MONSTER' || a.class === 'BOSS' || (a.class === 'NEW' && a.whose === 'enemy');
  let longest = 0;
  for (let i = b.start; i < b.top; i++) {
    if (n.enemy && d(W[i], W[b.top]) <= ALL.topShare * H) continue;
    let k = 0;
    for (let j = i + 1; j <= b.top && d(W[i], W[j]) < NEAR && d(C[i], C[j]) < NEAR; j++) k++;
    longest = Math.max(longest, k);
  }
  n.longestStill = longest;
  n.smear = (fx.smear ?? 0) / H;
  n.burst = (fx.burst ?? 0) / H;
  n.burstOfStruck = (fx.burst ?? 0) / a.struckH;
  n.hold = fx.hold ?? 0;
  n.kick = fx.kick ?? 0;
  n.thrownOfStruck = (fx.thrown ?? 0) / a.struckH;
  n.rockedPx = Math.max(fx.rocked ?? 0, fx.thrown ?? 0);
  n.flash = fx.flash === true;
  return n;
}

const LABEL = {
  windupTravel: 'wind-up travel: the weapon from READY to TOP, of his height',
  windupAway: 'the wind-up goes away from the target, not toward it',
  strikeFrames: 'the strike: frames from TOP to CONTACT',
  windupToStrike: 'the wind-up is this many times as long as the strike',
  strikeTravel: 'strike travel: the weapon\'s path from TOP to CONTACT, of his height',
  contactReach: 'at CONTACT the weapon is on the target (distance, of the struck one\'s height)',
  followTravel: 'follow-through: the weapon\'s path after CONTACT, of his height',
  followOnward: 'the follow-through carries on the strike\'s way, not straight back',
  fastestInStrike: 'the weapon\'s fastest step of the whole move is inside the strike (the beats are honest)',
  buriedFrames: 'buried: frames the weapon stays where it landed',
  recoveryFrames: 'recovery: frames after the follow-through',
  recoveryCalm: 'the way back is slow: its fastest step, as a share of the strike\'s fastest (no snap back, no one-frame heave)',
  hitOnContact: 'the game lands the hit on the CONTACT frame (one frame either way)',
  longestStill: 'held pose: the longest run of wind-up frames in which weapon and chest go nowhere (a tremble is not movement)',
  longestStillEnemy: 'held pose short of TOP (the warning pose is held at TOP only): the longest run of wind-up frames going nowhere',
  smear: 'smear or trail along the strike, of his height',
  burst: 'burst where it lands, of his height',
  burstOfStruck: 'burst where it lands, of the struck one\'s height',
  hold: 'the hold at the hit, seconds',
  kick: 'the screen\'s kick, game px',
  thrownOfStruck: 'the struck one thrown, of its height',
  rockedPx: 'the struck one rocked, game px',
  flash: 'the struck one flashes',
  bodyDrive: 'body drive: the chest from TOP to CONTACT, of his height (no bar yet: the checker judges the body)',
};

// The card: rows of [key, value, bar, verdict, source], and the verdict of the whole.
export function card(a, bodyOnly = false) {
  const n = measure(a);
  const bar = BARS[a.class];
  const skip = a.exceptions || {};
  const rows = [];
  const atLeast = (key, lim, src) => {
    if (lim === undefined) { if (a.class === 'NEW') rows.push([key, n[key], '', 'SETS THE BAR', '']); return; }
    if (skip[key]) return rows.push([key, n[key], lim, 'EXCEPTION', skip[key]]);
    const v = n[key];
    const line = a.made !== 'mend' && NOTCHED.includes(key) ? 'UNDER THE NOTCH' : 'AT THE LINE';
    rows.push([key, v, `>= ${lim}`, v + 1e-9 < lim ? 'FAIL' : v < lim * NOTCH ? line : 'PASS', src]);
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
  const cast = a.class === 'CAST';
  const B = (key) => bar[key] || [undefined, ''];
  atLeast('windupTravel', ...B('windupTravel'));
  yes('windupAway', 'standard');
  atMost('strikeFrames', ...bar.strikeFramesMax);
  if (!cast) yes('fastestInStrike', 'standard');
  atLeast('windupToStrike', ALL.windupToStrike, 'standard');
  if (!cast) atLeast('strikeTravel', ...B('strikeTravel'));
  if (!cast) atMost('contactReach', ALL.contactReachOfStruck, 'standard');
  if (!cast) yes('hitOnContact', 'standard');
  if (a.endsOn === 'through') { atLeast('followTravel', ...B('followTravel')); yes('followOnward', 'standard'); }
  else atLeast('buriedFrames', ...bar.buriedFrames);
  atLeast('recoveryFrames', ALL.recoveryFrames, 'standard');
  atMost('recoveryCalm', ALL.recoveryCalm, 'standard');
  atMost('longestStill', ALL.longestStill, 'standard');
  rows.push(['bodyDrive', n.bodyDrive, '', 'INFO', '']);
  const bodyRows = rows.length;
  // PART 2, THE SHOW AND THE GAME'S ANSWER: only after part 1 passes
  if (!bodyOnly) {
    if (!cast) atLeast('smear', ...B('smear'));
    if (bar.burstOfStruck) atLeast('burstOfStruck', ...bar.burstOfStruck); else atLeast('burst', ...B('burst'));
    atLeast('hold', ...B('hold'));
    atLeast('kick', ...B('kick'));
    if (bar.rockedPx) atLeast('rockedPx', ...bar.rockedPx); else atLeast('thrownOfStruck', ...B('thrownOfStruck'));
    yes('flash', 'standard');
  }
  // never smaller than the attack it replaces
  const smaller = [];
  const SHOW = ['smear', 'burst', 'burstOfStruck', 'hold', 'kick', 'thrownOfStruck', 'rockedPx'];
  let bodySmaller = 0;
  if (a.replaces) {
    for (const [k, old] of Object.entries(a.replaces)) {
      if (typeof old !== 'number' || typeof n[k] !== 'number') continue;
      if (bodyOnly && SHOW.includes(k)) continue;
      const worse = ['strikeFrames', 'longestStill', 'contactReach', 'recoveryCalm'].includes(k) ? n[k] > old + 1e-9 : n[k] + 1e-9 < old;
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
  const c = card(a, bodyOnly);
  out('');
  out(`THE FORCE CARD: ${a.move}`);
  out(`class ${a.class}${a.class === 'NEW' ? ` (${a.kind})` : ''}; its measure: ${BARS[a.class].measure}; his height ${a.H} game px; the struck one ${a.struckH}; read in the view: ${a.view}`);
  out(`the points: ${a.points}; made: ${a.made}`);
  if (c.exc.length) {
    out('EXCEPTIONS (each must have been agreed by the main chat BEFORE anything was drawn: ATTACK_STANDARD.md 2.4):');
    for (const r of c.exc) out(`  ${r[0]}: ${r[4]}`);
  }
  c.rows.forEach((r, i) => {
    if (i === 0) out(' PART 1, THE BODY ALONE (every effect and the game\'s answer left out):');
    if (i === c.bodyRows) out(' PART 2, THE SHOW AND THE GAME\'S ANSWER:');
    const v = typeof r[1] === 'number' ? String(r2(r[1])) : String(r[1]);
    out(`  ${r[3].padEnd(15)} ${v.padStart(7)}  ${String(r[2]).padEnd(8)} ${r[0] === 'longestStill' && c.numbers.enemy ? LABEL.longestStillEnemy : LABEL[r[0]]}${r[3] === 'INFO' || r[3] === 'EXCEPTION' || r[3] === 'SETS THE BAR' ? '' : ` [${r[4]}]`}`);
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

// --selftest: a strong swing must pass and a weak one must fail, or the tool itself is broken.
function swing(strong) {
  const H = 38, n = 30, W = [], C = [];
  const top = 7, contact = 9, hold = 10, followEnd = 16;
  const sh = [0, -28];                                     // his shoulder; y grows downward, as on the screen
  const tip = (deg, r) => [sh[0] + r * Math.cos(deg * Math.PI / 180), sh[1] - r * Math.sin(deg * Math.PI / 180)];
  for (let i = 0; i < n; i++) {
    let w, c;
    if (!strong) {
      // the swing that was turned down: no wind-up, the weapon moves a hand's width, nothing carries on
      if (i <= top) { w = [8, -18]; c = [0, -24]; }
      else if (i <= contact) { const t = (i - top) / (contact - top); w = [8 + 4 * t, -18 + t]; c = [0, -24]; }
      else { const t = Math.min(1, (i - contact) / 4); w = [12 - 4 * t, -17 - t]; c = [0, -24]; }
    } else if (i <= top) {                                 // WIND-UP: up and back, slowing into the top, never still
      const t = Math.sin((i / top) * Math.PI / 2);
      w = tip(20 + 115 * t, 18 + 12 * t); c = [-5 * (i / top), -24 - 0.4 * i];
    } else if (i <= contact) {                             // STRIKE: 165 degrees of arc in two frames
      const t = (i - top) / (contact - top);
      w = tip(135 - 165 * t, 30); c = [-5 + 14 * t, -26.8 + 3 * t];
    } else if (i <= hold) {                                // CONTACT held
      w = tip(-30, 30); c = [9, -23.8];
    } else if (i <= followEnd) {                           // FOLLOW-THROUGH: on round the same arc
      const t = (i - hold) / (followEnd - hold);
      w = tip(-30 - 120 * t, 30); c = [9 + 3 * t, -23.8];
    } else {                                               // RECOVERY: slow, back to READY
      const t = (i - followEnd) / (n - 1 - followEnd), a = tip(-150, 30), z = tip(20, 18);
      w = [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t]; c = [12 * (1 - t), -23.8 - 0.2 * t];
    }
    W.push(w); C.push(c);
  }
  return {
    move: strong ? 'selftest: a full swing' : 'selftest: the swing that was turned down', class: 'QUICK', view: 'from his side',
    points: 'made up by the selftest', gameHitFrame: contact, made: 'new',
    H, struckH: 35, weapon: W, chest: C, target: strong ? [W[contact][0] + 1, W[contact][1] - 1] : [14, -17],
    beats: { start: 0, top, contact, followEnd, end: n - 1 }, endsOn: 'through',
    fx: strong ? { smear: 90, burst: 26, hold: 0.06, kick: 2.6, rocked: 4, flash: true } : { smear: 6, burst: 6, hold: 0, kick: 0, rocked: 0, flash: false },
  };
}

function main(argv) {
  if (argv.includes('--bars')) {
    for (const [k, v] of Object.entries(BARS)) console.log(k, JSON.stringify(v));
    console.log('ALL', JSON.stringify(ALL), 'NOTCH', NOTCH);
    return 0;
  }
  if (argv.includes('--selftest')) {
    const good = print(swing(true)), bad = print(swing(false));
    // a third: the full swing drawn only as far as the bar itself. New work must clear the bar by a notch, so it fails.
    const atBar = swing(true); atBar.move = 'selftest: the full swing shrunk to sit on the bar';
    const k = (BARS.QUICK.windupTravel[0] * 1.05) / measure(atBar).windupTravel;
    const w0 = atBar.weapon[0];
    for (let i = 1; i <= 7; i++) atBar.weapon[i] = [w0[0] + (atBar.weapon[i][0] - w0[0]) * k, w0[1] + (atBar.weapon[i][1] - w0[1]) * k];
    const line = print(atBar);
    const notch = line.rows.some((r) => r[0] === 'windupTravel' && r[3] === 'UNDER THE NOTCH');
    const ok = good.pass && !bad.pass && bad.fails >= 6 && notch && !line.pass;
    console.log(`\nSELFTEST: ${ok ? 'PASS' : 'FAIL'} (the full swing ${good.pass ? 'passes' : 'FAILS'}; the weak swing ${bad.pass ? 'PASSES' : 'fails'} on ${bad.fails}; a swing sitting on the bar ${notch && !line.pass ? 'fails as under the notch' : 'IS NOT CAUGHT'})`);
    return ok ? 0 : 1;
  }
  const bodyOnly = argv.includes('--body');
  const files = argv.filter((x) => !x.startsWith('--'));
  if (!files.length) { console.error('usage: node tools/force_card.mjs [--body] <force.json> [...] | --selftest | --bars'); return 2; }
  let bad = 0, count = 0;
  for (const f of files) {
    let data;
    try { data = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.error(`FORCE CARD: ${f}: FAIL (cannot be read: ${e.message})`); bad++; continue; }
    for (const a of Array.isArray(data) ? data : [data]) {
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
