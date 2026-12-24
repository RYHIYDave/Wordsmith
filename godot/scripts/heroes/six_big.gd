## THE BIG MOVES OF THE SIX NEW HEROES (heroes/big/<id>.gd, each on the frame every hero's shares: aimed_move.gd): what all six have besides it. The
## rules that go on after the hold (the scythe out and back, the knives, the discus, the wave) are in the hero's own kit, where his talents turn them;
## the file in heroes/big/ says how it is held, aimed, walked and let go.
##   LET GO BEFORE THE FIRST STEP: as the first, for half (`EARLY`).
##   HIS WORDS: Twin sends it a second time a moment later, Echoes again and weaker; its wait what they make of it (Swift, Fleeting).
##   NOBODY'S HAND ("own": the game's own player, and a check's `auto_lunge`): held for the kit's `hold_for` seconds.
extends "res://scripts/aimed_move.gd"

const EARLY := 0.5
var _way := Vector2.ZERO


func turned() -> void:
	var base: Dictionary = get_script().get_script_constant_map()["MOVE"]
	D["cooldown"] = float(h.loadout.r(2)["cooldown"])
	D["steps"] = (base.get("steps", Aimed.STEPS) as Array).map(func(s): return float(s) / h.kit.charge_k())
	shaped()
	shaped_go()


## (his own) What his talents and his words change in D: how far, how wide.
func shaped() -> void:
	pass


## A list by the kit's three steps as the frame wants it: before the first step as at the first.
static func four(three: Array, k := 1.0) -> Array:
	return [float(three[0]) * k, float(three[0]) * k, float(three[1]) * k, float(three[2]) * k]


func step(dt: float, hooked: bool, way: Vector2) -> bool:
	_way = way
	var free: bool = h.kit.firm()
	if free:
		h.held = 0.0
		h.frozen_t = 0.0
	if st == "hold" and h.aim_hold.src == "own" and t >= float(h.kit.hold_for):
		h.aim_hold.let_go()
	return super(dt, hooked and not free, way)


func braced() -> bool:
	return super() or (st == "hold" and h.kit.firm())


func began() -> void:
	h.kit.last_big = {"step": 0, "spot": spot(), "hits": 0}
	h.kit.begins_big()


func stepped(n: int) -> void:
	h.kit._say({"t": "sixBig", "what": "step", "n": n, "x": h.world.x, "y": h.world.y})


func go(n: int, at: Vector2) -> void:
	var kit = h.kit
	_gone_at = kit._clock
	var r: Dictionary = h.loadout.r(2)
	var from: Vector2 = h.world
	var way: Vector2 = h.face
	var s := maxi(1, n)
	var k := EARLY if n < 1 else 1.0
	kit.bigs += 1
	kit.last_big = {"step": s, "spot": at, "hits": 0}
	kit._say({"t": "sixBig", "what": "go", "n": s, "x": from.x, "y": from.y, "tx": at.x, "ty": at.y})
	var late := lands()
	kit.big_let_go()
	if late <= 0.0:
		kit._go(s, from, way, at, float(r["count_dmg"]) * k, true)
	else:
		kit._after(late, func() -> void: kit._go(s, h.world, way, at, float(r["count_dmg"]) * k, true))
	for q in range(1, int(r["count"])):
		kit._after(late + 0.2 * q, func() -> void: kit._go(s, from, way, at, float(r["count_dmg"]) * k, false))
	if float(r["echo"]) > 0.0:
		h._echo_of(2, str(D["cast"]), from, way, func() -> void: kit._go(s, from, way, at, float(h.loadout.r(2)["echo"]) * k, false))
	kit._used(2, from, way, 1.0, false)


func ended(broken: bool) -> void:
	if broken:
		h.kit._say({"t": "sixBig", "what": "lost", "x": h.world.x, "y": h.world.y})


## With his own pictures: the moment in `big_go` his blow leaves him (seconds); without them at once.
func lands() -> float:
	var L = h.art.lists.get("big_go") if h.kit.own() else null
	return float(L["hit"]) if L != null and L["hit"] != null and str(D["kind"]) == "charge" else 0.0


var _gone_at := -99.0
func shaped_go() -> void:
	# (he stands till his blow has left him)
	if lands() > 0.0:
		var g = D["go"]
		D["go"] = (g as Array).map(func(x): return maxf(float(x), lands() + 0.05)) if g is Array else maxf(float(g), lands() + 0.05)


## His own pictures of the blow are played as fast as they were painted, all of them, then `big_end`; walking or striking breaks it off (the frame's
## `end_t`). `waits`: something of his is still out, and he stands ready for it (big_wait).
func waits() -> bool:
	return false


## (his own) The list of his blow (the Assassin has one for each step).
func go_list() -> String:
	return "big_go"


var _back_t := -1.0
func picture(side: int) -> Array:
	var p: Array = []
	# (held: the beginning once, then each step's own list from when that step was reached, round from where it says)
	if h.kit.own() and str(D["kind"]) == "charge" and st == "hold" and h.art.named("big_in") >= 0 and h.art.named("big_1") >= 0:
		var into: float = h.kit._secs("big_in")
		if t < into:
			return h.kit.named("big_in", t) + [h.art]
		var s := maxi(1, steps)
		return h.kit.named("big_%d" % s, t - maxf(into, float(D["steps"][s - 1])), true) + [h.art]
	if h.kit.own() and str(D["kind"]) == "charge" and (st == "go" or end_t >= 0.0) and h.art.named("big_go") >= 0:
		var t0: float = h.kit._clock - _gone_at
		if t0 < h.kit._secs(go_list()):
			_back_t = -1.0
			p = pic(go_list(), t0, "once")
			end_t = 0.0 if end_t >= 0.0 else end_t
		elif waits():
			_back_t = -1.0
			p = pic("big_wait", t0, "loop") if h.art.named("big_wait") >= 0 else pic(go_list(), 99.0, "once")
			end_t = 0.0 if end_t >= 0.0 else end_t
		else:
			if _back_t < 0.0:
				_back_t = h.kit._clock
			var t1: float = h.kit._clock - _back_t
			if t1 >= h.kit._secs("big_end"):
				end_t = -1.0
				return []
			p = pic("big_end", t1, "once")
	else:
		p = super(side)
	# (his weapon's point is told by the picture he is in: six_kit.gd tip)
	if not p.is_empty() and p[2] == h.art and h.kit.own():
		h.kit._shown = [h.kit.Art.name_of(int(p[0])), int(p[1])]
	return p


## (six_kit.gd snd: his big move's three sounds by names of their own: nc_big_in as it is held, nc_big_step a step up, nc_big_go let go)
func _sound(what: String, more := 0.0) -> void:
	var s: Array = D[what]
	if h.kit != null and h.kit.has_method("snd"):
		var own_: String = "%s_big_%s" % [h.kit.SOUND_OF[h.cls], what.trim_prefix("sound_")]
		if str(s[0]) != "" or not h.sfx._takes_of(own_).is_empty():
			h.kit.snd(own_, str(s[0]), float(s[1]) + more)
		return
	super(what, more)
