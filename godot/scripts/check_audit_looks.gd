## THE LAUNCH AUDIT'S LOOKS (19 Dec 2026), ITS CHECK: each mend behind its own switch, OFF as the game starts; the game as it is
## pictured beside the mend, the same moment in both.
##   --only=auditlooks --shots=<ABS dir> --phone=1266x585 --touch=1, with WS_AUDIT=<which> (names, screens, endless, gate):
##     names   (monster.gd NAMES_ROOM)    four elites shoulder to shoulder
##     screens (inventory.gd ALTAR_BUTTON_READS) the altar with no word laid
##     endless (hud.gd ENDLESS_CARD_SLIP)  the first endless level's card
##     gate    (inventory.gd GATE_HELP_PLAIN, hud.gd QUEST_LOG_PLAIN) the Rim's gate explained; two quests under way
## A line a thing, OK or WRONG, then AUDITLOOKS: n lines, n WRONG. The pictures' halves are written as <name>_off.png and
## <name>_on.png (the screen's own pixels, cut round the moment), and put side by side by tools/audit_looks_pair.py.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Monster := preload("res://scripts/monster.gd")
const RoyalCards := preload("res://scripts/act3/royal_cards.gd")

var M
var h
var dir := ""
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("AUDITLOOKS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## The screen's picture (its own pixels), cut to `r` (viewport pixels), saved.
func _cut(r: Rect2i, path: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var vr := Rect2i(Vector2i.ZERO, img.get_size())
	img.get_region(r.intersection(vr)).save_png(path)


## Viewport pixels of a node's place.
func _vp(n2: Node2D) -> Vector2:
	return n2.get_global_transform_with_canvas().origin


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var which := OS.get_environment("WS_AUDIT")
	# (none given: every one, in turn)
	if which == "":
		for w in ["names", "screens", "endless", "gate", "blank"]:
			await _one(w)
		print("AUDITLOOKS: %d lines, %d WRONG" % [n, bad])
		return
	await _one(which)
	print("AUDITLOOKS: %d lines, %d WRONG" % [n, bad])


func _one(which: String) -> void:
	match which:
		"names":
			await _names()
		"endless":
			await _endless()
		"blank":
			await _blank()
		"gate":
			await _gate()
			await _quests()
		"screens":
			await _altar()


# --- 3: ELITES' NAMES PILE UP ---

func _names() -> void:
	_line(Monster.NAMES_ROOM == true, "the switch NAMES_ROOM is there, ON as the game starts")
	var f := int(OS.get_environment("WS_AUDIT_FLOOR")) if OS.has_environment("WS_AUDIT_FLOOR") else 18
	seed(int(OS.get_environment("WS_AUDIT_SEED")) if OS.has_environment("WS_AUDIT_SEED") else 7)
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = "gqueen"
	await P._trial("warrior", f)
	if M.sight != null:
		M.sight.see_all()
	var four: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.elite and not m.boss and four.size() < 4:
			four.append(m)
	if four.size() < 4:
		_line(false, "only %d elites on floor %d" % [four.size(), f])
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and not four.has(m):
			m.queue_free()
	h.unhurt = true
	# (no HOW TO PLAY over the pictures, as the films have it)
	M.loot.taught = true
	h.walked = 1e6
	var at: Vector2 = M._free_near(h.world + Vector2(4.0, 4.0))
	print("AUDITLOOKS names: %s" % [four.map(func(m): return m.title)])
	# (shoulder to shoulder across the screen, a body's width apart; then two by two, the back two half a tile behind: their bars
	# at the height of the front two's names)
	await _names_scene(four, at, "names", func(i: int) -> Vector2: return Vector2(1, -1) * (i - 1.5) * 0.55)
	await _names_scene(four, at, "names_bars", func(i: int) -> Vector2: return Vector2(1, -1) * ((i % 2) - 0.5) * 0.9 + (Vector2(-0.5, -0.5) if i >= 2 else Vector2.ZERO) + Vector2(1, -1) * (0.3 if i >= 2 else 0.0))


func _names_scene(four: Array, at: Vector2, tag: String, place: Callable) -> void:
	for i in four.size():
		four[i].world = at + place.call(i)
		four[i].state = "sleep"
		four[i]._place()
	# (he stands in front of them, lower on the screen: their names rise into the room over them; his figure is drawn over the names
	# where it stands among them, the game's way, which these switches leave as it is)
	h.world = M._free_near(at + Vector2(3.0, 3.0))
	await M._wait(0.3)
	# (a room's name come up across the screen as he walks into it: gone before the pictures)
	var held := 0.0
	while held < 10.0 and not M._hud.floor_card.is_empty():
		for i in four.size():
			four[i].world = at + place.call(i)
			four[i].state = "sleep"
		await M.get_tree().process_frame
		held += M.get_process_delta_time()
	for i in four.size():
		four[i].world = at + place.call(i)
		four[i]._place()
	var c := Vector2i(_vp(four[1]).lerp(_vp(four[2]), 0.5))
	var r := Rect2i(c - Vector2i(210, 290), Vector2i(420, 340))
	Monster.NAMES_ROOM = false
	await M.get_tree().process_frame
	await _cut(r, "%s/%s_off.png" % [dir, tag])
	var off_hits := _letters_hit(four)
	Monster.NAMES_ROOM = true
	await M.get_tree().process_frame
	await _cut(r, "%s/%s_on.png" % [dir, tag])
	var on_hits := _letters_hit(four)
	Monster.NAMES_ROOM = true
	_line(off_hits > 0, "%s OFF: %d times a name, bar, rune or crest lies over a name's letters" % [tag, off_hits])
	_line(on_hits == 0, "%s ON: %d times a name, bar, rune or crest lies over a name's letters" % [tag, on_hits])


## How many times anything over a head (another's name, any bar, rune or crest) lies over a name's letters, as drawn now.
func _letters_hit(four: Array) -> int:
	var out := 0
	var things: Array = []
	for o in four:
		var k: float = o._to_view().get_scale().y
		var lift: float = o._room_lift()
		things.append([o, "bar", o._bar_view_box()])
		for r in [o._rune_box(lift), o._crest_box(lift)]:
			if (r as Rect2).has_area():
				things.append([o, "pic", o._to_view() * r])
		things.append([o, "name", o.name_view_box()])
	for o in four:
		var nb: Rect2 = o.name_view_box()
		if not nb.has_area():
			continue
		for t in things:
			if t[0] == o and t[1] != "pic":
				continue
			if t[0] == o and t[1] == "pic":
				continue
			if (t[2] as Rect2).has_area() and nb.intersects(t[2]):
				out += 1
	return out


func _overlaps(boxes: Array) -> int:
	var out := 0
	for i in boxes.size():
		for j in range(i + 1, boxes.size()):
			if (boxes[i] as Rect2).has_area() and (boxes[i] as Rect2).intersects(boxes[j]):
				out += 1
	return out


# --- 4: SMALL THINGS ON THE PHONE'S SCREENS ---

class Holds:
	var st: Array = [{"words": [], "open": false}]
	var Q := {}
	var T := {"dust": [0, 1, 2, 3]}
	func dust_for(words: Array) -> int:
		return preload("res://scripts/foe_words.gd").words_weight(words)
	func problem(_a: int, _w: String) -> String:
		return ""
	func lay(a: int, w: String) -> String:
		st[a]["words"].append(w)
		return ""
	func take_back(a: int, i: int) -> void:
		st[a]["words"].remove_at(i)
	func open_door(_a: int) -> bool:
		return false


func _altar() -> void:
	var Inv := preload("res://scripts/inventory.gd")
	_line(Inv.ALTAR_BUTTON_READS == true, "the switch ALTAR_BUTTON_READS is there, ON as the game starts")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	var inv = M._inv
	var R := Holds.new()
	inv.open_altar(0, R)
	await M._wait(0.6)
	var vs: Vector2i = M.get_viewport().get_texture().get_size()
	var r := Rect2i(Vector2i.ZERO, Vector2i(vs.x / 2, vs.y))
	Inv.ALTAR_BUTTON_READS = false
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/altar_off.png" % dir)
	Inv.ALTAR_BUTTON_READS = true
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/altar_on.png" % dir)
	Inv.ALTAR_BUTTON_READS = true
	_line(true, "the altar with no word laid, pictured OFF and ON")
	inv.toggle()
	await M._wait(0.3)


# --- 4a: THE FIRST ENDLESS LEVEL'S TEXT UNDER ITS BANNER ---

func _endless() -> void:
	var Hud := preload("res://scripts/hud.gd")
	_line(Hud.ENDLESS_CARD_SLIP == true, "the switch ENDLESS_CARD_SLIP is there, ON as the game starts")
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = "wsboss"
	await P._trial("warrior", 20)
	# (the card up, a second in, where the boss's ring runs through its lines)
	var hud = M._hud
	var held := 0.0
	while held < 3.0 and (hud.floor_card.is_empty() or float(hud.floor_card["t"]) < 0.9):
		await M.get_tree().process_frame
		held += M.get_process_delta_time()
	_line(not hud.floor_card.is_empty() and hud.floor_card.has("warn"), "the first endless level's card is up: %s, %s" % [hud.floor_card.get("name", ""), hud.floor_card.get("level", "")])
	var was: bool = M.get_tree().paused
	M.get_tree().paused = true
	var r := Rect2i(Vector2i(320, 70), Vector2i(626, 200))
	Hud.ENDLESS_CARD_SLIP = false
	hud.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/endless_off.png" % dir)
	Hud.ENDLESS_CARD_SLIP = true
	hud.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/endless_on.png" % dir)
	Hud.ENDLESS_CARD_SLIP = true
	M.get_tree().paused = was


# --- 4c: THE RIM'S GATE EXPLAINED, AND THE QUEST LOG, IN THE SMALLEST LETTERS ---

func _gate() -> void:
	var Inv := preload("res://scripts/inventory.gd")
	_line(Inv.GATE_HELP_PLAIN == true, "the switch GATE_HELP_PLAIN is there, ON as the game starts (his yes of 19 Dec 2026)")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	var inv = M._inv
	inv.open_service("gate")
	inv.gate_help = true
	await M._wait(0.5)
	var vs: Vector2i = M.get_viewport().get_texture().get_size()
	var r := Rect2i(Vector2i.ZERO, Vector2i(vs.x / 2, vs.y))
	Inv.GATE_HELP_PLAIN = false
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/gate_off.png" % dir)
	Inv.GATE_HELP_PLAIN = true
	var pages := 0
	for i in 4:
		inv.gate_page = i
		inv.queue_redraw()
		await M.get_tree().process_frame
		if inv.gate_page != i:
			break
		await _cut(r, "%s/gate_on_%d.png" % [dir, i])
		pages += 1
	inv.gate_page = 0
	_line(pages >= 1, "ON: his sayings on %d page(s) in the plain letter" % pages)
	inv.toggle()
	await M._wait(0.3)
	# (as the player meets it: the gate's page open, its ? pressed by a finger's tap, each page of his words pictured whole as the
	# screen is, NEXT tapped between them: gate_help.png, gate_help_2.png, ...)
	M.gate_taught = true
	inv.open_service("gate")
	await M._wait(0.5)
	var q = null
	for x in inv._hits:
		if x[1] == "gate_help":
			q = x
	_line(q != null, "the gate's page has its ? to press")
	if q != null:
		await _tap(inv, (q[0] as Rect2).get_center())
		await M._wait(0.3)
		var shown := 0
		for i in 4:
			await M._snap("%s/gate_help%s.png" % [dir, "" if i == 0 else "_%d" % (i + 1)])
			shown += 1
			var nx = null
			for x in inv._hits:
				if x[1] == "gate_help_next":
					nx = x
			print("AUDITLOOKS gate help page %d: the wordsmith's page shown %s, page %d" % [i + 1, inv.gate_help, inv.gate_page + 1])
			if nx == null:
				break
			await _tap(inv, (nx[0] as Rect2).get_center())
			await M._wait(0.3)
		_line(inv.gate_help and shown >= 1, "by taps: his new words on %d page(s), the last with GOT IT" % shown)
	inv.toggle()
	await M._wait(0.3)


## A finger's tap at `p`, the inventory panel's own pixels, pushed into the viewport (as check_beam_learn.gd _tap).
func _tap(inv, p: Vector2) -> void:
	var at: Vector2 = inv.get_global_transform_with_canvas() * inv._to_screen(p)
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = at
	e.pressed = true
	M.get_viewport().push_input(e, true)
	for i in 3:
		await M.get_tree().process_frame
	var u := InputEventScreenTouch.new()
	u.index = 0
	u.position = at
	u.pressed = false
	M.get_viewport().push_input(u, true)
	for i in 4:
		await M.get_tree().process_frame


func _quests() -> void:
	var Hud := preload("res://scripts/hud.gd")
	# (ON since the update of 20 Dec 2026)
	_line(Hud.QUEST_LOG_PLAIN == true, "the switch QUEST_LOG_PLAIN is there, ON as the game starts")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	M.loot.quest_given = true
	M.loot.ring_lit = false
	M.loot.quest = ""
	M.loot.furnace = "asked"
	await M._wait(0.5)
	var q: Array = M.guide.quest_log()
	_line(q.size() >= 2 and M.quest_talk_on(), "two quests under way: %s" % [q.map(func(x): return x[0])])
	var r := Rect2i(Vector2i(0, 0), Vector2i(420, 300))
	var hud = M._hud
	Hud.QUEST_LOG_PLAIN = false
	hud.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/quests_off.png" % dir)
	Hud.QUEST_LOG_PLAIN = true
	hud.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/quests_on.png" % dir)
	# (put back as the game starts: ON)
	Hud.QUEST_LOG_PLAIN = true


# --- THE BUTTONS THAT LOOK BLANK WHILE THEY CANNOT BE PRESSED (inventory.gd ALTAR_BUTTON_READS, every one of them) ---

## Each such button's screen, its foot cut OFF then ON: blank_<name>_off.png, blank_<name>_on.png.
func _blank() -> void:
	var Inv := preload("res://scripts/inventory.gd")
	_line(Inv.ALTAR_BUTTON_READS == true, "the switch ALTAR_BUTTON_READS is there, ON as the game starts")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	var inv = M._inv
	var loot = M.loot
	loot.ring_lit = true
	loot.meld = "open"
	loot.gold = 0
	var vs: Vector2i = M.get_viewport().get_texture().get_size()
	var r := Rect2i(Vector2i(0, vs.y * 6 / 10), Vector2i(vs.x / 2, vs.y - vs.y * 6 / 10))
	# the altar, no word laid
	inv.open_altar(0, Holds.new())
	await _blank_pair(inv, r, "altar")
	inv.toggle()
	await M._wait(0.3)
	# the wordsmith's bench, nothing laid: MELD
	inv.open_wordsmith()
	inv.wsmith = "meld"
	inv.meld_in = [null, null]
	await _blank_pair(inv, r, "meld")
	# the wordsmith's shelf, a word picked he has not the gold for: its buy button
	loot.word_stock = ["smoking", "charging", "hexing"]
	inv.wsmith = "trade"
	inv.ws_pick = "word:0"
	await _blank_pair(inv, r, "buy")
	inv.toggle()
	await M._wait(0.3)
	# the stranger, no gold: THROW
	inv.open_service("stranger")
	inv.gm_pick = 0
	await _blank_pair(inv, r, "throw")
	# the stranger's cards, a pair picked and his bag full: HAND IN
	loot.cards = {"princess": 2}
	while loot.bag.size() < loot.BAG:
		loot.bag.append((loot.bag[0] if not loot.bag.is_empty() else loot.gear.values().filter(func(x): return x != null)[0]).duplicate())
	inv.gm_cards = true
	var hs: Array = loot.hands()
	inv.cd_pick = RoyalCards.key_of(hs[0]) if not hs.is_empty() else ""
	await _blank_pair(inv, r, "handin")
	inv.toggle()
	Inv.ALTAR_BUTTON_READS = true


func _blank_pair(inv, r: Rect2i, name: String) -> void:
	var Inv := preload("res://scripts/inventory.gd")
	await M._wait(0.5)
	Inv.ALTAR_BUTTON_READS = false
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/blank_%s_off.png" % [dir, name])
	await _cut(Rect2i(Vector2i.ZERO, M.get_viewport().get_texture().get_size()), "%s/whole_%s_off.png" % [dir, name])
	Inv.ALTAR_BUTTON_READS = true
	inv.queue_redraw()
	await M.get_tree().process_frame
	await _cut(r, "%s/blank_%s_on.png" % [dir, name])
	_line(true, "%s: pictured OFF and ON" % name)
