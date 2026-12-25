# The Gladiator's four sounds for his great move with two swords ("Over their heads")

The game asks for them already (`godot/scripts/heroes/gladiator.gd`: `snd("gl_leap", …)`, `gl_hop`, `gl_shoulder`, `gl_landed`) and plays a
stand-in until they are there. Put the files beside the other `gl_…` ones, the way `heroes6/HOW.md` says; the levels in the code stay.

| name | takes | seconds | loudest 50 ms, dB | what it is |
|---|---|---|---|---|
| gl_leap | 1 | 0.54 | -11.6 | both feet off the ground, sand, a long pull of air that goes up with him |
| gl_hop | 3 | 0.30 to 0.37 | -16.5 | a sandal that kicks off a shoulder, a short breath of air |
| gl_shoulder | 3 | 0.46 to 0.53 | -11.8 | feet on somebody's shoulders, then both blades down, one hard after the other |
| gl_landed | 1 | 0.79 | -10.4 | one deep tread on the ground, sand that runs, the two blades brought to rest |

- Up to eight shoulders come one after the other: of the three takes never the same twice running.
- Three takes where the others have one or two: if the list of takes is counted anywhere, it must say 3 for these two.
- Measured, not listened to: centre 410 to 510 Hz, nothing above 3,000 Hz, so that a phone's speaker plays them and eight in a row do not clatter.
