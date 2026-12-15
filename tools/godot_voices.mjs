// THE GODOT PORT: THE LINES THE GAME SAYS IN VOICES IT MAKES IN CODE, as sound files for the Godot side. The game says each line in a
// voice of its own (engine/audio.ts: a mumble, a note a syllable): a boss's call as he begins a big move (game/boss_calls.ts
// BOSS_CALL_LINES, speakBoss), the hero's word on a big kill (QUIPS), as he comes into a dungeon (ARRIVAL_LINES) and at the Eyrie
// (EYRIE_LINES), in his own voice (speak, HERO_VOICE), and what one of the town's people says as he comes up (TAGS, in TOWN_VOICE,
// at 0.55). The Godot side plays files: so here the game's own voices say every one of them in a headless browser, rendered
// offline (tools/godot_voices_page.ts), and each take is written as a sound file:
//   godot/assets/voices/<boss>_<n>_<take>.ogg      a boss's call, two takes each (24 kHz, Vorbis q4)
//   godot/assets/voices/hero/<class>_<n>.ogg       a hero's line, in his voice, one take each (Vorbis q2)
//   godot/assets/voices/town/<who>_<n>.ogg         a townsperson's line, one take each (Vorbis q2)
//   godot/assets/voices/voices.json  { calls: { boss: { move: line } }, voices: { boss: { line: [file, file] } }, tune: { sayFor, gap,
//     basicGap }, hero: { class: { line: file } }, town: { who: { line: file } }, quips: QUIPS, arrival: ARRIVAL_LINES, eyrie:
//     EYRIE_LINES, tags: TAGS, cavein: CAVE_IN_LINES, holdFalls: HOLD_FALLS }
//   node tools/godot_voices.mjs   (from the repository's root; needs the Playwright the playtests use, and ffmpeg)
//   WS_VOICE_LINES="line|line" node tools/godot_voices.mjs   (only those lines said afresh; every other file left alone)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { load, ROOT } from './lib.mjs';

// (WS_VOICE_OUT: written there in place of the game's folder, to try a take without touching the game's)
const OUT = process.env.WS_VOICE_OUT || join(ROOT, 'godot/assets/voices');
mkdirSync(join(OUT, 'hero'), { recursive: true });
mkdirSync(join(OUT, 'town'), { recursive: true });
const esbuild = load('esbuild');
const built = await esbuild.build({ entryPoints: [join(ROOT, 'tools/godot_voices_page.ts')], bundle: true, write: false, format: 'iife', target: 'es2020', logLevel: 'silent' });
const js = built.outputFiles[0].text;
// (the tables, from the game's own modules)
const tables = await esbuild.build({
  stdin: {
    contents: "export { BOSS_CALL_LINES, BOSS_CALLS } from './src/game/boss_calls'; export { QUIPS, ARRIVAL_LINES, CAVE_IN_LINES, TAGS } from './src/game/defs'; export { EYRIE_LINES } from './src/game/quests610'; export { BOSS_VOICES, HERO_VOICE } from './src/engine/audio';",
    resolveDir: ROOT,
    loader: 'ts',
  },
  bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent',
});
const mod = { exports: {} };
new Function('module', 'exports', 'require', tables.outputFiles[0].text)(mod, mod.exports, () => ({}));
const { BOSS_CALL_LINES, BOSS_CALLS, QUIPS, ARRIVAL_LINES, CAVE_IN_LINES, TAGS, EYRIE_LINES, BOSS_VOICES, HERO_VOICE } = mod.exports;
// (THE MUSTER ROLL: the hero's own line as his first stronghold falls, by class, Godot's own: docs/story/muster_roll_quest.md section 5;
// godot/scripts/act1/quest610.gd hold_won)
const HOLD_FALLS = {
  warrior: 'One hall cleansed. The mountain holds more.',
  ranger: "Their den's cleared out. They left the dust behind.",
  mage: 'They turned my own word on me. Poor choice.',
  warlock: 'It enjoyed that. The burning, most of all.',
  tinkerer: 'A lock made of words. Clever. Not clever enough.',
  brawler: 'That all they had? Bring on the next hall.',
};
// (THE TOWN AFTER FLOOR 20: each townsperson's own new passing line once this hero has cleared floor 20, Godot's own: his yes to the
// story's lines, 15 Dec 2026, “Yes, all 17 (Recommended)”; godot/scripts/speech.gd TOWN_AFTER_20. Said after TAGS' six, so each is
// <who>_6 and every line before it keeps its file; not in TAGS, so that nothing changes with the switch off)
const TOWN_AFTER_20 = {
  wordsmith: 'The words are home. Well done.',
  armourer: 'Heard the bells? Fine work.',
  mystic: 'The stars are loud tonight.',
  stranger: "Quiet's bad for business.",
};
// (main.ts TOWN_VOICE: whose voice each of the town's people speaks in)
const TOWN_VOICE = { armourer: ['warrior', 'male'], mystic: ['mage', 'male'], wordsmith: ['mage', 'male'], stranger: ['ranger', 'male'] };

