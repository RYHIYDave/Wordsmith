# The Ranger's six animals: 24 sounds

Made by script, no credits, nobody else's recording. They are soft on purpose: up to three animals bite, each every 2 to 3 seconds, beside a hero who shoots.
Play them as they are (0 dB); they belong to the switch `COMPANIONS_ANEW`: with it off the game sounds as today.

| name | when | how long |
|---|---|---|
| `pet_<kind>_call_1` (hawk, snake, wolf, bat, fox, tortoise) | once, when he takes this animal (talents page, collar), in place of `trapSet` | 0.3 to 1.1 s |
| `pet_<kind>_bite_1` to `_3` | in place of `hit` in companions.gd `_bite`. The snap itself lies about 0.1 s after the sound begins, so begin it 0.1 s BEFORE the bite's moment (at 0.3 s of the 0.8), not at it | 0.2 to 0.35 s |

- The hawk: wings and two scratches; only take 2 has a small cry.
- The snake: breath in, two fangs, something wet after them.
- The wolf: a growl out of the chest, then the jaws. - The bat: two beats, a tiny snap. - The fox: a yap, a snap, its feet. - The tortoise: shell on bone, slow.
- At most two bites at once from all of them, the second at -4 dB; never the same take twice running.
- Walking, standing, flying: no sound.
