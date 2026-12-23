## GRIT OVER THE SCREEN (a bat's gob burst on him): about a second of it, thick at the screen's edges and thinning to nothing well before the hero.
## IT IS A MOMENT, NEVER THE WEATHER: once it has gone it does not come again for CLEARS seconds, however many burst on him.
## IT HIDES NOTHING THAT MATTERS: none of it within a wide round of him, and none over a red mark that still counts, wherever that is.
extends CanvasLayer

const Iso := preload("res://scripts/iso.gd")
const LASTS := 1.05
const CLEARS := 4.0
static var _last := -99.0
const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 size = vec2(633.0, 292.0);
uniform vec2 hero = vec2(316.0, 146.0);
uniform vec4 clear_of[10];
uniform float much = 0.0;
uniform float seed = 0.0;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float n2(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r2(i), r2(i + vec2(1.0, 0.0)), f.x), mix(r2(i + vec2(0.0, 1.0)), r2(i + vec2(1.0, 1.0)), f.x), f.y); }
void fragment() {
	vec2 p = UV * size;
	vec2 e = min(p, size - p) / size.y;
	float edge = 1.0 - smoothstep(0.0, 0.34, min(e.x * 0.62, e.y));
	float lump = n2(p / 46.0 + seed) * 0.65 + n2(p / 15.0 - seed) * 0.35;
	float thick = edge * sqrt(edge) * (0.16 + lump * 0.95) * much;
	thick *= smoothstep(size.y * 0.24, size.y * 0.44, length((p - hero) * vec2(1.0, 1.3)));
	for (int i = 0; i < 10; i++) if (clear_of[i].z > 0.0) thick *= smoothstep(1.0, 1.35, length((p - clear_of[i].xy) / clear_of[i].zw));
	vec2 g = floor(p / 3.0);
	float grain = r2(g + seed * 17.0);
	if (grain > thick) discard;
	float tone = r2(g * 1.7 + 5.0);
	vec3 c = tone < 0.3 ? vec3(0.55, 0.37, 0.41) : tone < 0.68 ? vec3(0.77, 0.56, 0.35) : tone < 0.92 ? vec3(0.88, 0.70, 0.42) : vec3(0.96, 0.84, 0.60);
	COLOR = vec4(c, 0.92);
}
"""
var hero
var perils
var _t := 0.0
var _pane: ColorRect


## Thrown over his screen now, if it has been clear long enough.
static func over(h, P) -> void:
	var tree = h.get_tree()
	if tree == null:
		return
	# (by the fight's own clock, which stops when the game does and begins again with a floor)
	var now := float(P._clock)
	if now >= _last and now < _last + LASTS + CLEARS:
		return
	_last = now
	var G = load("res://scripts/canyonfolk/grit.gd").new()
	G.name = "CanyonGrit"
	tree.root.add_child(G)
	G.hero = h
	G.perils = P
	G._pane.material.set_shader_parameter("seed", randf() * 9.0)


func _init() -> void:
	layer = 0
	_pane = ColorRect.new()
	_pane.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pane.mouse_filter = Control.MOUSE_FILTER_IGNORE
	# (made whole, and only then given to the pane: given first and filled after, it is drawn plain white)
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = CODE
	_pane.material = mat
	add_child(_pane)


## How much of it there is `t` seconds after: all at once, held, then sliding off.
static func much(t: float) -> float:
	return clampf(t / 0.05, 0.0, 1.0) * (1.0 - smoothstep(0.55, LASTS, t))


func _process(dt: float) -> void:
	_t += dt
	if _t >= LASTS or hero == null or not is_instance_valid(hero) or perils == null or not is_instance_valid(perils):
		queue_free()
		name = "CanyonGritGone"
		return
	var M := _pane.material as ShaderMaterial
	var view: Transform2D = hero.get_viewport().get_canvas_transform()
	M.set_shader_parameter("much", much(_t))
	M.set_shader_parameter("size", _pane.size)
	M.set_shader_parameter("hero", view * (hero.global_position + Vector2(0, -30)))
	var k := view.get_scale().x
	# (a packed list: given a plain one for `vec4 [10]`, the engine reads past its end)
	var rounds := PackedVector4Array()
	for p in perils.list:
		if rounds.size() >= 10:
			break
		for q in _rounds(p):
			var o: Vector2 = view * perils.to_global(Iso.to_screen(q[0].x, q[0].y))
			rounds.append(Vector4(o.x, o.y, float(q[1]) * 46.0 * k + 8.0, float(q[1]) * 23.0 * k + 8.0))
	rounds.resize(10)
	M.set_shader_parameter("clear_of", rounds)


## The rounds that take in a mark that still counts: [[where, how far, tiles], ...].
static func _rounds(p: Dictionary) -> Array:
	match str(p["kind"]):
		"lane", "aim":
			var a: Vector2 = p["a"]
			var b: Vector2 = p["b"]
			var r := maxf(0.8, a.distance_to(b) / 4.0)
			return [[a.lerp(b, 0.2), r], [a.lerp(b, 0.5), r], [a.lerp(b, 0.8), r]]
		"a1":
			var o := Vector2(p["x"], p["y"])
			if float(p["t"]) < float(p["hit"]):
				match str(p["a1"]):
					"canyon:row":
						var l := Vector2(p["fy"], -float(p["fx"]))
						return [[o, 1.5], [o + l * float(p["a"]) * 0.66, 1.5], [o - l * float(p["a"]) * 0.66, 1.5]]
					"dune:pillar": return [[o, float(p["a"]) * 1.1]]
					"canyon:gob": return [[o, 0.9]]
			if str(p["a1"]) == "vulture:line" and p.get("src") != null and is_instance_valid(p["src"]):
				return [[(o + p["src"].world) * 0.5, 2.0]]
	return []
