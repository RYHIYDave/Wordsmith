## A FOE CARRIES WHAT HIS NAME SAYS (foe_runes.gd): `--only=foerunes --portalrun=1 --cls=<hero> --part=laid,kill,keep,prize --levels=1-20 --rolls=100`
##   laid  each level gone to, another card each time and for each hero: every foe there who carries: his name, his words, his runes agree, none twice, on levels
##         1 to 5 the damage words alone; then the level's foes dealt `rolls` times more as main.gd _build deals them, and asked the same
##   kill  the boss of level 2 and of level 7 struck dead: what lies there is what stood over his head
##   prize an endless level: one who carries Plundering or Greed says it in his name too
##   names every laying of every floor, the mooring, the trolls' city, the practice room, the strongholds' waves: nobody is called Guardian (foe_names.gd), each
##         keeper by his own name; on levels 1 to 5 a wave's words are damage words; how wide the longest name of three words is
##   head  (with a screen) that longest name over his head
##   keep  a level saved in and opened again: the same names, words and runes on the same foes
extends RefCounted

const Main := preload("res://scripts/main.gd")
const PR := preload("res://scripts/portal_run.gd")
const SV := preload("res://scripts/shuffle_visit.gd")
const Runes := preload("res://scripts/foe_runes.gd")
const Names := preload("res://scripts/foe_names.gd")
const PF := preload("res://scripts/pixel_font.gd")
const Save := preload("res://scripts/save.gd")
const ClassWords := preload("res://scripts/class_words.gd")

var M
var L
var bad := 0
var asked := 0
var said := 0
var everybody := 0


func _wrong(what: String) -> void:
	bad += 1
	said += 1
	if said <= 40:
		print("FOERUNES WRONG: ", what)


func run(main, hero, _d: String) -> void:
	M = main
	L = M.loot
	L.ring_lit = true
	L.taught = true
	M.portal = {}
	M._one_life_new()
	hero.unhurt = true
	# (every hero's own word unlocked)
	for c in ClassWords.table():
		ClassWords.bought[c] = true
	print("FOERUNES no foe fights with: %s; his word: %s" % [M.Words.data()["words"].keys().filter(func(w): return not Runes.can(str(w))), ClassWords.word_of(hero.cls)])
	for part in M._arg("part").split(","):
		match part:
			"laid": await _laid(hero.cls)
			"kill": await _kill()
			"keep": await _keep()
			"prize": await _prize()
			"names": await _names()
			"head": await _head(_d)
	print("FOERUNES DONE %s: %d carriers asked, %d names in all, %d wrong" % [hero.cls, asked, everybody, bad])


## Level `n` with its card `c`, gone to.
func _go(n: int, c: String, seed := -1) -> void:
	var p: Dictionary = PR.of(M)
	p["level"] = n
	p["card"] = c
	if seed >= 0:
		M.visit_next = seed
	M.go_to("floor%d" % PR.floor_of(M), "start")
	await M._wait(0.3)
	var t := 0.0
	while M._going and t < 30.0:
		await M._wait(0.1)
		t += 0.1
	await M._wait(0.2)


func _card(n: int, turn: int) -> String:
	if n == 1:
		return "prison"
	if PR.is_big(n):
		return PR.big_at(n) if PR.big_at(n) != "last" else "tower"
	var all: Array = PR.cards()
	return str(all[(n * 3 + turn * 5) % all.size()])


func _real() -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and (not (m.carries as Array).is_empty() or m.boss))


func _ask(where: String) -> int:
	var them := _real()
	for m in them:
		asked += 1
		var w := Runes.wrong(L, str(m.title), m.words, m.carries, m.boss)
		if w != "":
			_wrong("%s: %s %s carries %s: %s" % [where, m.title, m.words, m.carries, w])
	# (everybody: nobody called Guardian; on the first five levels the damage words alone, in every name)
	for m in M._monsters.list:
		if is_instance_valid(m):
			_all(where, str(m.title), m.words)
	return them.size()


func _all(where: String, name: String, words: Array) -> void:
	everybody += 1
	if name.contains("Guardian"):
		_wrong("%s: %s" % [where, name])
	if L.early_level() and words.any(func(w): return not L.DAMAGE_WORDS.has(w)):
		_wrong("%s: %s has %s on a level of 1 to 5" % [where, name, words])


