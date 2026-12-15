# The songs to make (15 Dec 2026): six songs, eleven loops

His pick, 15 Dec 2026: “I make them in Suno (Recommended)”. The music the launch audit found missing
(docs/audit/2026-12-13/sound-music.md, on audit/sound-music: M1 and M2): floors 16 to 20 play no music at all,
and neither does the Shaft's Rim: eleven loops (five walks, five fights, the Rim's walk), from six songs.

---

## FOR HIM

**Six songs, made the way you made the others:** one song a floor, its first half the walk and its second half the fight
(your page “Wordsmith Level Music Briefs”).

1. **Floors 16 to 20: your own briefs, as they stand.** On your page: 16 The Swan Gardens, 17 The Masque, 18 The Glass
   Gallery, 19 The Keep, 20 The Quiet Tower. Make them exactly as the page says. (17b, the Masque's waltz, is on the page too; the
   game does not need it.)
2. **The Shaft's Rim: one new brief, below.** It is endless mode's town, so like the town it has only a walk.

Your steps, as on your page: Custom mode; Title; Styles = the Style block; Lyrics = the Structure block; Exclude styles
“vocals, singing, rap, spoken word, music box, lullaby, piano ballad, EDM drop, dubstep”; keep the better of two takes;
download as WAV if your plan has it, else MP3.

### Wordsmith 21 The Shaft's Rim

**Title:** Wordsmith 21 The Shaft's Rim

**Style** (paste as it is; 776 characters):
> Drone doom, dark ambient, instrumental, no vocals, no choir. The last safe place in a dark-fantasy game: a ring of stone round a shaft with no bottom, six braziers, six standing stones, a fire burning far below. A slow e-bowed guitar holds long glowing notes over a low cello and harmonium drone, warm tape-saturated analog pads in the middle register; a hammered dulcimer plays a few slow, echoing notes; one huge far-off drum every four bars, like something falling a long way; crackling fire. The game's main theme is only hinted at, slow, the same each time it comes. 60 BPM, 6/4, C Dorian, one steady tempo, no fade. Calm, vast, safe for now, a little dread. Wide, warm mix, long reverb tails, no sub-bass. One low distorted guitar swell near the end, nothing else heavy.

**Structure** (paste as the lyrics):
> [Intro: a low drone, crackling fire, wind in the shaft] / [Instrumental: the main theme hinted, slow, on the e-bowed guitar] / [Instrumental: slow e-bowed guitar notes, the dulcimer echoes, one far-off drum every four bars, steady] / [Instrumental: the same groove, the main theme hinted again, the same as before] / [Instrumental: the same groove, steady, the dulcimer answers] / [Swell: one low distorted guitar swell] / [Outro: the drone and the fire alone] / [End]

**What to send back:** six files, each named by its title: `Wordsmith 16 The Swan Gardens`, `Wordsmith 17 The Masque`,
`Wordsmith 18 The Glass Gallery`, `Wordsmith 19 The Keep`, `Wordsmith 20 The Quiet Tower`, `Wordsmith 21 The Shaft's Rim`.
WAV if you can, else MP3. Send them in the main chat; they are cut into loops and put in for you.

**For him to check (where the music came from, and the right to sell it).** The repo records that your songs were made by you in
Suno (assets/sound/README.md: “His six songs, made by him in Suno”, 12 Nov 2026; “His five songs, made by him in Suno”,
14 Nov 2026), and that the newest sound effects and every real voice were made with ElevenLabs. It does not record which Suno or
ElevenLabs plan they were made on, or any licence or terms for selling them in a game. The first twelve sound batches say only
“the same chain as the combat sounds”, with no tool named. Make these six on the same Suno plan you will publish under, and note
which plan it was.

### Why the Rim's brief is as it is (for whoever reads on)

- **Its own kind of everything** (your page's rule): drone doom (no other floor's kind of metal), an e-bowed guitar and a hammered
  dulcimer as its leads, one far-off drum every four bars as its beat, 60 BPM (not among the 22 songs' tempos: 58, 64, 72, 76, 84,
  88, 90, 96, 100, 104, 108, 116, 118, 124, 128, 132, 138, 152, 160, 168, 172, 180), 6/4, and C Dorian (no other brief's key as
  far as the dispatcher's list shows; floor 20 is C minor, a different mode on the same root, which keeps the endless town tied to
  the tower above it). No choir (the page keeps the wordless choir to floors 4, 8, 19 and 20).
