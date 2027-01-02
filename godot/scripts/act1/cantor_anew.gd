## THE CANTOR PAINTED AGAIN (floor 8's boss): the same man, moves, times, reaches and numbers (act1/cantor.gd), his pictures new
## (src/art/cantor_anew.ts, cantor_anew_moves.ts; tools/bake_cantor_anew.ts) and what his voice does to the canyon (act1/cantor_voice.gd).
## His pictures are ONE BYTE A DOT, its place in a list of colours (assets/monsters/cantor_anew_ink.png): row 0 as he is, row 1 with one
## pipe cracked; his sound-copies are the same pictures, shaken into bands, in the cult's pink. Off, the game is as it was.
extends RefCounted

const All := preload("res://scripts/anew.gd")

## ITS SWITCH, off: `--cantoranew=1` (main.gd).
static var CANTOR_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/cantor_anew", "CANTOR_ANEW", false)
## HIS FIGHT DONE OVER (act1/cantor_fight.gd), off: `--cantorfight=1`; only with him painted again.
static var CANTOR_FIGHT: bool = preload("res://scripts/late_flags.gd").of("act1/cantor_anew", "CANTOR_FIGHT", false)
const FIGHTER := "cantor_fight"
## (his pipes and his bell stand higher; how long his sheets are held after they were last shown or asked for, ms)
const KEEP_MS := 700
const FIGURE := "cantor_anew"
## (how far over the floor the marks over him stand, game pixels: over his tallest pipe; today's 58)
const HEAD := 90.0
const INKS := "res://assets/monsters/cantor_anew_ink.png"
const FIGHT_INKS := "res://assets/monsters/cantor_fight_ink.png"
## (a blow of so much of his life, or half his life gone, cracks a pipe for good)
const HEAVY := 0.04
const HALF := 0.5

