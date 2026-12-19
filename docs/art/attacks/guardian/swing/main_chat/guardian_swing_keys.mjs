// THE GUARDIAN'S SWING: THE MAIN CHAT'S THIRD KEY POSES (19 Dec 2026), made on the sculpt of fix/guardian-redraw
// (src/art/brute2_sculpt.ts as at 533e3ecab) and read through that branch's own poseAt (src/art/brute2_moves.ts).
// Lengths are his own (the sculpt's; he is painted 1.33 times these). x ahead, y to his left, z up. Keys carry forward (a key
// gives only what changes); a key marked 'lin' is passed through without a stop. The clip is 35 frames at 30 a second, the hit
// on frame 18:  { long: 34 / 30, frames: 35, fps: 30, holds, strikes, guard: true, keys }.
//
// THE IDEA: he REARS UP TALL on his back leg, his front foot drawn back on its toes, his chest wound away and the club laid out
// behind him at the end of his arm (the warning, held 8 frames); then in TWO frames he strides and DROPS his whole weight into a
// round-house that lands dead ahead at a hero's chest, his arm straight; the club carries on round to his left, TRAILING his
// forearm all the way (his hand never rolls over: the back of it turns 55 degrees a frame at the most, the test's limit 60); his
// chest turns on through past square (102 degrees, 108 at the hardest), his head following and LIFTING as the club passes under
// it, and the club's head sinks LOW at his left, his fist carried past his left hip; its head then swings back low across his
// front like a pendulum and is hoisted onto his right shoulder.
//
// WHAT CHANGED FROM THE SECOND POSES (148bcc3a1; ported at ef85faa96 of fix/guardian-redraw), and why: README.md beside this file.
// In short: (1) after the hit his chest turns further, his head lifts and his jaw closes, the club's head sinks, so that his fist
// is never against his jaw or tusk; (2) at strengths 1 and 2 the club is wound straight BEHIND him as at strength 3 (smaller),
// not out at his right over his head; (3) the strike's first frame at strengths 1 and 3 re-balanced so each strength's hit path
// and body range are still 1.2 times the one before; (4) his free left hand asked where it is drawn (no picture changes).
//
// Usage: import swingKeys from this file; swingKeys(strength 1|2|3, BR_STAND) gives { keys, holds, strikes, contact, endsOn }.
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const D = Math.PI / 180;
// a direction: `yaw` degrees round him (0 ahead, 90 his left, 180 behind, 270 his right), raised `up` degrees
const aim = (yaw, up = 0) => [Math.cos(yaw * D) * Math.cos(up * D), Math.sin(yaw * D) * Math.cos(up * D), Math.sin(up * D)];
// an ankle for a foot rocked onto its toes by `toe` (0 to 1), its toes staying where they were when it stood flat with its ankle at `a0`
const onToes = (a0, toe) => { const p = toe * 50 * D; return [a0[0] + 15.04 * (1 - Math.cos(p)) + 0.2 * Math.sin(p), a0[1], 3.8 + 15.04 * Math.sin(p) + 0.2 * Math.cos(p)]; };
const T = {
  //                 strength 1          2                 3
  W:     [180, 180, 180],   // which way the wound club lies: straight behind him at every strength (0 ahead, 180 behind)
  elev:  [-30, -4, 30],  // how far its head is raised then (degrees): hanging down behind him, near level, raised
  handW: [[-33.3, -13.4, 51.4], [-36.6, -13.4, 48.7], [-42, -8, 59]],   // his fist then (from his hips): behind him, a little to his right
  coil:  [55,                69,               84],    // his chest wound to his right (degrees)
  leanC: [14, 8, -6],     // his lean in the coil (he stands 18 forward): the harder, the more reared back
  back:  [5.5, 9.2, 14.2],  // his hips sat back over his back foot
  rise:  [1.8, 2.5, 3.3],     // and risen
  bx:    [-7,                -11,              -14.5], // his back foot's step back
  fxc:   [-1,                -4,               -7],    // his front foot drawn back under him, on its toes
  step:  [8,                 10,               12],    // his front foot's stride into the blow (ahead of where it stands)
  toe:   [0.3, 0.5, 0.8],  // his back heel lifted at the hit
  lunge: [3.5, 4, 4.6],   // his hips ahead at the hit
  mid:   [[16, -34, 46], [15, -37, 36], [10, -43, 38]],   // his fist on the strike's first frame (at strength 1 before RE's row 17 turns the club about its head)
  midUp: [5, 12, 12],    // the club's head still raised then (degrees)
  after: [102, 102, 108],   // how far his chest turns on through (degrees)
  midYaw: [306.9, 265.2, 269.46],   // which way the club lies on the strike's first frame
};
export default function (K, STAND) {
  const k = K - 1; const g = (n) => T[n][k];
  // RE-AIMED: on these frames the club's HEAD stays where the pose puts it and the club is turned about its head to lie as given
  // here [degrees round him, degrees raised] (one pair, or one for each strength), his fist going with it: so his hand turns
  // evenly from frame to frame and never rolls over in a frame (the maker's test: no more than 60 degrees a frame).
  const RE = {
    2: [224, 43],
    17: [[290, 12], null, null],
    19: [[39, 4], [39, 4], [36, 4]],
    20: [[65, 7], [65, 7], [62, 7]],
    21: [[82, 4], [82, 4], [82, 4]],
    22: [[90, 1], [90, 1], [87, -2]],
    23: [[92, 1], [92, 1], [92, -2]],
    24: [[90, -2], [90, -2], [87, -5]],
    25: [[75, -5], [75, -5], [69, -8]],
    26: [[42, -8], [42, -8], [36, -11]],
    27: [[5, -11], [5, -11], [-1, -14]],
    28: [[335, -2], [335, -2], [329, -5]],
    29: [[305, 13], [305, 13], [302, 10]],
    30: [[282, 31], [282, 31], [282, 31]],
    31: [[258, 40], [258, 40], [258, 40]],
    32: [[236, 40], [236, 40], [236, 40]],
    33: [[219, 28], [219, 28], [219, 28]],
  };
  const reAim = (frame, p) => { const r0 = RE[frame]; if (!r0 || !p.handR || !p.club) return p;
    const r = Array.isArray(r0[0]) ? r0[k] : r0; if (!r) return p; const c0 = norm(p.club), c = aim(r[0], r[1]);
    return { ...p, handR: [p.handR[0] + 31 * (c0[0] - c[0]), p.handR[1] + 31 * (c0[1] - c[1]), p.handR[2] + 31 * (c0[2] - c[2])], club: c }; };
  const f = (n) => n / 30;
  const W = g('W'), sweep = 33 + 360 - W, hW = g('handW'), back = g('back'), rise = g('rise'), coil = g('coil'), lunge = g('lunge'), step = g('step'), leanC = g('leanC');
  const fL0 = STAND.footL, fR0 = STAND.footR, fRb = [g('bx'), -14, 4], fLf = [2 + step, 12, 4];
  const drawn = onToes([g('fxc'), 12, 4], 0.5);
  const pushed = (t) => onToes(fRb, t);
  // THE WIND-UP is a J: the club's head FALLS off his shoulder to hang low at his right side (frame 4, his knees giving under it),
  // then is swung back and up into the coil (frame 8), his fist going round his right side.
  const P4 = [3, -31, 34];                    // his fist at the low point (from his hips)
  const LOWC = [265, -50];                  // the club then: out at his right, hanging head down
  const round = (u) => { const a0 = Math.atan2(P4[1], P4[0]), r0 = Math.hypot(P4[0], P4[1]); let a1 = Math.atan2(hW[1], hW[0]); if (a1 > a0) a1 -= 2 * Math.PI;
    const a = a0 + (a1 - a0) * u, r = r0 + (Math.hypot(hW[0], hW[1]) - r0) * u; return [r * Math.cos(a), r * Math.sin(a), P4[2] + (hW[2] - P4[2]) * u]; };
  const wind = (u, extra) => ({ hip: [-back * (0.25 + 0.75 * u), -1 - 2 * u, -3 + (rise + 3) * u], twist: -coil * (0.3 + 0.7 * u), hipTwist: -10 - (16 + 6 * k) * u, lean: 23 + (leanC - 23) * u, roll: -4 * u, handR: round(u),
    club: aim(LOWC[0] + (W - LOWC[0]) * u, LOWC[1] + (g('elev') - LOWC[1]) * u), ...extra });
  // AFTER THE HIT the blow carries on round to his LEFT, the club's head on a wide arc, SINKING as it slows (a heavy head). The
  // tables TH, PH, UPT, HZ, HRT below, with CY, CU and HDZ, say WHERE THE CLUB'S HEAD IS on frames 18 to 23 (HD); how the club LIES
  // there, and so where his fist is, is given by RE above (the club is turned about its head). The club is never raised beside his
  // head (from the front-left that puts it at his face) and never wrapped behind his head (two of the four sides lose it).
  const TH = [33, 69, 95, 112, 112, 110];             // the club's way, frames 18 to 23 (degrees round him)
  const PH = [-20, 4, 26, 42, 52, 58];                // his fist round him
  const UPT = [-2, -2, -3, -10, -20, -20];            // the club's head: level, then sinking (degrees)
  const HZ = [32, 33, 34, 35, 35.5, 36];              // his fist's height (from his hips): never to his chin
  const T0 = 14;
  const HRT = [35, 42.5, 41.5, 40, 37, 35];           // how far out his fist is: long at first, coming in as his chest turns
  const LEANT = [22, 23, 24, 25, 26, 26];            // his lean, following the blow, frames 18 to 23
  const HUP = [14, 38, 38, 34, 30, 26];              // his head LIFTS as the club passes under it, frames 18 to 23 (he stands at 14)
  const JAW = [1, 0.35, 0.35, 0.5, 0.6, 0.6];     // his jaw: wide at the hit, nearly shut as the club passes under it, frames 18 to 23
  const HBK = [0.5, 0.5, 0.426][k];                    // on the way back, how much of his chest's turn his hips keep
  const HTN = [-25, -45, -42, -34, -32, -30];       // his head's turn, frames 18 to 23: his eyes stay on the one he hit a frame longer
  const HIPZ = [-10, -10, -10, -10, -10, -10];        // he stays down in the lunge
  // his chest's turn (TW) and his hips' (HTW), frames 18 to 23, at each strength
  const TW = [[14, 39.16, 62, 85, 97, 102], [14, 39.16, 62, 85, 97, 102], [14, 41.88, 66, 87, 101, 108]][k];
  const HTW = [[30, 33.5, 38, 43, 47.5, 51], [30, 33.5, 38, 43, 47.5, 51], [30, 33.5, 38.5, 42, 45, 46]][k];
  const HDZ = [0, 0, -2.4, -5.6, -4.4, -5.4];      // the club's head sunk further than the tables above put it, frames 18 to 23
  const BDZ = [-4.5, -2.5, 0, 0, 0, 0, 0, 0, 0, 0]; // and on the way back, frames 24 to 33
  // his free left hand on the frames where [-8, 26, 28] (or, at 29, [6, 22, 18]) lies past his arm's reach as his chest turns on:
  // the place his fist is drawn at, so that what is asked is what is got (frame: one place for each strength)
  const HL = {
    22: [[-8.02, 25.929, 28.073], [-8.02, 25.929, 28.073], [-8.216, 25.198, 28.778]],
    23: [[-8.218, 25.221, 28.751], [-8.218, 25.221, 28.751], [-8.488, 24.025, 29.772]],
    24: [[-8.119, 25.591, 28.403], [-8.119, 25.591, 28.403], [-8.402, 24.455, 29.418]],
    25: [null, null, [-8.037, 25.869, 28.133]],
    29: [[5.639, 21.806, 19.099], [5.639, 21.806, 19.099], [5.517, 21.738, 19.404]],
  };
  const hl = (fr, d) => (HL[fr] && HL[fr][k]) || d;
  // where the club's HEAD is on frames 18 to 23 (from his hips): the same places as before
  const HD = [[65.1, -1.71, 33.09], ...[1, 2, 3, 4, 5].map((i) => { const c = aim(TH[i], UPT[i]); return [HRT[i] * Math.cos(PH[i] * D) + 31 * c[0], HRT[i] * Math.sin(PH[i] * D) + 31 * c[1], HZ[i] + 31 * c[2]]; })];
  // which way the club lies then: it TRAILS his forearm all the way round (his hand never rolls over; his own word of 11 Dec)
  const CY = [2, 36, 59, 79, 90, 95];
  const CU = [3, -2, -4, -10, -16, -18];
  const fistAt = (i) => { const c = aim(CY[i], CU[i]); return [HD[i][0] - 31 * c[0], HD[i][1] - 31 * c[1], HD[i][2] + HDZ[i] - 31 * c[2]]; };
  const through = [1, 2, 3, 4, 5].map((i) => ({ t: f(18 + i), e: 'lin', p: {
    hip: [lunge + Math.min(0.6, i * 0.2), 1 + Math.min(1.2, i * 0.3), HIPZ[i]], twist: TW[i], hipTwist: HTW[i], lean: LEANT[i],
    handR: fistAt(i), club: aim(CY[i], CU[i]), handL: hl(18 + i, [-8, 26, 28]),
    headTurn: HTN[i], headUp: HUP[i], jaw: JAW[i], roll: 4, footR: pushed(Math.min(0.8, g('toe') + i * 0.03)), toeR: Math.min(0.8, g('toe') + i * 0.03) } }));
  // BACK (frames 24 to 33, then the stand on 34): the club's head, low at his left, swings back low across his front ahead of his
  // fist like a pendulum, and is hoisted over at his right onto his shoulder. His back foot is drawn up under him first, then his
  // front foot steps back.
  // (eleven poses along the way, the last the stand; each frame takes the pose at `AT` along them, so the club starts slow as it
  //  falls, is quickest low across his front, and SLOWS onto his shoulder)
  const PH2 = [59, 56, 46, 31, 13, -5, -21, -34, -43, -48, -46.5];
  const HR2 = [35, 34.5, 33.5, 33, 33, 33, 33, 32, 30, 27.5, 26.2];
  const HZ2 = [36, 35.5, 35, 34.5, 34, 33.5, 33.5, 35, 39.5, 46.5, 53];
  const TH2 = [110, 104, 86, 62, 38, 14, -10, -36, -70, -108, -174];
  const UP2 = [-20, -24, -26, -30, -34, -28, -12, 8, 26, 36, 12];
  const AT = [0.55, 1.79, 3.09, 4.38, 5.64, 6.69, 7.62, 8.44, 9.11, 9.63];
  const at = (arr, s) => { const i = Math.min(arr.length - 2, Math.floor(s)); return arr[i] + (arr[i + 1] - arr[i]) * (s - i); };
  const TW2 = [0.97, 0.88, 0.76, 0.62, 0.47, 0.33, 0.2, 0.1, 0.04, 0.01];
  const LOW = [-10, -10, -9.8, -9, -7.8, -6.4, -4.8, -3.2, -1.8, -0.7];
  const backKeys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const u = (i + 1) / 11, fr = 24 + i, s = AT[i];
    const tw = TW2[i] * g('after'), ph = at(PH2, s), hr = at(HR2, s);
    const p = { hip: [(lunge + 0.6) * (1 - u) ** 1.3, 2.2 * (1 - u), LOW[i]], twist: tw, hipTwist: tw * HBK, lean: LEANT[5] + (18 - LEANT[5]) * u, roll: 4 * (1 - u),
      handR: [hr * Math.cos(ph * D), hr * Math.sin(ph * D), at(HZ2, s) + BDZ[i]], club: aim(at(TH2, s), at(UP2, s)),
      headTurn: HTN[5] * (1 - u) ** 1.5, headUp: 14 + (HUP[5] - 14) * (1 - u), jaw: JAW[5] * (1 - u), handL: hl(fr, fr < 29 ? [-8, 26, 28] : fr < 32 ? [6, 22, 18] : STAND.handL), fist: fr < 32 ? 1 : STAND.fist,
      footR: fr === 24 ? pushed(Math.min(0.8, g('toe') + 0.18)) : fr === 25 ? [(fRb[0] * 2 + fR0[0]) / 3 + 3, -13.4, 12] : fr === 26 ? [(fRb[0] + fR0[0] * 2) / 3 + 1, -12.4, 9] : fR0,
      toeR: fr === 24 ? Math.min(0.8, g('toe') + 0.18) : fr === 25 ? 0.3 : fr === 26 ? 0.1 : 0,
      footL: fr < 28 ? fLf : fr === 28 ? [2 + step * 0.6, 12, 8] : fr === 29 ? [2 + step * 0.2, 12, 7] : fL0, toeL: 0 };
    return { t: f(fr), e: 'lin', p }; });
  const keys = [
    { t: 0, p: {} },
    // THE FALL: the club's head drops off his shoulder to his right side, his back foot lifting to step back
    { t: f(2), e: 'lin', p: { hip: [0.5, -0.5, -1.5], lean: 21, twist: -coil * 0.1, handR: [12, -25, 45], club: aim(224, 33), headTurn: 8, jaw: 0.2 } },
    { t: f(4), e: 'lin', p: { hip: [-back * 0.25, -1, -3], lean: 23, twist: -coil * 0.3, hipTwist: -10, handR: P4, club: aim(LOWC[0], LOWC[1]), headTurn: 20, jaw: 0.35, footR: [(fR0[0] + fRb[0]) / 2 + 1, -12.5, 8] } },
    // THE LIFT into the coil: his back foot lands (frame 6), his front foot is drawn back (frame 7)
    { t: f(5), e: 'lin', p: wind(0.27, { handL: [14, 13, 22], fist: 0.7, headTurn: 30, jaw: 0.45, footR: [fRb[0] + 0.6, -13.8, 6] }) },
    { t: f(6), e: 'lin', p: wind(0.54, { handL: [17, 10, 28], fist: 0.85, headTurn: 38, jaw: 0.55, footR: fRb }) },
    { t: f(7), e: 'lin', p: wind(0.8, { handL: [20, 8, 34], headTurn: 43, jaw: 0.6, footL: [(fL0[0] + g('fxc')) / 2 + 1, 12, 11], toeL: 0.2 }) },
    // THE COIL (frames 8 to 16): reared up tall on his back leg, his front foot drawn back on its toes, his chest wound away, the club
    // laid out behind him, his head turned back over his left shoulder at the one he means to hit
    { t: f(8), e: 'lin', p: wind(1, { handR: hW, club: aim(W, g('elev')), handL: [22, 6, 40], fist: 1, headTurn: 45 + 8 * k, headUp: 6, jaw: 0.7, footL: drawn, toeL: 0.5 }) },
    { t: f(15), p: { hip: [-back - 1, -3, rise + 0.6], twist: -coil - 5, handR: [hW[0] - 1, hW[1] - 1, hW[2] + 0.5], jaw: 0.9 } },
    { t: f(16), p: { hip: [-back - 1.5, -3, rise + 1], twist: -coil - 7, jaw: 1 } },
    // THE STRIKE (two frames): his front foot strides, his hips drop and drive, the club comes round level
    { t: f(17), e: 'lin', p: { hip: [(lunge - back) / 2 - 1, -1, -6], twist: -5 - 3.5 * k, hipTwist: 20, lean: 24, roll: 0, handR: g('mid'), club: aim(g('midYaw'), g('midUp')), headTurn: 10, headUp: 14, handL: [4, 24, 30], footL: [2 + step * 0.55, 12.5, 8], toeL: 0, footR: pushed(g('toe') * 0.5), toeR: g('toe') * 0.5 } },
    // CONTACT (frame 18): dead ahead at a hero's chest, his arm straight, his weight over his front foot, his back heel up
    { t: f(18), e: 'lin', p: { hip: [lunge, 1, -10], twist: T0, hipTwist: 30, lean: 22, roll: 4, handR: fistAt(0), club: aim(CY[0], CU[0]), headTurn: -25, handL: [-8, 26, 28], footL: fLf, footR: pushed(g('toe')), toeR: g('toe') } },
    ...through,
    ...backKeys,
    { t: f(34), e: 'lin', p: { hip: [0, 0, 0], twist: 0, hipTwist: 0, lean: 18, roll: 0, handR: STAND.handR, club: STAND.club, handL: STAND.handL, fist: STAND.fist, jaw: 0, headTurn: 0, headUp: 14, footR: fR0, footL: fL0, toeR: 0, toeL: 0 } },
  ];
  for (const key of keys) { const fr = Math.round(key.t * 30); key.p = reAim(fr, key.p); }
  return { name: 'guardianSwing', keys, holds: [[0.3, 0.52]], strikes: [[0.533, 0.6]], contact: 18, endsOn: 'through' };
}
