## FIX OF THE LAUNCH AUDIT (13 Dec 2026), A NUMBER SHOWN UNROUNDED, ITS CHECK: `--only=floatnumbers --shots=<dir>`. The monsters'
## audit saw "-20.2466666" float up over the hero in the Rat King's fight: what is left of a blow after his Barrier takes its part
## (hero.gd hurt_by, _through_barrier) was told as it was, and fx.gd _num wrote it out whole only when it was whole. A line a thing,
## OK or WRONG, then FLOATNUMBERS.
##   1  a blow on him that his Barrier part takes, leaving a share that is not whole: the number that floats up over him is whole;
##   2  the case made: what he lost is not whole;
##   3  a blow on a monster told with a share not whole: its number is whole;
##   4  fx.gd _num: 20.2466666 -> "20", 0.4 -> "1", 7 -> "7", 0 -> "0" (a blow of nothing still says 0).
## The sums are not touched: his life goes down by the share, as before (line 2 makes the case: a share not whole).
extends RefCounted

const Fx := preload("res://scripts/fx.gd")

var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("FLOATNUMBERS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _last_number(fx) -> String:
	var t := ""
	for f in fx.floaters:
		var s := str(f.get("text", ""))
		if s.lstrip("-").rstrip("!").is_valid_float():
			t = s
	return t


func _whole(s: String) -> bool:
	return s != "" and s.lstrip("-").rstrip("!").is_valid_int()


func run(main, h, _dir: String) -> void:
	await main._wait(0.5)
	var fx = main.fx
	# 1 his Barrier takes part of a blow, what is left not whole
	h.unhurt = false
	h.max_barrier = maxf(h.max_barrier, 40.0)
	h.barrier = 5.7533334
	var life0: float = h.life
	fx.floaters.clear()
	h.hurt_by(26.0, "phys", [], {}, null, h.world + Vector2(1, 0), true)
	await main._wait(0.1)
	var said := _last_number(fx)
	var lost: float = life0 - h.life
	_line(_whole(said), "a blow through his Barrier, %.7f of his life lost: the number over him '%s'" % [lost, said])
	_line(absf(lost - roundf(lost)) > 0.0001, "the case made: his life went down by a share that is not whole, %.7f (the sums untouched)" % lost)
	# 2 a monster's number, told with a share not whole
	fx.floaters.clear()
	fx.event({"t": "hit", "x": h.world.x + 2.0, "y": h.world.y, "amount": 13.666666, "crit": false, "el": "phys", "onHero": false, "heavy": false})
	await main._wait(0.1)
	said = _last_number(fx)
	_line(_whole(said), "a monster's blow of 13.666666: the number '%s'" % said)
	# 3 the writing itself
	var got := [Fx._num(20.2466666), Fx._num(0.4), Fx._num(7), Fx._num(0)]
	_line(got == ["20", "1", "7", "0"], "fx.gd _num: 20.2466666 '%s', 0.4 '%s', 7 '%s', 0 '%s'" % got)
	print("FLOATNUMBERS: %d lines, %d WRONG" % [n, bad])
