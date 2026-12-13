## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance; never merged into the game): THE CURVE.
##   --only=audit_curve --cls=<class>  (WS_AUTORUN_FROM, WS_AUTORUN_TO as the autopilot's; WS_AUTORUN_LIFE the monsters' life share)
##   A fresh hero (or, with WS_AUDIT_TRIAL=1, the level select's test hero of each floor, made anew at each floor) plays each floor
##   with the autopilot (check_autorun.gd: nothing harms him). Each floor: who is on it as it is laid (kinds, life, blows, pay),
##   his level, experience and gold on arriving and leaving, what fell (gold, gear by rarity, words), every blow that would have
##   landed on him (by normal / elite / champion / boss) after his armour, dodge and resistances, against his life and barrier,
##   and his own damage: each monster's time from his first hit on it to its death, by its rank.
## Lines AUDITCURVE; written to <shots>/curve_<cls>.txt.
extends "res://scripts/check_autorun.gd"

const SaveA := preload("res://scripts/save.gd")
const Prof := preload("res://scripts/check_boss_profile.gd")
var _beh := {}

var _lines: Array = []
var _cls := ""
var _run := true
var _samp := {}


func _say(s: String) -> void:
	_lines.append(s)
	print("AUDITCURVE " + s)


func run(main, hero, d: String) -> void:
	_cls = main._arg("cls") if main._arg("cls") != "" else "warrior"
	if hero.cls != _cls:
		main.set_class(_cls, true)
	# (the touch stick, untouched, holds him still every frame: put aside, as the profile run does)
	if main._touch != null:
		main._touch.on = false
	await super.run(main, hero, d)
	var fa := FileAccess.open("%s/curve_%s.txt" % [d, _cls], FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(_lines) + "\n")
		fa.close()


static func rank_of(m) -> String:
	if m.boss:
		return "boss"
	if m.champion:
		return "champion"
	if m.elite:
		return "elite"
	if str(m.rarity) == "minion":
		return "minion"
	return "normal"


func _census(f: int) -> void:
	var by := {}
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead:
			continue
		var k := rank_of(m)
		if not by.has(k):
			by[k] = {"n": 0, "life": 0.0, "dmg": 0.0, "xp": 0.0, "kinds": {}}
		var b: Dictionary = by[k]
		b["n"] += 1
		b["life"] += m.max_life
		b["dmg"] += (m.dmg_min + m.dmg_max) * 0.5
		b["xp"] += m.xp
		b["kinds"][str(m.kind)] = int(b["kinds"].get(str(m.kind), 0)) + 1
	var xp_all := 0.0
	for k in by:
		xp_all += float(by[k]["xp"])
	_say("floor %d (%s) ARRIVE level %d xp %.0f/%.0f gold %d life %d barrier %d armour-cut %.2f dodge %.2f | pay on floor %.0f (x%.2f by gap now) = %.2f levels' worth" % [f, M.files_of("floor%d" % f), M.loot.level, M.loot.xp, M.loot.xp_to_next(M.loot.level), M.loot.gold,
		h.max_life, h.max_barrier, h.armour_cut() if h.has_method("armour_cut") else -1.0, h.dodge_chance() if h.has_method("dodge_chance") else -1.0,
		xp_all, M.loot.kill_xp_scale(), xp_all * M.loot.kill_xp_scale() / M.loot.xp_to_next(M.loot.level)])
	for k in ["normal", "minion", "elite", "champion", "boss"]:
		if by.has(k):
			var b: Dictionary = by[k]
			var n := float(b["n"])
			_say("  %-8s n %3d  life avg %7.0f  blow avg %6.1f (%3.0f%% of his life+barrier)  xp avg %6.1f  kinds %s" % [k, b["n"], b["life"] / n, b["dmg"] / n,
				100.0 * b["dmg"] / n / maxf(1.0, h.max_life + h.max_barrier), b["xp"] / n, str(b["kinds"])])


func _sampler() -> void:
	var lastl := {}
	var first := {}
	var ttk := {}
	var dealt := 0.0
	var eng := 0.0
	var since := 99.0
	var blows := {}
	var t := 0.0
	h.blow_log = []
	while _run:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var hit_now := false
		for m in M._monsters.list:
			if not is_instance_valid(m):
				continue
			var id: int = m.get_instance_id()
			var was: float = float(lastl.get(id, m.life))
			var l: float = maxf(0.0, m.life) if not m.dead else 0.0
			if l < was - 0.01:
				dealt += was - l
				hit_now = true
				if not first.has(id):
					first[id] = t
			if m.dead and first.has(id) and not ttk.has(id):
				var k := rank_of(m)
				ttk[id] = true
				if not _samp.has(k):
					_samp[k] = []
				_samp[k].append(t - float(first[id]))
			lastl[id] = l
			_watch_one(m, dt)
		since = 0.0 if hit_now else since + dt
		if since < 1.0:
			eng += dt
		if h.blow_log is Array:
			for lb in h.blow_log:
				var src = lb.get("by")
				var k := "other"
				if src != null and is_instance_valid(src) and src.get("boss") != null:
					k = rank_of(src)
				if not blows.has(k):
					blows[k] = {"n": 0, "dodged": 0, "sum": 0.0, "top": 0.0}
				var b: Dictionary = blows[k]
				b["n"] += 1
				if lb.get("dodged", false) or lb.get("blocked", false):
					b["dodged"] += 1
				else:
					var x: float = float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))
					b["sum"] += x
					b["top"] = maxf(float(b["top"]), x)
			h.blow_log.clear()
	_samp["_dealt"] = dealt
	_samp["_eng"] = eng
	_samp["_blows"] = blows


