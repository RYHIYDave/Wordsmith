## THE HEROES' CHANGES IN ONE BUILD, CHECKED WHERE THEY MEET (--only=allheroes; docs/audit/2026-12-23/heroes/HEROES.md).
##   --part=write --out=<file>   with every switch off (or by today's game): a saved hero of each class, his talents, words, gear and gold, to a file
##   --part=saves --out=<file>   those read back with the switches on, then off again: every point, word, piece and coin still his; told once
##   --part=play --cls= --floors=1,8,15 --secs=60   the hero played by the game's own player (check_autorun.gd), his swipe among his
##                               moves; first his cards read (none empty) and each of his moves pressed (each does something)
##   --part=frames --out=<file>  300 frames on floors 2, 6 and 12, a line each: where he and every monster is, and the picture, small (none without a screen)
##   --part=look --cls=a,b,..    each hero in town, his bag open, in a fight on floor 6, beside the reflections of floor 18: whose pictures he is shown
##                               in (painted anew exactly with his switch on), what they hold in memory, a picture of each
##   --part=select               the select screen: whose pictures each card shows, what it holds in memory, a picture
##   --part=lineup               the seven side by side in town, one picture (<dir>/lineup.png)
extends "res://scripts/check_autorun.gd"

const Save := preload("res://scripts/save.gd")
const HAD := {
	"warrior": ["greatsword"],
	"ranger": ["fleet", "windrunner", "wildcompanion", "rally", "keeneye", "venom", "huntcompanion"],
	"mage": ["kindling"],
	"warlock": ["branded"],
	"tinkerer": ["bombsaway", "clustervials", "contraptions", "teslafence", "tar", "fortune"],
	"brawler": ["vstiffjab", "vviperjab"],
}
## (taken first, so that what is new in a tree is among his: where one is not in it, it is passed by)
const FIRST := {
	"tinkerer": ["bombsaway", "clustervials", "contraptions", "teslafence", "fortune", "cointoss"],
}
const WEARS := {"ranger": ["packcollar"], "tinkerer": ["stickywrench", "foremanswrench", "companyscrip", "towline", "secondwhistle"]}
## Words that name what is gone, by the switch that takes it away.
const GONE := {"tinkerer": ["Contraption", "Bomb Toss", "Coin Toss", "mortar", "Whistle again", "Bombs Away"]}

var nn := 0
var wrong: Array = []