func _laid(cls: String) -> void:
	var span: PackedStringArray = (M._arg("levels") if M._arg("levels") != "" else "1-20").split("-")
	var rolls: int = int(M._arg("rolls")) if M._arg("rolls") != "" else 100
	for n in range(int(span[0]), int(span[1]) + 1):
		var c := _card(n, ["warrior", "brawler", "spellslinger"].find(cls))
		await _go(n, c)
		if L.power() != n:
			_wrong("level %d is reckoned %d" % [n, L.power()])
		var real := _ask("level %d, %s" % [n, c])
		var chained: Array = _real().filter(func(m): return int(m.get("chained")) == 1)
		var foreman: Array = _real().filter(func(m): return m.kind == "foreman")
		# (and dealt again and again, as main.gd _build deals them)
		var text: String = preload("res://scripts/packed.gd").text("res://assets/%s/monsters.json" % Main.files_of(M.place))
		var f := int(M.map.depth)
		var as_n: int = PR.other_level(M, f)
		var g: int = as_n if as_n > 0 else f
		var kept: Array = M.map.packs.duplicate(true)
		var was_bad := bad
		var runes := 0
		var before := 0
		var carriers := 0
		var changed := 0
		var old := 0
		var boss := ""
		# (the heroes' own words among what they carry: word -> [how often, one who has it])
		var own := {}
		for i in rolls:
			M.map.packs = kept.duplicate(true)
			var seed := hash("foerunes %s %d %d" % [cls, n, i]) & 0x7fffffff
			var data: Dictionary = JSON.parse_string(text)
			Names.read(data, Main.files_of(M.place))
			PR.one_boss(M, data, M.map)
			if as_n > 0:
				PR.suit(M, data, f, as_n, seed)
			SV.lay(data, M.map, seed, {"pool": L.words_found_at(g), "depth": f, "kinds": true, "bosses": true, "royals": Main.QuestsOneFloor.on()})
			var r := RandomNumberGenerator.new()
			r.seed = hash("laid after %d %s" % [seed, M.place])
			M.grow_packs(data, g, r)
			var had := {}
			for d in data["monsters"]:
				before += (d.get("carries", []) as Array).size()
				# (as it was before 27 Dec 2026: the runes rolled by themselves)
				if not (d.get("carries", []) as Array).is_empty():
					var r0 := RandomNumberGenerator.new()
					r0.seed = seed + int(d["id"])
					if Runes.wrong(L, str(d["name"]), d["words"], (d["carries"] as Array).map(func(w): return L.drop_ok(L.tilt_word(str(w), r0), r0))) != "":
						old += 1
				had[int(d["id"])] = str(d.get("words", []))
			Runes.settle(M, data, r)
			for d in data["monsters"]:
				_all("level %d, %s, roll %d" % [n, c, i], str(d["name"]), d.get("words", []))
				if (d.get("carries", []) as Array).is_empty() and not bool(d["boss"]):
					continue
				asked += 1
				carriers += 1
				runes += (d["carries"] as Array).size()
				for w0 in d["carries"]:
					if ClassWords.all_words().has(w0):
						own[w0] = [int(own.get(w0, [0])[0]) + 1, str(d["name"])]
				changed += 1 if had[int(d["id"])] != str(d["words"]) else 0
				if bool(d["boss"]):
					boss = "%s, over him %s" % [d["name"], d["carries"]]
				var w := Runes.wrong(L, str(d["name"]), d["words"], d["carries"], bool(d["boss"]))
				# (his pack at half of his very words)
				for o in data["monsters"]:
					if str(o.get("rarity", "")) == "minion" and str(d.get("rarity", "")) == "leader" and int(o["packId"]) == int(d["packId"]) and not (o["words"] as Array).is_empty() and (str(o["words"]) != str(d["words"]) or str(o["half"]) != str(d["words"])):
						w = "his minion has %s at half %s" % [o["words"], o["half"]]
				if w != "":
					_wrong("level %d, %s, roll %d: %s %s carries %s: %s" % [n, c, i, d["name"], d["words"], d["carries"], w])
		M.map.packs = kept
		print("FOERUNES level %d, the heroes' own words carried in %d floors, %d runes: %s" % [n, rolls, runes, own])
		print("FOERUNES %s level %d, %s: %d carriers met (chained %s, foreman %s); %d dealt (rolled the old way %d of them wrong), %d with another word than before the roll; runes a level %.2f, before %.2f; the last boss: %s" % ["OK" if bad == was_bad else "WRONG", n, c, real,
			chained.map(func(m): return "%s %s" % [m.title, m.carries]), foreman.map(func(m): return "%s %s" % [m.title, m.carries]), carriers, old, changed, float(runes) / rolls, float(before) / rolls, boss])


