## THE SIX WORDS OF THE HEROES' OWN (hero_words.gd), on every hero and measured beside the words of today:
##   godot --headless --path godot --fixed-fps 30 -- --only=herowords --heroes6=1 --demonhero=1 --part=rules --who=warrior,mage --shots=<dir>
##       each word on tap, hold and swipe and hold, in front and behind: has it done its work? A line a hero, HEROWORDS.
##   ... --part=front --who=warrior --lv=20 [--slot=0] [--words=power,fire]   what a word in front adds to ONE attack: one enemy, a crowd of eight, a boss
##   ... --part=behind --who=warrior --lv=20                                  what a word behind the tap adds to a whole fight, and what it spares
##   ... --part=save --herowords=0 --file=<f>, then --part=save --file=<f>     AN OLD SAVE: every word and meld of the game without the six in the pouch, on gear and in the attacks of each of
##       the twelve, written by the game without them and opened by the game with them: none lost, none named otherwise
##       Real heroes of the level (the level select's; 50: floor 20's with the points of level 50), live enemies who strike him and cannot die. Ratios to the same hero
##       with no word. JSON lines, HWFRONT and HWBEHIND; tools/hero_words_table.py makes the table.
extends "res://scripts/check_heroes6_strength.gd"

const PR_ := preload("res://scripts/portal_run.gd")
const HWR := preload("res://scripts/hero_words.gd")
## (the floor as strong as one a hero of that level fights on: WS_LEVEL, portal_run.gd as_level; always the same floor and its plain skeletons)
const STRONG := {10: 6, 20: 15, 50: 20}
var lv := 20
var foes_: Array = []
var at_: Array = []
var _from := Vector2.ZERO
var hurt_by_them := 0.0
var _n_bad := 0
var _done_one := false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	packs = true
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
	lv = int(M._arg("lv")) if M._arg("lv") != "" else 20
	# (`--part=floor --words=unholy --floor=8`: a whole floor to its boss's death with that word on his tap, by the strength check's own hand: STRENGTH, its falls and potions)
	if M._arg("part") == "floor":
		packs = false
		# (`--alone=1`: its boss alone)
		alone = M._arg("alone") == "1"
		CAP = float(M._arg("secs")) if M._arg("secs") != "" else 900.0
		for c in str(M._arg("who")).split(",", false):
			await _job(c, int(M._arg("floor")), 1, "floor with %s" % M._arg("words"))
		return
	if M._arg("part") == "save":
		_save()
		return
	if M._arg("part") == "rules":
		var d2: Dictionary = W.data()["words"]["duelist"]
		var right: bool = str(d2["name"]) == "Masterful" and str(d2["front"]) == "Masterful" and str(d2["behind"]) == "of Mastery"
		_n_bad += 0 if right else 1
		print("HEROWORDS %s the meld once called Duelist: %s, %s" % ["OK" if right else "WRONG", d2["front"], d2["behind"]])
	for c in str(M._arg("who")).split(",", false):
		_done_one = false
		PR_.as_level = int(STRONG[lv])
		await _job(c, int(M._arg("at")) if M._arg("at") != "" else 2, 1, M._arg("part"))
		if not _done_one:
			_n_bad += 1
			print("HEROWORDS WRONG %s: broken off" % c)
	print("HEROWORDS DONE %d wrong" % _n_bad)


const ALL_ := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]


## What the hero in play has, as the save writes it and as he reads it: {pouch, slots, gear}, and every word's name.
func _has_() -> Dictionary:
	var slots_: Array = []
	for i in 3:
		slots_.append([h.loadout.front[i], h.loadout.behind[i]])
	return JSON.parse_string(JSON.stringify({"pouch": M.loot.words, "slots": slots_, "gear": M.loot.gear.values().map(func(g): return [g.get("words", []), g.get("imbues", [])] if g is Dictionary else null)}))


