## THE CLERIC DRAWN NEW (first.gd): what of hers is more than pictures. What she does, whom, how hard and how far: first/cleric_kit.gd and heroes/cleric.gd.
##   WHICH PICTURE: her three, on the march too, and the way out of them into her run; the ward, a blow caught, the ward let go; Judgement brought down from wherever its iron was: by the clock of the move.
##   THE CRACKS: every blow the ward stops leaves one, in the light of the pane (`cracks`).
##   THE HEAD OF HER FLAIL is that of the one she carries: each a file of its own.
extends "res://scripts/first/first.gd"

## The picture of a blow the next takes over from, or her run (src/art/first/cleric_blows.ts LEFT): the way there takes as long as the rules let her wait for the next.
const NEXT := {"tap1": 35, "tap2": 35, "tap3": 19}
const LOOKS := ["cleric", "cleric-star", "cleric-flanges", "cleric-bones"]

var _was_attack := {}
var _tap := {}
## (the run taken up out of a blow: {n, at (how far she had gone), p (where in its round)})
var _off := {}
## (when the ward was let go, her kit's clock; -1: not now)
var _gone := -1.0
var _held := false
## (from which quarter of its round the iron comes down)
var _quarter := 2
var _fell := 0.0
var _look := ""


func pic(a, side: int, list: int, i: int) -> Dictionary:
	_carried()
	var q := _hers(a, list, i)
	if q.is_empty():
		return super(a, side, list, i)
	_in_hand()
	_clock = h._clock
	var L: Dictionary = lists[q[0]]
	var j := clampi(q[1], 0, int(L["n"]) - 1)
	_t = j / float(L["fps"])
	return _shown(q[0], j, side)


func _carried() -> void:
	if h.kit == null or not h.kit.has_method("weapon_look") or skin != "":
		return
	var to: String = LOOKS[h.kit.weapon_look(h.kit.Bodies)]
	if to == _look:
		return
	_look = to
	var f = _file(to)
	if f == null:
		f = _file("cleric")
	file = f
	lists = f.lists


## (between two steps of the rules' clock she does not stand)
var _went := -9.0
func _moving() -> bool:
	if h.kit._way_of() >= 0:
		_went = h._clock
	return h._clock - _went < 0.08


