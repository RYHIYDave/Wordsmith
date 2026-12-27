## ONE WEAPON IN EACH HAND, ITS CHECK (heroes/six_arms.gd): `--only=eachhand --part=<part> --shots=<dir>`.
##   stats   a new hero of each of the three: what is in his hands, and every number his blows are made of (STATS lines, to be laid beside another build's)
##   others  what everybody else finds, buys and throws for, by a fixed throw of the dice, as one number a hero (to be laid beside another build's)
##   make    (in a build from before) a save of each of the three, his pair worn, one in the bag, one in the stash: <dir>/<hero>_<way>.json
##   saves   those read, written and read again: the pieces listed each time, their numbers, words and colour the same
##   finds   500 finds a hero, by hand; the shelves, the stranger, the stash, burning, splitting, binding, selling
##   split   a scythe, a gun, a flail split and bound keep their own picture; compare: COMPARE's longest cards run off nowhere
##   way     the Gladiator changes his off hand in the menu: his way, his pictures, his cards at once
##   shot    the GEAR page of `--hands=<hero>[:two]`, as `--tag` (for the owner's page)
extends RefCounted

const Save := preload("res://scripts/save.gd")
const THREE := ["spellslinger", "assassin", "gladiator"]
var Arms = load("res://scripts/heroes/six_arms.gd")
var M
var L
var h
var dir := ""
var n := 0
var bad := 0