## What each kind does, watched every frame: awake time, moves begun by name, ground walked, time standing still in no move while
## he is out of its reach (more than 2.5 tiles off), and the moves its rules have that it never began.
func _watch_one(m, dt: float) -> void:
	if m.dead or str(m.state) in ["sleep", "rise", "dead", "dying"]:
		return
	var k := str(m.kind)
	if not _beh.has(k):
		var ids := {}
		for a in Prof._acts(m):
			if a is Dictionary and a.has("id"):
				ids[str(a["id"])] = 0
		_beh[k] = {"n": {}, "awake": 0.0, "walk": 0.0, "still": 0.0, "acts": ids, "pos": {}, "prev": {}}
	var b: Dictionary = _beh[k]
	var id: int = m.get_instance_id()
	b["n"][id] = true
	b["awake"] += dt
	var p0 = b["pos"].get(id)
	var mv := 0.0 if p0 == null else (m.world as Vector2).distance_to(p0)
	b["pos"][id] = m.world
	b["walk"] += mv
	var a = Prof._act(m)
	var has_act: bool = a != null and not (a is Dictionary and a.is_empty())
	if has_act and not is_same(a, b["prev"].get(id)):
		var nm := Prof._id_of(m, a)
		if nm == "":
			nm = "?"
		b["acts"][nm] = int(b["acts"].get(nm, 0)) + 1
	b["prev"][id] = a if has_act else null
	if not has_act and mv < 0.002 and (m.world as Vector2).distance_to(h.world) > 2.5:
		b["still"] += dt


func _play(f: int, life_k: float) -> Dictionary:
	if OS.get_environment("WS_AUDIT_TRIAL") == "1":
		M.set_class(_cls, true)
		SaveA.restore_run(M, M.trial_run(_cls, f))
		M.loot.derive()
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.5)
		M.loot.derive()
	_census(f)
	var g0: int = M.loot.gold
	var lv0: int = M.loot.level
	var xp_tot0: float = _xp_total()
	var nd0: int = M.loot._drops.size()
	_samp = {}
	_run = true
	_sampler()
	var r: Dictionary = await super._play(f, life_k)
	_run = false
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	var gold_fell := 0
	var gear := [0, 0, 0, 0, 0, 0]
	var words := 0
	var orbs := 0
	for dd in M.loot._drops:
		match str(dd["kind"]):
			"gold":
				gold_fell += int(dd.get("amount", 0))
			"gear":
				gear[clampi(int(dd["item"].get("rarity", 0)), 0, 5)] += 1
			"word":
				words += 1
			"orb":
				orbs += 1
	var dealt: float = float(_samp.get("_dealt", 0.0))
	var eng: float = float(_samp.get("_eng", 0.0))
	_say("floor %d LEAVE level %d (+%d) xp gained %.0f; %d of %d dead, boss %s, %.0f s; gold picked %d, lying %d; gear lying by rarity %s; words lying %d; orbs %d; his damage %.0f in %.0f s engaged = %.0f a second" % [f,
		M.loot.level, M.loot.level - lv0, _xp_total() - xp_tot0, r["dead"], r["all"], "dead" if r["boss"] else "alive", r["t"], M.loot.gold - g0, gold_fell, str(gear), words, orbs, dealt, eng, dealt / maxf(1.0, eng)])
	for k in ["normal", "minion", "elite", "champion", "boss"]:
		if _samp.has(k):
			var a: Array = _samp[k]
			a.sort()
			var s := 0.0
			for x in a:
				s += float(x)
			_say("  kill time %-8s n %3d  mean %6.2f s  median %6.2f s  longest %6.2f s" % [k, a.size(), s / a.size(), float(a[a.size() / 2]), float(a[-1])])
	for k in _beh:
		var b: Dictionary = _beh[k]
		var aw: float = maxf(0.01, float(b["awake"]))
		var never: Array = []
		var parts: Array = []
		for nm in b["acts"]:
			if int(b["acts"][nm]) == 0:
				never.append(nm)
			else:
				parts.append("%s %.1f/min" % [nm, 60.0 * float(b["acts"][nm]) / aw])
		_say("  kind %-11s seen awake %2d, %5.0f s awake in all; walks %.2f tiles a second; stands still in no move, him >2.5 tiles off, %3.0f%% of its awake time; moves begun: %s; NEVER begun: %s" % [k, b["n"].size(), aw, float(b["walk"]) / aw, 100.0 * float(b["still"]) / aw, ", ".join(parts) if not parts.is_empty() else "none", ", ".join(never) if not never.is_empty() else "-"])
	_beh = {}
	var bl: Dictionary = _samp.get("_blows", {})
	for k in bl:
		var b: Dictionary = bl[k]
		var landed: int = int(b["n"]) - int(b["dodged"])
		_say("  blows on him by %-8s %4d (%d dodged)  landed avg %6.1f = %3.0f%% of life+barrier, biggest %6.1f = %3.0f%%" % [k, b["n"], b["dodged"],
			float(b["sum"]) / maxf(1, landed), 100.0 * float(b["sum"]) / maxf(1, landed) / maxf(1.0, h.max_life + h.max_barrier), float(b["top"]), 100.0 * float(b["top"]) / maxf(1.0, h.max_life + h.max_barrier)])
	return r


func _xp_total() -> float:
	var s: float = M.loot.xp
	for l in range(1, M.loot.level):
		s += M.loot.xp_to_next(l)
	return s