## [list, picture] of her own moves by their own clock; [] as first.gd finds it.
func _hers(a, list: int, i: int) -> Array:
	var kit = h.kit
	var what := name_of(a, list)
	if kit == null or not kit.has_method("warding"):
		return []
	if what == "fall" or not h.alive:
		if now.get("name", "") != "fall":
			_fell = h._clock
		return ["fall", int((h._clock - _fell) * 30.0)]
	if h.in_town or (h.roll != null and h.roll.get("mv") is Dictionary and not (h.roll.mv as Dictionary).is_empty()):
		_forget()
		return []
	# JUDGEMENT: while it goes round the old lists say which picture (big/cleric.gd); brought down it begins where the iron is
	if h.big != null and (h.big.st != "" or float(h.big.end_t) >= 0.0):
		_forget()
		if what == "big_go":
			if str(now.get("name", "")).begins_with("big_") and not str(now["name"]).begins_with("big_go"):
				var t: Vector3 = room("tip")
				_quarter = posmod(roundi(rad_to_deg(atan2(t.y, t.x)) / 90.0), 4)
			return ["big_go%d" % _quarter, i]
		return []
	# THE WARD
	if kit.warding():
		var t: float = kit.channel["t"]
		_forget()
		_held = true
		if t < 9.0 / 30.0:
			return ["hold", int(t * 30.0 + 0.01)]
		var since: float = kit._clock - float(kit._caught)
		if since < 8.0 / 30.0:
			return ["hold_hit", int(since * 30.0 + 0.01)]
		if _moving():
			var L: Dictionary = lists["hold_walk"]
			return ["hold_walk", posmod(int(h.walked / float(L["stride"]) * int(L["n"])) * (-1 if kit._way_of() == 2 else 1), int(L["n"]))]
		return ["hold_on", int(t * 30.0) % int(lists["hold_on"]["n"])]
	if _held:
		_held = false
		_gone = kit._clock
	var at: Dictionary = kit.attack
	if at.is_empty() or int(at["skill"]) != 0:
		_was_attack = at
	elif not is_same(at, _was_attack):
		_was_attack = at
		_gone = -1.0
		_off = {}
		_tap = _tap_of(at)
	if _gone >= 0.0:
		var j := int((kit._clock - _gone) * 30.0 + 0.01)
		if j < int(lists["hold_end"]["n"]) and not (_moving() and j > 8):
			return ["hold_end", j]
		_gone = -1.0
	# HER THREE
	if not _tap.is_empty():
		var n: String = _tap["n"]
		var L: Dictionary = lists[n]
		var hit := int(L["hit"])
		var t: float = kit._clock - float(_tap["at"]) - float(_tap["wind"])
		var next: int = NEXT[n.get_slice("_", 0)]
		var j := int((1.0 + t / maxf(0.01, float(_tap["wind"]))) * hit + 0.01)
		if t >= 0.0:
			# (as long as she waits for the next, and never faster home than she was painted)
			var rest: float = float(_tap["rest"]) if next > 30 else (next - hit) / 30.0 / float(_tap["pace"])
			j = hit + int(t / rest * (next - hit) + 0.01) if t < rest else next + int((t - rest) * 30.0 + 0.01)
		# (the rules let her go, and she goes: out of the blow into her run)
		var goes: bool = _moving() and at.is_empty() and (j >= next or j >= 15 and not n.contains("walk"))
		if not goes and (j < next or j < int(L["n"])):
			return [n, j]
		_tap = {}
		if _moving():
			var o: String = {"tap1": "off1", "tap2": "off2", "tap3": "off3", "tap1_walk0": "off1w", "tap1_walk0b": "off1wb"}.get(n, "off2w")
			_off = {"n": o, "at": kit._clock, "p": float(file.d["more"]["off"][o][1])}
		elif n.contains("walk"):
			_tap = {"n": n.get_slice("_", 0), "at": kit._clock - 1.0, "wind": 0.0, "pace": 1.0, "rest": 1.0}
			return [_tap["n"], next]
	if not _off.is_empty():
		if not _moving():
			_off = {}
			return []
		if not _off.has("far"):
			var j := int((kit._clock - float(_off["at"])) * 30.0 + 0.01)
			if j < 7:
				return [_off["n"], j]
			_off["far"] = h.walked - (float(_off["p"]) + 7.0 / 16.0) * float(lists["run"]["stride"])
		return ["run", posmod(int((h.walked - float(_off["far"])) / float(lists["run"]["stride"]) * 16.0), 16)]
	return []


func _forget() -> void:
	_tap = {}
	_off = {}
	_gone = -1.0
	_held = false


## A blow begun: on the march her legs run on, from the half of their round they are in.
func _tap_of(at: Dictionary) -> Dictionary:
	var b := int(at.get("blow", 0))
	var n := "tap%d" % (b + 1)
	var was: String = now.get("name", "")
	if b < 2 and h.kit._way_of() in [0, 1, 3]:
		var late := was.ends_with("0b") if was.contains("walk") else (was == "run" and absi(int(now["i"]) - 8) < 4)
		n += "_walk0b" if late else "_walk0"
	return {"n": n, "at": h.kit._clock - float(at["age"]), "wind": float(at["wind"]), "pace": float(at.get("pace", 1.0)),
		"rest": clampf(float(h.kit.swing_t) + float(at["age"]) - float(at["wind"]), 0.2, 1.1)}