func _line(ok: bool, what: String) -> void:
	nn += 1
	if not ok:
		wrong.append(nn)
	print("ALLHEROES %02d %s: %s" % [nn, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	match str(M._arg("part")):
		"write":
			_write()
		"saves":
			_saves()
		"play":
			await _plays()
		"frames":
			await _frames300()
		"look":
			await _looks()
		"select":
			await _select()
		"lineup":
			await _lineup()
	print("ALLHEROES %s: %d checks, %d wrong %s" % [M._arg("part"), nn, wrong.size(), wrong])


func _bring(run: Dictionary) -> void:
	# (told of his one life already: its panel stands before everything and stops the game)
	run["oneLife"] = true
	Save.restore_run(M, run)
	M._restored = run
	M.set_class(str(run.get("cls", "warrior")), false)
	M.restore_talents(run)


func _kept(run: Dictionary) -> Dictionary:
	return JSON.parse_string(JSON.stringify(run))


# --- the saves ---

func _write() -> void:
	var out := {}
	for c in HAD:
		var run: Dictionary = M.trial_run(c, 12)
		run["level"] = 40
		run["gold"] = 1234
		run["talents"] = HAD[c].duplicate()
		run["picks"] = {"contraptions": "energy"} if c == "tinkerer" else {}
		run["front"] = [["flame"], ["frost"], ["twin"]]
		run["behind"] = [["venom"], [null], [null]]
		_bring(run)
		for id in WEARS.get(c, []):
			var it = M.loot.unique_piece(id)
			if it != null:
				M.loot.bag.append(it)
		var r := _kept(Save.run_of(M))
		# (and once more, as the game keeps it)
		_bring(r)
		out[c] = _kept(Save.run_of(M))
		_line(h.talents.size() == HAD[c].size() and not out[c].has("trees"), "%s written: %s, picks %s" % [c, h.talents, h.picks])
	var f := FileAccess.open(M._arg("out"), FileAccess.WRITE)
	f.store_string(JSON.stringify(out))


func _switches(on: bool) -> void:
	preload("res://scripts/cards_true.gd").CARDS_TRUE = on
	preload("res://scripts/talents_true.gd").TALENTS_TRUE = on
	preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS = on
	M.DemonHero.DEMON_HERO = on
	h.RANGER_ANEW = on
	h.HERO_GLOW_BEHIND = on
	preload("res://scripts/baked_hero.gd").MAGE_ANEW = on
	preload("res://scripts/warrior_anew.gd").ON = on
	preload("res://scripts/warrior_moves.gd").ON = on
	preload("res://scripts/baked_hero.gd").BRAWLER_ANEW = on
	preload("res://scripts/heroes/tinkerer_anew.gd").ON = on
	preload("res://scripts/swipe_true.gd").ON = on
	preload("res://scripts/attack_kit.gd").ON = on
	Talents.D = {}
	Talents.ready_up()


func _count(run: Dictionary) -> Dictionary:
	var words := {}
	for w in run["words"]:
		words[w] = int(run["words"][w])
	for side in ["front", "behind"]:
		for g in run[side]:
			for w in g:
				if w != null:
					words[w] = int(words.get(w, 0)) + 1
	var things: Array = []
	for s in run["gear"]:
		if run["gear"][s] is Dictionary:
			things.append(str(run["gear"][s]["name"]))
	for it in run["bag"]:
		things.append(str(it["name"]))
	things.sort()
	var wk := words.keys()
	wk.sort()
	return {"gold": int(run["gold"]), "level": int(run["level"]), "things": things, "words": wk.map(func(k): return "%s %d" % [k, words[k]]).filter(func(x): return not str(x).ends_with(" 0"))}


## A run read back as _ready reads it: him, and what he is told.
func _read(run: Dictionary) -> Array:
	var TC := preload("res://scripts/tree_change.gd")
	_bring(run)
	M.slot_note = []
	TC.mend_save(M, run)
	var note: Array = M.slot_note.duplicate()
	M.slot_note = []
	return note


func _saves() -> void:
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("out")))
	for c in all:
		var was: Dictionary = all[c]
		_switches(false)
		var n0 := _read(was)
		var same := _kept(Save.run_of(M))
		# (`visit`: the dice of the place this start of the game stands in, nothing of his)
		var differ: Array = was.keys().filter(func(k): return k != "visit" and JSON.stringify(was[k]) != JSON.stringify(same.get(k)))
		_line(n0.is_empty() and differ.is_empty() and same.size() == was.size(), "%s, all off: read and written again, the save is the same key for key (%s), nothing told" % [c, differ])
		_switches(true)
		var n1 := _read(was)
		var on := _kept(Save.run_of(M))
		var gone: Array = (was["talents"] as Array).filter(func(x): return not h.talents.has(x))
		var spare: int = Talents.points(40) - Talents.spent(c, h.talents)
		_line(_count(on) == _count(was) and h.talents.all(func(x): return not Talents.of(c, x).is_empty()), "%s, all on: gold, words and pieces as they were; keeps %s" % [c, h.talents])
		_line((not n1.is_empty()) == (c == "tinkerer") and (gone.is_empty() or str(n1).contains("%d talent point" % gone.size())), "%s, all on: gone %s, %d points to spend; told %s" % [c, gone, spare, n1])
		var n2 := _read(on)
		_line(n2.is_empty() and h.talents == on["talents"] if on.has("talents") else n2.is_empty(), "%s, all on, his next save: nothing told, nothing lost" % c)
		# (his points spent on what is there now, as far as they go)
		_fill(c, 40)
		on = _kept(Save.run_of(M))
		var took: Array = h.talents.duplicate()
		_line(_read(on).is_empty() and h.talents.size() == took.size(), "%s, all on, his points spent on %d talents: saved and read back whole" % [c, took.size()])
		_switches(false)
		var n3 := _read(on)
		var off := _kept(Save.run_of(M))
		var lost: Array = took.filter(func(x): return not h.talents.has(x))
		_line(_count(off) == _count(was) and h.talents.all(func(x): return not Talents.of(c, x).is_empty()) and not off.has("trees") and lost.is_empty() == n3.is_empty(),
			"%s, off again: gold, words and pieces as they were; gone %s, told %s" % [c, lost, n3])


