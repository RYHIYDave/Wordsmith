## THE PRINCESS PAINTED ANEW (floor 16's boss): the switch, her pictures, her list of colours, her shadow. OFF till the owner's yes; `--princessanew=1` turns it
## on for a run (main.gd). Her painter and her moves: src/art/princess_anew.ts, _moves.ts, _steed.ts (baked by tools/princess_anew_bake.ts); what she sends out:
## princess_anew_fx.gd. Her rules, their times, reaches and numbers are act3/princess.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "princess_anew"
const FAR := "princess_anew_entrance_far"
const NEAR := "princess_anew_entrance_near"
const DIR := "res://assets/monsters/"

static var PRINCESS_ANEW: bool = preload("res://scripts/late_flags.gd").of("princess_anew", "PRINCESS_ANEW", false)
## HER FIGHT ANEW (act3/princess_fight.gd, pswan.gd, princess_flock_fx.gd): she fights with her swans; she is drawn with her train (tools/princess_fight_bake.ts).
## OFF till it is wanted; `--princessfight=1` for a run; it needs PRINCESS_ANEW.
static var PRINCESS_FIGHT: bool = preload("res://scripts/late_flags.gd").of("princess_anew", "PRINCESS_FIGHT", false)
const FIGHTS := "princess_fight"
const SWAN := "princess_swan"

## The top of her as she hangs in the air, her crown too, game pixels from the floor: over it go the runes of what she carries (monster.gd _head).
const TOP := 54.0
const HIGH := {"carried": 78.0, "rise": 10.0, "rideLeap": 46.0, "rideForm": 30.0, "rideEnd": 12.0, "vow": 8.0, "eleven": 8.0, "snare": 8.0}
## How long her sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1500

static var _lists = null
static var _more := {}
static var _inks := {}
static var _fx: Dictionary = {}
static var _fx_sheets := {}


## The figure she is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return (FIGHTS if PRINCESS_FIGHT else DRAWN) if PRINCESS_ANEW and figure == "princess" else figure


static func lists_of(name := "") -> Variant:
	if name == FIGHTS or name == SWAN:
		if not _more.has(name):
			_more[name] = JSON.parse_string(FileAccess.get_file_as_string(DIR + name + "_lists.json"))[name]
		return _more[name]
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "princess_anew_lists.json"))[DRAWN]
	return _lists


## HER PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it). `struck`: the hero's word's tint on her
## as it lands, and how much of it (fx_words7.gd look_on).
static func ink(figure: String) -> ShaderMaterial:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return All.ink(_inks[figure])


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The look-up put on what shows her (monster.gd _show), and taken off it when it shows another figure; and her shadow on the grass.
static func dress(m, sprite: CanvasItem, art, list: String) -> void:
	# (her runes ride up out of her way as she rises: `top`)
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (art.name == DRAWN or art.name == FIGHTS or art.name == FAR or art.name == NEAR)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (str(sprite.get_meta("ink_of", "")) != art.name or not has):
		sprite.material = ink(art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null
	var sh = sprite.get_node_or_null("shade")
	if art != null and (art.name == DRAWN or art.name == FIGHTS):
		if sh == null:
			sh = Sprite2D.new()
			sh.name = "shade"
			sh.centered = false
			sh.show_behind_parent = true
			sh.material = shade()
			sprite.add_child(sh)
		# (on her floor anew the place throws it)
		sh.visible = not (PRINCESS_FIGHT and load("res://scripts/places_anew.gd").ON.has(16))
	elif sh != null:
		sh.visible = false


## HER SHADOW, thrown by the light (from the upper left, before her): the very picture shown, laid down on the grass. After the picture is set: monster.gd.
static func lay_shade(sprite: Sprite2D) -> void:
	var sh = sprite.get_node_or_null("shade")
	if sh == null or not sh.visible:
		return
	sh.texture = sprite.texture
	sh.offset = sprite.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.52, 0.27), Vector2.ZERO)


static var _shade: ShaderMaterial = null


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.035, 0.03, 0.11, 0.42 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
		_shade.set_meta("looks_up", true)
	return _shade


## What she may show next, held while she is near (monsters.gd): her stand and her glide from the side she is seen from and the two beside it; her moves
## from the side she is seen from; her death once she is low. In a move she turns no more: it, and what comes after it.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	if m.art.name == FIGHTS:
		m.h2.hold(m)
		return
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		if m.h2.riding():
			m.art.want("rideLeap", here)
			for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
				var g: Vector2 = m.face.rotated(turn)
				m.art.want("rideLeap", m.art.side_of(g.x, g.y)[0])
			m.art.want("rideEnd", here)
		return
	for l in ["idle", "attack", "snare", "eleven", "vow"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.72:
		m.art.want("rideForm", here)
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


# --- the pictures of what she sends out, a byte a dot like her (tools/princess_anew_fx_bake.ts) ---

static func fx() -> Dictionary:
	if _fx.is_empty():
		_fx = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "princess_anew_fx.json"))
	return _fx


static func fx_n(what: String) -> int:
	return (fx()["pics"][what] as Array).size()


## Picture `i` of `what`: its sheet, its place on it, and where its corner lies from its floor point.
static func fx_pic(what: String, i: int) -> Dictionary:
	var L: Array = fx()["pics"][what]
	var f: Array = _fx["frames"][int(L[clampi(i, 0, L.size() - 1)])]
	var p: Dictionary = _fx["parts"][int(f[5])]
	var s := int(f[0])
	if not _fx_sheets.has(s):
		_fx_sheets[s] = load(DIR + str(_fx["sheets"][s]))
	return {"tex": _fx_sheets[s], "r": Rect2(f[1], f[2], f[3], f[4]), "o": -Vector2(p["ax"], p["ay"]) * float(p["density"])}


static func drop_fx() -> void:
	_fx_sheets.clear()


## Each picture of a boss of this kind (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, _shown: String, _i: int) -> void:
	dress(m, m._sprite, m.art, m._list)
	lay_shade(m._sprite)
