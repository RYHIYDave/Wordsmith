# THE WARDEN COMES IN (floor 1), AND THREE SMALL THINGS LEFT OVER

START: 205a5dd13db4b560c402b3b6400b4a315603d613 (the Warden painted anew, his whole fight; the owner's yes to both). Branch art/warden-entrance.
READ FIRST: HELPERS.md, above all 7, 8 (entrances), 19, 20, 21; godot/scripts/act1/warden_anew.gd, warden_gate.gd, warden_prisoner.gd, warden_end.gd; boss_cine.gd (the stage of all entrances) and docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md.
WHO HE IS NOW: a giant who WEARS THE PRISON: his chest is a cell, its barred door shut, a lamp burning in it; a block of masonry on a chain is his hammer; keys at him; horns.

## THE ENTRANCE (his old one, boss_cines/warden.gd with the key in the floor, is for his old body: it is not used)
ONE piece of business: WHAT LOOKS LIKE A LIT CELL IN THE WALL IS HE.
1. The hero comes in along the row of cells. All are dark but one, far down: a lamp burns behind its bars, warm on the floor before it. Something in there breathes: the light moves.
2. The bars are at the wrong height. The cell gets up. Stone comes away from the wall, dust and mortar run down, and where a cell was there is he, bent under the vault, his own door in his chest; behind him the hole he sat in.
3. He puts the great key into HIS OWN door and turns it: ONE CLANG, and every cell of the hall locks with it, one pair after the other toward the hero, the last blow the gate at the hero's back.
4. He looks down at him. His line, as the game has it: "Another one for the cells." The hammer's block comes off the floor. The fight.
About 8 to 10 s from the gate to the fight. Slow and heavy; only the key's turn is quick. He touches nobody. He must not look smaller afterwards than in it: the same body, the same size as in the fight. No stock roar (boss_roar); his own voice once at most, as he gets up (docs/audit/2026-12-24/sounds/warden/ on my branch has his roar, his key, his stone: use those pieces, HOW.md says which is which).
The hall must tell from the first second whose it is (section 21), and the lit cell must stand where the camera sees it as the hero comes in: look where he stands and what lies between him and the camera FIRST, in every laying of floor 1.
NOTHING near his hips; the key's hand is a hand that turns a key (fist, thumb, wrist); a grip that changes gets its in-between picture.
FIRST STILLS: six moments in the game's own picture at the phone's size, docs/audit/2026-12-24/warden-entrance/stills.png, 2400 wide. Report "THE WARDEN COMES IN: STILLS" and end your turn: I look within the hour. THEN the film: from the hero's last steps before the hall to four seconds into the fight, 14 to 18 s, 1266x584, with sound, no captions, no life bar, no thumb's ring, no quest line. Report "THE WARDEN COMES IN: FILM", with sounds.json.
Switch WARDEN_ANEW_INTRO, off, `--wardenanewintro=1`. A retry does not play it again (BOSS_INTROS_ON_RETRY stays false).

## THE THREE SMALL THINGS (after the stills, while you wait)
1. The stairs open only AFTER his end (today they open with eight "slam" while he is hauled off): once he is gone and it is quiet, one sound.
2. The holes his spikes leave crumble shut one after another; none stands open for longer than the time to the next gate.
3. THE TABLE old | new of everything seen in his hall in the fight (section 19): what is still the old painter's, name, picture, who paints it.
His sounds: the pieces of docs/audit/2026-12-24/sounds/warden/ (HOW.md) are not wired yet: wire them, the owner said yes to that very track.

Work alone, no helper agents, push only to your branch, no paid generation, a commit at least every hour.
