## WHAT HIS FIGHT DOES TO HIS HALL (censor_anew.gd, off): shows what act2/censor_light.gd says of the light. It is the hall of marble faces' (faces_anew.gd,
## floor 15 painted anew, main.gd `prison_anew`): what of it is asked for is asked for by name, and in a hall that has none of it (today's library) only
## what he himself looks like is done. It harms nobody and changes no rule.
##   A SHAFT STRUCK OUT: its strip goes off the floor, hair by hair; the last, and the other windows run black and it is dark.
##   IN THE GROUND'S OWN SHADER, and that of what stands (`_teach`): the dark; the faces' beams, in whose strips every dot has the tone it has by day; the
##     Hush's grey, and the lee of each bust where the colour stays; the flood, but where it is dry.
##   AS HE DIES the day comes back, every struck face is clean, and he comes off in flakes (`FLAKED`).
##   GONE, he is his own edge alone, and that only where the hero's light falls on it (`EDGE`).
extends Node

const Light := preload("res://scripts/act2/censor_light.gd")
const Marks := preload("res://scripts/act2/censor_fight_marks.gd")
const Anew := preload("res://scripts/censor_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const INK := "res://assets/monsters/censor_anew_ink.png"
const NIGHT := Color(0.5, 0.55, 0.78)
var m
var _whole: Image = null
var _gone := [0.0, 0.0, 0.0, 0.0, 0.0]
var _ink: Array = []
var _panes_left: Array = []
var _next := 0.0
var _taught := {}
var _mats: Array = []
var _shade0 = null
var _light0 = null
var _ghost: Sprite2D
var _flaked: ShaderMaterial
var _panes_were := {}
var _day_back := false
var _told := false

const KNOWS := """
uniform float cdark = 0.0;
uniform vec3 cnight = vec3(0.5, 0.55, 0.78);
uniform vec4 cbeam[3];
uniform vec3 cwide[3];
uniform vec4 cgrey = vec4(0.0);
uniform vec3 clee[4];
uniform vec4 cflood = vec4(0.0);
float c_lit(vec2 f) {
	float o = 0.0;
	if (f.x < 20.0 || f.x > 46.0 || f.y < 19.0 || f.y > 44.0) return 0.0;
	for (int i = 0; i < 3; i++) {
		if (cwide[i].z <= 0.0) continue;
		vec2 d = f - cbeam[i].xy;
		float u = dot(d, cbeam[i].zw);
		float v = abs(d.x * cbeam[i].w - d.y * cbeam[i].z);
		if (u > 0.2 && u < 17.0 && v < mix(cwide[i].x, cwide[i].y, u / 17.0) * cwide[i].z) o = 1.0;
	}
	return o;
}
vec3 c_look(vec3 c, vec2 f, float day, float beam, float floor_) {
	if (floor_ > 0.5 && cflood.w > 0.0 && beam < 0.5 && day < 0.5) {
		vec2 d = f - cflood.xy;
		float r = length(d);
		if (r < cflood.z && r > (1.0 - cflood.w) * cflood.z && f.x > 20.0 && f.x < 46.0 && f.y > 19.0 && f.y < 44.0) {
			// (wet and still running: short bright creases round about him, broken, no two rows alike)
			float crease = r * 1.6 - TIME * 0.7;
			float n1 = fract(sin(floor(crease) * 91.7) * 4375.85);
			float len = fract(atan(d.y, d.x) * r * 0.42 + n1 * 7.0 + TIME * 0.05);
			float bend = 0.5 + 0.22 * sin(atan(d.y, d.x) * 9.0 + n1 * 20.0);
			float off = abs(fract(crease) - bend);
			float on = step(len, 0.16 + 0.22 * n1);
			return on > 0.5 && off < 0.035 ? vec3(0.42, 0.5, 0.64) : (on > 0.5 && off < 0.12 ? vec3(0.06, 0.08, 0.15) : vec3(0.022, 0.026, 0.055));
		}
	}
	c *= mix(vec3(1.0), cnight, cdark * (1.0 - max(beam, day * 0.8)));
	if (beam > 0.5) c *= vec3(1.12, 1.04, 0.86);
	if (cgrey.w > 0.0) {
		vec2 d = f - cgrey.xy;
		float r = length(d);
		if (r < cgrey.z) {
			float keep = 0.0;
			for (int i = 0; i < 4; i++) {
				if (clee[i].z > 0.0 && r > clee[i].y && r < clee[i].y + 4.5 && abs(sin((atan(d.y, d.x) - clee[i].x) * 0.5)) < clee[i].z * 0.5) keep = 1.0;
			}
			c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.86, 0.87), cgrey.w * (1.0 - keep));
		}
	}
	return c;
}
"""
const FLAKED := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 foot = vec2(0.0);
uniform float gone = 0.0;
uniform float dry = 0.0;
void fragment() {
	if (cut_off(world)) discard;
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	vec2 at = world - foot;
	// (in plates, no two alike: he cracks along their edges, then they are gone from the head down)
	vec2 g = at / vec2(17.0, 21.0), cell = floor(g), mine = cell;
	float d1 = 9.0, d2 = 9.0;
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 k = cell + vec2(float(x), float(y));
		vec2 o = k + fract(sin(vec2(dot(k, vec2(127.1, 311.7)), dot(k, vec2(269.5, 183.3)))) * 43758.5453);
		float d = distance(g, o);
		if (d < d1) { d2 = d1; d1 = d; mine = k; } else if (d < d2) d2 = d;
	}
	float r = fract(sin(dot(mine, vec2(12.9898, 78.233))) * 43758.5453);
	float high = clamp(-(mine.y * 21.0 + 10.0) / 142.0, 0.0, 1.0);
	if (gone * 1.25 > (1.0 - high) + 0.22 * r) discard;
	c.rgb = mix(c.rgb, mix(vec3(dot(c.rgb, vec3(0.33))), c.rgb, 0.7) + 0.05 + 0.05 * r, dry);
	// (the cracks run down him from the head: a fine line, its lower lip in the light)
	float edge = d2 - d1;
	if (dry * 1.5 - 0.5 * (1.0 - high) > 0.4 * r) c.rgb = edge < 0.055 ? vec3(0.02, 0.022, 0.04) : (edge < 0.1 && g.y > mine.y + 0.5 ? mix(c.rgb, vec3(0.72, 0.68, 0.58), 0.55) : c.rgb);
	COLOR = c * tint;
}
"""
const EDGE := """
uniform vec2 hero = vec2(0.0);
void fragment() {
	vec2 px = TEXTURE_PIXEL_SIZE * 1.0;
	float here = step(0.002, texture(TEXTURE, UV).r);
	vec2 to = normalize(hero - world);
	float past = step(0.002, texture(TEXTURE, UV + to * px * 2.0).r);
	float k = clamp(1.0 - distance(hero, world) / 290.0, 0.0, 1.0);
	COLOR = vec4(0.42, 0.93, 1.0, here * (1.0 - past) * min(1.0, k * 1.5) * 0.85);
}
"""


func _place():
	var main = m.mgr.main if m.mgr != null else null
	var P = main.get("prison_anew") if main != null else null
	return P if P != null and is_instance_valid(P) and P.get("_sun_img") != null and P.get("_panes") != null and P.get("_all_mats") != null else null


## THE GROUND AND WHAT STANDS LEARN OF IT: a few lines more in their shaders (once, as he comes into the world: nobody waits for it in the fight).
func _teach(P) -> void:
	for M in P._all_mats:
		if _taught.has(M.get_instance_id()):
			continue
		_taught[M.get_instance_id()] = true
		var c: String = M.shader.code
		if c.contains("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);") and c.contains("vec2 f = vec2(w.x / 32.0"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);", """
	float beam = c_lit(f);
	int own = n;
	int tt = (n - 1) % 9;
	bool sun_ = sunny(f);
	bool flat_ = n > 0 && (n - tt - 1 == int(rows.x) || n - tt - 1 == int(rows.z) - 1);
	if (beam > 0.5 && n > 0 && tt < 5) n += min(4, 8 - tt);
	// (the day that came by the other windows is baked into the numbers: it goes with the rest)
	vec3 got = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (n == own && (n - 1) % 9 >= 5 && !sun_ && beam < 0.5) got = mix(got, texelFetch(tones, ivec2(shaded(n), 0), 0).rgb, cdark);
	COLOR = n == 0 ? vec4(0.0) : vec4(c_look(got, f, flat_ && sun_ ? 1.0 : 0.0, beam, 1.0), 1.0);""")
			_mats.append(M)
		elif c.contains("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);") and c.contains("deep"):
			c = c.replace("void vertex()", KNOWS + "void vertex()")
			c = c.replace("COLOR = vec4(texelFetch(tones, ivec2(n, row), 0).rgb, a);", """vec2 g = vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5;
	COLOR = vec4(row == 1 ? texelFetch(tones, ivec2(n, row), 0).rgb : c_look(mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2((n - 1) % 9 >= 5 ? shaded(n) : n, 0), 0).rgb, cdark), g, 0.0, 0.0, 0.0), a);""")
			_mats.append(M)
		else:
			continue
		M.shader.code = c
	for d in P._deep:
		var c: String = d.material.shader.code
		if not c.contains("cdark"):
			c = c.replace("void vertex()", "uniform float cdark = 0.0;\nvoid vertex()").replace("ivec2(n, 0), 0).rgb, 1.0);", "ivec2(n, 0), 0).rgb * (1.0 - 0.45 * cdark), 1.0);")
			d.material.shader.code = c
			_mats.append(d.material)


func _tell(L) -> void:
	var bm := PackedVector4Array()
	var bw := PackedVector3Array()
	for i in 3:
		if i < L.beams.size():
			var b: Dictionary = L.beams[i]
			var g: Vector2 = Light.GROUPS[int(b["g"])][0]
			bm.append(Vector4(g.x, g.y, b["dir"].x, b["dir"].y))
			bw.append(Vector3(Light.BEAM["near"], Light.BEAM["far"], Light.opened(b)))
		else:
			bm.append(Vector4.ZERO)
			bw.append(Vector3.ZERO)
	var gr := Vector4.ZERO
	var lees := PackedVector3Array()
	if not L.grey.is_empty():
		gr = Vector4(L.grey["at"].x, L.grey["at"].y, L.grey["r"], L.grey["k"])
		# (of the four groups nearest the hero)
		var near := range(Light.GROUPS.size())
		var h: Vector2 = m.mgr.hero.world
		near.sort_custom(func(a, b): return h.distance_squared_to(Light.GROUPS[a][0]) < h.distance_squared_to(Light.GROUPS[b][0]))
		for i in 4:
			var d: Vector2 = Light.GROUPS[near[i]][0] - L.grey["at"]
			lees.append(Vector3(d.angle(), d.length(), minf(0.9, 2.1 / maxf(1.0, d.length()))))
	while lees.size() < 4:
		lees.append(Vector3.ZERO)
	var fl := Vector4.ZERO
	if not L.flood.is_empty():
		fl = Vector4(L.flood["at"].x, L.flood["at"].y, L.flood["r"], L.flood["k"])
	for M in _mats:
		M.set_shader_parameter("cdark", L.dark)
		M.set_shader_parameter("cbeam", bm)
		M.set_shader_parameter("cwide", bw)
		M.set_shader_parameter("cgrey", gr)
		M.set_shader_parameter("clee", lees)
		M.set_shader_parameter("cflood", fl)


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	if m.h2 == null or m.h2.get("light") == null:
		return
	var L = m.h2.light
	if m.dead and float(L.over) >= 0.0:
		L.over += dt
		L.step(dt, m.world, false)
		if float(L.over) > 1.6:
			L.beams = []
	_self(L)
	var P = _place()
	if P == null:
		return
	_teach(P)
	if _shade0 == null:
		_shade0 = P.in_shade
		_light0 = P.in_light
	P.in_shade = (_shade0 as Color).lerp((_shade0 as Color) * NIGHT.lerp(Color.WHITE, 0.45), L.dark)
	_tell(L)
	if m.dead:
		_day(P, L, dt)
		return
	_strips(P, L, dt)
	if L.night:
		if _panes_were.is_empty():
			for q in P._panes:
				_panes_were[q["q"][0]] = float(q["k"])
			_panes_left = P._panes.filter(func(q): return float(q["k"]) <= 0.0 and q["mid"].distance_to(m.world) < 24.0)
			_panes_left.sort_custom(func(a, b): return a["mid"].distance_squared_to(m.world) < b["mid"].distance_squared_to(m.world))
			_panes_left = _panes_left.slice(0, 8)
		_next -= dt
		if _next <= 0.0 and not _panes_left.is_empty():
			_next = 0.35
			_panes_left.pop_front()["k"] = 0.01


## The strips of the day on the floor: those of shafts struck out go, a hair of the brush at a time.
func _strips(P, L, dt: float) -> void:
	var was: Array = _gone.duplicate()
	for i in Light.SHAFTS:
		_gone[i] = move_toward(_gone[i], 1.0 - float(L.shafts[i]), dt / 0.4)
	if was == _gone:
		return
	if _whole == null:
		_whole = P._sun_img.duplicate()
	_draw_strips(P)


func _draw_strips(P) -> void:
	var W: int = _whole.get_width()
	var H: int = _whole.get_height()
	var img: Image = _whole.duplicate()
	for i in Light.SHAFTS:
		if _gone[i] <= 0.0:
			continue
		var x0 := int(W * float(i) / Light.SHAFTS)
		var x1 := int(W * float(i + 1) / Light.SHAFTS)
		for y in range(0, H, 3):
			var hair := fposmod(sin(y * 12.9898 + i) * 43758.5453, 1.0)
			var run := int((x1 - x0) * clampf(_gone[i] * 1.5 - 0.5 * hair, 0.0, 1.0)) if _gone[i] < 1.0 else x1 - x0
			if run > 0:
				img.fill_rect(Rect2i(x0, y, run, mini(3, H - y)), Color(0, 0, 0))
	P._sun_img = img
	(P._sun_pic as ImageTexture).update(img)


## IT IS DAY AGAIN: the ink lets go of everything.
func _day(P, L, dt: float) -> void:
	var t: float = L.over
	if not _told and t > 0.5:
		_told = true
		var faces: Array = P._drip.filter(func(f): return Vector2(float(f[0]), float(f[1])).distance_to(m.world) < 15.0)
		faces.shuffle()
		for i in mini(44, faces.size()):
			var f: Array = faces[i]
			var o := Vector2(float(f[0]), float(f[1]))
			P._falls.append({"a": Vector3(o.x + 0.2, o.y + 0.2, float(f[2])), "b": Vector3(o.x + 0.8, o.y + 0.8, 0.0), "t": -0.03 * i, "n": 9})
	_clean(P, smoothstep(0.55, 1.7, t))
	if t > 1.7 and _whole != null and _gone.any(func(g): return g > 0.0):
		for i in Light.SHAFTS:
			_gone[i] = maxf(0.0, _gone[i] - dt / 0.8)
		_draw_strips(P)
	if t > 1.7 and not _day_back:
		_day_back = true
		for q in P._panes:
			if _panes_were.has(q["q"][0]) and q["mid"].distance_to(m.world) < 26.0:
				q["k"] = 0.0
		P._tell_all()


## Every number of the place that is ink, `k` of the way to the marble under it.
func _clean(P, k: float) -> void:
	if k <= 0.0 or _ink.size() == 1:
		return
	var img: Image = P._tones.get_image()
	var r: Dictionary = P.head["more"]["rows"]
	if _ink.is_empty():
		for i in 9:
			_ink.append([img.get_pixel(int(r["ink"]) + 1 + i, 0), img.get_pixel(int(r["marble"]) + 1 + i, 0)])
	for i in 9:
		img.set_pixel(int(r["ink"]) + 1 + i, 0, (_ink[i][0] as Color).lerp(_ink[i][1], k))
	(P._tones as ImageTexture).update(img)
	if k >= 1.0:
		_ink = [0]


## What he himself looks like: gone, his edge; dead, dry and in flakes.
func _self(L) -> void:
	var s: Sprite2D = m._sprite
	if s == null or m.art == null or m.art.name != Anew.DRAWN:
		return
	var st = s.get_meta("strokes") if s.has_meta("strokes") else null
	if st != null and is_instance_valid(st):
		st.visible = not m.h2.hid
		if st._back != null:
			st._back.visible = st.visible
	if m.h2.hid:
		# (his own picture is hidden: this is his edge, as the one he would show has it)
		if _ghost == null:
			_ghost = Sprite2D.new()
			_ghost.material = Anew.All.ink(load(INK), EDGE)
			m.add_child(_ghost)
		_ghost.visible = true
		_ghost.texture = s.texture
		_ghost.offset = s.offset
		_ghost.scale = s.scale
		_ghost.position = s.position
		_ghost.centered = s.centered
		_ghost.flip_h = s.flip_h
		_ghost.material.set_shader_parameter("hero", Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - Vector2(0, 40))
	elif _ghost != null:
		_ghost.visible = false
	if m.dead and float(L.over) >= 0.0:
		if _flaked == null:
			_flaked = Anew.All.ink(load(INK), FLAKED)
			s.material = _flaked
		_flaked.set_shader_parameter("foot", Iso.to_screen(m.world.x, m.world.y))
		_flaked.set_shader_parameter("dry", smoothstep(1.5, 2.4, float(L.over)))
		_flaked.set_shader_parameter("gone", clampf((float(L.over) - Marks.FLAKES[0]) / (Marks.FLAKES[1] - Marks.FLAKES[0]), 0.0, 1.0))
		if float(L.over) > Marks.FLAKES[1] + 0.05:
			s.visible = false