func _save() -> void:
	var at: String = M._arg("file")
	var W_: Dictionary = W.data()["words"]
	if not HWR.switched():
		var out := {"names": {}, "heroes": {}}
		for w in W_:
			out["names"][w] = [W_[w]["name"], W_[w].get("front", ""), W_[w].get("behind", "")]
		for c in ALL_:
			SaveT.restore_run(M, made(c, 15))
			M.set_class(c, true)
			for w in W_:
				M.loot.words[w] = 2
			# (and a word, a meld and the meld that is called anew in his attacks and on his weapon)
			for i in 3:
				for s in ["front", "behind"]:
					for k in h.loadout.slots(i, s).size():
						h.loadout.slots(i, s)[k] = ["duelist", "vendetta", "power", "scald"][(i + k + int(s == "front")) % 4]
			M.loot.gear["mainhand"]["words"] = ["duelist"]
			# (as the game without them opens it: what it puts right in a save it puts right with them too)
			var run_ = JSON.parse_string(JSON.stringify(SaveT.run_of(M)))
			SaveT.restore_run(M, run_)
			M.set_class(c, true)
			out["heroes"][c] = {"run": run_, "has": _has_()}
		var f := FileAccess.open(at, FileAccess.WRITE)
		f.store_string(JSON.stringify(out))
		f.close()
		print("HEROWORDS SAVE written: %d heroes, %d words and melds each" % [ALL_.size(), W_.size()])
		return
	var old: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(at))
	var anew: Array = old["names"].keys().filter(func(w): return not W_.has(w) or str([W_[w]["name"], W_[w].get("front", ""), W_[w].get("behind", "")]) != str(old["names"][w]))
	_n_bad += 0 if old["names"].keys().all(func(w): return W_.has(w)) and anew.is_empty() else 1
	print("HEROWORDS %s %d words and melds of before, named otherwise or gone: %s; %d more now" % ["OK" if anew.is_empty() else "WRONG", old["names"].size(), anew, W_.size() - old["names"].size()])
	for c in ALL_:
		SaveT.restore_run(M, old["heroes"][c]["run"])
		M.set_class(c, true)
		var now := _has_()
		var ok: bool = str(now) == str(old["heroes"][c]["has"])
		for i in 3:
			ok = ok and not h.loadout.r(i).is_empty()
		if not ok:
			for k in now:
				if str(now[k]) != str(old["heroes"][c]["has"][k]):
					print("SAVE %s %s was %s is %s" % [c, k, str(old["heroes"][c]["has"][k]).left(400), str(now[k]).left(400)])
		_n_bad += 0 if ok else 1
		print("HEROWORDS %s %s: %d kinds in the pouch, his attacks and gear as they were" % ["OK" if ok else "WRONG", c, now["pouch"].size()])
	print("HEROWORDS DONE %d wrong" % _n_bad)


func made(c: String, f: int) -> Dictionary:
	if M._arg("part") == "floor":
		var q := super(c, f)
		q["front"] = [[] if M._arg("words") == "none" else [M._arg("words")], [], []]
		return q
	var r := super(c, int(STRONG[lv]))
	r["front"] = [[], [], []]
	if lv == 50:
		r["level"] = 50
		r["attrs"][W.data()["classes"][c]["primary"]] = float(r["attrs"][W.data()["classes"][c]["primary"]]) + 125.0
	return r


