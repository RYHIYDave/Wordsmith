## THE FOREMAN, boss of the jungle's first floor (JUNGLE_FOREMAN, off: `--camp=1 --foreman=1 --place=foremanground`; his clearing: foreman_ground.gd). A huge old logger and a saw
## made for two men; the other man is gone, his gloves still laced round the far grip. His body is pictures (foreman.json), his saw is bent by the game (foreman_gear.gd), and
## what it touches is what it strikes. Every blow is told on the ground first (foreman_marks.gd): what is drawn there is the place that is asked.
##   THE CUT     to a standing giant's side; three long strokes; he tears the saw out, turns his back on it: "Timber!"; it falls where its shade has lain two seconds, and stays.
##               STRUCK HARD WHILE HE SAWS, the blade binds in the wood: BOUND seconds open. That is how he is beaten.
##   THE SWING   wound till the blade bends the wrong way, then once right round him. Safe at his knees and out past the gloves. Wood in its way stops it dead: RUNG seconds open.
##   THE WHIP    both grips over his head, the blade a hoop, humming; one let go: a line; and once round on its own swing, half as far.
##   PUSH AND DRAW  the blade flat on the ground: out, and home; three times, each a little turned. The way home takes the feet away.
##   HIS PEOPLE  at three quarters and at a third of his life: two loggers and a hound, never more than FOUR beside him.
##   TWO PULL    from half his life: the forest's creepers slip into the empty gloves (foreman_root.gd is where they come out of the ground). The blade stands taut and sweeps: he
##               hauls, or it does. What lies between is cut. Struck enough, it lets go: the blade snaps back into him, over he goes, OVER_FOR seconds open.
##   THE LAST FIFTH  he tears it out of their hold, and fights alone, faster, every move with a second one hard on it.
##   HIS END     `ending`: the last giant goes over, the blade is fast in its stump, the far gloves pull, and the forest takes him as it took the other man.
extends RefCounted

const Gear := preload("res://scripts/jungle/foreman_gear.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")
const Marks := preload("res://scripts/jungle/foreman_marks.gd")
const Folk := preload("res://scripts/jungle/folk.gd")
const Iso := preload("res://scripts/iso.gd")
const TILE := 45.2548

## ALL HIS NUMBERS. `dmg`: shares of his roll; `throw`: tiles.
const D := {
	"swing": {"dmg": 1.15, "throw": 2.0}, "whip": {"dmg": 1.2, "throw": 1.2}, "whip2": {"dmg": 0.8, "throw": 1.2},
	"out": {"dmg": 0.5, "throw": 0.8}, "home": {"dmg": 1.05, "throw": -1.6}, "tree": {"dmg": 1.35, "throw": 1.8},
	"taut": {"dmg": 1.2, "throw": 1.6},
}
## (no blow over this share of a whole hero)
const MOST := 0.44
const BOUND := 4.0
const RUNG := 2.0
const OVER_FOR := 4.0
const FOUR := 4
## (how hard he must be struck while he saws, a share of his life; what he feels of a blow, open and not)
const BIND_AT := 0.022
const OPEN := 1.6
const SHUT := 0.4
const PACE := 2.3
const SWING_R := [1.95, 7.3]
const WHIP_R := [0.9, 8.3, 0.75]
const WHIP2_R := 4.4
const PUSH_R := [1.0, 9.9, 0.75]
## (he goes out with it, and is hauled home by it: tiles)
const LUNGE := 1.0
const TAUT_D := 8.6
## (the middle of the open ground, dots from the clearing's: from here no giant is in the blade's way)
const OPEN_AT := Vector2(-20, 40)
const FAST := 1.26
const SAWS := 191.5

var S = null
var n := 0
var me = null
var hero = null
var gear = null
var turn := PI * 0.25
var side := 1
var clip := "stand"
var ct := 0.0
var act := ""
var at := 0.0
var rate := 1.0
var rest := 1.0
var mark = null
var mark2 = null
var gone := 0.0
var travelled := 0.0
var _last_a := 0.0
var hit := false
var hit2 := false
var stop := {}
var phase := 1
var alone := false
var chained := false
var last := ""
var before := ""
var since_cut := 0.0
var tree = null
var struck_sum := 0.0
var taut := {}
var next_forest := 0.0
var called := 0
var open_t := 0.0
var clock := 0.0
var strokes := 0
var _at := Vector2.ZERO
var over_q: Array = []
var _own_q: Array = []
var _spin := 0.0
## (for the checks: what he began and when; every blow on the hero; how long each warning was up)
var made: Array = []
var log: Array = []
var posed: Array = []
var ended := {}
var held_still_ := false
## (his entrance: how far out his hands are in their stroke, dots)
var arr := 0.0
## (so much of the blade's length is sunk in a stump: its teeth not seen there)
var sunk := Vector2(-1, -1)

var body: Node2D
var back: Node2D
var front: Node2D
var ahead: Node2D
var ahead_in: Node2D
var shade: Node2D
var H_back = Gear.Heap.new()
var H_front = Gear.Heap.new()
var H_ahead = Gear.Heap.new()
var _was: Array = []
var _frame := -1
var _furrow: Array = []


func begin(m) -> void:
	me = m
	hero = S.hero
	gear = Gear.new()
	turn = PI * 0.3
	Ink.sheet("folk_foreman_gear")
	Ink.sheet("folk_foreman")
	for g in ["whip", "flat", "cut"]:
		Ink.ask("folk_foreman_" + g)


# --- what the game asks of one with rules of its own ---

func draws_itself() -> bool:
	return true


func head() -> float:
	return 88.0 if not act in ["over", "lies"] else 60.0


func reachable(_m) -> bool:
	return ended.is_empty()


func flash() -> float:
	return 1.7


func takes(m) -> float:
	S.struck(m)
	return OPEN if open_t > 0.0 else SHUT


func hurt_voice(m, dmg: float, crit: bool) -> void:
	if act == "saw":
		struck_sum += dmg * (1.35 if crit else 1.0)
	if crit or dmg >= m.max_life * 0.02:
		m.mgr.voice("unfinished_hurt", 2.2, -5.0)


func death_long() -> float:
	return 12.0


func low(name: String, db: float, pitch: float) -> void:
	S.sfx.play(name, db)
	if S.sfx.last_player != null:
		S.sfx.last_player.pitch_scale = pitch


# --- his clock ---

