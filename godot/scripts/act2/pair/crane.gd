## THE CRANE (floor 13; "quill" in the game's tables): she holds the sky. What she does and when: duet.gd.
extends "res://scripts/act2/pair/beast.gd"


func pace() -> float:
	return 2.0


func round_() -> float:
	return 2.0


## (Her beak in the ground as the blow falls: she tears it out, both wings up, and so she goes over. With her wings open already: from there.)
func ends_from(_m, list: String, t: float) -> Array:
	if list == "stuck" or list == "stabs" and t > 1.5 or list == "strike" and t < 0.4:
		return ["pop", 0.0, 1.0, 0.3, 0.3]
	if list == "tugged":
		return ["pop", 0.1, 1.0, 0.2, 0.3]
	return ["", 0.0, 1.0, 0.0, 0.2 if list in ["wind", "haul", "aim"] else 0.0]
