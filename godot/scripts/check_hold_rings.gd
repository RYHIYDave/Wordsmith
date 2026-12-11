## THREE RINGS THAT CHANGE THE HOLD, CHECKED (hold_rings.gd; docs/design/hold_rings.md):
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=holdrings --shots=<dir> --holdrings=1
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=holdrings --shots=<dir> --holdrings=0
## With the switch on: (1) the rings among the uniques, their moves among the moves, their pictures on the sheet; (2) THE STACK loads
## and drains from the ATTACKS page (one, ALL, EMPTY, another word swapped in, the door words refused, the most a ring holds), and a
## ring sold gives its words back; (3) EACH RING CHANGES THE HOLD, on the Warrior (his own moves) and on the Ranger (a kit): a press
## of the hold is the ring's move, not his own; one word burned a use; the word's own effect on what it struck (Flame's burning,
## Frost's chill), its numbers three times a slot's; (4) THE STACK DRAINS: emptied, the hold is his own again; (5) the ring taken off
## with words in it: his own hold, the words kept; (6) the switch turned off with a ring worn and loaded: his own hold, nothing burned,
## the plate his own, no RING line, no drop; (7) the drop: one Warped Wordsmith kill in five, his class's own ring half the time and
## more; then the pictures: the three rings' icons and cards, the stacking line, a film of each move in a fight (30 a second, mp4).
## With the switch off (`--holdrings=0`): nothing of it installed, no rings node, his own hold, no drop.
## `--hrpart=hold`: only the holds; `--hrpart=films`: only the films (while either is being worked on).
extends RefCounted

