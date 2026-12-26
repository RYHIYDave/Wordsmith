## THE ONE WHO FIGHTS FROM FAR, ONE HAND FOR EVERY BOSS, AND WHAT IS SEEN OF THE FIGHT MEANWHILE. Laid over any boss's own check (`--only=headsmanfight`,
## `stokeranew`, `ratkingdeadly` ...: tools/ranged_runs.sh): that check sets the fight up, seeds it and ends it as it always did; this only takes the hero's
## thumbs from it, after it and before the hero (`_process`), and writes down what happens (`Late`).
##   `--rangedhand=far`    he keeps SIX TO EIGHT TILES off, shoots whenever the way is clear, runs when the boss comes, rolls out of what is thrown, never walks in.
##                         What is coming he reads from the reader each fight already has (EYES), 0.25 to 0.55 s after it shows.
##   `--rangedhand=watch`  the check's own hand plays; only the writing down (the same numbers for the run up close)
##   `--rangedhand=stand`  he is set down at one spot of the hall after another, `--standsecs=14` each, and only shoots: is there a spot where nothing reaches him?
##                         `--share=0.5`: the boss held at that much of his life
##   `--rangedhand=still`  as `far`, unhurt, and a picture of each move that strikes a place on the floor at half its warning (WARNS): <shots>/still_<boss>_<move>_<n>.png
## A line a fight, RANGED {json}: how long, falls, the worst blow; each move with how far off he was, whether it reached him, made him move, brought the boss nearer;
## the longest walk in vain; who was out of the picture; the shots that were stopped, and where.
extends Node

const Iso := preload("res://scripts/iso.gd")
const PACE := 4.6

var M
var h
var how := "far"
var dir := ""
var boss = null
var R = null
var kind := ""
var E = null            # the check whose reader of dangers is used
var P = null            # (a boss profile's reader: the dangers it keeps)
var dangers: Array = []
var B := {}             # what is written down of this fight
var t := 0.0
var on := false
var late: Node
var _home := Vector2.ZERO
var _room := Rect2()

## What each move is called in the table: [name of the act, name in the table] ("" : no move of his, or a part of another)
const NAMES := {
	"headsman": {"strokeD": "stroke", "dashL": "dart", "dashR": "dart", "run": "leap", "spring": "leap", "cast": "axe", "chase": "axe", "claw": "axe", "reach": "axe", "caught": "", "miss": "", "home": "", "stuck": "", "kick": "heads",
		"sit": "hone", "under": "", "bit": "", "goto": ""},
	"unfinished": {"back": "backhand", "goto": "", "crash": "", "breakP": "", "breakH": "", "breakD": "", "set": "shove", "hurl": "block", "both": "two hands", "take": "shelter"},
	"chained": {"caught": "", "yank": "", "bound": "", "sat": "", "towed": "tow", "round": "round the post", "cage": "cage breaks", "tear": "tears loose"},
	"warden": {"pinned": "", "fling": "chain", "irons": "bars", "beats": "prisoners"},
	"ratking": {"": "", "away": "", "tumbled": "", "washed": ""},
	"moth": {"hover": "", "prowl": "", "stab": "foreleg", "gstab": "foreleg", "away": "", "round": "", "stuck": "", "dazed": "", "dazzled": "", "tolamp": "", "drink": "", "drop": "", "spin": "", "burst": "", "last": "", "reel": "tongue", "coil": "tongue",
		"cling": "clap", "perch": "clap", "claw": "clap", "over": "legs", "lurk": "swarm", "burstout": "swarm", "torise": "eyes", "dive": "eyes", "catch": "rush", "tumble": "rush"},
	"stoker": {"crash": "", "cough": "", "settle": ""},
	"amalgam": {"burst": "beast"},
	"queen": {"home": ""}, "stag": {"stare": ""}, "gking": {"climb": ""},
	"princess": {"gone": "", "rise": "hush", "hush": "hush"},
}
## What he is at while he only goes after the hero.
const WALKS := {"moth": ["hover", "prowl", "round", "tolamp"], "ratking": ["away"], "headsman": ["goto"], "unfinished": ["goto"]}
## Moves that strike a place on the floor: [the act, seconds from the sign's first to the blow], for the pictures at half their warning.
const WARNS := {
	"warden": {"slam": [0.1, 0.75], "side": [0.1, 0.72], "fling": [0.1, 0.8], "irons": [0.1, 0.8]},
	"headsman": {"stroke": [0.0, 0.76], "strokeD": [0.0, 0.74], "leap": [0.0, 0.66], "neck": [0.3, 1.0], "chase": [0.0, 0.8]},
	"stoker": {"slam": [0.0, 0.7], "swipes": [0.1, 0.74], "spin": [0.4, 1.3], "engine": [0.1, 0.8], "blowout": [0.2, 1.3]},
	"chained": {"lash": [0.1, 0.75], "charge": [0.0, 0.6], "round": [0.0, 0.8], "sweep": [0.2, 1.4], "maul": [0.0, 0.46], "slam": [0.3, 0.98], "towed": [0.1, 0.9]},
	"amalgam": {"fan": [0.1, 1.07], "rain": [1.47, 2.6], "floorArms": [1.33, 2.13], "devour": [0.5, 1.27]},
	"unfinished": {"back": [0.0, 0.72], "hurl": [0.6, 1.44], "both": [0.3, 1.4], "shove": [0.0, 0.62], "wedge": [0.42, 1.12], "stomp": [0.2, 0.92], "skim": [0.2, 1.04], "hand": [0.0, 0.5], "take": [0.8, 1.84]},
	"queen": {"rake": [0.1, 1.07], "gust": [0.1, 1.07], "drop": [0.95, 3.2]},
	"stag": {"gore": [0.1, 0.9], "charge": [0.2, 1.0], "close": [0.0, 1.4]},
	"ratking": {"string": [0.0, 0.66], "shake": [0.0, 0.6], "roll": [0.0, 1.0], "tower": [0.0, 1.65], "river": [0.0, 1.0], "star": [1.0, 2.95]},
	"princess": {"spear": [0.0, 0.3], "lash": [0.0, 0.8], "burst": [0.1, 1.0], "arrow": [1.0, 2.6], "carry": [0.3, 1.6], "gone": [0.5, 1.4], "leap": [0.2, 1.2], "ride": [0.2, 1.2]},
	"gking": {"charge": [0.0, 0.8], "decree": [1.33, 2.6], "weight": [0.6, 2.9], "curtains": [0.1, 1.1]},
	"moth": {"stab": [0.0, 0.55], "gstab": [0.0, 0.55], "over": [0.2, 1.2], "legs": [0.0, 0.3], "pass": [0.0, 0.8], "cling": [0.1, 1.0], "coil": [0.1, 0.5], "tongue": [0.0, 0.4], "swarm": [0.5, 1.5], "rush": [0.0, 0.6], "eyes": [0.3, 1.4], "shake": [0.2, 1.0], "burstout": [0.0, 0.4]},
}
## The threat-readers the fights' own checks have: [the check, how many seconds ahead it is asked].
const EYES := {"stoker": ["check_stoker_anew", 0.6], "stag": ["check_stag_anew", 0.6], "queen": ["check_queen_anew", 0.7], "gking": ["check_gking_anew", 0.6],
	"ratking": ["check_ratking_fight", 0.8], "moth": ["check_moth_fight", 0.75], "headsman": ["check_headsman_fight", 0.0], "unfinished": ["check_unfinished_fight", 0.0]}


func _init() -> void:
	process_priority = -5000


func begin(main, hero, mode: String, d: String) -> void:
	M = main
	h = hero
	how = mode
	dir = d
	late = Late.new()
	late.H = self
	late.process_priority = 5000
	add_child(late)


class Late extends Node:
	var H

	func _process(dt: float) -> void:
		H.after(dt)


