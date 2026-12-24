## THE QUEEN OF GLASS FALLS, AND HER COPIES OF THE HERO WITH HER (gqueen_anew.gd, off with it; act3/gqueen.gd died). From the moment she falls they
## stand still in the pose they are in and are no more of the fight. As the crack runs down her and what it has passed is glass, so it runs down
## them; and while she kneels as glass they break, one after the other, each into great panes that tip, fall and lie, before her crown falls.
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const GP := preload("res://scripts/act2/gp.gd")
const Glass := preload("res://scripts/gqueen_anew.gd")
## (her death's own moments: src/art/gqueen_anew_moves.ts die; the first copy breaks, and the next so much later; how long the panes fall, lie, go)
const RUNS := [1.15, 1.55]
const BREAKS := 1.88
const NEXT := 0.19
const LAST := 0.65
const LIES := 1.6
const GOES := 0.6
const COLS := 2
const ROWS := 5

const CODE := """
shader_type canvas_item;
// (his picture's box on its sheet; how far down him the crack has run)
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
uniform float ran = 0.0;
varying vec4 own;
void vertex() { own = COLOR; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 at = (UV - box.xy) / (box.zw - box.xy);
	float edge = ran * 1.25 - 0.1 + 0.05 * sin(at.x * 21.0) + 0.04 * sin(at.x * 47.0 + 1.0);
	if (at.y < edge) {
		float l = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		vec3 g = l < 0.16 ? vec3(0.114, 0.102, 0.298) : l < 0.34 ? vec3(0.27, 0.29, 0.56) : l < 0.56 ? vec3(0.435, 0.478, 0.816) : l < 0.8 ? vec3(0.725, 0.784, 1.0) : vec3(1.0);
		// (a band of light lying across it)
		float band = fract(at.x * 0.55 + at.y * 1.1);
		g = band > 0.42 && band < 0.52 ? mix(g, vec3(0.86, 0.9, 1.0), 0.55) : g;
		c = vec4(g, c.a * 0.84);
		if (edge - at.y < 0.035) c.rgb = vec3(1.0);
	}
	COLOR = vec4(mix(c.rgb, vec3(1.0), 1.0 - own.r), c.a * own.a);
}
"""
static var _shader: Shader = null

var t := 0.0
var breaks := 0.0
var sfx
var _s: Sprite2D
var _panes: Array = []
var _broke := false


## Each of her copies set in glass (act3/gqueen.gd died): those still up put out of the fight, and those he has struck down already, who stand there
## grey a while.
static func take(m) -> void:
	var up: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and o.kind == "reflection" and o.pack_id == m.pack_id and (not o.dead or (o.is_visible_in_tree() and o.modulate.a > 0.3)))
	# (the nearest to her first)
	up.sort_custom(func(a, b): return a.world.distance_to(m.world) < b.world.distance_to(m.world))
	for p in m.mgr.perils.list:
		if p.get("src") in up:
			p["dur"] = minf(float(p.get("dur", 0.0)), float(p["t"]))
	for i in up.size():
		var o = up[i]
		var S: Sprite2D = o._sprite
		if S != null and S.texture is AtlasTexture and S.visible and o.is_visible_in_tree():
			var g = load("res://scripts/gqueen_anew_fall.gd").new()
			g.breaks = BREAKS + minf(NEXT, LAST / up.size()) * i
			g.sfx = m.mgr.sfx
			g._from(o, S)
			o.get_parent().add_child(g)
		o.h2.a1["glass"] = true
		if not o.dead:
			o.life = 0.0
			o._die()


func _from(o, S: Sprite2D) -> void:
	position = o.position
	modulate = o.modulate
	_s = Sprite2D.new()
	_s.centered = false
	_s.texture = S.texture
	_s.offset = S.offset
	_s.flip_h = S.flip_h
	_s.scale = S.scale
	_s.position = S.position
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	var M := ShaderMaterial.new()
	M.shader = _shader
	var r: Rect2 = S.texture.region
	var all: Vector2 = S.texture.atlas.get_size()
	M.set_shader_parameter("box", Vector4(r.position.x / all.x, r.position.y / all.y, r.end.x / all.x, r.end.y / all.y))
	_s.material = M
	material = M
	Ink.dress(_s, S.texture)
	add_child(_s)