func _is(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("EACHHAND %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	L = M.loot
	h = hero
	dir = d
	# (the ring lit: words can be burned)
	L.ring_lit = true
	L.taught = true
	var part: String = M._arg("part")
	await call("_" + part)
	print("EACHHAND %s DONE: %d, %d WRONG" % [part, n, bad])


static func _tell(it) -> String:
	if not it is Dictionary:
		return "nothing"
	return "%s [%s, %s, hands %d, colour %d, %s]" % [it["name"], it["kind"], it["icon"], int(it.get("hands", 0)), int(it["rarity"]), " / ".join((it.get("implicit", []) as Array) + it.get("lines", []) + (it.get("imbues", []) as Array).map(func(q): return str(q["word"])))]


func _stats() -> void:
	for c in THREE:
		for s in L.gear:
			L.gear[s] = null
		M.set_class(c, true)
		print("HANDS %s: %s | %s" % [c, _tell(L.gear["mainhand"]), _tell(L.gear["offhand"])])
		var st: Dictionary = h.stats
		for k in st:
			print("STATS %s %s %s" % [c, k, st[k]])
		print("STATS %s life %s barrier %s mana %s" % [c, h.max_life, h.max_barrier, h.max_mana])


func _others() -> void:
	for c in ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "cannoneer", "cleric"]:
		for s in L.gear:
			L.gear[s] = null
		seed(77)
		M.set_class(c, true)
		var all: Array = [L.gear.duplicate(true)]
		L.level = 9
		L.cleared = 8
		seed(4242)
		for q in 5:
			for i in 60:
				all.append(L.for_him(L.roll_gear(q)))
		L.roll_shops()
		all.append(L.shops.duplicate(true))
		all.append(L.gamble_kinds().duplicate(true))
		for k in L.gamble_kinds().size():
			L.gold = 99999999
			L.bag.clear()
			L.gamble(k)
			all.append(L.bag.duplicate(true))
		print("OTHERS %s %s %d" % [c, JSON.stringify(all).md5_text(), all.size()])


# --- the saves ---

## A piece of the tables of kind `kind` (as it is made of, or as it is), rare, with its own numbers.
func _rare(kind: String, r := 2) -> Dictionary:
	for d_ in [9, 8, 10, 7]:
		for it in L._lists_at(d_)[r]:
			var was: Dictionary = it["six"] if it.get("six") is Dictionary else it
			if str(was.get("kind", "")) == kind and it.get("unique") == null:
				return (it as Dictionary).duplicate(true)
	return {}


func _make() -> void:
	for q in [["spellslinger", "", "Bow"], ["assassin", "", "Demonic Tome"], ["gladiator", "shield", "Greatsword"], ["gladiator", "two", "Greatsword"]]:
		for s in L.gear:
			L.gear[s] = null
		M.set_class(q[0], true)
		L.level = 12
		L.bag.clear()
		L.gear["mainhand"] = _rare(q[2], 1)
		L.words["lightning"] = 3
		L.burn("lightning", "mainhand")
		if q[1] != "":
			Arms._as(L.gear["mainhand"], "Twin Swords" if q[1] == "two" else "Sword and Shield")
		L.bag.append(_rare(q[2], 2))
		for k in ["Quiver", "Focus", "Shield"]:
			L.bag.append(_rare(k, 1))
		L.stash[0] = _rare(q[2], 0)
		L.stash[1] = _rare("Quiver", 2)
		L.derive()
		var f := FileAccess.open("%s/%s_%s.json" % [dir, q[0], q[1]], FileAccess.WRITE)
		f.store_string(JSON.stringify({"run": Save.run_of(M), "meta": Save.meta_of(M)}))
		f.close()
		print("MADE %s %s: %s | %s | bag %s | stash %s" % [q[0], q[1], _tell(L.gear["mainhand"]), _tell(L.gear["offhand"]), "; ".join(L.bag.map(func(i): return _tell(i))), "; ".join(L.stash.slice(0, 2).map(func(i): return _tell(i)))])


const SAME := ["mods", "imods", "implicit", "lines", "imbues", "rarity", "props", "value", "ilvl", "aps", "affixes", "has"]
func _same(a, b) -> bool:
	return a is Dictionary and b is Dictionary and SAME.all(func(k): return JSON.stringify(a.get(k)) == JSON.stringify(b.get(k)))


func _read(d_: Dictionary) -> void:
	Save.restore_meta(M, d_["meta"].duplicate(true))
	Save.restore_run(M, d_["run"].duplicate(true))
	M.set_class(str(d_["run"]["cls"]), false)


func _saves() -> void:
	var from: String = M._arg("from")
	for q in ["spellslinger_", "assassin_", "gladiator_shield", "gladiator_two"]:
		var old: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [from, q]))
		print("BEFORE %s: %s | %s | bag %s | stash %s" % [q, _tell(old["run"]["gear"]["mainhand"]), _tell(old["run"]["gear"]["offhand"]), "; ".join(old["run"]["bag"].map(func(i): return _tell(i))), "; ".join(old["meta"]["stash"].slice(0, 2).map(func(i): return _tell(i)))])
		var seen: Array = []
		var now: Dictionary = old
		for i in 3:
			_read(now)
			var say := "%s | %s | bag %s | stash %s" % [_tell(L.gear["mainhand"]), _tell(L.gear["offhand"]), "; ".join(L.bag.map(func(j): return _tell(j))), "; ".join(L.stash.slice(0, 2).map(func(j): return _tell(j)))]
			print("READ %d %s: %s" % [i + 1, q, say])
			seen.append(say)
			now = JSON.parse_string(JSON.stringify({"run": Save.run_of(M), "meta": Save.meta_of(M)}))
		_is(seen[0] == seen[1] and seen[1] == seen[2], "%s: read three times, written twice between, the same pieces" % q)
		_is(_same(old["run"]["gear"]["mainhand"], now["run"]["gear"]["mainhand"]) and _same(old["run"]["bag"][0], now["run"]["bag"][0]) and _same(old["meta"]["stash"][0], now["meta"]["stash"][0]), "%s: worn, in the bag, in the stash: each its own numbers, words and colour" % q)
		_is(range(1, 4).all(func(i): return _same(old["run"]["bag"][i], now["run"]["bag"][i])) and L.bag.size() == old["run"]["bag"].size(), "%s: his bag's off-hand pieces with their numbers, none more, none fewer" % q)
		_is(L.gear["offhand"] is Dictionary and L.gear["offhand"]["kind"] == {"spellslinger_": "Second Wand", "assassin_": "Second Dagger", "gladiator_shield": "Shield", "gladiator_two": "Second Sword"}[q] and int(L.gear["mainhand"]["hands"]) == 1, "%s: a plain fellow in his off hand" % q)
		# (the off hand emptied by himself stays empty)
		L.unequip("offhand")
		now = JSON.parse_string(JSON.stringify({"run": Save.run_of(M), "meta": Save.meta_of(M)}))
		_read(now)
		_is(L.gear["offhand"] == null and L.bag.size() == old["run"]["bag"].size() + 1, "%s: taken off, saved and read: his hand stays empty, the piece in the bag" % q)
		# (the older save read again: as it was the first time)
		_read(old)
		_is(L.bag.size() == old["run"]["bag"].size() and L.stash.filter(func(i): return i != null).size() == 2 and L.gear["offhand"] is Dictionary, "%s: the older save again: nothing doubled" % q)


