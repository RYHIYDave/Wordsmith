## HIM UNDER THE MIRROR (salt.gd FIGHT; his picture worm_deep.bin, src/art/salt_moves.ts `deep`): all of him, dim and huge, shut, the
## light in his crystals going by, bent along the way he has swum. One picture laid on a ribbon of the floor: no more of it is drawn or
## worked out than he covers. Where his point stops, he comes up: as he goes up through the hole the ribbon runs out into it (`up`);
## gone in again elsewhere, it runs in from there (`from`). Drawn on the water, under the marks, the salt and every figure.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/salt_ink.gd")
## (his length in the picture; his spine's row in it; one step of the ribbon, picture pixels)
const LONG := 1046.0
const SPINE := 148.0
const STEP := 26.0

const LOOK := """
uniform vec4 fire;
uniform vec4 gems;
uniform float seen = 1.0;
varying float gone;
void vertex() { gone = COLOR.a; }
void fragment() {
	// (the water's own shiver over him, and slower and wider, the swell)
	vec2 q = floor(wp / 2.0);
	vec2 uv = UV + vec2(0.0, floor(1.4 * sin(q.y * 0.4 + now * 1.7) + 1.4 * sin(q.x * 0.09 - now * 2.3) + 0.5)) * TEXTURE_PIXEL_SIZE;
	if (uv.y < 0.0 || uv.y > 1.0) discard;
	float v = floor(textureLod(TEXTURE, uv, 0.0).r * 255.0 + 0.5);
	if (v < 0.5) discard;
	vec3 c = texelFetch(worm_inks, ivec2(int(v), 0), 0).rgb;
	float a = 0.62;
	if (v >= gems.x && v <= gems.y) {
		// (the light in his crystals, running from his head to his tail)
		float run = 0.5 + 0.5 * sin(UV.x * 22.0 - now * 7.0);
		c = c * (0.62 + 0.6 * run * run) + vec3(0.10, 0.03, 0.12) * run;
		a = 0.72 + 0.2 * run;
	} else if (v >= fire.x && v <= fire.y) {
		c = vec3(1.0, 0.36, 0.56) * (0.8 + 0.2 * sin(now * 9.0));
		a = 0.9;
	} else {
		c = mix(vec3(0.12, 0.07, 0.24), c * vec3(0.58, 0.47, 0.76), 0.35 + 0.65 * dot(c, vec3(0.33)));
	}
	COLOR = vec4(c, a * seen * gone);
}
"""

## The way he has come (picture pixels on the floor), his point its last; how much of him has gone up out of the water already.
var way := PackedVector2Array()
var up := 0.0
var seen := 0.0
var want := 0.0
var _go := {}
var _tex: Texture2D


func begin(mat: ShaderMaterial, inks: Texture2D, j: Dictionary) -> void:
	material = mat
	mat.set_shader_parameter("worm_inks", inks)
	mat.set_shader_parameter("fire", Vector4(j["fire"][0], j["fire"][1], 0, 0))
	mat.set_shader_parameter("gems", Vector4(j["rose"][0], j["violet"][1], 0, 0))
	_tex = Ink.sheet("worm_deep")


## In at `p` and not there before.
func from(p: Vector2) -> void:
	way = PackedVector2Array([Iso.to_screen(p.x, p.y)])
	up = 0.0
	_go = {}
	want = 1.0


## Where his point is, on the floor's own x and y.
func point() -> Vector2:
	return _floor(way[way.size() - 1]) if not way.is_empty() else Vector2.ZERO


static func _floor(s: Vector2) -> Vector2:
	return Vector2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5