func _fill(c: String, level: int) -> void:
	for id in FIRST.get(c, []):
		if Talents.take_problem(c, level, h.talents, id) == "":
			h.talents.append(id)
	for p in 12:
		for t in Talents.tree(c)["talents"]:
			if Talents.take_problem(c, level, h.talents, t["id"]) == "":
				h.talents.append(t["id"])
	h.talents_changed()


# --- played ---

func _plays() -> void:
	for f in (str(M._arg("floors")) if M._arg("floors") != "" else "1,8,15").split(","):
		var fl := int(f)
		var c: String = M._arg("cls")
		var run: Dictionary = M.trial_run(c, maxi(2, fl))
		if fl > 1:
			_bring(run)
		else:
			M.set_class(c, true)
		h.first_levels = fl == 1
		_fill(c, M.loot.level)
		if M.place != "floor%d" % fl:
			await M.go_to("floor%d" % fl, "down" if fl > 1 else "stairs")
		await M._wait(2.0)
		if fl == int((str(M._arg("floors")) if M._arg("floors") != "" else "1,8,15").split(",")[-1]):
			_cards(c)
		await _presses(c, fl)
		CAP = float(M._arg("secs")) if M._arg("secs") != "" else 60.0
		var u: Array = h.uses.duplicate()
		var going := [true]
		_swipes(going)
		var r: Dictionary = await _play(fl, 1.0)
		going[0] = false
		await M._wait(0.6)
		var used: Array = range(3).map(func(i): return h.uses[i] - u[i])
		_line(range(3).all(func(i): return used[i] > 0 or not h.move_open(i)), "%s on floor %d, level %d, %d talents: %.0f s played, %d of %d down, his moves used %s, %d stalls" % [c, fl, M.loot.level, h.talents.size(), r["t"], r["dead"], r["all"], used, r["stalls"]])


## (his swipe, every five seconds, the way he goes)
func _swipes(going: Array) -> void:
	while going[0]:
		await M._wait(5.0)
		if going[0] and h.move_open(2):
			h.auto_lunge = h.world + (h.face if h.face.length() > 0.1 else Vector2.RIGHT) * 3.0


func _presses(c: String, fl: int) -> void:
	h.unhurt = true
	for i in 3:
		if not h.move_open(i):
			continue
		var u0: int = h.uses[i]
		var t := 0.0
		while t < 3.0 and h.uses[i] == u0:
			var near = null
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
					near = m
			# (Damning is refused with nothing burning, and says so: he has one beside him that burns)
			if c == "demon" and i == 1 and near != null:
				near.world = h.world + Vector2(1.2, 0.0)
				near.burn_t = 3.0
				near.burn_dps = 1.0
			if i == 0:
				h.auto_attack = true
			elif i == 1:
				h.auto_whirl = true
			else:
				h.auto_lunge = h.world + Vector2(2.0, 0.0)
			await M._wait(0.1)
			t += 0.1
		h.auto_attack = false
		h.auto_whirl = false
		await M._wait(1.2)
		# (without a screen no picture ever comes: it would wait for ever)
		if h.uses[i] == u0:
			print("ALLHEROES not used: held %s, stunned %s, mana %.0f, ready in %s, near %s" % [h.held, h.get("stun_t"), h.mana, h.get("cooldowns"), _nearest()])
		if h.uses[i] == u0 and DisplayServer.get_name() != "headless":
			await M._snap("%s/press_%s_f%d_%d.png" % [dir, c, fl, i])
		_line(h.uses[i] > u0, "%s on floor %d: button %d (%s) does something" % [c, fl, i + 1, h.loadout.id(i)])


func _nearest() -> String:
	var d := INF
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			d = minf(d, m.world.distance_to(h.world))
	return "%.1f tiles" % d