func _packs(c: String, _f: int, _sd: int, _name: String) -> void:
	var best = null
	for r in M.map.rooms:
		if str(r["kind"]) != "boss" and (best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"])):
			best = r
	_from = M._free_near(Vector2(float(best["x"]) + float(best["w"]) / 2.0, float(best["y"]) + float(best["h"]) / 2.0))
	# (a plain one of the floor's own that fights hand to hand and has no rules of its own)
	var D = M._monsters
	var kinds: Array = ["skeleton"] + D._plain.keys() + D._defs.keys()
	kinds = kinds.filter(func(k): return D._defs.has(k) and not D._defs[k].get("ranged", false) and not D._defs[k].get("boss", false))
	_kind = ""
	for k in kinds:
		var m = D.call_up(k, _from, 900, Vector2.RIGHT)
		if m == null:
			continue
		if m.h2 == null and not m.boss and not m.elite and m.speed > 0.0:
			_kind = k
			break
	print("HEROWORDS %s fights %s" % [c, _kind])
	if _kind == "":
		print("HEROWORDS WRONG kinds: place %s plain %s defs %s here %s measure %s" % [M.place, D._plain.keys(), D._defs.keys().size(), D.list.map(func(m): return [m.kind, m.h2 != null, m.def.get("ranged", false)]).slice(0, 12), D._measure])
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	M._monsters.list.clear()
	match M._arg("part"):
		"rules":
			await _rules(c)
		"gone":
			await _gone(c)
		"front":
			await _front(c)
		"behind":
			await _behind(c)
		"foe":
			await _foe_side()
		"spare":
			await _spare(c)
	_done_one = _kind != "" and not foes_.is_empty()


var _kind := ""


# --- the stage ---

## (`--many=12`: so many in a crowd)
func _scene(what: String) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.take_off(m)
	M._monsters.list.clear()
	M.wakes.list.clear()
	foes_ = []
	at_ = []
	for i in ((int(M._arg("many")) if M._arg("many") != "" else 8) if what == "crowd" else 1):
		var p: Vector2 = _from + Vector2.from_angle(0.7 * i * (1 if i % 2 == 0 else -1)) * (1.35 + 0.42 * (i / 2))
		var m = M._monsters.call_up(_kind, p, 900, _from - p)
		m.xp = 0
		m.max_life = 1e12
		m.life = 1e12
		# (boss for what the words ask of one; not one that waits for its fight to begin)
		m.boss = what == "boss"
		m.waits = false
		m._cd = 0.3 + 0.2 * i
		foes_.append(m)
		at_.append(p)
	h.unhurt = false
	h.hw.fresh_place()
	h.hw.did = {}
	_calm()


func _calm() -> void:
	h.might = 0.0
	h.might_t = 0.0
	h.mana = h.max_mana
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	if h.kit != null:
		h.kit.charges = h.kit.max_charges.duplicate()
		h.kit.cd = [0.0, 0.0, 0.0]


func _lay(i: int, side: String, ws: Array) -> void:
	for k in 3:
		for s in ["front", "behind"]:
			for j in h.loadout.slots(k, s).size():
				h.loadout.take(k, s, j)
	for w in ws:
		var why: String = h.loadout.put(i, w[0] if w is Array else side, w[1] if w is Array else w)
		if why != "":
			print("HEROWORDS WRONG: %s will not go %s of %d: %s" % [w, side, i, why])
			_n_bad += 1
	h.loadout.refresh()


## A step of the fight: he stands, they stand, they strike him; what they lost and what he lost is counted.
func _tick() -> float:
	await M.get_tree().process_frame
	var dt: float = M.get_process_delta_time()
	h.world = _from
	# (he counts as one who moves: who stands still is struck the harder the longer he stands, portal_run.gd STANDS)
	h._stood_from = h._clock
	var lost_ := 0.0
	for i in foes_.size():
		var m = foes_[i]
		if not is_instance_valid(m) or m.dead:
			continue
		m.world = at_[i]
		lost_ += m.max_life - m.life
		m.life = m.max_life
		m.waits = false
		if m.state == "sleep":
			M._monsters.wake(m)
	harm += lost_
	hurt_by_them += maxf(0.0, h.max_life + h.max_barrier - h.life - h.barrier)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.mana = h.max_mana
	return dt


func _run_(secs: float) -> void:
	var t := 0.0
	while t < secs:
		t += await _tick()


## ONE USE of move `i` (the tap: `secs` of it), till it is done.
func _use_(i: int, secs := 6.0) -> void:
	var t := 0.0
	h._turn((at_[0] - _from).normalized())
	if i == 0:
		while t < secs:
			h.auto_attack = true
			t += await _tick()
		return
	_calm()
	var u: int = h.uses[i]
	if i == 1:
		while t < 1.5 and h.uses[1] == u:
			h.auto_whirl = true
			if h.kit != null:
				h.kit.hold_auto = true
			t += await _tick()
		t = 0.0
		while t < 2.6:
			if h.kit == null:
				h.auto_whirl = h._act == "whirl"
			t += await _tick()
		if h.kit != null:
			h.kit.hold_auto = false
		h.auto_whirl = false
		await _run_(0.3)
		return
	var B = h.big
	h.aim_hold.start(at_[0] - _from, "test", 1.4)
	var goes: float = 2.6 if str(B.D["kind"]) == "channel" else 1.65
	while t < 4.2:
		if B.held() and B.t >= goes:
			h.aim_hold.let_go()
			# (her flail comes down far off: they stand there)
			if h.cls == "cleric":
				var off: Vector2 = B.dir * float(h.kit.N["far"][maxi(1, B.steps) - 1])
				at_ = at_.map(func(p): return p + off)
		t += await _tick()


# --- every hero, every attack ---

func _rules(c: String) -> void:
	var bad: Array = []
	var n := 0
	for i in ([int(M._arg("slot"))] if M._arg("slot") != "" else [0, 1, 2]):
		for w in HWR.IDS:
			for side in ["front", "behind"]:
				n += 1
				# (the last case's blows all landed, and what it costs free to cost again)
				await _run_(1.2)
				await _scene("crowd" if w != "dueling" else "one")
				_lay(i, side, [w])
				await _run_(0.15)
				var X = h.hw
				X.wait[i] = 6.0
				X.owed = [500.0, 500.0, 500.0]
				X.waited = side == "behind" and w == "lurking"
				X.did = {}
				X.noon_in = 0.0
				if w == "ruthless":
					for m in foes_:
						m.chill = 0.3
						m.chill_t = 99.0
				_ready_(c)
				if side == "behind" and w == "vengeful":
					for k in 6:
						h.hurt_by(30.0, "phys", [], {}, foes_[0], foes_[0].world)
						await _run_(0.1)
				var spared: bool = X.hurt_k() < 0.8
				await _use_(i, 1.6)
				if i == 1 and c in ["cannoneer", "tinkerer", "necromancer"]:
					await _use_(0, 1.6)
				var k: String = {"lurking front": "lurk", "defiant front": "defy", "dueling front": "duel", "ruthless front": "ruth", "vengeful front": "venge", "unholy front": "unholy",
					"lurking behind": "lurker", "dueling behind": "noon_hit", "ruthless behind": "ruth", "vengeful behind": "vengeance", "unholy behind": "cost"}.get("%s %s" % [w, side], "")
				var ok: bool = float(X.did.get(k, 0.0)) > 0.0 if k != "" else spared
				if w == "unholy" and side == "behind":
					ok = ok and X.did.has("pool")
				if M._arg("tell") == "1":
					print("TELL %d %s %s %s big %s made %s charges %s at %s" % [i, w, side, X.did, h.big.st, h.big.made, h.kit.charges if h.kit != null else [], h.world - _from])
				if not ok:
					bad.append("%s %s of %d (%s)" % [w, side, i, X.did])
	await _gone(c)
	_n_bad += bad.size()
	print("HEROWORDS %s %s: %d of %d%s" % ["OK" if bad.is_empty() else "WRONG", c, n - bad.size(), n, "" if bad.is_empty() else "; " + "; ".join(bad)])


## VENGEFUL TAKEN OFF THE ATTACK between a use and its blow, or between a frame's start and a blow on him (`--part=gone` alone): no script error, what was owed is still given, nobody is struck back.
func _gone(c: String) -> void:
	var ears = preload("res://scripts/check_small_mends.gd").Ears.new()
	OS.add_logger(ears)
	await _scene("one")
	_lay(0, "front", ["vengeful"])
	await _run_(0.15)
	var X = h.hw
	X.owed = [500.0, 500.0, 500.0]
	X.cast(0)
	var due: float = roundf(float(X._use(0).get("add", 0.0)))
	_lay(0, "front", [])
	var given = X.add(foes_[0], 0)
	_lay(0, "behind", ["vengeful"])
	await _run_(0.15)
	var had: bool = X.has.has("vengeance")
	_lay(0, "behind", [])
	X._again = {}
	X.did = {}
	X.took(foes_[0], 20.0)
	OS.remove_logger(ears)
	var ok: bool = ears.n == 0 and due > 0.0 and given == due and had and not X.did.has("vengeance")
	_n_bad += 0 if ok else 1
	print("HEROWORDS %s %s, Vengeful gone from the attack before the blow: owed %s, given %s, struck back %s, %d script errors" % ["OK" if ok else "WRONG", c, due, given, X.did.has("vengeance"), ears.n])


## (what a hero's hold wants before it strikes: the Gladiator's favour, the Necromancer's dead, the Assassin's marks, the Spellslinger's load)
func _ready_(c: String) -> void:
	match c:
		"gladiator":
			h.kit.favour = h.kit.full_at()
		"necromancer":
			for k in 3:
				h.kit.raise_at(h.world + Vector2(0.6, 0.0).rotated(k * 2.0))


# --- on a monster (`--part=foe`): its blow with each word, as it is and as the word wants it ---

func _foe_side() -> void:
	await _scene("crowd")
	_lay(0, "front", [])
	await _run_(0.3)
	var X = h.hw
	var m = foes_[0]
	var k := func(w: String) -> float: return X.foe_k(func(x): return 1.0 if x == w else 0.0, m)
	var got := {}
	m.remove_meta("hw_blow") if m.has_meta("hw_blow") else null
	got["lurking"] = [k.call("lurking"), k.call("lurking")]
	got["defiant"] = [k.call("defiant")]
	got["dueling"] = [k.call("dueling")]
	h.chill_t = 0.0
	h.still_t = 0.0
	h.root_t = 0.0
	h._slow_t = 0.0
	got["ruthless"] = [k.call("ruthless")]
	h.chill_t = 1.0
	got["ruthless"].append(k.call("ruthless"))
	h.chill_t = 0.0
	m.struck_t = 9.0
	got["vengeful"] = [k.call("vengeful")]
	m.struck_t = 0.5
	got["vengeful"].append(k.call("vengeful"))
	var was: float = m.life
	got["unholy"] = [k.call("unholy"), snappedf((was - m.life) / m.max_life, 0.001)]
	for i in range(1, foes_.size()):
		foes_[i].world = Vector2(-50, -50)
	got["dueling"].append(k.call("dueling"))
	got["defiant"].append(k.call("defiant"))
	var want := {"lurking": [1.4, 1.0], "defiant": [1.3, 1.0], "dueling": [1.0, 1.3], "ruthless": [1.0, 1.3], "vengeful": [1.0, 1.3], "unholy": [1.3, 0.02]}
	for w in want:
		var ok := is_equal_approx(got[w][0], want[w][0]) and is_equal_approx(got[w][1], want[w][1])
		_n_bad += 0 if ok else 1
		print("HEROWORDS %s on a monster, %s: %s (wanted %s)" % ["OK" if ok else "WRONG", w, got[w], want[w]])


# --- the measures ---

## WHAT A WORD BEHIND SPARES HIM (`--part=spare`): three hundred blows of a skeleton's, one enemy near and eight, a tap made every second of them.
func _spare(c: String) -> void:
	for s in ["one", "crowd"]:
		var base := 0.0
		for w in ["", "guarding", "swift", "defiant"]:
			await _scene(s)
			_lay(0, "behind", [] if w == "" else [w])
			for m in foes_:
				m.state = "recover"
				m._t = 1e9
				m._cd = 1e9
			await _run_(0.3)
			seed(7)
			var sum := 0.0
			for n in 300:
				if n % 10 == 0:
					h.auto_attack = true
				await _tick()
				await _tick()
				h.hurt_by(h.max_life * 0.08, "phys", [], {}, foes_[0], foes_[0].world)
				sum += maxf(0.0, h.max_life + h.max_barrier - h.life - h.barrier)
				if M._arg("tell") == "1" and n % 30 == 0:
					print("TELL %s %s n %d lost %.1f near %d hurt_k %.2f has %s invuln %.2f blow %s" % [s, w, n, h.max_life + h.max_barrier - h.life - h.barrier, h.hw.near(), h.hw.hurt_k(), h.hw.has.keys(), h._invuln, h.last_blow])
				h.life = h.max_life
				h.barrier = h.max_barrier
			if w == "":
				base = sum
			else:
				print("HWSPARE " + JSON.stringify({"cls": c, "lv": lv, "scene": s, "word": w, "k": snappedf(sum / maxf(1.0, base), 0.01)}))



func _scenes() -> Array:
	return Array(M._arg("scene").split(",", false)) if M._arg("scene") != "" else ["one", "crowd", "boss"]


func _even() -> void:
	# (one roll, no luck: the word alone is the difference)
	var a: float = (float(h.stats["dmg_min"]) + float(h.stats["dmg_max"])) / 2.0
	h.stats["dmg_min"] = a
	h.stats["dmg_max"] = a


func _front(c: String) -> void:
	var ws: Array = Array(M._arg("words").split(",", false)) if M._arg("words") != "" else ["power", "fire", "heavy", "precise"] + HWR.IDS
	for i in ([int(M._arg("slot"))] if M._arg("slot") != "" else [0, 1, 2]):
		for s in _scenes():
			# (a boss's first fight is not like its others: one thrown away)
			await _worth_(i, s, [])
			var base := await _worth_(i, s, [])
			var cold := await _worth_(i, s, [["behind", "frost"]]) if ws.has("ruthless") else [1.0, 1.0]
			for w in ws:
				var v: Array = await _worth_(i, s, [["front", w]] + ([["behind", "frost"]] if w == "ruthless" else []))
				var b: float = float(cold[0]) if w == "ruthless" else float(base[0])
				print("HWFRONT " + JSON.stringify({"cls": c, "lv": lv, "slot": i, "scene": s, "word": w, "k": snappedf(float(v[0]) / maxf(1.0, b), 0.01), "base": roundi(b), "took": roundi(v[1])}))


## What move `i` does a second with these words: its uses' harm, over its wait. [harm, what he lost a second]
func _worth_(i: int, s: String, ws: Array) -> Array:
	await _scene(s)
	_lay(i, "front", ws)
	_even()
	h.stats["crit_chance"] = 0.0
	await _run_(0.2)
	var lurk: bool = ws.any(func(w): return w[1] == "lurking")
	var cd: float = maxf(1.0, float(h.loadout.r(i)["cooldown"]))
	var best := 0.0
	seed(5)
	hurt_by_them = 0.0
	harm = 0.0
	var clock0: float = h._clock
	if i == 0:
		if lurk:
			h.hw.wait[0] = 6.0
		await _use_(0, 6.0)
		await _run_(3.2)
		best = harm / 6.0
	else:
		for n in 2:
			if lurk:
				h.hw.wait[i] = 6.0
			await _use_(i)
		await _run_(3.2)
		best = harm / 2.0 / (cd + (6.0 if lurk else 0.0))
	return [best, hurt_by_them / maxf(0.1, h._clock - clock0)]


func _behind(c: String) -> void:
	var ws: Array = Array(M._arg("words").split(",", false)) if M._arg("words") != "" else ["power", "fire", "swift", "guarding", "precise"] + HWR.IDS
	for s in _scenes():
		await _worth_(0, s, [])
		var base := await _fight_(s, [])
		var cold := await _fight_(s, [["front", "frost"]])
		for w in ws:
			var v: Array = await _fight_(s, ([["front", "frost"]] if w == "ruthless" else []) + [["behind", w]])
			var b: Array = cold if w == "ruthless" else base
			print("HWBEHIND " + JSON.stringify({"cls": c, "lv": lv, "scene": s, "word": w, "k": snappedf(v[0] / maxf(1.0, b[0]), 0.01), "took": snappedf(v[1] / maxf(1.0, b[1]), 0.01), "base": roundi(b[0]), "base_took": roundi(b[1])}))


## A whole fight: four seconds of blows, two of none, four times over: the tap as it comes, the hold and the swipe and hold as they are ready.
func _fight_(s: String, ws: Array) -> Array:
	await _scene(s)
	_lay(0, "behind", ws)
	_even()
	await _run_(0.2)
	seed(5)
	hurt_by_them = 0.0
	harm = 0.0
	var t := 0.0
	while t < 24.0:
		var on := fmod(t, 6.0) < 4.0
		var B = h.big
		if B.held():
			if B.t >= 1.65:
				h.aim_hold.let_go()
		elif on:
			h.auto_attack = true
			if fmod(t, 6.0) < 0.5 and not B.active() and B._can(false):
				h.aim_hold.start(at_[0] - _from, "test", 1.4)
			elif fmod(t, 6.0) > 1.0 and fmod(t, 6.0) < 2.5:
				h.auto_whirl = true
				if h.kit != null:
					h.kit.hold_auto = true
			elif h.kit != null:
				h.kit.hold_auto = false
		t += await _tick()
	return [harm / 24.0, hurt_by_them / 24.0]
