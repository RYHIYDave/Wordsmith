## THE PRINCE PAINTED ANEW (floor 17's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--princeanew=1` turns it on for a
## run (main.gd). His painter and his moves: src/art/prince_anew.ts, _moves.ts (baked by tools/prince_anew_bake.ts); what he sends out:
## prince_anew_fx.gd. His rules, their times, reaches and numbers are act3/prince.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "prince_anew"
const ENTRANCE := "prince_anew_entrance"
const ENTRANCE_FIGHT := "prince_fight_entrance"
const DIR := "res://assets/monsters/"

static var PRINCE_ANEW: bool = preload("res://scripts/late_flags.gd").of("prince_anew", "PRINCE_ANEW", false)
## HIS NEW FIGHT (act3/prince_fight.gd: another figure, other rules), off: `--princefight=1`; needs PRINCE_ANEW.
static var PRINCE_FIGHT: bool = preload("res://scripts/late_flags.gd").of("prince_anew", "PRINCE_FIGHT", false)
const Fight := preload("res://scripts/prince_fight_show.gd")
## (whether his own room is lit by its windows now)
static var hall_on := false
const RIM := Color("#ff4f8a")

## The top of him as he stands, his plume too, game pixels from the floor: over it go the runes of what he carries (monster.gd _head).
const TOP := 55.0
const HIGH := {"dart": 8.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2500

static var _lists = null
static var _inks := {}
static var _fx: Dictionary = {}
static var _fx_sheets := {}


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return (Fight.DRAWN if PRINCE_FIGHT else DRAWN) if PRINCE_ANEW and figure == "prince" else figure


static func lists_of(name := "") -> Variant:
	if name == Fight.DRAWN:
		return Fight.lists_of()
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "prince_anew_lists.json"))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(figure: String) -> ShaderMaterial:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	var m: ShaderMaterial = All.ink(_inks[figure], OWN)
	if figure == DRAWN:
		m.set_shader_parameter("rim", rim_of(_inks[figure]))
	return m


