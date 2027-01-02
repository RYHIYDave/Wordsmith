## THE 210 MELDS OF THE SIX WORDS AND FINISHER, PLAYED (hero_melds_rules.gd): godot --headless --path godot --fixed-fps 30 -- --only=herowords --herowords=1 --part=melds --who=mage
##   --part=melds [--who=mage] [--turn=0] [--ids=pentup,banked]   each meld on tap, hold and swipe and hold, in front and behind, one use in a place where its line must come true: has
##       every one of its rules run, and has the thing it does changed anything? A hero plays every twelfth meld (`--turn` shifts who plays which; --ids: these, all by him).
##       tools/hero_melds/play.sh plays them all, four heroes at a time.
##   --part=meldbench                                             each of the 210 made at the Meldstone, its texts, rune, colour and names there; none of it without the switch.
##   --part=meldlook --who=warrior [--at=6]                       (with a screen; for the packed copy) a word and a meld of theirs in his tap on a floor, a fight; the bag and his attacks with
##       them; the Meldstone, Dueling and Flame laid in and melded; the Lexicon. <dir>/l_*.png, and LOOK lines.
##   --part=meldrunes --who=warrior [--at=8]                       (with a screen; for the packed copy) the melds' own pictures, new ones beside older: on the ground and over foes' heads, in the
##       bag with one's card, on the Meldstone. <dir>/r_*.png
##   --part=meldcounts [--who=warrior]                            the melds that change a number of the shared rules: the number itself, beside what the line says.
##   --part=meldnums --ids=.. [--who=warrior]                     how much each adds to one enemy, a crowd and a boss (MELDNUM lines; tools/hero_melds/nums.py)
extends "res://scripts/check_hero_words.gd"

const HM := preload("res://scripts/hero_melds.gd")
const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
var ran := {}
var wrought := {}
## (what the case asks of the place: see _asks)
var need := {}


func _look(c: String, f: int) -> void:
	var L = M.loot
	h.unhurt = true
	for w in HWR.IDS + ["torchlit", "gallant", "scorching", "power", "fire", "frost"]:
		L.words[w] = 1
	h.loadout.take(0, "front", 0)
	h.loadout.take(0, "behind", 0)
	var laid: Array = [h.loadout.put(0, "front", "lurking"), h.loadout.put(0, "behind", "torchlit")]
	h.loadout.refresh()
	await M._wait(1.0)
	# (the nearest who stand there, brought to him)
	var near_: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	near_.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	for i in mini(6, near_.size()):
		near_[i].world = M._free_near(h.world + Vector2.from_angle(i * 1.05) * 1.7)
		near_[i].seen = true
		near_[i].state = "chase"
	for k in 180:
		h.auto_attack = true
		await M.get_tree().process_frame
		if k in [20, 60, 120]:
			await M._snap("%s/l_floor%d.png" % [dir, k])
	h.auto_attack = false
	print("LOOK %s on %s: laid %s, done %s %s" % [c, M.place, laid, h.hw.did, h.hw.melds.did])
	M._inv.open_on(0)
	await M._wait(0.5)
	await M._snap(dir + "/l_attacks.png")
	M._inv._page = "gear"
	M._inv._word = "dueling"
	await M._wait(0.5)
	await M._snap(dir + "/l_bag.png")
	M._inv._word = ""
	M._inv.toggle()
	M.get_tree().paused = false
	await M.go_to("town", "start")
	await M._wait(2.0)
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	L.ring_lit = true
	L.meld = "open"
	L.gold = 100000
	M.quest610.dust = 1000
	L.words["sunstruck"] = 0
	M._inv.open_wordsmith()
	M._inv.wsmith = "meld"
	await M._wait(0.5)
	var no: Array = [M._inv._ws_lay("dueling"), M._inv._ws_lay("fire")]
	await M._wait(0.6)
	await M._snap(dir + "/l_stone1.png")
	M._inv._ws_press("ws_meld", null)
	await M._wait(1.0)
	await M._snap(dir + "/l_stone2.png")
	await M._wait(3.0)
	await M._snap(dir + "/l_stone3.png")
	print("LOOK the Meldstone: %s, Sunstruck in his pouch %d, Dueling left %d" % [no, int(L.words.get("sunstruck", 0)), int(L.words.get("dueling", 0))])
	M._inv.open_service("lexicon")
	M._inv.lx_sel = "ruthless"
	M._inv.lx_tab = M._inv._lx_page_of("ruthless")
	await M._wait(0.6)
	await M._snap(dir + "/l_lexicon.png")
	print("LOOK DONE")


## (four new, two older)
const SIX_OF := ["torchlit", "gallant", "curdling", "blackice", "bloodlust", "viper"]