const CODE := """
uniform sampler2D ink : filter_nearest, repeat_disable;
// (its row: 0 as he is, 1 with one pipe cracked)
uniform float row = 0.0;
uniform bool echo = false;
// (where the blade lands on him: in the picture, how far round, how much)
uniform vec4 blade = vec4(0.0);
// (a copy: its picture's box on the sheet, and how near it is to its blow, 0 to 1: its edge burns)
uniform vec4 box = vec4(0.0, 0.0, 1.0, 1.0);
uniform float strikes = 0.0;
uniform float edge = 0.0;
// (after dark: a cold light on what of his edge is dark, both sides, and down each of his dark pipes, 0 to 1; most, seen from behind)
uniform float cold = 0.0;
uniform float neck = -1e9;
#define dot_at(at) ((at).x > box.x && (at).y > box.y && (at).x < box.z && (at).y < box.w ? texelFetch(ink, ivec2(int(texture(TEXTURE, at).r * 255.0 + 0.5), int(row + 0.5)), 0) : vec4(0.0))
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(i, int(row + 0.5)), 0);
	if (echo) {
		float l = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		c.rgb = l < 0.2 ? vec3(0.16, 0.05, 0.27) : l < 0.5 ? vec3(0.33, 0.08, 0.35) : vec3(0.52, 0.14, 0.42);
		if (strikes > 0.0 && c.a > 0.5) {
			float least = 1.0;
			for (int q = 0; q < 4; q++) {
				vec2 at = UV + TEXTURE_PIXEL_SIZE * (q == 0 ? vec2(2.0, 0.0) : q == 1 ? vec2(-2.0, 0.0) : q == 2 ? vec2(0.0, 2.0) : vec2(0.0, -2.0));
				bool within = at.x > box.x && at.y > box.y && at.x < box.z && at.y < box.w;
				least = min(least, within ? texelFetch(ink, ivec2(int(texture(TEXTURE, at).r * 255.0 + 0.5), 0), 0).a : 0.0);
			}
			if (least < 0.5) c = vec4(mix(c.rgb, vec3(1.0, 0.31, 0.54), strikes), 1.0);
		}
	}
	// (one lit edge along him, from up on the left: pipes, bell and shoulder stand out from the wall)
	if (edge > 0.0 && c.a > 0.5) {
		vec2 at = UV - TEXTURE_PIXEL_SIZE * vec2(2.0, 2.0);
		bool in1 = at.x > box.x && at.y > box.y;
		float a1 = in1 ? texelFetch(ink, ivec2(int(texture(TEXTURE, at).r * 255.0 + 0.5), 0), 0).a : 0.0;
		vec2 nx = UV - TEXTURE_PIXEL_SIZE;
		float a2 = nx.x > box.x && nx.y > box.y ? texelFetch(ink, ivec2(int(texture(TEXTURE, nx).r * 255.0 + 0.5), 0), 0).a : 0.0;
		if (a1 < 0.5 && a2 > 0.5) c.rgb = mix(c.rgb, vec3(1.0, 0.86, 0.6), edge);
	}
	if (cold > 0.0 && c.a > 0.5 && dot(c.rgb, vec3(0.3, 0.55, 0.15)) < 0.42) {
		// (the rim and the dark line round him are a dot each: the light lies just within them)
		vec2 e = TEXTURE_PIXEL_SIZE;
		bool from_left = dot_at(UV - vec2(3.0 * e.x, 0.0)).a < 0.5 && dot_at(UV - vec2(2.0 * e.x, 0.0)).a > 0.5;
		bool from_right = dot_at(UV + vec2(3.0 * e.x, 0.0)).a < 0.5 && dot_at(UV + vec2(2.0 * e.x, 0.0)).a > 0.5;
		bool from_top = dot_at(UV - vec2(0.0, 3.0 * e.y)).a < 0.5 && dot_at(UV - vec2(0.0, 2.0 * e.y)).a > 0.5;
		float k = from_left || from_top ? 0.9 : (from_right ? 0.7 : 0.0);
		// (and above his shoulders each pipe is told from the next)
		if (k == 0.0 && world.y < neck) {
			vec3 q = vec3(0.3, 0.55, 0.15);
			float here = dot(c.rgb, q), left = dot(dot_at(UV - vec2(e.x, 0.0)).rgb, q);
			k = here < 0.4 && here - left > 0.018 ? 0.5 : (here < 0.12 ? 0.1 : 0.0);
		}
		c.rgb = mix(c.rgb, vec3(0.74, 0.77, 1.0), k * cold);
	}
	if (blade.w > 0.0) {
		c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.86), blade.w * step(length(floor(world / 2.0) * 2.0 - blade.xy) + 9.0 * fract(sin(dot(floor(world / 4.0), vec2(12.9898, 78.233))) * 43758.5453), blade.z));
	}
	c *= tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
static func material(echo := false) -> ShaderMaterial:
	var w: ShaderMaterial = All.ink(load(INKS), CODE)
	w.set_shader_parameter("echo", echo)
	return w


static var _lists = null


static func mine(art) -> bool:
	return art != null and (art.name == FIGURE or art.name == FIGHTER)


static func fights() -> bool:
	return CANTOR_FIGHT and CANTOR_ANEW


## His bells, his horn, the singing stones, his chant in the wall: the new picture of each in the stead of today's (tools/bake_cantor_gorge.ts).
static func gorge(place: String, pics: Dictionary) -> void:
	var G: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/cantor_gorge.json"))
	var tex: Texture2D = load("res://assets/act1/cantor_gorge.png")
	var to: Dictionary = G["layings"].get(place, {})
	for k in to:
		var p: Array = G["pics"][to[k]]
		pics[k] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5]), "sheet": tex}


## His rules as his fight begins (monster.gd setup): his own beside those of before; null, those.
static func rules() -> Variant:
	return load("res://scripts/act1/cantor_fight.gd").new() if fights() else null


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return (FIGHTER if CANTOR_FIGHT else FIGURE) if CANTOR_ANEW and figure == "cantor" else figure


static var _fight_lists = null


static func lists_of(name := "") -> Variant:
	if name == FIGHTER or name.begins_with("cantor_singer"):
		if _fight_lists == null:
			_fight_lists = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/cantor_fight_lists.json"))
		return _fight_lists[name]
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/cantor_anew.json"))["info"][FIGURE]
	return _lists


## (his pipes stand far over him)
static func top(_sprite: CanvasItem, _name := "") -> float:
	return HEAD


## (all of his pictures at once, as any monster's near the hero: nothing to hold)
static func hold(m) -> void:
	if m.art.name != FIGHTER:
		return
	# (his singers' stones stand in his gorge before he is met)
	if fights() and not m.dead and m.mgr.perils != null and m.mgr.perils.get_node_or_null("CantorSand") == null:
		load("res://scripts/act1/cantor_fight_fx.gd").of(m).stands_ready(m)
	# (his fight's pictures a move and a side at a time: what he may show next)
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	var ai = m.h2
	m.art.want("idle", here)
	if ai == null or ai.act == null:
		var d: Vector2 = m.mgr.hero.world - m.world
		var to: int = m.art.side_of(d.x, d.y)[0]
		for l in ["bell", "idle"]:
			m.art.want(l, to)
		if ai != null and ai.cds.size() == ai.ACTS.size():
			for i in [ai.WHIRL, ai.LISTEN, ai.RINGS, ai.CHOIR, ai.NOTE]:
				if ai.cds[i] < 0.6 and (i != ai.NOTE or m.life < m.max_life * 0.34):
					m.art.want(ai.ACTS[i]["clip"], to)
	else:
		match int(ai.act["i"]):
			ai.NOTE:
				m.art.want("empty", here)
			ai.LISTEN:
				m.art.want("down", here)
			ai.WHIRL, ai.WHIRL3:
				# (he turns through all his sides: each before it is shown)
				for q in 8:
					m.art.want("spin", q)
				if float(ai.act["t"]) > 1.2:
					for q in 8:
						m.art.want("fly", q)
	if m.life < m.max_life * 0.1:
		m.art.want("die", here)


## Each picture of his (monster.gd _show, by anew.gd): his colours on his sprite while it shows these, off it while it shows others (his entrance's).
static func shows(m, _list: String, _i: int) -> void:
	if not mine(m.art):
		if m._sprite.has_meta("cantor_inks"):
			m._sprite.material = null
			m._sprite.remove_meta("cantor_inks")
		return
	if not m._sprite.has_meta("cantor_inks") or m._sprite.material == null:
		m._sprite.material = material()
		m._sprite.set_meta("cantor_inks", true)
	if m.art.name == FIGHTER:
		var M: ShaderMaterial = m._sprite.material
		if not M.has_meta("fight"):
			M.set_meta("fight", true)
			M.set_shader_parameter("ink", load(FIGHT_INKS))
			var w = load("res://scripts/act1/cantor_fight_fx.gd").Sweep.new()
			w.of = m
			m.add_child(w)
		var tex: Texture2D = m._sprite.texture
		if tex is AtlasTexture and (not M.has_meta("of") or tex != M.get_meta("of")):
			M.set_meta("of", tex)
			var all: Vector2 = tex.atlas.get_size()
			M.set_shader_parameter("box", Vector4(tex.region.position.x / all.x, tex.region.position.y / all.y, tex.region.end.x / all.x, tex.region.end.y / all.y))
			M.set_shader_parameter("edge", 0.0 if m.dead else 0.75)
		# (his sand if it is there: asked for here it would be made)
		var fx = m.mgr.perils.get_node_or_null("CantorSand") if m.mgr.perils != null else null
		var away := clampf(-(m.face.x + m.face.y) * 2.0 + 0.6, 0.0, 1.0)
		M.set_shader_parameter("cold", (fx.sun * maxf(0.75, away) if fx != null and not m.dead else 0.0))
		M.set_shader_parameter("neck", m.global_position.y - 66.0)
		M.set_shader_parameter("row", float(m.h2.inks()) if m.h2 != null and m.h2.has_method("inks") else 0.0)
		# (struck, he is lit where the blade lands, no more)
		# (two pictures and gone, and not again at once: an archer strikes him many times a second, and he wore the light like a paper star)
		var now := Time.get_ticks_msec() if not OS.has_feature("movie") else int(Engine.get_process_frames() * 1000.0 / 30.0)
		var lit_at: int = M.get_meta("lit_at", -9999)
		var on: bool = m._flash > 0.0 and (now - lit_at < 67 or now - lit_at > 420)
		if on and now - lit_at > 420:
			M.set_meta("lit_at", now)
		if on or M.get_meta("lit", false):
			M.set_meta("lit", on)
			var at: Vector2 = m.global_position
			var d: Vector2 = m.mgr.hero.world - m.world
			var q := Iso.to_screen(d.x, d.y).limit_length(30.0)
			M.set_shader_parameter("blade", Vector4(at.x + q.x, at.y + q.y * 0.6 - 46.0, 22.0, 0.8 if on else 0.0))
		return
	m._sprite.material.set_shader_parameter("row", 1.0 if m.h2 != null and m.h2.a1.has("split") else 0.0)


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
