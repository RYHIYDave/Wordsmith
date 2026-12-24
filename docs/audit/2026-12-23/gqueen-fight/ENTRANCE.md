# The Queen of Glass's entrance beside her new fight: what no longer fits

Nothing of it is changed. Read from `godot/scripts/boss_cines/gqueen.gd`; her entrance and her new fight were not played one after the other.

1. **The train.** In the entrance it is painted into her pictures, short, and falls straight down. In the fight it is a thing of its own, lies on the floor behind her, and is about four times as long. At the hand-over it would jump from one to the other. She must come out of the glass drawing the long train after her, as she does in the ring of mirrors.
2. **She speaks.** The entrance is built round one spoken line ("Looking-glass, Looking-glass, ..."), and its beats are timed to that voice. The tale is no longer spoken on this floor. The fight keeps one empty place for a line as she comes (`LINE_AS_SHE_COMES` in `act3/gqueen_fight.gd`); without a line the first six seconds need other timing.
3. **The hall's glasses.** The entrance cracks today's pier glasses and lays its own cracks over them, which then heal. In the new fight the hall has new glasses in other places on the screen and none on the near side, and a broken glass stays broken. The cracks would lie beside the glasses, and "healing" says the opposite of the fight.
4. **The great glass.** She bursts it in the entrance; in the fight it must stand whole until her end, when it breaks with her. Either she comes through it without breaking it, or her end needs another glass.
5. **Her pictures.** The entrance has its own sheet of her with the skirt closed over the train. Its last picture and the first of the fight (`idle`) do not match at the hem.
6. **The camera.** The fight looks further up the hall, to keep the near walls out; the entrance ends on its own view. The change at the end needs half a second of easing.
7. **Her comb.** In the entrance it is still the red-brown one with five curved teeth. In the fight it is of mirror, like her crown.