# --- what he finds, buys, throws for ---

func _finds() -> void:
	for c in THREE:
		for s in L.gear:
			L.gear[s] = null
		M.set_class(c, true)
		L.level = 12
		L.cleared = 11
		var by := {}
		var useless: Array = []
		var asked := 0
		seed(99)
		for i in 500:
			var it: Dictionary = L.roll_gear(i % 5)
			var s := str(it["slot"])
			if not s in ["mainhand", "offhand"]:
				by["other gear"] = int(by.get("other gear", 0)) + 1
				continue
			asked += 1
			var k := "%s %s%s" % [s, it["kind"], " (unique)" if it.get("unique") != null else ""]
			by[k] = int(by.get(k, 0)) + 1
			if s == "offhand" and not L._fits_offhand(L.gear["mainhand"], it) or not L.pics.has(it["icon"]):
				useless.append(it["name"])
			if s == "offhand" and it.get("unique") == null and str(it["kind"]) in ["Quiver", "Focus"]:
				useless.append(it["name"])
		print("FINDS %s, 500: %s" % [c, by])
		_is(useless.is_empty(), "%s: none he can never wear %s" % [c, useless])
		# the shelves
		var shelf := {}
		for i in 40:
			L.roll_shops()
			for id in L.shops:
				for it in L.shops[id]:
					if str(it["slot"]) in ["mainhand", "offhand"]:
						var k := "%s: %s" % [id, it["kind"]]
						shelf[k] = int(shelf.get(k, 0)) + 1
		print("SHELVES %s, stocked 40 times: %s" % [c, shelf])
		_is(not shelf.keys().any(func(k): return k.ends_with("Quiver") or k.ends_with("Focus")) and shelf.has("armourer: " + str(Arms.OFF[c]["Quiver"])) and shelf.has("mystic: " + str(Arms.OFF[c]["Focus"])) and shelf.keys().any(func(k): return k.ends_with(": " + str(Arms.FROM[c][1][0]))), "%s: both shelves sell what his off hand holds, and his main hand's" % c)
		# the stranger
		var kinds: Array = L.gamble_kinds()
		var told: Array = []
		var ok := true
		for k in kinds.size():
			var got := {}
			for i in 30:
				L.gold = 99999999
				L.bag.clear()
				L.gamble(k)
				if L.bag[0].get("unique") == null:
					got[L.bag[0]["kind"]] = true
			if str(kinds[k]["slot"]) in ["mainhand", "offhand"]:
				told.append("%s -> %s" % [kinds[k]["name"], got.keys()])
			ok = ok and got.size() == 1 and L.pics.has(kinds[k]["icon"])
		_is(ok, "%s: the stranger, %d kinds, each throw its own: %s" % [c, kinds.size(), "; ".join(told)])
		# the stash, everybody's
		L.bag.clear()
		L.stash.fill(null)
		var mine: Dictionary = L._starters[c].duplicate(true)
		var off: Dictionary = Arms.fellow(L, c)
		L.bag.append_array([mine, off])
		L.stash_item(0)
		L.stash_item(0)
		M.set_class("ranger", false)
		L.unstash_item(0)
		L.unstash_item(1)
		var theirs: Array = L.bag.map(func(it): return "%s, hands %d" % [it["name"], int(it["hands"])])
		L.stash_item(0)
		L.stash_item(0)
		M.set_class(c, false)
		L.unstash_item(0)
		L.unstash_item(1)
		_is(L.bag[0]["kind"] == Arms.FROM[c][1][0] and L.bag[1]["kind"] == off["kind"], "%s: his two through the stash: the Ranger takes out %s; he, back, %s" % [c, theirs, L.bag.map(func(it): return it["name"])])
		# worn, burned, split, bound, sold
		L.bag.clear()
		L.stash.fill(null)
		L.gear["mainhand"] = _rare(Arms.FROM[c][0], 2)
		L.gear["offhand"] = null
		L.bag.append(_rare("Focus", 2))
		L.equip_from_bag(0)
		_is(L.gear["offhand"] != null and L.gear["mainhand"] != null and L.bag.is_empty(), "%s: put on beside his main hand's: %s | %s" % [c, L.gear["mainhand"]["name"], L.gear["offhand"]["name"]])
		for s in ["mainhand", "offhand"]:
			L.words["splitting"] = 1
			L.words["binding"] = 1
			var row := int(str(L.gear[s]["icon"]).get_slice(":", 1)) / 3
			var why: String = L.split_piece(s)
			var one: Array = [L.gear[s], L.bag.back()]
			_is(why == "" and one.all(func(it): return int(str(it["icon"]).get_slice(":", 1)) == row * 3 + mini(2, int(it["rarity"]))), "%s, %s split: %s" % [c, s, one.map(func(it): return "%s %s colour %d" % [it["name"], it["icon"], int(it["rarity"])])])
			why = L.bind_pieces(s, L.bag.size() - 1)
			_is(why == "" and int(str(L.gear[s]["icon"]).get_slice(":", 1)) == row * 3 + mini(2, int(L.gear[s]["rarity"])), "and bound again: %s %s" % [L.gear[s]["name"], L.gear[s]["icon"]])
		for s in ["mainhand", "offhand"]:
			L.gear[s] = _rare(Arms.FROM[c][0] if s == "mainhand" else "Shield", 0)
			L.words["lightning"] = 1
			var why: String = L.burn("lightning", s)
			_is(why == "" and L.gear[s]["imbues"].size() == 1, "%s: Lightning burned into %s: %s %s" % [c, L.gear[s]["name"], L.lines_of(L.gear[s]["imbues"][0]) if L.gear[s].get("imbues", []).size() else "", why])
		var g0: int = L.gold
		L.unequip("offhand")
		L.sell(L.bag.size() - 1)
		_is(L.gold > g0 and L.gear["offhand"] == null, "%s: sold for %d" % [c, L.gold - g0])
		var g: String = M._inv.ghost("mainhand")
		var g2: String = M._inv.ghost("offhand")
		_is(L.pics.has(g) and L.pics.has(g2) and g != g2, "%s: an empty hand shows %s, the other %s" % [c, g, g2])