## (an endless level: now and then one carries Plundering or Greed: in his name, his words and over his head alone)
func _prize() -> void:
	await _go(20, "tower")
	var text: String = preload("res://scripts/packed.gd").text("res://assets/%s/monsters.json" % Main.files_of(M.place))
	M.in_endless = true
	var prizes := 0
	var one := ""
	for i in 200:
		var data: Dictionary = JSON.parse_string(text)
		var r := RandomNumberGenerator.new()
		r.seed = i
		Runes.settle(M, data, r)
		for d in data["monsters"]:
			if (d.get("carries", []) as Array).is_empty():
				continue
			asked += 1
			var w := Runes.wrong(L, str(d["name"]), d["words"], d["carries"], bool(d["boss"]))
			if w != "":
				_wrong("endless, roll %d: %s %s carries %s: %s" % [i, d["name"], d["words"], d["carries"], w])
			if d["carries"].has("plundering") or d["carries"].has("greed"):
				prizes += 1
				one = "%s carries %s" % [d["name"], d["carries"]]
	M.in_endless = false
	print("FOERUNES an endless level dealt 200 times: %d prizes, the last: %s" % [prizes, one])


func _kill() -> void:
	for q in [[2, "yard"], [7, "canyon"]]:
		await _go(q[0], q[1], 4000 + q[0])
		var boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				boss = m
		if boss == null:
			_wrong("level %d has no boss" % q[0])
			continue
		_ask("level %d's boss" % q[0])
		var over: Array = boss.carries.duplicate()
		var name: String = boss.title
		L._drops = L._drops.filter(func(d): return d["kind"] != "word")
		M.hero.world = M._free_near(boss.world + Vector2(4.0, 0.0))
		await M._wait(0.5)
		boss.waits = false
		boss.hurt(1e9)
		var t := 0.0
		var lying: Array = []
		while t < 12.0 and lying.size() < over.size():
			await M._wait(0.2)
			t += 0.2
			lying = L._drops.filter(func(d): return d["kind"] == "word").map(func(d): return str(d["word"]))
		var a := over.duplicate()
		var b := lying.duplicate()
		a.sort()
		b.sort()
		if a != b or over.is_empty():
			_wrong("level %d: %s, over his head %s, lying %s" % [q[0], name, over, lying])
		else:
			print("FOERUNES OK level %d: %s dead: over his head %s, lying %s" % [q[0], name, over, lying])


func _keep() -> void:
	for q in [[3, "furnace"], [7, "quarry"], [12, "gallery"]]:
		await _go(q[0], q[1], 6000 + q[0])
		var was := _facts()
		var run: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		var words: Dictionary = L.words.duplicate()
		Save.restore_run(M, run)
		M.go_to("floor%d" % PR.floor_of(M), "start")
		await M._wait(0.3)
		var t := 0.0
		while M._going and t < 30.0:
			await M._wait(0.1)
			t += 0.1
		await M._wait(0.2)
		var now := _facts()
		_ask("level %d opened again" % q[0])
		if was != now or was.is_empty():
			var other: Array = was.filter(func(x): return not now.has(x))
			_wrong("level %d opened again: %d of %d otherwise: %s; now %s" % [q[0], other.size(), was.size(), other.slice(0, 3), now.filter(func(x): return not was.has(x)).slice(0, 3)])
		else:
			print("FOERUNES OK level %d saved in and opened again: %d who carry, all the same: %s" % [q[0], was.size(), was.slice(0, 3)])


