# The Chained One's entrance: what must change to go with his new fight

Not made. Written down from his new fight (CHAINED_FIGHT, off) as his entrance runs straight into it (`check_chained_fight.gd --entrance=1 --bossintros=1`).
In the fight a great chain runs from his collar to THE POST in the middle of the pit, and he has no ball. His entrance knows neither.

| what | now | must be | where |
|---|---|---|---|
| what he is fast to | two pillars behind him, a ring for each wrist; both come down | THE POST in the middle of the pit, one great chain, at his neck; it HOLDS | `godot/scripts/boss_cines/chained.gd` 324 `hang_up`, 381 `pillars`, 396 `work_at` (his place); `src/art/chained_pillars.ts`; `src/art/chained_scene.ts` 77 `leanAt`, 140 `sceneOf` |
| the turn of the scene | he hauls till the pillars break, and is free | he runs at the hero; the chain ends; it throws him on his back; the post gives half a tile. So the player has seen the rule before the first blow | `chained_scene.ts` 67 to 84; the same fall is in the fight: `src/art/chained_fight_moves.ts` list `yank` |
| the ball at his ankle | dragged after him | gone | `chained_scene.ts` 274 to 290, 307, 321, 347, 383, 392 |
| his line | "Mmmph... FREE..." | he is not free. That word belongs to the moment he tears the post out, where he now calls "MINE!" | `boss_cines/chained.gd` 25 `LINE`, 73, 93; `godot/scripts/doors.gd` 46; in the fight `godot/scripts/chained_fight.gd` 367 |
| where he ends | 8.6 tiles from the post, his chain being 3.3 long; the fight then walks him back into his circle, about 1.5 s | within 3 tiles of the post, on the side of the gate | `boss_cines/chained.gd` 82 `FWD`, 120 `stride`, 365 to 369 `FAR`, `OFF`; in the fight `godot/scripts/chained_fight.gd` 249 |
| his size | the pictures of today's fight; the new fight's are a fifth larger, so he grows as it begins | baked at the new size (`BIG` in `src/art/chained_fight_moves.ts`) | `tools/bake_chained_entrance.ts` |
| the pit | its four columns stand from the first; one is before him as the hero sees him | he between two of them | the columns: `godot/scripts/chained_fight.gd` 136 `lay` |
| the fires and the worn floor | there from the first | right as it is: the pale circle seen before he moves tells how far he comes | `godot/scripts/chained_fight_fx.gd` `_draw_floor` |
| his great chain | hidden while the scene has him, there from one picture to the next | seen from the first, lying from the post to him, drawn tight as he runs | `chained_fight_fx.gd` 223 `_hidden` |
| what is left lying | the two pillars' drums, flat on the floor | nothing: no pillars | `boss_cines/chained.gd` 109, 255 |

The columns of the pit are painted as his two pillars are now (dark drums, bands of iron), so that whichever stays, they are of one hall.