# --- whose fight it is ---

func _find():
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and (NAMES.has(str(m.kind)) or str(m.kind) in ["stoker"]) and (m.boss or str(m.kind) == "stoker"):
			if M._arg("rangedboss") != "" and str(m.kind) != M._arg("rangedboss"):
				continue
			best = m
	return best


func _start(b) -> void:
	boss = b
	h = M.hero
	R = b.h2
	kind = str(b.kind)
	on = true
	t = 0.0
	_home = b.world
	_room = Rect2()
	for r in M.map.rooms:
		if str(r["kind"]) == "boss" and Rect2(r["x"], r["y"], r["w"], r["h"]).grow(1.0).has_point(b.world):
			_room = Rect2(r["x"], r["y"], r["w"], r["h"])
	if kind == "stoker":
		var A: Dictionary = M.map.arena["room"]
		_room = Rect2(A["x"], A["y"], A["w"], A["h"])
	E = null
	P = null
	dangers = []
	if EYES.has(kind):
		E = load("res://scripts/%s.gd" % EYES[kind][0]).new()
		E.M = M
		E.h = h
		E.boss = b
		if kind == "headsman":
			E.rm = R.room
		if kind in ["ratking", "moth"]:
			E.F = R
			E.hand = "far" if kind == "ratking" else "middling"
			E.reach = 6.3
		if kind == "ratking":
			E.centre = _room.get_center()
		if kind == "moth":
			var T: Dictionary = M.map.land["tower"]["top"]
			E.top = Vector2(float(T["cx"]), float(T["cy"]))
			_home = E.top
	elif kind in ["warden", "amalgam", "princess"]:
		P = load("res://scripts/%s.gd" % ("check_princess_deadly" if kind == "princess" else "check_boss_profile")).new()
		P.M = M
		P.h = h
		P.kind = kind
		P._boss = b
	B = {"boss": kind, "cls": str(h.cls), "hand": how, "moves": [], "whole": h.max_life + h.max_barrier, "life": b.max_life, "blows": [], "falls": 0, "fell_at": [], "worst": 0.0, "worst_by": "",
		"d": {"n": 0, "sum": 0.0, "near": 0, "band": 0, "far": 0}, "pic": {"boss_out": 0.0, "boss_cut": 0.0, "hero_out": 0.0, "longest": 0.0, "at": 0.0, "unseen": 0.0, "unseen_longest": 0.0, "unseen_at": 0.0, "unseen_doing": {}}, "vain": {"longest": 0.0, "at": 0.0, "all": 0.0, "stands": 0.0},
		"shots": {"n": 0, "hit": 0, "spent": 0, "stopped": 0, "seen": 0, "at": []}, "blind": 0.0, "heat": {}, "awake": {}, "clear": 0.0, "gone": 0.0}
	_now = {}
	_walks = 0.0
	_stands = 0.0
	_outs = 0.0
	_shots = {}
	_was_life = h.life
	_pots = M.loot.potions
	_goal = Vector2.INF
	_hot_t = -1.0
	_stand_i = -1
	_blinds = 0.0
	if h.blow_log != null:
		h.blow_log.clear()
	_seen_n = 0
	_left = 1.0
	_b_was = b.world
	if M._arg("film") != "":
		_film_begins()
	elif M._arg("bare") != "":
		_plain()
	if M._arg("cost") != "":
		_cost_begins()
	print("RANGEDHAND %s begins: %s against %s, his hall %s, he at %s, the hero %.1f off, his life %d" % [how, h.cls, kind, _room, b.world, h.world.distance_to(b.world), b.max_life])


var _left := 1.0


# --- the film of it: `--film=<dir>`: nothing on the glass, every picture kept there, from the moment his fight begins; the hero strikes with his plain weapon; `--react=0.2`: so
# quick a hand (seconds after a sign shows) ---

## (`--bare=1`: his weapon as plain without a film, to look for the fight worth filming)
func _plain() -> void:
	for k in h.loadout.front.size():
		h.loadout.front[k] = []
	M.loot.derive()


# --- what a picture costs, `--cost=1`: every one of the first 900 of the fight, RANGEDCOST {...}: its draw calls, what the CPU and the GPU took over it, how many
# signs lie on the floor (room_signs.gd). The same fight with --roomsigns=1 and without goes the same way, picture by picture ---
var _cost := []

func _cost_begins() -> void:
	RenderingServer.viewport_set_measure_render_time(M.get_viewport().get_viewport_rid(), true)
	RenderingServer.frame_post_draw.connect(_costs)


func _costs() -> void:
	if not on or M == null or not is_inside_tree() or _cost.size() >= 900:
		return
	var v: RID = M.get_viewport().get_viewport_rid()
	var n := 0
	if M._perils.has_meta("room_signs") and is_instance_valid(M._perils.get_meta("room_signs")):
		n = M._perils.get_meta("room_signs")._zones.size()
	_cost.append([int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)), snappedf(RenderingServer.viewport_get_measured_render_time_cpu(v), 0.01), snappedf(RenderingServer.viewport_get_measured_render_time_gpu(v), 0.01),
		snappedf(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0, 0.01), n])
	if _cost.size() == 900:
		print("RANGEDCOST " + JSON.stringify(_cost))


func _film_begins() -> void:
	_plain()
	var last := Last.new()
	last.do = _strip
	last.process_priority = 100000
	M.add_child(last)
	if not RenderingServer.frame_post_draw.is_connected(_keep):
		RenderingServer.frame_post_draw.connect(_keep)
	print("RANGEDFILM from %d" % Engine.get_process_frames())


func _keep() -> void:
	if on and M != null and is_inside_tree():
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("film"), Engine.get_process_frames()], 0.93)


class Last extends Node:
	var do: Callable

	func _process(_dt: float) -> void:
		if do.is_valid():
			do.call()


func _strip() -> void:
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	h.bar_off = true
	h.fx._text.visible = false
	# (what is said at the top, and what the floor's own quest lays about with its name over it)
	M.loot.msgs.clear()
	# (the names over the quests' jars, with their green light: jar_seen.gd hangs each on a node of its own)
	for n in M.hero.get_parent().get_children():
		if n is Node2D and n.get_child_count() > 0 and n.get_child(0).get("up") == 30.0:
			n.visible = false
	for d in M.loot._drops:
		for k in ["tag", "label"]:
			if d.has(k) and is_instance_valid(d[k]):
				d[k].visible = false
	if is_instance_valid(boss):
		boss._over.visible = false
		boss._bar = 0.0
	for m in M._monsters.list:
		if is_instance_valid(m) and m.get("_over") != null:
			m._over.visible = false
	if M._touch != null:
		M._touch.lock = null


func _exit_tree() -> void:
	if on:
		_over("time")


func _over(why: String) -> void:
	on = false
	_close(t)
	B["t"] = snappedf(t, 0.1)
	B["won"] = why == "won"
	B["why"] = why
	B["left"] = snappedf(_left, 0.01) if why != "won" else 0.0
	for k in ["pic", "vain", "d"]:
		for q in B[k]:
			if B[k][q] is float:
				B[k][q] = snappedf(B[k][q], 0.01)
	print("RANGED " + JSON.stringify(B))


# --- before the hero: his thumbs ---

