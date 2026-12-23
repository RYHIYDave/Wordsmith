## THE CANTOR PAINTED AGAIN (floor 8's boss): the same man, moves, times, reaches and numbers (act1/cantor.gd), his pictures new
## (src/art/cantor_anew.ts, cantor_anew_moves.ts; tools/bake_cantor_anew.ts) and what his voice does to the canyon (act1/cantor_voice.gd).
## His pictures are ONE BYTE A DOT, its place in a list of colours (assets/monsters/cantor_anew_inks.png): row 0 as he is, row 1 with one
## pipe cracked; his sound-copies are the same pictures, shaken into bands, in the cult's pink. Off, the game is as it was.
extends RefCounted

## ITS SWITCH, off: `--cantoranew=1` (main.gd).
static var CANTOR_ANEW := false
const FIGURE := "cantor_anew"
## (how far over the floor the marks over him stand, game pixels: over his tallest pipe; today's 58)
const HEAD := 90.0
const INKS := "res://assets/monsters/cantor_anew_inks.png"
## (a blow of so much of his life, or half his life gone, cracks a pipe for good)
const HEAVY := 0.04
const HALF := 0.5

const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D inks : filter_nearest;
uniform float cracked = 0.0;
uniform bool echo = false;
// (a copy: its picture's box on the sheet, and how near it is to its blow, 0 to 1: its edge burns)
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
uniform float strikes = 0.0;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(inks, ivec2(i, int(cracked + 0.5)), 0);
	if (echo) {
		float l = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		c.rgb = l < 0.2 ? vec3(0.16, 0.05, 0.27) : l < 0.5 ? vec3(0.33, 0.08, 0.35) : vec3(0.52, 0.14, 0.42);
		if (strikes > 0.0 && c.a > 0.5) {
			float least = 1.0;
			for (int q = 0; q < 4; q++) {
				vec2 at = UV + TEXTURE_PIXEL_SIZE * (q == 0 ? vec2(2.0, 0.0) : q == 1 ? vec2(-2.0, 0.0) : q == 2 ? vec2(0.0, 2.0) : vec2(0.0, -2.0));
				bool within = at.x > box.x && at.y > box.y && at.x < box.z && at.y < box.w;
				least = min(least, within ? texelFetch(inks, ivec2(int(texture(TEXTURE, at).r * 255.0 + 0.5), 0), 0).a : 0.0);
			}
			if (least < 0.5) c = vec4(mix(c.rgb, vec3(1.0, 0.31, 0.54), strikes), 1.0);
		}
	}
	COLOR = c * tint;
}
"""
static var _shader: Shader


static func material(echo := false) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	var w := ShaderMaterial.new()
	w.shader = _shader
	w.set_shader_parameter("inks", load(INKS))
	w.set_shader_parameter("echo", echo)
	return w


## Every frame he is drawn: his colours on his sprite while it shows these pictures, off it while it shows others (his entrance's).
static func dress(m, cracked: bool) -> void:
	if not m.art.inked:
		if m._sprite.material != null and m._sprite.has_meta("cantor_inks"):
			m._sprite.material = null
			m._sprite.remove_meta("cantor_inks")
		return
	if not m._sprite.has_meta("cantor_inks"):
		m._sprite.material = material()
		m._sprite.set_meta("cantor_inks", true)
	m._sprite.material.set_shader_parameter("cracked", 1.0 if cracked else 0.0)


## ONE OF HIS SOUND-COPIES: he himself, dark, wine and violet, shaken into bands that slip past each other, out of step, see-through. `k` how much of it is there;
## `loose`: how far its bands slip.
class Ghost extends Node2D:
	var f := {}
	var k := 1.0
	var loose := 1.0
	var beat := 0
	## (how far up the screen its place in the painter's order is from its own feet: behind him while it touches him)
	var behind := 0.0
	const HIGH := 6.0

	func _draw() -> void:
		if f.is_empty() or k <= 0.01:
			return
		var tex: AtlasTexture = f["tex"]
		var r: Rect2 = tex.region
		var o: Vector2 = f["offset"] + Vector2(0, behind)
		var y := 0.0
		var n := 0
		while y < r.size.y:
			var h := minf(HIGH + 2.0 * float((n * 7) % 4), r.size.y - y)
			var s := sin(n * 0.55 + beat * 0.9) * 3.4 + (8.0 if fposmod(sin(n * 12.9 + beat * 4.1) * 437.5, 1.0) > 0.9 else 0.0) * signf(sin(n * 5.3 + beat))
			var a := (0.74 if n % 2 == 0 else 0.56) * k
			draw_texture_rect_region(tex.atlas, Rect2(o + Vector2(roundf(s * loose), y), Vector2(r.size.x, h)), Rect2(r.position + Vector2(0, y), Vector2(r.size.x, h)), Color(1, 1, 1, a))
			y += h
			n += 1


## How far up the screen a copy at `at` has to go in the painter's order to be behind one who stands at `him`, while the two pictures touch.
static func hides(him: Vector2, at: Vector2) -> float:
	var a := Iso.to_screen(him.x, him.y)
	var b := Iso.to_screen(at.x, at.y)
	return maxf(0.0, b.y - a.y + 1.0) if absf(b.x - a.x) < 110.0 and absf(b.y - a.y) < 130.0 else 0.0


## A copy among what stands, under `key` of a mark: his picture `secs` into `list`, `off` along the screen, `k` of it there.
static func ghost(P, p: Dictionary, key: String, fig, face: Vector2, at: Vector2, list: String, secs: float, k: float, loose := 1.0, behind := 0.0, strikes := 0.0) -> void:
	var g = p.get(key)
	if g == null or not is_instance_valid(g):
		if k <= 0.01 or P.stands == null:
			return
		g = Ghost.new()
		g.material = material(true)
		P.stands.add_child(g)
		p[key] = g
	g.visible = k > 0.01
	if not g.visible:
		return
	g.f = fig.frame(face.x, face.y, list, clampi(floori(secs * fig.fps(list) + 1e-6), 0, fig.count(0, list) - 1))
	g.k = k
	g.loose = loose
	g.beat = floori(P._clock * 14.0)
	g.behind = roundf(behind)
	var tex: AtlasTexture = g.f["tex"]
	var all := tex.atlas.get_size()
	g.material.set_shader_parameter("box", Vector4(tex.region.position.x / all.x, tex.region.position.y / all.y, tex.region.end.x / all.x, tex.region.end.y / all.y))
	g.material.set_shader_parameter("strikes", strikes)
	g.position = Iso.to_screen(at.x, at.y) - Vector2(0, g.behind)
	g.queue_redraw()

const Iso := preload("res://scripts/iso.gd")
