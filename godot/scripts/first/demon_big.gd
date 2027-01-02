## HELLGATE OF THE DEMON DRAWN NEW (first.gd BIG), by the owner's pick of 2 January 2027: “Falls into a crack”. The floor opens, shuts over him, and breaks open again where he was aimed. What it does, how
## hard, how long stays heroes/big/demon.gd's; only what is seen of it is another: the crack, the floor heaved up and burst (first/demon_look.gd, from the pictures of `demon-things`).
## The sign while he aims is the same tear opening, a piece wider at every step, his fire under it. At full the floor burns on for its two seconds (burning_ring), the tear itself shuts behind him as ever.
extends "res://scripts/heroes/big/demon.gd"


## (the blow on the floor without the kit's own explosion over it: his is painted)
func blast(at: Vector2, r: float, k: float, _on: Vector2, _big: int, _el := "") -> Array:
	var out := strike_round(at, r, k)
	h.city.pull_in(2, at, r, false)
	h._break_props(2, at, r)
	h._wake(2, at, r, k * Aimed.of_tap(h))
	return out


func shatter_floor(_at: Vector2, _r: float, _on: Vector2, _big: int) -> void:
	pass


## (no pool on the floor anywhere: the sign, the tear and what burns are demon_look.gd's)
func _pool(_key: String, _what: String, _at: Vector2, _i: int, _size := 1.0, _seen := 1.0) -> void:
	pass


func go(n: int, at: Vector2) -> void:
	super(n, at)
	if h.kit != null and is_instance_valid(h.kit.look) and h.kit.look.has_method("gate_goes"):
		h.kit.look.gate_goes(at, n)


func gate_opens(n: int) -> void:
	super(n)
	if h.kit != null and is_instance_valid(h.kit.look) and h.kit.look.has_method("gate_bursts"):
		h.kit.look.gate_bursts(h.world, n)


func picture(side: int) -> Array:
	# (which of his pictures it is, first/demon.gd says by the clock of the move)
	var p := super(side)
	return p if not p.is_empty() or st == "" else [0, 0, h.art]