func step(m, dt: float, h) -> void:
	me = m
	hero = h
	if not posed.is_empty() or held_still_:
		return
	dt *= m.wind_chill()
	clock += dt
	if not m.has_meta("met"):
		m.set_meta("met", true)
		m._cd = 0.0
		if m.mgr.main != null:
			m.mgr.main.boss_card(m.title, 2.6)
	open_t = maxf(0.0, open_t - dt)
	rate = FAST if alone else 1.0
	at += dt * rate
	ct += dt * rate
	since_cut += dt
	# (his marks are kept at once: he does not stand and let his life stand still)
	var k: float = me.life / me.max_life
	if not act in ["bound", "rung", "over", "taken", "taut", "rip"] and hero.alive:
		if k <= 0.2 and not alone:
			_drop()
			_taut_go(true)
		elif k <= 0.5 and next_forest == 0.0 and not alone:
			_drop()
			_taut_go(false)
	if act == "":
		_between(dt)
	else:
		call("_" + act, dt * rate)
	m.world = S.keep_off(m.world, 0.72) if not act in ["saw", "bound", "taut"] else m.world
	_shove(dt)
	m.face = Gear.world(Vector2.from_angle(turn)).normalized()


## What he was at is left where it is.
func _drop() -> void:
	S.marks.off(mark, false)
	S.marks.off(mark2, false)
	mark = null
	mark2 = null
	_own_q = []
	tree = null


## (monster.gd) His life goes no lower before the forest has had hold of him, nor before he has torn himself loose.
func life_floor(m) -> float:
	if not alone:
		return m.max_life * (0.3 if next_forest == 0.0 else 0.12)
	return 0.0


## (nobody stands in him)
func _shove(dt: float) -> void:
	var v: Vector2 = hero.world - me.world
	var need := 1.05
	if hero.alive and v.length() < need and hero._act != "lunge" and not act in ["over", "lies"]:
		hero.world = S.map.slide(hero.world, 0.3, (v.normalized() if v.length() > 0.01 else Vector2(0.7, 0.7)) * minf(need - v.length(), 6.0 * dt))


func now(s: float, dt: float) -> bool:
	return at >= s and at - dt < s


func start(name: String, c := "") -> void:
	act = name
	at = 0.0
	hit = false
	hit2 = false
	me.state = "act"
	if c != "":
		play(c)


func play(c: String) -> void:
	clip = c
	ct = 0.0


func done(wait: float) -> void:
	act = ""
	rest = wait
	over_q = []
	_own_q = []
	me.state = "chase"
	S.marks.off(mark, false)
	mark = null
	mark2 = null
	play("stand")


func to_hero() -> Vector2:
	return Gear.plane(hero.world) - Gear.plane(me.world)


func far() -> float:
	return to_hero().length() / TILE


func turn_to(a: float, much: float) -> void:
	turn += clampf(wrapf(a - turn, -PI, PI), -much, much)


# ------------------------------------------------------------------------------------------------ BETWEEN MOVES

func _between(dt: float) -> void:
	rest -= dt
	if not hero.alive:
		play_if("stand")
		return
	# HIS LIFE tells what comes: half of it, the last fifth, his people
	var k: float = me.life / me.max_life
	if k < 0.62:
		Ink.ask("folk_foreman_half")
	if k < 0.3:
		Ink.ask("folk_foreman_end")
	if called == 0 and k <= 0.75 or called == 1 and k <= 0.333:
		called += 1
		start("whistle", "whistle")
		made.append([clock, "people"])
		return
	if k <= 0.2 and not alone:
		_taut_go(true)
		return
	if k <= 0.5 and not alone and clock >= next_forest and rest < 0.4:
		_taut_go(false)
		return
	if rest > 0.0:
		_walk(dt, 3.4)
		return
	_choose()


func play_if(c: String) -> void:
	if clip != c:
		play(c)


## He walks, heavy, keeping so many tiles off; round what lies between.
func _walk(dt: float, off: float, to := Vector2.INF, speed := PACE) -> bool:
	var goal: Vector2 = hero.world if to == Vector2.INF else to
	var v: Vector2 = goal - me.world
	if v.length() <= off + (0.0 if clip == "walk" else 0.35):
		if to == Vector2.INF:
			turn_to(to_hero().angle(), 3.0 * dt)
		play_if("stand")
		return true
	var way: Vector2 = S.round_about(me.world, goal, 0.72)
	speed *= me.slow() * (1.2 if alone else 1.0)
	var was: Vector2 = me.world
	# (come from behind the stump he arrives by, at the very bank: out of it first)
	if S.monsters.clear(me.world.x, me.world.y, 0.5):
		me.world = S.map.slide(me.world, 0.5, way * speed * dt)
	else:
		me.world += way * speed * dt
	turn_to(Gear.plane(way).angle(), 4.5 * dt)
	play_if("walk")
	# (his feet do not slide: a round of the picture is 3.9 tiles)
	ct += (speed * 1.2 / 3.9 - rate) * dt
	if int(ct / 0.6) != int((ct - dt * speed * 1.2 / 3.9) / 0.6):
		low("step_wood", -9.0, 0.62)
	return me.world.distance_to(was) < speed * dt * 0.2


func _choose() -> void:
	var d := far()
	var dir := to_hero().angle()
	var free: float = S.free_run(me.world, Vector2.from_angle(dir), 10.4)
	var L: Array = []
	if d < 7.6:
		L.append("swing")
	if d > 1.0 and d < 8.6 and free > 8.6:
		L.append("whip")
	if d > 1.0 and d < 9.6 and free > 10.2:
		L.append("push")
	if d < 7.6:
		var wood: bool = not S.first_wood(me.world, dir + WOUND, -(TAU + WOUND), 2.3, SWING_R[1] - 0.3).is_empty()
		if free < d:
			# (wood between them: now and then he swings all the same; else he comes round it)
			if last == "swing" or randf() < 0.5:
				rest = 0.9
				last = ""
				return
			L = ["swing"]
		# (nor often at one who stands at his knees, where it goes over)
		elif L.size() > 1 and (wood or d < 2.2 and randf() < 0.75):
			L.erase("swing")
	if not alone and not chained and since_cut > (9.0 if made.is_empty() else 15.0) and _tree_for() != null:
		L = ["cut"]
	if L.size() > 1:
		L.erase(last)
	if L.size() > 1 and L.has(before) and randf() < 0.6:
		L.erase(before)
	if L.is_empty():
		rest = 0.3
		return
	before = last
	last = L.pick_random()
	made.append([clock, last])
	S.monsters.used["foreman_" + last] = S.monsters.used.get("foreman_" + last, 0) + 1
	call("_%s_go" % last)


## After a move: alone, the second comes hard on the first; then he stands and breathes.
func finish(wait: float) -> void:
	done(wait)
	if alone:
		chained = not chained
		rest = 0.12 if chained else 1.15


# ------------------------------------------------------------------------------------------------ BLOWS

## `kind` falls on the hero: `out`, the way it throws whoever it strikes (tiles).
func strikes(kind: String, h, out: Vector2) -> void:
	if not h.alive or h._invuln > 0.0 or h._act == "lunge":
		return
	var B: Dictionary = D[kind]
	var before_: float = h.life + h.barrier
	me.fear_move = kind
	var whole: float = (h.max_life + h.max_barrier) * MOST
	var roll: float = me._roll() * float(B["dmg"])
	me.harm_hero(h, minf(roll, whole / maxf(0.05, 1.0 - h.armour_cut())))
	me.fear_move = ""
	log.append([clock, kind, (before_ - h.life - h.barrier) / (h.max_life + h.max_barrier)])
	h.knock(out.normalized() * signf(float(B["throw"])), absf(float(B["throw"])))
	h.kick(7.0)
	me.mgr.fx.hold_for(0.07)
	S.sfx.play("atkSteel" if kind != "tree" else "slam", 0.0)
	S.burst(h.world, 10, [Color("#ffe49a"), Color("#e4a44c"), Color("#ff7a80")], 90, 150, out)


