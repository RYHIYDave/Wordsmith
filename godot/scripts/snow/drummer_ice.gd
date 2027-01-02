## THE ICE HE STOOD IN SINCE THAT DAY, for his entrance (drummer_fight.gd `_entering`): his frozen picture laid over the waking one, in plates.
##   `crack`  0 to 1: one crack runs up out of his brow along the trunk to the club, forking
##   `shed`   0 to 1: plate by plate it leaves him, the club first, then the brow, the shoulder and the rump, and falls in slabs
extends Node2D

const Drummer := preload("res://scripts/snow/drummer.gd")
const CODE := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform float shed = 0.0;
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
	bool open = shed > 0.0 && near < 0.2;
	if (open && e < 0.05) c = vec3(0.24, 0.21, 0.46);
	else if (open && e < 0.09) c = vec3(1.0, 0.95, 0.91);
	else if (shed > 0.0 && near < 0.07) c = mix(c, vec3(1.0, 0.96, 0.94), 0.5);
	COLOR = vec4(c, 1.0);
}
"""
## (along the trunk of the picture he froze in, his brow to the club: dots from his own place)
const TRUNK := [Vector2(-94, -84), Vector2(-108, -88), Vector2(-122, -98), Vector2(-133, -111), Vector2(-142, -125), Vector2(-153, -137), Vector2(-167, -145), Vector2(-183, -147), Vector2(-198, -143), Vector2(-209, -128), Vector2(-216, -110), Vector2(-219, -86)]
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
	# (jagged: straight pieces, no two as long, thrown to either side; dark in its depth, one lit lip; it forks)
	var side := 1.0
	var k := 0.0
	var i := 0
	var F := []
	while k < u:
		var n := mini(int(k), TRUNK.size() - 2)
		var a: Vector2 = TRUNK[n]
		var b: Vector2 = TRUNK[n + 1]
		var out := (b - a).normalized().orthogonal() * side
		var q := a.lerp(b, k - n) + out * (3.0 + 5.0 * fmod(i * 0.618, 1.0))
		P.append(q)
		if i % 3 == 1:
			var w := (out + (b - a).normalized() * 0.7).normalized()
			F.append(PackedVector2Array([q, q + w * 8.0, q + w.rotated(0.8 * side) * 15.0]))
		side = -side
		k += 0.42 + 0.5 * fmod(i * 0.414, 1.0)
		i += 1
	P.append(tip())
	if P.size() < 2:
		return
	var lip := PackedVector2Array()
	for p in P:
		lip.append(p + Vector2(-1.6, -1.6))
	for f in F:
		_line.draw_polyline(f, Color(1.0, 0.97, 0.94), 1.6)
	_line.draw_polyline(lip, Color(1.0, 0.97, 0.94), 3.2)
	_line.draw_polyline(P, Color(0.05, 0.03, 0.14), 2.4)