const OWN := """
uniform sampler2D ink : filter_nearest, repeat_disable;
// (his edge, a dot wide, by where he is: in a window's light black, or he is not seen to be; in the dark a thin red line toward the light, a cold blue away)
uniform int rim = -1;
uniform float lit = 0.0;
uniform float side = 1.0;
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(i, 0), 0);
	if (rim >= 0 && i == rim) {
		vec2 px = TEXTURE_PIXEL_SIZE;
		bool toward = texture(TEXTURE, UV + vec2(side * px.x, 0.0)).r < 0.002 || texture(TEXTURE, UV - vec2(0.0, px.y)).r < 0.002 && texture(TEXTURE, UV + vec2(-side * px.x, 0.0)).r > 0.002;
		vec3 dark = toward ? vec3(0.86, 0.20, 0.13) : vec3(0.32, 0.44, 0.80);
		c = vec4(mix(dark, vec3(0.03, 0.01, 0.03), step(0.5, lit)), 1.0);
	}
	// (in a window's light his velvet goes black against it)
	if (i != rim && c.b > c.r) {
		c.rgb *= 1.0 - 0.5 * lit * step(max(c.r, c.g), 0.45);
	}
	c *= tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""


## The place in his list of colours of the enemy's edge (art/mkit.ts ENEMY_RIM); -1: none.
static func rim_of(list: Texture2D) -> int:
	var im := list.get_image()
	for i in range(1, im.get_width()):
		if im.get_pixel(i, 0).is_equal_approx(Color(RIM, im.get_pixel(i, 0).a)):
			return i
	return -1


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The look-up put on what shows him (monster.gd _show), and taken off it when it shows another figure (today's entrance's).
static func dress(m, sprite: CanvasItem, art, list: String) -> void:
	# (his runes ride up out of his way as he leaps: `top`)
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (art.name == DRAWN or art.name == ENTRANCE or art.name == ENTRANCE_FIGHT)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and str(sprite.get_meta("ink_of", "")) != art.name or mine and not has:
		sprite.material = ink(art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null
	# (his hall lit by its windows: prince_anew_hall.gd; it comes in as his entrance ends)
	# (not in his new fight: prince_fight_hall.gd lights it, by the hall's own windows)
	if art != null and mine and not PRINCE_FIGHT and m.mgr != null and m.mgr.perils != null and m.mgr.main != null and not m.dead:
		if not m.has_meta("hall"):
			var h = load("res://scripts/prince_anew_hall.gd").of(m)
			m.set_meta("hall", h)
			hall_on = h != null
	if art != null and art.name == DRAWN and has:
		var hall = m.get_meta("hall") if m.has_meta("hall") else null
		var L: Vector2 = hall.lit_at(m.world) if hall != null and is_instance_valid(hall) else Vector2(0, 1)
		sprite.material.set_shader_parameter("lit", L.x)
		sprite.material.set_shader_parameter("side", L.y)
	# (and the room's own dark let up a little where he dances: he is black, and it is the Black Room)
	if art != null and art.name == DRAWN and m.mgr != null and m.mgr.main != null and m.mgr.main.look != null and m.seen:
		m.mgr.main.look.spot((m.global_position + Vector2(0, -50)) / 2.0, 58.0, 0.4)
	if art != null and art.name == DRAWN and m.mgr != null and m.mgr.perils != null:
		# (his own circle: the red window's light with him in it, where the ring of dots of one named runs: shadows.gd)
		var Fx = load("res://scripts/prince_anew_fx.gd")
		if not m.has_meta("own_ring"):
			m.set_meta("own_ring", Fx.pane(m.mgr.perils))
			m.tree_exiting.connect(func() -> void:
				if is_instance_valid(m.get_meta("own_ring")):
					m.get_meta("own_ring").queue_free())
		var g = m.get_meta("own_ring")
		if is_instance_valid(g):
			Fx.dress(g, m.world, 0.0 if not m.dead and m.seen and m.cine == null else -1.0, m.r * 1.5, true)
	if art != null and art.name == DRAWN and not m.has_meta("prince_wisps"):
		var w := Wisps.new()
		w.m = m
		m.set_meta("prince_wisps", w)
		sprite.get_parent().add_child(w)


## What he may show next, held while he is near (monsters.gd): his stand, his step and being struck from the side he is seen from and the two beside
## it; his moves from the side he is seen from; his death once he is low. In a move he turns no more: it, and what comes after it.
static func hold(m) -> void:
	if m.art.name == Fight.DRAWN:
		Fight.hold(m)
		return
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		if str(m._list) == "dance":
			m.art.want("waltz", here)
		return
	for l in ["idle", "attack", "masks", "dance", "midnight", "dart"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


# --- the pictures of what he sends out, a byte a dot like him (tools/prince_anew_fx_bake.ts) ---

static func fx() -> Dictionary:
	if _fx.is_empty():
		_fx = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "prince_anew_fx.json"))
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
	if m.art != null and m.art.name == Fight.DRAWN:
		Fight.dress(m, m._sprite)
		return
	dress(m, m._sprite, m.art, m._list)


## THE GREY RUNS OUT OF HIM THE FASTER THE LESS LIFE HE HAS: puffs from under his mask, left behind him where he was.
class Wisps extends Node2D:
	const LIFE := 0.7
	var m
	var _p: Array = []
	var _in := 0.0

	func _ready() -> void:
		top_level = true
		z_index = 0
		material = load("res://scripts/prince_anew.gd").ink("prince_anew_fx")

	func _process(dt: float) -> void:
		for q in _p:
			q["t"] += dt
		_p = _p.filter(func(q): return q["t"] < LIFE)
		if is_instance_valid(m) and not m.dead and m.cine == null and str(m._list) in ["idle", "walk", "dart", "waltz", "setOff", "halt"]:
			var k: float = 1.0 - m.life / maxf(1.0, m.max_life)
			_in -= dt
			if _in <= 0.0 and k > 0.12:
				_in = lerpf(0.22, 0.045, k)
				_p.append({"t": 0.0, "at": m.global_position + Vector2(randf_range(-9.0, 9.0), -70.0 + randf_range(-6.0, 5.0)), "v": Vector2(randf_range(-9.0, 9.0), -26.0)})
		visible = not _p.is_empty()
		if visible:
			queue_redraw()

	func _draw() -> void:
		var P = load("res://scripts/prince_anew.gd")
		for q in _p:
			var f: Dictionary = P.fx_pic("wisp", int(q["t"] / LIFE * P.fx_n("wisp")))
			draw_texture_rect_region(f["tex"], Rect2(((q["at"] + q["v"] * q["t"] + f["o"]) as Vector2).round(), f["r"].size), f["r"])