func dust(w: Vector2, k: int, way := Vector2.ZERO, up := 90.0) -> void:
	S.burst(w, k, [Color("#f8c868"), Color("#e4a44c"), Color("#ffe49a"), Color("#8e5636")], 60, up, way)


func blade_at(i: int) -> Vector2:
	var p: Vector3 = gear.line[i][0]
	return me.world + Gear.world(Vector2(p.x, p.y))


# ------------------------------------------------------------------------------------------------ THE SWING

## (from the way he faces to the middle of the blade as he stands wound)
const WOUND := 2.62

func _swing_go() -> void:
	turn_to(to_hero().angle(), PI)
	start("swing", "wind")
	var a0 := turn + WOUND
	stop = S.first_wood(me.world, a0, -(TAU + WOUND + 0.3), 2.3, SWING_R[1] - 0.3)
	var goes: float = TAU if stop.is_empty() else minf(TAU, stop["a"])
	mark = S.marks.put("ring", {"c": me.world, "r0": SWING_R[0], "r1": SWING_R[1], "a0": a0, "turn": -goes}, 1.42 / rate)
	travelled = -1.0
	low("colossus_tentacle_scrape", -8.0, 0.8)


func _swing(dt: float) -> void:
	if now(0.5, dt):
		low("mirror_swing", -6.0, 0.6)
	if at < 1.34:
		return
	if clip == "wind":
		play("swing")
		_last_a = blade_a()
		travelled = 0.0
		low("swing", 3.0, 0.62)
		low("mirror_swing", 1.0, 0.8)
		gear.ring(5.0, 40.0)
		S.marks.off(mark)
	if clip == "swing" and ct >= 0.2:
		play("round")
	if clip == "round":
		turn -= dt * TAU / 0.86
	if clip in ["swing", "round"]:
		_sweeps("swing", SWING_R[0], SWING_R[1])
		if not stop.is_empty() and travelled >= float(stop["a"]) - 0.05:
			turn += travelled - float(stop["a"])
			_clang()
			return
		if travelled >= TAU + WOUND:
			play("after")
			dust(blade_at(20), 14, Vector2.ZERO)
	if clip == "after" and ct >= 1.2:
		finish(0.9)


## The way from him to the middle of his blade, on the plane.
func blade_a() -> float:
	var p: Vector3 = gear.line[15][0]
	return Vector2(p.x, p.y).angle()


## The blade goes on round him: whoever it passes between `r0` and `r1` is struck, once.
func _sweeps(kind: String, r0: float, r1: float) -> void:
	lay_now(0.0)
	var a := blade_a()
	var by := fposmod(_last_a - a, TAU)
	if by > PI:
		by = 0.0
	else:
		_last_a = a
	travelled += by
	var v := to_hero()
	var r := v.length() / TILE
	if not hit and by > 0.0 and r > r0 - 0.1 and r < r1 + 0.1 and fposmod(v.angle() - a, TAU) <= by + 0.06 and (stop.is_empty() or kind != "swing" or travelled <= float(stop["a"]) + 0.1):
		hit = true
		var o := Vector2.from_angle(v.angle() - 1.1)
		strikes(kind, hero, Gear.world(o))
	if randf() < 0.8:
		dust(blade_at(12 + randi() % 10), 2, Gear.world(Vector2.from_angle(a - PI * 0.5)), 70.0)


func _clang() -> void:
	start("rung", "clang")
	open_t = RUNG
	made.append([clock, "CLANG"])
	gear.ring(13.0, 58.0)
	hero.kick(8.0)
	me.mgr.fx.hold_for(0.09)
	low("anvil", 4.0, 0.7)
	low("mirror_crack", 0.0, 0.6)
	S.sfx.play("break_wood", -4.0)
	S.burst(stop["at"], 26, [Color("#ffe6a0"), Color("#fff8d8"), Color("#e0964c")], 130, 170)
	if (stop["tree"] as Dictionary)["s"] == "stands":
		S.leaves(stop["at"], 14)
	stop = {}


func _rung(dt: float) -> void:
	if now(0.7, dt) or now(1.3, dt):
		low("anvil", -9.0, 0.5)
		gear.ring(7.0, 50.0)
	if at >= RUNG * rate and clip == "clang":
		play("unclang")
	if clip == "unclang" and ct >= 0.52:
		finish(0.6)


# ------------------------------------------------------------------------------------------------ THE WHIP

func _whip_go() -> void:
	start("whip", "hoop")
	turn_to(to_hero().angle(), PI)
	mark = S.marks.put("lane", {"c": me.world, "a": turn, "r0": WHIP_R[0], "r1": WHIP_R[1], "half": WHIP_R[2]}, 1.33 / rate)
	mark2 = null
	low("beamHum", -10.0, 0.6)


func _whip(dt: float) -> void:
	if clip == "hoop":
		# (the line goes with him till 0.42 s before it falls)
		if at < 0.92:
			turn_to(to_hero().angle(), 2.6 * dt)
			mark["a"] = turn
			S.marks.set_(mark)
		for i in 5:
			if now(0.3 + i * 0.2, dt):
				low("beamHum", -10.0 + i * 1.6, 0.7 + i * 0.22)
				gear.ring(1.5 + i, 40.0 + i * 12.0)
		if at >= 1.33:
			play("lash")
			low("swing", 3.0, 0.9)
		return
	if clip == "lash":
		if not hit and ct >= 0.15:
			hit = true
			S.marks.off(mark)
			low("mirror_swing", 3.0, 0.75)
			low("chain_snap", 1.0, 0.8)
			gear.ring(7.0, 46.0)
			hero.kick(5.0)
			var d := Vector2.from_angle(turn)
			for i in 9:
				dust(me.world + Gear.world(d * (2.4 + i * 0.7) * TILE), 4, Gear.world(d))
			if Marks.inside(mark, hero.world):
				strikes("whip", hero, Gear.world(d))
			mark2 = S.marks.put("ring", {"c": me.world, "r0": 0.0, "r1": WHIP2_R, "a0": turn, "turn": -TAU}, 0.95 / rate)
		if ct >= 0.72:
			play("curl")
		return
	if clip == "curl":
		if ct >= 0.23:
			play("round")
			S.marks.off(mark2)
			_own_q = [30.0, 4.0, 190.0, -2.0, -30.0, 0.0, 4.0]
			lay_now(0.0)
			_last_a = blade_a()
			travelled = 0.0
			_spin = 0.0
			hit = false
			stop = {}
			low("swing", 1.0, 0.8)
		return
	if clip == "round":
		var by := dt * TAU / 0.5
		turn -= by
		_spin += by
		var v := to_hero()
		if not hit2 and v.length() / TILE < WHIP2_R + 0.1 and fposmod(turn + _spin - v.angle() + 0.4, TAU) <= _spin:
			hit2 = true
			strikes("whip2", hero, Gear.world(v))
		if randf() < 0.7:
			dust(blade_at(10 + randi() % 8), 2)
		if _spin >= TAU:
			_own_q = []
			play("after")
			ct = 0.1
		return
	if clip == "after" and ct >= 1.2:
		finish(0.95)


