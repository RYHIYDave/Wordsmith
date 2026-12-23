## THE FIRE DJINN FOUGHT, by one who looks and by one who does not (check_djinn.gd --fight=careful|careless --cls=warrior|mage|ranger
## --seed=n; tools/djinn_fights.sh for all of them, a table; `--film=1` with the pictures and the sound). The hero is the one the game
## tries floor 23 with (main.gd trial_run), his life his own, no flask drunk. He walks, lunges and strikes as a hand on the glass has him do;
## the careful one knows of a blow what the stones tell, 0.4 s after they begin to; one blow in three he does not see at all.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ground := preload("res://scripts/djinn_ground.gd")
const Save := preload("res://scripts/save.gd")
const SEES := 0.4
const LATE := 3
const PACE := 200.0
var C
var D
var F
var hero
var main
var careful := true
var cls := "warrior"
var melee := true
var t := 0.0
var low_at := 1.0
var whole := 1.0
var by := {}
var taps := 0.0
var way_out := Vector2.ZERO
var lunges := 0
var doing := ""
var _lunged := -9.0


func at() -> Vector2:
	return Iso.to_screen(hero.world.x, hero.world.y)


func ready_hero() -> void:
	main.set_class(cls, true)
	Save.restore_run(main, main.trial_run(cls, 23))
	main.loot.derive()
	hero.life = hero.max_life
	hero.barrier = hero.max_barrier
	melee = cls == "warrior"


## Can he stand there?
func _free(p: Vector2) -> bool:
	var w := Iso.to_world(p)
	return main._monsters.map.walkable(int(floor(w.x)), int(floor(w.y))) and F.edge(p) < 0.94


func _bad(p: Vector2, list: Array, more := 24.0) -> bool:
	for q in list:
		if Ground.inside(q, p, more):
			return true
	return false


## THE CAREFUL ONE steps out of what is coming the shortest way; what he cannot walk out of he lunges out of.
func _dodge() -> bool:
	var all: Array = F.dangers().filter(func(q): return q["age"] > SEES and q["left"] < (-1.0 if _dreams(q) else 1.25))
	for f in D._street:
		if is_instance_valid(f["b"]) and f["b"].to > 0.0:
			all.append({"kind": 0, "at": f["b"].position, "r": 44.0, "left": 0.0, "age": 9.0, "small": true})
	var h := at()
	if not _bad(h, all):
		way_out = Vector2.ZERO
		return false
	var best := INF
	var to := Vector2.ZERO
	for i in 24:
		var a := i * TAU / 24.0
		var d := Vector2(cos(a), sin(a) / Ground.DEEP)
		var s := 20.0
		while s < 460.0 and _free(h + d * s) and _bad(h + d * s, all):
			s += 16.0
		if s >= 460.0 or not _free(h + d * s):
			continue
		var cost := s * (0.8 if way_out != Vector2.ZERO and way_out.dot(d.normalized()) > 0.9 else 1.0)
		if cost < best:
			best = cost
			to = d
	if to == Vector2.ZERO:
		to = (F.A + F.FREE_AT - h).normalized() * 0.5
		best = 200.0
	way_out = to.normalized()
	hero.auto_dir = way_out
	var left := 9.0
	for q in all:
		if not q.has("small") and Ground.inside(q, h, 10.0):
			left = minf(left, q["left"])
	if left < best / PACE and left > 0.06 and t - _lunged > 1.0 and hero.move_open(2) and hero.mana >= hero.mana_of(2):
		hero.auto_lunge = Iso.to_world(h + to * (best + 30.0))
		lunges += 1
		_lunged = t
	return true


## (one blow in three he looks elsewhere)
func _dreams(q: Dictionary) -> bool:
	if not q.has("late"):
		q["late"] = randi() % LATE == 0
	return q["late"]


## A jar whose water will come to the fire he stands in, or is coming out of: where to stand to break it that way.
func _jar():
	var b = F.door if F.st == "warn" else D.home_fire
	var to: Vector2 = F.A + D.HEAP if F.st == "call" else (b.position if b != null else Vector2.ZERO)
	if (b == null and F.st != "call") or not F.st in ["warn", "burst", "tell", "act", "open", "call"] or F._immune:
		return null
	var best = null
	var least := 330.0
	for j in F.jars:
		if int(j["prop"]["state"]) != 0:
			continue
		var o: Vector2 = (to - j["at"]) * Vector2(1, Ground.DEEP)
		if o.length() > 300.0:
			continue
		var from: Vector2 = j["at"] - o.normalized() * 56.0 / Vector2(1, Ground.DEEP)
		var far: float = at().distance_to(from)
		if far < least and _free(from):
			least = far
			best = {"j": j, "from": from}
	return best


func _go(p: Vector2, near := 14.0) -> bool:
	var o := p - at()
	if o.length() < near:
		return true
	var d := o.normalized()
	# (round what stands in the way)
	for turn in [0.0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]:
		if _free(at() + d.rotated(turn) * 34.0):
			d = d.rotated(turn)
			break
	hero.auto_dir = d
	return false


func _strike_at(p: Vector2) -> void:
	hero._turn((Iso.to_world(p) - hero.world).normalized())
	hero.auto_attack = true


