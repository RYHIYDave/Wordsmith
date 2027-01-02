## THE TROLL CHIEFTAIN PAINTED ANEW (floor 9's side boss): the switch, his pictures, their list of colours. OFF till the owner's yes; `--chiefanew=1` turns
## it on for a run (anew.gd flags). His painter and his moves: src/art/chief_anew.ts, _moves.ts (baked by tools/chief_anew_bake.ts); his arrival's pictures:
## chief_anew_scene.ts (tools/bake_side_arrivals_acts.ts); what he does to the ground: act1/chief_anew_marks.gd. His rules, their times, reaches and numbers
## are act1/warchief.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var CHIEF_ANEW: bool = preload("res://scripts/late_flags.gd").of("chief_anew", "CHIEF_ANEW", false)
## HIS END: he lies down again and is a hill, in his own colours, and stays (act1/chief_anew_end.gd).
## (the hero's word on it waits so long, seconds from the last blow)
const END_QUIET := 8.0

const DRAWN := "chief_anew"
const LISTS := "res://assets/monsters/chief_anew_lists.json"
const INK := "res://assets/monsters/chief_anew_ink.png"
## The top of him as he stands, game pixels from the floor (his antlers' tips): over it go his bar and the signs of his words. Higher in some moves.
const TOP := 104.0
const HIGH := {"slam": 80.0, "rush": 4.0, "hill": -14.0, "roll": -14.0, "dazed": -20.0, "uproot": 60.0, "uproot2": 60.0, "meal": -22.0, "meal2": -22.0, "winded": 0.0, "fury": 30.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 450
## NO LIGHT LIES ON HIM BUT HIS OWN COLOURS. A place's lights are added over all that stands in them, and his camp's fire made him pink: near him they are laid
## on the ground, under what stands (`_ground_fires`). By day a fire gives him a thin warm edge on the side that faces it (`fire`: where, world px; how far; how
## strong). STRUCK on his bare hide, only the limb the blade reached is lit, one tone lighter, two pictures long (`limb`, `limb2`: its three points, world px; `thick`:
## how far round them, 0 none; warchief.gd flash_k; where his limbs are on each picture: chief_anew_limbs.json).
const OWN := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec4 fire = vec4(0.0);
uniform vec4 limb = vec4(0.0);
uniform vec2 limb2 = vec2(0.0);
uniform float thick = 0.0;
uniform vec4 bare = vec4(0.0);
uniform float calm = 1.0;
float there(vec2 uv, sampler2D pic) {
	return texelFetch(ink, ivec2(int(texture(pic, uv).r * 255.0 + 0.5), 0), 0).a;
}
float off(vec2 p, vec2 a, vec2 b) {
	vec2 d = b - a;
	return length(p - a - d * clamp(dot(p - a, d) / max(dot(d, d), 1.0), 0.0, 1.0));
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
	bool hide = c.a > 0.0 && own.b > own.r - 0.05 && own.g > 0.2;
	// (OPEN: his pale hide is a little lighter, his turf is not. `bare`: how much; which side, -1, 0 both, 1; his middle)
	if (bare.x > 0.0 && hide && own.g > 0.26 && (world.x - bare.z) * bare.y > -6.0) {
		c.rgb = mix(c.rgb, vec3(0.80, 0.87, 0.97), 0.12 * bare.x);
	}
	if (thick > 0.0 && hide && min(off(world, limb.xy, limb.zw), off(world, limb.zw, limb2)) < thick) {
		c.rgb = min(c.rgb * 1.22 + 0.035, vec3(1.0));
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
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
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
		m.art.want("endown", here)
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


const LIMBS := "res://assets/monsters/chief_anew_limbs.json"
## (his parts in it, three points each: how far round them his hide reaches, dots)
const THICK := [27.0, 27.0, 24.0, 24.0, 30.0, 44.0]
static var _limbs: Array = []


## Where on his picture shown now his part `k` is (its three points; 6: only the tip of his left antler), dots from the floor point under him.
static func limb(m, k: int) -> PackedVector2Array:
	if _limbs.is_empty():
		_limbs = JSON.parse_string(preload("res://scripts/ink.gd").words(LIMBS))
	var side: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	var n: int = m.art.count(side, m._list)
	if n == 0:
		side = 0
		n = m.art.count(0, m._list)
	var i := int(m._anim_t * m.art.fps(m._list))
	i = i % n if m._list in ["idle", "walk", "roll"] else mini(i, n - 1)
	var q: Array = _limbs[int(m.art._lists[side][m.art._names[m._list]][i])]
	var out := PackedVector2Array()
	for j in (3 if k < 6 else 1):
		out.append(Vector2(q[k * 6 + j * 2], q[k * 6 + j * 2 + 1]))
	return out


## Struck just now by a blow (warchief.gd flash_k): the limb of his nearest the blade is a tone lighter, while it lands. Nothing for one lost in his turf.
static func struck(m) -> void:
	if m._sprite.material == null or not m._sprite.material.has_meta("clips"):
		return
	var on: bool = m._flash > 0.0 and m.struck_t < 0.067 and m.mgr.hero != null and not m.dead and not (m.h2 != null and m.h2.has_method("turf_took") and m.h2.turf_took() == "turf")
	if not on:
		m._sprite.material.set_shader_parameter("thick", 0.0)
		m._sprite.remove_meta("limb")
		return
	var foot: Vector2 = m._sprite.global_position
	if not m._sprite.has_meta("limb"):
		# (where the blade is: over the hero, at the height of his breast)
		var blade: Vector2 = m.mgr.hero.global_position + Vector2(0.0, -34.0) - foot
		var best := INF
		for k in 6:
			var q := limb(m, k)
			for s in 2:
				# (his trunk only if no limb is near)
				var d := Geometry2D.get_closest_point_to_segment(blade, q[s], q[s + 1]).distance_to(blade) + (26.0 if k == 5 else 0.0)
				if d < best:
					best = d
					m._sprite.set_meta("limb", k)
	var k: int = m._sprite.get_meta("limb")
	var p := limb(m, k)
	m._sprite.material.set_shader_parameter("limb", Vector4(p[0].x + foot.x, p[0].y + foot.y, p[1].x + foot.x, p[1].y + foot.y))
	m._sprite.material.set_shader_parameter("limb2", p[2] + foot)
	m._sprite.material.set_shader_parameter("thick", THICK[k])


## He stands open: his hide a little lighter (`side`: only that half of him, -1 left on the screen, 1 right, 0 all); struck so, he WINCES: a jolt away from the blow and back.
static func bare(m, on: bool, side: float, since: float, from: Vector2) -> void:
	if m._sprite == null or m._sprite.material == null or not m._sprite.material.has_meta("clips"):
		return
	var was: float = m._sprite.get_meta("bare", 0.0)
	var now: float = move_toward(was, 1.0 if on else 0.0, 0.14)
	m._sprite.set_meta("bare", now)
	if on:
		m._sprite.set_meta("bare_side", side)
	m._sprite.material.set_shader_parameter("bare", Vector4(now, m._sprite.get_meta("bare_side", 0.0), m._sprite.global_position.x, 0.0))
	var d := Vector2(from.x - from.y, (from.x + from.y) * 0.5).normalized()
	m.tug = (d * 11.0 * sin(minf(1.0, since / 0.22) * PI)).round() if since < 0.22 else Vector2.ZERO


static var _him = null
static var _up := 0.0


## (from, to, seconds of the move; how high he is then, his antlers and all, world px)
const TALL := {"slam": [0.36, 0.98, 400.0], "rush": [1.5, 1.8, 282.0]}


## HE IS IN THE PICTURE WHOLE, his antlers and the tree over his head too, wherever the hero stands: the picture goes up with him as far as his height needs (the hero lower in it,
## never down to the buttons: LIFT), and where that is not enough it goes back (never more than BACK), and gently home. Nothing while he sleeps, and for one far from him.
const LIFT := 190.0
const BACK := 0.76
## (the trolls' city, before he is up: so far back does the picture stand)
const SEES := 0.8
## (and as he fights it goes up by so much for the face of the great head)
const LOOKS_ON := 96.0
static func look_up(h, dt: float) -> float:
	if not CHIEF_ANEW:
		return 0.0
	var need := 0.0
	var pace := 150.0
	if _him != null and is_instance_valid(_him) and not _him.dead and _him.get("cine") == null and _him.state != "sleep" and not _him.waits and h.world.distance_to(_him.world) < 14.0:
		var half: Vector2 = h.get_viewport_rect().size / 2.0
		# (how far his feet are over the picture's upper edge, as it stands with the hero in its middle)
		var low: float = (h.global_position.y - 24.0 - half.y) - _him.global_position.y
		var tall := 262.0
		if _him._list in ["uproot", "uproot2"]:
			tall = 340.0
			pace = 300.0
		if TALL.has(_him._list) and _him.h2 != null and _him.h2.act != null:
			var t: float = _him.h2.act["t"]
			var T: Array = TALL[_him._list]
			pace = 420.0
			if t > float(T[0]) and t < float(T[1]):
				tall = float(T[2])
				pace = 760.0
		need = clampf(low + tall, 0.0, LIFT)
		var over: float = maxf(low + tall - LIFT, 0.0)
		# (THE TROLLS' CITY: the head of stone looks on, its face in the picture, while he is not below the hero)
		var place = _him.mgr.perils.look.anew if _him.mgr.perils != null and _him.mgr.perils.look != null else null
		if place != null and place.has_method("great_head") and _him.global_position.y < h.global_position.y + 30.0:
			need = maxf(need, clampf(h.global_position.y - 24.0 - half.y - place.great_head().y - 70.0, 0.0, LOOKS_ON))
		var beside: float = maxf(absf(_him.global_position.x - h.global_position.x) + 150.0 - half.x, 0.0)
		if over > 0.0 or beside > 0.0:
			h.look_zoom_want = maxf(BACK, minf(half.y / (half.y + over), half.x / (half.x + beside)))
	elif _him != null and is_instance_valid(_him) and not _him.dead and _him.state == "sleep" and h.world.distance_to(_him.world) < 13.0 and _him.mgr.perils.look != null and _him.mgr.perils.look.anew != null and _him.mgr.perils.look.anew.has_method("great_head"):
		# (THE TROLLS' CITY, the first sight of it: he lies there as a hill, and over him the head of stone, whole)
		var half: Vector2 = h.get_viewport_rect().size / 2.0
		h.look_zoom_want = SEES
		need = clampf((h.global_position.y - 24.0 - half.y / SEES) - _him.mgr.perils.look.anew.great_head().y, 0.0, LIFT)
	_up = move_toward(_up, need, dt * pace)
	return _up