# ------------------------------------------------------------------------------------------------ PUSH AND DRAW

const CYCLE := 1.44

func _push_go() -> void:
	start("push", "flat")
	turn_to(to_hero().angle(), PI)
	strokes = 0
	low("colossus_tentacle_scrape", -6.0, 0.7)
	mark = S.marks.put("lane", {"c": me.world, "a": turn, "r0": PUSH_R[0], "r1": PUSH_R[1], "half": PUSH_R[2]}, 1.15 / rate)


func _push(dt: float) -> void:
	if clip == "flat":
		if at < 0.72:
			turn_to(to_hero().angle(), 2.2 * dt)
			mark["a"] = turn
			S.marks.set_(mark)
		if ct >= 1.0:
			_out()
		return
	var d := Vector2.from_angle(turn)
	# (his whole body goes with it, out and home: `_at` where he stood)
	var k := clampf(ct / 0.133, 0.0, 1.0) if clip == "out" else (1.0 - clampf(ct / 0.1, 0.0, 1.0) if clip == "home" else 0.0)
	if clip != "unflat":
		me.world = _at + Gear.world(d * LUNGE * TILE * k)
	if clip == "out":
		if not hit and ct >= 0.12:
			hit = true
			gear.ring(4.0, 44.0)
			hero.kick(3.0)
			for i in 8:
				dust(me.world + Gear.world(d * (2.6 + i * 0.8) * TILE), 4, Gear.world(d))
			if Marks.inside(mark, hero.world):
				strikes("out", hero, Gear.world(d))
		if ct > 0.2 and not mark.get("back", false):
			# (and now home: its dust runs back)
			mark["back"] = true
			S.marks.set_(mark)
		if ct >= 0.66:
			play("home")
			low("scraper_claw", 0.0, 0.6)
		return
	if clip == "home":
		if not hit2 and ct >= 0.1:
			hit2 = true
			S.marks.off(mark)
			gear.ring(5.0, 44.0)
			hero.kick(4.0)
			for i in 9:
				dust(me.world + Gear.world(d * (8.4 - i * 0.8) * TILE), 5, Gear.world(-d))
			if Marks.inside(mark, hero.world):
				strikes("home", hero, Gear.world(d))
		if strokes < 3:
			if ct >= 0.3 and is_same(mark, mark2) == false and mark["gone"] >= 0.0:
				# (each a little turned: toward him, no more than a third of a quarter)
				turn_to(to_hero().angle(), 0.52)
				if S.free_run(me.world, Vector2.from_angle(turn), 10.4) < 10.2:
					strokes = 3
				else:
					mark = S.marks.put("lane", {"c": me.world, "a": turn, "r0": PUSH_R[0], "r1": PUSH_R[1], "half": PUSH_R[2]}, 0.95 / rate)
			if ct >= 1.05 and strokes < 3:
				_out()
				return
		if strokes >= 3 and ct >= 0.57:
			play("unflat")
		return
	if clip == "unflat" and ct >= 0.6:
		finish(1.0)


func _out() -> void:
	strokes += 1
	_at = me.world
	hit = false
	hit2 = false
	play("out")
	low("scraper_claw", -2.0, 0.8)
	low("swing", -4.0, 0.7)


# ------------------------------------------------------------------------------------------------ THE CUT

## The giant he goes to: the nearest that stands, not the one kept, with room for him at its left or its right: [tree, 1 he stands left of it | -1 right].
func _tree_for():
	var best = null
	var L := 11.5
	for T in S.trees:
		if T["s"] != "stands" or T["i"] == S.KEPT or T["i"] == int(S.G.get("far", -1)):
			continue
		for sd in [1, -1]:
			var w: Vector2 = stand_at(T, sd)
			var l: float = w.distance_to(me.world)
			if l < L and S.mgr_clear(w):
				L = l
				best = [T, sd]
	return best


func stand_at(T: Dictionary, sd: int) -> Vector2:
	return Gear.world(Vector2(T["at"].x - SAWS * sd, (T["at"].y - 1.0) * 2.0))


func _cut_go() -> void:
	tree = _tree_for()
	if tree == null:
		done(0.2)
		return
	start("go", "walk")
	since_cut = 0.0


func _go(dt: float) -> void:
	var w: Vector2 = stand_at(tree[0], tree[1])
	if _walk(dt, 0.12, w, PACE * 1.25) or at > 7.0:
		if me.world.distance_to(w) > 0.8:
			done(0.3)
			return
		me.world = w
		turn = 0.0 if tree[1] > 0 else PI
		start("saw", "set")
		(tree[0] as Dictionary)["side"] = tree[1]
		struck_sum = 0.0
		strokes = int(3.0 * float(tree[0]["cut"]) + 0.5)


## THREE STROKES, long and slow. The third done he tears it out and turns his back; its shade has begun to lie as the third began.
const STROKE := 1.6

func _saw(dt: float) -> void:
	me.world = me.world.move_toward(stand_at(tree[0], tree[1]), dt)
	turn = 0.0 if tree[1] > 0 else PI
	var T: Dictionary = tree[0]
	if clip == "set":
		if ct >= 0.6:
			play("saw")
		return
	if clip == "saw":
		var was := ct - dt
		# (home, and out: dust pours from the cut both ways)
		if int(ct / 0.8) != int(was / 0.8) or was < 0.01:
			low("scraper_claw", 0.0, 0.5 if int(ct / 0.8) % 2 == 0 else 0.62)
			low("colossus_tentacle_scrape", -4.0, 1.1)
		if fmod(ct, 0.8) < 0.62 and randf() < 0.85:
			var o: float = float(S.G["r"]) * (1.0 if randf() < 0.5 else -1.0)
			S.pour(T["at"] + Vector2(o * 1.02, -56.0), 2)
		var full := 3 * STROKE
		T["cut"] = minf(0.97, float(T["cut"]) + dt / full)
		T["nodes"][0].queue_redraw()
		if struck_sum >= me.max_life * BIND_AT and T["s"] == "stands":
			_bind()
			return
		if T["s"] == "stands" and float(T["cut"]) >= 0.94:
			S.shade_on(T, _fall_way(T, tree[1]))
			low("break_wood", 0.0, 0.7)
		if float(T["cut"]) >= 0.965:
			play("tear")
			low("chain_snap", 0.0, 0.7)
			S.pour(T["at"] + Vector2(-float(S.G["r"]) * tree[1], -56.0), 12)
		return
	if clip == "tear":
		if ct >= 0.42 and not hit:
			hit = true
			gear.ring(8.0, 40.0)
			me.call_line("Timber!", 1.5)
			low("unfinished_roar", -9.0, 1.15)
		if ct >= 0.87:
			_done_cut()