const HR := preload("res://scripts/hold_rings.gd")
const Words := preload("res://scripts/words.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var kind := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HOLDRINGS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	await M._wait(1.0)
	if not HR.ON:
		await _off_run()
	else:
		await _on_run()
	print("HOLDRINGS: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: ", b)


# --- THE SWITCH OFF FOR THE WHOLE RUN ---

func _off_run() -> void:
	var defs: Dictionary = M.loot._uniques["defs"]
	var none := true
	for id in HR.ORDER:
		if defs.has(id) or Words.data()["skills"].has(HR.RINGS[id]["move"]) or M.loot.pics.has("u:" + id):
			none = false
	_line(none, "switch off: no ring among the uniques, no ring's move among the moves, no ring's picture on the sheet")
	await _setup("warrior")
	var it := HR.make_piece("anvilsignet", 40)
	it["hold"] = {"w": "fire", "n": 3}
	M.loot.gear["ring1"] = it
	M.loot.derive()
	await _frames(3)
	_line(h.rings == null, "switch off: the rings' node is never made (%s)" % (h.rings != null))
	var own: String = await _press_own()
	_line(own != "", "switch off, a hold ring worn with 3 FLAME in it: the hold is his own (%s), nothing burned (%d left)" % [own, int(it["hold"]["n"])])
	_line(int(it["hold"]["n"]) == 3, "switch off: the ring's words untouched")
	var drops := 0
	for i in 500:
		if HR.drop(M.loot, h.world) != null:
			drops += 1
	_line(drops == 0, "switch off: 500 Warped Wordsmith kills, no ring dropped (%d)" % drops)
	_line(M._hud._phrase(1, 0).filter(func(p): return str(p.get("text", "")) == "RUNIC SLAM").is_empty(), "switch off: the hold's plate his own")
	M.loot.gear["ring1"] = null
	M.loot.derive()


# --- THE SWITCH ON ---

func _on_run() -> void:
	# (1) installed
	var defs: Dictionary = M.loot._uniques["defs"]
	var all := true
	for id in HR.ORDER:
		if not defs.has(id) or defs[id]["from"] != "holdring" or not Words.data()["skills"].has(HR.RINGS[id]["move"]) or not M.loot.pics.has("u:" + id):
			all = false
	_line(all, "switch on: the three rings among the uniques (from the Warped Wordsmith alone), their moves among the moves, their pictures on the sheet")
	var pool_ok := true
	for i in 300:
		var u = M.loot.make_pool_unique("ring")
		if u != null and HR.is_ring(u):
			pool_ok = false
	_line(pool_ok, "no ring of the three among the pool's uniques (the gamble's and the floors' drops): loot only, from him")
	await _setup("warrior")
	await _frames(2)
	_line(h.rings != null, "the rings' node made with the switch on")
	# (`--hrpart=hold`: only the holds, while they are being worked on)
	if M._arg("hrpart") == "films":
		await _film(dir, "warrior", "anvilsignet", "wildfire", "runic_slam")
		await _film(dir, "ranger", "arrowsignet", "lightning", "rune_blast")
		await _film(dir, "mage", "stormsignet", "frost", "rune_storm")
		return
	if M._arg("hrpart") == "hold":
		await _setup("warrior")
		await _ring_case("warrior", "anvilsignet", "fire")
		await _setup("ranger")
		await _ring_case("ranger", "arrowsignet", "fire")
		await _ring_case("ranger", "stormsignet", "fire")
		return
	# (2) THE STACK
	await _stack()
	# (3) EACH RING CHANGES THE HOLD
	for cls in ["warrior", "ranger"]:
		await _setup(cls)
		for id in HR.ORDER:
			await _ring_case(cls, id, "fire")
	await _setup("warrior")
	await _ring_case("warrior", "anvilsignet", "frost")
	await _three_times()
	# (4) drains, (5) off, (6) switch off at runtime
	await _drains()
	await _ring_off()
	await _switch_off_now()
	# (7) the drop
	_drop_odds()
	# THE PICTURES
	var pics := dir
	DirAccess.make_dir_recursive_absolute(pics)
	await _icons(pics)
	await _cards(pics)
	await _stack_ui(pics)
	await _film(pics, "warrior", "anvilsignet", "wildfire", "runic_slam")
	await _film(pics, "ranger", "arrowsignet", "lightning", "rune_blast")
	await _film(pics, "mage", "stormsignet", "frost", "rune_storm")


## A hero of class `cls` at level 60, strong, the ring lit, on floor 11's open ground, nothing about.
func _setup(cls: String) -> void:
	if M.place != "floor11":
		M.go_to("floor11", "start")
		await M._wait(1.6)
	M.set_class(cls, true)
	M.loot.level = 60
	M.loot.ring_lit = true
	# (past the lesson of his first word, so that the pages are as a late player's: loot.gd lesson)
	M.loot.taught = true
	for k in ["str", "dex", "int"]:
		M.loot.attrs[k] = 120.0
	M.loot.derive()
	h.life = h.max_life
	h.first_levels = false
	# (the floor's most common plain kind, what the packs are made of: as check_dmg.gd picks it)
	if kind == "" and M._monsters._plain.has("hound"):
		kind = "hound"
	if kind == "":
		var c := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind):
				c[m.kind] = int(c.get(m.kind, 0)) + 1
		for k in c:
			if kind == "" or c[k] > c[kind]:
				kind = k
		print("  (the packs are of %s)" % kind)
	_clear()
	if h.rings != null:
		h.rings.circles.clear()
		h.rings.falls.clear()
		h.rings.bolts.clear()
	await _frames(2)


func _clear() -> void:
	if M.wakes != null:
		M.wakes.list.clear()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(_o): return false)


## A pack of `k` of the floor's kind round `at`, too tough to fall, standing where they are.
func _pack(at: Vector2, k: int, tough := true) -> Array:
	var out: Array = []
	for i in k:
		var a := TAU * i / k
		var p: Vector2 = M._free_near(at + Vector2(cos(a), sin(a)) * (0.9 if k > 1 else 0.0))
		var m = M._monsters.call_up(kind, p, 900, Vector2(-1, 0))
		if m == null:
			continue
		m.xp = 0
		if tough:
			m.max_life = 1e7
			m.life = 1e7
		out.append(m)
	return out


## Presses the hold once (as a finger or a key does: auto_whirl one frame); what HIS OWN hold began, or "".
func _press_own() -> String:
	h._whirl_cd = 0.0
	if h.kit != null:
		h.kit.charges[1] = h.kit.max_charges[1]
		h.kit.cd[1] = 0.0
	h.auto_whirl = true
	await _frames(2)
	h.auto_whirl = false
	if h.kit == null:
		return h._act if h._act in ["whirl", "whirl1"] else ""
	var began: bool = not h.kit.windup.is_empty() or not h.kit.channel.is_empty() or int(h.kit.attack.get("skill", -1)) == 1
	await _secs(0.5)
	return "kit hold" if began else ""