## NOBODY IS MOVED BY A HIT: nor by what is no blow near its picture.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	if strikes():
		return {}
	var out: Vector2 = m.world - h.world
	return {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0 if quiet or i == 2 else 1, "shove": 0.0, "throw": 0.0, "high": 0.0, "chips": 0.6}


# --- the cracks in her ward ---

## [[points on the pane: across (to her left), up, dots of it at its plain size], when]
var cracks: Array = []
var _blocked := 0
var _web: Node2D = null


func _crack() -> void:
	var o := Vector2(randf_range(-8.0, 8.0), randf_range(-12.0, 11.0))
	var turn := randf() * TAU
	var lines: Array = []
	for k in 4:
		var p := o
		var way := turn + k * TAU / 4.0 + randf_range(-0.4, 0.4)
		var line := PackedVector2Array([p])
		for j in 3 if k % 2 == 0 else 2:
			p += Vector2.from_angle(way + randf_range(-0.55, 0.55)) * randf_range(3.5, 6.5)
			line.append(p)
		lines.append(line)
	cracks.append([lines, h._clock])


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	var kit = h.kit
	if kit == null or not kit.has_method("warding"):
		return
	if not kit.warding():
		_blocked = kit.blocked
		if not cracks.is_empty() and (now.get("name", "") != "hold_end" or int(now["i"]) > 2):
			cracks.clear()
	while _blocked < kit.blocked:
		_blocked += 1
		_crack()
	if _web == null and not cracks.is_empty():
		_web = Node2D.new()
		_web.name = "ClericCracks"
		_web.z_index = 54
		_web.draw.connect(_draw_cracks)
		h.add_child(_web)
	if _web != null:
		_web.visible = not cracks.is_empty() and h._sprite.visible and now.get("L", {}).get("room", {}).has("pane")
		_web.queue_redraw()


func _draw_cracks() -> void:
	if now.is_empty() or not now["L"]["room"].has("pane"):
		return
	var c: Vector3 = room("pane")
	var size: Vector3 = room("size")
	if size.y < 0.5:
		return
	var side: int = now["side"]
	var feet = room("feet")
	# (from behind, what is behind her is not seen through her)
	var back := turned(Vector3(1, 0, 0), side)
	var away := back.x + back.y < -0.3
	var him := in_picture(room("root") if feet == null else (feet[0] + feet[1]) / 2.0, side).x
	_web.draw_set_transform(h._sprite.position, 0.0, h._sprite.scale)
	var seen := {}
	for q in cracks:
		var age: float = h._clock - float(q[1])
		for line in q[0]:
			var left := 60.0 * clampf(age / 0.1, 0.0, 1.0)
			for k in line.size() - 1:
				var a := _on_pane(line[k], c, size.x, side)
				var b := _on_pane(line[k + 1], c, size.x, side)
				var n := maxi(1, int(maxf(absf(b.x - a.x), absf(b.y - a.y))))
				for s in n + 1:
					left -= 1.0
					if left < 0.0:
						break
					var p := Vector2i(a.lerp(b, s / float(n)).round())
					if not away or absf(p.x - him) > 11.0:
						seen[p] = maxf(float(seen.get(p, 0.0)), 1.0 if age < 0.12 or k == 0 else 0.6)
	for p in seen:
		for o in [Vector2i(1, 0), Vector2i(0, 1)]:
			if not seen.has(p + o):
				_web.draw_rect(Rect2(Vector2(p + o), Vector2.ONE), Color("#2fe0ee", 0.75))
	for p in seen:
		_web.draw_rect(Rect2(Vector2(p), Vector2.ONE), Color("#ffffff") if seen[p] > 0.8 else Color("#c8fffa"))


func _on_pane(p: Vector2, c: Vector3, k: float, side: int) -> Vector2:
	return in_picture(c + Vector3(0.5, p.x * k, p.y * k), side)


func gone() -> void:
	super()
	if _web != null and is_instance_valid(_web):
		_web.queue_free()
	_web = null