func _process(dt: float) -> void:
	# (`--onlysecs=40`: so much of his fight and no more)
	if on and M._arg("onlysecs") != "" and t > float(M._arg("onlysecs")):
		_over("time")
		M.get_tree().quit()
		return
	if M == null:
		return
	# (gone without having fallen: the check's own time was over)
	if on and (not is_instance_valid(boss) or boss.dead):
		_over("won" if is_instance_valid(boss) or _left < 0.03 else "time")
		return
	if on and not h.alive:
		_over("fell")
		return
	if not on:
		var b = _find()
		if b == null or is_same(b, boss) or b.waits or str(b.state) == "sleep" or M.hero == null or (M.hero.unhurt and how in ["far", "watch"]) or M.hero.scene_on or not M.hero.alive or M._going:
			return
		if b.h2 != null and b.h2.has_method("in_wall") and b.h2.in_wall():
			return
		_start(b)
	_left = boss.life / boss.max_life
	if h != M.hero:
		_over("time")
		return
	_moves_seen()
	if P != null:
		_read(dt)
	if how == "watch":
		return
	if M._touch != null:
		M._touch.on = false
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	if how == "still" and Engine.get_process_frames() % 30 == 0:
		_painted()
	if how in ["still", "stand"]:
		h.life = h.max_life
		if how == "still" and M._arg("share") == "" and boss.life < boss.max_life * 0.1 and t < 75.0:
			# (long enough to see all he does)
			boss.life = boss.max_life * 0.1
		if M._arg("share") != "":
			boss.life = maxf(boss.life, boss.max_life * float(M._arg("share")))
	if how == "stand":
		_stand(dt)
		if M._arg("tell") != "" and Engine.get_process_frames() % 60 == 0:
			print("RANGEDTELL %.0f stands %.1f off; he %s, mode %s, does %s, waits %s, cd %.1f, sees him %s, at %s, unhurt %s" % [t, h.world.distance_to(boss.world), boss.state, R.get("mode"), _raw()[1], boss.waits, boss._cd, boss.sees_hero(h), boss.world, h.unhurt])
		return
	_far_hand(dt)
	_unstick(dt)
	if M._arg("tell") != "" and Engine.get_process_frames() % 15 == 0:
		print("RANGEDTELL %.1f he %.1f off at %s, does %s; the hero at %s goes %s to %s, act %s, shoots %s, held %.1f, hot %s, life %d%%" % [t, h.world.distance_to(boss.world), boss.world, _raw()[1], h.world, h.auto_dir, _goal, h._act, h.auto_attack, h.held, _hot(h.world), roundi(100.0 * h.life / h.max_life)])


## (some checks still what only paints, where nothing is looked at: for the pictures it is put on again)
func _painted() -> void:
	if M.look != null and not M.look.visible:
		M.look.process_mode = Node.PROCESS_MODE_INHERIT
		M.look.visible = true
	for q in M.find_children("*", "Control", true, false):
		if q.process_mode == Node.PROCESS_MODE_DISABLED and q.get_script() != null and str(q.get_script().resource_path).ends_with("hud.gd"):
			q.process_mode = Node.PROCESS_MODE_INHERIT
			q.visible = true


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## (where the hero himself may stand: his own rule, not a monster's)
func _clear(q: Vector2, r := 0.3) -> bool:
	return M.map.fits(q.x, q.y, r)


## (caught on a corner: aside for a moment, and another goal)
var _p_was := Vector2.INF
var _caught := 0.0
var _aside := Vector2.ZERO
var _aside_t := 0.0


func _unstick(dt: float) -> void:
	var p: Vector2 = h.world
	if _aside_t > 0.0:
		_aside_t -= dt
		_go(_aside)
	elif h.auto_dir != Vector2.ZERO and not h.auto_attack and h._act == "" and h.held <= 0.0 and h.walk_pace() > 1.0 and _p_was != Vector2.INF and p.distance_to(_p_was) < dt * 0.9:
		_caught += dt
		if _caught > 0.25:
			_caught = 0.0
			_goal = Vector2.INF
			for k in 24:
				var u := Vector2.from_angle(randf() * TAU)
				if _clear(p + u * 0.5) and _clear(p + u) and _clear(p + u * 1.5) and not _hot(p + u * 1.5):
					_aside = u
					_aside_t = 0.4
					B["caught"] = int(B.get("caught", 0)) + 1
					if M._arg("tell") != "":
						var rows := ""
						for y in range(-3, 4):
							for x in range(-3, 4):
								rows += "#" if not _clear(Vector2(floorf(p.x) + x + 0.5, floorf(p.y) + y + 0.5)) else ("o" if x == 0 and y == 0 else ".")
							rows += " "
						print("RANGEDTELL CAUGHT %.1f at %s: %s aside %s" % [t, p, rows, u])
					break
	else:
		_caught = 0.0
	_p_was = p


## (he fights him in his hall: he does not go off out of it)
func _in_hall(q: Vector2) -> bool:
	if kind == "moth":
		return q.distance_to(_home) < 7.2
	# (one who heeds the floor keeps to the Stag's clearing, off its thorns)
	if kind == "stag" and M._arg("eyes") == "signs" and R != null and R.a1.has("cx"):
		return R.out_of(q.x - float(R.a1["cx"]), q.y - float(R.a1["cy"]), R.a1["k"]) < 0.86
	if _room.size.x > 0.0:
		return _room.grow(0.6).has_point(q)
	return q.distance_to(_home) < 12.0


## Whether nothing that stops a shot stands between.
func _way_clear(a: Vector2, b: Vector2) -> bool:
	var d := b - a
	var n := int(ceil(d.length() * 4.0))
	for i in range(2, n):
		var p := a + d * (float(i) / n)
		if (n - i) / 4.0 < boss.r + 0.2:
			break
		if not h.shot_clear(p.x, p.y):
			return false
	return true


# --- what is coming ---

var _hot_t := -1.0
var _react := 0.4
var _roll_at := -9.0

## (the profile's reader: his acts and what he lays on the floor, each once; the Princess's)
func _read(_dt: float) -> void:
	var act = P._act(boss) if kind != "warden" else (R.act if R != null else null)
	if act != null and not act.has("_rh"):
		act["_rh"] = true
		P._act_danger(boss, act, t, dangers, [])
	for p in M._monsters.perils.list:
		if p.has("_rh"):
			continue
		p["_rh"] = true
		if p.get("src") == boss or p.get("of") == boss or (kind == "amalgam" and str(p["kind"]) in ["am_drop", "am_arm", "am_grasp"]):
			P._mark_danger(boss, p, t, dangers, [])
	if kind == "princess" and how != "watch":
		P._see(boss, dangers, t)
	dangers = dangers.filter(func(x): return t < float(x["until"]))


func _red(p: Vector2) -> bool:
	var g = R.gate
	return g != null and is_instance_valid(g) and g.phase in ["red", "down"] and g.is_red(p)


## (the King's crown on its way over the hero: one runs from it, it lags)
func _crown(p: Vector2) -> bool:
	return M._monsters.perils.list.any(func(q): return str(q.get("a1", "")) == "gking:weight" and int(q["done"]) == 0 and float(q["t"]) > 0.5 and float(q["t"]) < 3.05 and p.distance_to(Vector2(float(q["x"]), float(q["y"]))) < 4.0)


## (`--eyes=signs`: one who gets out from under what the room says will be struck, room_signs.gd)
func _signed(p: Vector2) -> bool:
	if M._arg("eyes") != "signs" or not M._perils.has_meta("room_signs") or not is_instance_valid(M._perils.get_meta("room_signs")):
		return false
	var S = M._perils.get_meta("room_signs")
	for key in S._zones:
		var z: Dictionary = S._zones[key]
		# (where he has gone by, the stones lie flat again)
		if z["how"].has("bow") and (p - (z["shape"]["at"] as Vector2)).dot(z["shape"]["way"]) < (z["how"]["bow"] as Vector4).z:
			continue
		# (between his bars there is room for one who stands still)
		if z["what"] == "stones" and float(z["left"]) > 0.95 and key != "blade" and S.off(z["shape"], p) < (0.12 if str(key).begins_with("warden bar") else 0.45):
			return true
	if kind == "gking" and _crown(p):
		return true
	# (what flies at him)
	for a in M._monsters._arrows:
		var to: Vector2 = p - (a["pos"] as Vector2)
		var on: float = to.dot(a["dir"])
		if on > -0.3 and on < minf(float(a["left"]), float(a["speed"]) * 0.8) and absf(to.cross(a["dir"])) < float(a["r"]) + 0.42:
			return true
	if kind == "warden" and R.get("chain") != null and is_instance_valid(R.chain) and R.chain.phase == "fly":
		var to: Vector2 = p - (R.chain.at as Vector2)
		if to.dot(R.chain.way) > -0.3 and absf(to.cross(R.chain.way)) < 1.0:
			return true
	return false


