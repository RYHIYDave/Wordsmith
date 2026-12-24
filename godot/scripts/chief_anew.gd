## THE TROLL CHIEFTAIN PAINTED ANEW (floor 9's side boss): the switch, his pictures, their list of colours. OFF till the owner's yes; `--chiefanew=1` turns
## it on for a run (anew.gd flags). His painter and his moves: src/art/chief_anew.ts, _moves.ts (baked by tools/chief_anew_bake.ts); his arrival's pictures:
## chief_anew_scene.ts (tools/bake_side_arrivals_acts.ts); what he does to the ground: act1/chief_anew_marks.gd. His rules, their times, reaches and numbers
## are act1/warchief.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var CHIEF_ANEW := false

const DRAWN := "chief_anew"
const LISTS := "res://assets/monsters/chief_anew_lists.json"
const INK := "res://assets/monsters/chief_anew_ink.png"
## The top of him as he stands, game pixels from the floor (his antlers' tips): over it go his bar and the signs of his words. Higher in some moves.
const TOP := 104.0
const HIGH := {"slam": 80.0, "rush": 4.0, "hill": -14.0, "roll": -14.0, "dazed": -20.0, "uproot": 60.0, "meal": -22.0, "fury": 30.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 450
## NO LIGHT LIES ON HIM BUT HIS OWN COLOURS. A place's lights are added over all that stands in them, and his camp's fire made him pink: near him they are laid
## on the ground, under what stands (`_ground_fires`). By day a fire gives him a thin warm edge on the side that faces it (`fire`: where, world px; how far; how
## strong). STRUCK, he lights up only where the blade lands (`hit`: where, how wide, how much; warchief.gd flash_k), a quarter of him, two pictures long.
const OWN := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec4 fire = vec4(0.0);
uniform vec4 hit = vec4(0.0);
uniform vec4 bare = vec4(0.0);
uniform float calm = 1.0;
float there(vec2 uv, sampler2D pic) {
	return texelFetch(ink, ivec2(int(texture(pic, uv).r * 255.0 + 0.5), 0), 0).a;
}
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 own = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	// (a place's own light lies on him too, how bright it is, and a breath cooler than it (`calm` under 0): an evening's gold on an autumn hill made him all orange, and his hide no longer cold)
	vec4 c = own * vec4(mix(vec3(dot(tint.rgb, vec3(0.333))), tint.rgb, calm), tint.a);
	vec2 to = fire.xy - world;
	float far = length(to);
	if (c.a > 0.0 && fire.z > 0.0 && far < fire.z) {
		vec2 st = to / max(far, 1.0) * TEXTURE_PIXEL_SIZE;
		if (there(UV + st * 1.5, TEXTURE) < 0.5 || there(UV + st * 2.5, TEXTURE) < 0.5) {
			c.rgb = mix(c.rgb, vec3(1.0, 0.64, 0.26), 0.8 * fire.w * (1.0 - far / fire.z));
		}
	}
	// (OPEN: his pale hide is lit, cream over blue-grey, a bright rim to it; his turf is not. `bare`: how much; which side, -1, 0 both, 1; his middle; a wince)
	if (bare.x > 0.0 && c.a > 0.0 && own.b > own.r - 0.05 && own.g > 0.26 && (world.x - bare.z) * bare.y > -6.0) {
		c.rgb = min(mix(c.rgb, vec3(0.80, 0.87, 0.97), 0.2 * bare.x + 0.4 * bare.w) * (1.0 + 0.1 * bare.x), vec3(1.0));
	}
	if (hit.w > 0.0) {
		// (a torn burst, no disc: long and short rays; his own colours lit up, white only at its heart)
		vec2 q = (world - hit.xy) * vec2(1.0, 1.15);
		float a = atan(q.y, q.x) + hit.x * 0.13;
		float r = hit.z * (0.5 + 0.28 * abs(sin(a * 2.5)) + 0.22 * abs(sin(a * 4.0 + 1.3)));
		float k = length(q) / r;
		if (k < 1.0) {
			c.rgb = min(c.rgb * 1.75 + 0.1, vec3(1.0));
			c.rgb = mix(c.rgb, vec3(1.0, 0.97, 0.88), k < 0.42 ? hit.w : 0.0);
		}
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
static var _lists = null
static var _ink: Texture2D = null


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure he is drawn from (act1/warchief.gd figure_of; monsters.gd).
static func figure_of(figure: String) -> String:
	return DRAWN if CHIEF_ANEW and (figure == "warchief" or figure == "warchief8") else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


## (his pictures' places looked up in his list of colours, put on what shows him, and taken off it when it shows another figure)
static func dress(sprite: CanvasItem, art, list := "") -> void:
	var mine: bool = art != null and art.name == DRAWN
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine:
		sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.16))
		if not has:
			if _ink == null:
				_ink = load(INK)
			sprite.material = All.ink(_ink, OWN)
	elif has:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand and walk from the side he is seen from and the two beside it; his blows from the
