## THE SALT FLAT'S PICTURES AT ONE BYTE A DOT (tools/godot_salt.ts packs them): each dot a place in a list of colours. A quarter of the
## memory, and the colours can be moved while he is shown: the fire burns, the crystals light up, with no more pictures.
extends RefCounted

const DIR := "res://assets/salt/"
static var _kept := {}


## A sheet's texture (its width and height, then the dots, deflated).
static func sheet(name: String) -> Texture2D:
	if _kept.has(name):
		return _kept[name]
	var b := FileAccess.get_file_as_bytes(DIR + name + ".bin")
	if b.is_empty():
		push_error("no " + name + ".bin")
		return null
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	var raw := b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)
	var t := ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, raw))
	_kept[name] = t
	return t


## Let go of all of them (the place left).
static func drop_all() -> void:
	_kept.clear()
