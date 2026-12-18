FAILS at b8c21fac4: 3 faults

Heroes 1 (her head's size, by the maker's own measure) and Pixels 7 (no shadow that can be made out). At f317adeb8 every rule then judged passed; at b69576970, 2 faults.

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
| Approval 6, at the phone's size | not in this film | No film at the game's size at b69576970; only the art's own pixels were looked at. (At 43b48f1ae: see below.) |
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

## 43b48f1ae (the maker's branch, next commit): the recheck

What changed: no new drawing of her. The films now carry a shadow (said to be soft), and there are new films at the game's size
beside the Brawler (necromancer_idle_game.gif, 180 frames; necromancer_walk_game.gif, 64), and the maker's own table, CHECKS.md.
The script her frames come from changed only in a line for the checks, so the 244 frames looked at for f317adeb8 stand.

**Heroes 1, a body each: FAIL, by the maker's own measure (not measured again here).** The rule: "Heads are about a third bigger
than life". The maker measured her head at 1.53 times life, half again bigger, and left it so, because her face was made so on
10 Dec at the owner's word and in her approved drawing. That is his to settle; by the rule as written it fails. (At b69576970 and
f317adeb8 this rule was marked PASS by eye; the eye did not measure it.)

**Pixels 7, soft shadow: FAIL (a shadow that cannot be made out in close-up is not counted as there).** Under her, in the films at the game's size, brightened and blown up (idle 0 and 90,
glide 0 and 32): only a faint darkening beside her hem shows; no oval under her could be made out against the floor's dark lines.
It may be there and too faint to read on floor 1. Close-up: necromancer/43b4_shadow_brightened_idle0-90_glide0-32.png.

**Approval 10, beside the Brawler at the game's size: PASS (sampled: frame 0 of the idle film looked at, facing you and facing
away).** She reads as a hero of her own beside him: scythe, crown and flame clear at the game's size. Not every frame looked at.
Close-up: necromancer/43b4_beside_brawler_game_size_f0.png.

