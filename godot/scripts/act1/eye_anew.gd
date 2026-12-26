## THE DROWNED EYE PAINTED AGAIN (floor 10; src/art/eye_anew.ts, baked by tools/bake_colossus.ts with WS_EYE_ANEW=1 into assets/eye_anew): his switch,
## and how his pictures are held and shown. EYE_ANEW, off: `--eyeanew=1`. The same fight, form and frames (act1/colossus_art.gd asks here).
## ONE BYTE A DOT: a group of his pictures is one file, its list of 256 colours first and then its sheets, each packed; read and unpacked behind the
## game (WorkerThreadPool), put on the card a sheet a frame. All his lists lie in one picture, a row a group. His fight is drawn on a canvas other marks
## are drawn on too (act1/marks.gd): the canvas has one material, and a picture of his is told by its tint (red over 1.5: green the row, alpha its own).
extends RefCounted

static var EYE_ANEW := false
## (so much of his harm, his switch on: with all of it he felled the one who never dodges in 4 fights of 6, the Warlock 16 times in one)
const SOFTER := 1.0
## (each blow that landed on the hero in the last so many seconds makes the next one so much lighter, down to so much of it: act1/colossus.gd _bite)
const LATELY := 12.0
const EACH := 0.15
const LEAST := 0.5

const DIR := "res://assets/eye_anew/"
const ROWS := 128
## (of these families, the last few wanted are held: colossus_art.gd KEPT)
const KEPT := {"arms": 2, "p3": 6, "p2": 1}
const SHADER := "res://scripts/act1/eye_giant.gdshader"
static var _mat: ShaderMaterial = null
static var _lists: Image = null
static var _lists_tex: ImageTexture = null
static var _rows := {}
## The inks of the Drowned Eye as the owner picked him (assets/eye_feast/inks.bin): a row a stuff, nine tones in four lights.
static var inks: ImageTexture = null
## Jobs let go of before they were done: taken as they end.
static var _late: Array = []


## Where his entrance's pictures are (boss_cines/eye.gd).
static func scene_dir() -> String:
	return DIR + "entrance/" if EYE_ANEW else "res://assets/eye_entrance/"


## Which of them: his new body has his eye alone; his tentacles are moved and painted as his fight's are (act1/eye_giant.gd).
static func scene_pictures(all: Array) -> Array:
	return ["eye"] if EYE_ANEW else all


static func material() -> ShaderMaterial:
	if _mat == null:
		_lists = Image.create(256, ROWS, false, Image.FORMAT_RGBA8)
		_lists_tex = ImageTexture.create_from_image(_lists)
		_mat = ShaderMaterial.new()
		_mat.shader = load(SHADER)
		_mat.set_shader_parameter("ink", _lists_tex)
	return _mat


## Begin to fetch a group (`G` its entry in the manifest): what is held of it.
static func fetch(group: String, G: Dictionary) -> Dictionary:
	material()
	if not _rows.has(group):
		_rows[group] = _rows.size()
	var h := {"sheets": [], "paths": [], "used": 0, "raw": [], "inks": PackedByteArray(), "row": _rows[group], "told": false}
	for s in G["sheets"]:
		h["sheets"].append(null)
	# (a painted group, act1/eye_painted.gdshader: beside each sheet what its light needs, half as wide and high)
	if G.has("lays"):
		h["lays"] = []
	h["job"] = WorkerThreadPool.add_task(_read.bind(h, str(G.get("dir", DIR)) + str(G["file"]), G["sheets"], G.get("lays", []), FileAccess.COMPRESSION_BROTLI if G.has("br") else FileAccess.COMPRESSION_ZSTD))
	return h


static func _read(h: Dictionary, path: String, sheets: Array, lays: Array, how := FileAccess.COMPRESSION_ZSTD) -> void:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		push_error("no pictures of his: " + path)
		return
	var inks := f.get_buffer(1024)
	var raw: Array = []
	for s in sheets:
		f.seek(int(s[0]))
		raw.append(Image.create_from_data(int(s[2]), int(s[3]), false, Image.FORMAT_R8,
			f.get_buffer(int(s[1])).decompress(int(s[2]) * int(s[3]), how)))
	var beside: Array = []
	for s in lays:
		f.seek(int(s[0]))
		beside.append(Image.create_from_data(int(s[2]), int(s[3]), false, Image.FORMAT_R8,
			f.get_buffer(int(s[1])).decompress(int(s[2]) * int(s[3]), how)))
	h["beside"] = beside
	h["inks"] = inks
	h["raw"] = raw


