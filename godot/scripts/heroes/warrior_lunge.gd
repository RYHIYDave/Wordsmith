## THE WARRIOR'S NEW SWIPE+HOLD MOVE: THE LUNGE (aimed.gd; the doc "Swipe+hold moves: a proposal"; his words, 13 Dec 2026: “lunge for
## the warrior where you stand in place with the sword couched charging then shooting forward in a lunge”, “you can just called the
## sword one LUNGE”, “These should have a pretty substantial cooldown.”). The greatsword's; his pictures src/art/warrior_lunge2.ts,
## baked by tools/godot_bake_aimed.ts into assets/heroes/aimed-warrior.*.
##   THE COUCH (held): he plants his feet and couches the sword at his hip, its point along the aim; the thumb turns him where he
##     stands (no walking). Three steps, at 0.8, 1.6 and 2.4 s (aimed.gd STEPS), each a flash, a tick, and him glowing brighter.
##     Braced: nothing knocks him back (hero.gd knock), but he can be hurt. Held 4 s, it lets go by itself. Grabbed or frozen, it is
##     broken off, and spent.
##   THE DRIVE (let go): along the aim 3, 5 or 7 tiles by step (let go before the first, a short stab 2 tiles), in 0.25 s, untouchable,
##     a wall stopping him short; every enemy on his line run through once, for 150%, 250% or 400% of his swipe move's blow (100% for
##     the stab); at full charge each is also thrown aside and Staggered. He skids to a stop, the point held out, and winds down.
##   Its wait: 15 s from when he lets go; its mana his swipe move's. Its words where the swipe move's are: TWIN a cyan after-image down
##     the same line just behind him, at half; OF ECHOES the whole line struck again a moment later, weaker.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Aimed := preload("res://scripts/aimed.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")

const LUNGE2 := {"far": [2.0, 3.0, 5.0, 7.0], "dmg": [1.0, 1.5, 2.5, 4.0], "secs": [0.15, 0.25, 0.25, 0.25], "reach": 0.75,
	"cooldown": 15.0, "skid": 0.3, "turn": 9.0, "twin": 0.5, "twin_after": 0.12, "echo_after": 0.35, "throw": 1.2}
## (its pictures: the aimed-warrior group's lists)
const COUCH_IN := 0
const COUCH_HOLD := 1
const DRIVE := 2
const DRIVE_END := 3
const GHOST_EVERY := 0.035
const GHOST_LIFE := 0.26

var h
var art: BakedHero = null
## (what he is doing: "" nothing, "couch", "drive", "end" (the skid, his own still), and how long; the charge's steps)
var st := ""
var t := 0.0
var steps := 0
var dir := Vector2(1, 0)
## (the drive: {from, to, dur, step, hit: []}; the frame of his end's pictures, shown while he stands after it)
var mv := {}
var end_t := -1.0
## (what is drawn with it: after-images, flashes at each step, the streak of the drive, dust gathering)
var ghosts: Array = []
var flashes: Array = []
var streaks: Array = []
var motes: Array = []
var _ghost_in := 0.0
var fx: Node2D
## (for the checks: how many, the last's step and how far)
var lunges := 0
var last_step := -1
var last_from := Vector2.ZERO
var last_to := Vector2.ZERO
var last_hits := 0


func _init(hero) -> void:
	h = hero


func pictures() -> BakedHero:
	if art == null and FileAccess.file_exists("res://assets/heroes/aimed-warrior.json"):
		art = BakedHero.new("res://assets/heroes", "aimed-warrior", "dungeon")
	return art


## Whether it holds him now (the couch, the drive, the skid).
func active() -> bool:
	return st != ""


func couched() -> bool:
	return st == "couch"


func stop() -> void:
	st = ""
	mv = {}
	end_t = -1.0
	ghosts = []
	flashes = []
	streaks = []
	motes = []
	if fx != null:
		fx.queue_redraw()


