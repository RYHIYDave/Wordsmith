## THE FLESHMANCER PAINTED ANEW (floor 5's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--fleshanew=1` turns it on
## for a run (main.gd). His painter and his moves: src/art/fleshmancer_anew.ts, _moves.ts (baked by tools/fleshmancer_anew_bake.ts); what he sends
## out: fleshmancer_anew_fx.gd. His rules, their times, reaches and numbers are fleshmancer.gd's, switch on or off; one thing differs with it on: his
## fire is thrown round to HIS left whichever way he faces (he is truly turned, never a mirror), where it went the other way when he faced screen-left.
extends RefCounted

const DRAWN := "fleshmancer_anew"
## (HIS APPRENTICE, the mini fleshmancer of floors 4 and 5, painted anew behind the same switch: src/art/fleshmancer_apprentice.ts; the breach's stays as it is)
const APPRENTICE := "minifm_anew"

static var FLESH_ANEW: bool = preload("res://scripts/late_flags.gd").of("fleshmancer_anew", "FLESH_ANEW", false)

## How much higher than his stand (bars_by_figure.gd FLESH) each move takes the fire on his staff, game pixels: over it go his bar and the runes of
## what he carries (monster.gd _head). The highest of each move's pictures, all sides.
const Bars := preload("res://scripts/bars_by_figure.gd")
const HIGH := {"rings": 41.0, "rise": 32.0, "sink": 21.0, "fire": 19.0, "raise": 18.0, "attack": 9.0}
const APPRENTICE_HIGH := {"raise": 9.0, "attack": 2.0}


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
	return float(sprite.get_meta("top", Bars.FLESH[DRAWN]))

## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2500
static var _lists := {}
static var _shader: Shader = null
static var _inks := {}


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	if FLESH_ANEW and figure == "minifm" and not preload("res://scripts/hold_list.gd").held("minifm"):
		return APPRENTICE
	# (HIS NEW FIGHT, off: pictures of its own: flesh_fight.gd)
	if FLESH_ANEW and figure == "fleshmancer" and _fight().FLESH_FIGHT:
		return _fight().OneArm.DRAWN if _fight().OneArm.ONE_ARM else _fight().DRAWN
	return DRAWN if FLESH_ANEW and figure == "fleshmancer" else figure


static func _fight() -> GDScript:
	return load("res://scripts/flesh_fight.gd")


static func lists_of(drawn := DRAWN) -> Variant:
	if drawn == "flesh_fight":
		return _fight().lists_of()
	if drawn == "flesh_onearm":
		return _fight().OneArm.lists_of()
	if not _lists.has(drawn):
		_lists[drawn] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/%s_lists.json" % drawn))[drawn]
	return _lists[drawn]


## Whether this one is drawn anew, he or his apprentice.
static func anew(art) -> bool:
	return art != null and (art.name == DRAWN or art.name == APPRENTICE or art.name == "flesh_fight" or art.name == "flesh_onearm")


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
uniform bool near = false;
uniform sampler2D him : filter_nearest, repeat_disable;
uniform vec4 him_at;
uniform vec4 him_in;
uniform vec4 hit = vec4(0.0);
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
// (the hero's picture at a point: `him_at` where its corner is and how large a dot of it is, `him_in` its place on its sheet)
float hero(vec2 p) {
	vec2 q = (p - him_at.xy) / him_at.zw;
	if (q.x < 0.0 || q.y < 0.0 || q.x >= him_in.z || q.y >= him_in.w) {
		return 0.0;
	}
	return texelFetch(him, ivec2(him_in.xy + floor(q)), 0).a;
}
void fragment() {
	for (int b = 0; b < n; b++) {
		if (inside(world, b)) {
			discard;
		}
	}
	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	// (struck, in his new fight: a patch round where the blade lands, and no more of him: flesh_fight_rules.gd)
	if (hit.w > 0.0) {
		vec2 g = floor(world / 2.0) * 2.0;
		float d = length(g - hit.xy) / hit.z + 0.3 * fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453);
		if (d < 1.0) {
			COLOR.rgb = mix(COLOR.rgb, vec3(1.0, 0.9, 0.84), hit.w * (d < 0.6 ? 1.0 : 0.5));
		}
	}
	// (where the hero stands before him: one dot of deep indigo round the hero's own edge of light, so that the two part)
	if (near && COLOR.a > 0.5 && max(max(max(hero(world + vec2(1.0, 0.0)), hero(world - vec2(1.0, 0.0))), max(hero(world + vec2(0.0, 1.0)), hero(world - vec2(0.0, 1.0)))),
			max(max(hero(world + vec2(1.0, 1.0)), hero(world - vec2(1.0, 1.0))), max(hero(world + vec2(1.0, -1.0)), hero(world - vec2(1.0, -1.0))))) > 0.12) {
		COLOR.rgb = vec3(0.055, 0.035, 0.16);
	}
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
	if anew(art):
		var up: float = float(Bars.FLESH[art.name]) + float((APPRENTICE_HIGH if art.name == APPRENTICE else (_fight().HIGH if art.name == "flesh_fight" else (_fight().OneArm.HIGH if art.name == "flesh_onearm" else HIGH))).get(list, 0.0))
		var now := float(sprite.get_meta("top", up))
		# (up at once with him, down after him)
		sprite.set_meta("top", lerpf(now, up, 0.5 if up > now else 0.18))
	var mine: bool = art != null and (anew(art) or art.name == "fleshmancer_anew_entrance" or art.name == "fleshmancer_fight_entrance")
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif mine and str(sprite.get_meta("ink_of", "")) != art.name:
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null