func _done_cut() -> void:
	tree = null
	since_cut = 0.0
	done(2.5)


## Which way it goes: where the hero is, of the six; never over himself, nor out into the forest if another will do.
func _fall_way(T: Dictionary, sd: int) -> int:
	var best := 0
	var b := INF
	for i in 6:
		var v := Vector2(S.G["ways"][i][0], S.G["ways"][i][1])
		if v.x * sd < -0.5 and absf(v.y) < 0.5:
			continue
		var d: Vector2 = Gear.plane(hero.world) - Vector2(T["at"].x, T["at"].y * 2.0)
		var off := absf(wrapf(d.angle() - v.angle(), -PI, PI))
		var end: Vector2 = Gear.world(Vector2(T["at"].x, T["at"].y * 2.0) + v * 400.0)
		if not S.map.open_at(floori(end.x), floori(end.y)):
			off += 1.2
		if off < b:
			b = off
			best = i
	return best


## IT BINDS: he hangs on it, a boot against the trunk, curses it; open.
func _bind() -> void:
	start("bound", "bind")
	open_t = BOUND
	made.append([clock, "BOUND"])
	low("anvil", 2.0, 0.55)
	low("mirror_crack", -2.0, 0.5)
	hero.kick(5.0)
	gear.ring(9.0, 60.0)
	me.mgr.fx.hold_for(0.06)
	me.call_line(["Damn you! Come OUT!", "Stuck. Stuck!", "Not now, you devil!"].pick_random(), 1.8)


func _bound(dt: float) -> void:
	if int(at / 0.733) != int((at - dt) / 0.733):
		low("colossus_tentacle_scrape", -5.0, 0.7)
		gear.ring(6.0, 60.0)
		S.pour(tree[0]["at"] + Vector2(-float(S.G["r"]) * tree[1], -56.0), 5)
	if at >= BOUND and clip == "bind":
		play("tear")
		low("chain_snap", 0.0, 0.7)
	if clip == "tear" and ct >= 0.87:
		_done_cut()


# ------------------------------------------------------------------------------------------------ HIS PEOPLE

func _whistle(dt: float) -> void:
	turn_to(to_hero().angle(), 3.0 * dt)
	if now(0.3, dt):
		low("whistle", 3.0, 0.9)
		var here: int = S.monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.has_meta("his")).size()
		var kinds := ["camp_logger", "camp_hound", "camp_logger"].slice(0, maxi(0, FOUR - here))
		var c: Vector2 = S.mid()
		for i in kinds.size():
			var w: Vector2 = Iso.to_world(c + [Vector2(540, 80), Vector2(470, 180), Vector2(560, -10)][i])
			S.call_in(kinds[i], w, 0.75)
	if ct >= 1.0:
		done(0.5)


# ------------------------------------------------------------------------------------------------ TWO PULL

## THE FOREST TAKES THE OTHER GRIP. `for_good`: he tears it loose at once, and for good.
func _taut_go(for_good: bool) -> void:
	start("taken", "walk")
	taut = {"good": for_good, "k": 0.0, "n": 0, "s": "come", "go": 0.0, "from": 0.0}
	made.append([clock, "TWO PULL" if not for_good else "HE TEARS IT LOOSE"])


## A place for the creepers' end: TAUT_D from him, on open ground, no giant between, well off the hero.
func _anchor() -> float:
	var best := turn
	var b := -INF
	for i in 24:
		var a := i * TAU / 24.0
		var d := Vector2.from_angle(a)
		var w: Vector2 = me.world + Gear.world(d * TAUT_D * TILE)
		if not S.mgr_clear(w):
			continue
		var s := absf(wrapf(a - to_hero().angle(), -PI, PI))
		s = -absf(s - 1.5)
		if not S.first_wood_standing(me.world, a - 0.35, 0.7, 1.0, TAUT_D).is_empty():
			s -= 3.0
		if s > b:
			b = s
			best = a
	return best


func _taken(dt: float) -> void:
	if clip == "walk":
		# (well into the open first)
		if _walk(dt, 0.5, Iso.to_world(S.mid() + OPEN_AT), PACE * 1.8) or at > 4.5:
			taut["a"] = _anchor()
			at = 0.0
			play("dragged")
			low("princess_vine", 0.0, 0.8)
		return
	turn_to(taut["a"], 5.0 * dt)
	var A: Vector2 = me.world + Gear.world(Vector2.from_angle(taut["a"]) * TAUT_D * TILE)
	taut["A"] = A
	if now(0.25, dt):
		_root(A)
		S.leaves(A, 16)
	taut["k"] = clampf((at - 0.25) / 0.85, 0.0, 1.0)
	taut["b"] = clampf((at - 0.05) / 0.5, 0.0, 1.0)
	if randf() < 0.5 and taut["k"] > 0.05 and taut["k"] < 1.0:
		var p: Vector2 = A.lerp(blade_at(22), taut["k"])
		S.burst(p, 2, [Color("#8e5636"), Color("#5ca042")], 40, 60)
	if now(1.1, dt):
		# (the fingers close: the first jerk)
		gear.closed = 1.0
		gear.ring(9.0, 70.0)
		hero.kick(6.0)
		low("chain_snap", 3.0, 0.6)
		low("anvil", 0.0, 0.6)
	if at >= 1.55:
		if taut["good"]:
			start("rip", "rip")
			low("unfinished_roar", 0.0, 0.8)
		else:
			start("taut", "dragged")
			_brace()


func _root(A: Vector2) -> void:
	var life: float = maxf(20.0, roundf(me.max_life * 0.05))
	var o = S.monsters.call_up_as({"kind": "camp_root", "name": "The Forest's Hold", "r": 0.7, "life": life, "maxLife": life, "dmgMin": 1.0, "dmgMax": 1.0, "speed": 0.0,
		"elite": false, "champion": false, "boss": false, "figure": "skeleton", "words": [], "half": [], "carries": []}, A, 78, hero.world - A)
	if o == null:
		return
	var R = load("res://scripts/jungle/foreman_root.gd").new()
	R.S = S
	R.F = self
	o.h2 = R
	taut["root"] = o


