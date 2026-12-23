## THE WORM OF THE SALT FLAT AS HE MOVES (src/art/salt_moves.ts his frames, tools/godot_salt.ts bakes them; salt.gd his ground). Behind
## salt.gd DESERT. Each move is begun by its own function and runs by itself; several can run at once (his arches do). What a move does
## to whoever stands there is said by `struck` (a round or a line of the floor, and when), for his fight to read.
##   WAKE    the line of him under the water, at the hero: quicker than he walks, slower than he rolls; it can only turn so fast
##   BURST   under a place: the mirror bulges, cracks, he comes out shut and winding; the slabs go up, turn, fall and break
##   OVER    he hangs over a place, the five fingers part, the fire lights; he falls on it mouth first and goes on through, all of him
##   GATES   he swims as arches in a row, his body going by; the hero can run through under them; the last one comes down
##   BREATH  his neck out of the water; he draws in, and glows; his beam (salt_beam.gd) goes over the lake as its `plan` has it: there and back,
##           or on and on, or it stops and begins again the other way; then he is spent, his head on the ground
##   STAND   he comes up beside the hero, looks after him with the hand open, `stay` seconds, and goes down (his fight's openings)
##   (OVER on bare salt, his fight's: it does not break; he lies felled on it FELLED seconds, then it goes and he goes through)
##   DEATH   all of him out and full length along the flat; the crystals light from tail to head, and he goes to dust
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/salt_ink.gd")
const DIR := "res://assets/salt/"
const Beam := preload("res://scripts/salt_beam.gd")
## (a tile across the screen, toward the eye and up, picture pixels: salt_worm.ts)
const PXA := 45.255
const PXB := 22.627
const PXZ := 39.192
## Where he falls from his hole (salt_moves.ts SPOT): across, toward the eye; the other way about for OVER from the left.
const SPOT := Vector2(-3.6, 6.4)
const GATE := Vector2(-5.9, -0.5)
## (between one arch and the next, under the water)
const GAP := 2.3
const BULGE := 0.34

var salt
var hero
var sfx
## Every blow of his: [kind, place, how far round (or the line's other end, how wide), the time left to answer it].
signal struck(kind: String, at: Vector2, far: float)
## (the line the last arch came down along)
var line: Array = []
var moves: Array = []
var _t := 0.0
var _groups := {}
var _mat: ShaderMaterial
var _water: Array = []
var _slabs: Array = []
var _motes: Array = []
var _dust: Node2D
var beam: Beam
var _under: Node2D
var _loops := {}