- **The phone speaker:** the draft asked for a deep sub-bass drone. That is the part a phone plays least: the prison town's song
  has 49% of its energy under 150 Hz and almost nothing over 2 kHz, and on a phone speaker the bass-heavy songs lose the most
  (floor 3's walk keeps only 12% of its energy above 300 Hz, the audit's 6.3). So the drone is a low cello and harmonium (strong
  overtones a phone does carry), the pads are in the middle register, the mix says “no sub-bass”, and the fire's crackle, the
  dulcimer and the e-bow carry the top.
- **The loop:** the walk is the stretch from the second to the fifth sections, three sections of one unchanging groove (“steady”,
  “the same groove”), so its end runs into its start. The draft's theme “each time a step lower, never reaching the bottom” was a
  slow fall in pitch, which a loop cannot hold (it would jump back up at the join); it is now hinted the same each time. The
  swell and the outro come after the loop and are not used, so Suno's own fade at the end does no harm. The intro (the drone, the
  fire, the wind) is heard once as he comes onto the Rim.

---

## TECHNICAL PART (for whoever puts the files in)

### The briefs, and what the repo holds of them

The songs he has were made from his own pinned page “Wordsmith Level Music Briefs” (the sound chat's, 7 to 8 Nov 2026; named in
assets/sound/README.md 450 and 586; not in the repo: the dispatcher has read it). It holds a brief (Title, Style, Structure) for the
town and every floor 1 to 20, and its rules: one song a floor, “Every floor's song has two halves, and each Structure block is
built that way. The first half is the walk, a steady groove for exploring. The second half is the fight, with the full band and
breakdowns. I cut each half into a seamless loop, so the game can move from one to the other as a fight starts. The town has only
the walk.”, and “No two songs share a kind of metal, a lead, a beat, a tempo or a key” (quoted from the dispatcher's reading). So
floors 16 to 20 are made from it as they stand; only the Rim's brief is new (above). The repo itself holds none of the page; his
own words on the music overall are in docs/sound/interview.md 329.

**Do the five briefs still fit the game as built?** By their rows only (the briefs themselves are not in the repo; nothing rewritten):
- Floor 20 asks “near silence, then blast beats”. Its walk half is what plays while he explores floor 20, and floor 20 has no
  place sounds either (sfx.gd AMBIENT_FLOORS has none for it): a near-silent walk would leave the floor almost silent, as now. Cut
  its walk from where the music has begun, not from the near silence.
- Floor 20's “the floor 1 theme returning” in C minor: floor 1's songs measure on C (its walk reads C major, its fight C minor,
  strength 0.82 each), so the key ties up.
- Floor 18's “riffs mirrored left and right”: the game plays the music in stereo, but a phone's one speaker sums it to one; the
  mirroring is lost there and nothing else is.
- Nothing else in the rows (16 to 19) conflicts with the floors as built: their titles (layout.json) and their bosses (the
  Princess, the Prince, the Queen, the King, the Moth) are as the rows have them.

### The neighbours measured

`tools/audit/music_character.py` on the game's own files (Ogg in godot/assets/music). Measured, not heard. The tempo is from the
beats' regularity and can come out at half or double the felt tempo (both are given); the key is a guess for distorted,
drum-heavy music, and a major key here may be its relative minor (F major and D minor share their notes).

| Song | Length (s) | Tempo, bpm (other reading) | Key (strength) | Loudness (LUFS) | Bass under 150 Hz | Treble over 2 kHz | Brightness (Hz) |
|---|---|---|---|---|---|---|---|
| Prison town walk | 121.5 | 78 (152) | A minor (0.79) | -21.0 | 49% | 0.6% | 255 |
| Vellum's camp walk | 153.2 | 144 (108) | F major (0.85) | -20.7 | 65% | 5.8% | 474 |
| Floor 11 walk | 117.5 | 185 (92) | F major (0.86) | -19.8 | 67% | 6.7% | 453 |
| Floor 11 fight | 38.7 | 92 (185) | F major (0.81) | -17.2 | 72% | 8.4% | 478 |
| Floor 12 walk | 84.4 | 123 (185) | C major (0.76) | -20.3 | 47% | 12.2% | 746 |
| Floor 12 fight | 72.6 | 96 (129) | C major (0.69) | -17.1 | 54% | 7.7% | 572 |
| Floor 13 walk | 47.7 | 118 (152) | D minor (0.78) | -19.4 | 48% | 17.0% | 974 |
| Floor 13 fight | 45.6 | 162 (81) | D minor (0.77) | -17.2 | 62% | 10.8% | 727 |
| Floor 14 walk | 112.1 | 99 (152) | C major (0.76) | -20.1 | 63% | 7.8% | 519 |
| Floor 14 fight | 41.6 | 152 (99) | C major (0.74) | -17.1 | 77% | 6.4% | 419 |
| Floor 15 walk | 138.6 | 118 (78) | F major (0.80) | -20.0 | 39% | 13.6% | 884 |
| Floor 15 fight | 70.7 | 123 (81) | C major (0.81) | -17.2 | 45% | 12.0% | 806 |
| Title theme | 162.3 | 112 (152) | A# major (0.76) | -16.1 | 50% | 8.8% | 741 |

What follows from them for the six songs (and the eleven loops cut from them):
- **Loudness:** the walks sit at -19.4 to -21.0 LUFS, the fights at -17.1 to -17.2 (about 3 LU over their walks, so a fight comes
  in bigger). Bring the new walks to about -20 and the fights to about -17.2 when cutting; the Rim, a town, to about -21 like the
  prison town.
- **Key:** floors 11 to 15 sit on F, C and D minor (one family of notes). Nothing makes the new floors keep to it, but a song in
  a far key next to floor 15's is heard as a change of land, which suits the court; the style lines leave the key's root to Suno.
- **Weight:** floors 11 and 14 are the bass-heaviest (63 to 77% of their energy under 150 Hz) and lose the most on a phone
  speaker (the audit's 6.3: floor 14's fight -8.1 dB, floor 11's -7.2). Floor 15 is the lightest and brightest (39 to 45% bass).
  The briefs' court floors lean bright (harpsichord, glass-bell synths, chamber strings, organ, a choir), which carries better on a phone; floor 19's low brass and war drums will lose the most there.
- **Tempo:** the city's walks read 92 to 125 (felt), the fights 152 to 185. The briefs give one tempo a song (16: 152, 17: 132, 18: 124, 19: 90, 20: 160, the Rim 60); the walk half of a 152 or 160 song is a steady groove at that tempo, as floors 11 to 15's are.
- **Nearest neighbour for each** (for whoever cuts, to set the levels by ear): floor 16 → floor 15's walk (the brightest, the last before it); floor 17 → floor 13's (minor,
  bright, the most drum-driven walk); floor 18 → floor 15's (bright, airy); floor 19 → floor 14's (heavy); floor 20 → the prison
  town's (the stillest, darkest song); the Rim → the prison town's and Vellum's (the two town songs: long, slow, a long loop).

### The files the game wants

Into `godot/assets/music/`, Ogg Vorbis, 48 kHz stereo, quality 6 (as tools/godot_music.mjs writes them):

| His song | Game files |
|---|---|
| Wordsmith 16 The Swan Gardens (its first half / second half) | `music_f16_walk.ogg`, `music_f16_fight.ogg` |
| Wordsmith 17 The Masque (its first half / second half) | `music_f17_walk.ogg`, `music_f17_fight.ogg` |
| Wordsmith 18 The Glass Gallery (its first half / second half) | `music_f18_walk.ogg`, `music_f18_fight.ogg` |
| Wordsmith 19 The Keep (its first half / second half) | `music_f19_walk.ogg`, `music_f19_fight.ogg` |
| Wordsmith 20 The Quiet Tower (its first half / second half) | `music_f20_walk.ogg`, `music_f20_fight.ogg` |
| Wordsmith 21 The Shaft's Rim | `music_rim_walk.ogg` |

### music.json: the entries to add (in the form of f11 to f15)

```json
"f16": {
 "walk": {"file": "music_f16_walk.ogg", "loop": <the file's length in s, to the sample>, "loopStart": <where the loop begins, s>},
 "fight": {"file": "music_f16_fight.ogg", "loop": <the file's length>, "fightIn": <its first big hit, s>}
},
... "f17" to "f20" alike ...
"rim": {
 "walk": {"file": "music_rim_walk.ogg", "loop": <the file's length>, "loopStart": <where the loop begins>}
}
```

- **A walk's file** is the song from its start, through its intro, to the end of one loop; `loop` is the file's length (Godot
  plays to the file's end), `loopStart` is where the loop begins, after the intro (music.gd `_start`: `s.loop_offset =
  loopStart`). Every walk is played from 0 as a place is entered, so the intro is heard once, then the loop for ever.
- **A fight's file** is one loop from 0 (no intro; `loopStart` left out, so 0); `fightIn` is its first big hit, where the fight
  starts when one begins (music.gd plays it from `fightIn` at full at once). Floors 11 to 15's are 0.004 to 2.793 s.
- The Rim has no fight (the town and the camp have none either).

### main.gd: the Rim's one line

`_music_place` (godot/scripts/main.gd) gives the camp `vellum` and every other place `"f%d" % depth_of(place)`, so the Rim gets
`f0`, which is not in the table (silence). One line, beside the camp's:

```gdscript
return "town" if place == "town" else "vellum" if place == "camp" else "rim" if place == "rim" else "f%d" % depth_of(place)
```

Floors 16 to 20 need nothing in code: `f16` to `f20` are what `_music_place` already gives them.

### Cutting one song a floor (as floors 1 to 15 were)

Each floor's song gives two files, as the fourteenth batch's table shows for floors 6 to 10 (assets/sound/README.md 690 to 694:
floor 6, “Quarry”, walk 0:37 to 1:34, fight 2:33 to 3:25):
- **The walk** from the song's first half: the file from 0:00 (its intro) to the end of one loop of its steady groove; `loopStart`
  where that loop begins. About 90 s in all, the loop about 60 s.
- **The fight** from its second half: one loop of the full band from where it begins, cut to start on its first big hit or just
  before it (`fightIn` under about 3 s); about 50 to 60 s.
- The Rim's song gives one file, as the town's: from 0:00 through one loop of its steady middle (about 120 to 150 s in all, the
  loop 65 to 70 s).

### How the loops were cut last time

tools/godot_music.mjs made floors 1 to 10's files from the web game's table (src/engine/audio.ts `MUSIC_PLACES`): each cut at its
loop's end with ffmpeg (`atrim=end_sample=<loop × 48000>`, `-ar 48000 -c:a libvorbis -q:a 6`), the table into music.json. The loop
points themselves were found by hand, by the sound chat (assets/sound/README.md 494 to 496, the tenth batch, and 696): “Suno's
songs drift in tempo a little (up to 3% over a song), so each loop's end was found by matching the music just before it with the
music just before its start, then aligned to the sample on the waveform; its last 80 ms are crossfaded into the audio just before
the start.” The intros (his words, 22 Nov 2026: “I want the intros in there when you load into a level”) and floors 11 to 15 and
Vellum's song were cut by the same rule; no tool for that batch is in the repo (godot/README.md 2038 records only the result).

What makes a Suno song easy to cut: a steady tempo (no slow-down at its end, no tempo change mid-song), a long stretch of one
groove (the loop is two or four whole phrases of it), no fade-out (the loop's end must be at full level, to run into its start),
no long quiet start on a fight (`fightIn` should be under about 3 s), and the loop's last bar leading back into its first.

Checks once in: tools/audit/sound-music/music_loops.py (on audit/sound-music) measures each loop's seam (the jump across it
against the song's own sample steps), the level either side of it, and silence at the head; the audit's places run
(`--only=auditsound --part=places --place=floor16`, check_audit_sound.gd on the same branch) shows what plays where.

---

## APPENDIX: THE FALLBACK, NOT THE PLAN

Only if a floor's one song will not give a clean walk or a clean fight (no steady stretch long enough for a loop, a fight with a
long quiet start): a separate song for that half, from these lines (written before the briefs page was known; they do not keep the
page's one-kind-each rule, so check them against it first).

**For every song (this makes the cutting easy):**
- No fade-out at the end. Let it end on a full beat or simply stop; the loop is cut from the middle.
- One steady tempo all the way through.
- Walking songs: a short intro, then a long steady middle. Fight songs: big from the very first second, no quiet start.
- Let each run 2 to 3 minutes. Only about 1 minute of each is used, but a longer song gives a better place to cut.

The same sound as your others: hard, fast metal guitars and drums under light, floating synths and airy melody. Floors 16 to 20
are the court of the High City (gardens, a masked ball, a hall of mirrors, the King's keep, a tower at the top), so a touch
grander and more royal than the city floors 11 to 15, and colder and lonelier toward the top.

**Copy each style line exactly as it is.**

### 1. Floor 16 walk: “Swan Gardens”
The palace gardens by a lake: roses, swans, gardeners and grooms who do not speak, and the Princess and her vines.
Mood: the brightest of the court songs, lovely and a little wrong, like a garden kept for someone gone.
Length: about 90 s used: a 20 to 30 s intro, then a 60 s loop.
> instrumental, dreamy shoegaze metal, shimmering clean guitars, airy synth pads, soft double-kick drums, bright and melancholy, garden waltz feel in 3/4, 112 bpm, major key with a sad edge, steady tempo, no fade-out

### 2. Floor 16 fight: “Swan Gardens, Thorns”
The Princess's vines and the wild swans attacking.
Length: about 55 s used, looping from its start.
> instrumental, fast melodic thrash metal, tremolo-picked guitars, blast beats, soaring synth lead over the top, bright but furious, 170 bpm, starts at full power on the first beat, steady tempo, no fade-out

### 3. Floor 17 walk: “The Masque”
An empty ballroom in black, the masked dancers, a great clock ticking; the Silent Order and the Prince.
Mood: a ball where no one is laughing: graceful, uneasy, a little mocking.
Length: about 90 s used: a 20 to 30 s intro, then a 60 s loop.
> instrumental, dark dream metal, slow ballroom waltz in 3/4, ticking clock percussion, harpsichord-like synth, chiming bells, airy pads over heavy palm-muted guitars, elegant and uneasy, 104 bpm, minor key, steady tempo, no fade-out

### 4. Floor 17 fight: “The Masque, Unmasked”
The Prince and his dancers turning on you.
Length: about 55 s used, looping from its start.
> instrumental, aggressive thrash metal, galloping guitars, pounding double bass drums, harpsichord-like synth riff doubled with the guitars, dramatic and theatrical, 176 bpm, minor key, starts at full power on the first beat, steady tempo, no fade-out

### 5. Floor 18 walk: “The Glass Gallery”
A hall of mirrors that ring when touched, your own reflection walking beside you, and the Queen with her mirror.
Mood: cold, glassy and beautiful; it should feel like you are being watched.
Length: about 90 s used: a 20 to 30 s intro, then a 60 s loop.
> instrumental, ethereal shoegaze metal, glassy bell synths, crystal chimes, reverb-washed guitars, slow steady drums, cold and beautiful, 96 bpm, minor key, steady tempo, no fade-out

### 6. Floor 18 fight: “The Glass Gallery, Shattered”
The Queen's guard and your reflections attacking.
Length: about 55 s used, looping from its start.
> instrumental, fast dream thrash, sharp glassy synth arpeggios, tremolo guitars, blast beats, icy and frantic, 172 bpm, minor key, starts at full power on the first beat, steady tempo, no fade-out

### 7. Floor 19 walk: “The Keep”
The King's keep: battlements, banners in the wind, crossbowmen and knights; the King is dying on his throne.
Mood: heavy and proud, the weight of an old kingdom near its end.
Length: about 90 s used: a 20 to 30 s intro, then a 60 s loop.
> instrumental, epic doom-tinged dream metal, slow heavy guitars, marching snare, deep war drums, regal synth brass, sorrowful and proud, 92 bpm, minor key, steady tempo, no fade-out

### 8. Floor 19 fight: “The Keep, Last Stand”
The knights and the King fighting for the throne.
Length: about 55 s used, looping from its start.
> instrumental, heavy melodic thrash metal, marching double-kick drums, galloping riffs, regal synth brass stabs, soaring lead, grand and furious, 168 bpm, minor key, starts at full power on the first beat, steady tempo, no fade-out

### 9. Floor 20 walk: “The Quiet Tower”
The top of the tower: high wind, guttering candles, cold shades and the shadows of the court; the Moth waits at the top.
Mood: the loneliest and most hushed of all, high up and almost silent; the end of the climb.
Length: about 90 s used: a 20 to 30 s intro, then a 60 s loop.
> instrumental, atmospheric post-metal, distant tremolo guitars, wind-like synth pads, soft steady drums, sparse and cold, very spacious, 88 bpm, minor key, steady tempo, no fade-out

### 10. Floor 20 fight: “The Quiet Tower, Moth's Flight”
The Moth and the shades in the tower's last fight.
Length: about 55 s used, looping from its start.
> instrumental, blistering dream thrash, blast beats, fast tremolo guitars, huge floating synth chords, desperate and triumphant, 180 bpm, minor key, starts at full power on the first beat, steady tempo, no fade-out

### 11. The Shaft's Rim: “The Rim”
Endless mode's town: a stone ring at the top of a shaft with no bottom, a far fire burning below, torches, the record stone.
No fighting here; it is where you rest between descents.
Mood: calm but deep, a little awe and dread; it should feel like standing at the edge of something without end.
Length: about 2 to 2.5 minutes used: a 30 s intro, then a 65 to 70 s loop.
> instrumental, slow ambient dream metal, deep droning guitars, warm crackling low synth, distant slow drums, vast and calm with a hint of dread, 76 bpm, minor key, steady tempo, no fade-out