Still open and not a drawing: the game mirrors her left-facing sides (the maker's note 2).
Newly broken: nothing seen.

## 7ebcb84cc (the maker's branch, next commit): the recheck

What changed: the scythe swings less toward and away from the eye in the glide (GLIDE_SWAY 0.2 to 0.06), in answer to my fault 3
(which I had already withdrawn). The maker's new glide sheets (every picture, both ways) looked at: the shaft now stands nearly
upright and its foot shows below the hem in every glide frame facing you. Nothing newly broken seen.

Still failing, unchanged: Heroes 1 (her head 1.53 times life, by the maker's measure) and Pixels 7 (no shadow that can be made out).

## 68bdf9c9d (the maker's branch, next commit): the recheck

**Pixels 7, soft shadow: now PASS (looked, sampled).** In the game-size films beside the Brawler, brightened and blown up (idle 0
and 90, glide 0 and 32), a soft dark oval now shows under and beside her hem, dark in its middle and fading at its edge, as dark
as the Brawler's. It is drawn by one step of the film script under every frame; four frames were looked at, not every one.
Close-up: necromancer/68bd_shadow_brightened_idle0-90_glide0-32.png.

**Heroes 1, her head 1.53 times life: STILL FAILS.** Not mended; the maker now writes it as a FAIL too, for the owner to settle.

Nothing else changed in her drawing (the commit touches the films' shadow only). Newly broken: nothing seen.

## 68bdf9c9d: each of her eight sides judged alone

necromancer_turn_after.png (her eight sides, standing and gliding), each side cut out alone and blown up to about twelve times the
art's pixels. Asked of each: is her scythe there to see, is her face there to see, does the scythe or an arm lie across her face
or body?

| Side | Standing | Gliding |
| --- | --- | --- |
| front (down-right) | PASS | PASS |
| toward you | PASS | PASS |
| frontL (down-left) | **FAIL**: the blade is a short hook at the top of the haft, end-on; the scythe reads as a crook, not a scythe | **FAIL**: the same |
| sideL (side-on left) | **FAIL**: no scythe to see but a hook over her crown; no face, the hood a dark oval | **FAIL**: the scythe only a hook above her crown and a stick behind her |
| backL (up-left, behind) | PASS | PASS |
| away | PASS | PASS |
| back (up-right, behind) | PASS (the blade narrow but reads as a blade) | PASS |
| side (side-on right) | **FAIL**: the blade lies across her own face and chest as a thin dotted line, cheek to waist | **FAIL**: the same |

So, with Heroes 1 above, four faults:
2. **Side-on right, standing and gliding: the scythe lies across her face and body** (Heroes 6, Heroes 2).
3. **Side-on left, standing and gliding: no scythe to see but a hook over her crown; standing, no face** (Heroes 2).
4. **Down-left, standing and gliding: the blade a short end-on hook; the scythe reads as a crook** (Heroes 2). Doubtful, so counted.

Close-ups: necromancer/68bd_eight_sides_standing_x12.png and necromancer/68bd_eight_sides_gliding_x12.png.

## Hands, by the dispatcher's list (18 Dec, 10:54 Eastern; Movement 10)

Judged at eight times the game's pixels, on frames made by the maker's own script without captions (the raw frames are at the
game's grain: the Brawler drawn by the same script measures about 7 by 8 for his fist, as the list says). A number listed as
failing is the list's number: 1 size, 2 shape, 3 marks (knuckle row and crease, thumb, tone apart), 4 the handle through the fist,
5 a wrist, 6 an open hand, 7 measured hold.

Frames looked at: standing 0 and 50, gliding 2 and 8, facing you and from behind (the drawing of her hands is the same at
68bdf9c9d as at f317adeb8, from which these frames were made).

- **Right fist on the haft: FAILS 3.** About 5 across and 5 to 6 tall, blocky, pale against the dark haft (1, 2 pass), the haft
  seen above and below it (4 passes), a teal sleeve edge for a wrist (5 passes; plainest from behind). But no lit knuckle row with
  a darker crease under it, and no thumb mark: the fist is one pale block, darker only at its lower edge.
- **Left hand, open under the soul flame: FAILS 3 and 6.** A pale block of about 5 by 3 at the end of the sleeve, washed by the
  flame's cyan: no thumb apart from the fingers, no fingers' ends.
- 7: by the maker's own measures (haft never slides, 0.0; wrists within 13 to 23 degrees; bones 0.00%). Not measured again here.

5. **Her hands (Movement 10): fails 3 on the fist, 3 and 6 on the open hand.**
Close-ups: necromancer/hands_x8_idle0-50_front_back.png, necromancer/hands_x8_glide2-8_front_back.png.

## 1d5a60bb6 (the maker's branch, next commit): taller scythe, her face on every side, her head to the rule

What changed: the scythe stands taller than she is with its blade laid near flat and turned back; her fist held out; her face lit
on every side and turned less; her head 1.03 (1.34 times life, the maker's measure). Checked: her eight sides alone
(necromancer_turn_after.png, cut out one by one and blown up to about six times the art), standing and gliding; her frames made
again here from the branch's script (244), every pixel whole or empty but the see-through edge, none touching the canvas's edge,
no pink or gold; her hands at eight times.

| Side | Standing | Gliding |
| --- | --- | --- |
| front | PASS | PASS |
| toward you | PASS | PASS |
| frontL | PASS (the blade now reads, flat above her) | PASS |
| sideL | **FAIL**: her crown hangs over her face; only a sliver of pale shows under it | **FAIL**: the same, the face lost under the crown |
| backL | PASS | PASS |
| away | PASS | PASS |
| back | PASS | PASS |
| side | **FAIL**: the blade lies across the top of her head, over her crown at her brow | **FAIL**: the same |

**Now passes:** Heroes 1 (her head 1.34 times life, "about a third"; the maker's measure, not measured again here); the down-left
side (my fault 4); the shadow (as at 68bdf9c9d).

**Still fails, so 3 faults at 1d5a60bb6:**
2. **Side-on right, standing and gliding: the blade lies across the top of her head** (Heroes 6, Heroes 2). No longer over her
   face, but still across her crown at the brow; doubtful, so counted.
3. **Side-on left, standing and gliding: her face does not show** (Heroes 2): her crown tips over it; a sliver of pale at most.
   Doubtful, so counted. The scythe now shows there (mended).
5. **Her hands** (unchanged by this commit): the fist on the haft still one pale block with no knuckle row, crease or thumb (3);
   the open hand still washed by the flame, no thumb apart and no fingers' ends (3, 6).
Close-ups: necromancer/1d5a_eight_sides_standing_x6.png, necromancer/1d5a_eight_sides_gliding_x6.png,
necromancer/1d5a_hands_x8.png.

### 1d5a60bb6: her face on the down-left front quarter (frontL), at the dispatcher's word

Front and frontL side by side at twelve times (necromancer_turn_after.png at 1d5a60bb6, standing and gliding). Facing front she has
a pale face with two lit eyes. On frontL at 1d5a60bb6: gliding, a pale face and two lit eyes, as in front; standing, a pale cheek
and one lit eye, the far half of her face in shadow under the crown. Judged: PASS, both (the face is there to see, with its eye).
The dark oval with a thin rim and no eyes, as the dispatcher saw it, is not in these pictures at 1d5a60bb6; it may have been an
earlier commit's. Not counted. Close-up: necromancer/1d5a_face_front_vs_frontL_x12.png.

## f7474f810 (the maker's branch, next commit): blade lifted off her crown; hands remade

Checked: her eight sides alone (necromancer_turn_after.png at f7474f810), heads cut out at twelve times; her hands on the maker's
sheet of every hand, every side, at eight times (necromancer_hands_x8.png), against the hands ruling as made clearer (A to D).

**Now passes:**
- Her open hand (ruling 6): slim spread fingers whose ends show apart, the thumb set out, on every side.
- The fist's handle in and out (D): the teal-wrapped grip seen going in above the fist and out below, every side.
- Down-left (frontL), standing and gliding: a pale cheek and a lit eye, as at 1d5a60bb6.

**Fails, 3 faults at f7474f810:**
2. **Side-on right, standing and gliding: the blade still lies on her crown.** It now runs just above it, but the crown's tips
   come up into it, so at twelve times blade and crown read as one shape on top of her head (Heroes 2, Heroes 6). Doubtful, so
   counted. Close-up: necromancer/f747_heads_x12.png (right column).
3. **Side-on left, standing and gliding: her face hardly shows** (her maker also leaves this a FAIL, for the dispatcher's ruling):
   a little pale cheek and one lit pixel under the edge-on crown.
5. **Her hands (Movement 10), two points:**
   - A: the fist is 7 to 9 across and 8 to 10 down (her maker's measure), wider than her own face (about 6 across at twelve
     times): by the ruling's "no wider than the hero's own face", a mitt. Doubtful, so counted.
   - C: from side-on left and up-left behind (sideL, backL) the fist is dark and broken up on her shaded side; the knuckle ridge
     and thumb do not read at eight times (her maker writes this one doubtful too). From the other six sides the fist reads as a
     block, lit above and darker below.

Close-ups: necromancer/f747_heads_x12.png, necromancer/f747_sides_frontL-sideL-side-front_x6.png; the maker's hand sheet,
docs/mockups/heroes6_idles/necromancer_hands_x8.png on her branch.

## 76cd7d8cb (the maker's branch, next commit): blade clear of her head; front faces alike

Checked: her eight sides (necromancer_turn_after.png at 76cd7d8cb), standing and gliding, each looked at alone; the maker's new
measure of the gap between blade and head (necromancer_gap.ts: smallest 3 pixels, front and side-on right) read, not run again.

**Now passes:**
- Side-on right (my fault 2): the blade now stands upright beside her head, clear of her crown and face (3 pixels at the least,
  the maker's measure; looked at, standing and gliding).
- Both front quarters (front, frontL): her face with its mask band, a lit eye and a pale cheek and jaw.

**Fails, 3 faults at 76cd7d8cb:**
3. **Side-on left, standing and gliding: her face does not show** (her maker also leaves it a FAIL: "not done in the time").
5. **Her hands, A:** the fist 7 to 9 across (her maker's measure), wider than her face; and from up-left behind, an 8-pixel block
   on her shaded side with its marks faint (her maker: doubtful). Doubtful, so counted.
6. **New: the scythe held out at arm's length with its foot off the floor.** To clear her head the fist now reaches far out on a
   near-straight arm (toward you and down-left most plainly: the arm level, straight out), and standing, the scythe's foot hangs
   2.7 to 2.9 above the floor in every frame (the maker's own note), so the scythe no longer stands; it is held up. Real shapes
   and weight (Approval 9; Movement 1's weight). Doubtful, so counted.
Close-up: necromancer/76cd_eight_sides_x3.png (standing above, gliding below).

## f95b054d7 (the maker's branch, next commit): the scythe's foot back on the floor

What changed: the haft runs on further below her fist, so standing its foot is on the floor again (0.3 to 0.6, the maker's
measure). Nothing else drawn changes; the fist is as at 76cd7d8cb. Not made again here; read from the commit and its CHECKS.md.

- Fault 6, part mended: the scythe stands on the floor again. Still doubtful, so still counted: her right arm is held out near
  straight (the maker's measure: elbows down to 3 degrees), level at shoulder height toward you and down-left, for the whole idle.
- Faults 3 (side-on left, her face) and 5 (her fist wider than her face; faint marks on her shaded side): unchanged, the maker
  also lists them as FAIL or doubtful.

So 3 faults at f95b054d7.

## b8c21fac4 (the maker's branch, last commit before the stop): a note only

Nothing drawn changes (only CHECKS.md). Her maker writes FAIL for: side-on left her face; no lit eye side-on; the fist on her
shaded side. On my fault 5A (the fist wider than her face) the maker reads the 11:21 ruling's "up to about twice life, as the
Brawler's 7 by 8" as allowing it. The same ruling also says "never read as a mitt: no wider than the hero's own face"; by that
clause her 7 to 9 fist is wider than her face, so I keep it, for the dispatcher to settle. Her right arm held out near straight
(fault 6) stands as at f95b054d7. 3 faults at b8c21fac4.
