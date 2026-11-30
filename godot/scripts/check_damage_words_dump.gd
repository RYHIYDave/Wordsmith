## THE DAMAGE WORDS REWORKED: THE GAME AS IT IS, WRITTEN OUT (docs/gameplay/damage_words_rework.md, part 7; words.gd POWER_PHYS,
## BEHIND_PLAIN, POISON_KIND, SHOCK, GROUND_STATES): `--only=damagewordsdump --dump=<file> --shots=<dir>`. With the five switches off
## the game must be today's to the digit: this file names none of them and nothing they add, so that it runs as it is on the
## game's main line too. Written once from the branch and once from the main line's own scripts, the two files must be the same
## to the byte (`--part=resolve`, `--part=fight`: one half alone).
##   RESOLVE  every move with every word in front and every word behind, and each of the five damage words (and its rank II) in
##            front with each behind, at 0, 50 and 100 points of every attribute: every number and line of words.gd resolve.
##   FIGHT    on floor 2's pack of six (main.gd _words_shots' own), the Warrior's roll fixed and no critical hits: each of the five,
##            its rank II and every meld made with one of them, in front of the Strike and behind it, and the five in front with each
##            of the five behind: the kinds of damage of the blow and what it took (monster.gd trace), what each of the pack lost,
##            every state on each (burning, chill, freeze, poison, the shocked mark, stun), every ground laid (its kind, its size,
##            what it does, how long); the same for one turn of the Whirlwind; and for every one of them, the Strike and
##            what it left for the five seconds after, stepped by hand a tenth of a second at a time (what the grounds, the burning,
##            the poison and the arcs then took, by kind, and what was left on each of the pack). All within one frame of the game,
##            the dice this file's own: nothing of it is left to chance or to how long a frame takes.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Mon := preload("res://scripts/monster.gd")
const FIVE := ["power", "fire", "frost", "lightning", "poison"]
const POINTS := [0.0, 50.0, 100.0]

var M
var h
var out: PackedStringArray = []


func _d(p: float) -> Dictionary:
	return {"str": p, "dex": p, "int": p, "area": 1.0, "aps": 1.0, "cdr": 0.1}


func _n(x) -> String:
	return "%.4f" % float(x)


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var path: String = M._arg("dump")
	var part: String = M._arg("part")
	if part != "fight":
		_resolve()
	if part != "resolve":
		await _fight()
	var file := FileAccess.open(path, FileAccess.WRITE)
	file.store_string("\n".join(out) + "\n")
	file.close()
	print("DAMAGEWORDS DUMP: %d lines to %s" % [out.size(), path])


## Every word there is (the tables' own order), and those made with one of the five.
func _all_words() -> Array:
	var ids: Array = Words.data()["words"].keys()
	ids.sort()
	return ids


func _of_five(w: String) -> bool:
	for p in Words.parts_of(w):
		if FIVE.has(p):
			return true
	return false


func _resolve() -> void:
	var words := _all_words()
	var skills: Array = Words.data()["skills"].keys()
	var pairs: Array = []
	for f in FIVE:
		for b in FIVE:
			pairs.append([f, b])
			pairs.append([f + "2", b])
			pairs.append([f, b + "2"])
	# (Power in front of a melded word behind, and beside a second damage word in front, the Polyglot's Mantle's)
	for b in ["eruption", "avalanche", "thunder", "scald", "hailstorm", "blight", "fumes", "frostbite", "contagion", "wildfire"]:
		pairs.append(["power", b])
	for id in skills:
		for p in POINTS:
			var d := _d(p)
			for w in words:
				for side in 2:
					var r: Dictionary = Words.resolve(id, [w] if side == 0 else [null], [null] if side == 0 else [w], d, "dex")
					out.append("R %s %s %s %d %s" % [id, "front" if side == 0 else "behind", w, int(p), JSON.stringify(r, "", true, true)])
			for pr in pairs:
				var r: Dictionary = Words.resolve(id, [pr[0]], [pr[1]], d, "dex")
				out.append("R %s %s+%s %d %s" % [id, pr[0], pr[1], int(p), JSON.stringify(r, "", true, true)])
			for two in [["power", "fire"], ["power", "poison"], ["fire", "power"], ["poison", "lightning"], ["power2", "frost"]]:
				var r: Dictionary = Words.resolve(id, two, [null], d, "dex")
				out.append("R %s %s,%s %d %s" % [id, two[0], two[1], int(p), JSON.stringify(r, "", true, true)])
	print("DAMAGEWORDS DUMP: resolve, %d lines" % out.size())


## The pack gathered as the words check gathers it (main.gd _words_shots).
func _setup() -> bool:
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 5.0
	h.unhurt = true
	if not M._w_find():
		return false
	var first = M._nearest_kind(M._w_home, "skeleton", 0.0)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind == "skeleton" and not m.elite and not m.boss:
			near.append(m)
	if first == null or near.size() < M.W_FORM.size():
		return false
	near.sort_custom(func(a, b) -> bool: return a.world.distance_to(first.world) < b.world.distance_to(first.world))
	M._w_pack = near.slice(0, M.W_FORM.size())
	for o in M._monsters.list:
		if is_instance_valid(o) and not M._w_pack.has(o):
			o.queue_free()
	M._w_reset(h)
	await M._wait(0.5)
	return true


