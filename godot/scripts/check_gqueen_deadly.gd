## HOW DEADLY THE QUEEN OF GLASS'S NEW FIGHT IS (act3/gqueen_fight.gd), as check_ratking_deadly.gd measures the others and in its own lines
## (`RKDEADLY {...}`): `--only=gqueendeadly --boss=gqueen --gqueenfight=1 --placesanew=18 --shots=<dir>`; WS_PROFILE_CLS the heroes,
## WS_RK_FIGHTS fights each of each hand. What the middling hand reads of her new moves, and what he goes for in the ring of mirrors, is here.
## With `--far=1` whoever plays keeps six to eight tiles from her, walking off as she comes. Then a line `GQHITS`: each move, how often begun, how often it hit.
extends "res://scripts/check_ratking_deadly.gd"

const FF := preload("res://scripts/act3/gqueen_fight.gd")
const FK := preload("res://scripts/act3/gqueen_fight_marks.gd")
const GREAT_DANGER := {"gqueen:f_pawn": 1, "gqueen:f_second": 1}

var _w: Array = []
var _hand := ""
var _guess := -1


func _fight(cls: String, f: int, player: String, cap: float, film_dir := "", film_for := 0.0) -> Dictionary:
	_hand = player
	var r: Dictionary = await super._fight(cls, f, player, cap, film_dir, film_for)
	var used := {}
	for i in r["begun_ids"]:
		var k := str(i).trim_prefix("gqueen:")
		used[k] = int(used.get(k, 0)) + 1
	var hits := {}
	for b in r["blows"]:
		var k := str(b["mv"]).trim_prefix("gqueen:")
		hits[k] = int(hits.get(k, 0)) + (1 if int(b["idx"]) <= 1 else 0)
	print("GQPIECES " + JSON.stringify(FK.told))
	FK.told = {}
	print("GQHITS " + JSON.stringify({"cls": cls, "hand": player, "far": M._arg("far"), "used": used, "hits": hits}))
	return r


func _dgr(boss, t: float, dangers: Array, fn: Callable, shows: float, strike: float, over: float, label: String, more := {}) -> void:
	_born(boss, {"shape": "fn", "fn": fn, "show": shows, "len": strike - shows, "until": t + over, "label": label}.merged(more, true), t, dangers, _w)


func _act_danger(boss, act, t: float, dangers: Array, warned: Array) -> void:
	_w = warned
	var id := _id_of(boss, act)
	match id:
		"gqueen:lash":
			var ls: Dictionary = FF.LS
			var w: Vector2 = boss.face
			var far: float = boss.h2.train.left * FF.Train.LINK + 0.35
			var arc := func(q: Vector2) -> bool:
				var d: Vector2 = q - boss.world
				return d.length() < far + 0.15 and fposmod(rad_to_deg(w.angle_to(d)) - 60.0, 360.0) + 60.0 < 180.0 + float(ls["a"]) + 6.0 and fposmod(rad_to_deg(w.angle_to(d)) - 60.0, 360.0) + 60.0 > 180.0 - float(ls["a"]) - 6.0
			_dgr(boss, t, dangers, arc, 0.0, 0.74, float(ls["stop"]) + 0.1, id)
		"gqueen:rake":
			var from: Vector2 = boss.world
			var f: Vector2 = boss.face
			var rk: Dictionary = FF.RK
			var fan := func(q: Vector2) -> bool:
				var d := q - from
				return d.length() < float(rk["reach"]) + 0.45 + PAD and absf(f.angle_to(d)) < float(rk["half"]) * (1.0 if d.length() > 1.6 else 2.7) + 0.08
			_dgr(boss, t, dangers, fan, 0.0, float(rk["hit"]), float(rk["hit"]) + 0.05, id)


