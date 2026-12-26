## WHAT LIES FLAT LIES ON THE GROUND, NEVER ON A WALL. His words, 26 Dec 2026, of the scorpion's poison: “covers the walls like it's plastered to the front of the
## screen”. WHY IT DID: in the places painted anew (solid_place.gd) the faces of the BACK walls, and what falls away past a rim, are part of the ground's own
## picture (src/art/solid/world.ts `look`: a wall nobody can stand behind is no piece that stands); only the near walls stand among the figures. So a flat mark,
## drawn over the ground, was drawn over those faces too.
##   THE CUT: of each dot of a mark it is asked whether there is ground at that very place (the map's own tiles and its tiles cut corner to corner); where there is
##     none, a wall's face, a rim, a drop or water, the dot is not drawn. A back wall's face rises over the wall itself, so the ground under its dots is the wall.
##   `lay(c, map)`       a canvas that draws only flat marks (perils.gd: the ordinary monsters' red fields, lanes, rings, scorches, all at once)
##   `cut(S, map)`       one picture of a flat mark (a Sprite2D among the figures): its own colours kept, whatever its shader. Called each frame; costs nothing once done.
##   `cut(S, map, 24.0)`  what lies there and STANDS so many dots high (a floor on fire): kept as long as the ground is no further than that under it.
extends RefCounted

const FloorMap := preload("res://scripts/floor_map.gd")
const HEAD := """
uniform sampler2D og_map : filter_nearest, repeat_disable, hint_default_black;
uniform float og_tall = 0.0;
varying vec2 og_at;
bool og_one(vec2 p, float up) {
	p.y += up * 24.0;
	vec2 w = vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5;
	ivec2 c = ivec2(floor(w)), s = textureSize(og_map, 0);
	if (c.x < 0 || c.y < 0 || c.x >= s.x || c.y >= s.y) return false;
	vec3 v = texelFetch(og_map, c, 0).rgb * 255.0;
	int k = int(v.g + 0.5);
	vec2 u = w - vec2(c);
	if (k == 1) { if (u.x + u.y < 1.0) return false; }
	else if (k == 2) { if (u.x + u.y > 1.0) return false; }
	else if (k == 3) { if (u.y > u.x) return false; }
	else if (k == 4) { if (u.x > u.y) return false; }
	else if (v.r < 128.0) return false;
	// (its ground so many levels up, or a flight of stairs from one to the next)
	float level = floor(v.b + 0.5);
	return level >= 100.0 || abs(level - 10.0 - up) < 0.5;
}
bool og_ground(vec2 p) { return og_one(p, 0.0) || og_one(p, 1.0) || og_one(p, -1.0); }
bool og_lies() {
	vec2 p = floor(og_at) + 0.5;
	for (int i = 0; i < 5; i++) {
		if (og_ground(p + vec2(0.0, og_tall * float(i) * 0.25))) return true;
		if (og_tall <= 0.0) return false;
	}
	return false;
}
"""
const PLAIN := "shader_type canvas_item;\nvoid vertex() {\n}\nvoid fragment() {\n}\n"
static var _shaders := {}
static var _mats := {}
static var _map_of := 0
static var _tex: Texture2D = null


## The map as the cut asks it: a tile a dot (red: ground or none; green: which half of it is wall; blue: how high it lies).
static func map_tex(map: FloorMap) -> Texture2D:
	if _map_of != map.get_instance_id() or _tex == null:
		_map_of = map.get_instance_id()
		_mats.clear()
		var b := PackedByteArray()
		b.resize(map.w * map.h * 3)
		for i in map.w * map.h:
			b[i * 3] = 255 if map.tiles[i] == FloorMap.FLOOR else 0
			var c := int(map.cut[i]) if i < map.cut.size() else 0
			b[i * 3 + 1] = FloorMap.cut_half(c) if c != 0 else 0
			b[i * 3 + 2] = 200 if i < map.stair.size() and int(map.stair[i]) != 0 else 10 + (int(map.height[i]) if i < map.height.size() else 0)
		_tex = ImageTexture.create_from_image(Image.create_from_data(map.w, map.h, false, Image.FORMAT_RGB8, b))
	return _tex


## The same shader, with the cut before everything else it does.
static func _with(sh: Shader) -> Shader:
	var key := sh.get_instance_id() if sh != null else 0
	if not _shaders.has(key):
		var code: String = sh.code if sh != null else PLAIN
		if not code.contains("void vertex()"):
			code = code.replace("void fragment()", "void vertex() {\n}\nvoid fragment()")
		var from := code.find("canvas_item;") + 12
		var modes := code.find("render_mode")
		if modes >= 0:
			from = code.find(";", modes) + 1
		code = code.insert(from, HEAD)
		code = _first(code, "void vertex()", "\n\tog_at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;")
		code = _first(code, "void fragment()", "\n\tif (!og_lies()) discard;")
		var out := Shader.new()
		out.code = code
		_shaders[key] = [out, sh]
	return _shaders[key][0]


static func _first(code: String, of: String, line: String) -> String:
	return code.insert(code.find("{", code.find(of)) + 1, line)


## The cut's own copy of a set of colours (one for all that wear it, on this floor).
static func _worn(own: Material, map: FloorMap, tall: float) -> ShaderMaterial:
	var tex := map_tex(map)
	var key := "%d %.0f" % [own.get_instance_id() if own != null else 0, tall]
	if not _mats.has(key):
		var M: ShaderMaterial = own.duplicate() if own is ShaderMaterial else ShaderMaterial.new()
		M.shader = _with(own.shader if own is ShaderMaterial else null)
		M.set_shader_parameter("og_map", tex)
		M.set_shader_parameter("og_tall", tall)
		M.set_meta("cut", true)
		M.set_meta("og", key)
		# (the one it was made of is held with it: a number is never given twice)
		_mats[key] = [M, own]
	return _mats[key][0]


static func cut(S: CanvasItem, map, tall := 0.0) -> void:
	if map == null or S == null or (S.material != null and S.material.has_meta("og") and _mats.has(S.material.get_meta("og"))):
		return
	S.material = _worn(S.material, map, tall)


## A canvas of flat marks: cut, or (`on` false) as it was.
static func lay(c: CanvasItem, map, on := true) -> void:
	if on and map != null:
		cut(c, map)
	elif c.material != null and c.material.has_meta("og"):
		c.material = null


## Whether there is ground at a place (tiles): for the checks.
static func ground_at(map, x: float, y: float) -> bool:
	return not map._rock_at(x, y)
