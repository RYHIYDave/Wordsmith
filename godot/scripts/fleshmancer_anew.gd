## THE FLESHMANCER PAINTED ANEW (floor 5's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--fleshanew=1` turns it on
## for a run (main.gd). His painter and his moves: src/art/fleshmancer_anew.ts, _moves.ts (baked by tools/fleshmancer_anew_bake.ts); what he sends
## out: fleshmancer_anew_fx.gd. His rules, their times, reaches and numbers are fleshmancer.gd's, switch on or off; one thing differs with it on: his
## fire is thrown round to HIS left whichever way he faces (he is truly turned, never a mirror), where it went the other way when he faced screen-left.
extends RefCounted

const DRAWN := "fleshmancer_anew"
## (HIS APPRENTICE, the mini fleshmancer of floors 4 and 5, painted anew behind the same switch: src/art/fleshmancer_boy.ts; the breach's stays as it is)
const BOY := "minifm_anew"
const BOY_TOP := 47.0

static var FLESH_ANEW := false

## The top of him as he stands, game pixels from the floor: over it go the runes of what he carries (monster.gd _head).
const TOP := 51.0
const HIGH := {"rings": 28.0, "rise": 20.0, "raise": 18.0, "sink": 6.0, "attack": 8.0}


## (how long after his fall the hero's word on it waits, seconds)
const QUIET := 3.1


## Struck dead in the air, he comes down before he goes down: how far up he was, by the move he was in, dots; and what is left of it `t` seconds on.
static func high_of(act) -> float:
	if act == null:
		return 0.0
	var t: float = act["t"]
	match int(act["i"]):
		1:
			return 44.0 if (t > 0.4 and t < 1.17) or (t > 1.6 and t < 1.97) else 0.0
		3:
			return 14.0 if t > 1.36 and t < 2.0 else 0.0
		5:
			return 28.0 if t > 0.65 and t < 1.0 else 0.0
	return 0.0


static func still_up(m, t: float) -> float:
	var up: float = m.get_meta("up", 0.0)
	return roundf(up * (1.0 - pow(t / 0.17, 2.0))) if up > 0.0 and t < 0.17 else 0.0


static func top(sprite: CanvasItem) -> float:
	return float(sprite.get_meta("top", TOP))

## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2500
static var _lists := {}
static var _shader: Shader = null
static var _inks := {}


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	if FLESH_ANEW and figure == "minifm":
		return BOY
	return DRAWN if FLESH_ANEW and figure == "fleshmancer" else figure


static func lists_of(drawn := DRAWN) -> Variant:
	if not _lists.has(drawn):
		_lists[drawn] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/%s_lists.json" % drawn))[drawn]
	return _lists[drawn]


## Whether this one is drawn anew, he or his apprentice.
static func anew(art) -> bool:
	return art != null and (art.name == DRAWN or art.name == BOY)


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list: String) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) {
			return false;
		}
	}
	return true;
}
void fragment() {
	for (int b = 0; b < n; b++) {
		if (inside(world, b)) {
			discard;
		}
	}
	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
}
"""
	var m := ShaderMaterial.new()
	m.shader = _shader
	if not _inks.has(list):
		_inks[list] = load(list)
	m.set_shader_parameter("ink", _inks[list])
	m.set_meta("clips", true)
	return m


## The look-up put on what shows him (monster.gd), and taken off it when it shows another figure (his entrance's).
static func dress(sprite: CanvasItem, art, list := "") -> void:
	# (his runes ride up out of his way as he rises off the floor: `top`)
	if art != null and art.name == BOY:
		sprite.set_meta("top", BOY_TOP + (8.0 if list == "raise" else 0.0))
	else:
		sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (anew(art) or art.name == "fleshmancer_anew_entrance")
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif mine and str(sprite.get_meta("ink_of", "")) != art.name:
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, glide, being struck and his going under from the side he is seen from and the
## two beside it (he turns as the hero goes round him); his moves from the side he is seen from; his coming up from the four he may come up facing.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", m.art.side_of(m.face.x, m.face.y)[0])
		return
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	for l in ["idle", "attack", "raise"] if m.art.name == BOY else ["idle", "attack", "rings", "raise", "fire", "sink"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * (0.6 if m.art.name == BOY else 0.3):
		m.art.want("die", here)
