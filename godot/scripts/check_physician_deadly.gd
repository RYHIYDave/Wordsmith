## HOW DEADLY THE PHYSICIAN'S NEW FIGHT IS (`--only=physiciandeadly --physicianfight=1 --boss=physician`; tools/physician_deadly.sh runs all six heroes): the
## fights of check_ratking_deadly.gd by its two hands ("middling", 0.6 s after it shows; "never dodges"); his moves read as ph_fight.gd strikes them.
## `--hand=far`: one who keeps six tiles off and shoots, dodging as the middling one does (HELPERS.md 16). A line a fight, and per move how often he
## made it and how often it hit (his rules' own tally).
extends "res://scripts/check_ratking_deadly.gd"

const F := preload("res://scripts/act2/ph_fight.gd")
var _dg = null
var _wn = null
var _t0 := 0.0
var _clock0 := 0.0
var _clock := 0.0
var _hand := ""
var _seen := ""
var _boss_was = null
var _tally := {}
var _roll_at := 0.0


func _now() -> float:
	return _t0 + _clock - _clock0


func _act_danger(boss, act, t: float, dangers: Array, warned: Array) -> void:
	if boss.h2.get_script().resource_path != F.new().get_script().resource_path:
		super._act_danger(boss, act, t, dangers, warned)
		return
	_dg = dangers
	_wn = warned
	_t0 = t
	_clock0 = _clock
	var id := str(F.ACTS[int(act["i"])]["id"])
	match id:
		"physician:rap":
			_born(boss, {"shape": "fn", "label": id, "fn": func(q: Vector2) -> bool:
				var r := F.from_figure(boss.world, boss.face, 1, q)
				return r.x > F.RAP["over"] - 0.05 and r.x < F.RAP["to"] + 0.25 and absf(r.y) < 1.15, "len": 1.0 - 0.13, "show": 0.13, "until": t + 1.05}, t, dangers, warned)
		"physician:club":
			_born(boss, {"shape": "fn", "label": id, "fn": func(q: Vector2) -> bool: return q.distance_to(boss.world + boss.face * float(F.CLUB["at"])) < float(F.CLUB["r"]) + 0.2, "len": 0.75, "until": t + 0.8}, t, dangers, warned)
		"physician:lens":
			_born(boss, {"shape": "fn", "label": id, "quiet": true, "fn": func(q: Vector2) -> bool:
				var d: Vector2 = q - boss.world
				return absf(wrapf(d.angle() - boss.face.angle(), -PI, PI)) < 0.3, "len": 1.4, "until": t + 2.7}, t, dangers, warned)


## (every frame: what is no act of his but a phase of one; and the swipe off the bed)
func _watch() -> void:
	super._watch()
	_clock += M.get_process_delta_time()
	var b = _boss
	if b == null or not is_instance_valid(b) or b.h2 == null or b.h2.get("tally") == null:
		return
	if b != _boss_was:
		_boss_was = b
		_seen = ""
	_tally = b.h2.tally
	if _hand == "never":
		return
	var now := ""
	var a = b.h2.act
	if a != null and a.has("ph"):
		now = str(a["ph"])
		if now == "aim" and _seen != "aim" and _dg != null:
			var f := func(q: Vector2) -> bool:
				var r := F.from_figure(b.world, b.face, 1, q)
				return r.x > 0.3 and r.x < 13.0 and absf(r.y) < 1.0
			_born(b, {"shape": "fn", "label": "physician:bed", "fn": f, "len": 1.15, "until": _now() + 1.9}, _now(), _dg, _wn)
		if b.h2.hall != null and b.h2.hall.carried:
			# (half the time he thinks of it in time, half a second late or more)
			if _roll_at == 0.0:
				_roll_at = randf_range(0.7, 3.2)
			if float(a["pt"]) > _roll_at and now == "carry":
				h.auto_roll = h.world + Vector2(1, 1)
		else:
			_roll_at = 0.0
	elif b.h2.dose == "green" and not b.h2._dart.is_empty():
		now = "dart%d" % int(b.h2.tally.get("dart", [0])[0])
		if now != _seen and _dg != null:
			var at: Vector2 = b.world
			var way: Vector2 = b.h2._dart["way"]
			_born(b, {"shape": "fn", "label": "physician:dart", "fn": func(q: Vector2) -> bool:
				var r := F.from_figure(at, way, 1, q)
				return r.x > 0.0 and r.x < 9.0 and absf(r.y) < 0.85, "len": minf(0.9, h.world.distance_to(at) / 6.4), "until": _now() + 1.0}, _now(), _dg, _wn)
	_seen = now


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "physician"
	var classes: PackedStringArray = OS.get_environment("WS_PROFILE_CLS").split(" ", false) if OS.has_environment("WS_PROFILE_CLS") else PackedStringArray(["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"])
	var fights := int(OS.get_environment("WS_RK_FIGHTS")) if OS.has_environment("WS_RK_FIGHTS") else 2
	var hands: PackedStringArray = OS.get_environment("WS_HANDS").split(" ", false) if OS.has_environment("WS_HANDS") else PackedStringArray(["middling", "never"])
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	M.get_tree().process_frame.connect(_watch)
	for cls in classes:
		for hand in hands:
			for n in fights:
				seed(9000 + 31 * all.find(cls) + 1000 * n + (5 if hand == "middling" else 0) + int(OS.get_environment("WS_SEED")) * 7)
				REACT = 0.6
				_hand = hand
				_opens = []
				_tally = {}
				_boss_was = null
				if hand == "far":
					print("PHDEADLY " + JSON.stringify(await _far(cls, n)))
					continue
				var r: Dictionary = await _fight(cls, 14, "good" if hand == "middling" else "careless", 150.0)
				print("PHDEADLY " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "falls": r["falls"], "flasks": r["flasks"], "whole": r["whole"], "tally": _tally,
					"blows": r["blows"].map(func(b): return [str(b["mv"]).trim_prefix(kind + ":"), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)])}))
	print("PHDEADLY done")


