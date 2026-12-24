# The last old things, painted anew

One switch, `THINGS_ANEW` (`--thingsanew=1`; godot/scripts/things_anew.gd, its head tells all of it), off. `--placesanew` turns it on, `--thingsanew=0` keeps it off.

no in STILL_OLD | thing | old | new
---|---|---|---
4 | the fallen wordsmith | assets/loot/icons.png | src/art/last_things.ts: two of him, even and odd floors; assets/things/small.png
5 | gold in three sizes, the red orb | the same | the same; the orb is a drop of blood that bobs, four pictures
1 | the strongholds' hall | assets/looks/<laying>_hold<n> | src/art/cult_hold.ts `layHall`; assets/things/hall; godot/scripts/cult_hall.gd: one bake, 20 lists of colours (tones.png)
2, 3 | the cult's gate, altar, braziers, banners | assets/altar_room: a front for each floor | cult_hold.ts `gate`, `altar`, `banner`; assets/things/gate.png, the same lists. The old flagstones are not laid: the court is the floor's own paving
11, 13, 14 | spikes, holes and darts' plates of 2, 6, 10, 19 | cut out of the old looks | last_things.ts `spike`, `holes`, `plate`, in each floor's paving
9 | the dead in irons; the turnkey's irons in flight, lying, on the ankles | assets/monsters/irons8; assets/cellrow/irons_* | src/art/irons_anew.ts; assets/things/irons_anew8, irons_*: list for list, picture for picture, the same moments
17 | the mist at floor 10's far gate | 132 see-through circles | eighteen flat banks in three tones, thinning out at both ends (act1/f10_gate.gd `_slabs`)
18 | the muffled bell's rings | smooth cyan hoops | the beat runs outward through the paving's joints, cyan, and the dust jumps (act2/bells.gd)
19 | the songbird's key and spring, the green light | icons.png, soft shaft | last_things.ts `birdPiece`; quest_look.gd: the light of EVERY quest's piece, not only these
JOINED | floor 7's pots, crates, chests | the slate's own tones, no shade | the same pictures, darks down, lights up, a dark side, a shade under each (ledge_anew.gd)

The turnkey is not here: he has a new body and fight of his own (art/turnkey-anew). In this build alone he is still today's.

Still old: the name plate over the muffled bell; the gear on the ground and its plates (6, another job); what the brief leaves to others (7, 8, 10, 15, 16, 20).

## Bake and look

    npx tsx tools/godot_last_things.ts                    small things, gate, lists of colours (ten seconds)
    npx tsx tools/godot_solid.ts hold deep hall           the hall (the folder godot/assets/things/hall must be there)
    npx tsx tools/godot_bake_irons_anew.ts                the dead in irons, the irons off the hook
    --only=lastthings --floors=2,6,19 --placesanew=all [--thingsanew=0] [--part=little|hall]
    tools/things_sheet.py <today's shots> <the new> <out>