## A step of it (hero.gd _process, before his own moves): a hold begun, the couch, the drive, the skid. True while it is all he does.
func step(dt: float, hooked: bool) -> bool:
	_age(dt)
	var hold = h.aim_hold
	if st == "" and hold.began:
		hold.began = false
		if _can(hooked):
			_begin(hold.dir)
	if end_t >= 0.0:
		end_t += dt
	match st:
		"couch":
			t += dt
			if hooked or not h.alive or h.frozen_t > 0.0:
				# (held or frozen: it is broken off, and spent)
				_spend()
				_finish()
				return false
			if hold.src != "":
				dir = hold.dir
			_turn_to(dir, dt)
			var n: int = Aimed.step_of(t)
			if n > steps:
				steps = n
				_step_reached(n)
			_gather(dt)
			# (ONE HAND: its thumb already lifted, let go by itself at the second step)
			if hold.src == "onehand" and steps >= 2:
				hold.let_go()
			if not hold.held or t >= Aimed.LONGEST:
				_let_go()
			return true
		"drive":
			_drive(dt)
			return true
		"end":
			t += dt
			if t >= float(LUNGE2["skid"]):
				st = ""
				end_t = 0.0
				return false
			return true
	return false


func _can(hooked: bool) -> bool:
	if not h.alive or h.scene_pace > 0.0 or hooked or h._riding or h._act == "lunge":
		return false
	if not h.move_open(2):
		return false
	if h._lunge_cd > 0.0:
		return false
	if h.mana < h.mana_of(2):
		h.no_mana()
		return false
	return true


func _begin(d: Vector2) -> void:
	# (what it breaks off: the attack he is making, as his swipe move always has: hero.gd _begin_lunge)
	if h._act == "strike" and not h._landed:
		h._last_swing = -10.0
	if h._act == "whirl" and not h._landed and h._spun >= 0.0:
		h._end_channel(true)
	h._end_act()
	h._combo_next = false
	h._landing = false
	st = "couch"
	t = 0.0
	steps = 0
	end_t = -1.0
	dir = d.normalized() if d.length() > 0.001 else h.face
	h._turn(dir)
	h.sfx.play("swing", -12.0)
	h._tell({"t": "aimed", "what": "couch", "x": h.world.x, "y": h.world.y, "dx": dir.x, "dy": dir.y})


## The thumb's way: he turns to it where he stands, quickly but not at once.
func _turn_to(want: Vector2, dt: float) -> void:
	var fc: Vector2 = h.face
	var a: float = fc.angle()
	var b: float = want.angle()
	var d: float = wrapf(b - a, -PI, PI)
	var most: float = float(LUNGE2["turn"]) * dt
	var na: float = a + clampf(d, -most, most)
	h._turn(Vector2(cos(na), sin(na)))


func _step_reached(n: int) -> void:
	flashes.append({"age": 0.0, "n": n})
	h.sfx.play("hit", -14.0 + 2.0 * n)
	h._tell({"t": "aimed", "what": "step", "n": n})


## (dust drawn in toward his feet as he gathers, more with each step)
func _gather(dt: float) -> void:
	if randf() < dt * (6.0 + 6.0 * steps):
		var a := randf() * TAU
		motes.append({"a": a, "r": 1.4 + randf() * 0.6, "age": 0.0})


## How far he would go, and where he would stop, let go now (for the aim's line, and the drive).
func reach_of(n: int) -> float:
	return float(LUNGE2["far"][n])


func end_of(from: Vector2, d: Vector2, far: float) -> Vector2:
	var end := from
	var go := 0.0
	while go + 0.15 <= far + 0.001:
		var nx: Vector2 = end + d * 0.15
		if not h._clear(nx.x, nx.y):
			break
		end = nx
		go += 0.15
	return end


func _spend() -> void:
	var cd: float = float(LUNGE2["cooldown"])
	h._lunge_cd = cd
	h._lunge_full = cd
	h.mana -= h.mana_of(2)