func _hot(p: Vector2) -> bool:
	if _signed(p):
		return true
	if kind == "warden" and _red(p):
		return true
	if P != null:
		return dangers.any(func(x): return t >= float(x["born"]) and not (M._arg("eyes") == "signs" and str(x.get("label", "")) in ["irons", "fling"]) and P._inside(boss, x, p))
	if kind == "chained":
		return dangers.any(func(x): return bool(x["fn"].call(p)) if x["shape"] == "fn" else p.distance_to(x["c"]) <= float(x["r"]))
	if kind == "ratking" and (R.heap == null or not is_instance_valid(R.heap)):
		return false
	if kind in ["ratking", "moth"]:
		return R.danger(boss, p, float(EYES[kind][1]))
	if kind == "headsman":
		return _hot_headsman(p)
	if kind == "unfinished":
		return _hot_unfinished(p)
	if E != null and E.has_method("_hot"):
		return E._hot(p, float(EYES[kind][1]))
	return false


## (these two have no reader that is asked about a place: from their own numbers)
const HF := preload("res://scripts/headsman_fight.gd")
const UF := preload("res://scripts/act1/unfinished_fight.gd")


func _hot_headsman(p: Vector2) -> bool:
	if not R.fx.axe.is_empty() and str(R.fx.axe["how"]) == "round" and (R.fx.axe["at"] as Vector2).distance_to(p) < 2.2:
		return true
	if R.act == null:
		return false
	var at: float = R.act["t"]
	var rel: Vector2 = HF.from_figure(boss.world, boss.face, 1, p)
	match str(R.act["id"]):
		"stroke", "strokeD":
			var s: Dictionary = HF.STROKE_D if R.act["id"] == "strokeD" else HF.STROKE
			return at < float(s["done"]) and rel.length() < float(s["reach"]) + 0.3 and absf(atan2(rel.y, rel.x)) < 1.9
		"run", "leap":
			if not R.act.has("spot") or R.act["id"] == "leap" and at > float(HF.LEAP["slam"]):
				return false
			var u: Vector2 = (R.act["spot"][1] as Vector2) * float(HF.LEAP["half"])
			return Geometry2D.get_closest_point_to_segment(p, R.act["spot"][0] - u, R.act["spot"][0] + u).distance_to(p) < float(HF.LEAP["reach"]) + 0.4
		"neck":
			return at < float(HF.NECK["to"]) and rel.length() < float(HF.NECK["far"])
	return false


func _hot_unfinished(p: Vector2) -> bool:
	for q in R.fx.rocks:
		var at: Vector2 = q["at"] + q["way"] * float(q["d"])
		if float(q["wait"]) < 0.5 and (p - at).dot(q["way"]) > -0.4 and (p - at).dot(q["way"]) < 3.0 and absf((p - at).cross(q["way"])) < 0.7:
			return true
	for q in R.fx.blocks:
		if q["fly"] != null and (q["fly"]["to"] as Vector2).distance_to(p) < 1.7:
			return true
	if R.act == null:
		return false
	var t0: float = R.act["t"]
	var r: Vector2 = HF.from_figure(boss.world, boss.face, 1, p)
	match str(R.act["id"]):
		"back":
			return t0 < float(UF.BACK_["t1"]) and r.length() < float(UF.BACK_["far"]) + 0.4 and absf(atan2(r.y, r.x)) < 1.7
		"both", "stomp":
			var S: Dictionary = UF.BOTH_ if R.act["id"] == "both" else UF.STOMP_
			var at2: Vector2 = R._p(boss, S["at"][0], S["at"][1])
			return t0 < float(S["hit"]) and p.distance_to(at2) < float(S["r"]) + 0.3
		"shove":
			var off: Vector2 = p - R.act["block"]["at"]
			return off.dot(boss.face) > -0.6 and absf(off.cross(boss.face)) < 1.6
		"wedge":
			return t0 > float(UF.WEDGE_["dig"]) and t0 < float(UF.WEDGE_["down"]) and r.x > 2.6 and r.x < 8.4 and absf(r.y) < 2.7
		"skim":
			return t0 > 0.6 and r.x > 0.0 and r.x < 12.0 and absf(r.y) < 1.5
		"hand":
			return t0 < float(UF.HAND_["hits"][2]) and r.x > 0.0 and r.x < 6.6 and absf(r.y) < 1.3
		"take":
			return t0 > 0.8 and t0 < float(UF.TAKE_["down"]) and p.distance_to(R._p(boss, UF.TAKE_["at"][0], UF.TAKE_["at"][1])) < 1.8
	return false


func _soonest(p: Vector2) -> float:
	var s := INF
	for x in dangers:
		if P != null and P._inside(boss, x, p) or P == null and (bool(x["fn"].call(p)) if x["shape"] == "fn" else p.distance_to(x["c"]) <= float(x["r"])):
			s = minf(s, float(x["strike"]) - t)
	return s


## (his `dangers` are handed out once: the check's own hand has had them; asked again as if it had not)
func _chained_dangers() -> Array:
	var a = R.act
	if a == null or a.get("_rt", false):
		return []
	var told = a.get("told", false)
	var n = a.get("n")
	a["told"] = false
	if a.has("_rn"):
		a["n"] = a["_rn"]
	else:
		a.erase("n")
	var got: Array = R.dangers(boss)
	a["_rt"] = a.get("told", false)
	if a.has("n"):
		a["_rn"] = a["n"]
	a["told"] = told
	if n != null:
		a["n"] = n
	else:
		a.erase("n")
	return got


## THE CROWN FOLLOWS as fast as one runs, till it stops and falls: one runs where there is room, and keeps the roll for the moment it stops.
var _crown_way := Vector2.ZERO
func _from_under(p: Vector2) -> void:
	var late := false
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "gking:weight" and int(q["done"]) == 0 and float(q["t"]) > 2.42:
			late = true
	var free := func(w: Vector2) -> float:
		var d := 0.0
		for k in range(1, 18):
			var q := p + w * 0.35 * k
			if not _clear(q, 0.3 if k > 2 else 0.12) or k > 2 and not _in_hall(q) or E._hot(q, 0.4) and not _crown(q):
				break
			d = 0.35 * k
		return d
	if _crown_way == Vector2.ZERO or free.call(_crown_way) < (3.6 if late else 1.4):
		var best := -INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			var c: float = minf(free.call(w), 5.0) + 0.6 * w.dot((p - boss.world).normalized()) + 0.8 * w.dot(_crown_way)
			if c > best:
				best = c
				_crown_way = w
	_go(_crown_way)
	if late and h._lunge_cd <= 0.0:
		h.auto_lunge = p + _crown_way * 2.8