func _ring(id: String, w: String, k: int) -> Dictionary:
	var it := HR.make_piece(id, 40)
	M.loot.gear["ring1"] = it
	M.loot.words[w] = int(M.loot.words.get(w, 0)) + k
	M.loot.derive()
	h.rings.load_word(it, w, k)
	return it


func _stack() -> void:
	var it := _ring("anvilsignet", "fire", 0)
	M.loot.words["fire"] = 7
	M.loot.words["frost"] = 2
	var inv = M._inv
	inv.toggle()
	inv._press("tab", "attacks")
	await _frames(3)
	_line(not inv._ring.is_empty(), "the ATTACKS page with a hold ring worn: THE RING line under his three moves")
	inv._press("word", "fire")
	inv._press("ring", null)
	_line(int(it["hold"]["n"]) == 1 and it["hold"]["w"] == "fire" and int(M.loot.words["fire"]) == 6 and inv._word == "fire",
		"a FLAME pressed onto the ring's socket: one in the ring (%d), one fewer in his words (%d), FLAME still in hand" % [int(it["hold"]["n"]), int(M.loot.words["fire"])])
	inv._press("ring", null)
	_line(int(it["hold"]["n"]) == 2, "pressed again: two (%d)" % int(it["hold"]["n"]))
	inv._drop("fire", {"kind": "ring"})
	_line(int(it["hold"]["n"]) == 3, "one dragged onto it: three (%d)" % int(it["hold"]["n"]))
	inv._press("ring_all", null)
	_line(int(it["hold"]["n"]) == 7 and int(M.loot.words["fire"]) == 0 and inv._word == "", "ALL: every FLAME he holds in the ring (%d), none left in his words, nothing in hand" % int(it["hold"]["n"]))
	inv._press("ring_empty", null)
	_line(int(it["hold"]["n"]) == 0 and int(M.loot.words["fire"]) == 7 and it["hold"]["w"] == "", "EMPTY: all seven back to his words (%d)" % int(M.loot.words["fire"]))
	h.rings.load_word(it, "fire", 4)
	inv._press("word", "frost")
	inv._press("ring", null)
	_line(it["hold"]["w"] == "frost" and int(it["hold"]["n"]) == 1 and int(M.loot.words["fire"]) == 7, "FROST onto a ring of FLAME: the four FLAME back to his words, FROST in (%s x%d): '%s'" % [it["hold"]["w"], int(it["hold"]["n"]), inv._note])
	var door: String = str(preload("res://scripts/door_words.gd").IDS[0])
	if door != "":
		M.loot.words[door] = 1
		_line(h.rings.load_problem(it, door) != "" and int(it["hold"]["n"]) == 1, "a door word (%s) refused: '%s'" % [door, h.rings.load_problem(it, door)])
		M.loot.words[door] = 0
	h.rings.empty(it)
	M.loot.words["fire"] = 80
	h.rings.load_word(it, "fire", 999)
	_line(int(it["hold"]["n"]) == int(HR.TUNE["most"]) and h.rings.load_problem(it, "fire") == "The ring is full", "no more than %d to a ring (%d); one more: '%s'" % [int(HR.TUNE["most"]), int(it["hold"]["n"]), h.rings.load_problem(it, "fire")])
	# (a ring sold gives its words back)
	var words_was: int = int(M.loot.words["fire"])
	M.loot.gear["ring1"] = null
	M.loot.bag.append(it)
	M.loot.sell(M.loot.bag.size() - 1)
	_line(int(M.loot.words["fire"]) == words_was + int(HR.TUNE["most"]) and int(it["hold"]["n"]) == 0, "the ring sold: its fifty words back to his (%d)" % int(M.loot.words["fire"]))
	inv.toggle()
	M.loot.words["fire"] = 0
	M.loot.derive()
	await _frames(2)