static var _last_up := -1

## Its sheet `i` once it is here (null while it comes): put on the card one a frame, or as many as are asked for while a check stands still.
static func sheet(h: Dictionary, i: int) -> Texture2D:
	if h["sheets"][i] != null:
		return h["sheets"][i]
	if h["job"] != -1:
		if not WorkerThreadPool.is_task_completed(h["job"]):
			return null
		WorkerThreadPool.wait_for_task_completion(h["job"])
		h["job"] = -1
	if i >= h["raw"].size() or h["raw"][i] == null:
		return null
	if h.has("lays"):
		while h["lays"].size() < h["beside"].size():
			h["lays"].append(null)
		h["lays"][i] = ImageTexture.create_from_image(h["beside"][i])
		h["beside"][i] = null
	elif not h["told"]:
		h["told"] = true
		_lists.blit_rect(Image.create_from_data(256, 1, false, Image.FORMAT_RGBA8, h["inks"]), Rect2i(0, 0, 256, 1), Vector2i(0, h["row"]))
		_lists_tex.update(_lists)
	h["sheets"][i] = ImageTexture.create_from_image(h["raw"][i])
	h["raw"][i] = null
	return h["sheets"][i]


## The groups held whose sheets are read: one of them put on the card each frame, so that a move's first frame does not wait for them all.
static func step(held: Dictionary) -> void:
	for j in _late.duplicate():
		if WorkerThreadPool.is_task_completed(j):
			WorkerThreadPool.wait_for_task_completion(j)
			_late.erase(j)
	if _last_up == Engine.get_process_frames():
		return
	_last_up = Engine.get_process_frames()
	for g in held:
		var h: Dictionary = held[g]
		if not h.has("job"):
			continue
		for i in h["sheets"].size():
			if h["sheets"][i] == null:
				if sheet(h, i) != null:
					return
				break


static func let_go(h: Dictionary) -> void:
	if int(h["job"]) != -1:
		_late.append(h["job"])


static func tint(h: Dictionary, alpha := 1.0) -> Color:
	return Color(2.0, (float(h["row"]) + 0.5) / 256.0, 0.0, alpha)


# --- HIS EYE STAYS ON THE HERO ---

## The sides his eye is painted turned to (tools/bake_colossus.ts EYE_LOOKS), and straight on; where the hero is, game pixels across; which it is on.
const LOOKS := [-0.5, -0.25, 0.25, 0.5]
static var hero_x := INF
static var _on := 0.0


## Which of LOOKS his eye turns to from `x` (game pixels), -1 straight on. It stays where it is until he is well past the middle between two.
static func look_from(x: float) -> int:
	if hero_x == INF:
		return -1
	var want := clampf(atan2(hero_x - x, 230.0) * 0.72, -0.56, 0.56)
	if absf(want - _on) > 0.16:
		_on = 0.0
		for a in LOOKS:
			if absf(a - want) < absf(_on - want):
				_on = a
	return LOOKS.find(_on)


## How far over where he is (colossus.gd _body_where) the top of him is, game pixels: his word signs stand there, never on his eye.
static func head(f) -> float:
	# (over his crown's foot, between his jaws: eye_giant.gd; from the place the fight says his body is)
	const TILE_DOWN := 11.31
	if f.shovel != null and f.shovel.t >= 56.0 / 30.0 and f.shovel.t < 10.5:
		return 190.0
	if f.ph == 3 and f.mode == "fight":
		var bs: Dictionary = f.body_struck()
		return ((bs["at"].y if not bs.is_empty() else f.eye_home().y) + 7.9) * TILE_DOWN + 196.0
	return 196.0 if f.ph > 1 or f.mode == "change" else 120.0
