## THE ICE HE STOOD IN SINCE THAT DAY, for his entrance (drummer_fight.gd `_entering`): his frozen picture laid over the waking one, in plates.
##   `crack`  0 to 1: one crack runs up out of his brow along the trunk to the club, forking
##   `shed`   0 to 1: plate by plate it leaves him, the club first, then the brow, the shoulder and the rump, and falls in slabs
extends Node2D

const Drummer := preload("res://scripts/snow/drummer.gd")
const CODE := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform float shed = 0.0;
uniform float crack = 0.0;
varying vec2 at;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void vertex() { at = VERTEX; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (d == 0) discard;
	vec3 c = texelFetch(inks, ivec2(d, 0), 0).rgb;
	vec2 q = floor(at) / 36.0; vec2 cell = floor(q); float a = 9.0; float b = 9.0; vec2 mine = vec2(0.0);
	for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
		vec2 o = cell + vec2(float(x), float(y));
		vec2 m = o + vec2(r2(o), r2(o + 41.0));
		float l = length(m - q);
		if (l < a) { b = a; a = l; mine = m; } else if (l < b) b = l;
	}
	// (when this plate goes: along him, the club first)
	float goes = clamp((mine.x * 36.0 + 235.0) / 335.0, 0.0, 1.0) * 0.82 + r2(mine) * 0.16 + 0.01;
	if (goes < shed) discard;
	float e = b - a;
	float near = goes - shed;
	// (where two plates meet the ice has parted, sooner on the trunk, as the crack goes by)
	float runs = crack * 1.3 - clamp((-50.0 - at.x) / 190.0, 0.0, 1.0);
	bool open = (at.x < -46.0 && at.y < -60.0 && runs > 0.22) || (shed > 0.0 && near < 0.4);
	if (open && e < 0.075) c = vec3(0.11, 0.08, 0.26);
	else if (open && e < 0.15) c = vec3(1.0, 0.95, 0.91);
	else if (shed > 0.0 && near < 0.07) c = mix(c, vec3(1.0, 0.96, 0.94), 0.5);
	COLOR = vec4(c, 1.0);
}
"""
## (along the trunk of the picture he froze in, his brow to the club: dots from his own place)
const TRUNK := [Vector2(-52, -76), Vector2(-68, -98), Vector2(-84, -112), Vector2(-100, -130), Vector2(-117, -137), Vector2(-134, -149), Vector2(-150, -150), Vector2(-166, -155), Vector2(-178, -149), Vector2(-188, -136), Vector2(-196, -118), Vector2(-198, -98)]
var crack := 0.0
var shed := 0.0
var _mat: ShaderMaterial
var _body: Node2D
var _line: Node2D


func _init() -> void:
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = CODE
	_mat.set_shader_parameter("inks", load(Drummer.DIR + "inks.png"))
	scale = Vector2.ONE / Drummer.ZOOM
	_body = Node2D.new()
	_body.material = _mat
	_body.draw.connect(_plates)
	add_child(_body)
	_line = Node2D.new()
	_line.draw.connect(_crack)
	add_child(_line)


func set_to(c: float, s: float) -> void:
	crack = c
	shed = s
	_mat.set_shader_parameter("crack", c)
	_mat.set_shader_parameter("shed", s)
	_line.queue_redraw()


## Where along the trunk the crack's end is now.
func tip() -> Vector2:
	var u := clampf(crack, 0.0, 1.0) * (TRUNK.size() - 1)
	var i := mini(int(u), TRUNK.size() - 2)
	return (TRUNK[i] as Vector2).lerp(TRUNK[i + 1], u - i)


func _plates() -> void:
	var j := Drummer.info("frozen")
	var p: Dictionary = j["sides"]["-45"][0]
	var T := Drummer.sheets("frozen", 1)
	for L in [p["all"], p["own"].get("back1", []), p["own"].get("drum1", [])]:
		for i in range(0, L.size(), 7):
			_body.draw_texture_rect_region(T[int(L[i])], Rect2(L[i + 5], L[i + 6], L[i + 4], L[i + 3]), Rect2(L[i + 1], L[i + 2], L[i + 4], L[i + 3]), Color.WHITE, true)


func _crack() -> void:
	if crack <= 0.0 or shed > 0.12:
		return
	var P := PackedVector2Array()
	var u := clampf(crack, 0.0, 1.0) * (TRUNK.size() - 1)
	# (jagged: it goes by steps, now to one side, now to the other, and forks)
	for i in int(u * 3.0) + 1:
		var k := i / 3.0
		var n := mini(int(k), TRUNK.size() - 2)
		var a: Vector2 = TRUNK[n]
		var b: Vector2 = TRUNK[n + 1]
		var side := (b - a).normalized().orthogonal()
		P.append(a.lerp(b, k - n) + side * (sin(i * 12.99) * 5.0))
	P.append(tip())
	for i in range(4, P.size() - 2, 5):
		var w := (P[i] - P[i - 1]).normalized().rotated(1.1 if i % 2 == 0 else -1.0)
		var F := PackedVector2Array([P[i], P[i] + w * 7.0, P[i] + w.rotated(0.5) * 14.0])
		_line.draw_polyline(F, Color(1.0, 0.96, 0.93), 3.0)
		_line.draw_polyline(F, Color(0.11, 0.08, 0.26), 1.6)
	var off := PackedVector2Array()
	for p in P:
		off.append(p + Vector2(1.6, 1.2))
	if P.size() > 1:
		_line.draw_polyline(off, Color(1.0, 0.96, 0.93), 3.4)
		_line.draw_polyline(P, Color(0.11, 0.08, 0.26), 3.0)