## One ring on one hero: the hold is the ring's move, one word burned, the word's effect on what it struck.
func _ring_case(cls: String, id: String, w: String) -> void:
	_clear()
	var mv: Dictionary = HR.MOVES[HR.RINGS[id]["move"]]
	var it := _ring(id, w, 3)
	var face := Vector2(1, 0.2).normalized()
	var spot: Vector2 = M._free_near(h.world + face * (2.0 if id == "anvilsignet" else 4.5))
	var pack := _pack(spot, 3)
	await _frames(2)
	h.rings.aim_at = spot
	h.rings.wait = 0.0
	var told0: int = h.rings.told.size()
	var life0 := 0.0
	for m in pack:
		life0 += m.life
	h.auto_whirl = true
	await _frames(2)
	h.auto_whirl = false
	var began: Array = h.rings.told.slice(told0).filter(func(e): return e["what"] == "begin")
	var own_began: bool = (h.kit == null and h._act in ["whirl", "whirl1"]) or (h.kit != null and (not h.kit.windup.is_empty() or not h.kit.channel.is_empty()))
	_line(not began.is_empty() and began[0]["move"] == mv["id"] and not own_began,
		"%s wearing %s, %d %s in it: a press of the hold is %s, not his own hold (%s)" % [cls, HR.RINGS[id]["name"], 3, w.to_upper(), mv["verb"], "his own began" if own_began else "his own did not begin"])
	await _secs(2.6)
	var burned: Array = h.rings.told.slice(told0).filter(func(e): return e["what"] == "burn")
	var lost := 0.0
	var marked := 0
	for m in pack:
		if is_instance_valid(m):
			lost += 1e7 - m.life
			if (w == "fire" and m.burn_t > 0.0) or (w == "frost" and (m.chill_t > 0.0 or m.frozen_t > 0.0)):
				marked += 1
	_line(burned.size() == 1 and int(it["hold"]["n"]) == 2, "%s: one word burned for the one use (%d burned, %d left)" % [mv["verb"], burned.size(), int(it["hold"]["n"])])
	_line(lost > 0.0 and marked > 0, "%s with %s: %d damage to the pack, %d of 3 %s" % [mv["verb"], w.to_upper(), roundi(lost), marked, "burning" if w == "fire" else "chilled"])
	h.rings.aim_at = null
	h.rings.empty(it)
	M.loot.gear["ring1"] = null
	M.loot.derive()


## THE WORD THREE TIMES AS STRONG: Flame's burning on RUNIC SLAM as the ring makes it, against Flame in a slot of a move.
func _three_times() -> void:
	var D: Dictionary = h.loadout._d
	var plain: Dictionary = Words.resolve("runicslam", ["fire"], ["fire"], D, "str", "cooldown")
	var ringed: Dictionary = h.rings.with_word("runicslam", "fire", func(): return h.loadout.r(1).duplicate(true))
	_line(float(ringed["ignite"]) > float(plain["ignite"]) * 1.5 and ringed["zone"] != null and ringed["element"] == "fire",
		"FLAME on RUNIC SLAM: burning %.2f (in a slot it would be %.2f), the hit fire, burning ground left behind (%s); the move %.0f%% of a hit" % [float(ringed["ignite"]), float(plain["ignite"]), str(ringed["zone"]), float(ringed["dmg_mult"]) * 100.0])
	var own_r: Dictionary = h.loadout.r(1)
	_line(float(ringed["dmg_mult"]) > float(own_r["dmg_mult"]) * 10.0, "crazy strong: a RUNIC SLAM of FLAME %.0f%% of his hit, a hit of his own hold (%s) %.0f%%" % [float(ringed["dmg_mult"]) * 100.0, own_r["id"], float(own_r["dmg_mult"]) * 100.0])
	var hold_r: Dictionary = h.loadout.r(1)
	_line(hold_r["id"] != "runicslam", "outside the moment of its blow, move 1 is his own (%s)" % hold_r["id"])


func _drains() -> void:
	await _setup("warrior")
	var it := _ring("anvilsignet", "fire", 2)
	var spot: Vector2 = M._free_near(h.world + Vector2(1.5, 0))
	_pack(spot, 2)
	h.rings.aim_at = spot
	for k in 2:
		h.rings.wait = 0.0
		h._act = ""
		h.auto_whirl = true
		await _frames(2)
		h.auto_whirl = false
		await _secs(1.4)
	_line(int(it["hold"]["n"]) == 0 and not h.rings.armed() and h.rings.uses >= 2, "two uses drain a ring of two: empty (%d), the hold no longer the ring's" % int(it["hold"]["n"]))
	h._act = ""
	var own: String = await _press_own()
	_line(own != "", "the ring empty: the hold is his own again (%s)" % own)
	await _secs(1.0)
	h._act = ""
	h.rings.aim_at = null