const INK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform vec4 fire;
uniform vec4 gems;
uniform float now = 0.0;
uniform float heat = 0.0;
uniform float flash = 0.0;
// (his death: the light goes along him to `lit`, the dust behind it to `gone`: places across the screen)
uniform float lit = 1e6;
uniform float gone = 1e6;
uniform float water = 0.0;
// (where the hero is, and by how much this piece of him is seen through round there)
uniform vec2 him = vec2(1e6);
// (his breath: how far up his neck the glow within him has come, a place down the screen, and how strong; where his fire is and where it
// comes down, and how bright it is: what of him is near it is lit by it, the rest goes darker)
uniform vec2 rise = vec2(1e6, 0.0);
uniform vec4 glare = vec4(0.0);
uniform float bright = 0.0;
varying vec2 at;
varying flat float through;
varying flat float his;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; through = 1.0 - COLOR.r; his = COLOR.g; }
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec2 uv = UV;
	vec2 q = floor(at / 2.0);
	if (water > 0.5) uv.x += floor(1.2 * sin(q.y * 0.55 + now * 2.1) + 0.8 * sin(q.y * 1.3 - now * 3.0) + 0.5) * TEXTURE_PIXEL_SIZE.x;
	float v = floor(textureLod(TEXTURE, uv, 0.0).r * 255.0 + 0.5);
	if (v < 0.5) discard;
	// (what burns: each tone of it goes up and down the fire's own list, in tongues)
	if (v >= fire.x && v <= fire.y) v = clamp(v + floor(0.5 + heat + 0.9 * sin(now * 13.0 + q.y * 0.17 + 1.6 * sin(q.x * 0.13 + now * 5.0))), fire.x, fire.y);
	float inside = 0.0, lit_by = 0.0;
	if (rise.y > 0.0 && water < 0.5 && his > 0.5 && (v < 19.0 || v == 55.0)) {
		// (it comes up plate by plate: strongest where it is now, a glow left behind it)
		float up = at.y + 30.0 * r2(vec2(floor(q.x / 11.0), floor(q.y / 9.0))) + 9.0 * sin(q.x * 0.16) - rise.x;
		inside = up < 0.0 ? 0.0 : rise.y * (up < 34.0 ? 1.0 : 0.62);
	}
	if (bright > 0.0 && water < 0.5) {
		vec2 g = glare.zw - glare.xy, h = at - glare.xy;
		float far = length(h - g * clamp(dot(h, g) / max(dot(g, g), 1.0), 0.0, 1.0));
		lit_by = bright * (1.0 - smoothstep(30.0, 190.0, far + 22.0 * r2(floor(q / 3.0))));
		// (its own tones, one or two lighter by it, one darker away from it)
		float step_ = lit_by > 0.62 ? 2.0 : (lit_by > 0.3 ? 1.0 : (lit_by < 0.06 ? -bright : 0.0));
		if (v <= 7.0) v = clamp(v + step_, 1.0, 7.0);
		else if (v <= 12.0) v = clamp(v + min(step_, 1.0), 8.0, 12.0);
		else if (v <= 18.0) v = clamp(v + min(step_, 1.0), 13.0, 18.0);
		// (the petals are lit from behind, at their roots; their ends hang dark before it)
		if (rise.y < 0.5) inside *= 1.0 - smoothstep(50.0, 130.0, length(h));
		else if (v >= 26.0 && v <= 31.0) v = clamp(v + step_, 26.0, 31.0);
		else if (v >= 32.0 && v <= 37.0) v = clamp(v + step_, 32.0, 37.0);
	}
	vec4 c = texelFetch(inks, ivec2(int(v), 0), 0);
	if (lit_by > 0.12 && !(v >= 8.0 && v <= 18.0)) c.rgb *= lit_by > 0.45 ? vec3(1.10, 0.90, 0.66) : vec3(1.05, 0.84, 0.76);
	if (inside > 0.0) {
		// (what lies between his plates, and the flesh of his petals: the light is behind it)
		// (his own shading kept: five tones of it, only hotter)
		float l = v >= 8.0 && v <= 12.0 ? (v - 8.0) / 4.0 : (v >= 13.0 && v <= 18.0 ? (v - 13.0) / 5.0 : -1.0);
		if (l >= 0.0) {
			l += inside > 0.8 ? 0.42 : (inside > 0.5 ? 0.16 : 0.0);
			vec3 h = l < 0.15 ? vec3(0.30, 0.04, 0.20) : (l < 0.35 ? vec3(0.50, 0.08, 0.26) : (l < 0.55 ? vec3(0.74, 0.17, 0.29) : (l < 0.75 ? vec3(0.94, 0.38, 0.30) : (l < 1.05 ? vec3(1.0, 0.66, 0.38) : vec3(1.0, 0.92, 0.62)))));
			c.rgb = mix(c.rgb, h, inside > 0.5 ? 1.0 : min(1.0, inside * 2.0));
		} else if (v == 1.0 || v == 55.0) c.rgb = inside > 0.8 ? vec3(1.0, 0.80, 0.44) : (inside > 0.5 ? vec3(0.94, 0.38, 0.30) : vec3(0.40, 0.07, 0.26));
		else if (v >= 2.0 && v <= 4.0) c.rgb = mix(c.rgb, inside > 0.8 ? vec3(1.0, 0.60, 0.36) : vec3(0.84, 0.24, 0.34), (v < 3.5 ? 0.62 : 0.24) * inside);
	}
	float edge = 26.0 * r2(vec2(floor(q.y / 3.0), 1.0)) + 10.0 * sin(q.y * 0.21);
	if (at.x + edge > lit) {
		bool gem = v >= gems.x && v <= gems.y;
		float since = max(at.x + edge - lit, 0.0);
		if (gem) c.rgb = mix(vec3(1.0, 0.98, 0.9), v > (gems.x + gems.y) * 0.5 ? vec3(0.80, 0.70, 1.0) : vec3(1.0, 0.80, 0.72), clamp(since / 170.0, 0.0, 1.0) * 0.5) * (0.62 + 0.55 * dot(texelFetch(inks, ivec2(int(v), 0), 0).rgb, vec3(0.33)));
		else c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.9), 0.6 * (1.0 - clamp(since / 90.0, 0.0, 1.0)));
	}
	if (at.x > gone) {
		float k = (at.x - gone) / 150.0;
		if (r2(q) < k * 1.15 || k > 1.0) discard;
		c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.88), k * 0.7);
	}
	c.rgb = mix(c.rgb, vec3(1.0), flash);
	if (water > 0.5) { c.rgb = mix(c.rgb, vec3(0.42, 0.30, 0.46), 0.26) * vec3(0.86, 0.8, 0.9); c.a *= 0.86; }
	if (through > 0.0 && water < 0.5) c.a *= 1.0 - 0.78 * through * (1.0 - smoothstep(44.0, 104.0, length((q * 2.0 - him) * vec2(1.0, 0.8))));
	COLOR = c * vec4(1.0, 1.0, 1.0, COLOR.a);
}
"""


## One picture of his among what stands: its strips from `x0` to `x1` across.
class Piece extends Node2D:
	var tex: Texture2D
	var f: Array = []
	var x0 := -1e9
	var x1 := 1e9
	var up := 0.0
	var big := 1.0
	var over := false
	## (how far it is seen through round the hero, 0 to 1)
	var through := 0.0
	## (the piece that breathes glows from within: not an arch of his that still stands by)
	var glows := false

	func _draw() -> void:
		if tex == null:
			return
		if over:
			draw_set_transform(Vector2.ZERO, 0.0, Vector2(1, -1))
		var i := 0
		while i < f.size():
			var x: float = f[i + 4]
			if x >= x0 and x < x1:
				draw_texture_rect_region(tex, Rect2(x * big, f[i + 5] * big - up, f[i + 2] * big, f[i + 3] * big), Rect2(f[i], f[i + 1], f[i + 2], f[i + 3]), Color(1.0 - through, 1.0 if glows else 0.0, 1, 1))
			i += 6


func begin(s, h, snd) -> void:
	salt = s
	hero = h
	sfx = snd
	_mat = _made(false)
	_under = Node2D.new()
	_under.material = _made(true)
	salt._marks.add_child(_under)
	_dust = Node2D.new()
	_dust.z_index = 2
	_dust.draw.connect(_draw_motes)
	add_child(_dust)
	beam = Beam.new()
	add_child(beam)
	beam.begin(self)


func _made(water: bool) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = INK
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "worm_inks.json"))
	m.set_shader_parameter("inks", load(DIR + "worm_inks.png"))
	m.set_shader_parameter("fire", Vector4(j["fire"][0], j["fire"][1], 0, 0))
	m.set_shader_parameter("gems", Vector4(j["rose"][0], j["violet"][1], 0, 0))
	m.set_shader_parameter("water", 1.0 if water else 0.0)
	return m


func tell(k: String, v) -> void:
	_mat.set_shader_parameter(k, v)
	_under.material.set_shader_parameter(k, v)


func _group(g: String) -> Dictionary:
	if not _groups.has(g):
		_groups[g] = JSON.parse_string(FileAccess.get_file_as_string(DIR + "worm_%s.json" % g))
		_groups[g]["tex"] = Ink.sheet("worm_" + g)
	return _groups[g]


## These taken in now, so that none is read as its move begins.
func ready_for(groups: Array) -> void:
	for g in groups:
		_group(g)


## Let go of these (none of his moves now is drawn from them), and of theirs only.
func let_go(groups: Array) -> void:
	for g in groups:
		_groups.erase(g)
		Ink.drop("worm_" + g)


func count(g: String, list: String) -> int:
	return _group(g)["lists"][list].size()


## The place `a` across the screen and `b` toward the eye from `p`.
static func off(p: Vector2, a: float, b: float) -> Vector2:
	return p + Vector2(a + b, b - a) / sqrt(2.0)


# --- a figure of his: what is drawn of one move of his now ---

## `cuts`: how many pieces across it is parted in for what stands under it, from depth `b0` at `a0` to `b1` at `a1`.
func _figure(cuts := 1, a0 := 0.0, b0 := 0.0, a1 := 1.0, b1 := 0.0) -> Dictionary:
	var fig := {"parts": [], "water": Piece.new()}
	for i in cuts:
		var p := Piece.new()
		p.material = _mat
		if cuts > 1:
			var x := lerpf(a0, a1, (i + 0.5) / cuts)
			var w := absf(a1 - a0) / cuts
			p.x0 = -1e9 if x - w / 2.0 <= minf(a0, a1) + 0.01 else floorf((x - w / 2.0) * PXA / 48.0) * 48.0
			p.x1 = 1e9 if x + w / 2.0 >= maxf(a0, a1) - 0.01 else floorf((x + w / 2.0) * PXA / 48.0) * 48.0
			p.set_meta("b", lerpf(b0, b1, (i + 0.5) / cuts))
		else:
			p.set_meta("b", b0)
		salt.stands.add_child(p)
		fig["parts"].append(p)
	fig["water"].use_parent_material = true
	fig["water"].big = 2.0
	_under.add_child(fig["water"])
	return fig


func _pose(fig: Dictionary, g: String, list: String, i: int, at: Vector2) -> void:
	var G := _group(g)
	var n: int = G["lists"][list].size()
	i = clampi(i, 0, n - 1)
	var o := Iso.to_screen(at.x, at.y).round()
	for p in fig["parts"]:
		p.tex = G["tex"]
		p.f = G["lists"][list][i]
		p.position = o + Vector2(0, roundf(float(p.get_meta("b")) * PXB))
		p.up = p.position.y - o.y
		p.visible = true
		p.queue_redraw()
	if not fig.has("list"):
		_clear(fig, o)
	var w: Piece = fig["water"]
	w.position = o
	w.visible = G["water"].has(list)
	if w.visible:
		w.tex = G["tex"]
		w.f = G["water"][list][i]
		w.queue_redraw()


## WHAT OF HIM STANDS BETWEEN THE HERO AND THE EYE GOES CLEAR, as the game's trees do: only round the hero, softly, the rest of him whole.
func _clear(fig: Dictionary, o: Vector2) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	var him := Rect2(hero.position + Vector2(-20, -74), Vector2(40, 78))
	var cover := false
	for p in fig["parts"]:
		if cover or p.position.y <= hero.position.y + 3.0:
			continue
		var i := 0
		while i < p.f.size():
			var x: float = p.f[i + 4]
			if x >= p.x0 and x < p.x1 and Rect2(o + Vector2(x, p.f[i + 5]), Vector2(p.f[i + 2], p.f[i + 3])).intersects(him):
				cover = true
				break
			i += 6
	for p in fig["parts"]:
		p.through = move_toward(p.through, 1.0 if cover and p.position.y > hero.position.y + 3.0 else 0.0, 0.1)


func _away(fig) -> void:
	if fig == null:
		return
	for p in fig["parts"]:
		p.queue_free()
	fig["water"].queue_free()


## One of the broken things: a ring half, the crown.
func _thing(list: String, b: float) -> Dictionary:
	var f := _figure(1, 0.0, b)
	f["list"] = list
	return f


func _pose_thing(f: Dictionary, i: int, at: Vector2) -> void:
	_pose(f, "broken", f["list"], i, at)


# --- slabs in the air ---

func throw_slabs(at: Vector2, n: int, force: float, big := 1.0, clear := Vector2.INF) -> void:
	for i in n:
		var a := (i + randf() * 0.8) / n * TAU
		var out := Vector2(cos(a), sin(a))
		if clear != Vector2.INF and (clear - at).length() > 0.1 and out.dot((clear - at).normalized()) > 0.8:
			continue
		var far := force * randf_range(0.18, 0.46)
		var p := Piece.new()
		p.material = _mat
		salt.stands.add_child(p)
		var w := Piece.new()
		w.use_parent_material = true
		w.over = true
		w.modulate.a = 0.8
		_under.add_child(w)
		_slabs.append({"node": p, "water": w, "at": at + out * 1.6, "v": out * far, "z": 0.3, "vz": force * randf_range(0.75, 1.35), "f": randf() * 12.0,
			"spin": randf_range(7.0, 17.0) * (1 if i % 2 else -1), "list": "slab%d" % (randi() % (5 if big < 1.0 else 4)) if big > 0.4 else "bit%d" % (randi() % 3), "bit": big <= 0.4, "t": 0.0})


func _step_slabs(dt: float) -> void:
	var G := _group("broken")
	for s in _slabs.duplicate():
		s["t"] += dt
		s["vz"] -= 21.0 * dt
		s["z"] += s["vz"] * dt
		s["at"] += s["v"] * dt
		s["f"] += s["spin"] * dt
		if s["z"] <= 0.0 and s["vz"] < 0.0:
			s["node"].queue_free()
			s["water"].queue_free()
			_slabs.erase(s)
			if s.has("strikes"):
				_hit(s["kind"], s["strikes"], 1.2)
				_kick(3.0)
				_say("slab_quake", -8.0)
			salt.ring(s["at"], 30.0 if s["bit"] else 66.0)
			if not s["bit"]:
				# (it breaks like glass: its pieces hop on, and go in)
				for i in 4:
					throw_slabs(s["at"], 1, randf_range(2.6, 4.6), 0.3)
				_spray(s["at"], 7, 2.6)
				_say("break_glass", -9.0)
			continue
		var fr: Array = G["lists"][s["list"]]
		var o := Iso.to_screen(s["at"].x, s["at"].y).round()
		# (NEVER BEFORE HIS FACE: up in the air anywhere over him, it goes by behind him: his depth less a little, its place on the screen kept)
		var back := 0.0
		if s["z"] > 0.7:
			for m in moves:
				if m.get("fig") != null and m["kind"] in ["stand", "breath", "over"]:
					var hb: Vector2 = Iso.to_screen(m["at"].x, m["at"].y)
					if absf(o.x - hb.x) < 270.0 and o.y >= hb.y:
						back = maxf(back, o.y - hb.y + 2.0)
		for q in [s["node"], s["water"]]:
			q.tex = G["tex"]
			q.f = fr[posmod(int(s["f"]), fr.size())]
			q.up = roundf(s["z"] * PXZ) - (back if q == s["node"] else 0.0)
			q.position = o - Vector2(0, back if q == s["node"] else 0.0)
			q.queue_redraw()


# --- drops, dust ---

func _spray(at: Vector2, n: int, force: float, c := Color("#fff4e6"), wide := 0.6) -> void:
	for i in n:
		var a := randf() * TAU
		_motes.append({"at": at + Vector2(cos(a), sin(a)) * randf() * wide, "v": Vector2(cos(a), sin(a)) * force * randf_range(0.1, 0.5), "z": 0.1, "vz": force * randf_range(0.5, 1.3), "g": 14.0, "t": 0.0, "life": 1.6, "c": c, "s": 2.0 if randf() < 0.7 else 3.0})


func _step_motes(dt: float) -> void:
	var keep: Array = []
	for m in _motes:
		m["t"] += dt
		m["vz"] -= m["g"] * dt
		m["z"] += m["vz"] * dt
		m["at"] += m["v"] * dt
		if m["t"] < m["life"] and (m["z"] > 0.0 or m["vz"] > 0.0):
			keep.append(m)
	_motes = keep


func _draw_motes() -> void:
	for m in _motes:
		var s := Iso.to_screen(m["at"].x, m["at"].y)
		var c: Color = m["c"]
		if m["g"] < 1.0:
			c.a = clampf((m["life"] - m["t"]) / 0.7, 0.0, 1.0) * clampf(m["t"] / 0.15, 0.0, 1.0)
		var z: float = m["z"] * PXZ
		var r: float = m["s"]
		_dust.draw_rect(Rect2((s - Vector2(0, z)).round(), Vector2(r, r)), c)
		c.a *= 0.35
		_dust.draw_rect(Rect2((s + Vector2(0, z)).round(), Vector2(r, 1)), c)


# --- the ground's answer ---

func _kick(k: float) -> void:
	hero.kick(k)


## (all of his sounds let down so much: several at once ran to the top)
const QUIETER := -6.0

func _say(n: String, db := 0.0) -> void:
	if sfx != null:
		sfx.play(n, db + QUIETER)


func _hit(kind: String, at: Vector2, far: float) -> void:
	struck.emit(kind, at, far)


## Whether the move's own clock has gone past `t` in this step.
func _now(m: Dictionary, t: float) -> bool:
	return m["was"] < t and m["t"] >= t


func _start(kind: String, d: Dictionary) -> Dictionary:
	d["kind"] = kind
	d["t"] = 0.0
	d["was"] = -1.0
	moves.append(d)
	return d


## Which frame it is by the times each ends at.
static func _by(times: Array, t: float) -> int:
	for i in times.size():
		if t < times[i]:
			return i
	return times.size() - 1


func busy(kind := "") -> bool:
	for m in moves:
		if kind == "" or m["kind"] == kind:
			return true
	return false


func step(dt: float) -> void:
	_t += dt
	tell("now", _t)
	if hero != null and is_instance_valid(hero):
		_mat.set_shader_parameter("him", hero.position + Vector2(0, -34))
	for m in moves.duplicate():
		m["t"] += dt
		if call("_do_" + m["kind"], m, dt):
			_end(m)
		m["was"] = m["t"]
	for m in moves:
		_lie_low(m)
	_step_slabs(dt)
	_step_motes(dt)
	_dust.queue_redraw()
	beam.step(dt)


## The slabs stood up round his hole lie down on the water once he is up, clear of his face.
func _lie_low(m: Dictionary) -> void:
	if m.get("near") == null or m["t"] < BULGE + 0.42:
		return
	var i := maxi(0, 2 - int((m["t"] - BULGE - 0.42) / 0.11))
	_pose_thing(m["near"], i, m["at"])
	_pose_thing(m["far"], i, m["at"])
	# (then they float off, and under)
	var gone := clampf((m["t"] - BULGE - 0.8) / 1.3, 0.0, 1.0)
	for k in ["near", "far"]:
		for p in m[k]["parts"]:
			p.position.y += roundf(22.0 * gone * (1.0 if k == "near" else -0.4))
			p.modulate.a = 1.0 - gone


func _end(m: Dictionary) -> void:
	for k in ["fig", "near", "far", "crown", "crown2"]:
		if m.get(k) != null:
			_away(m[k])
			m[k] = null
	moves.erase(m)


## Everything of him put away (the place left, the fight begun again).
func clear() -> void:
	for m in moves.duplicate():
		_end(m)
	for s in _slabs:
		s["node"].queue_free()
		s["water"].queue_free()
	beam.clear()
	_unlit()
	_slabs.clear()
	_motes.clear()
	salt.wake = {}


# === WAKE ===

const WAKE_SPEED := 6.0
const WAKE_TURN := 1.5

## From `from` at the hero for `long` seconds at most; `then` is called with the place it ends at.
func wake(from: Vector2, long := 3.0, then := Callable()) -> void:
	_start("wake", {"tip": from, "dir": (hero.world - from).normalized(), "long": long, "then": then})
	_say("colossus_wake", -4.0)


func _do_wake(m: Dictionary, dt: float) -> bool:
	var t: float = m["t"]
	var to: Vector2 = hero.world - m["tip"]
	var turn := clampf((m["dir"] as Vector2).angle_to(to), -WAKE_TURN * dt, WAKE_TURN * dt)
	m["dir"] = (m["dir"] as Vector2).rotated(turn)
	m["tip"] += m["dir"] * WAKE_SPEED * smoothstep(0.0, 0.45, t) * dt
	salt.wake = {"tip": m["tip"], "dir": m["dir"], "len": minf(10.5, 1.5 + t * WAKE_SPEED)}
	if fmod(t, 0.16) < dt:
		salt.ring(off(m["tip"] - m["dir"] * randf_range(0.0, 4.0), randf_range(-1.6, 1.6), randf_range(-1.6, 1.6)), randf_range(40, 72))
	if fmod(t, 0.62) < dt:
		_say("colossus_tentacle_drag", -7.0)
	if to.length() < 1.3 or t > m["long"]:
		salt.wake = {}
		if (m["then"] as Callable).is_valid():
			m["then"].call(m["tip"] + m["dir"] * 0.6)
		return true
	return false


# === BURST ===

## (each frame of his rise ends at)
const RISE := [0.034, 0.068, 0.1, 0.134, 0.18, 0.24, 0.34, 0.46, 0.6]
const RISEN := 0.6

## He comes up under `at`; `stay` seconds winding there; then down again.
func burst(at: Vector2, stay := 0.55) -> void:
	_start("burst", {"at": at, "stay": stay})
	salt.bulge(at, BULGE)
	_say("mirror_crack", -2.0)
	_say("colossus_boil", -6.0)


## His coming up at `at`, for any move of his that begins so: `t` from the mirror's breaking.
func _come_up(m: Dictionary, t: float, hard: float) -> void:
	var at: Vector2 = m["at"]
	if not m.has("up"):
		m["up"] = true
		m["fig"] = _figure()
		m["near"] = _thing("near", 1.3)
		m["far"] = _thing("far", -1.6)
		m["crown"] = _thing("crown", 0.9)
		m["hole"] = salt.shatter(at, 7.6 * lerpf(0.7, 1.0, hard))
		throw_slabs(at, roundi(15 * hard), 9.5 * lerpf(0.8, 1.0, hard))
		throw_slabs(at, roundi(12 * hard), 7.0, 0.3)
		_spray(at, roundi(70 * hard), 8.0, Color("#fff4e6"), 1.8)
		for i in 4:
			salt.ring(off(at, randf_range(-2, 2), randf_range(-3, 3)), 72.0)
		_kick(9.0 * hard)
		_say("mirror_break", 1.0)
		_say("colossus_burst", 0.0)
		_say("slab_quake", -2.0)
		_hit("burst", at, 1.9)
	if t < RISEN:
		_pose(m["fig"], "rise", "rise", _by(RISE, t), at)
	var up := 0 if t < 0.07 else (1 if t < 0.14 else (2 if t < 0.24 else 3))
	_pose_thing(m["near"], up, at)
	_pose_thing(m["far"], up, at)
	_crown(m, "crown", at, t, 0.85)


func _crown(m: Dictionary, k: String, at: Vector2, t: float, long: float) -> void:
	if m.get(k) == null:
		return
	if t > long:
		_away(m[k])
		m[k] = null
	else:
		_pose_thing(m[k], int(t / long * 10.0), at)


## Down again the way he came, `t` from its beginning; the ring of slabs falls in after him. True once he is gone.
func _go_down(m: Dictionary, t: float) -> bool:
	const DOWN := 0.42
	if t < DOWN:
		_pose(m["fig"], "rise", "rise", 8 - int(pow(t / DOWN, 1.5) * 8.99), m["at"])
	elif m.get("fig") != null:
		_away(m["fig"])
		m["fig"] = null
		_spray(m["at"], 24, 4.0, Color("#fff4e6"), 1.2)
		_say("colossus_tentacle_drag", -3.0)
		salt.heal(m["hole"], 2.6)
	return _ring_down(m, t - DOWN)


func _ring_down(m: Dictionary, t: float) -> bool:
	if t < 0.0:
		return false
	var i := 0 - int(t / 0.16)
	for k in ["near", "far"]:
		if m.get(k) != null:
			if i < 0:
				_away(m[k])
				m[k] = null
			else:
				_pose_thing(m[k], i, m["at"])
	return i < 0


func _do_burst(m: Dictionary, _dt: float) -> bool:
	var t: float = m["t"] - BULGE
	if t < 0.0:
		return false
	if t < 1.0:
		_come_up(m, t, 1.0)
	if t >= RISEN and t < RISEN + m["stay"]:
		# (winding on, and slower)
		var u: float = t - RISEN
		_pose(m["fig"], "rise", "wind", int(u * 15.0 - u * u * 4.0) % 5, m["at"])
	if t >= RISEN + m["stay"]:
		return _go_down(m, t - RISEN - m["stay"])
	return false


# === OVER ===

const PART := 0.92
const HANG := 0.5
const FALL := [0.1, 0.17, 0.225, 0.265, 0.3, 0.35, 0.42]

## He hangs over `spot` and falls on it: his hole up the screen from it, on the right (`side` 1) or the left (-1).
func over(spot: Vector2, side := 1) -> void:
	var at := off(spot, -SPOT.x * side, -SPOT.y)
	_start("over", {"at": at, "spot": spot, "side": side, "g": "over1" if side > 0 else "over2"})
	salt.bulge(at, BULGE)
	_say("mirror_crack", -4.0)


func _do_over(m: Dictionary, _dt: float) -> bool:
	var t: float = m["t"] - BULGE
	if t < 0.0:
		return false
	var g: String = m["g"]
	if t < 1.0:
		_come_up(m, t, 0.7)
	t -= RISEN
	if t < 0.0:
		return false
	if _now(m, BULGE + RISEN + 0.18):
		_say("colossus_growl", 0.0)
	if t < PART:
		_pose(m["fig"], g, "part", int(t / PART * 11.0), m["at"])
		tell("heat", lerpf(-2.0, 0.4, t / PART))
	elif t < PART + HANG:
		var u := t - PART
		# (his entrance: held there till the fight takes him on)
		if m.get("wait", false) and u > 0.34:
			m["t"] -= _dt
			u = 0.34
		if u > 0.12:
			_pose(m["fig"], g, "draw", 0 if u < 0.32 else 1, m["at"])
		tell("heat", 0.4 + u * 2.6)
		if _now(m, BULGE + RISEN + PART):
			_say("colossus_roar", 2.0)
	else:
		t -= PART + HANG
		var D: Vector2 = m["spot"]
		# (HIS FIGHT: he has come down on bare salt, and it holds)
		if t >= 0.225 and not m.has("salt"):
			m["salt"] = salt.salt_at(D) if salt.FIGHT else null
			if m["salt"] != null:
				_fell(m, D)
		if m.get("salt") != null:
			var u := t - 0.225
			if u < FELLED:
				_lie_felled(m, u, _dt)
				return false
			if not m.has("broke"):
				m["broke"] = true
				m.erase("head")
				tell("flash", 0.0)
				_away(m["fig"])
				m["fig"] = _figure(6, 0.0, 0.0, SPOT.x * m["side"], SPOT.y)
				_break_salt(m["salt"])
			t -= FELLED
		if t < 0.42:
			# (cut in pieces from here on: he stands across the depth of the floor)
			if m.get("cut") == null:
				m["cut"] = true
				_away(m["fig"])
				m["fig"] = _figure(6, 0.0, 0.0, SPOT.x * m["side"], SPOT.y)
			_pose(m["fig"], g, "fall", _by(FALL, t), m["at"])
			tell("heat", 1.6)
		else:
			var u := t - 0.42
			if u < 1.0:
				_pose(m["fig"], g, "pass", int(u * 17.0) % 8, m["at"])
			else:
				var i := int((u - 1.0) * 17.0)
				if i < count(g, "tail"):
					_pose(m["fig"], g, "tail", i, m["at"])
				elif m.get("fig") != null:
					_away(m["fig"])
					m["fig"] = null
					_spray(D, 26, 4.4, Color("#fff4e6"), 1.0)
					_say("colossus_water_slam", -7.0)
					m["left"] = m["t"]
					salt.heal(m["hole2"], 4.5)
			if u >= 1.45 and not m.has("healed"):
				m["healed"] = true
				salt.heal(m["hole"], 2.4)
			_ring_down(m, u - 1.45)
		if t >= 0.225 and m.get("hole2") == null:
			m["hole2"] = salt.shatter(D, 6.4)
			m["crown2"] = _thing("crown", 1.6)
			m["hit"] = t
			throw_slabs(D, 11, 7.4)
			throw_slabs(D, 12, 5.8, 0.3)
			_spray(D, 60, 7.0, Color("#fff4e6"), 1.8)
			for i in 4:
				salt.ring(off(D, randf_range(-2, 2), randf_range(-3, 3)), 72.0)
			_kick(13.0)
			_say("colossus_water_slam", 2.0)
			_say("mirror_break", 0.0)
			_say("colossus_smash", 0.0)
			if not m.has("broke"):
				_hit("fall", D, 2.6)
		if m.get("crown2") != null:
			_crown(m, "crown2", D, t - m["hit"], 0.9)
	return m.get("left") != null and m["t"] > m["left"] + 0.3


## (his fight:) how long he lies on the salt that felled him.
const FELLED := 4.0

func _fell(m: Dictionary, D: Vector2) -> void:
	_away(m["fig"])
	m["fig"] = _figure(6, 0.0, 0.0, -2.9 * m["side"], 4.9)
	throw_slabs(D, 7, 5.0, 0.3)
	_spray(D, 60, 6.0, Color("#fffaf2"), 2.4)
	_kick(15.0)
	_say("colossus_smash", 1.0)
	_say("slab_quake", 1.0)
	_say("colossus_retch", -2.0)
	_hit("fall", D, 2.6)


func _lie_felled(m: Dictionary, u: float, dt: float) -> void:
	var g := "felled1" if m["side"] > 0 else "felled2"
	var s: float = m["side"]
	tell("heat", lerpf(1.6, -3.0, clampf(u / 0.5, 0.0, 1.0)))
	m["head"] = off(m["at"], -4.1 * s, 6.7)
	m["hurt"] = maxf(0.0, m.get("hurt", 0.0) - dt)
	if u < 0.34:
		_pose(m["fig"], g, "down", _by([0.07, 0.15, 0.24, 0.34], u), m["at"])
	elif m["hurt"] > 0.0:
		_pose(m["fig"], g, "hit", 0 if m["hurt"] > 0.12 else 1, m["at"])
	else:
		_pose(m["fig"], g, "lie", [0, 1, 2, 1][int(u * 5.0) % 4], m["at"])
	tell("flash", 0.3 if m["hurt"] > 0.19 else 0.0)
	# (the salt under him going, a crack at a time)
	if u > FELLED - 1.1 and fmod(u, 0.24) < dt:
		_say("mirror_crack", -6.0)
		_spray(off(m["spot"], randf_range(-3, 3), randf_range(-1.5, 1.5)), 9, 3.0, Color("#fffaf2"), 0.4)


func _break_salt(s: Dictionary) -> void:
	var p: Vector2 = s["at"]
	salt.unsalt(s)
	var h: Dictionary = salt.shatter(p, 5.6)
	salt.heal(h, 3.0)
	for i in 5:
		throw_slabs(off(p, randf_range(-2.6, 2.6), randf_range(-1.8, 1.8)), 3, randf_range(5.0, 8.5), 1.0 if i % 2 else 0.9)
	_spray(p, 70, 6.5, Color("#fffaf2"), 2.8)
	_say("break_glass", 0.0)


# === STAND ===

const LOOK_UP := 0.5

## (`way`: 0 hanging over the hero, the hand open; 1 swaying from side to side, looking, the hand half shut; 2 as 0, and reared straight up
## with the petals wide before he goes)
const REAR := 0.95

func stand(at: Vector2, stay := 3.0, way := 0) -> void:
	_start("stand", {"at": at, "stay": stay, "look": 0.0, "way": way})
	salt.bulge(at, BULGE)
	_say("mirror_crack", -4.0)
	_say("colossus_boil", -8.0)


func _do_stand(m: Dictionary, dt: float) -> bool:
	var t: float = m["t"] - BULGE
	if t < 0.0:
		return false
	var at: Vector2 = m["at"]
	if t < 1.0:
		_come_up(m, t, 0.85)
	t -= RISEN
	if t < 0.0:
		return false
	m["hurt"] = maxf(0.0, m.get("hurt", 0.0) - dt)
	tell("flash", 0.2 if m["hurt"] > 0.19 else 0.0)
	if t < LOOK_UP:
		_pose(m["fig"], "breath", "turn", int(t / LOOK_UP * (6.0 if m["way"] != 1 else 4.0)), at)
		tell("heat", lerpf(-2.0, 0.0, t / LOOK_UP))
		return false
	t -= LOOK_UP
	if m["way"] == 1 and t < m["stay"]:
		if _now(m, BULGE + RISEN + LOOK_UP):
			_say("colossus_growl", -3.0)
		_pose(m["fig"], "sway", "sway", clampi(roundi(2.0 + 2.3 * sin(t * 2.6)), 0, 4), at)
		tell("heat", -1.0 + 0.6 * sin(t * 4.0))
		return false
	if m["way"] == 2 and t >= m["stay"] - REAR and t < m["stay"]:
		var r: float = t - m["stay"] + REAR
		if not m.has("reared"):
			m["reared"] = true
			_say("colossus_roar", 0.0)
			_spray(at, 30, 6.0, Color("#fff4e6"), 1.6)
			_kick(4.0)
		_pose(m["fig"], "sway", "rear", 0 if r < 0.1 else (1 if r < 0.24 else 2), at)
		tell("heat", 2.0)
		return false
	if t < m["stay"]:
		if _now(m, BULGE + RISEN + LOOK_UP):
			_say("colossus_growl", -1.0)
		# (after the hero, no quicker than so big a neck can)
		var d: Vector2 = hero.world - at
		var want := clampf(rad_to_deg(atan2((d.x - d.y), (d.x + d.y))), -64.0, 64.0)
		m["look"] = move_toward(m["look"], want, 95.0 * dt)
		var back := clampf((m["stay"] - t) / 0.3, 0.0, 1.0)
		_pose(m["fig"], "breath", "look", roundi(m["look"] * back / 16.0) + 4, at)
		tell("heat", 0.7 * sin(t * 3.0))
		return false
	t -= m["stay"]
	tell("flash", 0.0)
	if t < 0.3:
		_pose(m["fig"], "breath", "turn", 5 - int(t / 0.3 * 6.0), at)
		return false
	return _go_down(m, t - 0.3)


## A slab heaved up out of the water by `from`, to come down on `to` in `secs`: it strikes there.
func heave(from: Vector2, to: Vector2, secs: float, kind := "slab") -> void:
	var n := _slabs.size()
	throw_slabs(from, 1, 8.0, 1.0)
	if _slabs.size() > n:
		var s: Dictionary = _slabs[-1]
		s["list"] = "slab0"
		s["at"] = from
		s["v"] = (to - from) / secs
		s["z"] = 0.6
		s["vz"] = 10.5 * secs - 0.6 / secs
		s["strikes"] = to
		s["kind"] = kind
	_spray(from, 16, 5.0, Color("#fff4e6"), 0.5)
	_say("colossus_tentacle_slam", -7.0)


# --- his fight: where he is ---

## What of him stands over the water now, to be struck and not walked through: [place, how thick, a tile round].
func body() -> Array:
	var out: Array = []
	for m in moves:
		if m.get("fig") == null:
			continue
		var at: Vector2 = m["at"]
		match m["kind"]:
			"burst", "stand", "breath", "over":
				# (out past the slabs stood up round his hole: whoever strikes him is seen whole before them)
				out.append([at, 2.15])
				if m["kind"] == "over" and m.get("hole2") != null:
					out.append([m["spot"], 1.4])
				if m.has("head"):
					var h: Vector2 = m["head"]
					out.append([at.lerp(h, 0.5), 1.2])
					out.append([h, 1.9 if m["kind"] == "over" else 1.35])
			"gate":
				var a1: float = absf(GATE.x) * m["way"]
				var q := off(at, a1, GATE.y * m["way"])
				out.append([at, 1.3])
				if m.get("hole2") != null:
					out.append([q, 1.3])
				if m.has("down"):
					for k in [0.25, 0.5, 0.75]:
						out.append([at.lerp(q, k) + off(Vector2.ZERO, 0.0, 0.8), 1.2])
	return out


# === GATES ===

const LEAD := 0.95
const EVERY := 1.12

## Arches in a row from `from` toward the screen's left (`way` -1) or right (1), `n` of them, the last coming down where it stands.
func gates(from: Vector2, n := 4, way := -1, last_falls := true) -> void:
	for i in n:
		var step_a := (absf(GATE.x) + GAP) * way
		_start("gate", {"at": off(from, step_a * i, (sin(i * 1.9) * 0.7)), "wait": EVERY * i, "g": "gate1" if way < 0 else "gate2", "way": way, "drops": last_falls and i == n - 1})
	tell("heat", 0.0)
	_say("colossus_rise", -2.0)


func _do_gate(m: Dictionary, _dt: float) -> bool:
	var t: float = m["t"] - m["wait"]
	var a1: float = absf(GATE.x) * m["way"]
	var b1: float = GATE.y * -m["way"] * -1.0
	var out := off(m["at"], a1, b1)
	if t < 0.0:
		if t > -0.3 and not m.has("told"):
			m["told"] = true
			salt.bulge(m["at"], 0.3)
		return false
	if m.get("fig") == null and m.get("over") == null:
		m["fig"] = _figure(5, 0.0, 0.0, a1, b1)
		m["hole"] = salt.shatter(m["at"], 4.0)
		m["crown"] = _thing("crown", 0.9)
		throw_slabs(m["at"], 5, 6.4, 0.9)
		_kick(4.5)
		_say("mirror_break", -6.0)
		_say("colossus_tentacle_slam", -4.0)
		_hit("gate_up", m["at"], 1.6)
	_crown(m, "crown", m["at"], t * 1.9, 0.8)
	var g: String = m["g"]
	if t >= LEAD * 0.86 and m.get("hole2") == null:
		m["hole2"] = salt.shatter(out, 4.0)
		m["crown2"] = _thing("crown", 0.9)
		m["hit"] = t
		throw_slabs(out, 5, 6.0, 0.9)
		_kick(6.0)
		_say("colossus_water_slam", -3.0)
		_hit("gate_in", out, 1.9)
	if m.get("crown2") != null:
		_crown(m, "crown2", out, (t - m["hit"]) * 1.9, 0.8)
	var pass_t := 2.35 if not m["drops"] else 0.75
	if t < LEAD:
		_pose(m["fig"], g, "lead", int(t / LEAD * 21.0), m["at"])
	elif t < LEAD + pass_t:
		_pose(m["fig"], g, "pass", int((t - LEAD) * 17.0) % 8, m["at"])
		if fmod(t, 0.7) < 0.034:
			_say("singing_stones", -13.0)
	elif m["drops"] and g == "gate1":
		var u := t - LEAD - pass_t
		const D := [0.13, 0.2, 0.25, 0.32, 1.0]
		if u < 1.0:
			_pose(m["fig"], g, "drop", _by(D, u), m["at"])
		elif u < 1.45:
			_pose(m["fig"], g, "sink", int((u - 1.0) / 0.15), m["at"])
		elif m.get("fig") != null:
			_away(m["fig"])
			m["fig"] = null
			m["over"] = t
			salt.heal(m["hole"], 3.0)
			salt.heal(m["hole2"], 3.0)
			salt.heal(m["hole3"], 3.0)
		if u >= 0.2 and not m.has("down"):
			m["down"] = true
			var mid := off(m["at"], a1 * 0.5, b1 * 0.5 + 0.8)
			m["hole3"] = salt.shatter(mid, 5.4)
			for i in 5:
				var p := off(m["at"], a1 * (i + 0.5) / 5.0, b1 * (i + 0.5) / 5.0 + 1.6)
				_spray(p, 18, 6.0, Color("#fff4e6"), 0.8)
				throw_slabs(p, 3, 6.6, 0.9)
				salt.ring(p, 72.0)
			_kick(12.0)
			_say("colossus_smash", 1.0)
			_say("slab_quake", 0.0)
			line = [off(m["at"], 0.0, 0.8), off(m["at"], a1, b1 + 0.8)]
			_hit("crush", mid, 3.4)
	else:
		var i := int((t - LEAD - pass_t) * 17.0)
		if i < count(g, "tail"):
			_pose(m["fig"], g, "tail", i, m["at"])
		elif m.get("fig") != null:
			_away(m["fig"])
			m["fig"] = null
			m["over"] = t
			salt.heal(m["hole"], 2.0)
			salt.heal(m["hole2"], 3.0)
			_spray(out, 18, 4.0)
	return m.get("over") != null and m.get("crown2") == null


# === BREATH ===

const TURN := 0.55
const SUCK := 1.35
const SWEEP := 2.1
const REACH := 17.0

## His neck out at `at`; the beam goes from `from` to `to` (degrees round from straight at the eye, 64 at the most either way).
func breath(at: Vector2, from := -60.0, to := 60.0, spent := 2.6) -> void:
	breath_as(at, [{"secs": 0.22, "from": from, "to": from, "on": true}, {"secs": SWEEP - 0.42, "from": from, "to": to, "on": true}, {"secs": 0.2, "from": to, "to": to, "on": true}], spent)


## His breath by its `plan`, one part after another: {secs, from, to, on (whether it burns), then (degrees it will go to next, told by the lake
## splitting that way and by his neck drawn back)}.
func breath_as(at: Vector2, plan: Array, spent: float) -> Dictionary:
	var long := 0.0
	for q in plan:
		long += q["secs"]
	salt.bulge(at, BULGE)
	_say("mirror_crack", -4.0)
	return _start("breath", {"at": at, "from": plan[0]["from"], "plan": plan, "long": long, "spent": spent})


## What he is at, `t` after his fire first comes: the part of his plan, how long it has run, which way the beam lies, how long it has burnt.
static func part_at(m: Dictionary, t: float) -> Dictionary:
	var since := 0.0
	for i in m["plan"].size():
		var q: Dictionary = m["plan"][i]
		if t < q["secs"] or i == m["plan"].size() - 1:
			var u := clampf(t / float(q["secs"]), 0.0, 1.0)
			return {"q": q, "i": i, "t": t, "ang": lerpf(q["from"], q["to"], lerpf(u, smoothstep(0.0, 1.0, u), 0.4)), "since": since + t}
		t -= q["secs"]
		since = since + float(q["secs"]) if q["on"] else 0.0
	return {}


## The beam's own line over the lake, lying `ang` degrees round `at`.
static func line_at(at: Vector2, ang: float) -> Array:
	var d := _way(ang)
	return [off(at, d.x * 4.4, d.y * 4.4), off(at, d.x * REACH, d.y * REACH)]


## What burns now: his beam along the water, [from, to]; or where it will be `soon` from now (before it burns at all: where it begins).
func rays(soon := 0.0) -> Array:
	var out: Array = []
	for m in moves:
		if m["kind"] != "breath" or (m.get("beam", 0.0) <= 0.12 and not (soon > 0.0 and not m.has("line"))):
			continue
		if m.get("beam", 0.0) <= 0.12:
			out.append(line_at(m["at"], m["from"]))
			continue
		var t: float = m["burning"] + soon
		var p := part_at(m, t)
		if t < m["long"] and p["q"]["on"]:
			out.append(line_at(m["at"], p["ang"]))
	return out


## How strongly he draws whoever is loose toward him now, tiles a second (0: not), and from where.
func pull() -> Array:
	for m in moves:
		if m["kind"] == "breath" and m.get("pull", 0.0) > 0.0:
			return [m["at"], m["pull"]]
	return []


func _do_breath(m: Dictionary, dt: float) -> bool:
	var t: float = m["t"] - BULGE
	if t < 0.0:
		return false
	var at: Vector2 = m["at"]
	if t < 1.0:
		_come_up(m, t, 0.65)
		for p in m["fig"]["parts"]:
			p.glows = true
	t -= RISEN
	if t < 0.0:
		return false
	m["pull"] = 0.0
	m["beam"] = 0.0
	var ang: float = m["from"]
	if t < TURN:
		_pose(m["fig"], "breath", "turn", int(t / TURN * 6.0), at)
		tell("heat", lerpf(-2.0, 0.0, t / TURN))
		return false
	t -= TURN
	if t < SUCK:
		if _now(m, BULGE + RISEN + TURN):
			_say("colossus_gaze_charge", 2.0)
			_say("gust", 0.0)
		# (round to where it will begin, then drawn back, everything loose coming to him)
		var u := t / SUCK
		var a := lerpf(0.0, ang, smoothstep(0.0, 0.3, u))
		if u > 0.35 and absf(ang) > 50.0:
			_pose(m["fig"], "breath", "suck", 0 if ang < 0.0 else 1, at)
		else:
			_pose(m["fig"], "breath", "look", roundi(a / 16.0) + 4, at)
		tell("heat", lerpf(0.0, 3.0, u * u))
		# (it glows deep down first, then up his neck, plate by plate, then behind the petals of his mouth)
		_glow_up(at, u, 1.0)
		if u > 0.55:
			_light(at, a, 0.55 * smoothstep(0.55, 1.0, u))
		m["pull"] = 3.4 * smoothstep(0.0, 0.25, u)
		beam.drink(at, a, 6 if u < 0.88 else 0)
		if fmod(t, 0.12) < dt:
			salt.ring(off(at, randf_range(-6.0, 6.0), randf_range(2.0, 8.0)), 40.0)
		# (and the lake begins to split, the way it will go)
		var first := 0.0
		for q in m["plan"]:
			first = q["to"] - q["from"]
			if first != 0.0:
				break
		beam.set_to(at, a, ang, 0.0, 0.0, 22.0 * smoothstep(0.35, 1.0, u), signf(first) if first != 0.0 else 1.0)
		return false
	t -= SUCK
	var SW: float = m["long"]
	if t < SW:
		m["burning"] = t
		var p := part_at(m, t)
		var q: Dictionary = p["q"]
		ang = p["ang"]
		m["ang"] = ang
		var next: Dictionary = m["plan"][p["i"] + 1] if p["i"] + 1 < m["plan"].size() else {}
		if q["on"]:
			var stops: bool = next.is_empty() or not next["on"]
			m["beam"] = minf(1.0, minf(float(p["since"]) / 0.09, (float(q["secs"]) - float(p["t"])) / 0.12 if stops else 1.0))
			if not m.get("lit", false):
				m["lit"] = true
				_say("colossus_gaze_beam", 3.0)
				_say("beam", 0.0)
				_say("colossus_burst", -3.0)
				_kick(8.0)
			elif fmod(float(p["since"]), 0.8) < dt:
				_say("beamHum", -2.0)
				_say("break_glass", -10.0)
				_kick(2.0)
		else:
			m["lit"] = false
		var way := signf(float(q["to"]) - float(q["from"]))
		var ahead := 16.0
		var shown := ang
		var u := clampf(float(p["t"]) / float(q["secs"]), 0.0, 1.0)
		if q.has("then"):
			# (HE IS ABOUT TO DO OTHERWISE: his head goes back, he fills again from below, and the lake splits the new way)
			way = signf(float(q["then"]) - ang) if q["on"] else signf(float(q["then"]) - float(q["to"]))
			ahead = 26.0 * smoothstep(0.0, 0.7, u)
			shown = clampf(ang - way * 17.0 * sin(u * PI), -64.0, 64.0)
			_glow_up(at, u, 1.0)
			if fmod(float(p["t"]), 0.3) < dt:
				_say("mirror_crack", -6.0)
			if not q["on"]:
				beam.drink(at, shown, 4)
		else:
			tell("rise", Vector2(-1e6, 0.34))
		if way == 0.0:
			way = signf(float(next.get("to", ang + 1.0)) - ang)
			ahead = 0.0 if next.is_empty() else ahead
		var i := roundi(shown / 16.0)
		_pose(m["fig"], "breath", "look", i + 4, at)
		tell("heat", 3.0 if q["on"] else 1.0)
		beam.set_to(at, i * 16.0, ang if q["on"] else float(q["to"]), m["beam"], p["since"], ahead, way if way != 0.0 else 1.0)
		if not q["on"]:
			_light(at, shown, 0.5)
			return false
		_light(at, i * 16.0, m["beam"])
		var d := _way(ang)
		var L := off(at, d.x, d.y) - at
		if fmod(t, 0.09) < dt:
			salt.ring(at + L * randf_range(5.0, REACH), 60.0)
		m["line"] = line_at(at, ang)
		if SW - t > 0.1:
			_hit("beam", at + L * 4.6, REACH - 4.6)
		return false
	t -= SW
	if _now(m, BULGE + RISEN + TURN + SUCK + SW):
		beam.set_to(at, ang, m["ang"], 0.0, 0.0, 0.0, 1.0)
		_unlit()
	if t < 0.55:
		const D := [0.13, 0.22, 0.28, 0.34, 0.42, 0.55]
		_pose(m["fig"], "spent", "down", _by(D, t), at)
		tell("heat", lerpf(1.0, -3.0, t / 0.55))
		if _now(m, BULGE + RISEN + TURN + SUCK + SW + 0.28):
			_kick(3.0)
			_say("slam", 0.0)
			_say("colossus_retch", -3.0)
			var h := off(at, -5.4, 2.6)
			_spray(h, 34, 4.6, Color("#fff4e6"), 1.4)
			for i in 4:
				salt.ring(off(h, randf_range(-2, 2), randf_range(-1, 2)), 72.0)
		return false
	t -= 0.55
	if t < m["spent"]:
		m["head"] = off(at, -5.0, 2.0)
		m["hurt"] = maxf(0.0, m.get("hurt", 0.0) - dt)
		if m["hurt"] > 0.0:
			_pose(m["fig"], "spent", "hit", 0 if m["hurt"] > 0.12 else 1, at)
			tell("flash", 0.3 if m["hurt"] > 0.19 else 0.0)
		else:
			tell("flash", 0.0)
			_pose(m["fig"], "spent", "lie", int(t * 5.0) % 4, at)
		return false
	m.erase("head")
	tell("flash", 0.0)
	t -= m["spent"]
	if t < 0.5:
		_pose(m["fig"], "spent", "down", 5 - int(t / 0.5 * 6.0), at)
		return false
	t -= 0.5
	if t < 0.35:
		_pose(m["fig"], "breath", "turn", 5 - int(t / 0.35 * 6.0), at)
		return false
	return _go_down(m, t - 0.35)


## The glow within him, `u` of its way up from the water to the petals of his mouth.
func _glow_up(at: Vector2, u: float, k: float) -> void:
	var y := Iso.to_screen(at.x, at.y).y
	tell("rise", Vector2(y + 20.0 - 330.0 * smoothstep(0.0, 0.86, u), k))


## His fire's light on him, his head turned `deg`: from his mouth to where it comes down.
func _light(at: Vector2, deg: float, k: float) -> void:
	var d := _way(deg)
	var o := Iso.to_screen(at.x, at.y)
	tell("glare", Vector4(o.x + d.x * 2.7 * PXA, o.y + d.y * 2.7 * PXB - 4.2 * PXZ, o.x + d.x * 5.4 * PXA, o.y + d.y * 5.4 * PXB))
	tell("bright", k)


func _unlit() -> void:
	tell("rise", Vector2(1e6, 0.0))
	tell("bright", 0.0)


## A blow on his head while he lies there.
func flinch() -> void:
	for m in moves:
		if m["kind"] == "stand" and not m.has("head") and m.get("hurt", 0.0) <= 0.0:
			m["hurt"] = 0.24
			_spray(off(m["at"], 0.0, 1.3), 9, 4.5, Color("#fffaf2"), 0.7)
			_say("crystal", -9.0)
		if m.has("head") and m.get("hurt", 0.0) <= 0.05:
			m["hurt"] = 0.24
			_spray(m["head"], 14, 4.5, Color("#fffaf2"), 0.7)
			_spray(m["head"], 6, 4.0, Color("#cdbce4"), 0.7)
			_say("crystal", -3.0)
			_say("stone_hurt", -2.0)


static func _way(deg: float) -> Vector2:
	return Vector2(sin(deg_to_rad(deg)), cos(deg_to_rad(deg)))


# === DEATH ===

const LEAP := [0.06, 0.12, 0.19, 0.27, 0.37, 0.49, 0.63, 0.78, 0.92]
const FELL := [1.0, 1.07, 1.12, 1.18, 1.26, 9.0]
const LIT := 3.0

## His end, along the flat with its middle at `at`.
func death(at: Vector2) -> void:
	_start("death", {"at": at})
	salt.bulge(off(at, 9, -1), BULGE)
	_say("colossus_death_seize", 0.0)


func _do_death(m: Dictionary, _dt: float) -> bool:
	var t: float = m["t"] - BULGE
	if t < 0.0:
		return false
	var at: Vector2 = m["at"]
	var hole := off(at, 9, -1)
	var o := Iso.to_screen(at.x, at.y)
	if m.get("fig") == null and not m.has("gone"):
		m["fig"] = _figure(1, 0.0, 0.4)
		m["hole"] = salt.shatter(hole, 7.0)
		m["crown"] = _thing("crown", -0.4)
		throw_slabs(hole, 14, 9.5)
		throw_slabs(hole, 10, 7.0, 0.3)
		_spray(hole, 70, 8.0, Color("#fff4e6"), 1.8)
		_kick(10.0)
		_say("mirror_break", 1.0)
		_say("colossus_burst", 0.0)
		_say("colossus_roar", 3.0)
	if m.get("crown") != null:
		_crown(m, "crown", hole, t, 0.9)
	tell("heat", lerpf(2.0, -5.0, clampf((t - 0.9) / 1.6, 0.0, 1.0)))
	if t < 0.92:
		_pose(m["fig"], "death", "leap", _by(LEAP, t), at)
		return false
	if m.get("fig") != null:
		_pose(m["fig"], "death", "fell", _by(FELL, t), at)
	if _now(m, BULGE + 1.07):
		m["hole2"] = salt.shatter(at, 9.5)
		for i in 9:
			var p := off(at, -8.6 + i * 2.1, 1.6 + 0.6 * sin(i * 2.0))
			_spray(p, 24, 6.6, Color("#fff4e6"), 0.9)
			throw_slabs(p, 3, 7.6, 0.9 if i % 2 else 1.0)
			salt.ring(p, 72.0)
		_kick(17.0)
		_say("colossus_smash", 3.0)
		_say("slab_quake", 3.0)
		_say("colossus_water_slam", 2.0)
	t -= 2.35
	if t < 0.0:
		return false
	# (THE LIGHT goes along him from his tail to his head, each crystal rung as it passes; behind it he is dust, going up)
	var x := lerpf(500.0, -560.0, clampf(t / LIT, 0.0, 1.0) ** 1.15)
	var gone := lerpf(700.0, -640.0, clampf((t - 0.35) / (LIT + 0.35), 0.0, 1.0) ** 1.1)
	if m.get("fig") != null:
		tell("lit", o.x + x)
		tell("gone", o.x + gone)
	if t < LIT and fmod(t, 0.13) < 0.034:
		_say("crystal", lerpf(-8.0, -1.0, t / LIT))
	if _now(m, BULGE + 2.35):
		_say("colossus_death_melt", -3.0)
		salt.heal(m["hole"], LIT)
		salt.heal(m["hole2"], LIT + 0.4)
	if gone < 470.0 and gone > -520.0:
		for i in 9:
			var a := gone / PXA + randf_range(0.0, 2.6)
			_motes.append({"at": off(at, a, randf_range(-0.6, 1.2)), "v": Vector2(0.5, -0.5) * randf_range(0.2, 1.6), "z": randf_range(0.1, 2.9), "vz": randf_range(0.7, 2.6), "g": 0.0, "t": 0.0, "life": randf_range(1.1, 2.6),
				"c": [Color("#fffaf2"), Color("#e8bcb4"), Color("#cdbce4"), Color("#fff0d0")][i % 4], "s": 3.0 if i % 3 == 0 else 2.0})
	if t > LIT + 0.75 and m.get("fig") != null:
		_away(m["fig"])
		m["fig"] = null
		m["gone"] = true
		tell("lit", 1e6)
		tell("gone", 1e6)
		_say("choir_rise", -4.0)
	return t > LIT + 3.0