## THE APPRENTICE FALLEN WHILE HIS FIRE POURS (minifm.gd died; behind the switch only): the stream ends with him, and what burns on the floor hurts
## nobody from that moment and is gone in a third of a second (perils.gd: a mark that is `dead` strikes no more).
static func fire_out(m) -> void:
	if m.art == null or m.art.name != APPRENTICE:
		return
	for p in m.mgr.perils.list:
		if p["kind"] == "fm_fire" and p.get("apprentice") == m:
			p["dead"] = true
			p["ended"] = p["t"]
			p["dur"] = minf(float(p["dur"]), float(p["t"]) + 0.34)


## Where the row of runes goes whose foot would be at `top` (monster.gd _draw_over): over the fire; but risen so high that there is no room for it
## under his name and life at the head of the screen, beside the fire on its open side, below them and over what he says.
const HEADER := 43.0

static func aside(m, top: float, wide: float) -> Vector2:
	var y: float = (m._to_view() * Vector2(0.0, top - 15.0)).y
	if y >= HEADER:
		return Vector2(0.0, top)
	var one: float = (m._to_view() * Vector2(0.0, 1.0)).y - (m._to_view() * Vector2.ZERO).y
	var ls: Array = m._lit_f.get("lights", [])
	var at := float(ls[0]["dx"]) if not ls.is_empty() else -10.0
	return Vector2(at + (1.0 if at <= 0.0 else -1.0) * (wide / 2.0 + 14.0), top + (HEADER - y) / maxf(one, 0.1))


## The hero before him: his picture handed to the look-up, which draws the dark dot between them (monster.gd _show).
static func part(m, hero) -> void:
	var mat: ShaderMaterial = m._sprite.material
	if mat == null or not mat.has_meta("clips"):
		return
	var s: Sprite2D = hero._sprite if hero != null else null
	var close: bool = s != null and s.texture != null and s.visible and s.is_inside_tree() and m._sprite.is_inside_tree() and hero.world.x + hero.world.y > m.world.x + m.world.y \
		and hero.world.distance_to(m.world) < 3.5 and not (s.material != null and (s.material.has_meta("clips") or s.material.has_meta("figure")))
	mat.set_shader_parameter("near", close)
	if not close:
		return
	var tex: Texture2D = s.texture
	var on := Rect2(Vector2.ZERO, tex.get_size())
	if tex is AtlasTexture:
		on = tex.region
		tex = tex.atlas
	mat.set_shader_parameter("him", tex)
	mat.set_shader_parameter("him_in", Vector4(on.position.x, on.position.y, on.size.x, on.size.y))
	var g := s.get_global_transform()
	var at := (g * s.offset).round()
	mat.set_shader_parameter("him_at", Vector4(at.x, at.y, g.x.x, g.y.y))


## STRUCK DEAD WITH HIS BACK TO THE EYE he is whirled round by it to the nearer of his two front sides, a tenth of a second, each side between a
## drawing of its own: the ways he faces on the way, the last of them the one he dies facing.
const WHIRL := 0.1

static func road(face: Vector2) -> Array:
	var a := rad_to_deg(atan2(face.y, face.x))
	if a > -22.0 and a < 112.0:
		return [face]
	var to := 0.0 if a > -135.0 and a < 0.0 else 90.0
	var from := a if to == 0.0 else fposmod(a, 360.0)
	var n := maxi(1, roundi(absf(to - from) / 45.0))
	var out: Array = []
	for k in n + 1:
		out.append(Vector2.from_angle(deg_to_rad(lerpf(from, to, float(k) / n))))
	return out


static func fallen(m, t: float) -> void:
	if not m.has_meta("whirl"):
		m.set_meta("whirl", road(m.face))
	var way: Array = m.get_meta("whirl")
	m.face = way[mini(int(t / WHIRL * (way.size() - 1)), way.size() - 1)]


## What he may show next, held while he is near (monsters.gd): his stand, glide, being struck and his going under from the side he is seen from and the
## two beside it (he turns as the hero goes round him); his moves from the side he is seen from; his coming up from the four he may come up facing.
static func hold(m) -> void:
	if m.art.name == "flesh_fight" or m.art.name == "flesh_onearm":
		_fight().hold(m)
		return
	m.art.keep_ms = KEEP_MS
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", m.art.side_of(m.face.x, m.face.y)[0])
		return
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	for l in ["idle", "attack", "raise"] if m.art.name == APPRENTICE else ["idle", "attack", "rings", "raise", "fire", "sink"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * (0.6 if m.art.name == APPRENTICE else 0.3):
		for f in road(m.face) if m.art.name == DRAWN else [m.face]:
			m.art.want("die", m.art.side_of(f.x, f.y)[0])