// WHICH OF THE QUIPS EACH HERO CAN SAY (game.ts quip: the boss's own, a word on the attack, the attack's own, the weapon's, the top
// attribute's, the class's, any): his own moves' and weapons' lines only (every move and weapon the game has belongs to one hero)
const MOVES = {
  warrior: ['strike', 'slam', 'whirlwind', 'leap', 'whirl', 'cleave', 'axethrow', 'chop', 'smash', 'quake', 'charge'],
  ranger: ['shot', 'snare', 'snipe', 'rally', 'volley', 'trap'],
  mage: ['wave', 'ball', 'spear', 'orb', 'beam', 'familiar', 'warp'],
  warlock: ['hellbolt', 'curse', 'smokestep', 'rake', 'damning', 'demonstep'],
  tinkerer: ['vialtoss', 'contraption', 'golem', 'blastjump'],
  brawler: ['jab', 'cross', 'slip', 'vpunch', 'vkick', 'vjump'],
};
const ARMS = { warrior: ['sword', 'greatsword', 'battleaxe', 'warhammer'], ranger: ['bow'], mage: ['wand', 'staff'], warlock: ['tome'], tinkerer: ['wrench'], brawler: ['wraps'] };
for (const s of Object.keys(QUIPS.skill)) if (!Object.values(MOVES).some((l) => l.includes(s))) throw new Error(`whose move is ${s}?`);
for (const w of Object.keys(QUIPS.weapon)) if (!Object.values(ARMS).some((l) => l.includes(w))) throw new Error(`whose weapon is ${w}?`);
const heroLines = (cls) => {
  const out = new Set([...QUIPS.boss, ...QUIPS.any, ...QUIPS.cls[cls], ...(ARRIVAL_LINES[cls] ?? []), EYRIE_LINES[cls]]);
  for (const l of Object.values(QUIPS.word)) for (const t of l) out.add(t);
  for (const l of Object.values(QUIPS.attr)) for (const t of l) out.add(t);
  for (const s of MOVES[cls]) for (const t of QUIPS.skill[s] ?? []) out.add(t);
  for (const w of ARMS[cls]) for (const t of QUIPS.weapon[w] ?? []) out.add(t);
  // (last, so that every line before it keeps its file: the stairs caving in behind him on floor 1, main.gd _cave_in)
  out.add(CAVE_IN_LINES[cls]);
  // (after it, for the same reason: his line as his first stronghold falls)
  out.add(HOLD_FALLS[cls]);
  return [...out].filter((t) => typeof t === 'string' && t.length > 0);
};

const jobs = [];
for (const [kind, moves] of Object.entries(BOSS_CALL_LINES)) {
  if (!(kind in BOSS_VOICES)) continue;
  const seen = new Set();
  for (const line of Object.values(moves ?? {})) {
    if (seen.has(line)) continue;
    seen.add(line);
    for (const take of [1, 2]) jobs.push({ job: { kind: 'boss', who: kind, text: line }, group: 'boss', who: kind, line, take });
  }
}
for (const cls of Object.keys(MOVES)) for (const line of heroLines(cls)) jobs.push({ job: { kind: 'hero', who: cls, voice: HERO_VOICE[cls], text: line }, group: 'hero', who: cls, line, take: 1 });
for (const [who, lines] of Object.entries(TAGS.lines)) for (const line of lines) jobs.push({ job: { kind: 'hero', who: TOWN_VOICE[who][0], voice: TOWN_VOICE[who][1], text: line, vol: 0.55 }, group: 'town', who, line, take: 1 });
for (const [who, line] of Object.entries(TOWN_AFTER_20)) jobs.push({ job: { kind: 'hero', who: TOWN_VOICE[who][0], voice: TOWN_VOICE[who][1], text: line, vol: 0.55 }, group: 'town', who, line, take: 1 });