func _mark_danger(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	_w = warned
	match str(p.get("a1", "")):
		"gqueen:f_furrow":
			var at := Vector2(p["x"], p["y"])
			var f := Vector2(p["fx"], p["fy"])
			var lane := func(q: Vector2) -> bool:
				var d := q - at
				return d.dot(f) > -0.3 and d.dot(f) < FK.RAKE_LONG + 0.1 and absf(d.x * f.y - d.y * f.x) < float(FK.BITE["half"]) + 0.1
			_dgr(boss, t, dangers, lane, 0.0, 0.25, float(p["dur"]) - 0.5, "furrow", {"quiet": true})
		"gqueen:f_line":
			var L: Array = p["line"]
			var len_: float = float(FF.LN["go"]) - float(FF.LN["turn"])
			_dgr(boss, t, dangers, func(q: Vector2) -> bool: return L.slice(1).any(func(s): return absf(q.x - s.x - 0.5) < 0.62 and absf(q.y - s.y - 0.5) < 0.62), 0.0, len_ + 0.1, len_ + 0.45, "line")
		"gqueen:f_second":
			var reach: float = float(FK.SECOND["reach"]) + PAD
			var fan := func(q: Vector2) -> bool:
				var d := q - Vector2(p["x"], p["y"])
				return d.length() < reach and absf(Vector2(p["fx"], p["fy"]).angle_to(d)) < 0.75
			_dgr(boss, t, dangers, fan, 0.45, float(FK.SECOND["hit"]), float(FK.SECOND["hit"]) + 0.05, "second")
		"gqueen:f_sun":
			var W: Array = p["way"]
			for i in W.size() - 1:
				var a: Vector2 = W[i]
				var b: Vector2 = W[i + 1]
				var near := func(q: Vector2) -> bool: return not p.has("back") and FF._near(q, a.lerp(b, 0.12), b) < float(FK.SUN["half"]) + PAD * 0.7
				_dgr(boss, t, dangers, near, 0.5, float(FK.SUN["throws"]) + i * float(FK.SUN["leg"]), float(FK.SUN["over"]), "beam", {"quiet": i > 0})


## (`--rangedhand=far`: the hero's thumbs are taken by one who keeps six to eight tiles off, and what happens is written down: check_gqueen_ranged.gd)
func run(main, hero, d: String) -> void:
	if main._arg("rangedhand") != "":
		var ranged = load("res://scripts/check_gqueen_ranged.gd").new()
		ranged.begin(main, hero, main._arg("rangedhand"), d)
		main.add_child(ranged)
	await super(main, hero, d)


## (once a frame of the middling hand's: what of her marks has changed)
func _escape(boss, dangers: Array, t: float) -> Dictionary:
	own_marks(boss, dangers, t)
	return super(boss, dangers, t)


func own_marks(boss, dangers: Array, t: float) -> void:
	# (each reader for himself)
	var READ := "_read%d" % get_instance_id()
	for p in M._monsters.perils.list:
		var n := str(p.get("a1", ""))
		if n == "gqueen:f_pawn" and p["st"] == "lean" and not p.has(READ):
			p[READ] = true
			var f: Vector2i = p["way"]
			var on: Vector2 = FK._mid((p["sq"] as Vector2i) + f + Vector2i(-f.y, f.x) * int(p["side"]))
			_dgr(boss, t, dangers, func(q: Vector2) -> bool: return absf(q.x - on.x) < float(FK.PAWN["half"]) + 0.08 and absf(q.y - on.y) < float(FK.PAWN["half"]) + 0.08, 0.0, float(FK.PAWN["lean"]) + float(FK.PAWN["fall"]), 0.8, "pawn")
		elif n == "gqueen:f_ring" and p.has("aim") and not p.has(READ):
			p[READ] = true
			var a: Vector2 = p["spots"][int(p["true"])]
			var b: Vector2 = p["aim"]
			b += (b - a).normalized() * 1.6
			_dgr(boss, t, dangers, func(q: Vector2) -> bool: return float(p["left"]) < 0.4 and FF._near(q, a, b) < FF.FLY_HALF + PAD * 0.7, 0.0, float(FK.RING["aim"]), float(FK.RING["aim"]) + 0.3, "ring")


## In the ring of mirrors the middling hand goes for the glass he is not seen in, a second after they have risen; the one who never dodges
## for whichever is nearest. Before the thrown sun the middling hand goes for the nearest glass.
func _target(boss) -> Dictionary:
	if M._arg("far") == "1" and FF_id(boss) != "gqueen:inring":
		var off: Vector2 = h.world - boss.world
		if off.length() >= 6.0:
			# (far enough: he stands and shoots from there)
			return {"at": boss.world, "r": 1.7, "real": true}
		if off.length() < 6.0:
			# (away from her along whatever way there is most room)
			var best: Vector2 = h.world
			var far := -1.0
			for k in 16:
				var q: Vector2 = h.world + Vector2.from_angle(TAU * k / 16.0) * 1.6
				if M._monsters.clear(q.x, q.y, 0.35, false) and q.distance_to(boss.world) + 0.02 * k > far:
					far = q.distance_to(boss.world)
					best = q
			return {"at": best + (best - h.world).normalized() * 6.0, "r": 0.0, "real": true}
	for p in M._monsters.perils.list:
		var n := str(p.get("a1", ""))
		if n == "gqueen:f_ring" and float(p["left"]) < 0.0 and (p.get("panes", []) as Array).size() > 0:
			if float(p["t"]) < 1.0:
				return {"at": h.world, "r": 0.0, "real": false}
			var i: int = p["true"]
			if _hand != "good":
				var best := INF
				for k in p["spots"].size():
					var d: float = h.world.distance_to(p["spots"][k])
					if not p["panes"][k].gone and d < best:
						best = d
						i = k
			return {"at": p["spots"][i], "r": 0.0, "real": true}
	return super(boss)


func FF_id(boss) -> String:
	return _id_of(boss, _act(boss))