## A scythe, a gun, a flail split and bound: each keeps a picture of its own kind, of its new colour.
func _split() -> void:
	for q in [["necromancer", "Staff"], ["cannoneer", "Greatsword"], ["cleric", "Greatsword"]]:
		M.set_class(q[0], true)
		L.level = 12
		L.bag.clear()
		L.gear["mainhand"] = _rare(q[1], 2)
		L.words["splitting"] = 1
		L.words["binding"] = 1
		var row: int = Arms.KINDS[L.gear["mainhand"]["kind"]][0]
		var why: String = L.split_piece("mainhand")
		var two: Array = [L.gear["mainhand"], L.bag.back()]
		_is(why == "" and two.all(func(it): return it["icon"] == "six:%d" % (row * 3 + mini(2, int(it["rarity"])))), "%s split: %s" % [two[0]["kind"], two.map(func(it): return "%s colour %d" % [it["icon"], int(it["rarity"])])])
		why = L.bind_pieces("mainhand", 0)
		_is(why == "" and L.gear["mainhand"]["icon"] == "six:%d" % (row * 3 + int(L.gear["mainhand"]["rarity"])), "bound again: %s" % L.gear["mainhand"]["icon"])


## A new hero of each of the twelve: his own first word, his weapon, and both hands filled where he holds one in each.
func _new() -> void:
	var twelve := ["warrior", "ranger", "mage", "tinkerer", "brawler", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
	for c in twelve:
		for s in L.gear:
			L.gear[s] = null
		M.set_class(c, true)
		var w: String = L.first_word()
		var both: bool = L.gear["mainhand"] != null and (L.gear["offhand"] != null) == Arms.OFF.has(c)
		_is(both and w in ["power", "fire", "frost", "lightning", "poison"], "%s: %s; %s | %s; hits %d to %d" % [c, w, L.gear["mainhand"]["name"], L.gear["offhand"]["name"] if L.gear["offhand"] != null else "nothing", h.stats["dmg_min"], h.stats["dmg_max"]])


## The wordsmith's shelf, 200 times each on the portal's levels 1, 5 and 6: damage words alone to level 5, from 6 on as ever.
func _shelf() -> void:
	const PR := preload("res://scripts/portal_run.gd")
	for c in ["warrior", "spellslinger", "demon"]:
		M.set_class(c, true)
		for lv in [1, 5, 6]:
			PR.of(M)["level"] = lv
			var on := {}
			var least := 99
			for v in 200:
				L.cleared = v
				L.roll_word_stock(lv)
				least = mini(least, L.word_stock.size())
				for w in L.word_stock:
					on[str(w)] = int(on.get(str(w), 0)) + 1
			var others: Array = on.keys().filter(func(w): return not L.DAMAGE_WORDS.has(w))
			_is(least > 0 and (others.is_empty() and on.size() == 5 if lv <= 5 else not others.is_empty()), "%s, level %d, 200 shelves of %d at least: %s" % [c, lv, least, on])


## The labels, for the owner's eye: the wordsmith's shop, a talent's undo, GEAR, the melding (`--phone=2556x1179 --safe=177,0,177,63 --only=eachhand --part=labels`).
func _labels() -> void:
	M.set_class("spellslinger", true)
	L.level = 6
	L.ring_lit = true
	L.taught = true
	L.cleared = 1
	for k in ["met", "trip", "life", "wheel", "after"]:
		preload("res://scripts/town_talk.gd").told(M)[k] = true
	await M.go_to("town", "gate")
	await M._wait(1.5)
	L.gold = 1238
	L.words = {"fire": 2, "frost": 1}
	L.word_stock = ["lightning", "poison"]
	L.derive()
	var I = M._inv
	I.open_wordsmith()
	await M._wait(0.8)
	await _snap("wordsmith_shop")
	L.meld = "open"
	M.quest610.dust = 12
	I._press("ws_tab", null)
	await M._wait(0.8)
	await _snap("melding")
	I.toggle()
	M.get_tree().paused = false
	await M._wait(0.3)
	I.open_on(0)
	I._press("tab", "gear")
	await M._wait(0.6)
	await _snap("gear")
	var t: Array = load("res://scripts/talents.gd").tree(h.cls)["talents"].filter(func(q): return (q["from"] as Array).is_empty())
	h.talents = [t[0]["id"]]
	h.talents_changed()
	I._press("tab", "talents")
	await M._wait(0.5)
	I._tal.sel = t[0]["id"]
	await M._wait(0.3)
	I._tal.ask = t[0]["id"]
	I.queue_redraw()
	await M._wait(0.5)
	await _snap("talents_undo")


# --- the Gladiator's way ---

func _at_once() -> String:
	return "%s; %s; %s" % [h.kit.arms(), h.art._group_of, (load("res://scripts/words.gd").data()["skills"]["glthrust"] as Dictionary)["name"]]


func _way() -> void:
	for s in L.gear:
		L.gear[s] = null
	M.set_class("gladiator", true)
	L.bag.clear()
	L.bag.append(Arms.fellow(L, "gladiator", true))
	await M._wait(0.3)
	var was := _at_once()
	_is(was.begins_with("shield") and was.ends_with("Thrust"), "a new Gladiator, %s and %s: %s" % [L.gear["mainhand"]["name"], L.gear["offhand"]["name"], was])
	M._inv.open_on(0)
	await M._wait(0.5)
	await _snap("way_shield")
	M._inv._press("bag", 0)
	await M._wait(0.2)
	await _snap("way_card")
	M._inv._press("pick_do", null)
	for i in 2:
		await M.get_tree().process_frame
	var now := _at_once()
	_is(now.begins_with("two") and now.contains("two") and now.ends_with("Twin Cut") and L.bag.size() == 1 and L.bag[0]["kind"] == "Shield", "the second sword put on in the menu: %s; the %s in the bag" % [now, L.bag[0]["name"]])
	await M._wait(0.4)
	await _snap("way_two")
	L.unequip("offhand")
	for i in 2:
		await M.get_tree().process_frame
	_is(_at_once() == was, "nothing in it: %s" % _at_once())
	await M._wait(0.4)
	await _snap("way_empty")
	L.equip_from_bag(1 if L.bag[1]["kind"] == "Second Sword" else 0)
	L.equip_from_bag(0)
	for i in 2:
		await M.get_tree().process_frame
	_is(_at_once() == was and L.gear["offhand"]["kind"] == "Shield", "the shield again: %s" % _at_once())


func _snap(what: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, what])


