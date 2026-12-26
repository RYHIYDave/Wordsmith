## THE MIST WOLF'S ARRIVAL (floor 9, in its glade; arrival.gd; its pictures: src/art/side_arrivals_acts.ts; the mist: arrival_pics.gd). Behind
## WOLF_ARRIVES, off: `--wolfarrives=1`. Nothing in the glade but mist at the knee, thicker as the hero comes. A wake in it, straight at them:
## two ears and an eye. It sinks. Nothing. Then the wolf itself, as big as it fights, up out of the mist right before them, head and
## shoulders first, the mist running off it like water.
extends RefCounted

static var WOLF_ARRIVES := false

## (painted anew, off: the same scene with it: act1/mistwolf_anew.gd; its pictures, `arrive`, are its fight's own figure's)
const WolfAnew := preload("res://scripts/act1/mistwolf_anew.gd")
const Arrival := preload("res://scripts/arrival.gd")
const ENTRANCE := {
	"switch": "WOLF_ARRIVES", "near": 7.0,
	"walk": {"to": "mark", "until": 1.1}, "cam": "cam", "looks": "looks", "long": 3.7, "breath": 0.9, "ease": 7.0,
	"no_line": true, "no_ring": true, "alone": true, "walks": true,
	"beats": [
		{"t": 1.5, "do": "name", "secs": 2.2, "at": 0.8},
	],
}
const SINKS := 1.15
const RISE := 1.7
const UP := 2.12


## (on his frozen lake he comes another way: snow/wolf_comes.gd)
static func instead() -> String:
	return "res://scripts/snow/wolf_comes.gd" if WOLF_ARRIVES and WolfAnew.on_ice else ""


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func looks(c) -> Vector2:
	var s = Arrival.of(c.m)
	return s.m.world if s != null else c.m.world


