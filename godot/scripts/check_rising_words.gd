## THE RISING WORDS, ITS CHECK (fx.gd RISING_WORDS): `--only=risingwords --shots=<dir> --phone=1266x585 --touch=1`. On floor 2, a
## skeleton beside him; the switch thrown here both ways and put back.
##   OFF: a {"t": "text"} telling draws nothing new (as the game is tonight); pictures: a Mage out of mana pressing her skill, the
##     hero Hexed.
##   ON: each telling of TABLE (every one in the game: docs/audit/2026-12-15/rising-words/README.md) makes one rising word, its
##     words and its colour; pictures, in a fight: No mana, Blocked, UP AGAIN, Hexed, Rooted, FINISHER over a repeated hit, FREE
##     JUMP, the quest's SONGBIRD line, and three at once (Hexed, Slowed, Rooted).
## A line each, OK or WRONG, then RISINGWORDS: N checks, M wrong.
extends RefCounted

const Fx := preload("res://scripts/fx.gd")
const QuestLook := preload("res://scripts/quest_look.gd")

## Every {"t": "text"} telling in the game: its words (as told; a number or a name filled in), its colour, and where it is told.
## (fx.gd draws it at the telling's place: over the hero, above his head.)
static func table() -> Array:
	return [
		["Blocked", "#9ff6ff", "hero.gd hurt: a blow blocked (GUARDING)"],
		["heals", "#ff8a80", "hero.gd: a monster healed by his blow (over it)"],
		["Unbreakable", "#7af8f0", "hero.gd: Unbreakable holds him at 1 life"],
		["Hexed", "#ff8a80", "hero.gd: a monster's Hexing blow"],
		["Slowed", "#ff8a80", "hero.gd: a monster's Stilling blow"],
		["Rooted", "#ff8a80", "hero.gd: a monster's Binding blow"],
		["Bleeding", "#ff8a80", "hero.gd: a monster's Bleeding blow"],
		["-12", "#ff8a80", "hero.gd: gold stolen by a monster's blow"],
		["No mana", "#58a8f0", "hero.gd no_mana: a move pressed without the mana"],
		["UP AGAIN", "#9ff6ff", "hero.gd _fall: down in the practice room"],
		["FINISHER", "#9ff6ff", "heroes/brawler.gd: the Brawler's Finisher repeat"],
		["FINISHER", "#9ff6ff", "class_words.gd: Finisher's repeat on another hero (over the monster)"],
		["Unstoppable", "#9ff6ff", "class_words.gd: Charging behind, the Unstoppable"],
		["Blinded", "#ff8a80", "class_words.gd: a monster's Smoking blow"],
		["No jump", "#8c8090", "heroes/brawler.gd: a swipe without a jump"],
		["FREE JUMP", "#9ff6ff", "heroes/brawler.gd: the Last Round's free swipe"],
		["No room", "#8c8090", "warlock, mage, tinkerer, warrior_arms: a summon or a wall with no room"],
		["DEVOURED", "#ff6a3c", "heroes/warlock.gd: a monster devoured (over it)"],
		["-40 gold", "#ffd27a", "heroes/tinkerer.gd: Coin Toss and Contraption paid for"],
		["Frozen", "#ff8a80", "act3/marks20.gd: frozen by floor 20's mark"],
		["Struck off", "#ffd27a", "act3/gking.gd: the king's words struck off (over him)"],
		["SONGBIRD 1 / 3", "#" + QuestLook.name_color(Color("#e8dcc0")).to_html(false), "act3/quest1620.gd: a part of the songbird taken"],
		["Stands down", "#e8dcc0", "act3/quest1620.gd: the captain stands down (over him)"],
		["HEAT", "#ff9a5a", "melds.gd: full heat (Eruption)"],
		["THE KING'S CARD", "#e8dcc0", "loot.gd: a royal card won"],
		["+3", "#ffe070", "last_words.gd: Greed's gold"],
		["Greed!", "#f0d8ff", "last_words.gd: Greed on a kill (over the monster)"],
		["Power dark", "#b0a0c0", "uniques.gd: a word gone dark (the unique's)"],
		["POWER", "#7af8f0", "uniques.gd: a word lit (the unique's)"],
		["Invulnerable", "#ffd27a", "monster.gd: a blow that did nothing (over the monster)"],
		["Shielded", "#ff5fa8", "monster.gd: a blow on a shield (over the monster)"],
		["Shielded", "#ffd27a", "monster.gd: a blow on a ward (over the monster)"],
		["Critical", "#ff8a80", "foe_words.gd: a monster's Critical blow on him"],
		["Sundered", "#ff8a80", "foe_words.gd: his armour sundered"],
		["Cracked", "#ff8a80", "foe_words.gd: his ward cracked"],
		["Healing cut", "#ff8a80", "foe_words.gd: his healing cut"],
		["Chilled", "#ff8a80", "foe_words.gd: chilled by a monster"],
		["Frozen", "#ff8a80", "foe_words.gd: frozen by a monster"],
		["Heat!", "#ff8a80", "foe_words.gd: a monster's heat (over it)"],
		["Searing", "#ffb070", "foe_words.gd: a monster seared (over it)"],
		["Seared shut", "#ffb070", "foe_words.gd: its wounds seared shut (over it)"],
		["Fervor 2", "#ffb070", "foe_words.gd: a monster's fervor (over it)"],
		["PLUNDERING!", "#ffd24a", "prize_carry.gd: a monster carrying a prize (over it)"],
		["GREED!", "#f060c8", "prize_carry.gd: a monster carrying a prize (over it)"],
	]

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var A
## (the biggest monster of the floor, kept for a word over a tall body)
var B
## (an ordinary small monster kept apart, alive, for a word over a small body)
var C
## (two more ordinary ones, for a move of another hero hitting three or more at once)
var D
var E


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("RISINGWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_keep()


func _keep() -> void:
	if is_instance_valid(A) and not A.dead:
		A.life = maxf(A.life, A.max_life * 0.5)
		A.speed = 0.0
		A.state = "recover"
		A._t = 1e9
		A._cd = 1e9


func _pic(name: String, wait := 0.35) -> void:
	await _run(wait)
	if dir == "" or DisplayServer.get_name() == "headless":
		return
	await M._snap("%s/%s.png" % [dir, name])


func _floaters() -> Array:
	return M.fx.floaters


func _risen(text: String, color: String, from: int) -> bool:
	var fl: Array = _floaters()
	for i in range(from, fl.size()):
		if str(fl[i]["text"]) == text and (fl[i]["color"] as Color).is_equal_approx(Color(color)):
			return true
	return false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.level = 30
	# (taught: the first lessons' banner kept off the pictures)
	M.loot.taught = true
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 5.0
	var best := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and m.world.distance_to(h.world) < best:
			best = m.world.distance_to(h.world)
			A = m
	var big := 0.0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != A and float(m.r) > big:
			big = float(m.r)
			B = m
	for m in M._monsters.list:
		if C == null and is_instance_valid(m) and not m.dead and m != A and m != B and not m.boss and not m.elite and not m.named():
			C = m
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not [A, B, C].has(m) and not m.boss and not m.elite and not m.named():
			if D == null:
				D = m
			elif E == null:
				E = m
	for o in M._monsters.list:
		if is_instance_valid(o) and not [A, B, C, D, E].has(o):
			o.queue_free()
	if A == null:
		_line(false, "floor 2: no monster to fight beside")
		print("RISINGWORDS: %d checks, %d wrong %s" % [n, bad.size(), bad])
		return
	A.world = h.world + Vector2(1.3, 0.4)
	A._place()
	await _run(0.3)
	var was = Fx.rising_on()
	# --- OFF ---
	Fx.set_rising(false)
	var f0: int = _floaters().size()
	for row in table():
		M.fx.event({"t": "text", "x": h.world.x, "y": h.world.y, "text": row[0], "color": row[1]})
	_line(_floaters().size() == f0, "OFF: the %d tellings of the table draw nothing new (risen %d), as tonight" % [table().size(), _floaters().size() - f0])
	await _mage_no_mana("off")
	await _hexed("off_hexed", ["hexing"])
	# --- ON ---
	Fx.set_rising(true)
	var missing: Array = []
	for row in table():
		_floaters().clear()
		var k := 0
		M.fx.event({"t": "text", "x": h.world.x, "y": h.world.y, "text": row[0], "color": row[1]})
		if _floaters().size() != k + 1 or not _risen(row[0], row[1], k):
			missing.append(row[0])
		await M.get_tree().process_frame
	_line(missing.is_empty(), "ON: each of the %d tellings rises once, its words and its colour (not: %s)" % [table().size(), missing])
	await _run(1.5)
	await _mage_no_mana("on")
	M.set_class("warrior", true)
	await _run(0.4)
	await _blocked()
	await _up_again()
	await _hexed("on_hexed", ["hexing"], "Hexed")
	await _hexed("on_rooted", ["binding"], "Rooted")
	await _hexed("on_three_at_once", ["hexing", "stilling", "binding"], "Slowed")
	await _chilled()
	await _big()
	await _songbird()
	await _brawler()
	await _finisher_other()
	Fx.set_rising(was)
	print("RISINGWORDS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


func _clear() -> void:
	h.hex_t = 0.0
	h.still_t = 0.0
	h.root_t = 0.0
	h.root_again = 0.0
	h._invuln = 0.0
	h.life = h.max_life


## A Mage out of mana pressing her skill: "No mana" (risen or not).
func _mage_no_mana(tag: String) -> void:
	M.set_class("mage", true)
	# (ABILITIES: MANA, the device's choice: with cooldowns, the default, no move asks for mana and none is ever short of it)
	M.loot.limit = "mana"
	h.loadout.limit = "mana"
	if h.kit != null and h.kit.has_method("limit_changed"):
		h.kit.limit_changed()
	await _run(0.4)
	h.world = A.world - Vector2(2.5, 0.6)
	h._place()
	_floaters().clear()
	var k := 0
	h._deny_t = 0.0
	var t := 0.0
	while t < 1.0:
		h.mana = 0.0
		h.auto_attack = true
		h.auto_whirl = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_keep()
	var told: bool = M.fx.seen.get("text", 0) > 0 and str(M.fx.last.get("text", {}).get("text", "")) == "No mana"
	if tag == "off":
		_line(told and not _risen("No mana", "#58a8f0", k), "OFF: a Mage out of mana pressing her moves: \"No mana\" told (%s) and not drawn" % told)
		await _pic("off_no_mana", 0.1)
	else:
		_line(_risen("No mana", "#58a8f0", k), "ON: the Mage out of mana: \"No mana\" rises over her")
		await _pic("on_no_mana", 0.1)
	h.mana = h.max_mana
	M.loot.limit = "cooldown"
	h.loadout.limit = "cooldown"
	if h.kit != null and h.kit.has_method("limit_changed"):
		h.kit.limit_changed()


## A monster's blow with `words`: the words told (Hexed, Slowed, Rooted).
func _hexed(name: String, words: Array, word := "Hexed") -> void:
	_clear()
	h.world = A.world - Vector2(1.3, 0.4)
	h._place()
	_floaters().clear()
	var k := 0
	h.hurt_by(5.0, "phys", words, {}, A, Vector2.INF, true)
	if name.begins_with("off"):
		var told: bool = str(M.fx.last.get("text", {}).get("text", "")) == "Hexed"
		_line(told and not _risen("Hexed", "#ff8a80", k), "OFF: the hero Hexed by a blow: \"Hexed\" told (%s), no word drawn (its blow's number only)" % told)
	else:
		var all_risen := true
		for w in words:
			var said: String = {"hexing": "Hexed", "stilling": "Slowed", "binding": "Rooted"}[w]
			if not _risen(said, "#ff8a80", k):
				all_risen = false
		_line(all_risen, "ON: a blow with %s: %s rise over him" % [words, words.map(func(w): return {"hexing": "Hexed", "stilling": "Slowed", "binding": "Rooted"}[w])])
	await _pic(name, 0.25)


func _blocked() -> void:
	_clear()
	h.world = A.world - Vector2(1.3, 0.4)
	h._place()
	var was: float = h.stats.get("block_chance", 0.0)
	h.stats["block_chance"] = 100.0
	_floaters().clear()
	var k := 0
	for i in 20:
		h.hurt_by(5.0, "phys", [], {}, A, Vector2.INF)
		if h.last_blow.get("blocked", false):
			break
	h.stats["block_chance"] = was
	_line(_risen("Blocked", "#9ff6ff", k), "ON: a blow blocked: \"Blocked\" rises over him")
	await _pic("on_blocked", 0.25)


func _up_again() -> void:
	_clear()
	var was: bool = h.practice
	h.practice = true
	_floaters().clear()
	var k := 0
	h._fall()
	h.practice = was
	_line(_risen("UP AGAIN", "#9ff6ff", k), "ON: down in the practice room: \"UP AGAIN\" rises over him")
	await _pic("on_up_again", 0.25)


func _songbird() -> void:
	var q = M.get("quest1620")
	_floaters().clear()
	var k := 0
	var col := "#" + QuestLook.name_color(Color("#e8dcc0")).to_html(false)
	if q != null and q.has_method("_part_taken"):
		var was: int = int(q.bird_parts)
		q._part_taken(1, "key")
		q.bird_parts = was
	else:
		M.fx.event({"t": "text", "x": h.world.x, "y": h.world.y, "text": "SONGBIRD 1 / 3", "color": col})
	_line(_risen("SONGBIRD 1 / 3", col, k), "ON: a part of the songbird taken: \"SONGBIRD 1 / 3\" rises (%s)" % ("the quest's own" if q != null else "its telling, the quest not on this floor"))
	await _pic("on_songbird", 0.25)


## The Brawler: Finisher in front of his punch, three taps (the hook again: FINISHER); the Last Round worn, three taps and a swipe
## (FREE JUMP).
func _brawler() -> void:
	M.set_class("brawler", true)
	await _run(0.4)
	var K = h.kit
	h.world = A.world - Vector2(1.4, 0.4)
	h._place()
	h._turn((A.world - h.world).normalized())
	var L = h.loadout
	L.front[0] = ["finisher"]
	L._r[0] = null
	_floaters().clear()
	var k := 0
	var shot := false
	for i in 3:
		h.auto_attack = true
		var t := 0.0
		while t < 1.2:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			_keep()
			if not shot and _risen("FINISHER", "#9ff6ff", k):
				shot = true
				await _pic("on_finisher", 0.12)
	_line(_risen("FINISHER", "#9ff6ff", k), "ON: the Brawler's Finisher, the combo's last hit again: \"FINISHER\" rises")
	var fw: Dictionary = _floater("FINISHER")
	var over_him: bool = not fw.is_empty() and float(fw["z"]) > 26.0 and (not is_instance_valid(A) or Vector2(float(fw["x"]), float(fw["y"])).distance_to(A.world) > 0.01)
	_line(over_him, "ON: it rises over the Brawler himself, above his head (start %.0f px), not over the monster" % float(fw.get("z", -1.0)))
	await _run(1.2)
	L.front[0] = []
	L._r[0] = null
	h.uniques.worn = ["lastround"]
	_floaters().clear()
	k = 0
	for i in 3:
		h.auto_attack = true
		await _run(1.0)
	K.charges[2] = 1
	h.auto_lunge = A.world
	await _run(0.1)
	await _pic("on_free_jump", 0.15)
	h.uniques.worn = []
	_line(_risen("FREE JUMP", "#9ff6ff", k), "ON: the Last Round's swipe straight after the combo's last hit: \"FREE JUMP\" rises")


## A monster's chilling blow (Shiver: by chance; struck till it comes): "Chilled" or "Frozen" over him, in the harms' colour.
func _chilled() -> void:
	_clear()
	h.world = A.world - Vector2(1.3, 0.4)
	h._place()
	_floaters().clear()
	var got := ""
	for i in 60:
		h._invuln = 0.0
		h.hurt_by(5.0, "phys", ["shiver"], {}, A, Vector2.INF, true)
		if _risen("Chilled", "#ff8a80", 0):
			got = "Chilled"
		elif _risen("Frozen", "#ff8a80", 0):
			got = "Frozen"
		if got != "":
			# (the picture: this blow's words alone, not the stack of the blows before it)
			var fl: Array = _floaters()
			var keep: Array = fl.slice(maxi(0, fl.size() - 3))
			fl.clear()
			fl.append_array(keep)
			break
		_floaters().clear()
		await M.get_tree().process_frame
	_line(got != "", "ON: a monster's chilling blow: \"%s\" rises over him in #ff8a80" % got)
	await _pic("on_chilled", 0.15)
	h.held = 0.0
	h.frozen_t = 0.0
	h.chill_t = 0.0


## A word over the biggest monster of the floor (its blow on him did nothing: "Invulnerable", as monster.gd tells it).
func _big() -> void:
	if B == null or not is_instance_valid(B):
		_line(false, "no big monster kept on floor 2")
		return
	B.world = h.world + Vector2(3.4, -1.8)
	B._place()
	B.speed = 0.0
	B.state = "recover"
	B._t = 1e9
	B._cd = 1e9
	_floaters().clear()
	B._word_told = -9.0
	B._told_word("Invulnerable", 0.7)
	_line(_risen("Invulnerable", "#ffd27a", 0), "ON: over %s (%s, radius %.2f): \"Invulnerable\" rises" % [B.kind, B.title if B.title != "" else "-", float(B.r)])
	_line(_starts_over(B, "Invulnerable"), "ON: it begins above the %s's own head, life bar and name: %s" % [B.kind, _start_said(B, "Invulnerable")])
	await _pic("on_big_monster", 0.3)
	await _small()
	B.queue_free()
	await _run(0.1)


## The plate's top over monster `m`, game pixels over its feet (monster.gd _draw_over: its bar 5 over its head, its name 8 over that;
## an elite's or a boss's carried words' stones over those).
func _plate_top(m) -> float:
	var top: float = float(m._head()) + float(m._lift) / 2.0 + 5.0
	if m.named():
		top += 8.0 + float(m.name_lift()) + 6.0
	if (m.elite or m.boss) and not (m.carries as Array).is_empty():
		top = maxf(top, float(m._head()) + float(m._lift) / 2.0 + (6.0 if m.boss else 15.0) + 13.0 + 2.0)
	return top


func _floater(text: String) -> Dictionary:
	for f in _floaters():
		if str(f["text"]) == text:
			return f
	return {}


func _starts_over(m, text: String) -> bool:
	var f: Dictionary = _floater(text)
	return not f.is_empty() and float(f["z"]) >= _plate_top(m) and absf(float(f["x"]) - m.world.x) < 0.01 and absf(float(f["y"]) - m.world.y) < 0.01


func _start_said(m, text: String) -> String:
	var f: Dictionary = _floater(text)
	return "its start %.0f px over its feet, its head %.0f, its plate's top %.0f" % [float(f.get("z", -1.0)), float(m._head()), _plate_top(m)]


## A word over an ordinary small monster: "heals" (a monster healed by his blow, as hero.gd tells it, at the monster's place).
func _small() -> void:
	var was_a = A
	if C != null and is_instance_valid(C) and not C.dead:
		A = C
	A.world = h.world + Vector2(1.6, 0.9)
	A._place()
	A.life = A.max_life
	_keep()
	_floaters().clear()
	M.fx.event({"t": "text", "x": A.world.x, "y": A.world.y, "text": "heals", "color": "#ff8a80"})
	_line(_risen("heals", "#ff8a80", 0) and _starts_over(A, "heals"), "ON: over a %s: \"heals\" begins above its head and plate: %s" % [A.kind, _start_said(A, "heals")])
	# (and a word told far from any monster or the hero rises where it was told, as before)
	_floaters().clear()
	var far: Vector2 = h.world + Vector2(6.0, 6.0)
	M.fx.event({"t": "text", "x": far.x, "y": far.y, "text": "Alone", "color": "#ffffff"})
	var f: Dictionary = _floater("Alone")
	_line(not f.is_empty() and absf(float(f["z"]) - 26.0) < 0.01, "ON: a word with no monster near: where it was told, as before (z %.0f)" % float(f.get("z", -1.0)))
	_floaters().clear()
	M.fx.event({"t": "text", "x": A.world.x, "y": A.world.y, "text": "heals", "color": "#ff8a80"})
	await _pic("on_small_monster", 0.3)
	A = was_a


## Another hero's move with Finisher hitting three or more at once (the Warrior's Whirlwind among held monsters; every third turn is a
## use whose hits land again): one FINISHER a use, over the first monster its repeat lands on.
func _finisher_other() -> void:
	M.set_class("warrior", true)
	await _run(0.4)
	_clear()
	var ring: Array = [A, C, D, E].filter(func(m): return m != null and is_instance_valid(m) and not m.dead)
	# (four at least about him: more of the floor's skeletons called up beside him, as a monster's call brings them)
	while ring.size() < 4:
		var m = M._monsters.call_up("skeleton", h.world + Vector2(2.0, 0.0), 0, Vector2.LEFT)
		if m == null:
			break
		ring.append(m)
	for j in ring.size():
		var a := TAU * float(j) / float(ring.size())
		ring[j].world = h.world + Vector2(cos(a), sin(a) * 0.6) * 1.1
		ring[j]._place()
	var L = h.loadout
	L.front[1] = ["finisher"]
	L._r[1] = null
	h.cw.fin_n = {}
	h.cw.fin_live = {}
	_floaters().clear()
	var rep0: int = h.cw.fin_landed
	var shot := false
	var words := 0
	var t := 0.0
	while t < 3.2:
		h.auto_whirl = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		for m in ring:
			if is_instance_valid(m) and not m.dead:
				m.life = maxf(m.life, m.max_life * 0.5)
				m.speed = 0.0
				m.state = "recover"
				m._t = 1e9
				m._cd = 1e9
		# (the words told this frame counted, then let go: the numbers would push them past the 60 kept)
		var said: int = _floaters().filter(func(f): return str(f["text"]) == "FINISHER").size()
		if said > 0 and not shot:
			shot = true
			await _pic("on_finisher_other", 0.08)
			said = _floaters().filter(func(f): return str(f["text"]) == "FINISHER").size()
		words += said
		_floaters().clear()
	h.auto_whirl = false
	await _run(0.6)
	var turns := int(h.cw.fin_n.get(1, 0))
	var reps: int = h.cw.fin_landed - rep0
	_line(ring.size() >= 3 and words == turns / 3 and reps >= words * 3, "ON: the Whirlwind among %d monsters: %d turns, %d hits landing again, %d FINISHER (one a use, not one a monster)" % [ring.size(), turns, reps, words])
	L.front[1] = []
	L._r[1] = null