## Two cards side by side (COMPARE): every piece of floor 20's, with as many words burned in as it will take, beside a worn one: its card and its buttons fit the screen.
func _compare() -> void:
	M.set_class("gladiator", true)
	L.level = 20
	seed(3)
	L.gear["offhand"] = _rare("Shield", 2)
	L.taught = true
	await M._wait(0.3)
	M._inv.open_on(0)
	M._inv._press("tab", "gear")
	await M._wait(0.4)
	var over: Array = []
	var wide := 0
	var tried := 0
	var longest: Dictionary = {}
	var most := 0.0
	for r in 3:
		for it0 in L._lists_at(20)[r]:
			var it: Dictionary = (it0 as Dictionary).duplicate(true)
			var ims: Array = ["thunder", "hailstorm", "eruption", "scald"]
			L.bag = [it]
			for w in ims:
				L.words[w] = 1
				if L.room(it) > 0:
					L.burn(w, 0)
			M._inv._picked = {"action": "bag", "where": 0, "item": it}
			M._inv._gb_for = it
			M._inv._gb_view = "compare"
			M._inv.queue_redraw()
			tried += 1
			if tried % 7:
				continue
			await RenderingServer.frame_post_draw
			var h_: float = M._inv._nu.cmp_h
			if h_ > most:
				most = h_
				longest = it
			wide += 1 if M._inv._nu._two_w > 271.0 else 0
			if M._inv._nu.cmp_foot > M._inv.size.y:
				over.append("%s %d" % [it["name"], int(M._inv._nu.cmp_foot)])
	_is(over.is_empty(), "%d of %d cards laid beside what he wears, each full of words: %d run off, %d needed the wider card; the longest %d high %s" % [tried / 7, tried, over.size(), wide, int(most), str(over.slice(0, 4))])
	L.bag = [longest]
	M._inv._picked = {"action": "bag", "where": 0, "item": longest}
	M._inv._gb_for = longest
	M._inv._gb_view = "compare"
	M._inv.queue_redraw()
	await M._wait(0.3)
	await _snap("compare_longest")


