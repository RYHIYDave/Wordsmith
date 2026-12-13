## THE LAUNCH AUDIT (13 Dec 2026, report branch audit/balance; never merged into the game): EVERY BOSS AND HIS BARRIER GAPS.
##   --only=audit_boss --boss=<kind>   (WS_PROFILE_CLS, WS_PROFILE_PLAYERS, WS_PROFILE_SIDES as the profile run's; sides "on" = live)
## The profile fight run (check_boss_profile.gd) as it is, with a watcher beside each fight: every frame, whether the boss is in a
## move or waiting, the hero's Barrier and life. Each harm that lands (a fall of his Barrier or life, blows within 0.2 s one) is kept
## with his Barrier just before it (full = 99% or more of its most). Per fight: the fight's length, the share of it the boss spends
## in no move, the time from one move's start to the next, the harms that land, the share that land on a FULL Barrier (it filled
## again since the last), the share that reach his life, the time between harms. Lines AUDITBOSS; <shots>/audit_boss_<kind>.txt.
extends "res://scripts/check_boss_profile.gd"

var _alines: Array = []
var _watching = null
var _order: Array = []
var _fi := 0


func _say(s: String) -> void:
	_alines.append(s)
	print("AUDITBOSS " + s)


func run(main, hero, d: String) -> void:
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var sides: PackedStringArray = (OS.get_environment("WS_PROFILE_SIDES") if OS.has_environment("WS_PROFILE_SIDES") else "off on").split(" ", false)
	var players: PackedStringArray = (OS.get_environment("WS_PROFILE_PLAYERS") if OS.has_environment("WS_PROFILE_PLAYERS") else "careless good").split(" ", false)
	for s in sides:
		for p in players:
			for c in classes:
				_order.append("%s %s %s" % [s, p, c])
	before_fight = Callable(self, "_bf")
	await super.run(main, hero, d)
	var k: String = main._arg("boss") if main._arg("boss") != "" else "chained"
	var fa := FileAccess.open("%s/audit_boss_%s.txt" % [d, k], FileAccess.WRITE)
	if fa != null:
		fa.store_string("\n".join(_alines) + "\n\n" + "\n".join(out) + "\n")
		fa.close()


func _bf() -> void:
	if _boss == null or not is_instance_valid(_boss) or _boss.dead or is_same(_boss, _watching):
		return
	_watching = _boss
	var label: String = _order[_fi] if _fi < _order.size() else "?"
	_fi += 1
	_watch(_boss, label)


func _watch(boss, label: String) -> void:
	var t := 0.0
	var idle := 0.0
	var starts: Array = []
	var prev = null
	var pb: float = h.barrier
	var pl: float = h.life
	var harms: Array = []
	var cur = null
	var full_t := 0.0
	var wl := 0.0
	await M.get_tree().process_frame
	while is_instance_valid(boss) and not boss.dead and is_same(_boss, boss) and t < 400.0:
		await M.get_tree().process_frame
		if not is_instance_valid(boss):
			break
		var dt: float = M.get_process_delta_time()
		t += dt
		var a = _act(boss)
		if a == null or (a is Dictionary and a.is_empty()):
			idle += dt
		elif not is_same(a, prev):
			starts.append(t)
		prev = a
		if h.max_barrier > 0.0 and h.barrier >= h.max_barrier * 0.99:
			full_t += dt
		var db: float = pb - h.barrier
		var dl: float = pl - h.life
		if db > 0.5 or dl > 0.5:
			if cur == null or t - float(cur["t1"]) > 0.2:
				cur = {"t0": t, "t1": t, "bfull": pb >= h.max_barrier * 0.99, "bfrac": pb / maxf(1.0, h.max_barrier), "life": 0.0, "bar": 0.0}
				harms.append(cur)
			cur["t1"] = t
			cur["bar"] = float(cur["bar"]) + maxf(0.0, db)
			cur["life"] = float(cur["life"]) + maxf(0.0, dl)
		pb = h.barrier
		pl = h.life
	var n := harms.size()
	var nfull := 0
	var nlife := 0
	var gaps: Array = []
	for i in n:
		if harms[i]["bfull"]:
			nfull += 1
		if float(harms[i]["life"]) > 0.5:
			nlife += 1
		if i > 0:
			gaps.append(float(harms[i]["t0"]) - float(harms[i - 1]["t1"]))
	var mgaps: Array = []
	for i in range(1, starts.size()):
		mgaps.append(float(starts[i]) - float(starts[i - 1]))
	_say("%s %s: fight %.0f s (%s), boss in no move %.0f%% of it, moves begun %d (one every %.1f s, median gap %.1f s, longest %.1f s); harms landed %d, on a FULL barrier %d (%.0f%%), reaching life %d (%.0f%%); gap between harms median %.1f s, %d of %d gaps over 5 s (barrier full again); barrier full %.0f%% of the fight" % [
		label, str(boss.kind) if is_instance_valid(boss) else kind, t, "he fell" if (not is_instance_valid(boss) or boss.dead) else "cap", 100.0 * idle / maxf(0.01, t), starts.size(),
		t / maxf(1, starts.size()), _median(mgaps), _maxa(mgaps), n, nfull, 100.0 * nfull / maxf(1, n), nlife, 100.0 * nlife / maxf(1, n), _median(gaps),
		gaps.filter(func(g): return g > 5.0).size(), gaps.size(), 100.0 * full_t / maxf(0.01, t)])


static func _median(a: Array) -> float:
	if a.is_empty():
		return -1.0
	var b := a.duplicate()
	b.sort()
	return float(b[b.size() / 2])


static func _maxa(a: Array) -> float:
	var m := -1.0
	for x in a:
		m = maxf(m, float(x))
	return m
