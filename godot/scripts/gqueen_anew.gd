## THE QUEEN OF GLASS PAINTED ANEW (floor 18's boss): the switch, her pictures, her list of colours, and what she does with the glass of her hall.
## OFF till the owner's yes; `--gqueenanew=1` turns it on for a run (main.gd). Her painter and her moves: src/art/gqueen_anew.ts, _moves.ts, _glass.ts
## (baked by tools/gqueen_anew_bake.ts). Her rules, their times, reaches and numbers are act3/gqueen.gd's, switch on or off.
##   Her pictures are one byte a dot, looked up in her list (`ink`); read a side and a move at a time (`hold`).
##   IN THE RING OF MIRRORS she is in one glass herself; in the others is her image as a mirror has it: the comb in her LEFT hand, two tones colder.
##   SHATTER: every glass of the hall that shows its face whitens, and for a breath each shows HIM, from another side (`glasses`); then long pieces of
##   it, turning, each flashing once (`flying`), and what of it lies (`lying`). HER POISON (`poison`): torn rags of violet, low.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")

const DRAWN := "gqueen_anew"
const SCENE := "gqueen_anew_entrance"
const LISTS := "res://assets/monsters/gqueen_anew_lists.json"

static var GQUEEN_ANEW := false

## The top of her as she stands, game pixels from the floor: over it go her bar and the runes of what she carries (monster.gd _head).
const TOP := 65.0
const HIGH := {"attack": 6.0, "reflect": 7.0, "shatter": 15.0, "glassIn": 3.0, "glassOut": 3.0}
## How long her sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2200

static var _lists = null
static var _shader: Shader = null
static var _inks := {}


## The figure she is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if GQUEEN_ANEW and figure == "gqueen" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


static func mine(art) -> bool:
	return art != null and (art.name == DRAWN or art.name == SCENE)


static func top(sprite: CanvasItem) -> float:
	return float(sprite.get_meta("top", TOP))