const { chromium } = load('playwright');
// (WS_CHROME: a browser of one's own, where the Playwright found has none of its own)
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], ...(process.env.WS_CHROME ? { executablePath: process.env.WS_CHROME } : {}) });
// (A PAGE OF ITS OWN FOR EACH BATCH: the game's audio is set up once, on the first context it is given (engine/audio.ts initAudio),
// and every node of it belongs to that context; a later batch's offline context rendered none of it: from 21 Nov 2026 every take
// after the first 60 was 0.05 s of silence, 1,216 of the heroes' and the town's 1,276 lines (the sound audit, 13 Dec 2026). A fresh
// page loads the game's audio afresh, on that batch's context.)
const freshPage = async () => {
  const p = await browser.newPage();
  await p.setContent('<!doctype html><html><body></body></html>');
  await p.addScriptTag({ content: js });
  return p;
};
const tmp = mkdtempSync(join(tmpdir(), 'voices-'));
const voices = {};
const hero = {};
const town = {};
const index = {};
// (each line's file, by its place among its speaker's lines: a line changed in its place keeps its file)
for (const j of jobs) {
  const key = `${j.group}:${j.who}`;
  index[key] ??= {};
  if (!(j.line in index[key])) index[key][j.line] = Object.keys(index[key]).length;
  const n = index[key][j.line];
  j.file = j.group === 'boss' ? `${j.who}_${n}_${j.take}.ogg` : `${j.group}/${j.who}_${n}.ogg`;
  if (j.group === 'boss') ((voices[j.who] ??= {})[j.line] ??= []).push(j.file);
  else (j.group === 'hero' ? (hero[j.who] ??= {}) : (town[j.who] ??= {}))[j.line] = j.file;
}
// WS_VOICE_LINES="line|line|...": only those lines said afresh (every other file left as it is); the table written whole
const ONLY = process.env.WS_VOICE_LINES ? new Set(process.env.WS_VOICE_LINES.split('|')) : null;
// WS_VOICE_FILES="hero/x_3.ogg|town/y_0.ogg|...": only those files said afresh (a line one hero says well and another in silence:
// only the silent one's take made again)
const FILES = process.env.WS_VOICE_FILES ? new Set(process.env.WS_VOICE_FILES.split('|')) : null;
if (FILES) for (const f of FILES) if (!jobs.some((j) => j.file === f)) throw new Error(`no take is "${f}"`);
const todo = FILES ? jobs.filter((j) => FILES.has(j.file)) : ONLY ? jobs.filter((j) => ONLY.has(j.line)) : jobs;
if (ONLY) for (const l of ONLY) if (!jobs.some((j) => j.line === l)) throw new Error(`no one says "${l}"`);
const BATCH = 60;
let done = 0;
for (let b = 0; b < todo.length; b += BATCH) {
  const part = todo.slice(b, b + BATCH);
  const page = await freshPage();
  const takes = await page.evaluate((js2) => window.__voices(js2), part.map((p) => p.job));
  await page.close();
  takes.forEach((t, i) => {
    const j = part[i];
    const file = j.file;
    const pcm = Buffer.from(t.pcm, 'base64');
    const head = Buffer.alloc(44);
    head.write('RIFF', 0);
    head.writeUInt32LE(36 + pcm.length, 4);
    head.write('WAVE', 8);
    head.write('fmt ', 12);
    head.writeUInt32LE(16, 16);
    head.writeUInt16LE(1, 20);
    head.writeUInt16LE(1, 22);
    head.writeUInt32LE(t.rate, 24);
    head.writeUInt32LE(t.rate * 2, 28);
    head.writeUInt16LE(2, 32);
    head.writeUInt16LE(16, 34);
    head.write('data', 36);
    head.writeUInt32LE(pcm.length, 40);
    const wav = join(tmp, `${b + i}.wav`);
    writeFileSync(wav, Buffer.concat([head, pcm]));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', j.group === 'boss' ? '4' : '2', join(OUT, file)]);
  });
  done += part.length;
  process.stdout.write(`\r  ${done} of ${todo.length} takes`);
}
await browser.close();
rmSync(tmp, { recursive: true, force: true });
process.stdout.write('\n');
writeFileSync(join(OUT, 'voices.json'), JSON.stringify({
  calls: BOSS_CALL_LINES,
  voices,
  tune: { sayFor: BOSS_CALLS.sayFor, gap: BOSS_CALLS.gap, basicGap: BOSS_CALLS.basicGap },
  hero,
  town,
  quips: QUIPS,
  arrival: ARRIVAL_LINES,
  cavein: CAVE_IN_LINES,
  eyrie: EYRIE_LINES,
  tags: TAGS,
  holdFalls: HOLD_FALLS,
  townAfter20: TOWN_AFTER_20,
}, null, 1) + '\n');
const nb = Object.values(voices).reduce((s, v) => s + Object.keys(v).length, 0);
const nh = Object.values(hero).reduce((s, v) => s + Object.keys(v).length, 0);
const nt = Object.values(town).reduce((s, v) => s + Object.keys(v).length, 0);
console.log(`voices: the bosses' ${nb} lines (two takes each), the heroes' ${nh}, the town's ${nt}; ${todo.length} of the ${jobs.length} takes said afresh, in godot/assets/voices`);
