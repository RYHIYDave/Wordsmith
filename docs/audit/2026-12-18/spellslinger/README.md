# The Spellslinger's kit, a stand-in (18 Dec 2026)

Branch `build/spellslinger-kit`. He is OFF: nothing of him is in the game until his switch is on (`--spellslinger=1`).
These pictures are of a STAND-IN: his body is the Ranger's pictures, and the cyan bullets, pips and rings are a
look drawn in code to be judged, not his own art. Floor 11, phone screen (1266x585), three of the floor's monsters
held in front of him. Made by `--only=spellslingerpics` (check_spellslinger_pics.gd).

| Picture | What it shows |
| --- | --- |
| `ss_1_shots.jpg` | A tap: a spell-bullet in flight (the wands take turns). |
| `ss_2_reload.jpg` | After the sixth shot, the reload: six cyan pips spin in round his feet, lighting one by one. |
| `ss_3_nova.jpg` | The wands snap full: the nova, a cyan ring 2.2 tiles round him. |
| `ss_4_fan.jpg` | HOLD, Fan the Hammer: six bullets in a fan before him. |
| `ss_5_draw.jpg` | SWIPE, the quick-draw roll: as he comes up, a bullet to the nearest enemy. |

The gold marks under the enemies are the game's own aim ring, not his.

## Every number, and where it came from

| What | Number | Taken from |
| --- | --- | --- |
| First attributes | Str 6, Dex 11, Int 11; Dexterity his own, Intelligence beside it | the Tinkerer (the other Dex/Int hero) |
| First weapon | a bow | the Ranger (the stand-in body holds a bow) |
| Spell-Shot (tap) | dmg 100%, no wait, no mana, reach 11, radius 0.25, speed 16, wind-up 0.333 s, follow 0.32 s | the Ranger's Shot |
| Shots before the reload | 6 | his pick ("six shots") |
| Reload | 1.5 s, no shot meanwhile | the Snipe's draw to full (`clips.json` swap.snipe.full) |
| Nova at the reload's end | 2.2 tiles round him, 60% of the Spell-Shot | the Mage's Orb (radius 2.2, dmg 0.6) |
| Fan the Hammer (hold) | 6 bullets, 70% each, wait 5 s, 14 mana, wind-up 0.4 s, follow 0.36 s | the Ranger's Volley |
| Fan reach | 6 tiles | the Mage's Wave |
| Fan spread | 0.16 radians between bullets | the Ranger's Twin pair |
| Quick-draw roll (swipe) | 3.4 tiles, wait 3 s, two charges, 0.24 s (0.3 over a gap), nothing reaching him | the Ranger's Trap roll |
| Drawn bullet | 120%, reach 11, speed 16, radius 0.25 | the Trap's dmg; the Shot's reach, speed, radius |
| Wands' sideways offset | 0.18 tiles | none (a look only: where the bullet starts) |
| Twin in the Spell-Shot | two bullets 0.16 radians apart | the Ranger's Twin |
