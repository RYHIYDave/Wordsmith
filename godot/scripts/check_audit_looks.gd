## THE LAUNCH AUDIT'S LOOKS (19 Dec 2026), ITS CHECK: each mend behind its own switch, OFF as the game starts; the game as it is
## pictured beside the mend, the same moment in both.
##   --only=auditlooks --shots=<ABS dir> --phone=1266x585 --touch=1, with WS_AUDIT=<which> (shadow, names, screens):
##     shadow  (shadows.gd SHADOW_FIT)    the Moth, the Carrion Queen and a Skeleton
##     names   (monster.gd NAMES_ROOM)    four elites shoulder to shoulder
##     screens (inventory.gd ALTAR_BUTTON_READS, title.gd FLOOR_BUTTONS_BIG) the altar with no word laid; level select's floors
## A line a thing, OK or WRONG, then AUDITLOOKS: n lines, n WRONG. The pictures' halves are written as <name>_off.png and
## <name>_on.png (the screen's own pixels, cut round the moment), and put side by side by tools/audit_looks_pair.py.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Monster := preload("res://scripts/monster.gd")
const Shadows := preload("res://scripts/shadows.gd")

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
	match which:
		"shadow":
			await _shadow()
		"names":
			await _names()
		"screens":
			await _altar()
			await _floors()
	print("AUDITLOOKS: %d lines, %d WRONG" % [n, bad])


# --- 2: TINY SHADOWS UNDER THE BIGGEST MONSTERS ---

func _shadow() -> void:
	_line(Shadows.SHADOW_FIT == false, "the switch SHADOW_FIT is there, OFF as the game starts")
	for kind in ["moth", "queen", "skeleton"]:
		var b = null
		if kind == "skeleton":
			M.set_class("warrior", true)
			await M.go_to("floor1", "down")
			await M._wait(1.5)
			b = M._nearest_kind(h.world, "skeleton", 0.0)
		else:
			var P = Profile.new()
			P.M = M
			P.h = h
			P.dir = dir
			P.kind = kind
			await P._trial("warrior", int(P.FLOOR_OF[kind]))
			b = P._boss_of()
		if M.sight != null:
			M.sight.see_all()
		if b == null:
			_line(false, "no %s found" % kind)
			continue
		for m in M._monsters.list:
			if is_instance_valid(m) and m != b:
				m.queue_free()
		h.unhurt = true
		h.world = M._free_near(b.world + Vector2(3.5, 3.5))
		await M._wait(1.2)
		var shadows = _shadows_node()
		var base: float = b.r * 0.75
		var fw: float = Shadows.feet_w(b)
		var seen_base: float = base * Shadows.SEEN_W
		print("AUDITLOOKS shadow %s (figure %s): body r %.2f, shadow %.2f tiles = %.0f px seen; figure %.0f px at its feet: share %.2f" % [kind, b.art.name, b.r, base, seen_base, fw, seen_base / maxf(1.0, fw)])
		var vp := Vector2i(_vp(b))
		var r := Rect2i(vp - Vector2i(300, 470), Vector2i(600, 560)) if kind == "moth" else (Rect2i(vp - Vector2i(260, 330), Vector2i(520, 400)) if kind != "skeleton" else Rect2i(vp - Vector2i(110, 120), Vector2i(220, 160)))
		Shadows.SHADOW_FIT = false
		await M.get_tree().process_frame
		await _cut(r, "%s/shadow_%s_off.png" % [dir, kind])
		Shadows.SHADOW_FIT = true
		await M.get_tree().process_frame
		await _cut(r, "%s/shadow_%s_on.png" % [dir, kind])
		var on_r: float = shadows.shadow_r(b) if shadows != null else -1.0
		Shadows.SHADOW_FIT = false
		var share_on: float = on_r * Shadows.SEEN_W / maxf(1.0, fw)
		if kind == "skeleton":
			_line(absf(on_r - base) * Shadows.SEEN_W / 2.0 <= 4.0, "the Skeleton's shadow kept (%.0f px seen, was %.0f): no more than a dot or two" % [on_r * Shadows.SEEN_W, seen_base])
		else:
			_line(share_on >= Shadows.FIT_SHARE - 0.01, "the %s's shadow %.0f px seen on, was %.0f: %.2f of her width at her feet, was %.2f" % [kind, on_r * Shadows.SEEN_W, seen_base, share_on, seen_base / maxf(1.0, fw)])