func _facts() -> Array:
	var out: Array = _real().map(func(m): return "%s %s carries %s at %s" % [m.title, m.words, m.carries, (m.get_meta("post", Vector2.ZERO) as Vector2).round()])
	out.sort()
	return out


func _names() -> void:
	await _go(3, "furnace")
	var files := 0
	var keepers := {}
	var waves := 0
	for d in DirAccess.get_directories_at("res://assets"):
		for f in ["monsters.json", "holds.json"]:
			var path := "res://assets/%s/%s" % [d, f]
			if not preload("res://scripts/packed.gd").has(path):
				continue
			var data = JSON.parse_string(preload("res://scripts/packed.gd").text(path))
			if not data is Dictionary:
				continue
			files += 1
			var before := []
			_find(data, before)
			for m in before:
				var now := Names.of(str(m["kind"]), str(m["name"]), d)
				if now != str(m["name"]):
					var k := "%s: %s" % [m["kind"], Names.keeper(str(m["kind"]), d)]
					if str(m["kind"]) == "brute":
						k += " in " + d.get_slice("_", 0).get_slice("v", 0)
					keepers[k] = int(keepers.get(k, 0)) + 1
					if not Names.KEEPER.has(str(m["kind"])):
						_wrong("%s: no name for the keeper of kind %s" % [path, m["kind"]])
				_all(path, now, [])
			if f == "holds.json":
				# (each wave as it would come on level 3)
				for q in data["holds"]:
					for w in q["waves"]:
						waves += 1
						var come: Array = (w["monsters"] as Array).duplicate(true)
						Runes.early(L, come)
						for m in come:
							_all(path, str(m["name"]), m["words"])
							if str(m.get("rarity", "")) in ["blue", "leader"] and not (" " + str(m["name"])).contains(" " + " ".join(PackedStringArray(Runes.fronts(m["words"]))) + " "):
								_wrong("%s: %s of %s" % [path, m["name"], m["words"]])
	print("FOERUNES %d files, %d names; the keepers: %s; %d waves" % [files, everybody, keepers, waves])
	print("FOERUNES the longest name: %s, %d game pixels" % [_longest(), PF.width(_longest(), "small")])


func _find(o, out: Array) -> void:
	if o is Dictionary:
		if o.get("name") is String and o.has("kind"):
			out.append(o)
		for k in o:
			_find(o[k], out)
	elif o is Array:
		for x in o:
			_find(x, out)


## The longest a keeper's name can be with three words.
func _longest() -> String:
	var fr: Array = []
	for w in M.Words.data()["words"]:
		if Runes.can(str(w)) and str(M.Words.word(w).get("kind", "")) in ["damage", "shape"]:
			fr.append(str(M.Words.word(w)["front"]))
	fr.sort_custom(func(a, b): return PF.width(a, "small") > PF.width(b, "small"))
	var own: Array = Names.KEEPER.values() + Names.WILD.values()
	own.sort_custom(func(a, b): return PF.width(a, "small") > PF.width(b, "small"))
	return "%s %s %s %s" % [fr[0], fr[1], fr[2], own[0]]


func _head(d: String) -> void:
	await _go(3, "yard", 6003)
	var m = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.champion:
			m = o
	if m == null:
		_wrong("no keeper on this level")
		return
	print("FOERUNES a keeper of level 3: %s %s" % [m.title, m.words])
	m.title = _longest()
	M.hero.world = M._free_near(m.world + Vector2(2.6, 2.6))
	# (the level's own name gone from the screen)
	M._hud.floor_card = {}
	await M._wait(0.7)
	M._hud.floor_card = {}
	await M._wait(0.2)
	var t := 0.0
	while not m.name_shown() and t < 5.0:
		M.hero.world = M._free_near(m.world + Vector2(1.6, 1.6))
		await M._wait(0.2)
		t += 0.2
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(d.path_join("longest_name.png"))
	var box: Rect2 = m.name_view_box()
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	print("FOERUNES its place on the screen %s of %s" % [box, view])
	if box.size.x < 100.0 or not Rect2(Vector2.ZERO, view).encloses(box):
		_wrong("the longest name is not whole on the screen")