func play(dt: float) -> void:
	hero.auto_dir = Vector2.ZERO
	hero.auto_attack = false
	hero.auto_whirl = false
	t += dt
	if F == null or F.over or hero.life <= 0.0:
		return
	doing = ""
	if careful and _dodge():
		doing = "dodge"
		# (a shooter strikes as he goes)
		return
	if careful:
		var j = _jar()
		if j != null:
			doing = "jar"
			if _go(j["from"], 16.0):
				_strike_at(j["j"]["at"])
			return
	var m = F.m
	var up: bool = D.body.visible and D.move != "sink"
	var his: Vector2 = D.position
	if F.st == "warn":
		his = F.door.position
	var o := (at() - his) * Vector2(1, Ground.DEEP)
	if F.ghost != null and F.ghost.body.visible and not careful and o.length() > F.hero_at().distance_to(F.ghost.position):
		his = F.ghost.position
		o = (at() - his) * Vector2(1, Ground.DEEP)
	if careful and F.st == "call":
		# (nothing of the hero's reaches him now: well clear of the lamp, and eyes on the strings)
		if o.length() < 250.0:
			_go(at() + o.normalized() * 60.0 / Vector2(1, Ground.DEEP), 4.0)
		return
	var want := 66.0 if melee else (250.0 if careful else 170.0)
	if o.length() > want + 16.0 and (melee or not up or o.length() > want + 120.0):
		var side := o.normalized() if o.length() > 1.0 else Vector2(0.3, 1)
		if side.y < 0.25:
			side = Vector2(side.x, 0.45).normalized()
		_go(his + side * want / Vector2(1, Ground.DEEP), 10.0)
	elif up:
		_strike_at(his)
		if melee and hero.move_open(1) and hero.mana > hero.mana_of(1) * 2.0 and int(t * 2.0) % 6 == 0:
			hero.auto_whirl = true


## (after the glass has been read, before he takes his step)
class Hand:
	extends Node
	var b

	func _process(dt: float) -> void:
		b.play(dt)


var _hand


func begin(c) -> void:
	C = c
	main = c.main
	hero = c.hero
	careful = main._arg("fight") != "careless"
	cls = main._arg("cls") if main._arg("cls") != "" else "warrior"
	seed(int(main._arg("seed")) if main._arg("seed") != "" else 1)
	ready_hero()


func run(c) -> void:
	D = c.D
	F = c.P.F
	whole = hero.max_life + hero.max_barrier
	hero.unhurt = false
	# (from the desert's door the whole way is asked after, to his end and home: a fall there only knocks the wind out of the hero)
	hero.practice = main._arg("only") == "desert"
	main.loot.points = 0
	hero.walked = 9999.0
	main.loot.taught = true
	var Talents = load("res://scripts/talents.gd")
	for i in 40:
		for tl in Talents.tree(cls)["talents"]:
			if Talents.ported(cls, tl["id"]) and not hero.talents.has(tl["id"]) and Talents.take_problem(cls, main.loot.talent_level(), hero.talents, tl["id"]) == "":
				hero.talents.append(tl["id"])
				break
	hero.talents_changed()
	_hand = Hand.new()
	_hand.b = self
	_hand.process_priority = -50
	main.add_child(_hand)
	hero.blow_log = []
	var film: bool = main._arg("film") == "1"
	if film:
		DirAccess.make_dir_recursive_absolute(C.dir + "/film")
		RenderingServer.frame_post_draw.connect(_keep)
		# (his first moments in the lamp are cut)
		print("DJINN FILM FROM %d" % (Engine.get_process_frames() + 10))
	var end := -1.0
	var taken := 0.0
	var kept := 1.0
	var life0: float = hero.max_life
	while t < 230.0:
		if OS.get_environment("DJINN_TRACE") == "2" and int(t * 3.0) != int((t - 0.0334) * 3.0):
			print("DJINN bot %.1f at %s he %s %s %s life %d; dir %s strike %s act %s doing %s mana %d" % [t, (at() - F.A).round(), F.st, D.move, (D.position - F.A).round(), F.m.life, hero.auto_dir.snapped(Vector2(0.1, 0.1)), hero.auto_attack, hero._act, doing, hero.mana])
		for q in hero.blow_log:
			var share: float = (float(q.get("dmg", 0.0)) + float(q.get("barrier", 0.0))) / whole
			if share <= 0.0:
				continue
			var k := "%d" % roundi(share * 100.0)
			by[k] = by.get(k, 0) + 1
			taken += share
		hero.blow_log = []
		if not F.over:
			kept = clampf(hero.life / life0, 0.0, 1.0)
			low_at = minf(low_at, kept)
		if hero.life <= 0.0 or not hero.alive:
			end = t
			break
		if F.over and end < 0.0:
			end = t
			print("DJINN his end begins at %.1f s" % t)
			if not film and main._arg("only") != "desert":
				break
		if F.left:
			break
		await main.get_tree().process_frame
	if film:
		for i in 15:
			await main.get_tree().process_frame
		RenderingServer.frame_post_draw.disconnect(_keep)
		print("DJINN FILM TO %d" % Engine.get_process_frames())
	print("DJINN FIGHT | %s | %s | %s | %.0f s | life kept %d%% (least %d%%) | blows took %d%% of the whole | he had %d%% left | phase %d | low %d x | %s | shares %s | lunges %d | hero %d+%d" % [cls, "careful" if careful else "careless",
		"WON" if F.over else ("fell" if hero.life <= 0.0 or not hero.alive else "no end"), end if end > 0.0 else t, roundi(kept * 100.0), roundi(low_at * 100.0), roundi(taken * 100.0), roundi(100.0 * F.m.life / F.m.max_life),
		F.phase, F.low_n, str(F.tally), str(by), lunges, hero.max_life, hero.max_barrier])


func _keep() -> void:
	main.get_viewport().get_texture().get_image().save_jpg(C.dir + "/film/f%06d.jpg" % Engine.get_process_frames(), 0.96)