func _shot() -> void:
	var who: PackedStringArray = M._arg("hands").split(":")
	var tag: String = M._arg("tag")
	for s in L.gear:
		L.gear[s] = null
	M.set_class(who[0], true)
	L.level = 12
	L.bag.clear()
	seed(5)
	var kinds: Array = Arms.FROM[who[0]]
	L.gear["mainhand"] = _rare(kinds[0], 1)
	if tag == "before":
		L.bag.append_array([_rare(kinds[0], 0), _rare(kinds[0], 2)])
	else:
		if who[0] == "gladiator":
			L.gear["offhand"] = _rare("Focus" if who.size() > 1 else "Shield", 1)
		else:
			L.gear["offhand"] = _rare("Quiver", 1)
		L.bag.append_array([_rare(kinds[0], 0), _rare(kinds[0], 2)])
	for q in [["Quiver", 0], ["Quiver", 2], ["Shield", 0], ["Shield", 2]]:
		L.bag.append(_rare(q[0], q[1]))
	for s in ["helm", "chest", "gloves", "belt", "boots", "amulet", "ring"]:
		for it in L._lists_at(9)[1]:
			if str(it["slot"]) == s:
				L.gear["ring1" if s == "ring" else s] = (it as Dictionary).duplicate(true)
				break
	L.derive()
	h.life = h.max_life
	await M._wait(0.5)
	for q in L.gear:
		print("SHOT WEARS %s: %s" % [q, _tell(L.gear[q])])
	print("SHOT %s to %s, %s a second, all damage %s, crit %s, dex %s" % [h.stats["dmg_min"], h.stats["dmg_max"], h.stats["aps"], h.stats["dmg_pct"], h.stats["crit_chance"], h.stats["dex"]])
	M._inv.open_on(0)
	M._inv._press("tab", "gear")
	await M._wait(0.8)
	await _snap("%s_%s" % [tag, "_".join(who)])
	# (a card of the off hand's, laid beside what he has on there; and with nothing on there)
	M._inv._tap_piece("bag", 2)
	await M._wait(0.4)
	M._inv._press("gb_compare", null)
	await M._wait(0.4)
	await _snap("%s_%s_card" % [tag, "_".join(who)])
	M._inv._picked = {}
	L.gear["mainhand"] = null
	L.gear["offhand"] = null
	L.derive()
	await M._wait(0.3)
	await _snap("%s_%s_empty" % [tag, "_".join(who)])