## Out of what is coming: whether he is busy with it.
func _dodges(dt: float) -> bool:
	# (`--dodge=0`: one who keeps off and never gets out of the way)
	if M._arg("dodge") == "0":
		return false
	var p: Vector2 = h.world
	if kind == "chained":
		for d in _chained_dangers():
			d["born"] = t
			d["strike"] = t + float(d["len"])
			d["until"] = t + float(d["until_in"])
			dangers.append(d)
		dangers = dangers.filter(func(x): return t < float(x["until"]))
	# (the Warden's red half: out of it by its door)
	if kind == "warden" and _red(p):
		var wo: Vector2 = R.way_out(h, 0.4)
		if wo.length() > 0.01:
			_moved("gate")
			_go(wo)
			return true
	# (what is not walked out of: the flat stroke one goes under, the rocks one stands behind a block from, the stone that skips: their own hands know)
	if kind == "headsman" and R.act != null and R.act["id"] == "neck" or kind == "unfinished" and (not R.fx.rocks.is_empty() or R.act != null and R.act["id"] in ["both", "skim"]):
		E._dodge_in -= dt
		var a: String = str(R.act["id"]) if R.act != null else ""
		if a != E._seen:
			E._seen = a
			E._seen_t = 0.0
			_react = randf_range(0.2, 0.4)
		E._seen_t += dt
		if (E._seen_t > _react or a == "") and E._good(R, a, p, boss.world - p):
			_moved()
			return true
		return false
	# (special places: the river's gap, the string that comes round; the moth's ropes, her legs, the pillars that hide)
	if kind == "ratking" and R.move in ["river", "string"] or kind == "moth" and R.move in ["cocoon", "legs", "over", "pass", "eyes", "torise", "swarm", "last", "burst", "dive"]:
		var w: Vector2 = h.auto_dir
		if kind == "ratking" and R.move == "string" and p.distance_to(boss.world) > float(R.STRING["reach"][R.size]) + 0.7:
			return false
		E._play(dt)
		if h.auto_dir != w or h.auto_lunge != Vector2.INF:
			if _hot(p) or R.move in ["river", "cocoon"]:
				_moved()
		return true
	if not _hot(p):
		_hot_t = -1.0
		return false
	if _hot_t < 0.0:
		_hot_t = 0.0
		# (a middling hand: about six tenths of a second, as the one up close; now and then late)
		_react = randf_range(0.4, 0.7) if randf() < 0.75 else randf_range(0.8, 1.1)
		if M._arg("react") != "":
			_react = float(M._arg("react"))
	_hot_t += dt
	if _hot_t < _react:
		return false
	_moved()
	if kind == "gking" and M._arg("eyes") == "signs" and _crown(p):
		_from_under(p)
		return true
	var best := Vector2.ZERO
	var cost := INF
	var far := 0.0
	var from: float = p.distance_to(boss.world)
	var inside := _in_hall(p)
	# (hemmed in on all sides: at least out from under the crown)
	for only in ([false, true] if kind == "gking" and M._arg("eyes") == "signs" and _crown(p) else [false]):
		if best != Vector2.ZERO:
			break
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 18):
				var q := p + w * 0.35 * k
				# (one who stands close against a wall is not shut in by it: the first steps may graze it)
				if not _clear(q, 0.3 if k > 2 else 0.12) or inside and k > 2 and not _in_hall(q):
					break
				if not (_crown(q) if only else _hot(q)) and _clear(q) and (_in_hall(q) or not inside):
					# (rather the way that leads off from him)
					var c: float = 0.35 * k - 0.35 * clampf(q.distance_to(boss.world) - from, -2.0, 1.5)
					if c < cost:
						cost = c
						best = w
						far = 0.35 * k
					break
	var soon := _soonest(p)
	if best == Vector2.ZERO:
		# (nowhere to go: over it, as it comes)
		if soon < 0.24 and h._lunge_cd <= 0.0:
			for turn in [0.0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1]:
				var q: Vector2 = p + (p - boss.world).normalized().rotated(turn) * 2.6
				if _clear(q):
					h.auto_lunge = q
					return true
		return false
	_go(best)
	if h._lunge_cd <= 0.0 and (far > 1.3 and soon == INF or far / PACE > soon - 0.05):
		h.auto_lunge = p + best * maxf(2.6, far + 0.6)
	return true


# --- the one who keeps his distance ---

var _goal := Vector2.INF
var _goal_t := 0.0
var _runs := false
var _field = null
var _reach := 0.0


func _band() -> Vector2:
	# (the Mage's wave flies six tiles: he stands where it still reaches)
	_reach = 11.0
	if h.kit != null and h.kit.has_method("_def"):
		_reach = float(h.kit._def(0).get("range", 11.0))
	var hi := minf(8.0, _reach + boss.r + 0.3)
	return Vector2(minf(6.0, hi - 1.0), hi)


func _reachable() -> bool:
	return not (R != null and R.has_method("reachable") and not R.reachable(boss)) and not (kind == "moth" and (R.gone() or R.invulnerable(boss)))


func _helpers() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and m != boss and not m.dead and m.visible and str(m.state) != "sleep" and str(m.state) != "rise" and m.world.distance_to(h.world) < 5.0 and str(m.kind) != "pswan")


func _shoots() -> void:
	var at: Vector2 = boss.world
	var to: Vector2 = at - h.world
	# (one of his helpers at his heels goes first)
	var near = null
	for m in _helpers():
		if m.world.distance_to(h.world) < 2.6 and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
			near = m
	if near != null and near.world.distance_to(h.world) < to.length():
		at = near.world
		to = at - h.world
	elif not _reachable():
		return
	h._turn(to.normalized() if to.length() > 0.05 else h.face)
	h.touch_aim[0] = at
	h.touch_aim[1] = at
	if near != null or to.length() <= _reach + boss.r + 0.2 and _way_clear(h.world, at):
		h.auto_attack = true
		h.auto_whirl = Engine.get_process_frames() % 20 < 3


## (`--cue=1`, for a film: the King charges when nothing else of his is under way in the hall, and not among his own knights)
var _cued := 0.0
func _cue(dt: float) -> void:
	_cued += dt
	var busy: bool = M._monsters.perils.list.any(func(q): return str(q.get("a1", "")) in ["gking:decree", "gking:faces", "gking:weight", "gking:sparks"])
	if R.act != null and str(R.acts()[int(R.act.get("i", 0))]["id"]) == "gking:charge":
		_cued = 0.0
	R._off = 9.0 if _cued > 7.0 and not busy else 0.0


func _far_hand(dt: float) -> void:
	if kind == "gking" and M._arg("cue") != "":
		_cue(dt)
	_band()
	if h.held > 0.0:
		_shoots()
		return
	if _dodges(dt):
		_goal = Vector2.INF
		return
	var p: Vector2 = h.world
	var b: Vector2 = boss.world
	var d := p.distance_to(b)
	var w := _band()
	var ok := _way_clear(p, b)
	_goal_t -= dt
	var bad: bool = kind == "stag" and not _in_hall(p) or d < w.x - 0.3 or d > w.y + 0.4 or not ok or _helpers().any(func(m): return m.world.distance_to(p) < 1.7)
	if _goal != Vector2.INF and (p.distance_to(_goal) < 0.35 or absf(_goal.distance_to(b) - (w.x + w.y) / 2.0) > 1.6 and _goal_t < 0.0):
		_goal = Vector2.INF
	if bad and (_goal == Vector2.INF or _goal_t < -0.3):
		_choose(p, b, w)
	if _goal != Vector2.INF:
		var to: Vector2 = _goal - p
		var straight := true
		for k in range(1, int(to.length() / 0.35) + 1):
			if not _clear(p + to.normalized() * 0.35 * k, 0.28):
				straight = false
				break
		_go(to if straight else M._monsters.flow_dir(p, _field if _field != null else M._monsters.flow_to(_goal)))
	# (HE RUNS OR HE SHOOTS, not both: a shot roots him. Too near, he runs till he has his distance again; but one who is busy with a move that does not
	# reach him, or lies there, he shoots at)
	if d < w.x - 0.8 or d > w.y + 0.7 or not _way_clear(p, b):
		_runs = true
	elif d > w.x + 0.5 and d < w.y or _goal == Vector2.INF:
		_runs = false
	var busy: bool = _raw()[1] != "" and d > 4.2 and d < w.y + 0.7 and not _hot(p)
	if not _runs or busy or _helpers().any(func(m): return m.world.distance_to(p) < 1.7):
		_shoots()
		if h.auto_attack and not _runs:
			h.auto_dir = Vector2.ZERO


