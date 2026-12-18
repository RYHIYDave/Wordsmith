PASSES EVERY RULE at f317adeb8 (the maker's branch design/heroes6-necromancer-scythe), in what these films show. Earlier, at b69576970: FAILS, 2 faults (a third withdrawn, below).

# The Necromancer: the second check (review/heroes6-a)

What was checked:
- Branch design/heroes6-idles-a at b69576970. There are no gifs of her on the branch, so her frames were made from the branch's
  own script, docs/mockups/heroes6_idles/necromancer_idle.ts, run from a copy of the branch (nothing of the branch changed).
- It gives 90 standing frames and 32 walking (gliding) frames, each facing you and facing away, at the art's own pixels.
- Every one of the 244 frames was looked at on sheets (all 90 standing, all 32 walking, each way), then close-ups at four times the
  art's pixels of anything doubtful.
- Measured by script over every frame: pink and gold pixels; which pixels are whole, see-through or empty.

The owner's words on her: “Her scythe doesn’t look right as she turns”. Found: faults 1 and 2.

## The rules

| Rule | Result | How checked |
| --- | --- | --- |
| Pixels 1, crisp pixels | PASS (measured, every frame) | Every pixel is whole or empty, but the one-pixel edge of light, which is see-through by design (as in the earlier hero review). |
| Pixels 4, light from the upper left, three tones | PASS (looked) | Robe, collar and crown lit from the upper left on every sheet frame. |
| Pixels 5, no black outline, indigo seam, cyan edge | PASS (looked and measured) | One-pixel cyan edge round the whole figure on every frame; no black outline. |
| Pixels 7, soft shadow | not in this film | The frames as the script makes them carry no floor and no shadow. |
| Colour 3 / pillar 4, only cyan glows | PASS (measured, every frame) | No pink or gold pixel in any of the 244 frames. Her flame, eyes and blade edge are cyan. |
| Heroes 1, a body of her own | PASS (looked) | Tall, robed, a crown of bone; nothing like the other heroes. |
| Heroes 2, bold shapes | PASS (looked) | |
| Heroes 5, cloth moves | PASS (looked) | The hem trails wisps in the glide; the robe stirs in the idle. Not measured. |
| Heroes 6, clean bodies | **FAIL** | Fault 2. |
| Heroes 7, truly turned | **FAIL** | Fault 1. |
| Movement 1, 3, 9 | not in this film | No attack. |
| Movement 4, loose things follow | PASS (looked) | The hem's wisps trail behind the glide. |
| Movement 5, slick | PASS (looked at the sheets) | No jump seen between frames or at the loop. Not played at speed frame against frame by script. |
| Movement 6, alive when still | PASS (looked) | The flame flickers, the robe breathes, the scythe sways (from behind). |
| Movement 8, feet grip the floor | not in this film | She glides; no feet show under the robe. |
| Movement 10, real fists and wrists | PASS (looked; fault 3 withdrawn) | The hands read as hands round the shaft. |
| Animations 1, 3, 5, 8 | not in this film | Standing and gliding only; no effects but the flame, which is pixel art. |
| Approval 6, at the phone's size | NOT JUDGED | No film at the game's size; only the art's own pixels were looked at. |
| Approval 9, real shapes | PASS (looked) | |
| Approval 10, beside the Brawler | not in this film | |
| Approval 11, a real action, named key poses | not in this film | |

## The faults

1. **The scythe is not the same scythe turned round (Heroes 7; the owner's fault).**
   - Facing you, the blade lies almost level, its tip a little down, and hardly moves in all 90 standing frames.
   - Facing away, at the same frames, the blade swings: level at the start (0 to 30), steeply down (about 45 to 60), then slanting
     (60 to 89).
   - So at any one moment the blade's angle is not the same from the two sides. The glide has the same mismatch.
   - Close-up: necromancer/n1_n2_scythe_not_turned_and_through_robe_idle0-30-50-75.png (standing frames 0, 30, 50, 75; facing you
     on top, facing away below; the art ×4).
2. **From behind, the shaft is drawn over the middle of her back (Heroes 6).**
   - Facing you, the shaft stands beside her, outside the robe, its foot on the floor below the hem.
   - Facing away, in every standing frame, the shaft runs down inside the robe's outline, over her back, and stops at the hem
     without reaching the floor. She holds it in front of her, so from behind her body should hide it, or it should stand clear
     beside her as it does from the front.
   - Same close-up as fault 1 (bottom row).
3. **WITHDRAWN on a closer look (see the f317adeb8 section).** First written as: in the glide the shaft slides up and down in her hand (Movement 10).
   - Facing you, the shaft's foot ends inside the robe at the hem in some frames and reaches well below the hem to its spike in
     others (below the hem in frames 5 to 12; inside it in the rest). Facing away, the same: below the hem in 7 to 11 and 24 to 27.
   - The hand stays where it is, so the shaft is moving through her grip.
   - Close-up: necromancer/n3_walk_shaft_slides_f02-f08.png (glide frames 2 and 8, facing you and facing away; the art ×4).

## f317adeb8 (the maker's branch design/heroes6-necromancer-scythe): the recheck

What was checked: her frames made again from the branch's own necromancer_idle.ts at f317adeb8, all 90 standing and all 32 gliding,
facing you and facing away, every one looked at on sheets, close-ups at four times the art; 16 frames of the turn film
(necromancer_turn_after.gif, one every 15 of its 240) looked at, and one frame of it at the game's size on floor 1. Measured over all
244 frames again: no pink or gold pixel; every pixel whole or empty but the see-through edge of light.

**Now passes:**
- **Heroes 7 (fault 1, the owner's fault).** One hold on every side. Through the whole turn the scythe stays in her right fist,
  planted at her right side, and the blade turns with her a step at a time; nothing jumps between sides. Facing away, the scythe
  stands at her right with the blade above it, as a scythe held the same way and seen from behind should.
  Close-ups: necromancer/f317_turn_16_sides.png (the turn, every 22.5 degrees) and necromancer/f317_idle0-50_walk2-8_front_back.png.
- **Heroes 6 (fault 2).** From behind, the shaft now stands clear beside her, outside the robe, its foot on the floor, in every
  standing frame. Nothing seen passing through her in the glide (the maker's own 3D measure: nearest is her collar, just clear).
- **Fault 3 withdrawn (it was not a fault at b69576970 either).** Measured on the close-ups, facing you, glide frames 2 and 8:
  the hand sits at the same place along the shaft (about two fifths of the way down from the top in both). The shaft looks longer
  or shorter because it leans toward or away from the eye as it is carried, not because it slides through her grip.

**Still open, and not in this film:** the game still mirrors her two pictures for the left-facing sides, which would put the scythe in
her left hand. The maker says so in necromancer_scythe.md ("Not done"): it is wiring for the main chat, not a drawing.

**Newly broken:** nothing seen.

**Not judged, as before:** Pixels 7 (no shadow in the frames the script makes); Approval 10 (no film beside the Brawler).
Approval 6 now has a film at the game's size: one frame looked at, the scythe and flame read; sampled, not every frame.
