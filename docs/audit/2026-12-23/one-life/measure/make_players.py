import sys
R=sys.argv[1]
s=open(R+'/godot/scripts/check_autorun.gd').read()
a=s.index("func _play(f: int, life_k: float)"); b=s.index("## (whether he stands on the Swamp Colossus's stone itself")
p=s[a:b]
def rep(o,n):
    global p
    assert p.count(o)>=1,o
    p=p.replace(o,n)
rep("	h.unhurt = true\n","	h.unhurt = false\n	_begin(f)\n")
rep("		h.life = h.max_life\n		replan -= dt\n","		if _mid(dt, t):\n			continue\n		replan -= dt\n")
rep("if not is_instance_valid(m) or m.dead or skip.get(","if not is_instance_valid(m) or m.dead or m.boss or skip.get(")
rep("_nearest_spot(_burning(spots), dist)","_nearest_spot(_orbs(spots), dist)")
open(R+'/godot/scripts/ol_floor.gd','w').write('''extends "res://scripts/check_autorun.gd"
## MEASURING ONLY (never merged): the autopilot as a middling player who CAN be hurt.
const SaveO := preload("res://scripts/save.gd")
var falls: Array = []
var kinds := {}
var low := 1.0
var under := 0
var was_under := false
var last_by := ""
var recent: Array = []
var flasks := 0
var last_ev := -99.0
var winds := {}
var fl := 0

func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var cls: String = M._arg("cls")
	if M._touch != null:
		M._touch.on = false
	for sd in OS.get_environment("OL_SEEDS").split(" ", false):
		for fs in OS.get_environment("OL_FLOORS").split(" ", false):
			var f := int(fs)
			seed(int(sd) * 1000 + f)
			M.set_class(cls, true)
			var r: Dictionary = M.trial_run(cls, f)
			if f == 1:
				r = {"cls": cls, "mode": "normal", "level": 1, "xp": 0, "points": 0, "words": {"fire": 1}, "gold": 0, "depth": 1, "cleared": 0, "way": 1, "ring": true, "body": true}
			r["front"] = [["fire"], [], []] if f <= 5 else [["fire"], ["power"], []]
			SaveO.restore_run(M, r)
			M.loot.derive()
			await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
			await M._wait(1.5)
			M.loot.derive()
			h.life = h.max_life
			h.barrier = h.max_barrier
			M.loot.potions = M.loot.POTIONS
			var p: Dictionary = await _play(f, 1.0)
			h.blow_log = null
			print("OLFLOOR " + JSON.stringify({"cls": cls, "f": f, "seed": sd, "level": M.loot.level, "life": h.max_life, "bar": h.max_barrier, "t": p["t"], "dead": p["dead"], "all": p["all"], "stalls": p["stalls"], "falls": falls, "low": low, "under": under, "flasks": flasks, "kinds": kinds}))

func _begin(f: int) -> void:
	fl = f
	falls = []
	kinds = {}
	low = 1.0
	under = 0
	was_under = false
	recent = []
	flasks = 0
	last_ev = -99.0
	winds = {}
	last_by = ""
	h.blow_log = []

func _name(lb: Dictionary) -> String:
	var b = lb.get("by")
	if b == null or not is_instance_valid(b) or b.get("kind") == null:
		return "(ground or trap)"
	return str(b.kind) + ("*champion" if b.champion else ("*elite" if b.elite else "")) + ("*boss" if b.boss else "")

func _mid(dt: float, t: float) -> bool:
	var whole: float = maxf(1.0, h.max_life + h.max_barrier)
	for lb in h.blow_log:
		if lb.get("dodged", false) or lb.get("blocked", false):
			continue
		var x: float = (float(lb.get("dmg", 0.0)) + float(lb.get("barrier", 0.0))) / whole
		var n := _name(lb)
		if not kinds.has(n):
			kinds[n] = [0, 0.0, 0.0]
		kinds[n][0] += 1
		kinds[n][1] += x
		kinds[n][2] = maxf(kinds[n][2], x)
		recent.append([t, n, x])
		last_by = n
	h.blow_log.clear()
	recent = recent.filter(func(r): return t - r[0] < 6.0)
	if not h.alive:
		var by := {}
		for r in recent:
			by[r[1]] = snappedf(float(by.get(r[1], 0.0)) + r[2], 0.01)
		var near := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 8.0:
				near += 1
		falls.append({"t": snappedf(t, 0.1), "by": last_by, "last6": by, "near": near, "flasks_left": M.loot.potions})
		h.revive(4.0)
		h.barrier = h.max_barrier
		M._fell_for = -1.0
		M.loot.potions = M.loot.POTIONS
		h._place()
		return true
	var k: float = (h.life + h.barrier) / whole
	var lk: float = h.life / h.max_life
	if falls.is_empty():
		low = minf(low, k)
	if lk < 0.25 and not was_under:
		under += 1
	was_under = lk < 0.25 or (was_under and lk < 0.5)
	if lk < 0.35 and M.loot.potions > 0:
		M.loot.drink()
		flasks += 1
	if h.cls != "brawler" and t - last_ev > 4.0 and h.held <= 0.0:
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead or str(m.state) != "windup" or m.world.distance_to(h.world) > 3.5:
				winds.erase(m.get_instance_id() if is_instance_valid(m) else 0)
				continue
			var id: int = m.get_instance_id()
			if not winds.has(id):
				winds[id] = [t, randf() < 0.5]
			elif winds[id][1] and t - winds[id][0] >= 0.4:
				h.auto_lunge = h.world + (h.world - m.world).normalized() * 3.0
				last_ev = t
				winds.erase(id)
				break
	return false

func _orbs(kept: Dictionary) -> Array:
	var out: Array = _burning(kept)
	if out.is_empty() and h.life < h.max_life * 0.7:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 7.0:
				return out
		for d in M.loot._drops:
			if str(d["kind"]) == "orb" and d["at"].distance_to(h.world) < 10.0:
				var node = d
				out.append(Spot.new("orb", d["at"], func(): return not M.loot._drops.has(node)))
	return out


'''+p)
open(R+'/godot/scripts/ol_boss.gd','w').write('''extends "res://scripts/check_boss_profile.gd"
## MEASURING ONLY (never merged): each fight's first fall and how low he got.
var low := 1.0
var watch := false

func _trial(cls: String, f: int) -> void:
	await super._trial(cls, f)
	h.loadout.front[0] = ["fire"]
	if f > 5 and h.loadout.front.size() > 1:
		h.loadout.front[1] = ["power"]
	M.loot.derive()

func _fight(cls: String, f: int, player: String, cap: float, film_dir := "", film_for := 0.0) -> Dictionary:
	low = 1.0
	var tell := func() -> void:
		if h.practice and h.alive:
			low = minf(low, (h.life + h.barrier) / maxf(1.0, h.max_life + h.max_barrier))
	M.get_tree().process_frame.connect(tell)
	var rec: Dictionary = await super._fight(cls, f, player, cap)
	M.get_tree().process_frame.disconnect(tell)
	for one in ([[kind, rec]] + ([[PAIR[kind], rec["mate"]]] if rec.has("mate") else [])):
		var by := {}
		var first := {}
		for b in one[1].get("blows", []):
			var n: String = b["mv"]
			if not by.has(n):
				by[n] = [0, 0.0, 0.0]
			by[n][0] += 1
			by[n][1] += float(b["share"])
			by[n][2] = maxf(by[n][2], float(b["share"]))
			if b["fell"] and first.is_empty():
				first = b
		print("OLBOSS " + JSON.stringify({"boss": one[0], "f": f, "cls": cls, "player": player, "level": M.loot.level, "won": rec.get("won"), "t": rec.get("t"), "falls": rec.get("falls"), "flasks": rec.get("flasks"), "first": first, "moves": by, "whole": rec.get("whole"), "low": low}))
	return rec
''')
q=R+'/godot/scripts/main.gd'
m=open(q).read(); o='	if _arg("only") == "autorun":\n		await preload'
assert m.count(o)==1
m=m.replace(o,'	if _arg("only") in ["ol_floor", "ol_boss"]:\n		await load("res://scripts/%s.gd" % _arg("only")).new().run(self, hero, dir)\n		get_tree().quit()\n		return\n'+o); open(q,'w').write(m)