func _runes(_f: int) -> void:
	var L = M.loot
	var D = M._monsters
	h.unhurt = true
	h.world = M._free_near(_from if _from != Vector2.ZERO else h.world)
	# (the widest room, its own folk away)
	var best = null
	for r in M.map.rooms:
		if str(r["kind"]) != "boss" and (best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"])):
			best = r
	h.world = M._free_near(Vector2(float(best["x"]) + float(best["w"]) / 2.0, float(best["y"]) + float(best["h"]) / 2.0))
	for m in D.list.duplicate():
		if is_instance_valid(m):
			D.take_off(m)
	D.list.clear()
	if M.sight != null:
		M.sight.see_all()
	await M._wait(3.5)
	# (toward the upper edge of the screen: down both axes of the floor; along it: one up, one down)
	var up := Vector2(-1, -1).normalized()
	var along := Vector2(1, -1).normalized()
	for i in 6:
		L._word(h.world - up * (1.6 + 1.5 * (i % 2)) + along * (i - 2.5) * 2.0, SIX_OF[i], true)
	for i in 4:
		var t: Dictionary = (D._any.values()[0] as Dictionary).duplicate(true)
		var w: String = ["scorching", "deathless", "hellbent", "bloodlust"][i]
		t.merge({"words": [w], "carries": [w], "rarity": "champion", "elite": true, "name": str(W.word(w)["front"])}, true)
		var m = D.call_up_as(t, h.world + up * 4.2 + along * (i - 1.5) * 2.8, 9100 + i, -up, true)
		if m != null:
			m.speed = 0.0
			m._cd = 1e9
			m.seen = true
			m.state = "recover"
			m._t = 1e9
			print("LOOK over %s: %s" % [m.title, m.carries])
	await M._wait(0.8)
	await M._snap(dir + "/r_floor.png")
	for w in HM.order().slice(0, 24) + SIX_OF + ["scald", "juggernaut", "fever", "conduit"]:
		L.words[w] = 1
	M._inv.open_on(0)
	M._inv._lex = true
	M._inv._page = "gear"
	await M._wait(0.4)
	M._inv._rb.group = "MELDS"
	M._inv._rb.scroll = 0.0
	M._inv._rb._lay()
	M._inv.queue_redraw()
	await M._wait(0.6)
	await M._snap(dir + "/r_bag.png")
	M._inv._rb.open_card("torchlit")
	await M._wait(0.6)
	await M._snap(dir + "/r_card.png")
	M._inv._rb.card = ""
	M._inv.toggle()
	M.get_tree().paused = false
	await M.go_to("town", "start")
	await M._wait(2.0)
	if M.talk_up():
		M.talk.chosen = Callable()
		M.talk.close()
	L.ring_lit = true
	L.meld = "open"
	L.gold = 100000
	M.quest610.dust = 1000
	L.words["dueling"] = 1
	L.words["fire"] = 1
	L.words["sunstruck"] = 0
	M._inv.open_wordsmith()
	M._inv.wsmith = "meld"
	await M._wait(0.5)
	M._inv._ws_lay("dueling")
	M._inv._ws_lay("fire")
	await M._wait(0.5)
	M._inv._ws_press("ws_meld", null)
	await M._wait(4.0)
	M._inv._rb.group = "MELDS"
	await M._wait(0.4)
	await M._snap(dir + "/r_stone.png")
	print("LOOK DONE, Sunstruck %d" % int(L.words.get("sunstruck", 0)))


func _packs(c: String, f: int, sd: int, name_: String) -> void:
	if M._arg("part") == "meldrunes":
		await _runes(f)
		_done_one = true
		return
	if M._arg("part") == "meldlook":
		await _look(c, f)
		_done_one = true
		return
	if M._arg("part") == "meldbench":
		_bench()
		_done_one = true
		return
	await super(c, f, sd, name_)
	match M._arg("part"):
		"melds":
			await _each_meld(c)
		"meldcounts":
			await _counts()
		"meldnums":
			await _nums(c)
	_done_one = true


func _ids(c: String) -> Array:
	if M._arg("ids") != "":
		return Array(M._arg("ids").split(",", false))
	var turn: int = int(M._arg("turn")) if M._arg("turn") != "" else 0
	var out: Array = []
	for k in HM.order().size():
		if (k + turn) % HEROES.size() == HEROES.find(c):
			out.append(HM.order()[k])
	return out


# --- what a meld's rules ask of the place ---

func _asks(rules: Array) -> Dictionary:
	var q := {}
	for r in rules:
		q[r["on"]] = true
		q["do " + str(r["do"])] = r.get("n", 1.0)
		if r.has("per"):
			q[r["per"]] = true
		for f in r.get("if", []):
			q[f[0]] = true
	q["lone"] = ["alone", "one", "streak", "alone_held", "venge_alone", "back_alone"].any(func(k): return q.has(k) or q.has("do " + k))
	q["dies"] = ["kill", "die", "soul", "boomed"].any(func(k): return q.has(k))
	return q


func _dress() -> void:
	if need.has("do walk_wait"):
		h.hw._stood = Vector2(-9, -9)
	if need.has("stat") or need.has("buff"):
		h.attack_pace()
		h.walk_pace()
		h.unstoppable()
		h.hw.hurt_k()
	if need.has("do souls") or need.has("do cool"):
		h._lunge_cd = 5.0
		if h.kit != null:
			h.kit.cd[2] = 5.0
	for m in foes_:
		if not is_instance_valid(m) or m.dead:
			continue
		if need.has("hind") or need.has("slowed") or need.has("hindnear") or need.has("do slowlonger") or need.has("do hind_wait"):
			m.chill = 0.3
			m.chill_t = maxf(m.chill_t, 0.5)
		if need.has("still"):
			m.still_k = 0.3
			m.still_t = maxf(m.still_t, 0.5)
		if need.has("frozen"):
			m.frozen_t = maxf(m.frozen_t, 0.3)
		if need.has("staggered") or need.has("stunheld"):
			m.stagger_t = maxf(m.stagger_t, 0.3)
		if need.has("bound"):
			m.bind_t = maxf(m.bind_t, 0.3)
		if need.has("bleeding") or need.has("do bleedall"):
			h.last.bleed_monster(m, 1.0, 1.0)
		if need.has("smoked") or need.has("miss"):
			h.cw.smoked[m.get_instance_id()] = {"m": m, "t": 1.0, "k": 1.0, "i": 0, "born": h.cw.clock}
		if need.has("do cull"):
			m.life = m.max_life * float(need["do cull"]) * 0.97


func _snap() -> Array:
	var X = h.hw
	var out: Array = [h.life, h.barrier, h.shield, h.shield_t, h.frenzy, h.frenzy_t, X.owed.duplicate(), X.melds.buffs.duplicate(true), [X.pools.size(), X.pools.reduce(func(t, p): return t + float(p["dur"]), 0.0)], h.cw.clouds.size(), 0.0, h._whirl_cd, h._lunge_cd,
		h.kit.cd.duplicate() if h.kit != null and h.kit.get("cd") is Array else [], h.last.spirits.size(), h.last._next_id, h.cw.smoked.size(), h.last.surges.size() if h.last.get("surges") is Array else 0, h._last_swing, h.kit.get("swing_t") if h.kit != null else 0.0]
	for c in h.cw.clouds:
		out[10] += float(c["dur"])
	for m in foes_:
		if is_instance_valid(m):
			out.append([m.dead, m.life, m.poison_n, m.poison_dps, m.chill, m.chill_t, m.still_t, m.still_k, m.bind_t, m.frozen_t, m.stagger_t, m.hex_t, m.hex_more, m.burn_t, m.poison_t, m.bleed_t, m.bleed_dps, m.shock_t, m.world,
				h.cw.smoked.get(m.get_instance_id(), {}).duplicate(), m.thrown.duplicate()])
	return out


func _watch(q: Dictionary, fn: Callable) -> void:
	var was := _snap()
	var told: int = h.told.size() if h.get("told") is Array else 0
	fn.call()
	if str(was) != str(_snap()):
		wrought["%s %s" % [q["id"], q["do"]]] = true
	elif q["do"] in ["wave", "again", "after", "boom", "splash", "copies", "souls"]:
		wrought["%s %s" % [q["id"], q["do"]]] = wrought.get("%s %s" % [q["id"], q["do"]], false)


## One enemy felled is stood up again; in a place for deaths each has one point of life.
func _tick() -> float:
	for i in foes_.size():
		if not is_instance_valid(foes_[i]) or foes_[i].dead:
			var m = M._monsters.call_up(_kind, at_[i], 900, _from - at_[i])
			if m == null:
				continue
			m.xp = 0
			m.max_life = 1e12
			m.life = 1e12
			m.waits = false
			foes_[i] = m
	var was := harm
	var hurt_was := hurt_by_them
	_dress()
	var dt: float = await super()
	if need.get("dies", false):
		harm = was
		# (every other one: what a death does to those round it must find somebody)
		for k in foes_.size():
			if is_instance_valid(foes_[k]) and not foes_[k].dead and k % 2 == 0:
				foes_[k].life = 1.0
	if M._arg("part") == "meldnums":
		hurt_by_them = hurt_was + maxf(0.0, hurt_by_them - hurt_was - h.max_life * 0.3 - h.max_barrier)
		h.life = h.max_life * 0.7
		h.barrier = 0.0
		h.shield = 0.0
		return dt
	# (hurt, and with no barrier: so that healing and barrier show)
	h.life = roundf(h.max_life * 0.6)
	h.barrier = h.max_barrier * 0.3
	return dt


func _struck_by(k: int, share := 0.08) -> void:
	var m = foes_[k % foes_.size()]
	if is_instance_valid(m) and not m.dead:
		h._invuln = 0.0
		h.hurt_by(h.max_life * share, "phys", [], {}, m, m.world)


func _case(id: String, i: int, side: String, c: String) -> String:
	var rules: Array = HM.T()["rules"][id]["f" if side == "front" else "b"]
	need = {}
	await _run_(0.25)
	need = _asks(rules)
	# (near ones: the Cleric's swipe comes down far off, where nobody is near)
	if c == "cleric" and i == 2 and need.has("near"):
		return ""
	var apart: bool = need["lone"] and need.has("do boom")
	await _scene("one" if need["lone"] and not need.has("crowd_alone") and not apart else "crowd")
	if apart:
		for k in range(1, 8):
			at_[k] = at_[0] + (at_[0] - _from).normalized().rotated(0.3 * (k - 4)) * 3.0
	# (what a blow does far behind the one struck wants somebody there)
	if need.has("do beyond") or need.has("do line") or need.has("do give") and h.hw != null and at_.size() > 3:
		for k in [1, 2, 3]:
			at_[k] = at_[0] + (at_[0] - _from).normalized() * (1.6 * k + 0.2)
	if need.has("do pullalone"):
		at_[0] = _from + Vector2(3.5, 0)
	h.cw.clouds = []
	h.frenzy = 0
	_lay(i, side, [id])
	await _run_(0.1)
	var X = h.hw
	var R = X.melds
	h.cw.fin_live = {}
	R.did = {}
	wrought = {}
	R.watch = _watch
	_ready_(c)
	var blows: bool = ["blow", "miss", "hurtme", "owed", "big", "back"].any(func(k): return need.has(k)) or ["pullhurt", "copies_hurt", "back_part", "back_crit", "keep", "last_second", "barrier_more",
		"back_soft", "back_fresh", "venge_alone", "back_alone", "hurt_wait", "venge_last", "avenge"].any(func(k): return need.has("do " + k)) or need.has("do copies")
	if blows:
		for k in 5:
			_struck_by(k)
			await _run_(0.1)
	X.wait[i] = 20.0
	X.idle = maxf(X.idle, 20.0)
	X.owed = [500.0, 500.0, 500.0]
	X.big = [0.5, 0.5, 0.5]
	X.noon_in = 0.0
	X._pay = 0.0
	# (the third use's Shockwave; one struck three times already)
	if need.has("wave"):
		h.uses[i] = 2
	if need.has("uses"):
		h.uses[i] = 1
	if need.has("streak"):
		R.streak = {"id": foes_[0].get_instance_id(), "n": 3, "t": X.clock + 1.0}
	if i > 0 or c == "brawler" and false:
		h.cw.fin_n[i] = 2
	# (the tap: a whole combo, three uses at least)
	R._big_n = 2
	if need.has("die") and need.has("inpool"):
		X.add_pool(i, at_[0], 1.6, 0.0)
	if c == "brawler" and i < 2 and need.has("last"):
		# (his row is four blows long)
		for k in 130:
			if i == 0:
				h.auto_attack = true
			else:
				h.auto_whirl = true
				h.kit.hold_auto = true
			await _tick()
		h.auto_whirl = false
		h.kit.hold_auto = false
	# (--longer=2.5: so many times as long, for a hero whose combo is long: the Spellslinger drawn new has six shots)
	var longer: float = float(M._arg("longer")) if M._arg("longer") != "" else 1.0
	await _use_(i, longer * (2.6 if need.has("last") or need.has("nth") or HM.T()["of"][id].has("finisher") else 1.2))
	if blows:
		_struck_by(0)
		_struck_by(1)
	# (a hold or a swipe whose work is a thing set down wants a tap to set it off)
	if i == 1 and c in ["cannoneer", "tinkerer", "necromancer"]:
		await _use_(0, 1.2)
	if need.has("wave") and side == "behind":
		h.last.dodge_surge(h.world)
	# (what the pool does, asked of one that somebody stands in: the enemies, or he)
	if need.has("pool") or need.has("inpool") or need.has("enter") or need.has("leave"):
		for p in X.pools:
			p["x"] = h.world.x if R.has_ev("inpool") else at_[0].x
			p["y"] = h.world.y if R.has_ev("inpool") else at_[0].y
		await _run_(0.3)
	if need.has("leave"):
		var was := at_.duplicate()
		at_ = at_.map(func(p): return p + Vector2(0, 3.5))
		await _run_(0.2)
		at_ = was
	if need.has("foes") and need.has("hexed"):
		for z in h.wakes.list:
			if str(z.get("kind", "")) == "hex":
				z["x"] = at_[0].x
				z["y"] = at_[0].y
		await _run_(0.3)
	if need.has("end"):
		for p in X.pools:
			p["dur"] = float(p["t"]) + 0.1
	if need.has("bolt") or need.has("dot") or need.has("do after") or need.has("do bolts"):
		await _run_(2.3)
	await _run_(0.5)
	R.watch = null
	if M._arg("tell") == "1":
		print("TELL %s %d %s did %s wrought %s uses %s foes %s words did %s" % [id, i, side, R.did, wrought, h.uses, foes_.map(func(m): return [is_instance_valid(m) and not m.dead, snappedf(m.life, 1.0) if is_instance_valid(m) else 0]), X.did])
	var miss: Array = []
	for q in rules:
		var k := "%s %s" % [id, q["do"]]
		# (a combo's pause: only a hero drawn new has a combo; --part=meldcounts asks the number)
		if q["do"] == "pause":
			continue
		if not R.did.has(k):
			miss.append("%s %s never" % [q["on"], q["do"]])
		elif not (q["do"] == "boom" and R.did.has("%s boom grown" % id)) and not q["on"] in ["count", "count2", "stat", "live", "more", "all", "crit", "critc", "dot"] and not wrought.get(k, false):
			miss.append("%s %s: nothing changed" % [q["on"], q["do"]])
	return ", ".join(miss)


func _each_meld(c: String) -> void:
	var n := 0
	var bad := 0
	for id in _ids(c):
		for i in ([int(M._arg("slot"))] if M._arg("slot") != "" else [0, 1, 2]):
			for side in ["front", "behind"]:
				n += 1
				var why: String = await _case(id, i, side, c)
				if why != "":
					bad += 1
					print("MELD WRONG %s %s %s %s: %s" % [c, id, ["tap", "hold", "swipe"][i], side, why])
	need = {}
	_n_bad += bad
	print("MELDS %s: %d of %d" % [c, n - bad, n])


# --- at the Meldstone, and told everywhere ---

func _bench() -> void:
	var L = M.loot
	var bad: Array = []
	var ok := func(what: String, yes: bool) -> void:
		if not yes:
			bad.append(what)
	var T := HM.T()
	ok.call("the switch is on", HM.on())
	ok.call("210 of them", HM.order().size() == 210)
	var hud: Dictionary = {"word_color": {}, "words": {}}
	HM.add_hud(hud)
	for id in HM.order():
		var of: Array = T["of"][id]
		L.ring_lit = true
		L.meld = "open"
		L.gold = 1000000
		M.quest610.dust = 1000000
		for w in of:
			L.words[w] = 1
		L.words[id] = 0
		for w in of:
			var no: String = M._inv._ws_problem(w) if M.get("_inv") != null else ""
			ok.call("%s: %s goes in the hollow: %s" % [id, w, no], no == "" or w == "hexing" and no.contains("owner"))
		var why: String = L.meld_words(of[1], of[0], true)
		if of.has("hexing") and why != "":
			why = ""
			L.words[id] = 1
		ok.call("%s: made: %s" % [id, why], why == "" and int(L.words.get(id, 0)) == 1)
		ok.call(id + ": in his pouch", L.held().has(id))
		ok.call(id + ": its rune", preload("res://scripts/runes_carved.gd").has(id) and L.pics.has("word:" + id) and not preload("res://scripts/runes_carved.gd").cells(id).is_empty())
		ok.call(id + ": its colour", L._words["color"].has(id) and hud["word_color"].has(id))
		ok.call(id + ": gear of it", not L.imbue_options(id, L.gear["mainhand"].duplicate(true)).is_empty())
		for w in [["front", id]]:
			ok.call(id + ": a name in front", str(W.AttackNames.front(id, "Strike")) != "")
		for i in 3:
			for side in ["front", "behind"]:
				_lay(i, side, [id])
				var lines: Array = h.loadout.r(i).get("lines", [])
				ok.call("%s: its line on the card, %s of %d" % [id, side, i], str(lines).contains(str(T["words"][id]["line" if side == "front" else "lineBehind"])))
		L.words[id] = 0
	_n_bad += bad.size()
	print("MELDBENCH %d wrong%s" % [bad.size(), "" if bad.is_empty() else ": " + "; ".join(bad.slice(0, 25))])


## (MELDNUM: the harm a second with this word, beside none, on the tap and the hold; what it heals and shields him a second, in shares of his life; what reaches him beside none)
var heals := 0.0
var shields := 0.0
func _nums(c: String) -> void:
	var ids: Array = Array(M._arg("ids").split(",", false)) if M._arg("ids") != "" else []
	var of: Array = str(M._arg("share")).split("/") if M._arg("share") != "" else ["0", "1"]
	if ids.is_empty():
		ids = ["bloodlust", "scald", "viper", "concussion", "juggernaut", "fever", "conduit"] + HM.order()
	ids = ids.filter(func(x): return ids.find(x) % int(of[1]) == int(of[0]))
	var base := {}
	for s in _scenes():
		await _worth2(0, s, [])
		for i in [0, 1]:
			base["%s%d" % [s, i]] = await _worth2(i, s, [])
			base["%s%dslowed" % [s, i]] = await _worth2(i, s, [], true)
	for id in ids:
		for side in ["front", "behind"]:
			for s in _scenes():
				var out := {"cls": c, "id": id, "side": side, "scene": s}
				# (on the tap; Lurking's, which the tap leaves no time to wait, on the hold; `--slot`: on that)
				for i in ([int(M._arg("slot"))] if M._arg("slot") != "" else [1 if HM.T()["of"].get(id, []).has("lurking") else 0]):
					var v: Array = await _worth2(i, s, [[side, id]])
					var b: Array = base["%s%d%s" % [s, i, "slowed" if HM.T()["of"].get(id, []).has("ruthless") else ""]]
					out["k"] = [snappedf(v[0] / maxf(1.0, b[0]), 0.01), snappedf(v[1] - b[1], 0.001), snappedf(v[2] - b[2], 0.001), snappedf(v[3] / maxf(0.001, b[3]), 0.01)]
				print("MELDNUM " + JSON.stringify(out))


func _worth2(i: int, s: String, ws: Array, slowed := false) -> Array:
	# (Ruthless's on enemies slowed, as a hero who carries it has them)
	need = {"hind": true} if slowed or not ws.is_empty() and HM.T()["of"].get(ws[0][1], []).has("ruthless") else {}
	h.frenzy = 0
	await _scene(s)
	_lay(i, "front", ws)
	_even()
	h.stats["crit_chance"] = 0.0
	h.hw.melds.watch = func(q: Dictionary, fn: Callable) -> void:
		var l: float = h.life
		var b: float = h.barrier + maxf(0.0, h.shield)
		fn.call()
		heals += maxf(0.0, h.life - l)
		shields += maxf(0.0, h.barrier + maxf(0.0, h.shield) - b)
	await _run_(0.2)
	h.hw.wait[i] = 6.0
	h.hw.idle = 6.0
	h.hw.owed = [0.0, 0.0, 0.0]
	seed(5)
	heals = 0.0
	shields = 0.0
	harm = 0.0
	hurt_by_them = 0.0
	var t0: float = h._clock
	if i == 0:
		await _use_(0, 4.0)
		await _run_(1.5)
	else:
		await _use_(1)
		await _run_(maxf(2.2, float(h.loadout.r(1)["cooldown"]) - (h._clock - t0)))
	var t: float = h._clock - t0
	h.hw.melds.watch = null
	# (the wait counts: that long he has not struck)
	if i == 1 and not ws.is_empty() and HM.T()["of"].get(ws[0][1], []).has("lurking"):
		t += h.hw.steps(1) / (1.0 + h.hw.melds.sum("count2", "wait_rate", 1)) if ws[0][0] == "front" or _asks(HM.T()["rules"][ws[0][1]]["b"]).keys().any(func(x): return x in ["full", "wait"]) else 2.0
	return [harm / t, heals / h.max_life / t, shields / h.max_life / t, hurt_by_them / t]


# --- the numbers of the shared rules that a meld changes: each asked of the rule itself ---

func _counts() -> void:
	var X = h.hw
	var R = X.melds
	var n := [0, 0]
	# (`go`, in its place with the meld laid on the tap (the hold where `i` is 1): what it gives, and what the line says)
	var ask := func(id: String, side: String, place: String, go: Callable, want: float, off := 0.02, i := 0) -> void:
		need = {}
		await _run_(0.3)
		await _scene(place)
		_lay(i, side, [id])
		for m in foes_:
			m._cd = 1e9
			m.state = "recover"
			m._t = 1e9
		await _run_(0.15)
		X.pools = []
		h.cw.clouds = []
		h.cw.smoked = {}
		X._pay = 0.0
		var got = await go.call()
		n[0] += 1
		if absf(float(got) - want) > off * maxf(1.0, absf(want)):
			n[1] += 1
			print("MELD WRONG count %s %s: %s, wanted %s" % [id, side, got, want])
	var near := func() -> float:
		await _tick()
		return X.near()
	var smoke := func(m) -> void: h.cw.smoked[m.get_instance_id()] = {"m": m, "t": 9.0, "k": 0.3, "i": 0, "born": h.cw.clock}
	var cloud := func() -> void: h.cw.clouds.append({"x": h.world.x, "y": h.world.y, "r": 1.6, "t": 0.0, "dur": 9.0})
	var slow_ := func(m) -> void:
		m.chill = 0.3
		m.chill_t = 9.0
	# (a blow: `b` and `l` of his barrier and life)
	var vengeance := func(soft: float) -> float:
		X.did.erase("vengeance")
		X._again = {}
		X.took(foes_[0], 10.0, soft)
		return float(X.did.get("vengeance", 0.0)) / (float(h.loadout.r(0)["vengeance"]) * X.attack_damage())
	var add_ := func() -> float: return float(X.uses[0].back()["add"]) / float(h.loadout.r(0)["venge"])

	for side in ["front"]:
		await ask.call("stealthy", "front", "one", func():
			X.wait[0] = 0.0
			X.uses = [[], [], []]
			for k in 30:
				X._stood = Vector2(-9, -9)
				await _tick()
			return X.wait[0], 2.0, 0.1)
	await ask.call("stealthy", "behind", "one", func():
		X.idle = 0.0
		X._stood = Vector2(-9, -9)
		for k in 15:
			X._stood = Vector2(-9, -9)
			await _tick()
		return X.idle, 1.0, 0.1)
	await ask.call("brooding", "front", "one", func(): return X.steps(0), 10.0)
	await ask.call("snatched", "front", "one", func(): return X.steps(0), 3.0)
	await ask.call("brooding", "behind", "one", func():
		X.armed = 0
		X._armed_n = 0
		return X.crit(foes_[0], 0) + X.crit(foes_[0], 0) + X.crit(foes_[0], 0), 2.0)
	await ask.call("snatched", "behind", "one", func():
		X.idle = 0.0
		X.waited = false
		var t := 0.0
		while not X.waited and t < 5.0:
			t += await _tick()
		return t, float(h.loadout.r(0)["lurker"]) * 0.5, 0.08)
	await ask.call("steadfast", "front", "crowd", func():
		await _tick()
		at_ = at_.map(func(p): return p + Vector2(0, 30))
		await _run_(2.0)
		var a: int = X.near()
		await _run_(2.5)
		return a * 10 + X.near(), 80.0)
	await ask.call("steadfast", "behind", "crowd", func():
		await _tick()
		for m in foes_:
			m.life = 1.0
			m.damage(99.0)
		foes_ = []
		at_ = []
		await _run_(1.0)
		return X.near(), 8.0)
	await ask.call("brazen", "front", "crowd", func():
		R.killed_at = X.clock
		return await near.call(), 16.0)
	await ask.call("towering", "front", "one", func():
		at_[0] = _from + Vector2(7, 0)
		return await near.call(), 1.0)
	await ask.call("reckless", "front", "crowd", func():
		smoke.call(foes_[0])
		smoke.call(foes_[1])
		return await near.call(), 10.0)
	await ask.call("reckless", "behind", "crowd", func():
		cloud.call()
		return await near.call(), 16.0)
	await ask.call("domineering", "front", "crowd", func():
		slow_.call(foes_[0])
		return await near.call(), 9.0)
	await ask.call("unrepentant", "front", "one", func():
		X.add_pool(0, at_[0], 1.6, 0.0)
		return await near.call(), 2.0)
	await ask.call("cutthroat", "front", "one", func():
		smoke.call(foes_[0])
		return 1.0 if X.hind(foes_[0]) else 0.0, 1.0)
	await ask.call("cutthroat", "behind", "one", func():
		cloud.call()
		return 1.0 if X.hind(foes_[0]) else 0.0, 1.0)
	await ask.call("bullying", "front", "one", func(): return 1.0 if X.hind(foes_[0]) else 0.0, 1.0)
	await ask.call("undaunted", "front", "crowd", func(): return 1.0 if X.alone(foes_[0]) else 0.0, 1.0)
	await ask.call("undaunted", "behind", "crowd", func():
		X.noon_in = 9.0
		X.called = foes_[0]
		await _run_(1.0)
		return 9.0 - X.noon_in, 2.0, 0.08)
	await ask.call("flinty", "front", "one", func():
		X.owed = [0.0, 0.0, 0.0]
		X.took(foes_[0], 10.0, 4.0)
		return X.owed[0], 12.0)
	await ask.call("flinty", "behind", "one", func(): return vengeance.call(5.0), 1.5, 0.05)
	await ask.call("flashpoint", "behind", "one", func():
		X.uses[0] = [{"n": 0, "t": X.clock, "k": 0.0, "add": 0.0, "hit": {}, "at": -1.0, "held": false}]
		return vengeance.call(0.0), 2.0, 0.05)
	await ask.call("badblood", "behind", "one", func(): return vengeance.call(0.0), 2.0, 0.05)
	await ask.call("reprisal", "behind", "one", func(): return vengeance.call(0.0), 0.6, 0.05)
	await ask.call("indomitable", "behind", "crowd", func(): return vengeance.call(0.0), 1.4, 0.05)
	await ask.call("hateful", "front", "one", func():
		X.owed = [100.0, 100.0, 100.0]
		X.cast(0)
		return X.owed[0], 50.0)
	await ask.call("flashpoint", "front", "one", func():
		X.owed = [0.0, 0.0, 0.0]
		X._late = []
		X.took(null, 10.0)
		X.cast(0)
		return add_.call(), 20.0)
	await ask.call("indomitable", "front", "crowd", func():
		X.owed = [100.0, 0.0, 0.0]
		X.cast(0)
		return add_.call(), 140.0)
	await ask.call("badblood", "front", "one", func():
		X.owed = [100.0, 0.0, 0.0]
		X.cast(0)
		return X.add(foes_[0], 0), 400.0)
	await ask.call("comeuppance", "front", "one", func():
		X.owed = [100.0, 0.0, 0.0]
		h.cw.fin_live[0] = false
		X.cast(0)
		var a: float = add_.call()
		h.cw.fin_live[0] = true
		X.cast(0)
		return a * 1000.0 + add_.call(), 100.0)
	for q in [["ungodly", 0.04], ["hellbent", 0.02]]:
		await ask.call(q[0], "front", "one", func():
			X.did = {}
			h.life = h.max_life
			X.cast(0)
			return float(X.did.get("cost", 0.0)) / h.max_life, q[1], 0.002)
	await ask.call("sinister", "front", "one", func():
		X.did = {}
		X.wait[0] = 6.0
		X.cast(0)
		return X.did.get("cost", 0.0), 0.0)
	await ask.call("faustian", "front", "one", func():
		h.life = h.max_life
		X.did = {}
		X.cast(0)
		h.hit_monster(foes_[0], 0, 1.0, false)
		return float(X.did.get("cost", 0.0)) * (1.0 if h.life >= h.max_life - 1.0 else 9.0), h.max_life * 0.02, 0.1)
	await ask.call("unhallowed", "front", "one", func():
		X.did = {}
		h.cw.fin_live[0] = false
		X.cast(0)
		var a: float = float(X.did.get("cost", 0.0))
		h.cw.fin_live[0] = true
		X.cast(0)
		return a * 1000.0 + (1.0 if float(X.did.get("cost", 0.0)) > 0.0 else 0.0), 1.0)
	var pool := func(what: String) -> Callable:
		return func():
			X.cast(0)
			h.hit_monster(foes_[0], 0, 1.0, false)
			if X.pools.is_empty():
				return -1.0
			return X.pools.size() if what == "" else float(X.pools[0][what])
	for side in ["front", "behind"]:
		var go := func(what: String) -> Callable:
			if side == "front":
				return pool.call(what)
			return func():
				X.cast(0)
				X.wake(0, at_[0], 1.6)
				return X.pools.size() if what == "" else float(X.pools[0][what])
		await ask.call("twohorned", side, "one", go.call(""), 2.0)
		await ask.call("trailing", side, "one", go.call(""), 4.0)
		await ask.call("steeping", side, "one", go.call("dur"), 8.0)
		await ask.call("impious", side, "one", go.call("dur"), 2.0)
		await ask.call("impious", side, "one", go.call("k"), 0.4)
		await ask.call("abyssal", side, "one", go.call("r"), 2.4)
		await ask.call("hellbent", side, "one", go.call("dur"), 4.0)
		await ask.call("blackice", side, "one", go.call("k"), 0.0 if side == "front" else float(h.loadout.r(0)["pool"]) if h.loadout.r(0)["pool"] > 0.0 else 0.16, 0.03)
	await ask.call("opportunist", "front", "one", func():
		slow_.call(foes_[0])
		X.wait[0] = 0.0
		X.cast(0)
		X.hit_k(foes_[0], 0, true)
		return float(X.uses[0].back()["k"]) / float(h.loadout.r(0)["lurk"]), 3.0)
	await ask.call("resentful", "front", "one", func():
		X.wait[0] = 0.0
		X.took(null, h.max_life * 0.1)
		return X.wait[0], 2.0)
	await ask.call("resentful", "behind", "one", func():
		X.idle = 0.0
		X.took(null, h.max_life * 0.05)
		return X.idle, 1.0)
	await ask.call("cornered", "front", "crowd", func():
		X.wait[1] = 0.0
		await _run_(1.0)
		return X.wait[1], 1.8, 0.08, 1)
	await ask.call("deliberate", "front", "one", func():
		X.idle = 3.0
		X.cast(0)
		return 1.0 if R.last(0) else 0.0, 1.0)
	await ask.call("nonstop", "front", "one", func(): return R.count("pause", 0, 0.0), 3.0)
	await ask.call("coursing", "front", "one", func():
		slow_.call(foes_[0])
		return X.pace_k("walk"), 1.3)
	await ask.call("rabid", "behind", "crowd", func(): return X.pace_k("haste"), 1.24)
	await ask.call("chivalrous", "front", "one", func(): return X.hurt_k(), 0.8)
	await ask.call("abrupt", "front", "one", func(): return R.count("shorter", 0, 0.0), 1.0)
	_n_bad += n[1]
	print("MELDCOUNTS %d of %d" % [n[0] - n[1], n[0]])