func _shadows_node():
	for c in M.find_children("*", "Node2D", true, false):
		if c.get_script() == Shadows:
			return c
	return null


# --- 3: ELITES' NAMES PILE UP ---

func _names() -> void:
	_line(Monster.NAMES_ROOM == false, "the switch NAMES_ROOM is there, OFF as the game starts")
	var f := int(OS.get_environment("WS_AUDIT_FLOOR")) if OS.has_environment("WS_AUDIT_FLOOR") else 18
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
	var at: Vector2 = M._free_near(h.world + Vector2(4.0, 4.0))
	var names: Array = []
	var k := 0
	for m in four:
		names.append(m.title)
		# (shoulder to shoulder across the screen: along (1, -1), a body's width apart)
		m.world = at + Vector2(1, -1) * (k - 1.5) * 0.55
		m.state = "sleep"
		m._place()
		k += 1
	h.world = at + Vector2(-5.0, -5.0) if M._monsters.map.walkable(int(at.x - 5.0), int(at.y - 5.0)) else at + Vector2(3.0, 3.0)
	await M._wait(0.3)
	for m in four:
		m.world = at + Vector2(1, -1) * (four.find(m) - 1.5) * 0.55
		m._place()
	print("AUDITLOOKS names: %s" % [names])
	var c := Vector2i(_vp(four[1]).lerp(_vp(four[2]), 0.5))
	var r := Rect2i(c - Vector2i(210, 270), Vector2i(420, 320))
	Monster.NAMES_ROOM = false
	await M.get_tree().process_frame
	await _cut(r, "%s/names_off.png" % dir)
	var off_boxes: Array = four.map(func(m): return m.name_view_box())
	Monster.NAMES_ROOM = true
	await M.get_tree().process_frame
	await _cut(r, "%s/names_on.png" % dir)
	var on_boxes: Array = four.map(func(m): return m.name_view_box())
	Monster.NAMES_ROOM = false
	_line(_overlaps(off_boxes) > 0, "OFF: %d of their names' boxes run into one another" % _overlaps(off_boxes))
	_line(_overlaps(on_boxes) == 0, "ON: %d of their names' boxes run into one another" % _overlaps(on_boxes))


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
	_line(Inv.ALTAR_BUTTON_READS == false, "the switch ALTAR_BUTTON_READS is there, OFF as the game starts")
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
	Inv.ALTAR_BUTTON_READS = false
	_line(true, "the altar with no word laid, pictured OFF and ON")
	inv.toggle()
	await M._wait(0.3)


func _floors() -> void:
	var Title := preload("res://scripts/title.gd")
	_line(Title.FLOOR_BUTTONS_BIG == false, "the switch FLOOR_BUTTONS_BIG is there, OFF as the game starts")
	var t = M.title_up(M.place)
	t.page = "floors"
	await M._wait(0.8)
	var vs: Vector2i = M.get_viewport().get_texture().get_size()
	var r := Rect2i(Vector2i.ZERO, vs)
	Title.FLOOR_BUTTONS_BIG = false
	t.queue_redraw()
	await M._wait(0.2)
	await _cut(r, "%s/floors_off.png" % dir)
	var off: Array = t._floors_layout()["floors"]
	Title.FLOOR_BUTTONS_BIG = true
	t.queue_redraw()
	await M._wait(0.2)
	await _cut(r, "%s/floors_on.png" % dir)
	var on: Array = t._floors_layout()["floors"]
	Title.FLOOR_BUTTONS_BIG = false
	print("AUDITLOOKS floors: screen %.0f x %.0f game px; OFF a button %s, ON %s" % [t._W(), t._H(), (off[0][1] as Rect2).size, (on[0][1] as Rect2).size])
	var clash := 0
	for i in on.size():
		for j in range(i + 1, on.size()):
			if (on[i][1] as Rect2).intersects(on[j][1]):
				clash += 1
	_line(on.size() == off.size() and clash == 0 and (on[0][1] as Rect2).size.y > (off[0][1] as Rect2).size.y, "ON: %d floors, none overlapping (%d), each taller than before" % [on.size(), clash])