static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	var f: float = -1.0 if s.side == "b" else 1.0
	var h: Vector2 = s.screen(s.mark)
	var a: float = s.e(0.3, SINKS + 0.2, c.t)
	var b: float = s.e(RISE - 0.1, UP - 0.1, c.t)
	var close: float = s.e(UP - 0.04, UP + 0.24, c.t)
	var d: float = s.e(3.0, 3.6, c.t)
	var p: Vector2 = (h + Vector2(120 * f, -84)).lerp(h + Vector2(62 * f, -56), a).lerp(h + Vector2(66 * f, -96), b).lerp(h + Vector2(76 * f, -80), close)
	# (painted anew it rears higher out of it: the eye goes up and off with it)
	if WolfAnew.mine(c.m.art):
		# (and stands further off, as big as it is: its ears and the hero's feet in the picture at every moment)
		p = (h + Vector2(120 * f, -72)).lerp(h + Vector2(74 * f, -62), a).lerp(h + Vector2(74 * f, -94), b).lerp(h + Vector2(84 * f, -72), close)
		return {"at": p, "zoom": lerpf(lerpf(lerpf(lerpf(1.4, 1.7, a), 1.5, b), 1.68, close), 1.5, d) * k}
	return {"at": p, "zoom": lerpf(lerpf(lerpf(lerpf(1.5, 2.1, a), 2.05, b), 2.62, close), 2.1, d) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	## (it, cut at the mist's top: what is under it not drawn; the mist running down off it in threads, thick as it comes up, then thin)
	const WET := """shader_type canvas_item;
uniform float line = 1e9;
uniform float wet = 0.0;
uniform float clock = 0.0;
uniform bool listed = false;
uniform sampler2D ink : filter_nearest, repeat_disable;
varying vec2 w;
varying vec4 tint;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(float x, float s) { float i = floor(x); return mix(h(vec2(i, s)), h(vec2(i + 1.0, s)), smoothstep(0.0, 1.0, fract(x))); }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; tint = COLOR; }
void fragment() {
	vec2 p = floor(w);
	float edge = line + (n(p.x / 13.0 + clock * 1.5, 1.0) - 0.5) * 12.0 + (n(p.x / 4.0, 2.0) - 0.5) * 5.0;
	if (p.y > edge) discard;
	vec4 c = listed ? texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint : texture(TEXTURE, UV) * COLOR;
	if (c.a > 0.5) {
		float run = h(vec2(floor(p.x / 3.0), 7.0));
		// (each thread's place its own: told by its speed alone, all of them stood in one row as he came up)
		float y = fract((p.y / 46.0) - clock * (1.6 + run * 1.8) + h(vec2(floor(p.x / 3.0), 23.0)));
		// (a few thin threads, bright at their foot, fainter the further up)
		float thread = step(fract(p.x / 3.0), 0.5);
		if (listed ? run < wet * 0.13 && thread > 0.5 && y > 0.70 - wet * 0.16 : run < wet * 0.3 && y < 0.1 + wet * 0.2) c.rgb = mix(c.rgb, listed ? vec3(0.80, 0.82, 0.94) : y < 0.08 ? vec3(0.96, 0.96, 1.0) : vec3(0.78, 0.77, 0.88), listed ? 0.75 * smoothstep(0.54, 1.0, y) : 0.85);
		if (p.y > edge - 7.0) c.rgb = mix(c.rgb, vec3(0.88, 0.88, 0.95), 0.75);
	}
	COLOR = c;
}"""
	var him: Sprite2D
	var mt: ShaderMaterial
	var under: Polygon2D
	var over: Polygon2D
	var fore: Polygon2D
	var clock := 0.0
	var thick := 0.0
	var from := Vector2.ZERO
	var G = null
	var den := Vector2.ZERO

	func laid() -> bool:
		den = m.world
		at = screen(den)
		return true

	## THE PLACE: within a few steps of where they are, a spot with it before them, up the screen to the right ("a") or to the left ("b"): its
	## way in over open ground, nothing standing between it and the eye.
	func pick_side() -> String:
		return "a"

	func _free(w: Vector2, r := 0.45) -> bool:
		return main.map.walkable(floori(w.x), floori(w.y)) and m.mgr.clear(w.x, w.y, r)

	func _place_for(h0: Vector2) -> Dictionary:
		var best := {"sc": -1e9, "side": "a", "at": h0 + Vector2(0, -2.9), "mark": h0}
		for dx in range(-4, 5):
			for dy in range(-4, 5):
				var h := h0 + Vector2(dx, dy)
				if not _free(h) or not m.mgr.sees(h0, h):
					continue
				for q in [["a", Vector2(0, -2.9)], ["b", Vector2(-2.9, 0)]]:
					var w: Vector2 = h + q[1]
					if not _free(w, 0.9):
						continue
					var sc := -Vector2(dx, dy).length() * 1.2
					# (no further than he walks before it comes: else it stands up before him and hides him)
					if Vector2(dx, dy).length() > 4.3:
						sc -= 14.0
					for i in range(1, 9):
						if not _free(w + (q[1] as Vector2).normalized() * i):
							break
						sc += 1.6
					# (before it, to the eye, and behind it: open)
					for z in [Vector2(1, 1), Vector2(2, 2), Vector2(3, 3), Vector2(4, 4), Vector2(3, 1), Vector2(1, 3), Vector2(5, 5), Vector2(-1.5, -1.5), Vector2(-3, -3)]:
						sc += 1.0 if _free(w + z) else -1.5
					if sc > float(best["sc"]):
						best = {"sc": sc, "side": q[0], "at": w, "mark": h}
		return best

	func files() -> Array:
		return [] if WolfAnew.mine(m.art) else ["wolf_a", "wolf_b"]

	## Its picture `when` seconds into its scene: of today's wolf's own sheets, or painted anew its figure's.
	func wolf_shown(act: String, when: float, where: Vector2) -> void:
		if not WolfAnew.mine(m.art):
			show(him, act, "him", when, where)
			return
		var f: Dictionary = m.art.frame(m.face.x, m.face.y, "arrive", clampi(floori(when * 30.0 + 1e-4), 0, m.art.count(0, "arrive") - 1), true)
		var a: AtlasTexture = f["tex"]
		him.texture = a.atlas
		him.region_rect = a.region
		him.position = where
		him.offset = f["offset"]
		him.visible = true
		# (what it holds while it plays, for the check: arrival.gd let_go drops it)
		if not acts.has("anew"):
			acts["anew"] = {"paths": [], "tex": []}
		if not (acts["anew"]["tex"] as Array).has(a.atlas):
			acts["anew"]["tex"].append(a.atlas)

	## (its fight thought anew, off: the fog it fights in lies here already: act1/wolf_ground.gd; no mist but that)
	func _fog():
		return m.h2._fog(m) if m.h2 != null and m.h2.has_method("fog_at") else null

	func _lay_mist(p: Vector2) -> void:
		under = Pics.mist(look.flat_layer, p, p.y, Rect2(p - Vector2(1000, 700), Vector2(2000, 1400)))
		over = Pics.mist(look.stands, p, p.y, Rect2(p - Vector2(1, 1), Vector2(2, 2)))
		fore = Pics.mist(look.stands, p, p.y, Rect2(p - Vector2(1, 1), Vector2(2, 2)))
		for g in [under, over, fore]:
			_nodes.append(g)

	## (the sheet again before one who stands in it, only as big as they are; what it is sorted by: their own foot)
	func _before(g: Polygon2D, foot: Vector2, wide: float) -> void:
		g.position = Vector2(0, foot.y + 1.0)
		var a := foot + Vector2(-wide, -40) - g.position
		var b := foot + Vector2(wide, 34) - g.position
		g.polygon = PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
		g.material.set_shader_parameter("foot", foot.y - 18.0)
		g.material.set_shader_parameter("rag", 3.0)

	func _mist(dt: float) -> void:
		clock += dt
		if G != null:
			G.fresh()
			G.amount = minf(1.0, thick)
			return
		for g in [under, over, fore]:
			g.material.set_shader_parameter("clock", clock)
			g.material.set_shader_parameter("thick", thick)
		_before(over, hero.position, 60.0)

	func waiting(dt: float) -> void:
		# (it gathers as they come, over its own glade)
		var d: float = hero.world.distance_to(den)
		thick = 1.0 - e(meet + 0.5, meet + 6.0, d)
		if WolfAnew.mine(m.art) and d < meet + 7.0:
			for f in [Vector2(0, 1), Vector2(1, 0)]:
				m.art.want("arrive", m.art.side_of(f.x, f.y, true)[0])
		G = _fog()
		if G != null:
			_mist(dt)
			return
		if thick > 0.01 and under == null:
			_lay_mist(at)
			fore.visible = false
		if under != null:
			for g in [under, over]:
				g.visible = thick > 0.01
			_mist(dt)

	func began_now() -> void:
		G = _fog()
		if under == null and G == null:
			_lay_mist(at)
		var q := _place_for(hero.world)
		side = q["side"]
		mark = q["mark"]
		m.world = q["at"]
		m.face = (mark - m.world).normalized()
		m._place()
		at = screen(m.world)
		from = screen(m.world + (m.world - mark).normalized() * 8.5)
		if G != null:
			# (from where the fog begins)
			var far := 8.5
			while far > 3.0 and G.at(m.world + (m.world - mark).normalized() * far) < 0.6:
				far -= 0.25
			from = screen(m.world + (m.world - mark).normalized() * far)
		him = sprite(look.stands)
		mt = ShaderMaterial.new()
		var sh := Shader.new()
		sh.code = WET
		mt.shader = sh
		him.material = mt
		if WolfAnew.mine(m.art):
			mt.set_shader_parameter("listed", true)
			mt.set_meta("looks_up", true)
			mt.set_shader_parameter("ink", load(WolfAnew.INK))
		thick = maxf(thick, 0.6)

	## (cut short before it began, its fog or its snow lies whole all the same)
	func let_go() -> void:
		if G != null and is_instance_valid(G):
			G.amount = 1.0

	## (its wake, in the fog it will fight in: the furrow behind it, its two lips; and what it throws up as it comes out of it)
	func _in_its_fog(foot: Vector2, gone: float) -> void:
		var w := Iso.to_world(foot)
		var way: Vector2 = (m.world - mark).normalized()
		G.before = [["arrives", w, 150.0]]
		if gone > 0.01:
			for i in 14:
				var u := i / 13.0
				var q := w + way * 5.0 * u
				var side_ := way.orthogonal() * (0.45 + 0.7 * u)
				G.part(q + way * 0.4, 0.45 + 0.3 * u, 0.95 * gone * (1.0 - u))
				G.hump(q + side_, 0.62, 0.36, 12.0 * gone * (1.0 - u), way)
				G.hump(q - side_, 0.62, 0.36, 12.0 * gone * (1.0 - u), way)
			G.hump(w - way * 0.3, 1.0, 0.6, 16.0 * gone, way)
		var up := (t - RISE) / 0.7
		if up > 0.0 and up < 1.0:
			# (one ring of it, torn, not so many balls)
			for i in 20:
				var a := Vector2.from_angle(i * TAU / 20.0)
				G.hump(w + a * (0.7 + 2.0 * up), 0.5 + 0.75 * up, 0.55, (30.0 + 9.0 * sin(i * 2.3)) * (1.0 - up) * (1.0 - 0.5 * maxf(0.0, (a.x + a.y) / 1.41)), a.orthogonal())
			G.part(w, 0.8 + 1.0 * up, 0.7 * (1.0 - up))

	func play(dt: float) -> void:
		var act := "wolf_" + side
		thick = move_toward(thick, 1.0, dt * 2.0) if t < 2.7 or G != null else 1.0 - e(2.75, 3.65, t)
		_mist(dt)
		# THE WAKE, straight at them, quicker as it comes; its head sinks at the end of it
		var k := pow(clampf(t / SINKS, 0.0, 1.0), 1.5)
		var p := from.lerp(at, k)
		var dive: float = e(SINKS - 0.16, SINKS + 0.12, t)
		var rise := 0.0
		if t >= RISE:
			# (up in a third of a second, a little too far, and back)
			var r := clampf((t - RISE) / 0.34, 0.0, 1.0)
			rise = 1.0 + 1.9 * pow(r - 1.0, 3.0) + 0.9 * pow(r - 1.0, 2.0)
		var foot := p if t < SINKS + 0.12 else at
		var deep := 0.0
		if t < RISE:
			wolf_shown(act, 0.0, foot)
			deep = (64.0 if WolfAnew.mine(m.art) else 50.0) + 84.0 * dive + 3.0 * sin(t * 15.0)
			him.visible = dive < 1.0 and t > 0.08
		else:
			wolf_shown(act, t, foot)
			deep = (180.0 if WolfAnew.mine(m.art) else 150.0) * (1.0 - rise)
		him.offset.y += roundf(deep)
		him.modulate = Color.WHITE if WolfAnew.mine(m.art) else Color(1.24, 1.23, 1.2)
		spot(at + Vector2(0, -50), 90.0, 0.9 * e(1.5, 2.0, t))
		mt.set_shader_parameter("line", foot.y - 20.0 * minf(1.0, thick * 1.4) + 60.0 * (1.0 - minf(1.0, thick * 1.4)))
		mt.set_shader_parameter("clock", clock)
		mt.set_shader_parameter("wet", 0.0 if t < RISE else 1.0 - e(1.95, 3.3, t))
		var gone: float = 1.0 - e(SINKS + 0.05, SINKS + 0.5, t)
		if G != null:
			_in_its_fog(foot, gone)
			if G.icy:
				# (on his lake it is a bank of driven snow he comes under; it bursts as he rises, and sinks together at his feet)
				var lies: float = 0.55 * (0.40 + 0.60 * gone) * (1.0 - e(RISE + 0.04, RISE + 0.38, t)) * minf(1.0, thick)
				G.bank = {"at": foot, "front": lies, "back": lies * 0.9, "burst": t - RISE}
				# (once it has sunk he stands on the ice, on his own feet)
				mt.set_shader_parameter("line", foot.y - 20.0 + 90.0 * e(RISE + 0.10, RISE + 0.32, t))
		else:
			fore.visible = true
			_before(fore, foot, 150.0)
		for g in [under, over, fore] if G == null else []:
			g.material.set_shader_parameter("trail", Vector4(from.x, from.y, p.x, p.y))
			g.material.set_shader_parameter("lift", gone)
			g.material.set_shader_parameter("burst", Vector3(at.x, at.y, (t - RISE) if t >= RISE else -1.0))
		var its: bool = m.h2 != null and m.h2.has_method("hear")
		if its:
			# (its own sounds: docs/audit/2026-12-24/sounds/wolf/HOW.md)
			if due("comes", 0.02):
				m.h2.hear(m, "wave", -5.0)
			if due("growl", 0.62):
				m.h2.hear(m, "near")
			if due("nears", UP - 1.15):
				m.h2.hear(m, "come")
			if due("stands", UP - 0.07):
				m.h2.hear(m, "arrive")
		else:
			if due("comes", 0.05):
				sound("gust", -4.0, 0.7)
				sound("surge_wave", -10.0, 1.3)
			if due("growl", 0.62):
				sound("wolf_hurt", -9.0, 0.55)
			if due("sinks", SINKS):
				sound("smoke_puff", -2.0, 0.6)
		if due("up", RISE):
			if not its:
				sound("surge_wave", 1.0, 0.95)
			elif G != null and G.icy:
				G.lake.sound("wolfn_burst")
			# (painted anew it makes no roar of it: only the mist coming off it)
			if not WolfAnew.mine(m.art):
				sound("wolf_aggro", 5.0, 0.6)
			hero.kick(5.0)
			for i in 44:
				var g := randf() * TAU
				bits().throw(at + Vector2(cos(g) * 56, sin(g) * 20 - 2), 18.0, Vector2(cos(g) * randf_range(20, 150), sin(g) * randf_range(8, 50)), randf_range(50, 250) if sin(g) < 0.2 else randf_range(20, 90), [Color("#eeecf8"), Color("#c6c2da"), Color("#9692b2")][i % 3], 2.0)
		if due("lands", UP):
			if not its:
				sound("slam", 0.0, 0.85)
				sound("atkBite", 1.0, 0.6)
			hero.kick(7.0)
			hero.kick_down = true
			m.mgr.fx.hold_for(0.05)
		# (and off its jaw, its throat, its belly: drops, fewer and fewer)
		if t > UP and randf() < 0.75 * (1.0 - e(2.3, 3.4, t)):
			var f := -1.0 if side == "b" else 1.0
			bits().throw(at + Vector2(randf_range(-70, 50) * f, randf_range(-4, 14)), randf_range(34, 70), Vector2.ZERO, -20.0, Color("#eeecf8"), 2.0)

