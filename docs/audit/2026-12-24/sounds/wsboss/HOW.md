# THE WARPED WORDSMITH: HIS OWN SOUNDS

`as_heard.m4a` is the whole track of his film, music and all, as it is meant to sound. `new_track.json` goes through your sounds.json line by line and says what each old sound became ("now" empty = struck out). The pieces are the `wsn_*.mp3` here (48 kHz, mono, 128 kbit/s): they CARRY THEIR LEVEL: play them at 0 dB on the same scale as the `db` in your list, then add the dB of the table; "at -0.25 s" = that much before the old one's time. Pieces ending in _1, _2 (or 1, 2) take turns.

What is not in the table stays as it is. In the film the whole mix lies at -17 dB: in the game do not turn the mix up or down, only check that nothing of his stands above the music by more than it does here. Godot must import a new mp3 before it is found.

| who | was | times | now |
|---|---|---|---|
| his entrance: anvil | anvil | 4 | (the same) +0.0 dB |
| his entrance: rune_drive | rune_drive | 1 | (the same) +0.0 dB |
| his entrance: swing | swing | 1 | (the same) -2.0 dB |
| his entrance: rune_write | rune_write | 1 | (the same) +0.0 dB |
| his entrance: atkSteel | atkSteel | 1 | (the same) +0.0 dB |
| his entrance: slam | slam | 2 | (the same) +0.0 dB |
| his entrance: seal_burn | seal_burn | 1 | (the same) +0.0 dB |
| his entrance: smoke_puff | smoke_puff | 2 | (the same) +0.0 dB |
| his entrance: boss_roar | boss_roar | 1 | wsn_boar_rush_1 -0.9 dB |
| his entrance: explode | explode | 1 | (the same) +0.0 dB |
| his entrance: ledge_crumble | ledge_crumble | 1 | (the same) +0.0 dB |
| his entrance: word | word | 1 | (the same) +0.0 dB |
| the hero, or the game: boss_roar | boss_roar | 1 | OUT |
| the hall: the lid is drawn over the shaft | slam | 1 | (the same) +0.0 dB |
| the boar sets off | wsn_boar_rush | 6 | wsn_boar_rush_1 +0.0 dB |
| the hero: his steps | step_stone | 113 | (the same) -4.0 dB |
| the boar's gallop | wsn_boar_gallop | 5 | wsn_boar_gallop_1 +0.0 dB |
| the hero: his sword | swing | 47 | (the same) -2.0 dB |
| the hero: his sword | hit | 49 | (the same) -2.0 dB |
| the hero: his sword | crit | 6 | (the same, low-pass 5000 Hz) -3.0 dB |
| he speaks | power_2 | 1 | (the same) +0.0 dB |
| he calls POWER | wsn_call_power | 1 | wsn_call_power_1 +0.0 dB |
| the hero, or the game: dodge | dodge | 9 | (the same) -2.0 dB |
| the hero, or the game: lunge | lunge | 9 | (the same) -2.0 dB |
| the hero, or the game: slam | slam | 9 | (the same) +0.0 dB |
| his hammer falls | wsn_hammer | 2 | (the same) +0.0 dB |
| his hammer's third blow | wsn_hammer_great | 1 | (the same) +0.0 dB |
| the hero, or the game: hurt | hurt | 12 | (the same) -2.0 dB |
| the hero, or the game: warrior_line | warrior_line | 1 | (the same) +0.0 dB |
| his own word has him: the boar cries | wsn_turned | 4 | wsn_turned_1 +0.0 dB (3 times); OUT (1 times) |
| the boar's tusks: the blow | wsn_boar_gore | 1 | (the same) +0.0 dB |
| the hero, or the game: warrior_grunt | warrior_grunt | 2 | (the same) -2.0 dB |
| he speaks | frost_2 | 1 | (the same) +0.0 dB |
| he calls FROST | wsn_call_frost | 1 | wsn_call_frost_1 +0.0 dB |
| the ice breaks out of the ground | wsn_ice | 1 | wsn_ice_1 +0.0 dB |
| the boar's stomp | wsn_boar_stomp | 1 | (the same) +0.0 dB |
| he speaks | flame_2 | 1 | (the same) +0.0 dB |
| he calls FLAME | wsn_call_flame | 1 | wsn_call_flame_1 +0.0 dB |
| the fire goes up into the sky | wsn_fire_up | 1 | (the same, low-pass 3500 Hz) +0.0 dB |
| burning stones land | wsn_stone_lands | 3 | (the same) +0.0 dB |
| he speaks | lightning_2 | 1 | (the same) +0.0 dB |
| he calls LIGHTNING | wsn_call_lightning | 1 | wsn_call_lightning_1 +0.0 dB |
| the storm's ball is let go | wsn_ball | 1 | (the same, low-pass 3500 Hz) +0.0 dB |
| the ball strikes | wsn_ball_strikes | 6 | (the same, low-pass 3500 Hz) +0.0 dB |
| the hero, or the game: potion | potion | 2 | (the same) -2.0 dB |
| the ball bursts | wsn_ball_bursts | 1 | (the same, low-pass 3500 Hz) +0.0 dB |
| he speaks | poison_1 | 1 | (the same) +0.0 dB |
| he calls POISON | wsn_call_poison | 1 | wsn_call_poison_1 +0.0 dB |
| the thorns are thrown | wsn_pods | 1 | (the same, low-pass 3500 Hz) +0.0 dB |
| a thorn shuts | wsn_thorns_shut | 1 | (the same, low-pass 3500 Hz) +0.0 dB |
| the boar falls | wsn_boar_falls | 1 | (the same) +0.0 dB |
| he speaks | fall_1 | 1 | (the same) +0.0 dB |
| he comes down on his feet, his staff into the ground | wsn_lands | 1 | (the same) +0.0 dB |
| he speaks | rise_2 | 1 | wsn_shade at +0.50 s +0.0 dB + (the same) +0.0 dB |
| he speaks | blight_2 | 1 | (the same) +0.0 dB |
| two words are called, his and his shade's | wsn_call_meld | 4 | wsn_call_meld at +0.64 s +0.0 dB (2 times); wsn_call_meld at +0.42 s +0.0 dB (1 times); wsn_call_meld at +0.13 s +0.0 dB (1 times) |
| the two words meet | wsn_meet | 3 | wsn_meet at -0.21 s +0.0 dB |
| the meld is struck into the ground | wsn_meld_down | 3 | (the same) +0.0 dB |
| Blight: its own sound | wsn_blight | 1 | (the same) +0.0 dB |
| he speaks | hailstorm_2 | 1 | (the same) +0.0 dB |
| the meld goes off in his own hands | wsn_break | 1 | wsn_break_1 +0.0 dB |
| he speaks | avalanche_2 | 1 | (the same) +0.0 dB |
| Avalanche: its own sound | wsn_avalanche | 1 | wsn_avalanche_1 +0.0 dB |
| he speaks | frostbite_2 | 1 | (the same) +0.0 dB |
| Frostbite: its own sound | wsn_frostbite | 1 | (the same) +0.0 dB |
| he speaks | death_2 | 1 | (the same) +0.0 dB |
| his end: he falls in on himself | wsn_falls_in | 1 | wsn_falls_in at -1.60 s +0.0 dB |
| his end: the last of him | wsn_gone | 1 | OUT |

## NOTES
- Your names are kept: every piece is `wsn_<name>_1.mp3` and takes the borrowed one's place by itself, at 0 dB. `wsn_boar_slides_1.mp3` did not come up in the film: it is new, and at the same level.
- `wsn_call_meld` is 1.4 s long and still growing when it stops: it must END where the two words begin to meet. Begin it 1.4 s before that, not with his word.
- `wsn_meet` is 0.45 s long and draws everything in: begin it so that it ends where the staff strikes (0.45 s before `wsn_meld_down`).
- `wsn_shade` is new and has no place in the code yet: once a fight, 0.5 s after he says "You will pay for this!", as his shade gathers for the first time. Not at every meld.
- `wsn_falls_in` holds the drawing down (1.62 s) AND the last blow (at 1.68 s). Begin it so that this blow falls on the picture in which the last of him is gone; `wsn_gone` is then struck out. It begins softly: his last words are heard over it.
- AT HIS END THE BOAR CRIES (`death:boss_roar` is led to `wsn_turned`), and the boar has been dead for half a fight: out.
- In his entrance the stock `boss_roar` becomes `wsn_boar_rush` (-0.9 dB); the second `boss_roar`, as the fight begins, goes.