## SIX TILES OFF, AND SHOOTING, all the while: he backs away from whoever comes, steps out of what he sees 0.6 s after it shows.
func _far(cls: String, n: int) -> Dictionary:
	await _trial(cls, 14)
	if M.sight != null:
		M.sight.see_all()
	var b = _boss_of()
	_boss = b
	for m in M._monsters.list:
		if is_instance_valid(m) and m != b:
			m.queue_free()
	await M._wait(0.2)
	_plain()
	h.practice = true
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.world = M._free_near(b.world + b.face * 6.0)
	h._place()
	if M._touch != null:
		M._touch.on = false
	b.wake_up()
	h.blow_log = []
	_dg = []
	_wn = []
	var t := 0.0
	var falls := 0
	var closest := 99.0
	var out := 0.0
	var way := Vector2.ZERO
	while t < 130.0 and is_instance_valid(b) and not b.dead:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if b.h2.act != null and b.h2.act.get("read") == null:
			b.h2.act["read"] = true
			_act_danger(b, b.h2.act, t, _dg, _wn)
		_dg = _dg.filter(func(x): return float(x["until"]) > t)
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if not h.alive:
			falls += 1
			h.revive(1.0) if h.has_method("revive") else null
			h.life = h.max_life
		var d: Vector2 = h.world - b.world
		closest = minf(closest, d.length())
		out -= dt
		if out <= 0.0:
			var e := _escape(b, _dg, t)
			if not e.is_empty():
				way = e["way"]
				out = float(e["dist"]) / 4.6
		if out > 0.0:
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
		elif absf(d.length() - 6.0) > 1.2:
			var w: Vector2 = d.normalized() * signf(6.0 - d.length())
			if d.length() < 6.0:
				# (into the corner no further: along the wall)
				for k in [0.0, 0.7, -0.7, 1.3, -1.3, 1.9, -1.9]:
					var q: Vector2 = h.world + w.rotated(k) * 0.9
					if b.mgr.clear(q.x, q.y, 0.3):
						w = w.rotated(k)
						break
			h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
		else:
			h._turn(-d.normalized())
			h.auto_attack = true
	var whole: float = h.max_life + h.max_barrier
	var bl: Array = []
	for lb in h.blow_log:
		if not lb.get("dodged", false):
			bl.append([str(lb.get("fm", "?")), snappedf((float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))) / whole, 0.001), 0.0])
	h.blow_log = null
	h.auto_dir = Vector2.ZERO
	return {"cls": cls, "hand": "far", "n": n, "won": not is_instance_valid(b) or b.dead, "t": roundi(t), "falls": falls, "flasks": 0, "whole": whole, "tally": _tally, "blows": bl}