## Where to: six to eight tiles off with the way clear, not into a corner, not past him.
func _choose(p: Vector2, b: Vector2, w: Vector2) -> void:
	_goal_t = 0.5
	var f: PackedInt32Array = M._monsters.flow_to(p)
	var mid := (w.x + w.y) / 2.0
	var best := INF
	var at := Vector2.INF
	var helpers := _helpers()
	for y in range(floori(p.y) - 9, floori(p.y) + 10):
		for x in range(floori(p.x) - 9, floori(p.x) + 10):
			var q := Vector2(x + 0.5, y + 0.5)
			if x < 0 or y < 0 or x >= M.map.w or y >= M.map.h or not _in_hall(q) or not _clear(q):
				continue
			var walk: int = f[y * M.map.w + x]
			if walk < 0 or walk > 160:
				continue
			var d := q.distance_to(b)
			var c: float = maxf(0.0, w.x - d) * 2.2 + maxf(0.0, d - w.y) * 1.2 + absf(d - mid) * 0.7 + walk * 0.022
			if c > best:
				continue
			if not _way_clear(q, b):
				c += 3.0
			# (`--middle=1`, for a film: he leads the fight back to the middle of the hall)
			if M._arg("middle") == "1" and _room.size.x > 0.0:
				c += maxf(0.0, q.distance_to(_room.get_center()) - 4.5) * 0.9
			for a in 8:
				var u := Vector2.from_angle(a * TAU / 8.0) * 1.6
				if not _clear(q + u):
					c += 0.28
			# (not by him)
			var by := Geometry2D.get_closest_point_to_segment(b, p, q).distance_to(b)
			if by < minf(3.4, p.distance_to(b) - 0.3):
				c += 4.0
			for m in helpers:
				if m.world.distance_to(q) < 2.4:
					c += 1.0
			if _goal != Vector2.INF and q.distance_to(_goal) < 1.2:
				c -= 0.6
			if c < best and not _hot(q):
				best = c
				at = q
	if at != Vector2.INF:
		_goal = at
		_field = M._monsters.flow_to(at)


# --- a spot in the hall where nothing reaches him? ---

var _spots: Array = []
var _stand_i := -1
var _stand_t := 0.0
var _spot_seen := {}


func _stand(dt: float) -> void:
	if _stand_i < 0:
		_spots = _choose_spots(int(M._arg("spots")) if M._arg("spots") != "" else 10)
		# (`--at=34.5:212.5,18.5:226.5`: these and no others)
		if M._arg("at") != "":
			_spots = Array(M._arg("at").split(",")).map(func(q): return Vector2(float(q.get_slice(":", 0)), float(q.get_slice(":", 1))))
		_stand_i = 0
		_stand_t = 0.0
		_set_down()
	_stand_t += dt
	if boss.life < boss.max_life * 0.12:
		boss.life = boss.max_life * 0.12
	# (`--lifeat=0.45`: his life put there three seconds after the hero is set down)
	if M._arg("lifeat") != "" and _stand_t > 3.0 and _stand_t - dt <= 3.0:
		boss.life = boss.max_life * float(M._arg("lifeat"))
	var secs := float(M._arg("standsecs")) if M._arg("standsecs") != "" else 14.0
	if h.world.distance_to(_spots[_stand_i]) > 0.6:
		# (thrown or dragged off it: back to it; `--letgo=1`: left where he was thrown, and it is said)
		_spot_seen["thrown"] = int(_spot_seen.get("thrown", 0)) + 1
		if M._arg("letgo") != "":
			if _spot_seen["thrown"] == 1:
				print("RANGEDTHROWN at %.1f s from %s to %s, the boss at %s, does %s" % [_stand_t, _spots[_stand_i], h.world, boss.world, _raw()[1]])
		else:
			h.world = _spots[_stand_i]
			h._place()
	if _hot(h.world):
		_spot_seen["hot"] = float(_spot_seen.get("hot", 0.0)) + dt
	if int(_stand_t / 5.0) != int((_stand_t - dt) / 5.0):
		_spot_seen["way"] = str(_spot_seen.get("way", "")) + "%.0f " % h.world.distance_to(boss.world)
	_band()
	_shoots()
	if _stand_t >= secs:
		_spot_seen["d"] = snappedf(h.world.distance_to(boss.world), 0.1)
		print("RANGEDSPOT " + JSON.stringify({"boss": kind, "at": [snappedf(h.world.x, 0.1), snappedf(h.world.y, 0.1)], "share": snappedf(boss.life / boss.max_life, 0.01), "hits": _spot_seen.get("hits", 0), "by": _spot_seen.get("by", {}),
			"first": snappedf(float(_spot_seen.get("first", -1.0)), 0.1), "hot": snappedf(float(_spot_seen.get("hot", 0.0)), 0.1), "thrown": _spot_seen.get("thrown", 0), "his": _spot_seen["d"], "way": _spot_seen.get("way", ""), "sees": M._monsters.sees(boss.world, h.world), "clear": _way_clear(h.world, boss.world)}))
		_stand_i += 1
		_stand_t = 0.0
		if _stand_i >= _spots.size():
			_over("spots done")
			print("RANGEDSPOTS DONE %s" % kind)
			M.get_tree().quit()
			return
		_set_down()


func _set_down() -> void:
	_spot_seen = {}
	h.world = _spots[_stand_i]
	h._place()


## Spots over the whole hall, each as far as can be from all before it: the first the farthest from its middle.
func _choose_spots(n: int) -> Array:
	var all: Array = []
	var f: PackedInt32Array = M._monsters.flow_to(boss.world)
	for y in M.map.h:
		for x in M.map.w:
			var q := Vector2(x + 0.5, y + 0.5)
			if f[y * M.map.w + x] >= 0 and _in_hall(q) and _clear(q, 0.35):
				all.append(q)
	var mid := Vector2.ZERO
	for q in all:
		mid += q / all.size()
	var got: Array = []
	while got.size() < n and got.size() < all.size():
		var best := Vector2.INF
		var most := -INF
		for q in all:
			var c: float = q.distance_to(mid) if got.is_empty() else INF
			for g in got:
				c = minf(c, q.distance_to(g))
			if c > most:
				most = c
				best = q
		got.append(best)
	print("RANGEDSPOTS %s: %d open tiles, his hall's middle %s, spots %s" % [kind, all.size(), mid, got])
	return got


# --- what he does, move by move ---

var _now := {}


func _raw() -> Array:
	# [what tells one act from the next, its name in the game, seconds into it]
	match kind:
		"ratking":
			return [int(R.told.get(R.move, [0, 0])[0]), str(R.move), float(R.t)]
		"moth":
			return [str(R.move), str(R.move), float(R.t)]
		"princess":
			var id: String = R._id().trim_prefix("princess:")
			if R.plan in ["burst", "arrow", "carry", "ride"]:
				return [str(R.plan) + str(R.made.get(R.plan, 0)), str(R.plan), float(R.plan_t)]
			return [R.act, id, float(R.act["t"]) if R.act != null else 0.0]
		"stoker":
			return [R.act, str(R.MOVES[int(R.act["i"])]["id"]).get_slice(":", 1) if ":" in str(R.MOVES[int(R.act["i"])]["id"]) else str(R.MOVES[int(R.act["i"])]["id"]), float(R.act["t"])] if R.act != null else [null, "", 0.0]
	var a = R.act
	if a == null:
		return [null, "", 0.0]
	if a.has("id"):
		var id := str(a["id"])
		if kind == "headsman" and id == "spring":
			id = "dash" if a.has("dart") else ("run" if a.get("then", "") == "run" else ("sit" if a.get("then", "") == "hone" else "goto"))
			if id == "dash":
				id = "dashL"
		if kind == "unfinished" and id == "goto":
			id = {"shove": "set", "take": "take"}.get(str(a.get("then", "")), "goto")
		return [a, id, float(a["t"])]
	var A: Array = R.acts() if R.has_method("acts") else R.ACTS
	return [a, str(A[int(a["i"])]["id"]).get_slice(":", 1) if ":" in str(A[int(a["i"])]["id"]) else str(A[int(a["i"])]["id"]), float(a["t"])]


