## THE HOLLOW STAG PAINTED ANEW (floor 9's boss): the switch, his pictures, his list of colours, THE EYE THAT LOOKS AT THE HERO. OFF till the owner's
## yes; `--staganew=1` turns it on for a run (anew.gd flags). His painter and his moves: src/art/stag_bull.ts, stag_bull_moves.ts (baked by
## tools/stag_anew_bake.ts). His rules, their times, reaches and numbers are act1/stag.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var STAG_ANEW := false

const DRAWN := "stag_anew"
const LISTS := "res://assets/monsters/stag_anew_lists.json"
const INK := "res://assets/monsters/stag_anew_ink.png"
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 300
static var _data = null
static var _ink: Texture2D = null

## His pictures are one byte a dot, each a place in a list of colours (anew.gd). The places 1 to 6 are his eye's, a bare ball of old ivory: iris and slit are laid
## on it here, where he looks: `eye` its middle in the sheet, `gaze` how far the slit is from there, dots (src/art/stag_bull.ts lookAt has the same).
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
		if (abs(d.y) < 6.3 && abs(d.x) < 1.9 * (1.0 - (d.y / 6.8) * (d.y / 6.8))) {
			c = vec4(0.055, 0.024, 0.071, 1.0);
		} else if (r < 3.4) {
			c = vec4(1.0, 0.816, 0.282, 1.0);
		} else if (r < 5.6) {
			c = vec4(0.878, 0.541, 0.110, 1.0);
		} else if (r < 7.0) {
			c = vec4(0.541, 0.235, 0.078, 1.0);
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


## What he may show next, held while he is near (monsters.gd): bounding he turns as he lands; his moves from the side he faces the hero
## with; his fall once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act != null:
		return
	var to: Vector2 = m.mgr.hero.world - m.world if m.mgr != null and m.mgr.hero != null else m.face
	# (the side next to his, on the hero's hand: he turns that way sooner than the other; both are more than he may hold)
	var f: Vector2 = m.face.rotated(deg_to_rad(45.0 if m.face.cross(to) >= 0.0 else -45.0))
	m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	var at: int = m.art.side_of(to.x, to.y)[0]
	if m._cd < 0.8:
		m.art.want("attack" if to.length() < 3.2 else "charge", at)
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
	_keep_in(m, s)
	look(s, m.art.side_of(m.face.x, m.face.y)[0], list, i, m.mgr.hero if m.mgr != null else null)


## HIS CROWN KEPT IN THE PICTURE: where it would stand over the upper edge, or behind his name, the picture leans up after him, softly, `MOST_LEAN` at most.
const MOST_LEAN := 76.0
const CLEAR := 46.0

static func _keep_in(m, s: Sprite2D) -> void:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h) or m.cine != null or m.waits:
		return
	var want := 0.0
	if not m.dead and h.alive:
		var high: float = s.to_global(s.offset).y
		var edge: float = h.global_position.y - 24.0 - h.get_viewport_rect().size.y / 2.0 / h._cam.zoom.y
		want = clampf(edge + CLEAR - high, 0.0, MOST_LEAN)
	var now: float = lerpf(float(m.get_meta("leant", 0.0)), want, 0.12)
	if now < 0.5 and want <= 0.0:
		now = 0.0
	if now != float(m.get_meta("leant", 0.0)):
		m.set_meta("leant", now)
		h.lean = Vector2(0.0, -now)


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
		gaze = d.normalized() * minf(1.0, d.length() / 70.0) * Vector2(3.4, 2.6) + Vector2(0.0, 1.0)
	gaze = (s.get_meta("gaze", gaze) as Vector2).lerp(gaze, 0.3)
	s.set_meta("gaze", gaze)
	# (as he bellows it turns up, white)
	var up: Array = _all().get("white", {}).get(list, [])
	if k / 2 < up.size():
		gaze.y -= 9.0 * float(up[k / 2]) / 100.0
	var base := Vector2.ZERO
	if s.texture is AtlasTexture:
		base = (s.texture as AtlasTexture).region.position
	s.material.set_shader_parameter("eye", base + from - s.offset)
	s.material.set_shader_parameter("gaze", gaze.round())


# --- HIS VOICE: the deep bellow three times in a fight, as he comes, at half his life, as he dies. All else that is heard of him is wood, and a wet blink ---

## The wood of him: a creak as low as `pitch` has it (the gibbet's own, slowed), or a crack.
static func wood(mgr, db: float, pitch: float, named := "f2_gibbet") -> void:
	mgr.sfx.play(named, db)
	if mgr.sfx.last_player != null:
		mgr.sfx.last_player.pitch_scale = pitch


## The lids of the great eye, wet.
static func blink(mgr, db := -9.0) -> void:
	wood(mgr, db, 1.7, "bog_step")


## The bellow itself.
static func bellow(mgr, pitch := 0.86, db := 2.0) -> void:
	mgr.sfx.play_new("stag_roar", db, "boss_roar", db)
	if mgr.sfx.last_player != null:
		mgr.sfx.last_player.pitch_scale = pitch


## Struck he does not cry out: the blow rings on wood (monster.gd hurt).
static var _rang := -9.0
static func struck(m) -> void:
	var now: float = m.mgr.sfx._clock
	if now - _rang < 1.2:
		return
	_rang = now
	wood(m.mgr, -7.0, randf_range(0.7, 0.9), "break_wood")