func _let_go() -> void:
	var n := steps
	var from: Vector2 = h.world
	var to := end_of(from, dir, reach_of(n))
	_spend()
	h.uses[2] += 1
	st = "drive"
	t = 0.0
	mv = {"from": from, "to": to, "dur": float(LUNGE2["secs"][n]), "step": n, "hit": [], "dir": dir}
	_ghost_in = 0.0
	lunges += 1
	last_step = n
	last_from = from
	last_to = to
	last_hits = 0
	h._turn(dir)
	h.sfx.play("dodge", -4.0)
	h.sfx.play("lunge", -4.0 + float(n))
	h._shake = maxf(h._shake, 0.05 * float(n))
	# (its words told, and what a use of it gives him, as the swipe move's always were: hero.gd _begin_lunge)
	h._cast(2, "leap", from, dir)
	h._boons(2)
	h._time_word_sound(2)
	h._tell({"t": "aimed", "what": "drive", "n": n, "x": from.x, "y": from.y, "tx": to.x, "ty": to.y})
	streaks.append({"from": from, "to": to, "age": 0.0, "n": n})


func _drive(dt: float) -> void:
	t += dt
	var k := clampf(t / float(mv["dur"]), 0.0, 1.0)
	# (quick from the first, easing only at its very end)
	var e := 1.0 - pow(1.0 - k, 3.0)
	var was: Vector2 = h.world
	h.world = (mv["from"] as Vector2).lerp(mv["to"], e)
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.05)
	_ghost_in -= dt
	if _ghost_in <= 0.0:
		_ghost_in = GHOST_EVERY
		_keep_ghost()
	_run_through(was, h.world, mv["hit"], float(LUNGE2["dmg"][int(mv["step"])]), int(mv["step"]) == 3, false)
	if k >= 1.0:
		var n := int(mv["step"])
		st = "end"
		t = 0.0
		h.sfx.play("slam", -8.0)
		var r2: Dictionary = h.loadout.r(2)
		var line := [mv["from"], mv["to"]]
		# (TWIN: a cyan after-image of him down the same line just behind him, at half)
		if int(r2["count"]) > 1:
			h._after(float(LUNGE2["twin_after"]), func() -> void: _strike_line(line[0], line[1], float(LUNGE2["dmg"][n]) * float(LUNGE2["twin"]), false))
		# (OF ECHOES: the line struck again a moment later, weaker)
		if float(r2["echo"]) > 0.0:
			h._after(float(LUNGE2["echo_after"]), func() -> void: _strike_line(line[0], line[1], float(LUNGE2["dmg"][n]) * float(h.loadout.r(2)["echo"]), false))


## Every enemy within reach of the stretch he has gone this frame (from `a` to `b`: a slow frame may carry him tiles at once), not
## yet struck by this drive, run through.
func _run_through(a: Vector2, b: Vector2, hit: Array, k: float, full: bool, quiet: bool) -> void:
	if h.monsters == null:
		return
	var r2: Dictionary = h.loadout.r(2)
	for m in h.monsters.list:
		if not _hittable(m) or hit.has(m.id):
			continue
		var p: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, a, b)
		if m.world.distance_to(p) > m.r + float(LUNGE2["reach"]):
			continue
		hit.append(m.id)
		_strike(m, float(r2["count_dmg"]) * k * Aimed.of_tap(h), full, hit.size() > 1 or quiet)


func _strike(m, frac: float, full: bool, quiet: bool) -> void:
	h.hit_monster(m, 2, frac, quiet)
	last_hits += 1
	if last_hits == 1:
		h._landed_on(2)
	h.sfx.play("hit", -4.0)
	if full and not m.dead and not m.boss:
		var d: Vector2 = mv["dir"] if mv.has("dir") else dir
		var side := Vector2(-d.y, d.x)
		if (m.world - h.world).dot(side) < 0.0:
			side = -side
		m.throw_from(m.world - side, float(LUNGE2["throw"]))
		m.stagger_from(h.world)


