## THE CHAINED ONE PAINTED ANEW (floor 3's boss): the switch, his pictures, their list of colours. OFF till the owner's yes; `--chainedanew=1` turns it on
## for a run (main.gd). His painter and his moves: src/art/chained_anew.ts, _moves.ts (baked by tools/chained_anew_bake.ts); what he sends out:
## chained_anew_fx.gd. His rules, their times, reaches and numbers are chained.gd's, switch on or off. With it on: his left is his left whichever way he
## faces (he is truly turned, never a mirror), and he halts from whichever step of his walk he is in (`halt`, `halt1`, ...), at the moments he halts today.
## Three figures, as free as he is (chained_anew0, 1, 2), a byte a dot, read a side and a move at a time (baked_figure.gd `groups`).
extends RefCounted

const LISTS := "res://assets/monsters/chained_anew_lists.json"
const INK := "res://assets/monsters/chained_anew_ink.png"
const NAMES := {"chained": "chained_anew0", "chained1": "chained_anew1", "chained2": "chained_anew2"}
const ENTRANCE := "chained_anew_entrance"
## (and of the new fight: a fifth larger, its black iron, the block he drags, the pillars of his new hall: src/art/chained_fight_entrance.ts)
const ENTRANCE_FIGHT := "chained_fight_entrance"

static var CHAINED_ANEW: bool = preload("res://scripts/late_flags.gd").of("chained_anew", "CHAINED_ANEW", false)
## HIS NEW FIGHT (chained_fight.gd), off: `--chainedfight=1`, and CHAINED_ANEW with it. His pictures are then of files of their own, made a fifth larger.
static var CHAINED_FIGHT: bool = preload("res://scripts/late_flags.gd").of("chained_anew", "CHAINED_FIGHT", false)
const FIGHT_NAMES := {"chained": "chained_fight0", "chained1": "chained_fight1", "chained2": "chained_fight2", "chained3": "chained_fight3"}
const FIGHT_LISTS := "res://assets/monsters/chained_fight_lists.json"
const FIGHT_INK := "res://assets/monsters/chained_fight_ink.png"
## (and as he fights on his shore, the anchor in his hands: src/art/anchor_moves.ts; colours of its own, for the anchor's are among them)
const ANCHOR := "chained_fight3"
static var _fight_lists = null
static var _fps := {}

## How many whole numbers of his walk's clock one round of it is (chained_anew_moves.ts CYCLE): he may halt at each.
const CYCLE := [2, 3, 4]
## The top of him as he stands, game pixels from the floor, by how free he is: over it go his bar and his runes.
const TOP := [62.0, 66.0, 82.0]
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 700

static var _lists = null
static var _shader: Shader = null
static var _inks := {}


static func figure_of(figure: String) -> String:
	if CHAINED_FIGHT and FIGHT_NAMES.has(figure):
		return FIGHT_NAMES[figure]
	return NAMES[figure] if CHAINED_ANEW and NAMES.has(figure) else figure


## While he fights in his new fight the hero's own steps are softer (hero.gd; the table of his sounds: docs/audit/2026-12-24/sounds/chained/HOW.md).
static func steps_db(monsters) -> float:
	if not CHAINED_FIGHT or monsters == null:
		return 0.0
	for m in monsters.list:
		if is_instance_valid(m) and m.kind == "chained" and m.boss and not m.dead and m.state != "sleep":
			return -5.0
	return 0.0


static func is_his(name: String) -> bool:
	return name.begins_with("chained_anew") or name.begins_with("chained_fight")


## How many pictures a second a list of his new fight has.
static func fps_of(name: String, list: String) -> float:
	if _fps.is_empty():
		info()
		for n in _fight_lists:
			for l in _fight_lists[n]["lists"]:
				_fps["%s:%s" % [n, l["name"]]] = float(l["fps"])
	return float(_fps.get("%s:%s" % [name, list], 10.0))


static func info() -> Dictionary:
	if CHAINED_FIGHT:
		if _fight_lists == null:
			_fight_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(FIGHT_LISTS))
			_fight_lists.merge(JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/%s_lists.json" % ANCHOR)))
		return _fight_lists
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))
	return _lists


