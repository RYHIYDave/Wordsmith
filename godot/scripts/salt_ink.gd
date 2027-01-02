## THE SALT FLAT'S PICTURES AT ONE BYTE A DOT (tools/godot_salt.ts packs them): each dot a place in a list of colours. A quarter of the
## memory, and the colours can be moved while he is shown: the fire burns, the crystals light up, with no more pictures.
extends RefCounted

const DIR := "res://assets/salt/"
static var _kept := {}
## (being read beside the game: name to {task, img})
static var _coming := {}


static func _read(name: String) -> Image:
	var b := FileAccess.get_file_as_bytes(DIR + name + ".bin")
	if b.is_empty():
		push_error("no " + name + ".bin")
		return null
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	return Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE))


## A sheet's texture (its width and height, then the dots, deflated).
static func sheet(name: String) -> Texture2D:
	if _kept.has(name):
		return _kept[name]
	var img: Image
	if _coming.has(name):
		WorkerThreadPool.wait_for_task_completion(_coming[name]["task"])
		img = _coming[name]["img"]
		_coming.erase(name)
	else:
		img = _read(name)
	if img == null:
		return null
	_kept[name] = ImageTexture.create_from_image(img)
	return _kept[name]


## Read beside the game, so that no frame waits for it; `sheet` takes it in when it is wanted.
static func fetch(name: String) -> void:
	if _kept.has(name) or _coming.has(name):
		return
	var e := {"img": null}
	_coming[name] = e
	e["task"] = WorkerThreadPool.add_task(func(): e["img"] = _read(name))


static func come(name: String) -> bool:
	return _kept.has(name) or (_coming.has(name) and WorkerThreadPool.is_task_completed(_coming[name]["task"]))


static func drop(name: String) -> void:
	_kept.erase(name)


## (how much is held now, bytes: a byte a dot)
static func held(starts := "worm_") -> int:
	var n := 0
	for k in _kept:
		if str(k).begins_with(starts):
			n += int(_kept[k].get_width()) * int(_kept[k].get_height())
	return n


## Let go of all of them (the place left).
static func drop_all() -> void:
	# (what is still being read is waited for first: a reader is never left behind)
	for k in _coming:
		WorkerThreadPool.wait_for_task_completion(_coming[k]["task"])
	_coming.clear()
	_kept.clear()
