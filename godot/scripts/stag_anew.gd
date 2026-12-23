## THE HOLLOW STAG PAINTED ANEW (floor 9's boss): the switch, his pictures, his list of colours, THE EYE THAT LOOKS AT THE HERO. OFF till the owner's
## yes; `--staganew=1` turns it on for a run (anew.gd flags). His painter and his moves: src/art/stag_anew.ts, _moves.ts (baked by
## tools/stag_anew_bake.ts). His rules, their times, reaches and numbers are act1/stag.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var STAG_ANEW := false

const DRAWN := "stag_anew"
const LISTS := "res://assets/monsters/stag_anew_lists.json"
const INK := "res://assets/monsters/stag_anew_ink.png"
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1600
static var _data = null
static var _ink: Texture2D = null

## His pictures are one byte a dot, each a place in a list of colours (anew.gd). The places 1 to 6 are his eye's, a bare ball of wet gold: its slit is laid
## on it here, where he looks: `eye` its middle in the sheet, `gaze` how far the slit is from there, dots (src/art/stag_anew.ts slitAt has the same).
## Places 7 to 12 are the light on the ground under him and his breath: a blow's flash is on him, not on them.
const LOOKS := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 eye = vec2(-999.0);
uniform vec2 gaze = vec2(0.0);
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	int at = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(at, 0), 0);
	if (at >= 1 && at <= 6) {
		vec2 d = floor(UV / TEXTURE_PIXEL_SIZE) + vec2(0.5) - eye - gaze;
		float r = length(d);
		if (abs(d.y) < 6.2 && abs(d.x) < 1.75 * (1.0 - (d.y / 6.6) * (d.y / 6.6))) {
			c = vec4(0.078, 0.031, 0.086, 1.0);
		} else if (r < 3.4) {
			c = texelFetch(ink, ivec2(5, 0), 0);
		} else if (r > 5.6 && r < 6.9) {
			c = texelFetch(ink, ivec2(2, 0), 0);
		}
	}
	c *= at >= 7 && at <= 12 ? vec4(1.0, 1.0, 1.0, tint.a) : tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""


static func _all() -> Dictionary:
	if _data == null:
		_data = JSON.parse_string(FileAccess.get_file_as_string(LISTS))
	return _data


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if STAG_ANEW and figure == "stag" else figure


static func lists_of(_name := "") -> Variant:
	return _all()[DRAWN]


## The top of him, game pixels from the floor: the ends of his antlers, as high as they go in what he is doing.
static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", _all()["tops"]["idle"]))


static func ink() -> ShaderMaterial:
	if _ink == null:
		_ink = load(INK)
	return All.ink(_ink, LOOKS)


## What he may show next, held while he is near (monsters.gd): bounding he may turn to any side as he lands; his moves from the side he faces the hero
## with; his fall once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act != null:
		return
	for turn in [45.0, -45.0, 90.0, -90.0]:
		var f: Vector2 = m.face.rotated(deg_to_rad(turn))
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	var to: Vector2 = m.mgr.hero.world - m.world if m.mgr != null and m.mgr.hero != null else m.face
	var at: int = m.art.side_of(to.x, to.y)[0]
	if m._cd < 0.8:
		m.art.want("attack", at)
		m.art.want("charge", at)
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


## Each picture of him (monster.gd _show, by anew.gd): list `list`, its frame `i`: the look-up put on, and where his eye is and looks.
static func shows(m, list: String, i: int) -> void:
	var s: Sprite2D = m._sprite
	var mine: bool = m.art != null and m.art.name == DRAWN
	if not mine:
		if s.material != null and s.material.has_meta("stag"):
			s.material = null
		return
	if s.material == null or not s.material.has_meta("stag"):
		s.material = ink()
		s.material.set_meta("stag", true)
	s.set_meta("top", lerpf(top(s), float(_all()["tops"][list]), 0.14))
	look(s, m.art.side_of(m.face.x, m.face.y)[0], list, i, m.mgr.hero if m.mgr != null else null)


## His eye in the picture `s` shows (side, list, picture), looking at `hero` wherever he is.
static func look(s: Sprite2D, side: int, list: String, i: int, hero) -> void:
	var names: Array = _all()[DRAWN]["lists"]
	var li := 0
	while li < names.size() - 1 and names[li]["name"] != list:
		li += 1
	var E: Array = _all()["eyes"][side][li]
	var k := clampi(i, 0, E.size() / 2 - 1) * 2
	var from := Vector2(float(E[k]), float(E[k + 1]))
	var gaze := Vector2(0.0, 1.0)
	if hero != null and is_instance_valid(hero):
		var d: Vector2 = s.to_local(hero.global_position + Vector2(0.0, -14.0)) - from
		gaze = d.normalized() * minf(1.0, d.length() / 70.0) * Vector2(3.4, 2.8)
	gaze = (s.get_meta("gaze", gaze) as Vector2).lerp(gaze, 0.3)
	s.set_meta("gaze", gaze)
	var base := Vector2.ZERO
	if s.texture is AtlasTexture:
		base = (s.texture as AtlasTexture).region.position
	s.material.set_shader_parameter("eye", base + from - s.offset)
	s.material.set_shader_parameter("gaze", gaze.round())