func _named(raw: String) -> String:
	return str(NAMES.get(kind, {}).get(raw, raw))


var _key = null
var _still_n := {}
var _still_was := ""


func _moves_seen() -> void:
	var r := _raw()
	var name := _named(r[1])
	var same: bool = (is_same(r[0], _key) if r[0] is Dictionary or _key is Dictionary else r[0] == _key)
	if name == "" and r[1] == "" or not same and name != str(_now.get("id", "")) or not same and r[1] == _now.get("raw", ""):
		_close(t)
	_key = r[0]
	if name != "" and _now.is_empty():
		_now = {"id": name, "raw": r[1], "t": snappedf(t, 0.1), "d": snappedf(h.world.distance_to(boss.world), 0.1), "hit": 0, "took": 0.0, "moved": false, "b": boss.world, "h": h.world}
	elif not _now.is_empty():
		_now["raw"] = r[1]
	# (it asks something of him: it would strike where he is, or where he was as it began)
	if not _now.is_empty() and not _now["moved"] and not (kind == "chained" and how == "watch") and (_hot(h.world) or _hot(_now["h"])):
		_now["moved"] = true
	if how == "still":
		_picture(r)
	# (`--peek=1.0`: and a small picture of the whole screen every so many seconds, to look the run over)
	if M._arg("peek") != "" and int(t / float(M._arg("peek"))) != _peeks:
		_peeks = int(t / float(M._arg("peek")))
		_peek(_peeks)


func _close(at: float) -> void:
	if _now.is_empty():
		return
	var e := _now
	_now = {}
	e["end"] = snappedf(at, 0.1)
	if is_instance_valid(boss):
		e["d1"] = snappedf(h.world.distance_to(boss.world), 0.1)
		# (how much nearer he has come to where the hero stood as he began)
		e["near"] = snappedf((e["h"] as Vector2).distance_to(e["b"]) - (e["h"] as Vector2).distance_to(boss.world), 0.1)
	e["at"] = [snappedf(e["h"].x, 0.1), snappedf(e["h"].y, 0.1)]
	e.erase("b")
	e.erase("h")
	B["moves"].append(e)


func _moved(what := "") -> void:
	if what != "" and (_now.is_empty() or _now["id"] != what):
		# (a thing of his that is no act of his own: the gate)
		if B["moves"].is_empty() or B["moves"].back()["id"] != what or t - float(B["moves"].back()["end"]) > 4.0:
			B["moves"].append({"id": what, "raw": what, "t": snappedf(t, 0.1), "d": snappedf(h.world.distance_to(boss.world), 0.1), "hit": 0, "took": 0.0, "moved": true, "end": snappedf(t, 0.1), "d1": 0.0, "near": 0.0, "at": [0, 0]})
		else:
			B["moves"].back()["end"] = snappedf(t, 0.1)
		return
	if not _now.is_empty():
		_now["moved"] = true
	elif not B["moves"].is_empty():
		B["moves"].back()["moved"] = true


var _peeks := -1
func _peek(n: int) -> void:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.resize(im.get_width() / 2, im.get_height() / 2, Image.INTERPOLATE_LANCZOS)
	im.save_jpg("%s/peek_%s_%s_%03d.jpg" % [dir, kind, h.cls, n], 0.85)
	# (what it shows of him: whether he is drawn, and whether his tile is one the hero sees)
	if is_instance_valid(boss) and M.sight != null:
		var i: int = floori(boss.world.y) * M.map.w + floori(boss.world.x)
		print("RANGEDPEEK %03d he does %s at %s, %.1f off; drawn %s, his tile seen %s, all seen %s" % [n, _raw()[1], boss.world, h.world.distance_to(boss.world), boss.visible, i >= 0 and i < M.sight.visible_now.size() and M.sight.visible_now[i] == 1, M.sight.all])


## (a picture of each move that strikes a place on the floor, at half its warning)
func _picture(r: Array) -> void:
	var W: Dictionary = WARNS.get(kind, {})
	if not W.has(r[1]):
		return
	var at: float = (float(W[r[1]][0]) + float(W[r[1]][1])) / 2.0
	var key := "%s@%s" % [r[1], str(_now.get("t", 0.0))]
	if float(r[2]) < at or float(r[2]) > at + 0.12 or _still_was == key:
		return
	_still_was = key
	var most := int(M._arg("each")) if M._arg("each") != "" else 3
	_still_n[r[1]] = int(_still_n.get(r[1], 0)) + 1
	if _still_n[r[1]] > most:
		return
	var file := "%s/still_%s_%s_%d.png" % [dir, kind, r[1], _still_n[r[1]]]
	var said := "RANGEDSTILL %s %s at %.2f of [%.2f, %.2f], %.1f tiles off, his life %d%%" % [kind, r[1], float(r[2]), float(W[r[1]][0]), float(W[r[1]][1]), h.world.distance_to(boss.world), roundi(100.0 * boss.life / boss.max_life)]
	print(said)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(file)


# --- after everybody: what has happened ---

var _seen_n := 0
var _was_life := 0.0
var _pots := 0
var _walks := 0.0
var _stands := 0.0
var _outs := 0.0
var _b_was := Vector2.ZERO
var _shots := {}


func _blow(lb: Dictionary) -> void:
	if lb.get("dodged", false) or lb.get("blocked", false):
		return
	var took: float = float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))
	if took < 0.5:
		return
	var by = lb.get("by")
	var share: float = took / float(B["whole"])
	var who := kind if by == null or not is_instance_valid(by) or is_same(by, boss) else str(by.kind)
	var fm := str(lb.get("fm", "")).get_slice(":", 1) if ":" in str(lb.get("fm", "")) else str(lb.get("fm", ""))
	# (which move of his it was: what the blow says; else the one he is at; else the last)
	var it = null
	var want := _named(fm) if fm != "" else ""
	if want != "":
		if not _now.is_empty() and _now["id"] == want:
			it = _now
		else:
			for k in range(B["moves"].size() - 1, -1, -1):
				if B["moves"][k]["id"] == want and t - float(B["moves"][k]["end"]) < 9.0:
					it = B["moves"][k]
					break
	if it == null and who == kind:
		it = _now if not _now.is_empty() else (B["moves"].back() if not B["moves"].is_empty() and t - float(B["moves"].back()["end"]) < 6.0 else null)
	if it != null and who == kind:
		it["hit"] = int(it["hit"]) + 1
		it["took"] = snappedf(float(it["took"]) + share, 0.001)
	B["blows"].append([snappedf(t, 0.1), who, str(it["id"]) if it != null and who == kind else "-", fm, str(lb.get("mark", "")), snappedf(share, 0.001), snappedf(h.world.distance_to(boss.world), 0.1) if is_instance_valid(boss) else 0.0])
	if share > float(B["worst"]):
		B["worst"] = snappedf(share, 0.001)
		B["worst_by"] = str(it["id"]) if it != null and who == kind else who
	if how == "stand":
		_spot_seen["hits"] = int(_spot_seen.get("hits", 0)) + 1
		var S: Dictionary = _spot_seen.get("by", {})
		var n: String = str(it["id"]) if it != null and who == kind else who
		S[n] = int(S.get(n, 0)) + 1
		_spot_seen["by"] = S
		if not _spot_seen.has("first"):
			_spot_seen["first"] = _stand_t