func _cards(c: String) -> void:
	var CT := preload("res://scripts/cards_true.gd")
	var bad_: Array = []
	var names: Array = []
	var texts: Array = []
	for t in Talents.tree(c)["talents"]:
		var s: String = CT.talent(c, t["id"], str(t["text"]))
		texts.append(str(t["name"]) + ": " + s)
		if s.strip_edges() == "" or str(t["name"]) == "" or s.contains("%s") or s.contains("null"):
			bad_.append(t["id"])
	for i in 3:
		var r: Dictionary = h.loadout.r(i)
		var ls: Array = r.get("lines", [])
		names.append(str(r.get("name", h.loadout.id(i))))
		if ls.is_empty() or str(ls[0]).strip_edges() == "":
			bad_.append("move %d" % i)
		texts.append(" ".join(PackedStringArray(ls.map(func(x): return str(x)))))
	for id in WEARS.get(c, []):
		var it = M.loot.unique_piece(id)
		if it != null:
			texts.append(id + ": " + " ".join(PackedStringArray(M._inv.does_of(it).map(func(x): return str(x["text"]) if x is Dictionary else str(x)))))
	_line(bad_.is_empty(), "%s: %d talents and 3 moves (%s), no empty card %s" % [c, Talents.tree(c)["talents"].size(), ", ".join(PackedStringArray(names)), bad_])
	var on: bool = (c == "tinkerer" and preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS)
	if on:
		var named: Array = texts.filter(func(s): return GONE[c].any(func(g): return str(s).contains(g)))
		_line(named.is_empty(), "%s: no card names what is gone %s" % [c, named])


# --- the same game ---

func _frames300() -> void:
	var out := PackedStringArray()
	var drawn: bool = DisplayServer.get_name() != "headless"
	for fs in (str(M._arg("floors")) if M._arg("floors") != "" else "2,6,12").split(","):
		var fl := int(fs)
		for k in ["visit_seed", "royal_seed", "chained_seed", "bells_seed"]:
			if k in M:
				M.set(k, 77)
		seed(5)
		_bring(M.trial_run(M._arg("cls") if M._arg("cls") != "" else "warrior", fl))
		await M.go_to("floor%d" % fl, "down")
		seed(7)
		for q in 300:
			if drawn:
				await RenderingServer.frame_post_draw
			else:
				await M.get_tree().process_frame
			var s := PackedStringArray([str(h.world), str(h.life)])
			for m in M._monsters.list:
				if is_instance_valid(m):
					s.append("%s %s %s" % [m.kind, m.world, m.life])
			# (the picture, small: 48 by 27, so that how far two runs differ can be read)
			var pic := "-"
			if drawn:
				var img: Image = M.get_viewport().get_texture().get_image()
				img.convert(Image.FORMAT_RGB8)
				# (and all its dots, told by one sum: whether two are the same; `--keep=55,138`: those pictures kept whole, to see what is another)
				var sum := img.get_data().hex_encode().md5_text() if M._arg("keep") != "" else ""
				if str(q) in M._arg("keep").split(","):
					img.save_png("%s/frame_%s_%d.png" % [dir, h.cls, q])
				img.resize(48, 27, Image.INTERPOLATE_BILINEAR)
				pic = img.get_data().hex_encode() + (" " + sum if sum != "" else "")
			out.append("floor %d frame %d game %s picture %s" % [fl, q, "|".join(s).md5_text(), pic])
			h.auto_dir = Vector2.RIGHT.rotated(q * 0.02)
			h.auto_attack = q % 60 < 30
			h.auto_whirl = q % 100 > 80
			if q % 90 == 45:
				h.auto_lunge = h.world + Vector2(2, 0)
	var f := FileAccess.open(M._arg("out"), FileAccess.WRITE)
	f.store_string("\n".join(out))


# --- all of them together ---

const SEVEN := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler", "demon"]
const Baked := preload("res://scripts/baked_hero.gd")


## Whether hero `c` is to be seen in his new painting.
func _is_anew(c: String) -> bool:
	match c:
		"warrior":
			return preload("res://scripts/warrior_anew.gd").ON or preload("res://scripts/warrior_moves.gd").ON
		"brawler":
			return Baked.BRAWLER_ANEW
		"tinkerer":
			return preload("res://scripts/heroes/tinkerer_anew.gd").ON
		"ranger":
			return h.RANGER_ANEW
		"mage":
			return Baked.MAGE_ANEW
		"demon":
			return M.DemonHero.ANEW
	return false


func _new_path(p: String) -> bool:
	return p.contains("anew") or p.contains("demon-card") or p.contains("-moves")


