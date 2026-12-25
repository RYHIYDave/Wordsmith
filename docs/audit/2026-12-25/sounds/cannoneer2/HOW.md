# The Cannoneer: four sounds more

Made by script and from takes the game already owns; no new take. They go to `godot/assets/sound/` under their own names and are played as his others are (`snd("cn_...", ...)` in heroes/cannoneer.gd, heroes/big/cannoneer.gd). Several takes of one name are takes in turn.

| name | when | level against the others |
|---|---|---|
| cn_heels_1, _2 | THE BIG ONE has thrown him back and his boots touch down: two heels, boots that slide back on the stone, the kegs on his back knock. Always, in `comes_down`; with the talent Heavy Landing under `cn_lands`, 6 dB quieter | as it is |
| cn_keg_skid_1, _2 | the full barrel slides over the floor after he has put it down or shoved it; begins with the slide, ends with a knock as it stands (1.0 to 1.1 s; a shorter slide: cut it at the end of the slide and let the knock fall there) | as it is |
| cn_ram_1, _2, _3 | each stroke of the rammer while he loads, standing and walking: the thud lies 0.155 s after its beginning, so start it that much before the rammer is home | as it is; it comes often and stays under his steps |
| cn_plant_1 | THE BIG ONE let go: he stops and stamps his back foot down, the gun comes down into his hands; before `cn_big_go` | as it is |

Loudest 50 ms: heels -12.5 dB, skid -14.5, rammer -17.5, stamp -11.5 (his shot -7.8, the barrel put down -14).
