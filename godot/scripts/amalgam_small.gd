## THE GIANT AMALGAMATION'S BONE MITES AND BONE BEASTS, and every loose thing of its (floor 4, AMALGAM_GIANT: amalgam.gd), as tools/bake_amalgam_small.ts
## packs them: one byte a dot, in the giant's own colours (amalgam_ink.gd). Two sheets: `few`, held with the giant's own (the mites, the beasts, their
## splinters, the marks on the floor); `loose`, held only while its entrance plays (the heaps, the flood, the loose bones, the skull).
## As a figure it is asked as any monster's is (baked_figure.gd): FOUR TRUE SIDES, none mirrored.
extends "res://scripts/baked_figure.gd"

const Inks := preload("res://scripts/amalgam_ink.gd")
const HERE := "res://assets/amalgam_giant/"
static var data := {}
static var _held := {}    # sheet's name -> Texture2D, or {"img", "task"} while it is read


static func _know() -> void:
	if data.is_empty():
		data = JSON.parse_string(FileAccess.get_file_as_string(HERE + "small.json"))


## Read beside the game.
static func ask(name_: String) -> void:
	_know()
	if not _held.has(name_):
		var e := {"img": null}
		e["task"] = WorkerThreadPool.add_task(func() -> void: e["img"] = Inks._read(name_))
		_held[name_] = e


static func sheet(name_: String) -> Texture2D:
	ask(name_)
	if _held[name_] is Dictionary:
		WorkerThreadPool.wait_for_task_completion(_held[name_]["task"])
		_held[name_] = ImageTexture.create_from_image(_held[name_]["img"])
	return _held[name_]


static func gone(name_: String) -> void:
	if _held.has(name_) and _held[name_] is Dictionary:
		WorkerThreadPool.wait_for_task_completion(_held[name_]["task"])
	_held.erase(name_)


static func bytes() -> int:
	var n := 0
	for k in _held:
		if _held[k] is Texture2D:
			n += _held[k].get_width() * _held[k].get_height()
	return n


## A picture put on a sprite: drawn by the giant's own colours, hung from its own floor point (`up` dots over it).
static func on(s: Sprite2D, from: String, key: String, up := 0.0) -> void:
	var q: Array = data[from][key]
	s.texture = sheet(from)
	s.region_enabled = true
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = -Vector2(q[4], q[5] + up)
	s.scale = Vector2.ONE


## A picture drawn on `c` (which is drawn with the giant's colours) with its floor point at `at`.
static func draw_on(c: CanvasItem, key: String, at: Vector2, tint := Color.WHITE) -> void:
	var q: Array = data["few"][key]
	c.draw_texture_rect_region(sheet("few"), Rect2((at - Vector2(q[4], q[5])).round(), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]), tint)


# --- as a figure ---

var who := ""


func _init(kind: String) -> void:
	super("res://assets/amalgam_giant", "none", {})
	who = kind
	name = kind
	sides = 4
	ask("few")


func has(list: String) -> bool:
	return data["lists"][who].has(list)


func count(_side: int, list: String) -> int:
	return (data["lists"][who][list]["frames"] as Array).size() if has(list) else 0


func fps(list: String) -> float:
	return float(data["lists"][who][list]["fps"]) if has(list) else 30.0


func side_of(fx: float, fy: float, _eight := false) -> Array:
	return [(1 if fx + fy < -0.2 else 0) + (2 if fx - fy < 0.0 else 0), false]


func frame(fx: float, fy: float, list: String, i: int, _eight := false) -> Dictionary:
	var fr: Array = data["lists"][who][list]["frames"]
	var key := "%s:%d:%s:%d" % [who, side_of(fx, fy)[0], list, int(fr[clampi(i, 0, fr.size() - 1)])]
	if _cache.has(key):
		return _cache[key]
	var q: Array = data["few"][key]
	var tex := AtlasTexture.new()
	tex.atlas = sheet("few")
	tex.region = Rect2(q[0], q[1], q[2], q[3])
	tex.set_meta("inked", "res://scripts/amalgam_ink.gd")
	var out := {"tex": tex, "offset": -Vector2(q[4], q[5]), "flip": false, "scale": 1.0, "sheet": 0, "lights": []}
	_cache[key] = out
	return out