## way he would be turned to for them, each only as its wait runs out; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.life < m.max_life * 0.07:
		m.art.want("die", here)
	if m.h2 != null and m.h2.act != null:
		return
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	var hero = m.mgr.hero
	if m.h2 == null or hero == null:
		return
	var Stoker = preload("res://scripts/stoker.gd")
	var sq: Vector2 = Stoker.FRAMES[Stoker.nearest_frame(hero.world - m.world)]["f"]
	var to: int = m.art.side_of(sq.x, sq.y)[0]
	if m._cd > 0.4 and not m.h2.cds.is_empty():
		return
	# (his swipes, from the way he would turn to; and the great move whose turn it is)
	var way: Vector2 = hero.world - m.world
	var straight: int = m.art.side_of(way.x, way.y)[0]
	m.art.want("attack", straight)
	m.art.want("swipe2", straight)
	if m.h2.fight == null:
		return
	var next: String = m.h2.fight.order[0].trim_prefix("warchief:")
	if next == "hill":
		m.art.want("hill", straight)
		m.art.want("roll", straight)
	elif next != "uproot":
		m.art.want(next, to)


## Each picture of a boss of this kind (monster.gd _show, by anew.gd).
static func shows(m, list: String, _i: int) -> void:
	dress(m._sprite, m.art, list)
	if CHIEF_ANEW:
		_him = m
		_by_fires(m)


## The lights of the place near him, laid on the ground; the nearest gives him his warm edge.
static func _by_fires(m) -> void:
	var look = m.mgr.perils.look if m.mgr != null and m.mgr.perils != null else null
	if look == null or m._sprite.material == null:
		return
	var at: Vector2 = m._sprite.global_position
	var best := 1e9
	var f := Vector4.ZERO
	for g in look._glow_nodes:
		if not is_instance_valid(g):
			continue
		var d: float = g.global_position.distance_to(at)
		if d > 700.0:
			continue
		if not g.has_meta("grounded") and look.flat_layer != null:
			g.set_meta("grounded", true)
			g.reparent(look.flat_layer, true)
			g.z_index = 0
			g.modulate = Color(1.0, 0.82, 0.5, g.modulate.a)
		if d < best and g.is_visible_in_tree():
			best = d
			f = Vector4(g.global_position.x, g.global_position.y, 260.0, minf(1.0, g.modulate.a * 3.0))
	m._sprite.material.set_shader_parameter("fire", f)
	m._sprite.material.set_shader_parameter("calm", -0.15 if look.get("anew") != null and look.anew.has_method("camp_pieces") else 1.0)


## Struck just now by a blow (warchief.gd flash_k): where the blade lands on him.
static func struck(m) -> void:
	if m._sprite.material == null or not m._sprite.material.has_meta("clips"):
		return
	var h := Vector4.ZERO
	if m._flash > 0.0 and m.struck_t < 0.067 and m.mgr.hero != null and not (m.h2 != null and m.h2.has_method("turf_took") and m.h2.turf_took() == "turf"):
		var to: Vector2 = m.mgr.hero.global_position - m.global_position
		h = Vector4(m.global_position.x, m.global_position.y - 62.0, 44.0, 0.8)
		h.x += clampf(to.x, -58.0, 58.0)
		h.y += clampf(to.y, -46.0, 34.0)
	m._sprite.material.set_shader_parameter("hit", h)


## He stands open: his hide lit (`side`: only that half of him, -1 left on the screen, 1 right, 0 all); struck so, he WINCES: a jolt away from the blow and back.
static func bare(m, on: bool, side: float, since: float, from: Vector2) -> void:
	if m._sprite == null or m._sprite.material == null or not m._sprite.material.has_meta("clips"):
		return
	var was: float = m._sprite.get_meta("bare", 0.0)
	var now: float = move_toward(was, 1.0 if on else 0.0, 0.14)
	m._sprite.set_meta("bare", now)
	if on:
		m._sprite.set_meta("bare_side", side)
	var w: float = maxf(0.0, 1.0 - since / 0.2)
	m._sprite.material.set_shader_parameter("bare", Vector4(now, m._sprite.get_meta("bare_side", 0.0), m._sprite.global_position.x, w))
	var d := Vector2(from.x - from.y, (from.x + from.y) * 0.5).normalized()
	m.tug = (d * 11.0 * sin(minf(1.0, since / 0.22) * PI)).round() if since < 0.22 else Vector2.ZERO


static var _him = null
static var _up := 0.0


## (from, to, seconds of the move; how high he is then, his antlers and all, world px)
const TALL := {"slam": [0.36, 0.98, 400.0], "rush": [1.5, 1.8, 282.0]}


## HIS FACE STAYS IN THE PICTURE while he is in the air or at his full height: how far up it goes with him (the hero lower in it, never down to the buttons), as much as his
## head needs from where he stands, and gently back. Nothing for one far from him.
static func look_up(h, dt: float) -> float:
	if not CHIEF_ANEW:
		return 0.0
	var need := 0.0
	var pace := 150.0
	if _him != null and is_instance_valid(_him) and not _him.dead and _him.get("cine") == null and h.world.distance_to(_him.world) < 9.0:
		var low: float = (h.global_position.y - 24.0 - h.get_viewport_rect().size.y / 2.0) - _him.global_position.y
		# (as he only stands over the hero, near: his antlers and his name under the screen's edge, slowly)
		if h.world.distance_to(_him.world) < 5.0:
			need = clampf(low + 262.0, 0.0, 120.0)
		if TALL.has(_him._list) and _him.h2 != null and _him.h2.act != null:
			var t: float = _him.h2.act["t"]
			var T: Array = TALL[_him._list]
			pace = 420.0
			if t > float(T[0]) and t < float(T[1]):
				need = maxf(need, clampf(low + float(T[2]), 0.0, 165.0))
				pace = 760.0
	_up = move_toward(_up, need, dt * pace)
	return _up