## THE NEXT SWEEP: who pulls, which way, how far; its place shown.
func _brace() -> void:
	taut["s"] = "brace"
	at = 0.0
	taut["n"] += 1
	var A: Vector2 = taut["A"]
	var line := (Gear.plane(A) - Gear.plane(me.world)).angle()
	var v := to_hero()
	var tries: Array = [0, 1] if taut["n"] % 2 == 1 else [1, 0]
	for mode in tries:
		# (0: he hauls, and the forest's end goes round him; 1: it hauls, and he is dragged round it)
		var c: Vector2 = me.world if mode == 0 else A
		var from := line if mode == 0 else line + PI
		var h := (Gear.plane(hero.world) - Gear.plane(c)).angle()
		var off := wrapf(h - from, -PI, PI)
		var sg := 1.0 if off >= 0.0 else -1.0
		var goes := clampf(absf(off) + 0.5, 1.15, 2.3)
		# (no standing giant is in its way, and both ends stay on open ground)
		var W: Dictionary = S.first_wood_standing(c, from, sg * (goes + 0.15), 1.0, TAUT_D + 0.6)
		if not W.is_empty():
			goes = float(W["a"]) - 0.25
		var ok := goes > 0.9
		var end: Vector2 = c + Gear.world(Vector2.from_angle(from + sg * goes) * TAUT_D * TILE)
		while ok and not S.mgr_clear(end):
			goes -= 0.1
			ok = goes > 0.9
			end = c + Gear.world(Vector2.from_angle(from + sg * goes) * TAUT_D * TILE)
		if not ok:
			continue
		taut["mode"] = mode
		taut["from"] = from
		taut["turn"] = sg * goes
		taut["c"] = c
		mark = S.marks.put("ring", {"c": c, "r0": 1.5 if mode == 0 else 1.2, "r1": TAUT_D + 0.2, "a0": from, "turn": sg * goes}, 1.2)
		play("drags" if mode == 0 else "dragged")
		low("chain_snap", -4.0, 0.5)
		low("princess_vine", -4.0, 0.7)
		made.append([clock, "he hauls" if mode == 0 else "it hauls"])
		return
	# (no way open: they only strain at it)
	taut["mode"] = -1
	play("dragged")


func root_dead() -> void:
	if act != "taut":
		return
	S.marks.off(mark, false)
	mark = null
	start("over", "over")
	open_t = OVER_FOR
	made.append([clock, "IT LETS GO"])
	gear.closed = 0.0
	gear.ring(16.0, 60.0)
	hero.kick(8.0)
	me.mgr.fx.hold_for(0.08)
	low("anvil", 4.0, 0.8)
	low("mirror_crack", 2.0, 0.7)
	low("unfinished_hurt", 1.0, 0.9)
	taut["loose"] = clock
	next_forest = clock + OVER_FOR + 9.5


func _taut(dt: float) -> void:
	var A: Vector2 = taut["A"]
	var root = taut.get("root")
	var line := (Gear.plane(A) - Gear.plane(me.world)).angle()
	turn = line if clip != "drags" else line + PI
	match taut["s"]:
		"brace":
			# (to and fro: each gives a hand's breadth and takes it back)
			var p := Gear.world(Vector2.from_angle(line)) * sin(at * 7.0) * 0.55 * dt
			me.world += p
			A += p
			if taut["mode"] >= 0 and mark != null:
				mark["c"] = me.world if taut["mode"] == 0 else A
				taut["c"] = mark["c"]
				S.marks.set_(mark)
			if randf() < 0.3:
				dust(me.world, 1)
			if at >= 1.2:
				taut["s"] = "sweep" if taut["mode"] >= 0 else "rest"
				if taut["mode"] < 0:
					taut["swept"] = int(taut.get("swept", 0)) + 1
				at = 0.0
				hit = false
				S.marks.off(mark)
				if taut["s"] == "sweep":
					low("swing", 2.0, 0.5)
					low("mirror_swing", 2.0, 0.6)
					low("colossus_tentacle_drag", 0.0, 0.9)
					hero.kick(4.0)
					gear.ring(4.0, 70.0)
		"sweep":
			var long: float = absf(taut["turn"]) / 2.5
			var k0 := clampf((at - dt) / long, 0.0, 1.0)
			var k := clampf(at / long, 0.0, 1.0)
			k0 = k0 * k0 * (1.6 - 0.6 * k0)
			k = k * k * (1.6 - 0.6 * k)
			var a0: float = taut["from"] + taut["turn"] * k0
			var a1: float = taut["from"] + taut["turn"] * k
			var c: Vector2 = taut["c"]
			var e: Vector2 = c + Gear.world(Vector2.from_angle(a1) * TAUT_D * TILE)
			if taut["mode"] == 0:
				A = e
			else:
				me.world = e
				_furrows()
			var v := Gear.plane(hero.world) - Gear.plane(c)
			var r := v.length() / TILE
			var sg := signf(taut["turn"])
			if not hit and r > (1.4 if taut["mode"] == 0 else 1.1) and r < TAUT_D + 0.3 and fposmod((v.angle() - a0) * sg + 0.05, TAU) <= absf(a1 - a0) + 0.05:
				hit = true
				strikes("taut", hero, Gear.world(Vector2.from_angle(a1 + sg * PI * 0.5)))
			for T in S.trees:
				if T["s"] == "lies":
					var X: Array = S._axis(T)
					var q := Geometry2D.get_closest_points_between_segments(Gear.plane(me.world), Gear.plane(A), X[0], X[1])
					if q[0].distance_to(q[1]) < 16.0:
						S.halve(T, Gear.world(q[1]))
						hero.kick(5.0)
						me.mgr.fx.hold_for(0.05)
			for o in S.monsters.list.duplicate():
				if is_instance_valid(o) and not o.dead and S.KINDS.has(o.kind):
					var u := Gear.plane(o.world) - Gear.plane(c)
					if u.length() / TILE > 1.3 and u.length() / TILE < TAUT_D and fposmod((u.angle() - a0) * sg, TAU) <= absf(a1 - a0):
						S.between(null, o, o.life + 1.0)
			if k >= 1.0:
				taut["swept"] = int(taut.get("swept", 0)) + 1
				taut["s"] = "rest"
				at = 0.0
				play("dragged")
				gear.ring(5.0, 60.0)
		"rest":
			# (a clear place, moving: the creepers' end creeps along the ground, and he hauls the whole of it back to the open)
			var g: Vector2 = (Iso.to_world(S.mid() + OPEN_AT) - me.world).limit_length(1.5) * dt
			A += g
			me.world += g
			if at >= 1.5:
				if taut["n"] >= 6:
					# (it lets go of itself, and looks for another place)
					_let_go()
					return
				taut["A"] = A
				_brace()
	taut["A"] = A
	if root != null and is_instance_valid(root):
		root.world = A


func _let_go() -> void:
	var root = taut.get("root")
	if root != null and is_instance_valid(root) and not root.dead:
		root.h2.sink()
	gear.closed = 0.0
	gear.ring(8.0, 50.0)
	taut["loose"] = clock
	next_forest = clock + 9.0
	start("rung", "unclang")


