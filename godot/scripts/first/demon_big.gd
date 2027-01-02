## HELLGATE OF THE DEMON DRAWN NEW (first.gd BIG), by the owner's pick of 2 January 2027: “Falls into a crack”. The floor opens, shuts over him, and breaks open again where he was aimed. What it does, how
## hard, how long stays heroes/big/demon.gd's; only what is seen of it is another: the crack, the floor heaved up and burst (first/demon_look.gd, from the pictures of `demon-things`).
## The sigil while he aims is the pool it was; it stays open after only where it burns on, at full.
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


func _pool(key_: String, what: String, at: Vector2, i: int, size := 1.0, seen := 1.0) -> void:
	# (the floor under him opens in a crack; where he came out it is shut again, unless it burns on)
	if key_ == "soft" or (what.begins_with("open") and last_step < 3):
		return
	super(key_, what, at, i, size, seen)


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