## The sheets of these pictures, each once: {"mb", "n", "wrong"} (`wrong`: those not of the painting he is to be seen in).
func _sheets_of(arts: Array, anew: bool) -> Dictionary:
	var seen := {}
	for a in arts:
		# (the Demon's and the Warlock's demon's come a pack at a time: those taken in now)
		for t in a.sheets + a._ptex.values():
			var dot: float = {Image.FORMAT_L8: 1.0, Image.FORMAT_R8: 1.0, Image.FORMAT_LA8: 2.0, Image.FORMAT_RG8: 2.0}.get(RenderingServer.texture_get_format(t.get_rid()), 4.0)
			seen[t.resource_path] = t.get_width() * t.get_height() * dot / 1048576.0
	var mb := 0.0
	for k in seen:
		mb += seen[k]
	return {"mb": mb, "n": seen.size(), "wrong": seen.keys().filter(func(q): return _new_path(q) != anew)}


func _mem() -> float:
	return RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0


func _picture() -> Image:
	await RenderingServer.frame_post_draw
	return M.get_viewport().get_texture().get_image()


func _who() -> Array:
	var c := str(M._arg("cls"))
	return Array(c.split(",")) if c != "" else SEVEN.filter(func(x): return x != "demon" or M.DemonHero.on())


func _looks() -> void:
	h.unhurt = true
	M.loot.taught = true
	for c in _who():
		_bring(M.trial_run(c, 6))
		h.unhurt = true
		if M.place != "town":
			await M.go_to("town", "start")
		await M._wait(1.0)
		var S := _sheets_of([h.arts["dungeon"], h.arts["town"]], _is_anew(c))
		_line(S["wrong"].is_empty() and h.cls == c, "%s in town, %s: %d sheets, %.1f MB in memory (all the game's pictures %.0f) %s" % [c, "painted anew" if _is_anew(c) else "as today", S["n"], S["mb"], _mem(), S["wrong"]])
		(await _picture()).save_png("%s/%s_town.png" % [dir, c])
		M._inv.toggle()
		await M._wait(0.5)
		(await _picture()).save_png("%s/%s_bag.png" % [dir, c])
		M._inv.toggle()
		await M._wait(0.2)
		await M.go_to("floor6", "start")
		await M._wait(1.0)
		h.unhurt = true
		if M.sight != null:
			M.sight.see_all()
		var foes: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
		foes.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
		var life := 0.0
		for i in mini(6, foes.size()):
			foes[i].max_life *= 4.0
			foes[i].life = foes[i].max_life
			life += foes[i].life
			foes[i].world = M._free_near(h.world + Vector2(2.2, 0).rotated(-0.9 + i * 0.36))
			foes[i].state = "chase"
		var u: Array = h.uses.duplicate()
		var most := 0.0
		for k in 3:
			h.auto_attack = k != 1
			h.auto_whirl = k == 1
			await M._wait(0.9)
			if k == 1:
				h.auto_lunge = h.world + Vector2(2.0, 0.0)
			(await _picture()).save_png("%s/%s_fight%d.png" % [dir, c, k])
			most = maxf(most, _sheets_of(h.arts.values(), true)["mb"])
		h.auto_attack = false
		h.auto_whirl = false
		var left := 0.0
		for i in mini(6, foes.size()):
			if is_instance_valid(foes[i]):
				left += maxf(0.0, foes[i].life)
		_line(h.uses[0] > u[0] and left < life, "%s in a fight on floor 6: his moves used %s, he took %.0f of their %.0f life (his own pictures %.1f MB at the most, all of them %.0f)" % [c, range(3).map(func(i): return h.uses[i] - u[i]), life - left, life, most, _mem()])
		await _mirror(c)


## Floor 18: its reflections stood by him. The game shows everybody the Warrior's (floor18/monsters.json, form 0); the Ranger's and the Mage's own are put on one
## of them here, to be seen.
func _mirror(c: String) -> void:
	await M.go_to("floor18", "start")
	await M._wait(0.6)
	h.unhurt = true
	var own: int = {"ranger": 1, "mage": 2}.get(c, 0)
	var them: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "reflection")
	if them.is_empty():
		_line(false, "%s on floor 18: no reflection there" % c)
		return
	var one = them[0]
	if own > 0:
		one.form = own
		M._monsters.look_to(one, "reflection_%d" % own)
	h.world = M._free_near(one.world + Vector2(1.6, 1.0))
	h._place()
	one.state = "chase"
	await M._wait(0.4)
	(await _picture()).save_png("%s/%s_mirror.png" % [dir, c])
	var anew: bool = _is_anew(["warrior", "ranger", "mage"][own])
	var t := 0.0
	while t < 5.0 and is_instance_valid(one) and one.art.sheets.any(func(x): return x == null):
		await M._wait(0.1)
		t += 0.1
	var paths: Array = one.art._paths
	_line(paths.all(func(q): return str(q).contains("_anew") == anew) and own == int(one.form), "%s on floor 18: a reflection %s, %s (all pictures %.0f MB)" % [c, "of his own" if own > 0 or c == "warrior" else "of the Warrior, as the game has it", ", ".join(PackedStringArray(paths.map(func(q): return str(q).get_file()))), _mem()])
	await M._wait(1.4)
	(await _picture()).save_png("%s/%s_mirror2.png" % [dir, c])