func _over(dt: float) -> void:
	if now(0.3, dt):
		low("slam", 1.0, 0.8)
		dust(me.world - Gear.world(Vector2.from_angle(turn) * 40.0), 24)
		hero.kick(6.0)
	if at < 0.3:
		me.world = S.map.slide(me.world, 0.5, -Gear.world(Vector2.from_angle(turn)).normalized() * 5.0 * dt)
	if ct >= 0.53 and clip == "over":
		play("lies")
	if clip == "lies" and at >= OVER_FOR - 0.5:
		play("up")
	if clip == "up" and ct >= 0.93:
		done(0.6)


## THE LAST FIFTH BEGINS: he hangs back with all he has, and tears it out of their hold.
func _rip(dt: float) -> void:
	if ct < 1.0:
		me.world -= Gear.world(Vector2.from_angle(turn)) * 0.5 * dt
		if randf() < 0.5:
			dust(me.world, 2)
	if now(0.3, dt) or now(0.62, dt):
		gear.ring(8.0, 70.0)
		low("chain_snap", -2.0, 0.5)
		hero.kick(3.0)
	if ct >= 0.97 and not hit:
		hit = true
		gear.closed = 0.0
		taut["loose"] = clock
		var root = taut.get("root")
		if root != null and is_instance_valid(root) and not root.dead:
			root.h2.sink()
		S.leaves(blade_at(22), 40)
		low("break_wood", 3.0, 0.8)
		low("princess_vine", 2.0, 0.6)
		low("anvil", 2.0, 0.6)
		gear.ring(14.0, 50.0)
		hero.kick(9.0)
		me.mgr.fx.hold_for(0.1)
	if ct >= 1.8:
		alone = true
		phase = 3
		done(0.7)


func _furrows() -> void:
	_furrow.append([me.world, clock])
	if _furrow.size() > 90:
		_furrow.pop_front()
	if randf() < 0.8:
		dust(me.world, 2)


# ------------------------------------------------------------------------------------------------ HIS PICTURE

func info_(c: String) -> Dictionary:
	return Gear.info()["clips"][c]


func _pic(c: String, t: float) -> int:
	var P: Array = info_(c)["pics"]
	var i := P.size() - 1
	while i > 0 and float(P[i]) > t + 0.004:
		i -= 1
	return i


func _time(c: String) -> float:
	var C := info_(c)
	return fmod(ct, float(C["long"])) if C["loop"] else minf(ct, float(C["long"]))


func _q(c: String, t: float) -> Array:
	var L: Array = info_(c)["saw"]
	var f := clampf(t * 30.0, 0.0, L.size() - 1.0)
	var i := int(f)
	var a: Array = L[i]
	var b: Array = L[mini(i + 1, L.size() - 1)]
	var o: Array = []
	for k in 7:
		o.append(lerpf(a[k], b[k], f - i))
	return o


## His saw laid out as he stands this moment.
func lay_now(dt: float) -> void:
	var t := _time(clip)
	var C := info_(clip)
	var i := _pic(clip, t)
	var g: Array = C["grip"][i]
	var a := side * PI / 4.0
	var hand := Vector3(cos(a) * float(g[0]) + sin(a) * float(g[1]), sin(a) * float(g[0]) - cos(a) * float(g[1]), g[2])
	if clip in ["set", "saw", "bind", "haul", "jerked", "taken"]:
		# (through the wood: level at the cut's own height, whatever his hands do)
		var d := cos(a)
		var z: float = float(S.G["cut"]) + 8.0
		var hold := smoothstep(0.2, 0.6, ct) if clip == "set" else 1.0
		var to := Vector3(signf(d) * 330.0, hand.y * 0.4, z)
		if hold >= 1.0:
			gear.taut(hand, to, dt, 200.0)
			return
		var q0 := _q(clip, t)
		gear.lay(hand, a, q0, dt, true)
		return
	if act == "arrive":
		# (through the trunk toward us, level; as he takes it up, his own again)
		hand.y += arr
		var up := smoothstep(0.0, 0.3, ct) if clip == "shoulder" else 0.0
		if up <= 0.0:
			gear.taut(hand, Vector3(hand.x * 0.4, hand.y + 300.0, float(S.G["cut"]) + 8.0), dt, 0.0)
			return
	if act in ["taut", "taken", "rip"] and taut.has("A") and not (act == "rip" and hit) and (taut.get("b", 1.0) > 0.0):
		var p := Gear.plane(taut["A"]) - Gear.plane(me.world)
		var to := Vector3(p.x, p.y, 60.0)
		var b: float = taut.get("b", 1.0) if act == "taken" else 1.0
		var w: float = (1.0 - float(taut.get("k", 1.0))) if act == "taken" else 0.0
		var d := to - hand
		gear.lay(hand, Vector2(d.x, d.y).angle(), [0.0, lerpf(40.0, 0.0, b) + 6.0 * w, 14.0 * w * sin(clock * 5.0), lerpf(-70.0, 0.0, b) - 14.0 * w, -52.0, 0.0, 2.0 * w], dt)
		return
	gear.lay(hand, turn, _own_q if not _own_q.is_empty() else _q(clip, t), dt)


func _make(m) -> void:
	shade = Node2D.new()
	shade.draw.connect(_draw_shade)
	S._sh.add_child(shade)
	back = Node2D.new()
	body = Node2D.new()
	front = Node2D.new()
	ahead = Node2D.new()
	ahead_in = Node2D.new()
	ahead.add_child(ahead_in)
	body.material = Ink.mat("folk_foreman", Folk.LOOK)
	for q in [[back, H_back], [front, H_front], [ahead_in, H_ahead]]:
		q[0].material = Gear.mat()
		var h = q[1]
		var on: Node2D = q[0]
		on.draw.connect(func(): h.draw(on))
	body.draw.connect(_draw_body)
	m.add_child(back)
	m.add_child(body)
	m.add_child(front)
	m.move_child(back, 0)
	m.move_child(body, 1)
	m.move_child(front, 2)
	S.stands.add_child(ahead)
	m.tree_exiting.connect(func():
		if is_instance_valid(ahead):
			ahead.queue_free()
		if is_instance_valid(shade):
			shade.queue_free())


func shown(m) -> Dictionary:
	me = m
	var f := Engine.get_process_frames()
	if f == _frame:
		return {"hide": true}
	_frame = f
	if body == null:
		_make(m)
	var dt: float = m.get_process_delta_time()
	if m.dead:
		if not ended.is_empty():
			S.end_step(self, dt)
			if ended.get("hidden", false):
				_hide_all()
				return {"hide": true}
	elif m.state == "sleep":
		ct += dt
	if not posed.is_empty():
		clip = posed[0]
		ct = posed[1]
	paint(dt)
	return {"hide": true}


func _hide_all() -> void:
	body.visible = false
	shade.visible = false


