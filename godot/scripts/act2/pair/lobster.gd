## THE LOBSTER (floor 13; "scraper" in the game's tables): he holds the ground. What he does and when: duet.gd.
extends "res://scripts/act2/pair/beast.gd"


func pace() -> float:
	return 2.9


func round_() -> float:
	return 2.9 * 0.72


## (On his side as the blow falls: once more onto his feet, quicker than ever, up with both claws, and over. With a claw up already: from there.)
func ends_from(_m, list: String, t: float) -> Array:
	if list == "back" or list == "crash" and t > 0.3:
		return ["right", 0.06, 1.5, 0.27, 0.0]
	if list == "right" and t < 0.4:
		return ["right", t, 1.5, (0.46 - t) / 1.5, 0.0]
	return ["", 0.0, 1.0, 0.0, 0.25 if list in ["lift", "hold", "tug"] else 0.0]
