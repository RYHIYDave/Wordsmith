## HE CARRIES HIS OWN LIGHT, AND THE EYE GOES NEARER (behind WSBOSS_ANEW, wsboss_anew.gd): the ring of his staff, or the word he has just spoken, lights his face, his beard, his
## shoulders, the boar's tusks and bristles in that word's colour, with a cold rim from the other side; at a meld the two words light him and his shade from below. The light the hero came
## down in sinks to a glow as he comes in. The camera stands a quarter closer and looks a third of the way toward him.
extends RefCounted

const B := preload("res://scripts/act3/ws_anew_base.gd")
const EMBER := Color(1.0, 0.36, 0.6)
const COLD := Color(0.42, 0.52, 0.86)
const NEAR := 1.25
## (on foot a little further off and higher: his shade is three men high, and its face stays in the picture, under his name)
const NEAR_FOOT := 1.1
## (his picture: ws' own part of anew.gd's shader; `lamp`, `lamp2` canvas; what of him looks at them, in five flat steps, and the edge that looks at them)
const LIT := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 lamp = vec2(0.0);
uniform vec4 key = vec4(1.0, 0.56, 0.22, 0.0);
uniform vec2 lamp2 = vec2(0.0);
uniform vec4 key2 = vec4(0.0);
uniform vec4 cold = vec4(0.44, 0.55, 0.95, 0.0);
uniform float far = 165.0;
uniform vec2 struck_at = vec2(-9999.0);
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	// (struck, he flashes where the blow lands, a third of him at most: not all his wool at every arrow)
	float landed = 1.0 - smoothstep(0.7, 1.0, length((world - struck_at) / vec2(27.0, 30.0)));
	c *= vec4(min(tint.rgb, vec3(1.0)) + max(tint.rgb - 1.0, vec3(0.0)) * landed, tint.a);
	if (c.a > 0.3) {
		vec2 px = TEXTURE_PIXEL_SIZE;
		float lum = dot(c.rgb, vec3(0.3, 0.5, 0.2));
		float side = lamp.x >= world.x ? -px.x : px.x;
		if (texture(TEXTURE, UV + vec2(side, 0.0)).r < 0.002 || texture(TEXTURE, UV - vec2(0.0, px.y)).r < 0.002) c.rgb = mix(c.rgb, cold.rgb, cold.a);
		c.rgb = c.rgb * 1.04 + vec3(0.02, 0.018, 0.035) * step(0.04, lum + 0.03);
		for (int i = 0; i < 2; i++) {
			vec4 k = i == 0 ? key : key2;
			vec2 d = (i == 0 ? lamp : lamp2) - world;
			float l = floor(clamp(1.2 - length(d) / far, 0.0, 1.0) * 5.0 + 0.5) / 5.0 * k.a;
			if (l < 0.01) continue;
			c.rgb += k.rgb * l * (0.05 + 0.62 * lum) * (1.0 - 0.45 * lum);
			bool e = abs(d.x) > abs(d.y) * 0.6 && texture(TEXTURE, UV + vec2(sign(d.x) * px.x, 0.0)).r < 0.002 || abs(d.y) > abs(d.x) * 0.6 && texture(TEXTURE, UV + vec2(0.0, sign(d.y) * px.y)).r < 0.002;
			if (e) c.rgb = mix(c.rgb, k.rgb * 0.95 + 0.05, min(0.8, l * 1.2));
		}
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a * landed), c.a);
}
"""
const ACT := {"power": "power", "flame": "fire", "frost": "frost", "lightning": "lightning", "poison": "poison"}


## The two lamps on him now: [where (his own room, or canvas from his floor point), colour] each; the second null in the saddle. `at` his stone.
static func lamps(m, at: Vector2) -> Array:
	var id := ""
	var t := 0.0
	if m.h2 != null and m.h2.act != null:
		id = m.h2._id().trim_prefix("wsboss:")
		t = float(m.h2.act["t"])
	var one := [at, Color(EMBER, 0.14)]
	# (a bolt of his storm just come down: for that moment its light is on the side of him that looks at it, and on his shade)
	var AF = load("res://scripts/act3/ws_anew_floor.gd")
	if Engine.get_process_frames() - int(AF.lit[2]) < 2 and float(AF.lit[1]) > 0.0:
		return [[((AF.lit[0] as Vector2) - load("res://scripts/act3/ws_anew_kit.gd").at(m.world)).limit_length(84.0), Color(0.95, 0.94, 1.0, 2.4 * float(AF.lit[1]))], null]
	if ACT.has(id):
		var k := smoothstep(0.15, 0.55, t) * (1.0 - smoothstep(1.9 if id != "power" else 2.9, 2.6 if id != "power" else 3.4, t))
		one[1] = Color(EMBER.lerp(B.LIGHT[ACT[id]], k), 0.14 + 0.42 * k)
	elif id == "meld":
		var P = preload("res://scripts/act3/ws_anew_paint.gd")
		var M: Dictionary = P.AR.MELD
		var name: String = m.h2.meld_of()
		if name != "":
			var L: Array = P.WS.D()["melds"][name]["words"]
			var mine := str(L[1] if str(L[0]) == "power" else L[0])
			var its := "power" if str(L[0]) == "power" else str(L[1])
			var out := 1.0 - smoothstep(float(M["slam"]) + 0.2, float(M["slam"]) + 0.9, t)
			# (the two words themselves light him and his shade: his from his open hand, the other from its fist; at each blow both flare; made one, it hangs over them)
			var F = P.Forge
			var b: Array = F.blows(t)
			# (struck together the two words stand close by them both: each gives less, or he and his shade are bleached)
			var flare: float = -0.75 * exp(-float(b[1]) * 5.0) if int(b[0]) > 0 else 0.0
			if t >= float(M["one"]) and t < float(M["slam"]):
				var q: Vector2 = F.one(m, t) - P.K.at(m.world)
				return [[q + Vector2(-90, 20), Color(B.LIGHT[mine], 1.5 + flare)], [q + Vector2(90, 20), Color(B.LIGHT[its], 1.5 + flare)]]
			if t >= float(M["slam"]):
				one[1] = Color(EMBER.lerp(B.LIGHT[mine], out), 1.2 + 0.7 * out)
				return [one, [at, Color(B.LIGHT[its], 1.9 * out)]]
			var on := smoothstep(float(M["write"][0]), float(M["write"][0]) + 0.16, t)
			return [[(at as Vector2).lerp(F.his(m, t) - P.K.at(m.world), on), Color(EMBER.lerp(B.LIGHT[mine], on), 1.3 + flare)], [F.its(m, t) - P.K.at(m.world), Color(B.LIGHT[its], (1.3 + flare) * smoothstep(float(M["its"][0]), float(M["its"][1]) - 0.1, t))]]
	elif id == "death":
		one[1] = Color(EMBER.lerp(B.LIGHT["pink"], smoothstep(0.2, 0.9, t)), 1.6)
	return [one, null]


static func light(mat: ShaderMaterial, foot: Vector2, L: Array, struck_at := Vector2(-9999, -9999)) -> void:
	mat.set_shader_parameter("struck_at", struck_at)
	mat.set_shader_parameter("lamp", foot + L[0][0])
	mat.set_shader_parameter("key", L[0][1])
	mat.set_shader_parameter("lamp2", foot + (L[1][0] if L[1] != null else Vector2.ZERO))
	mat.set_shader_parameter("key2", L[1][1] if L[1] != null else Color(0, 0, 0, 0))


## Each step of his fight: the camera.
static func eye(m, hero, dt: float) -> void:
	var cam = hero._cam
	if cam == null or (m != null and m.cine != null):
		return
	if not m.has_meta("eye"):
		# (however it ends, the camera is given back)
		m.set_meta("eye", true)
		m.tree_exiting.connect(func() -> void:
			if is_instance_valid(hero) and hero._cam != null and not m.dead:
				hero.lean = Vector2.ZERO
				hero._cam.zoom = Vector2.ONE)
	var k := 1.0 - exp(-dt * 2.2)
	var d: Vector2 = m.global_position - hero.global_position
	# (on foot, the hero far under him on the picture: a little further off, that the shade over him keeps its head)
	var z := lerpf(cam.zoom.x, NEAR if m.h2.in_saddle() else lerpf(NEAR_FOOT, 1.0, clampf((-d.y - 50.0) / 50.0, 0.0, 1.0)), k)
	cam.zoom = Vector2(z, z)
	var to := Vector2(clampf(d.x * 0.36, -150.0, 150.0), clampf(d.y * 0.36 - 16.0, -130.0, 60.0) if m.h2.in_saddle() else clampf(d.y * 0.55 - 74.0, -156.0, 30.0))
	# (however far off he fights, the hero stays in the picture whole: his feet a hand over its lower edge, his head under its upper; game pixels, two of the picture's dots each)
	var half: Vector2 = hero.get_viewport_rect().size / (4.0 * z)
	to = Vector2(clampf(to.x, 24.0 - half.x, half.x - 24.0), clampf(to.y, 14.0 - half.y, half.y - 42.0))
	hero.lean = hero.lean.lerp(to, k)


## He is gone: the camera goes back, and the light comes down again.
static func leave(m) -> void:
	var hero = m.mgr.perils.hero
	if hero == null:
		return
	var tw: Tween = hero.create_tween().set_parallel(true)
	tw.tween_property(hero, "lean", Vector2.ZERO, 1.6).set_trans(Tween.TRANS_SINE)
	if hero._cam != null:
		tw.tween_property(hero._cam, "zoom", Vector2.ONE, 1.6).set_trans(Tween.TRANS_SINE)
	for q in _shaft:
		if is_instance_valid(q):
			tw.tween_property(q, "self_modulate:a", 1.0, 1.6)


## The light he came down in, sunk to a glow (`k` 0), or back again (1).
static var _shaft := []
static var _shaft_of = null


static func shaft(m, k: float) -> void:
	var look = m.mgr.perils.look
	# (the last hall painted anew cuts its own day off: last_hall.gd)
	if look == null or look.anew != null:
		return
	if not is_same(_shaft_of, look):
		_shaft_of = look
		_shaft = []
		# (its pictures come and go by themselves: this lies over that)
		var i := 0
		for run in look.data["ground"]:
			for e in run["list"]:
				if e is Dictionary and (e["f"] as Array).has("5") and i < look._g_node.size() and look._g_node[i] != null:
					_shaft.append(look._g_node[i])
				i += 1
		for q in range(look._glow_nodes.size()):
			if str(look.data["glows"][q][0]) == "6":
				_shaft.append(look._glow_nodes[q])
	for q in _shaft:
		if is_instance_valid(q):
			q.self_modulate.a = lerpf(q.self_modulate.a, k, 0.05)