## Down a line already run (Twin's after-image, of Echoes): every enemy within reach of it struck once more.
func _strike_line(a: Vector2, b: Vector2, k: float, full: bool) -> void:
	if h.monsters == null:
		return
	streaks.append({"from": a, "to": b, "age": 0.0, "n": 0, "echo": true})
	var r2: Dictionary = h.loadout.r(2)
	var n := 0
	for m in h.monsters.list:
		if not _hittable(m):
			continue
		var p: Vector2 = Geometry2D.get_closest_point_to_segment(m.world, a, b)
		if p.distance_to(m.world) > m.r + float(LUNGE2["reach"]):
			continue
		h.hit_monster(m, 2, float(r2["count_dmg"]) * k * Aimed.of_tap(h), n > 0)
		n += 1
	if n > 0:
		h.sfx.play("hit", -8.0)


func _hittable(m) -> bool:
	return is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and not h.monsters.shut_in(m)


func _finish() -> void:
	st = ""
	t = 0.0
	mv = {}


func _keep_ghost() -> void:
	var s: Sprite2D = h._sprite
	if s == null or s.texture == null:
		return
	ghosts.append({"world": h.world, "tex": s.texture, "off": s.offset, "scale": s.scale, "age": 0.0})


func _age(dt: float) -> void:
	for g in ghosts:
		g["age"] = float(g["age"]) + dt
	ghosts = ghosts.filter(func(g): return float(g["age"]) < GHOST_LIFE)
	for f in flashes:
		f["age"] = float(f["age"]) + dt
	flashes = flashes.filter(func(f): return float(f["age"]) < 0.3)
	for s in streaks:
		s["age"] = float(s["age"]) + dt
	streaks = streaks.filter(func(s): return float(s["age"]) < 0.45)
	for m in motes:
		m["age"] = float(m["age"]) + dt
	motes = motes.filter(func(m): return float(m["age"]) < 0.5)
	if st != "couch":
		motes = []
	if fx != null:
		fx.queue_redraw()


## The picture he is shown in while it holds him, or after it while he stands (hero.gd _show): {} for his own.
func frame(side: int) -> Dictionary:
	var a := pictures()
	if a == null:
		return {}
	var list := -1
	var i := 0
	match st:
		"couch":
			var nin := a.count(side, COUCH_IN)
			if t < float(nin) / 30.0:
				list = COUCH_IN
				i = int(t * 30.0)
			else:
				list = COUCH_HOLD
				i = int((t - float(nin) / 30.0) * 30.0) % maxi(1, a.count(side, COUCH_HOLD))
		"drive":
			list = DRIVE
			i = int(clampf(t / float(mv["dur"]), 0.0, 0.999) * a.count(side, DRIVE))
		"end":
			list = DRIVE_END
			i = int(t * 30.0)
		_:
			if end_t >= 0.0:
				list = DRIVE_END
				i = int((end_t + float(LUNGE2["skid"])) * 30.0)
				if i >= a.count(side, DRIVE_END):
					end_t = -1.0
					return {}
	if list < 0:
		return {}
	var n := a.count(side, list)
	if n == 0:
		return {}
	return a.frame(side, list, clampi(i, 0, n - 1))


## How bright he glows as he gathers (0 to 1), for the glow over his picture (hero.gd).
func glow() -> float:
	if st != "couch":
		return 0.0
	var pulse := 0.5 + 0.5 * sin(t * (10.0 + 6.0 * steps))
	return (0.08 + 0.11 * steps) * (0.75 + 0.25 * pulse)


## The node that draws what goes with it under him (hero.gd: made once).
func make_fx() -> Node2D:
	if fx == null:
		fx = _Fx.new()
		fx.L = self
		h.add_child(fx)
		h.move_child(fx, 0)
	return fx