func _select() -> void:
	await M._wait(0.5)
	var m0 := _mem()
	var layer := CanvasLayer.new()
	layer.layer = 95
	var cc = preload("res://scripts/class_cards.gd").new()
	cc.main = M
	cc.sfx = M.sfx
	# (one who has saved a Warlock is shown him too, beside the Demon)
	cc.saves = {"warlock": "LEVEL 7, DUNGEON 3"}
	layer.add_child(cc)
	M.add_child(layer)
	await M._wait(1.2)
	var all: Array = []
	for c in cc.K["order"]:
		var S := _sheets_of([cc._art[c]], _is_anew(c))
		all.append(cc._art[c])
		_line(S["wrong"].is_empty(), "his card, %s: %s, %.1f MB %s" % [c, "painted anew" if _is_anew(c) else "as today", S["mb"], S["wrong"]])
	_line(cc.K["order"].size() == (7 if M.DemonHero.on() else 6), "the select screen: %s; its pictures %.1f MB (the game's before it %.0f, with it %.0f)" % [", ".join(PackedStringArray(cc.K["order"])), _sheets_of(all, false)["mb"], m0, _mem()])
	(await _picture()).save_png("%s/select.png" % dir)
	layer.queue_free()


## (the camera left where it was: each of the seven stood at his own place in the one view, and his strip of it taken)
func _lineup() -> void:
	# (the town as it stands for one who has been to floor 6: by day)
	_bring(M.trial_run("warrior", 6))
	await M.go_to("town", "start")
	await M._wait(1.5)
	for n in M.find_children("*", "", true, false):
		if n.get_script() != null and n.get_script().resource_path in ["res://scripts/hud.gd", "res://scripts/touch.gd"]:
			n.visible = false
	var names = M.find_children("*", "Node2D", true, false).filter(func(n): return n.get_script() != null and "_names" in n and n._names is Node2D)
	for n in names:
		n._names.visible = false
	var who := _who()
	var o: Vector2 = h.world
	var p0: Vector2 = h.position
	var out: Image = null
	# (the Demon first, a step behind at the free end, whole, his wings wide; the others' strips laid over that picture)
	who.sort_custom(func(a, b): return a == "demon" and b != "demon")
	var mid := -290.0
	for i in who.size():
		var big: bool = who[i] == "demon"
		if not big:
			mid += 25.0
		_bring(M.trial_run(who[i], 6))
		# (his own look with him, as a place just built lays it)
		M._kit_look()
		h.unhurt = true
		var tw := 0.0
		while tw < 0.7:
			h.world = o + Iso.to_world(Vector2(84.0, -4.0) if big else Vector2(mid, 22.0))
			h._place()
			h.lean = p0 - h.position
			h.face = Iso.screen_dir_to_world(Vector2(0.7, 1.0)).normalized()
			await M.get_tree().process_frame
			tw += M.get_process_delta_time()
		var img: Image = await _picture()
		if out == null:
			out = img.duplicate()
		var at: Vector2 = h._sprite.get_global_transform_with_canvas().origin
		print("ALLHEROES lineup: %s at %s of %s" % [who[i], at, img.get_size()])
		# (and each by himself, for a line laid out after)
		img.get_region(Rect2i(roundi(at.x) - 80, roundi(at.y) - 110, 160, 140)).save_png("%s/one_%s.png" % [dir, who[i]])
		if not big:
			var left := 38 if i <= 1 else 25
			var mine := Rect2i(roundi(at.x) - left, roundi(at.y) - 86, left + 25, 104)
			out.blit_rect(img, mine, mine.position)
			mid += 25.0
	out.save_png("%s/lineup.png" % dir)