func _ring_off() -> void:
	await _setup("warrior")
	var it := _ring("anvilsignet", "fire", 3)
	M.loot.gear["ring1"] = null
	M.loot.bag.append(it)
	M.loot.derive()
	h.rings.wait = 0.0
	var own: String = await _press_own()
	_line(own != "" and int(it["hold"]["n"]) == 3, "the ring taken off with 3 FLAME in it: his own hold (%s), the words kept in it (%d)" % [own, int(it["hold"]["n"])])
	await _secs(1.0)
	M.loot.bag.erase(it)


func _switch_off_now() -> void:
	await _setup("warrior")
	var it := _ring("anvilsignet", "fire", 3)
	HR.ON = false
	h.rings.wait = 0.0
	var own: String = await _press_own()
	_line(own != "" and int(it["hold"]["n"]) == 3, "the switch turned off, the ring worn with 3 FLAME: his own hold (%s), nothing burned (%d)" % [own, int(it["hold"]["n"])])
	_line(M._hud._phrase(1, 0).filter(func(p): return str(p.get("text", "")) == "RUNIC SLAM").is_empty(), "switch off: the hold's plate his own")
	M._inv.toggle()
	M._inv._press("tab", "attacks")
	await _frames(3)
	_line(M._inv._ring.is_empty(), "switch off: no RING line on the ATTACKS page")
	M._inv.toggle()
	var drops := 0
	for i in 300:
		if HR.drop(M.loot, h.world) != null:
			drops += 1
	_line(drops == 0, "switch off: no ring from 300 kills of the Warped Wordsmith")
	HR.ON = true
	await _secs(1.0)
	h._act = ""
	h.rings.empty(it)
	M.loot.gear["ring1"] = null
	M.loot.derive()


func _drop_odds() -> void:
	var got := {}
	var own := 0
	var k := 3000
	M.loot.cls = "ranger"
	var before: int = M.loot._drops.size()
	for i in k:
		var it = HR.drop(M.loot, h.world)
		if it != null:
			got[it["unique"]] = int(got.get(it["unique"], 0)) + 1
			if it["unique"] == "arrowsignet":
				own += 1
	var total := 0
	for id in got:
		total += int(got[id])
	var laid: int = M.loot._drops.size() - before
	_line(total > k * 0.17 and total < k * 0.23 and laid == total, "3000 Warped Wordsmith kills: %d rings (one in %.1f), each laid on the floor (%d)" % [total, float(k) / maxf(1, total), laid])
	_line(own > total * 0.6 and got.size() == 3, "a Ranger: his Arrow Signet %d of %d (half his own, and a third of the rest), all three seen %s" % [own, total, str(got)])
	# (what was laid taken up again)
	for d in M.loot._drops.slice(before):
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	M.loot._drops = M.loot._drops.slice(0, before)
	M.loot.cls = h.cls


# --- THE PICTURES ---

func _icons(pics: String) -> void:
	var sheet := Image.create(3 * 32 * 8 + 4 * 16, 32 * 8 + 32, false, Image.FORMAT_RGBA8)
	sheet.fill(Color("#0e0c24"))
	for k in HR.ORDER.size():
		var ic := HR.icon(HR.ORDER[k])
		ic.resize(256, 256, Image.INTERPOLATE_NEAREST)
		sheet.blend_rect(ic, Rect2i(0, 0, 256, 256), Vector2i(16 + k * (256 + 16), 16))
	sheet.save_png(pics + "/ring_icons.png")
	# (and at the game's own size, in the bag, beside other rings)
	_line(FileAccess.file_exists(pics + "/ring_icons.png"), "the rings' pictures: %s" % (pics + "/ring_icons.png"))


func _cards(pics: String) -> void:
	await _setup("warrior")
	var inv = M._inv
	var fills := {"anvilsignet": ["wildfire", 12], "arrowsignet": ["lightning", 20], "stormsignet": ["", 0]}
	var bagged: Array = []
	for id in HR.ORDER:
		var it := HR.make_piece(id, 40)
		if str(fills[id][0]) != "":
			M.loot.words[fills[id][0]] = int(fills[id][1])
			h.rings.load_word(it, str(fills[id][0]), int(fills[id][1]))
		M.loot.bag.append(it)
		bagged.append(it)
	# (no spare word about, so that the page is not held on ATTACKS for a first word: loot.gd first_word_waits)
	for k in M.loot.words.keys():
		M.loot.words[k] = 0
	inv.toggle()
	inv._press("tab", "gear")
	await _frames(3)
	for k in bagged.size():
		inv._hover = {"item": bagged[k], "at": Vector2(300, 120)}
		inv.queue_redraw()
		await _frames(3)
		await M._snap("%s/ring_card_%d_%s.png" % [pics, k + 1, bagged[k]["unique"]])
	inv._hover = {}
	inv.toggle()
	for it in bagged:
		M.loot.bag.erase(it)
	_line(true, "the rings' cards: %s/ring_card_*.png" % pics)


