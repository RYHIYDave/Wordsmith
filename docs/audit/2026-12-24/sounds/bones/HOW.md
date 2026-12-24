# The bone monster's own sounds

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `amg_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| the hero's steps | step_stone | 65 | (the same) -2.0 dB |
| the gate falls | gate_fall | 1 | (the same, low-pass 3000 Hz) -3.0 dB |
| his entrance: the skull rolls and rocks | bones_hurt | 13 | amg_skull_1 +0.0 dB (1 times); OUT (12 times) |
| his entrance: the skull knocks on the hero's boot | atkBones | 1 | OUT |
| his entrance: the skull is snatched back | bones_aggro | 1 | amg_pour_1 +0.0 dB |
| his entrance: the bones pour (long rattle) | f4_bones | 2 | OUT |
| his entrance: the bones pour (knocks) | bones_aggro | 5 | OUT |
| his entrance: the bones pour (knocks) | atkBones | 4 | OUT |
| his entrance: the heap grinds up | f4_wall | 1 | OUT |
| his entrance: a hand set down | slam | 10 | amg_hand_1 -2.5 dB (1 times); OUT (5 times); amg_hand_2 -2.5 dB (1 times); amg_hand_3 -2.5 dB (1 times); amg_hand_1 +0.0 dB (1 times); amg_hand_2 +0.0 dB (1 times) |
| his entrance: he straightens, bones crack | break_bone | 2 | amg_rise_1 at -0.05 s +0.0 dB (1 times); OUT (1 times) |
| his entrance: he straightens, stone gives | ledge_crumble | 1 | OUT |
| his entrance: his roar | amalgam_roar | 3 | OUT (2 times); (the same) -1.0 dB (1 times) |
| he speaks | amalgam_m0_1 | 1 | (the same) +0.0 dB |
| his entrance: he throws himself down | slam | 1 | amg_fall_1 +0.0 dB |
| his entrance: he throws himself down | explode | 1 | OUT |
| his entrance: he throws himself down | boss_roar | 1 | OUT |
| his entrance: the bones rain back down | bones_aggro | 1 | amg_rain_1 +0.0 dB |
| his entrance: the bones rain back down | atkBones | 3 | OUT |
| his entrance: the bones rain back down | bones_death | 2 | OUT |
| his roar | amalgam_roar | 1 | OUT |
| the hero's whirlwind | whirl | 37 | (the same, low-pass 3500 Hz) -4.0 dB |
| the hero's whirlwind: its Power burst | power | 37 | (the same, low-pass 3500 Hz) -7.0 dB (23 times); OUT (14 times) |
| the hero's blow lands | hit | 59 | (the same) -1.0 dB |
| he is struck: his voice | amalgam_hurt | 5 | (the same) -2.0 dB (3 times); OUT (2 times) |
| the hero's great blow | crit | 6 | (the same, low-pass 5000 Hz) -3.0 dB |
| his walk: a hand set down | slam | 6 | amg_hand_3 +0.0 dB (2 times); amg_hand_1 +0.0 dB (2 times); amg_hand_2 +0.0 dB (2 times) |
| the hero's swing | swing | 21 | (the same) -3.0 dB |
| his fan of arms: the blow | slam | 1 | amg_fall_1 -4.2 dB |
| he speaks | amalgam_3_2 | 2 | (the same) +0.0 dB |
| a beast kicks inside him | slam | 4 | (the same, low-pass 800 Hz) -4.0 dB |
| a mite's or a beast's bite | atkBones | 15 | (the same, low-pass 2400 Hz) -5.0 dB |
| a beast breaks out of him: his ribs burst open | explode | 4 | amg_ribs_1 +0.0 dB |
| the place's own air | amb_f4 | 2 | (the same) +0.0 dB |
| his floor arms: the blow | slam | 3 | amg_fall_1 -4.2 dB |
| the hero steps out | dodge | 7 | (the same) -2.0 dB |
| the hero steps out | lunge | 7 | (the same) -2.0 dB |
| his bone rain: a skull bursts | slam | 3 | amg_arms_1 +0.0 dB |
| the hero's blow lands | slam | 7 | (the same, low-pass 1600 Hz) -5.0 dB |
| his bone rain: a skull bursts | atkBones | 2 | amg_shut_1 +0.0 dB |
| bones_death (monster.gd:_die) | bones_death | 6 | (the same, low-pass 2800 Hz) -4.0 dB |
| the hero finds something (what lay there is held back in the film) | gold | 2 | (the same) +0.0 dB |
| he speaks | amalgam_3_1 | 1 | (the same) +0.0 dB |
| his devour: he rakes the floor in | swing | 3 | amg_rake_1 at +0.55 s +0.0 dB |
| his devour: the blow | slam | 3 | amg_bite_1 +0.0 dB |
| a mite or a beast is struck | bones_hurt | 1 | (the same, low-pass 2800 Hz) -4.0 dB |
| he speaks | amalgam_1_1 | 1 | (the same) +0.0 dB |
| his bone rain: his roar as he flings them | boss_roar | 2 | amg_roar_game -1.9 dB |
| his bone rain: the blow | slam | 2 | amg_fall_1 -1.9 dB |
| his bone rain: a skull bursts | hit | 12 | amg_burst_1 +0.0 dB (4 times); amg_burst_2 +0.0 dB (4 times); amg_burst_3 +0.0 dB (4 times) |
| he speaks | amalgam_2_1 | 2 | (the same) +0.0 dB |
| he speaks | amalgam_0_2 | 1 | (the same) +0.0 dB |
| his floor arms: an arm wrenched out of the floor | slam | 1 | OUT |
| the hero finds something (what lay there is held back in the film) | rare | 1 | (the same, low-pass 3000 Hz) -4.0 dB |
| his death: his voice | amalgam_death | 1 | (the same) +0.0 dB + amg_fall_1 at +1.62 s +0.0 dB + amg_rain_1 at +1.95 s +2.3 dB |
| the gate falls | gate_rise | 1 | (the same, low-pass 2500 Hz) -5.0 dB |
| the hero gets on: the cave opens | thunder | 1 | (the same, low-pass 3000 Hz) -4.0 dB |

## Notes

- `amg_roar_game` in the table is no new file: it is the game's own `amalgam_roar_2.mp3`, his own voice, at -1.9 dB, in place of `boss_roar` when he flings the skulls. The stock `boss_roar` is to be heard nowhere in his scene or fight.
- `amg_skull_1` (2.0 s) is one roll, softly from afar to the hero's boot: begin it as the skull begins to roll; its knock lies at 1.44 s, two small rocks at 1.63 and 1.80. Everything else of the skull is struck out.
- `amg_pour_1` (3.3 s) begins as the skull is snatched back and ends in one drag inward at 2.55 s: the bones, the hands and the heap that grinds up are in it.
- `amg_arms_1` (1.5 s): the four arms are at 0, 0.21, 0.40, 0.62 s; `amg_shut_1` as the ring shuts.
- `amg_rake_1` begins 0.55 s after the old `swing` did (the hands are on the floor only then) and ends as they reach his mouth; `amg_bite_1` is his jaws.
- AT HIS END the bones had no sound at all: `amg_fall_1` 1.62 s after his death begins (as the body comes down), `amg_rain_1` 1.95 s after it, 2 dB up, for the last bones.
- His hurt cry at most once in eleven seconds. The hero's `power` at most every 0.45 s and 7 dB softer in his fight, `whirl` 4 dB softer, as in the others' tables.