## (over his hands or his ball, where a move puts them over his head: `top`, kept on his picture by `dress`)
static func top(name: String, sprite = null) -> float:
	var own: float = TOP[clampi(int(name.right(1)), 0, 2)] if name.right(1).is_valid_int() else 74.0
	if name.begins_with("chained_fight"):
		own *= 1.2
	return own if sprite == null else maxf(own, float(sprite.get_meta("top", own)))


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours. This looks the colour up; and leaves out what raised ground stands before, as
## hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list: String) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
// (his new fight: where a blow landed, dots of the world, how wide, how bright: he is lit there and nowhere else)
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
void fragment() {
	for (int b = 0; b < n; b++) {
		if (inside(world, b)) {
			discard;
		}
	}
	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	if (hit.w > 0.0) {
		float d = length((floor(world / 2.0) * 2.0 - hit.xy) * vec2(1.0, 1.3)) / hit.z;
		COLOR.rgb = d < 0.55 ? mix(COLOR.rgb, vec3(1.0, 0.97, 0.9), hit.w) : (d < 1.0 ? COLOR.rgb * (1.0 + 0.8 * hit.w) : COLOR.rgb);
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


## The list of colours a figure of his is painted from: his fight's one, or his entrance's own.
static func ink_of(name: String) -> String:
	return "res://assets/monsters/%s_ink.png" % name if name.begins_with(ENTRANCE) or name.begins_with(ENTRANCE_FIGHT) or name == ANCHOR else (FIGHT_INK if name.begins_with("chained_fight") else INK)


## The look-up put on what shows him (monster.gd), and taken off it when it shows a figure that has its own colours.
static func dress(sprite: CanvasItem, art) -> void:
	var mine: bool = art != null and is_his(art.name)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine:
		sprite.set_meta("top", lerpf(float(sprite.get_meta("top", 60.0)), clampf(-sprite.offset.y / 2.0 - 4.0, 0.0, 118.0), 0.2))
	if mine and (not has or str(sprite.get_meta("ink_of", "")) != ink_of(art.name)):
		sprite.material = ink(ink_of(art.name))
		sprite.set_meta("ink_of", ink_of(art.name))
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand and his walk from the side he is seen from, and, when he may begin a move, what he may
## choose from the side the hero is on, with his stand from that side and the two beside it. In a move he turns no more (the lash once, as its lane is marked).
static func hold(m) -> void:
	var art = m.art
	if m.has_meta("pillars"):
		art = m.get_meta("pillars").own_art
	if art == null or not art.lazy or not is_his(art.name):
		return
	if CHAINED_FIGHT and m.h2 != null and m.h2.has_method("hold") and art == m.art:
		m.h2.hold(m)
		return
	art.keep_ms = KEEP_MS
	art.collect()
	var here: int = art.side_of(m.face.x, m.face.y)[0]
	# (as he tears loose he turns no more and does nothing else as free as he is now: the rest of it is let go of, room for what he will be)
	if m.h2 != null and m.h2.get("act") != null and m.h2.ACTS[int(m.h2.act["i"])].get("forced", false):
		art.keep_ms = 100
		art.want(m.h2.ACTS[int(m.h2.act["i"])]["clip"], here)
		return
	var co = m.h2
	if co == null:
		art.want("idle", here)
		return
	# (he turns only to begin a move, and then to the hero: from that side of him, then, is what he does next wanted)
	var to: Vector2 = m.mgr.hero.world - m.world if m.mgr != null and m.mgr.hero != null else m.face
	var far := to.length()
	if far < 0.05:
		to = m.face
	var there: int = art.side_of(to.x, to.y)[0]
	if m.life < m.max_life * 0.16:
		art.want("die", here)
	var free: bool = co.get("act") == null
	if not free:
		# (his move may be broken off)
		art.want("idle", here)
	if not free and float(co.act["t"]) < float(co.act["long"]) - 0.75 * float(co.act["rate"]):
		return
	art.want("idle", there)
	if free:
		for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = to.rotated(turn)
			art.want("idle", art.side_of(f.x, f.y)[0])
	# (near where a chain goes: how he tears it)
	if co.form < 2 and m.life < m.max_life * (float(co.BREAK_AT[co.form]) + 0.12):
		art.want(co.ACTS[4 + int(co.form)]["clip"], there)
	# (the moves whose wait is nearly over, and that he may choose from so far off)
	for i in mini(4, co.cds.size()):
		var q: Dictionary = co.ACTS[i]
		if float(co.cds[i]) < 1.0 and far > float(q["near"]) - 0.9 and far < float(q["far"]) + 0.9 and art.has(q["clip"]):
			art.want(q["clip"], there)


## The state he will be in next: made ready as he tears loose (chained.gd _read_ahead), his stand from the side he is seen from and the two beside it.
static func ready_next(m, next) -> void:
	next.collect()
	next.keep_ms = KEEP_MS
	for turn in [0.0, deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		next.want("idle", next.side_of(f.x, f.y)[0])


## HIS CALL STANDS ABOVE THE SIGNS OF HIS WORDS (monster.gd _say_slip): how far over where he stands its letters' top is, game pixels; no higher than under
## his name at the top of the screen. `was`: as it was said.
const OVER_SIGNS := 35.0
const NAME_BAND := 46.0
static func call_up(m, was: float) -> float:
	return minf(maxf(was, m._head() + m._lift / 2.0 + (OVER_SIGNS if not m.carries.is_empty() else 14.0)), _most_up(m))


## Whether there is no room for both under his name (his arms up, high on the screen): his signs are not drawn while the call stands in their place, as the
## Unfinished's are not (monster.gd _badges_hidden).
static func crowded(m) -> bool:
	return m._said_t > 0.0 and m._head() + m._lift / 2.0 + OVER_SIGNS > _most_up(m) + 1.0


## The highest his call may stand: under his name and its bar.
static func _most_up(m) -> float:
	if m._over == null or not is_instance_valid(m._over) or not m._over.is_inside_tree():
		return 1e6
	return -(m._to_view().affine_inverse() * Vector2(0.0, NAME_BAND)).y - 4.0
