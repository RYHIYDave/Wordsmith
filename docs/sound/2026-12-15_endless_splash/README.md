# Endless mode opens, and the Foreman's slab, heard (fix/endless-splash; sfx.gd ENDLESS_SPLASH_SOUND for the splash, SLAB_QUAKE_SOUND for the slab, both OFF)

The launch audit's finding “Endless mode opens in silence”: the big ENDLESS splash had no sound, nor the ground shaking under the
Quarry Foreman's slab. Both now have one, made only from the game's own sound files (godot/assets/sound) by
tools/endless_splash_sounds.py: nothing generated, no service.

## The files to hear

- `endless_splash.mp3` (3.20 s): the splash as the game plays it, from its first frame (main.gd endless_fanfare raises it as the
  last floor is beaten and endless mode opens).
- `slab_quake_with_its_slam.mp3` (3.9 s), and `slab_quake_with_its_slam_phone_filter.mp3` (the same through the phone filter): each of the slab's two rumbles, followed 0.5 s after it began by the slab's own landing
  `slam`, as the Foreman's "prise" plays them (the rumble at 0.3 s, the slab landing at 0.8 s).

## What each is made from

**The splash** (godot/assets/sound/endless_splash_1.mp3), laid on the splash's own moments (godot/assets/endless/splash.json):
- the shaft's 13 storeys waking one after another down it (`wake`, 0.10 to 0.86 s): a `shock_ground` thud each (its three takes
  in turn), as loud as the screen's kick for that storey (`near`: the nearest the loudest) and 2.5% deeper each storey down;
- the far fire taking (`far`, 0.86 s): a soft `portal` breath, 10 dB down;
- ENDLESS landing on the shaft (`land`, 1.08 s), the heaviest moment: a `slam` and an `explode` together;
- THE WAY GOES ON (`way`, 1.32 s): the `ring_power` chime, 4 dB down;
- HARDCORE striking (`hard`, 1.50 s): a light `hit`, 8 dB down;
- the last 0.25 s faded.

**The slab's shake** (godot/assets/sound/slab_quake_1.mp3 and _2.mp3): the cave-in's own rumble (`f1_stone`, each of its two
takes), its first 0.75 s, in two parts laid together: its low part (everything above 500 Hz rolled off), 4 LU under the slam, and
under it the same rumble's grit (500 Hz to 2 kHz), set so that a phone's speaker carries it; faded in over 30 ms and out over its
last 250 ms: a rumble from the moment the ground starts to shake until the slab lands, and gone under the slab's `slam`.

How it was judged for a phone: through a 300 Hz high-pass (four poles, the phone-speaker filter of the sound audit), its loudness
went from -29.1 / -30.1 LUFS (the first version, all under 500 Hz) to -25.7 / -25.9 LUFS, against the slam's -20.9 heard the same
way: about 5 LU under the slam on a phone, as on headphones (-22.8 LUFS against -19.4, 3.4 LU under). The grit was aimed at 6 LU
under the slam through the filter; the low part adds the rest. `slab_quake_with_its_slam_phone_filter.mp3` is the listening file
through that filter, to hear it as a phone would.

## Their levels (EBU R128 loudness; sample peak)

| Sound | Length | Loudness | Peak |
|---|---|---|---|
| endless_splash_1 | 3.20 s | -20.0 LUFS | -1.4 dB |
| slab_quake_1 | 0.75 s | -22.8 LUFS (through the phone filter -25.7) | -4.6 dB |
| slab_quake_2 | 0.75 s | -22.8 LUFS (through the phone filter -25.9) | -9.7 dB |
| for comparison: boss_roar_1 / _2 | 1.81 / 2.20 s | -15.0 / -14.9 LUFS | -3.9 / -3.2 dB |
| for comparison: slam_1 (the slab landing) | 0.78 s | -19.4 LUFS | -0.4 dB |

The splash was aimed at 1 LU under a boss's roar and is held 5 LU under it: no limiter is used, and its loudest moment (the word
landing) reaches -1 dBFS at -20 LUFS, so the whole was brought down to keep that peak under -1 dBFS. The rumble sits 3.4 LU under the
slam that ends it (through the phone filter about 5).

## Not sure of / worth his ear

- The rumble now carries its grit (500 Hz to 2 kHz) for a phone's speaker (above); on a phone it reads as a gritty rumble, its
  deep part felt more than heard.
- A press after 0.8 s skips the splash; its sound plays on to its end (3.2 s) under the card.
- The splash is 5 LU under a boss's roar (above): if he wants it bigger, it needs a limiter on its landing, or the landing made
  lighter against the rest.
