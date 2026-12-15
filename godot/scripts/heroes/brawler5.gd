## THE BRAWLER'S COMBOS, THE BASE (his idea, 15 Dec 2026: “Okay, here's what I want for the brawler. We're going to get rid of this
## like 3 globe combo system, and we're just going to add the brawler's ability is going to be, he has 3-hit combos. So you have your
## 3-hit punch combo, you have your 3-hit kick combo, and those are just his base. They just happen as you tap or tap and hold in a
## row, right? Or if you tap and hold and then just kind of hold down, he just does 3 kicks in a row, that sort of thing.” And of
## his word: “But basically, if you do the 3-hit combo, the last final hit will repeat. So if you're doing jab, cross, hook, it'll go
## jab, cross, hook, hook, jab, cross, hook, hook, if finisher is connected to the word.” The draft: docs/design/brawler_combos.md;
## his pick of when, “Build it now (Recommended)”).
##
## WITH IT ON (heroes/brawler.gd, on the Brawler remade, brawler2.gd; the globe combo, brawler4.gd, then not):
##   NO GLOBES: none over him (brawler_look.gd), none lit or spent.
##   THE ROW: a TAP is one punch, a HOLD one kick, each by its PLACE in a row of ROW (3): the jab, the cross, the hook; the round
##     kick, the push kick, the spinning kick; a mix by place (tap, tap, hold: jab, cross, the spinning kick); a punch straight
##     after a kick the spinning elbow, unless it is the row's last (hold, tap, tap: round kick, elbow, hook; his pick, 15 Dec 2026). After its last the row
##     begins again; nothing pressed for GAP seconds, it begins again too. A finger kept down on either repeats it, one after another
##     as each is played (brawler.gd's presses, as the remake has them): held, three kicks in a row.
##   THE JUMP (the swipe): after a punch the flying hammerfist, after a kick the flying knee, at what it aims at, as the globes gave
##     them; none thrown yet in the row, the hop. It spends his jump as ever, and the row goes on after it.
##   FINISHER (class_words.gd, its word, given on buying him in Charging's place): in front of his punch (or kick), the row's last
##     hit is thrown again at once, for its share (`again`, 70%): jab, cross, hook, hook; behind, the row's last hit the harder
##     (`more`, 40%). Charging is held back: nobody is given it, nobody finds it; all of it stays in the game, untouched.
##   THE TALENTS (the draft's third-hit stones, Uppercut, Flurry, Leaping Kick, Jumping Knee, and the cards' new words) are not built
##     here: they wait for his reading of the draft. With this on, his talents do as the remake's did where they still can.
## OFF: he is exactly as today (the globe combo). PICTURES FIRST: off until his yes. `--brawlercombos=1` on for a run (test_switches).
extends RefCounted

## THE SWITCH (pictures first: off until his yes)
const BRAWLER_COMBOS := false
static var _on = null


## The switch, as this run has it (`--brawlercombos=1` or `0` over BRAWLER_COMBOS).
static func on() -> bool:
	if _on == null:
		_on = BRAWLER_COMBOS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--brawlercombos="):
				_on = a.split("=", true, 1)[1] == "1"
	return bool(_on)


## (the checks: the switch thrown while the game runs)
static func set_on(v: bool) -> void:
	_on = v


## (the punch and the kick by their place in the row; a punch straight after a kick the spinning elbow, not the row's last)
const PUNCH := ["jab", "cross", "hook"]
const KICK := ["roundkick", "push", "spinkick"]
## (hits to a row)
const ROW := 3
## (nothing pressed this long, seconds, and the row begins again: as the globe combo's part-filled globe waited)
const GAP := 1.0
## (his presses waiting their turn, at most)
const WAITING := 4