func after(dt: float) -> void:
	if not on or not is_instance_valid(h):
		return
	t += dt
	if h.blow_log == null:
		h.blow_log = []
		_seen_n = 0
	if h.blow_log.size() < _seen_n:
		_seen_n = 0
	if is_instance_valid(boss):
		for k in range(_seen_n, h.blow_log.size()):
			_blow(h.blow_log[k])
	_seen_n = h.blow_log.size()
	# (fallen, and up again: the practice room's rule; no flask drunk)
	if h.practice and h.life >= h.max_life - 0.5 and _was_life < h.max_life * 0.5 and M.loot.potions == _pots:
		B["falls"] += 1
		B["fell_at"].append(snappedf(t, 0.1))
	_was_life = h.life
	_pots = M.loot.potions
	if not is_instance_valid(boss) or boss.dead:
		return
	var p: Vector2 = h.world
	var d := p.distance_to(boss.world)
	var D: Dictionary = B["d"]
	D["n"] += 1
	D["sum"] += d
	D["near"] += 1 if d < 4.5 else 0
	D["band"] += 1 if d >= 5.5 and d <= 8.5 else 0
	D["far"] += 1 if d > 8.5 else 0
	# (he walks after him, and nothing comes of it; or stands and does nothing)
	var step: float = boss.world.distance_to(_b_was)
	_b_was = boss.world
	var V: Dictionary = B["vain"]
	var raw: String = _raw()[1]
	# (nor while the hero hangs on the Warden's chain, or runs from his gate: something is asked of them then)
	var asked: bool = kind == "warden" and (R._bound() or R.gate != null and is_instance_valid(R.gate) and R.gate.phase in ["falls", "red"])
	if (raw == "" or raw in WALKS.get(kind, [])) and d > 3.0 and not asked:
		_walks += dt
		if step < dt * 0.3:
			_stands += dt
			V["stands"] = maxf(V["stands"], _stands)
		else:
			_stands = 0.0
		if _walks > float(V["longest"]):
			V["longest"] = _walks
			V["at"] = t
		V["all"] += dt
	else:
		_walks = 0.0
		_stands = 0.0
	if not _reachable():
		B["gone"] += dt
	if _way_clear(p, boss.world):
		B["clear"] += dt
	_picture_holds(dt)
	_shots_fly()
	# (is he drawn at all?)
	if M._arg("tell") != "" and boss.get("_sprite") != null and not kind in ["ratking", "moth"] and (boss._sprite.texture == null or not boss.visible or not boss._sprite.is_visible_in_tree()):
		print("RANGEDTELL UNSEEN %.2f %s: texture %s, he %s, sprite %s, at %s" % [t, _raw()[1], boss._sprite.texture != null, boss.visible, boss._sprite.is_visible_in_tree(), boss.position])
	var tile := "%d,%d" % [floori(p.x), floori(p.y)]
	B["heat"][tile] = snappedf(float(B["heat"].get(tile, 0.0)) + dt, 0.01)


## Are both of them in the picture, whole?
const WIDE := {"warden": 0.42, "headsman": 0.4, "stoker": 0.5, "chained": 0.45, "amalgam": 0.6, "unfinished": 0.45, "queen": 0.55, "stag": 0.6, "ratking": 0.75, "princess": 0.35, "gking": 0.4, "moth": 0.7}


const Sight := preload("res://scripts/sight.gd")
var _blinds := 0.0


func _drawn() -> bool:
	if R != null and R.has_method("seen_by"):
		return R.seen_by(boss)
	# (a floor without the dark over what is not seen yet shows all: main.gd)
	if M.look == null or not M.look._fogged:
		return true
	var to: Vector2 = boss.world - h.world
	var d := to.length()
	if d > Sight.RADIUS:
		return false
	var end := Vector2i(floori(boss.world.x), floori(boss.world.y))
	var s := 0.0
	while s <= d:
		var q: Vector2 = h.world + to / maxf(d, 0.01) * s
		var x := Vector2i(floori(q.x), floori(q.y))
		if x == end:
			return true
		if not M.map.sight_at(x.x, x.y):
			return false
		s += Sight.STEP
	return true


func _picture_holds(dt: float) -> void:
	var C: Transform2D = M.get_viewport().get_canvas_transform()
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var glass := Rect2(Vector2.ZERO, V)
	var hp: Vector2 = C * (h.position + Vector2(0, -40))
	var Pic: Dictionary = B["pic"]
	if not glass.has_point(hp):
		Pic["hero_out"] += dt
	var gone := false
	if _reachable() or kind == "headsman":
		var high: float = boss._head() * 2.0
		var foot: Vector2 = boss.position
		if kind == "moth":
			var q: Vector2 = Iso.to_screen(R.pos.x, R.pos.y)
			foot = q
		var half: float = high * float(WIDE.get(kind, 0.4))
		var body := Rect2(C * (foot + Vector2(-half, -high)), Vector2.ZERO).expand(C * (foot + Vector2(half, 4.0)))
		if not glass.has_point(C * (foot + Vector2(0, -high * 0.6))):
			gone = true
			Pic["boss_out"] += dt
		elif not glass.encloses(body):
			Pic["boss_cut"] += dt
	# (NOT DRAWN AT ALL: the game shows a monster only while the hero sees the tile it stands on, sight.gd RADIUS tiles off at the most; many checks see all, so it
	# is reckoned here)
	if not _drawn():
		Pic["unseen"] += dt
		_blinds += dt
		var doing: String = _raw()[1] if _raw()[1] != "" else "walks"
		Pic["unseen_doing"][doing] = snappedf(float(Pic["unseen_doing"].get(doing, 0.0)) + dt, 0.01)
		if _blinds > float(Pic["unseen_longest"]):
			Pic["unseen_longest"] = _blinds
			Pic["unseen_at"] = t
	else:
		_blinds = 0.0
	_outs = _outs + dt if gone else 0.0
	if _outs > float(Pic["longest"]):
		Pic["longest"] = _outs
		Pic["at"] = t


## His shots, each to its end: did it strike, was it spent, or did something stop it on the way to somebody he had clear in sight?
func _shots_fly() -> void:
	if h.kit == null or h.kit.get("shots") == null:
		return
	var S: Dictionary = B["shots"]
	var here := {}
	for s in h.kit.shots:
		if not s.has("_rh"):
			s["_rh"] = S["n"]
			S["n"] += 1
			_shots[s["_rh"]] = {"s": s, "saw": M._monsters.sees(h.world, boss.world), "clear": _way_clear(h.world, boss.world), "from": h.world, "to": boss.world}
		here[s["_rh"]] = true
	for k in _shots.keys():
		if here.has(k):
			continue
		var q: Dictionary = _shots[k]
		_shots.erase(k)
		var s: Dictionary = q["s"]
		var at := Vector2(float(s["x"]), float(s["y"]))
		var u := Vector2(float(s["vx"]), float(s["vy"])).normalized()
		if not (s["hit"] as Array).is_empty() or at.distance_to(boss.world) < boss.r + 0.8:
			S["hit"] += 1
			continue
		var stop := Vector2.INF
		for i in range(0, 4):
			var x: Vector2 = at + u * 0.25 * i
			if not h.shot_clear(x.x, x.y):
				stop = x
				break
		if stop == Vector2.INF:
			S["spent"] += 1
			continue
		S["stopped"] += 1
		# (before it came to him, though the hero saw him past it)
		if q["saw"] and stop.distance_to(q["from"]) < (q["from"] as Vector2).distance_to(q["to"]) - boss.r - 0.3 and absf((stop - q["from"]).normalized().angle_to((q["to"] - q["from"]).normalized())) < 0.12:
			S["seen"] += 1
			S["at"].append([snappedf(stop.x, 0.1), snappedf(stop.y, 0.1), snappedf(q["from"].x, 0.1), snappedf(q["from"].y, 0.1)])