func _process(dt: float) -> void:
	t += dt
	var k := clampf((t - float(RUNS[0])) / (float(RUNS[1]) - float(RUNS[0])), 0.0, 1.0)
	_s.material.set_shader_parameter("ran", k if t >= float(RUNS[0]) else -1.0)
	if t >= breaks and not _broke:
		_broke = true
		_s.visible = false
		_cut()
		sfx.play("shatter", linear_to_db(0.7))
	if _broke:
		queue_redraw()
	if t > breaks + LIES + GOES:
		queue_free()


## Him cut into panes: a net of corners over his picture, each off its place a little, his edge the picture's own.
func _cut() -> void:
	var r: Rect2 = _s.texture.region
	var all: Vector2 = _s.texture.atlas.get_size()
	var seed := int(position.x * 7.0 + position.y * 13.0)
	var at := func(i: int, j: int) -> Vector2:
		var a := Vector2(float(i) / COLS, float(j) / ROWS)
		if i > 0 and i < COLS:
			a.x += (GP.hash(i + seed, j, 11) - 0.5) * 0.34
		if j > 0 and j < ROWS:
			a.y += (GP.hash(i + seed, j, 12) - 0.5) * 0.13
		return a
	for j in ROWS:
		for i in COLS:
			var q := [at.call(i, j), at.call(i + 1, j), at.call(i + 1, j + 1), at.call(i, j + 1)]
			var on := PackedVector2Array()
			var uv := PackedVector2Array()
			var mid := Vector2.ZERO
			for a: Vector2 in q:
				uv.append((r.position + a * r.size) / all)
				var b := Vector2(1.0 - a.x if _s.flip_h else a.x, a.y)
				var w: Vector2 = _s.position + (_s.offset + b * r.size) * _s.scale
				on.append(w)
				mid += w / 4.0
			for n in 4:
				on[n] -= mid
			_panes.append({"on": on, "uv": uv, "mid": mid, "h": GP.hash(i + seed, j, 13), "h2": GP.hash(i + seed, j, 14), "way": 1.0 if mid.x > 0.0 else -1.0, "row": j})


func _draw() -> void:
	if not _broke:
		return
	var s := t - breaks
	var gone := clampf((s - LIES) / GOES, 0.0, 1.0)
	for q in _panes:
		# (from the top down they let go; each falls to the floor about his feet, tipping as it goes, and lies)
		var u := maxf(0.0, s - 0.028 * float(q["row"]))
		var low: float = 4.0 + 16.0 * float(q["h"]) - q["mid"].y
		var land: float = sqrt(2.0 * maxf(low, 1.0) / 1500.0)
		var k := clampf(u / land, 0.0, 1.0)
		var at: Vector2 = q["mid"] + Vector2(float(q["way"]) * (14.0 + 40.0 * float(q["h2"])) * minf(u, land + 0.12), low * k * k)
		var turn: float = float(q["way"]) * (0.25 + 1.1 * float(q["h"])) * k
		var flat := lerpf(1.0, 0.34, smoothstep(0.55, 1.0, k))
		var X := Transform2D(Vector2(1, 0), Vector2(0, flat), at) * Transform2D(turn, Vector2.ZERO)
		# (white as it lets go, and once as it strikes the floor)
		var white := s < 0.05 or (u > land and u < land + 0.034)
		var col := Color(0.0 if white else 1.0, 1, 1, 1.0 - gone)
		draw_set_transform_matrix(X)
		draw_polygon(q["on"], PackedColorArray([col, col, col, col]), q["uv"], _s.texture.atlas)
	draw_set_transform_matrix(Transform2D.IDENTITY)
