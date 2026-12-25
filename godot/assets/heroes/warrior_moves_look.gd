## THE WARRIOR'S NEW MOVES WITH ANY OF HIS SIXTEEN WEAPONS (tools/warrior_moves_big_bake.ts). `new(dir, "warrior-gyre_moves", place, "warrior")`, as any hero's pictures.
## His plain sword, axe and hammer are whole files; each unique weapon's file says whose sheets it is laid `of` and, sheet by sheet, which picture holds only the
## dots that are other than there (gray: the dot, a place in the same list `inks`; alpha: whether there is one). They are laid on as a sheet is taken in, so a unique
## weapon costs no more memory than the plain one: one byte a dot.
## WHO SHOWS HIM tells the sheets of their list of colours (ink.gd `told`), as heroes/six_art.gd _inks does; where that file is in the game this may extend it instead.
extends "res://scripts/baked_hero.gd"

var _looks := {}


func _init(dir: String, of: String, at_place := "dungeon", cls := "") -> void:
	var own: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [dir, of]))
	super(dir, str(own.get("of", of)), at_place, cls)
	# (his pool of light: behind him by his feet, as in all his pictures; the file says it only where it is another)
	for p in _parts:
		if not p.has("aura"):
			p["aura"] = {"x": float(p["ax"]) + (2.0 if p.has("left") else -2.0), "y": float(p["ay"]) - 15.0, "r": 23.0, "color": "#28dcf0", "a": 0.2}
	_looks = own.get("looks", {})
	if _looks.is_empty():
		return
	for i in sheets.size():
		sheets[i] = _laid(sheets[i], sheets[i].resource_path.get_file())


func _pack_frame(at: Vector2i) -> Dictionary:
	if not _looks.is_empty() and not _ptex.has(at.x):
		var png: String = _packs[at.x]["sheet"]
		_ptex[at.x] = _laid(load("%s/%s" % [_dir, png]), png)
	return super(at)


func _laid(plain: Texture2D, png: String) -> Texture2D:
	var on := plain.get_image()
	var other := (load("%s/%s" % [_dir, _looks[png]]) as Texture2D).get_image()
	var dots := other.duplicate() as Image
	on.convert(Image.FORMAT_L8)
	dots.convert(Image.FORMAT_L8)
	on.blit_rect_mask(dots, other, Rect2i(Vector2i.ZERO, on.get_size()), Vector2i.ZERO)
	return ImageTexture.create_from_image(on)