## Each dot's colour out of her list; and what raised ground stands before left out, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply).
static func ink(figure: String) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) {
			return false;
		}
	}
	return true;
}
void fragment() {
	for (int b = 0; b < n; b++) {
		if (inside(world, b)) {
			discard;
		}
	}
	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
}
"""
	var m := ShaderMaterial.new()
	m.shader = _shader
	if not _inks.has(figure):
		_inks[figure] = load("res://assets/monsters/%s_ink.png" % figure)
	m.set_shader_parameter("ink", _inks[figure])
	m.set_meta("clips", true)
	return m


## The look-up put on what shows her (monster.gd), and taken off it when it shows another figure (the old entrance's).
static func dress(sprite: CanvasItem, art, list := "") -> void:
	if GQUEEN_ANEW:
		sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if art != null and art.name == DRAWN:
		if not has or str(sprite.get_meta("ink_of", "")) != art.name:
			sprite.material = ink(art.name)
			sprite.set_meta("ink_of", art.name)
	elif has:
		sprite.material = null


## Her fight's first pictures asked for while her entrance plays (boss_cines/gqueen.gd).
static func warm(art) -> void:
	for f in [Vector2(1, 0), Vector2(1, 1), Vector2(0, 1), Vector2(1, -1)]:
		art.want("idle", art.side_of(f.x, f.y)[0])


## What she may show next, held while he is near (monsters.gd): her stand and glide from the side she is seen from and the two beside it; her moves from
## the side she is seen from; her death once she is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		match m.h2._id():
			"gqueen:glass", "gqueen:ring", "gqueen:inring":
				# (she comes out of it facing him: from which side, nobody knows till then; the two likeliest)
				var d: Vector2 = m.world - m.mgr.hero.world
				var hf: Vector2 = -m.mgr.hero.face
				for f in [m.mgr.hero.face, -d, Vector2(-hf.y, hf.x)]:
					m.art.want("glassOut", m.art.side_of(f.x, f.y)[0])
		return
	for l in ["idle", "attack", "glassIn", "reflect", "shatter", "reel"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.25:
		m.art.want("die", here)


# --- the glasses ------------------------------------------------------------------------------------------------------------------------------------

## Something clipped to pier glass `gi`'s glass at `w` (act3/marks18.gd's own masks): its node, made once under `key`; its child 1 the picture, 2 a white.
static func _pane(P, p: Dictionary, key: String, gi: int, w: Vector2) -> Node2D:
	var node = p.get(key)
	if node == null or not is_instance_valid(node):
		node = Node2D.new()
		P.stands.add_child(node)
		var mask := Sprite2D.new()
		mask.centered = false
		mask.region_enabled = true
		mask.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		node.add_child(mask)
		var dark := Polygon2D.new()
		dark.polygon = PackedVector2Array([Vector2(-90, -230), Vector2(90, -230), Vector2(90, 30), Vector2(-90, 30)])
		mask.add_child(dark)
		var pic := Sprite2D.new()
		pic.centered = false
		mask.add_child(pic)
		var white := Polygon2D.new()
		white.polygon = dark.polygon
		mask.add_child(white)
		p[key] = node
	node.visible = true
	var depth := w.x + w.y + 0.01
	var scr := Iso.to_screen(w.x, w.y)
	node.position = Vector2(scr.x, depth * 16.0)
	var mask: Sprite2D = node.get_child(0)
	var q: Array = P._fx["pics"][P._still("gq_mask_%d" % gi, "stand", 0)]
	mask.texture = P._sheet(int(q[0]))
	mask.region_rect = Rect2(q[1], q[2], q[3], q[4])
	var up := scr.y - depth * 16.0
	mask.offset = Vector2(float(q[5]), float(q[6]) + up)
	var spots: Array = P._fx["tables"].get("gq_spots", [])
	var spot: Array = spots[gi] if gi < spots.size() else [0, 0]
	for i in 3:
		mask.get_child(i).position = Vector2(float(spot[0]), up + float(spot[1])) if i == 1 else Vector2(0, up)
	return node


static func drop(p: Dictionary, key: String) -> void:
	var n = p.get(key)
	if n != null and is_instance_valid(n):
		n.visible = false


## HER IN A GLASS OF THE RING, her eyes on him: herself in the one she is in; in the others as a mirror turns her (a picture facing (y, x) laid over
## left for right faces (x, y), its hands changed over), two tones colder.
static func in_ring(P, p: Dictionary, key: String, gi: int, w: Vector2, queen, truly: bool) -> void:
	var mask: Sprite2D = _pane(P, p, key, gi, w).get_child(0)
	(mask.get_child(0) as Polygon2D).color = Color("#10142e", 0.8)
	(mask.get_child(2) as Polygon2D).color = Color(1, 1, 1, 0)
	var her: Sprite2D = mask.get_child(1)
	var to: Vector2 = (P.hero.world - w).normalized()
	# (out of the glass's own plane at the least: she is in it, not on its edge)
	to = Vector2(clampf(to.x, -0.75, 0.75), maxf(to.y, 0.35))
	var f: Dictionary = queen.art.frame(to.x, to.y, "idle", floori(P._clock * 10.0 + gi * 5) % 28) if truly else queen.art.frame(to.y, to.x, "idle", floori(P._clock * 10.0 + gi * 5) % 28)
	if her.material == null:
		her.material = ink(DRAWN)
	her.texture = f["tex"]
	var s := -1.0 if not truly else 1.0
	her.scale = Vector2(s, 1.0) * float(f["scale"])
	her.offset = f["offset"]
	her.position += Vector2(0, 22)
	her.modulate = Color(0.94, 0.94, 1.0) if truly else Color(0.72, 0.82, 1.0, 0.96)


## EVERY GLASS OF THE HALL THROUGH SHATTER (`since`: into it, on her move's own clock): white comes up in them, and for one breath each shows him.
static func glasses(P, p: Dictionary, places: Array, since: float, burst: float) -> void:
	var from := burst - 0.62
	var on := since >= from and since < burst
	for i in places.size():
		var key := "anew_him%d" % i
		if not on or places[i] == null or not P.has_film("gq_mask_%d" % i):
			drop(p, key)
			continue
		var w: Vector2 = places[i]
		var mask: Sprite2D = _pane(P, p, key, i, w).get_child(0)
		var k := (since - from) / 0.62
		(mask.get_child(0) as Polygon2D).color = Color(Color("#aeb9ee"), clampf(k * 2.4, 0.0, 1.0))
		# (white again as they go)
		(mask.get_child(2) as Polygon2D).color = Color(1, 1, 1, clampf((k - 0.82) / 0.16, 0.0, 1.0))
		var him: Sprite2D = mask.get_child(1)
		var pics: Array = p.get("anew_sides", [])
		if pics.is_empty() or not p.get("anew_since", -9.0) <= since:
			pics = _sides_of_him(P.hero)
			p["anew_sides"] = pics
		p["anew_since"] = since
		var q: Dictionary = pics[(i * 5 + 3) % pics.size()]
		him.texture = q["tex"]
		him.offset = q["offset"]
		him.scale = q["scale"] * Vector2(-1.5, 1.5)
		him.modulate = Color(0.8, 0.84, 1.0, clampf(k * 3.0 - 0.3, 0.0, 1.0))
	if not on and p.has("anew_sides"):
		p.erase("anew_sides")
		p.erase("anew_since")


## He as he is now, from his eight sides.
static func _sides_of_him(h) -> Array:
	var face: Vector2 = h.face
	var side = h._side
	var out: Array = []
	for i in 8:
		h.face = Vector2.from_angle(i * TAU / 8.0 + 0.1)
		h._show()
		var s: Sprite2D = h._sprite
		out.append({"tex": s.texture, "offset": s.offset, "scale": s.scale})
	h.face = face
	h._side = side
	h._show()
	return out


# --- what flies and lies ----------------------------------------------------------------------------------------------------------------------------

const LIT := Color("#ffffff")
const PALE := Color("#b9c8ff")
const MID := Color("#6f7ad0")
const DARK := Color("#1d1a4c")


## A long three-cornered piece of glass at `at` (the picture's dots), `long` by `wide`, lying the way `a`, turned about its length by `roll`: one half of it
## dark, one pale, one edge blazing; in its one flash all of it white.
static func piece(c: CanvasItem, at: Vector2, a: float, long: float, wide: float, roll: float, flash: bool, alpha := 1.0) -> void:
	var u := Vector2.from_angle(a)
	var v := Vector2(-u.y, u.x) * wide * (0.25 + 0.75 * absf(cos(roll)))
	var tip := at + u * long * 0.62
	var b0 := at - u * long * 0.38 + v
	var b1 := at - u * long * 0.22 - v
	var m := at - u * long * 0.12
	if flash:
		c.draw_colored_polygon(PackedVector2Array([tip, b0, b1]), Color(LIT, alpha))
		return
	var up := b0.y < b1.y
	c.draw_colored_polygon(PackedVector2Array([tip, b0, m]), Color(PALE if up else DARK, 0.85 * alpha))
	c.draw_colored_polygon(PackedVector2Array([tip, m, b1]), Color(DARK if up else MID, 0.8 * alpha))
	c.draw_line(tip, b0 if up else b1, Color(LIT, alpha), 2.0)


## SHATTER'S GLASS IN FLIGHT: `tab` the art's own pieces (their places, fifteen times a second: tools/godot_fx.ts gq_shards), `since` the burst.
static func flying(c: CanvasItem, tab: Array, since: float, where: Callable) -> void:
	var k := since * 15.0
	var i := clampi(floori(k), 0, tab.size() - 1)
	var now: Array = tab[i]
	var next: Array = tab[mini(i + 1, tab.size() - 1)]
	var same := now.size() == next.size()
	for n in now.size():
		var h := GP.hash(n, 1, 71)
		if n % 6 != 0:
			continue
		var q: Array = now[n]
		var r: Array = next[n] if same else q
		var a: Vector2 = where.call(float(q[0]), float(q[1]))
		var b: Vector2 = where.call(float(r[0]), float(r[1]))
		var f := clampf(k - i, 0.0, 1.0)
		var at := a.lerp(b, f) - Vector2(0, lerpf(float(q[2]), float(r[2]), f))
		var way := (b - a).angle() if a.distance_to(b) > 0.5 else (GP.hash(n, 2, 71) * TAU)
		var h2 := GP.hash(n, 3, 71)
		piece(c, at, way + (h2 - 0.5) * 0.9, 18.0 + 30.0 * h * h, 5.0 + 5.0 * h2, since * 16.0 + h * 6.0, absf(since - 0.45 * h2) < 0.03)


## WHAT OF IT LIES, glittering, thinning out to `gone` (0 to 1).
static func lying(c: CanvasItem, pieces: Array, clock: float, gone: float, where: Callable) -> void:
	for n in pieces.size():
		var h := GP.hash(n, 1, 73)
		if h < 0.45 or h < gone * 1.1:
			continue
		var q: Array = pieces[n]
		var at: Vector2 = where.call(float(q[0]), float(q[1]))
		var h2 := GP.hash(n, 2, 73)
		var u := Vector2.from_angle(h2 * TAU) * Vector2(1, 0.5) * (4.0 + 6.0 * h2)
		var v := Vector2(-u.y * 0.4, u.x * 0.22)
		var lit := (n * 7 + floori(clock * 9.0)) % 23 == 0
		c.draw_colored_polygon(PackedVector2Array([at + u, at + v, at - u * 0.6 - v]), LIT if lit else (Color(MID, 0.7) if n % 3 else Color(PALE, 0.75)))


## HER POISON, `t` seconds after the comb struck, 1.5 tiles round (`r`): burst out in two frames, torn rags of it low over the floor, thinning to `long`.
static func poison(c: CanvasItem, at: Vector2, t: float, r: float, long: float) -> void:
	var out := minf(1.0, 0.45 + t * 9.0)
	var left := clampf((long - t) / 0.8, 0.0, 1.0)
	var R := r * 45.0
	for i in 26:
		var h := GP.hash(i, 1, 79)
		var h2 := GP.hash(i, 2, 79)
		if h2 > 0.15 + left:
			continue
		var a := i * 2.4 + 0.22 * sin(t * 1.3 + i)
		var d := sqrt((i + 0.5) / 26.0) * R * out * 0.86
		var m := at + Vector2(cos(a), sin(a) * 0.5) * d - Vector2(0, 3.0 + 5.0 * h * (1.0 - left * 0.4))
		var w := (13.0 + 15.0 * h) * (0.55 + 0.45 * left)
		var pts := PackedVector2Array()
		for j in 7:
			var b := j * TAU / 7.0
			var k := 0.55 + 0.6 * GP.hash(i, j, 83 + floori(t * 7.0 + h * 3.0))
			pts.append(m + Vector2(cos(b) * w * k * 1.25, sin(b) * w * k * 0.5))
		var tone: Color = [Color("#36084e"), Color("#5c1078"), Color("#8c22a4")][i % 3]
		c.draw_colored_polygon(pts, Color(tone, 0.62))
		if h > 0.62:
			c.draw_line(pts[3], pts[4], Color(Color("#e486ea"), 0.8 * left), 2.0)
	for i in 14:
		# (drops flung out of it as it strikes)
		var u := t / (0.22 + 0.2 * GP.hash(i, 4, 79))
		if u > 1.0:
			continue
		var a := i * TAU / 14.0 + GP.hash(i, 5, 79)
		var d := R * (0.4 + 0.8 * GP.hash(i, 6, 79)) * u
		var q := at + Vector2(cos(a), sin(a) * 0.5) * d - Vector2(0, 40.0 * u * (1.0 - u))
		c.draw_rect(Rect2((q / 2.0).floor() * 2.0, Vector2(4, 2 + 2 * (i % 2))), Color("#bc48cc") if i % 3 else Color("#ff6fa0"))
