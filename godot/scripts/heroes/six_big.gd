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
	var r: Dictionary = h.loadout.r(2)
	var from: Vector2 = h.world
	var way: Vector2 = h.face
	var s := maxi(1, n)
	var k := EARLY if n < 1 else 1.0
	kit.bigs += 1
	kit.last_big = {"step": s, "spot": at, "hits": 0}
	kit._say({"t": "sixBig", "what": "go", "n": s, "x": from.x, "y": from.y, "tx": at.x, "ty": at.y})
	kit._go(s, from, way, at, float(r["count_dmg"]) * k, true)
	for q in range(1, int(r["count"])):
		kit._after(0.2 * q, func() -> void: kit._go(s, from, way, at, float(r["count_dmg"]) * k, false))
	if float(r["echo"]) > 0.0:
		h._echo_of(2, str(D["cast"]), from, way, func() -> void: kit._go(s, from, way, at, float(h.loadout.r(2)["echo"]) * k, false))
	kit._used(2, from, way, 1.0, false)


func ended(broken: bool) -> void:
	if broken:
		h.kit._say({"t": "sixBig", "what": "lost", "x": h.world.x, "y": h.world.y})


## (his weapon's point is told by the picture he is in: six_kit.gd tip)
func picture(side: int) -> Array:
	var p: Array = super(side)
	if not p.is_empty() and p[2] == h.art and h.kit.own():
		h.kit._shown = [h.kit.Art.name_of(int(p[0])), int(p[1])]
	return p