func _stack_ui(pics: String) -> void:
	await _setup("warrior")
	var it := _ring("anvilsignet", "wildfire", 12)
	M.loot.words["fire"] = 5
	M.loot.words["frost"] = 3
	M.loot.words["lightning"] = 2
	M.loot.words["wildfire"] = 4
	var inv = M._inv
	inv.toggle()
	inv._press("tab", "attacks")
	inv._press("ring_read", null)
	await _frames(4)
	await M._snap(pics + "/stack_ui_1_loaded.png")
	inv._press("word", "wildfire")
	inv._mouse = inv._ring["slot"].get_center()
	inv.queue_redraw()
	await _frames(4)
	await M._snap(pics + "/stack_ui_2_word_in_hand.png")
	inv._press("ring", null)
	inv._word = ""
	inv._mouse = Vector2(-1000, -1000)
	inv.queue_redraw()
	await _frames(4)
	await M._snap(pics + "/stack_ui_3_one_more.png")
	inv._press("ring_empty", null)
	await _frames(4)
	await M._snap(pics + "/stack_ui_4_empty.png")
	inv.toggle()
	h.rings.empty(it)
	M.loot.gear["ring1"] = null
	for w in ["fire", "frost", "lightning", "wildfire"]:
		M.loot.words[w] = 0
	M.loot.derive()
	_line(true, "the stacking line: %s/stack_ui_*.png" % pics)


## A FILM: hero `cls` wearing ring `id` loaded with `w`, a pack before him; the hold pressed three times; 30 pictures a second.
func _film(pics: String, cls: String, id: String, w: String, name: String) -> void:
	await _setup(cls)
	var it := _ring(id, w, 8)
	var face := Vector2(1, 0.25).normalized()
	var spot: Vector2 = M._free_near(h.world + face * (2.2 if id == "anvilsignet" else 5.0))
	var pack := _pack(spot, 5, false)
	for m in pack:
		m.max_life *= 40.0
		m.life = m.max_life
		M._monsters.wake(m)
	h._turn(face)
	# (as a player that far on: no lesson over the top, no NEW TALENT: check_city_stair.gd _seasoned)
	_seasoned()
	# (no spare words lying about, so that the inventory's button is not lit for them)
	for k in M.loot.words.keys():
		M.loot.words[k] = 0
	await _frames(2)
	var frames := pics + "/frames_" + name
	DirAccess.make_dir_recursive_absolute(frames)
	for f in DirAccess.get_files_at(frames):
		DirAccess.remove_absolute(frames + "/" + f)
	h.rings.aim_at = null
	var k := 0
	var presses := [10, 50, 90] if id != "stormsignet" else [10, 75]
	var total := 125 if id != "stormsignet" else 140
	for i in total:
		if i in presses:
			h.rings.wait = 0.0
			var near = M._monsters.nearest(h.world, 12.0)
			h.rings.aim_at = near.world if near != null else spot
			h.auto_whirl = true
		elif h.auto_whirl:
			h.auto_whirl = false
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_png("%s/f_%03d.png" % [frames, k])
		k += 1
		await M.get_tree().process_frame
	h.rings.aim_at = null
	var out := "%s/%s.mp4" % [pics, name]
	var code := OS.execute("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", frames + "/f_%03d.png", "-vf", "scale=1920:1080:flags=neighbor", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", out])
	_line(code == 0 and FileAccess.file_exists(out), "the film of %s (%s, %s in the ring): %s" % [HR.MOVES[HR.RINGS[id]["move"]]["verb"], cls, w.to_upper(), out])
	# (one still from the middle of each use, for the notes)
	h.rings.empty(it)
	M.loot.gear["ring1"] = null
	M.loot.derive()


## As a player that far on: his walking lesson long done, his talent points spent (check_city_stair.gd _seasoned).
func _seasoned() -> void:
	h.walked = 50.0
	M.loot.meld_taught = true
	M.loot.points = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()