func paint(dt: float) -> void:
	side = posmod(int(roundf(turn / (PI / 4.0))), 8)
	var C := info_(clip)
	if (C["sides"] as Array).size() < 8 and not (C["sides"] as Array).has(float(side)):
		side = int(C["sides"][0]) if (C["sides"] as Array).size() == 1 or absf(wrapf(turn, -PI, PI)) < PI * 0.5 else int(C["sides"][1])
	lay_now(dt)
	var i := _pic(clip, _time(clip))
	var key := [clip, i, side]
	if key != _was:
		_was = key
		body.queue_redraw()
	shade.queue_redraw()
	var held: bool = float(C["held"][i]) > 0.5 and not ended.get("free", false)
	var white: bool = me._flash > 0.0 and not me.dead
	var tone := Color(1.5, 1.5, 1.5) if white else (Color(0.62, 0.9, 1.25) if me.frozen_t > 0.0 and not me.dead else Color.WHITE)
	var k: float = S.dark_at(me.world)
	body.self_modulate = tone.lerp(Color(0.42, 0.38, 0.72), k * 1.5) if k > 0.0 and not white else tone
	body.self_modulate.a = ended.get("a", 1.0)
	H_back.clear()
	H_front.clear()
	H_ahead.clear()
	if held:
		var hy: float = (hero.position.y - me.position.y) * 2.0 if hero != null else 9999.0
		var sawing := clip in ["set", "saw", "bind", "tear"]
		var near := hy > 26.0 and not sawing
		var trunk: float = float(S.BEHIND) if act == "arrive" and clip != "shoulder" else -1.0
		var pick := func(p: Vector3):
			if trunk > 0.0:
				# (so much of it is in the wood; our side of it lies over the trunk)
				return H_ahead if p.y > trunk + float(S.G["big"]) * 0.9 else (null if p.y > trunk - float(S.G["big"]) * 0.8 else H_front)
			if near and p.y > hy + 4.0:
				return H_ahead
			return H_front if p.y > 6.0 or (sawing and p.y > -30.0) else H_back
		var e: Vector3 = gear.end()
		var eh = pick.call(e)
		var vines: bool = taut.has("A") and act in ["taut", "taken", "rip"] and not (act == "rip" and hit)
		gear.pieces(pick, sunk)
		gear.hands(eh)
		if vines:
			var p := Gear.plane(taut["A"]) - Gear.plane(me.world)
			var from: Vector3 = (gear._far[0]["cuff"] + gear._far[1]["cuff"]) * 0.5
			Gear.creepers(eh, from, Vector3(p.x, p.y, 6.0), taut["k"], clock, 1.0 if gear.closed > 0.5 else 0.5, 0, 5, true)
		elif taut.has("loose") and clock - float(taut["loose"]) < 0.8:
			# (let go: they fall back along the ground)
			var p := Gear.plane(taut["A"]) - Gear.plane(me.world)
			var u: float = (clock - float(taut["loose"])) / 0.8
			var d2 := Vector3(p.x, p.y, 4.0)
			Gear.creepers(eh, d2.lerp(e, 0.55 * (1.0 - u)), d2, 1.0, clock, 0.1, 0, 5)
	back.queue_redraw()
	front.queue_redraw()
	if hero != null:
		ahead.position = Vector2(me.position.x, (maxf(hero.position.y, me.position.y) + 0.5) if act != "arrive" else me.position.y + float(S.BEHIND) * 0.5 + 2.0)
		ahead_in.position = Vector2(0, me.position.y - ahead.position.y)
	ahead_in.queue_redraw()
	ahead.visible = me.visible
	# (steel does not flash: only he does)
	back.self_modulate = Color.WHITE if white else tone
	front.self_modulate = back.self_modulate
	ahead_in.self_modulate = back.self_modulate


func _draw_body() -> void:
	if _was.is_empty():
		return
	var L: Array = Gear.info()["at"].get("%s_%d_%d" % _was, [])
	var tex: Texture2D = Ink.sheet("folk_foreman" + str(info_(_was[0])["g"]))
	var i := 0
	while i < L.size():
		body.draw_texture_rect_region(tex, Rect2(L[i + 4], L[i + 5], L[i + 2], L[i + 3]), Rect2(L[i], L[i + 1], L[i + 2], L[i + 3]))
		i += 6


## His shade and the blade's on the ground; the furrows his heels ploughed.
func _draw_shade() -> void:
	var o: Vector2 = me.position
	for i in range(1, _furrow.size()):
		var a: Vector2 = Iso.to_screen(_furrow[i - 1][0].x, _furrow[i - 1][0].y)
		var b: Vector2 = Iso.to_screen(_furrow[i][0].x, _furrow[i][0].y)
		var old: float = clock - float(_furrow[i][1])
		var al := clampf((7.0 - old) / 2.0, 0.0, 1.0) * 0.6 if not me.dead else 0.8
		if a.distance_to(b) > 60.0 or al <= 0.0:
			continue
		var s := (b - a).orthogonal().normalized() * Vector2(1, 0.6)
		for q in [-1.0, 1.0]:
			shade.draw_line(a + s * q * 10.0, b + s * q * 10.0, Color(0.2, 0.08, 0.14, al), 6.0)
			shade.draw_line(a + s * q * 10.0 + Vector2(0, -4), b + s * q * 10.0 + Vector2(0, -4), Color(0.72, 0.46, 0.28, al), 2.0)
	if ended.get("hidden", false):
		return
	for r in [[46.0, 0.2], [34.0, 0.28]]:
		var y: float = -r[0] * 0.5
		while y < r[0] * 0.5:
			var w: float = roundf(r[0] * sqrt(maxf(0.0, 1.0 - pow(y / (r[0] * 0.5), 2.0))))
			shade.draw_rect(Rect2((o + Vector2(6.0 - w, y)).round(), Vector2(w * 2.0, 2)), Color(0.05, 0.03, 0.16, r[1]))
			y += 2.0
	if gear.line.size() > 1 and float(info_(_was[0])["held"][_was[1]]) > 0.5 and not ended.get("free", false):
		var P := PackedVector2Array()
		var Q := PackedVector2Array()
		for q in gear.line:
			var p: Vector3 = q[0]
			var c := o + Vector2(p.x + p.z * 0.42, p.y * 0.5 + p.z * 0.14)
			P.append(c + Vector2(0, -4))
			Q.append(c + Vector2(3, 4))
		for i in P.size() - 1:
			shade.draw_colored_polygon(PackedVector2Array([P[i], P[i + 1] + Vector2(0.5, 0), Q[i + 1] + Vector2(0.5, 0), Q[i]]) if absf(P[i].x - P[i + 1].x) > 2.0 else PackedVector2Array([P[i] + Vector2(-4, 0), P[i] + Vector2(4, 0), P[i + 1] + Vector2(4, 0), P[i + 1] + Vector2(-4, 0)]), Color(0.05, 0.03, 0.16, 0.34))


# ------------------------------------------------------------------------------------------------ HE FALLS

func died(_m) -> void:
	S.marks.clear()
	mark = null
	mark2 = null
	taut = {}
	gear.closed = 0.0
	_own_q = []
	open_t = 0.0
	for o in S.monsters.list.duplicate():
		if is_instance_valid(o) and not o.dead and o.kind == "camp_root":
			o.h2.sink()
	S.end_go(self)