class _Fx extends Node2D:
	var L

	func _draw() -> void:
		var h = L.h
		var here: Vector2 = h.position
		var C: Color = Aimed.CYAN
		# (THE AIM: a line on the floor from his feet along his aim, as far as he would go let go now, brighter at each step;
		# a ring at its end; the further steps' reaches marked on along it, faint)
		if L.st == "couch":
			var n: int = L.steps
			var far: float = L.reach_of(n)
			var end: Vector2 = L.end_of(h.world, L.dir, far)
			var a := Iso.to_screen(h.world.x, h.world.y) - here
			var b := Iso.to_screen(end.x, end.y) - here
			var al := 0.45 + 0.15 * n
			draw_line(a, b, Color(0.02, 0.04, 0.08, 0.5), 7.0)
			var segs := 14
			for i in segs:
				if i % 2 == 1:
					continue
				draw_line(a.lerp(b, float(i) / segs), a.lerp(b, float(i + 1) / segs), Color(C.r, C.g, C.b, al), 3.0 + n)
			for k in range(n + 1, 4):
				var q: Vector2 = Iso.to_screen(h.world.x + L.dir.x * L.reach_of(k), h.world.y + L.dir.y * L.reach_of(k)) - here
				draw_set_transform(q, 0.0, Vector2(1.0, 0.5))
				draw_arc(Vector2.ZERO, 6.0, 0.0, TAU, 16, Color(C.r, C.g, C.b, 0.25), 2.0)
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			draw_set_transform(b, 0.0, Vector2(1.0, 0.5))
			draw_arc(Vector2.ZERO, 12.0 + 2.0 * n, 0.0, TAU, 24, Color(C.r, C.g, C.b, al + 0.2), 3.0)
			draw_circle(Vector2.ZERO, 4.0, Color(1, 1, 1, 0.5 + 0.15 * n))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			# (the steps reached: three pips by his feet)
			for k in 3:
				var p := a + Vector2(-14.0 + 14.0 * k, 16.0)
				draw_circle(p, 3.5, Color(0.02, 0.04, 0.08, 0.6))
				if k < n:
					draw_circle(p, 2.5, C)
			# (dust drawn in toward his feet)
			for m in L.motes:
				var k: float = float(m["age"]) / 0.5
				var rr: float = float(m["r"]) * (1.0 - k)
				var w: Vector2 = h.world + Vector2(cos(m["a"]), sin(m["a"])) * rr
				var q: Vector2 = Iso.to_screen(w.x, w.y) - here + Vector2(0, -2.0 * k)
				draw_rect(Rect2(q - Vector2(1.5, 1.5), Vector2(3, 3)), Color(0.66, 0.62, 0.55, 0.8 * (1.0 - k)))
		# (each step reached: a ring of cyan bursting out round his feet)
		for f in L.flashes:
			var k: float = float(f["age"]) / 0.3
			var at := Vector2(0, -float(h._lift))
			draw_set_transform(at, 0.0, Vector2(1.0, 0.5))
			draw_arc(Vector2.ZERO, 12.0 + 30.0 * k + 6.0 * float(f["n"]), 0.0, TAU, 36, Color(C.r, C.g, C.b, 0.9 * (1.0 - k)), 3.0)
			draw_arc(Vector2.ZERO, 8.0 + 18.0 * k, 0.0, TAU, 28, Color(1, 1, 1, 0.6 * (1.0 - k)), 2.0)
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		# (THE DRIVE: a streak of cyan down the line he ran, fading)
		for s in L.streaks:
			var k: float = float(s["age"]) / 0.45
			var a: Vector2 = Iso.to_screen(s["from"].x, s["from"].y) - here + Vector2(0, -22)
			var b: Vector2 = Iso.to_screen(s["to"].x, s["to"].y) - here + Vector2(0, -22)
			var w: float = (2.0 + 2.0 * float(s["n"])) * (1.0 - k)
			var col := Color(C.r, C.g, C.b, (0.55 if s.has("echo") else 0.8) * (1.0 - k))
			draw_line(a, b, col, w + 3.0)
			draw_line(a, b, Color(1, 1, 1, 0.7 * (1.0 - k)), maxf(1.0, w * 0.4))
		# (his after-images down it)
		for g in L.ghosts:
			var al := 0.5 * (1.0 - float(g["age"]) / GHOST_LIFE)
			var at: Vector2 = Iso.to_screen(g["world"].x, g["world"].y) - here
			draw_set_transform(at, 0.0, g["scale"])
			draw_texture(g["tex"], g["off"], Color(C.r, C.g, C.b, al))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