## What is on each of the pack, and what each has lost.
func _pack() -> String:
	var parts: PackedStringArray = []
	var lost: Array = M._w_lost()
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		parts.append("%s lost %d burn %s/%s chill %s/%s frozen %s immune %s poison %s x%d/%s shock %s stun %s stagger %s" % ["ABCDEF"[k], lost[k], _n(m.burn_dps), _n(m.burn_t),
			_n(m.chill), _n(m.chill_t), _n(m.frozen_t), _n(m.freeze_immune), _n(m.poison_dps), m.poison_n, _n(m.poison_t), _n(m.shock_t), _n(m.stun_t), _n(m.stagger_t)])
	return "; ".join(parts)


func _grounds() -> String:
	var parts: PackedStringArray = []
	for z in M.wakes.list:
		parts.append("%s r %s dmg %s slow %s dur %s el %s meld %s" % [z["kind"], _n(z["r"]), _n(z["dmg"]), _n(z["slow"]), _n(z["dur"]), str(z["element"]), str(z.get("meld", ""))])
	return "; ".join(parts) if not parts.is_empty() else "none"


func _trace() -> String:
	var keys: Array = Mon.trace.keys()
	keys.sort()
	var parts: PackedStringArray = []
	for k in keys:
		parts.append("%s %s" % [k, _n(Mon.trace[k])])
	return "; ".join(parts) if not parts.is_empty() else "none"


## A case: the words set on move `i`, everything whole, the trace begun, the dice the same.
func _case(i: int, front: Array, behind: Array) -> Dictionary:
	M._w_put(h, i, "front", [])
	for w in front:
		h.loadout.put(i, "front", w)
	for w in behind:
		h.loadout.put(i, "behind", w)
	M._w_reset(h)
	h.melds.forget()
	seed(20261130)
	Mon.trace = {}
	Mon.tracing = true
	return h.loadout.r(i)


func _fight() -> void:
	if not await _setup():
		out.append("F no pack")
		return
	var words := _all_words().filter(func(w): return _of_five(w))
	var cases: Array = []
	for w in words:
		cases.append([[w], []])
		cases.append([[], [w]])
	for f in FIVE:
		for b in FIVE:
			cases.append([[f], [b]])
	# (all of it within one frame of the game: nothing of the game's own runs between. And nothing is told to the looks meanwhile:
	# they throw the game's dice too, not always as many, and the storm's pick of whom to strike would follow them)
	var fx_h = h.fx
	var fx_m = M._monsters.fx
	var fx_w = M.wakes.fx
	h.fx = null
	M._monsters.fx = null
	M.wakes.fx = null
	for c in cases:
		var name := "%s|%s" % [",".join(PackedStringArray(c[0])), ",".join(PackedStringArray(c[1]))]
		# --- the Strike, as it lands ---
		var r := _case(0, c[0], c[1])
		h._strike(0, M._w_home, M._w_face, 1.0)
		out.append("F strike %s: el %s/%s pierce %s; %s; grounds %s; trace %s" % [name, r["element"], r.get("element2", ""), str(r["pierce"]), _pack(), _grounds(), _trace()])
		# --- and the five seconds after: what it left at work, a tenth of a second at a time (the dice begun again) ---
		seed(20261201)
		for step in 50:
			_step(0.1)
		Mon.tracing = false
		out.append("F after %s: %s; grounds %s; trace %s" % [name, _pack(), _grounds(), _trace()])
		# --- one turn of the Whirlwind, as it lands ---
		r = _case(1, c[0], c[1])
		h._blast(1, M._w_home, 2.0 * float(r["size"]), 1.0, "whirl", true, -20.0)
		out.append("F whirl %s: el %s/%s; %s; grounds %s; trace %s" % [name, r["element"], r.get("element2", ""), _pack(), _grounds(), _trace()])
		Mon.tracing = false
		M._w_put(h, 1, "front", [])
	Mon.tracing = false
	h.fx = fx_h
	M._monsters.fx = fx_m
	M.wakes.fx = fx_w
	M._w_put(h, 0, "front", [])
	M._w_reset(h)
	print("DAMAGEWORDS DUMP: the fight, %d cases, %d lines in all" % [cases.size(), out.size()])


## A step of what the fight's rules do with time, made by hand (the game's own frames stand still meanwhile): what he and his
## melds have to do later, the grounds' bites, what burns and poisons, the arcs still jumping, and what is on each of the pack
## running down.
func _step(dt: float) -> void:
	h._run_later(dt)
	h.melds.step(dt)
	h.m52.step(dt)
	M.wakes._process(dt)
	M._monsters._run_later(dt)
	M._monsters._dots(dt)
	for m in M._w_pack:
		if is_instance_valid(m) and not m.dead:
			m._afflicted(dt)