## He swims by `through` to `to` in `secs`: off along the way he was going, round, and in to it.
func swim(through: Vector2, to: Vector2, secs: float) -> void:
	if way.is_empty():
		from(to + (through - to) * 2.0)
	want = 1.0
	up = 0.0
	var a := way[way.size() - 1]
	var h := (a - way[maxi(0, way.size() - 4)]).normalized()
	var b := Iso.to_screen(through.x, through.y)
	var c := Iso.to_screen(to.x, to.y)
	if h == Vector2.ZERO:
		h = (b - a).normalized()
	var mid := (c - a).normalized() if c.distance_to(a) > 60.0 else (b - a).normalized()
	var pts := PackedVector2Array()
	var k1 := a.distance_to(b) * 0.4
	var k2 := b.distance_to(c) * 0.4
	for i in 17:
		pts.append(a.bezier_interpolate(a + h * k1, b - mid * k1, b, i / 16.0))
	for i in range(1, 17):
		pts.append(b.bezier_interpolate(b + mid * k2, c - (c - b).normalized().rotated(0.5) * k2, c, i / 16.0))
	_go = {"p": pts, "t": 0.0, "secs": maxf(secs, 0.05), "i": 0.0}


func swimming() -> bool:
	return not _go.is_empty()


## His point brought to `p` (he hunts with the line on the water, a little behind its tip).
func to(p: Vector2) -> void:
	_go = {}
	_add(Iso.to_screen(p.x, p.y))


func _add(s: Vector2) -> void:
	if way.is_empty() or way[way.size() - 1].distance_to(s) >= 5.0:
		way.append(s)
	if way.size() > 420:
		way = way.slice(way.size() - 360)


func step(dt: float) -> void:
	seen = move_toward(seen, want, dt * 2.6)
	if not _go.is_empty():
		_go["t"] += dt
		var k: float = smoothstep(0.0, 1.0, _go["t"] / _go["secs"])
		var p: PackedVector2Array = _go["p"]
		var n := int(k * (p.size() - 1))
		for i in range(int(_go["i"]) + 1, n + 1):
			_add(p[i])
		_go["i"] = float(maxi(n, int(_go["i"])))
		var f := k * (p.size() - 1) - n
		if n < p.size() - 1 and f > 0.0:
			_add(p[n].lerp(p[n + 1], f))
		if _go["t"] >= _go["secs"]:
			_go = {}
	if material != null:
		material.set_shader_parameter("seen", seen)
	queue_redraw()


func _draw() -> void:
	if seen <= 0.01 or way.size() < 2 or up >= LONG:
		return
	# (places every STEP back from his point, and how far each is along him)
	var at: Array[Vector2] = [way[way.size() - 1]]
	var left := STEP
	var i := way.size() - 1
	var p := way[i]
	while i > 0 and at.size() * STEP < LONG - up + STEP:
		var q := way[i - 1]
		var d := p.distance_to(q)
		if d >= left:
			p = p.lerp(q, left / d)
			at.append(p)
			left = STEP
		else:
			left -= d
			p = q
			i -= 1
	if at.size() < 2:
		return
	var verts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var size := _tex.get_size()
	var side := Vector2.ZERO
	for k in at.size():
		var ahead := at[maxi(0, k - 2)]
		var behind := at[mini(at.size() - 1, k + 2)]
		var s := (ahead - behind).normalized().orthogonal()
		side = s if side == Vector2.ZERO else side.lerp(s, 0.6).normalized()
		var x := (2.0 + up + k * STEP) / size.x
		# (where he goes in, or his ribbon ends short of his tail: gone into the dark, not cut)
		var c := Color(1, 1, 1, clampf((at.size() - 1 - k) / 4.0, 0.0, 1.0) if at.size() * STEP < LONG - up else 1.0)
		verts.append(at[k] - side * SPINE)
		verts.append(at[k] + side * (size.y - SPINE))
		uvs.append(Vector2(minf(x, 1.0), 0.0))
		uvs.append(Vector2(minf(x, 1.0), 1.0))
		cols.append(c)
		cols.append(c)
		if k > 0:
			var o := k * 2
			idx.append_array([o - 2, o - 1, o, o - 1, o + 1, o])
	RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), idx, verts, cols, uvs, PackedInt32Array(), PackedFloat32Array(), _tex.get_rid())
