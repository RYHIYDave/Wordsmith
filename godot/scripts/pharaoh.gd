## THE PHARAOH, the boss of the pyramid (the desert's fourth floor; behind DESERT with it). He sits in his gold room at the end of
## pyramid_floor.gd, which makes him (_lay_king) and asks him where its beam goes (light). src/art/pharaoh_fight.ts painted him,
## tools/godot_pharaoh.ts baked him (assets/pharaoh: one byte a dot and a list of colours); HIS BANDS are laid live: pharaoh_band.gd.
## STEP 1: his poses only (`pose`), for --only=pharaoh. He does not move or fight yet.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Band := preload("res://scripts/pharaoh_band.gd")
const DIR := "res://assets/pharaoh/"
const ZPX := 39.2
## His bands, at most.
const BANDS := 6

var P = null
## (his room's middle, tiles; how high his seat's step is)
var at := Vector2.ZERO
var dais := 0.765
var bands: Array = []
var now := ""
## HIS MIRROR, on the floor of his own room, where the sun's beam turns up to the disc on his head; `turned`: struck, the beam is off him.
var mirror := Vector2(0.0, 6.2)
var turned := false
const AWAY := Vector2(0.8, -0.6)

var _meta := {}
var _sheet: Texture2D
var _inks: Texture2D
var _mats := {}
var _body: Sprite2D
var _paint: Sprite2D
var _gone: Sprite2D
var _glass: Sprite2D
var _glint
var _under: Node2D
var _extra: Array = []
var _shader: Shader


func lay(floor_of_it) -> void:
	P = floor_of_it
	at = Vector2(P.land["gold"][0], P.land["gold"][1])
	dais = float(P.land["dais"])
	_meta = JSON.parse_string(FileAccess.get_file_as_string(DIR + "king.json"))
	var b := FileAccess.get_file_as_bytes(DIR + "king.bin")
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	_sheet = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)))
	_inks = load(DIR + "king_inks.png")
	_under = Node2D.new()
	P.flats.add_child(_under)
	P.stands.add_child(self)
	_paint = P._kings[0]
	_body = pic("king_rule", Vector2.ZERO, 0.0)
	_glass = P._put("mirror2", at.x + mirror.x, at.y + mirror.y)
	_glint = P._glare(105.0)
	for i in BANDS:
		bands.append(Band.new(self, 3.0 + i * 5.0))
	pose("rest")


func linen() -> Shader:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = Band.LINEN
	return _shader


func floor_of(n: Node2D) -> void:
	_under.add_child(n)


## A place of his room (tiles from its middle, z up) on the screen.
func seen(p: Vector3) -> Vector2:
	return Iso.to_screen(at.x + p.x, at.y + p.y) - Vector2(0, p.z * ZPX)


## A place told in the baker's lengths (forward, to his left, up) from where he sits or stands.
func of_him(v: Array, foot: Vector3) -> Vector3:
	var f := float(v[0]) / ZPX * 0.70711
	var l := float(v[1]) / ZPX * 0.70711
	return foot + Vector3(f + l, f - l, float(v[2]) / ZPX)


func _mat(k: String, grey := 0.0, burn := 0.0, bare := 1.0) -> ShaderMaterial:
	if not _mats.has(k):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = INKED
		m.set_shader_parameter("inks", _inks)
		m.set_shader_parameter("grey", grey)
		m.set_shader_parameter("burn", burn)
		m.set_shader_parameter("lit", bare)
		_mats[k] = m
	return _mats[k]


const INKED := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D inks : filter_nearest;
uniform float grey = 0.0;
uniform float burn = 0.0;
uniform float lit = 1.0;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (i == 0) discard;
	vec3 c = mix(texelFetch(inks, ivec2(i, 0), 0).rgb, texelFetch(inks, ivec2(i, 1), 0).rgb, grey);
	if (burn > 0.0) {
		float l = dot(c, vec3(0.4, 0.45, 0.15));
		c = mix(vec3(0.98, 0.62, 0.16), vec3(1.0, 0.99, 0.90), smoothstep(0.05, 0.5, l));
	}
	COLOR = vec4(c * lit * tint.rgb, tint.a);
}
"""


## One of his pictures, among the figures at the depth `d` (its x + y), its own point at `p` on the screen.
func pic(name: String, p: Vector2, d: float, mat := "own") -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = _sheet
	s.centered = false
	s.region_enabled = true
	s.material = _mat(mat)
	P.stands.add_child(s)
	turn_to(s, name, p, d)
	return s


func turn_to(s: Sprite2D, name: String, p: Vector2, d: float) -> void:
	var r: Array = _meta["pics"][name]
	s.region_rect = Rect2(r[0], r[1], r[2], r[3])
	s.position = Vector2(0, d * Iso.HH)
	s.offset = p.round() + Vector2(r[4], r[5]) - s.position


func shadow(p: Vector3, wide: float, dark := 0.62) -> void:
	var n := Node2D.new()
	n.position = seen(Vector3(p.x, p.y, 0.0))
	n.scale = Vector2(1.0, 0.5)
	n.draw.connect(func() -> void:
		n.draw_circle(Vector2.ZERO, wide, Color(0.03, 0.015, 0.09, dark * 0.55))
		n.draw_circle(Vector2.ZERO, wide * 0.72, Color(0.03, 0.015, 0.09, dark * 0.7)))
	floor_of(n)
	_extra.append(n)


## WHERE THE BEAM GOES from the door (pyramid_floor.gd _trace, the door open): to his mirror, and from it up to his disc, or away.
func light(segs: Array, from: Vector3) -> void:
	var g := Vector3(at.x + mirror.x, at.y + mirror.y, from.z)
	segs.append([from, g, true])
	if now == "unwound":
		segs[-1][1] = Vector3(at.x - 2.4, at.y - 2.4, 4.2)
		return
	if turned:
		# (down over the floor, to the foot of the wall)
		var e := at + mirror + AWAY * 10.6
		segs.append([g, Vector3(e.x, e.y, 0.05), true])
	else:
		var d := disc()
		segs.append([g, Vector3(at.x + d.x, at.y + d.y, d.z), true])


func foot() -> Vector3:
	return Vector3(1.75, 1.75, 0.0) if now == "tear" else Vector3(0, 0, dais)


func disc() -> Vector3:
	var k: String = now if _meta["from"].has(now) else "rule"
	return of_him(_meta["from"][k]["disc"], foot()) + Vector3(0.06, 0.06, 0)


# --- HIS POSES: where each band runs, and what else is in the picture ---

func _band(i: int, pts: Array, wide: Vector3, turn: float, turns: float, tight := 0.0, weight := true, lit := 0.12, by := 1.0) -> void:
	var b = bands[i]
	b.pts = pts
	b.wide = wide
	b.turn = turn
	b.turns = turns
	b.tight = tight
	b.weight = weight
	b.lit = lit
	b.by = by
	b.grips = []
	b.shown = true
	b.lay()


func pose(k: String) -> void:
	now = k
	turned = k == "sag"
	for n in _extra:
		n.queue_free()
	_extra = []
	for b in bands:
		b.hide()
	var own: String = {"rest": "rule"}.get(k, k)
	_body.visible = k != "unwound"
	if _gone != null:
		_gone.queue_free()
		_gone = null
	_paint.visible = not k in ["tear", "unwound"]
	if not _paint.visible:
		_gone = Sprite2D.new()
		_gone.texture = _sheet
		_gone.centered = false
		_gone.region_enabled = true
		var r: Array = _meta["pics"]["paint_gone"]
		_gone.region_rect = Rect2(r[0], r[1], r[2], r[3])
		_gone.position = _paint.position
		_gone.material = _mat("wall", 0.0, 0.0, 0.93)
		_paint.get_parent().add_child(_gone)
	if _body.visible:
		var f := foot()
		turn_to(_body, "king_" + own, seen(f), at.x + at.y + f.x + f.y - (0.2 if f.z > 0.0 else 0.0))
		_body.material = _mat("grey", 1.0) if k == "sag" else _mat("own")
		if f.z <= 0.0:
			shadow(f, 64.0)
	for b in bands:
		b.grey(1.0 if k == "sag" else 0.0)
	var way := {"way": AWAY if turned else Vector2(-0.4, -0.9), "back": Vector2(0, 1)}
	_glass.visible = k != "unwound"
	P._swap(_glass, "mirror%d" % P._facing(way), at.x + mirror.x, at.y + mirror.y)
	_glint.visible = _glass.visible and P._door_open
	P._glare_at(_glint, seen(Vector3(mirror.x, mirror.y, 1.6)), at.x + at.y + mirror.x + mirror.y + 0.6)
	call("_as_" + k)
	P._trace()


func _on(k: String, what: String) -> Vector3:
	return of_him(_meta["from"][k][what], foot())


## The two of his back, slack: over the arms of his throne and down its steps at either side, and out along the foot of them.
func _spill(k: String) -> void:
	for m in [-1.0, 1.0]:
		var pts := [Vector3(-0.42, -0.42, _on(k, "back").z) + Vector3(0.1, -0.1, 0) * m]
		for q in [[-0.35, 0.62, 2.05], [-0.05, 0.95, 1.45], [0.35, 1.2, 0.84], [0.95, 1.5, 0.80], [1.4, 1.62, 0.52], [1.75, 1.72, 0.27], [2.3, 1.95, 0.02], [2.6, 3.0, 0.02], [2.0, 4.3, 0.02], [2.6, 5.7, 0.02]]:
			var f: float = q[0] * 0.70711
			var l: float = q[1] * m * 0.70711
			pts.append(Vector3(f + l, f - l, q[2]))
		_lie(2 if m < 0.0 else 3, pts)


## (one from a sleeve, slack over his knee and down the steps before him: `m` 1 his left, -1 his right)
func _sleeve(i: int, from: Vector3, m: float) -> void:
	var pts := [from]
	for q in [[1.15, 0.55, 1.15], [1.6, 0.75, 0.62], [2.15, 0.8, 0.3], [2.9, 0.95, 0.02], [3.7, 1.9, 0.02], [3.5, 3.1, 0.02], [4.3, 4.2, 0.02]]:
		var f: float = q[0] * 0.70711
		var l: float = q[1] * m * 0.70711
		pts.append(Vector3(f + l, f - l, q[2]))
	_lie(i, pts)


func _as_rest() -> void:
	_sleeve(0, _on("rule", "rcuff"), -1.0)
	_sleeve(1, _on("rule", "lcuff"), 1.0)
	_spill("rule")


func _lie(i: int, pts: Array) -> void:
	_band(i, pts, Vector3(15, 27, 25), 0.15, 0.62, 0.0, true, 0.12)


## ON HIS THRONE: two of them reared before him, over the hero, their weights drawn back to strike; the rest lie about the steps.
func _as_rule() -> void:
	_spill("rule")
	var R := _on("rule", "rcuff")
	var L := _on("rule", "lcuff")
	_band(0, [R, Vector3(0.4, 1.4, 1.1), Vector3(1.0, 2.2, 0.35), Vector3(0.9, 3.6, 0.03), Vector3(-0.2, 5.1, 0.03), Vector3(0.7, 6.5, 0.05), Vector3(1.9, 6.4, 0.6), Vector3(1.6, 5.7, 1.7), Vector3(0.6, 5.2, 2.8), Vector3(0.1, 5.0, 4.0), Vector3(0.9, 5.2, 4.9), Vector3(2.4, 5.6, 4.7), Vector3(3.7, 6.1, 3.9)], Vector3(13, 28, 46), 0.1, 1.0, 0.1, true, 0.22)
	_band(1, [L, Vector3(1.4, 0.4, 1.1), Vector3(2.2, 1.0, 0.35), Vector3(3.6, 0.9, 0.03), Vector3(5.1, -0.2, 0.03), Vector3(6.5, 0.7, 0.05), Vector3(6.4, 1.9, 0.6), Vector3(5.7, 1.6, 1.7), Vector3(5.2, 0.6, 2.8), Vector3(5.0, 0.1, 4.0), Vector3(5.2, 0.9, 4.9), Vector3(5.6, 2.4, 4.7), Vector3(6.1, 3.7, 3.9)], Vector3(13, 28, 46), 0.1, 1.0, 0.1, true, 0.22)


## THE WHIP at its furthest: from his hand, up and over, and straight down the room; the floor breaks under its weight.
func _as_crack() -> void:
	_spill("crack")
	_sleeve(0, _on("crack", "rcuff"), -1.0)
	var H := _on("crack", "left")
	var hit := Vector3(8.5, -1.7, 0.06)
	_band(1, [_on("crack", "lcuff"), H, H + Vector3(0.7, -0.2, 0.7), Vector3(4.2, -0.6, 3.0), Vector3(5.6, -1.1, 2.7), Vector3(6.9, -1.4, 1.55), Vector3(7.8, -1.55, 0.7), hit], Vector3(24, 44, 24), 0.0, 0.31, 0.5, true, 0.35)
	bands[1].grips = [H]
	bands[1].lay()
	_fists("crack")
	_sweep([H, H + Vector3(0.1, 0.0, 2.2), Vector3(3.2, -1.2, 5.4), Vector3(5.4, -2.2, 6.2), Vector3(7.4, -2.6, 5.0), Vector3(8.9, -2.6, 3.2)], bands[1].pts.slice(1))
	_broken(hit, Vector2(1.0, -0.16), 2.7)


## IT HAS HIM: laid back against the pull, both fists on it, and it runs from them as tight as a rope to where it is wound round him.
func _as_haul() -> void:
	_spill("haul")
	var R := _on("haul", "right")
	var L := _on("haul", "left")
	var h: Vector2 = P.hero.world - at
	var c := Vector3(h.x, h.y, 0.0)
	var pts := [Vector3(0.2, 4.6, 0.02), Vector3(0.2, 3.1, 0.1), Vector3(-0.1, 2.1, 0.95), R + Vector3(-0.3, 0.5, -0.12), R, L]
	for q in [0.1, 0.3, 0.55, 0.8]:
		pts.append(L.lerp(c + Vector3(-0.42, -0.2, 1.15), q) - Vector3(0, 0, 0.05))
	_band(1, pts + [c + Vector3(-0.42, -0.2, 1.15), c + Vector3(0.12, 0.42, 1.12)], Vector3(26, 25, 20), PI, 0.5, 1.0, false, 0.4, 0.34)
	bands[1].grips = [R, L]
	bands[1].lay()
	_fists("haul")
	# (its turns round his breast and his arms)
	var ring := []
	for i in 15:
		var a := -2.6 + i * TAU / 8.0
		ring.append(c + Vector3(cos(a) * 0.33, sin(a) * 0.33, 1.26 - i * 0.03))
	ring.append(c + Vector3(0.9, 0.0, 1.05))
	ring.append(c + Vector3(1.5, -0.35, 1.5))
	_band(4, ring, Vector3(9, 9, 11), 0.0, 0.0, 0.6, false, 0.45)
	bands[4]._shade.visible = false
	_drag(c)


## THE LIGHT TURNED FROM HIM: grey, hung in his own bandages, all of them dropped; it burns over the floor.
func _as_sag() -> void:
	var R := _on("sag", "right")
	var L := _on("sag", "left")
	_sleeve(0, R, -1.0)
	_sleeve(1, L, 1.0)
	_spill("sag")
	_scorch()


## THE GREAT MOMENT: his breast open and nobody in it; all six fly off him, round and round, out over the whole room.
func _as_tear() -> void:
	var R := _on("tear", "right")
	var L := _on("tear", "left")
	var f := foot()
	var from := [R, L, R, L, _on("tear", "back"), _on("tear", "back")]
	# [begins at (degrees round him), how far round, how far out at its end, how high it climbs, its height at the end, breadth]
	var how := [[165.0, -1.02, 7.0, 3.2, 1.3, 42.0], [-75.0, 1.0, 7.4, 3.6, 2.2, 42.0], [165.0, -0.62, 6.6, 5.0, 4.6, 32.0], [-75.0, 0.6, 7.2, 5.4, 3.6, 32.0], [200.0, -1.3, 4.6, 2.2, 0.9, 30.0], [-110.0, 1.34, 5.6, 2.0, 0.5, 30.0]]
	for i in 6:
		var w: Array = how[i]
		var pts := [from[i]]
		for q in range(1, 13):
			var k := q / 12.0
			var a: float = deg_to_rad(w[0]) + float(w[1]) * TAU * k
			var r := lerpf(1.2, w[2], pow(k, 0.7))
			var z := lerpf(from[i].z, w[4], k) + (float(w[3]) - 2.4) * sin(k * PI) + 0.35 * sin(k * 15.0 + i)
			# (before him they keep low, so that he is seen)
			var near := cos(a - PI / 4.0)
			if near > 0.0:
				z = lerpf(z, 0.35 + 0.35 * sin(k * 9.0 + i), near * 0.92)
			pts.append(Vector3(f.x + cos(a) * r, f.y + sin(a) * r, maxf(0.12, z)))
		_band(i, pts, Vector3(15, w[5], float(w[5]) * 0.7), 0.4 + i, 0.9 if i < 4 else 0.6, 0.25, i < 4, 0.35)
	_curse(f, 6.4)
	_scraps(f, 46, 7.5, 5.6)


## UNWOUND: a face and two hands, and a storm that belongs to them.
func _as_unwound() -> void:
	var m := Vector3(1.2, 0.9, 3.1)
	var strike := Vector3(5.7, 3.1, 2.5)
	var high := Vector3(-0.9, 4.6, 3.0)
	for e in [["mask_laugh", m, 58.0], ["hand_strike", strike, 50.0], ["hand_high", high, 40.0]]:
		shadow(e[1], e[2], 0.8)
		_extra.append(pic(e[0], seen(e[1]), at.x + at.y + e[1].x + e[1].y))
	# (three of them still hold to what they were: the face's, and each hand's at its wrist; three go round by themselves. Before him
	# they keep low and wide: the floor he fights on is clear)
	var c := Vector3(1.2, 1.2, 0.0)
	var how := [[200.0, 1.15, 1.2, 6.8, 3.4, 4.6, 38.0], [-48.0, -0.85, 4.6, 7.0, 4.0, 3.4, 36.0], [142.0, 0.66, 4.4, 7.0, 1.3, 4.6, 36.0], [140.0, 1.0, 5.4, 7.0, 0.5, 2.4, 40.0], [-60.0, 1.0, 5.6, 7.4, 2.2, 0.8, 40.0], [120.0, 0.7, 5.6, 6.6, 4.2, 5.4, 32.0]]
	var from := [m + Vector3(-0.3, -0.3, 0.3), strike + Vector3(-0.35, -0.2, 1.05), high + Vector3(-0.1, 0.1, -0.75)]
	for i in 6:
		var w: Array = how[i]
		var pts := [from[i]] if i < 3 else []
		for q in range(1 if i < 3 else 0, 13):
			var k := q / 12.0
			var a: float = deg_to_rad(w[0]) + float(w[1]) * TAU * k
			var near := cos(a - PI / 4.0)
			var r := lerpf(w[2], w[3], k)
			var z := lerpf(w[4], w[5], k) + 0.4 * sin(k * 9.0 + i * 2.0)
			if near > 0.0 and q > 2:
				r = lerpf(r, maxf(r, 6.6), near)
				z = lerpf(z, 0.3 + 0.25 * sin(k * 9.0 + i), minf(1.0, near * 1.2))
			pts.append(Vector3(c.x + cos(a) * r, c.y + sin(a) * r, maxf(0.1, z)))
		_band(i, pts, Vector3(16 if i < 3 else 20, w[6], 26), 0.0 if i < 3 else i * 1.3, 0.9, 0.2, i in [3, 4], 0.35)
	_scraps(c, 34, 7.0, 5.0)


# --- what goes with them ---

func _more(on_floor: bool, d := 0.0) -> Node2D:
	var n := Node2D.new()
	if on_floor:
		floor_of(n)
	else:
		n.position = Vector2(0, d * Iso.HH)
		P.stands.add_child(n)
	_extra.append(n)
	return n


## His fists, over the band they are closed round.
func _fists(k: String) -> void:
	var f := foot()
	_extra.append(pic("fists_" + k, seen(f), at.x + at.y + 4.0))


## The air it was thrown through: a pale fan between where it was and where it is.
func _sweep(was: Array, there: Array) -> void:
	for s in 5:
		var n := _more(false, at.x + at.y + 6.0)
		var k0 := 0.30 + s * 0.13
		var k1 := k0 + 0.13
		var v := PackedVector2Array()
		var c := PackedColorArray()
		for i in 25:
			var t := 0.12 + 0.88 * i / 24.0
			var a: Vector3 = Band.curve(was, t)
			var b: Vector3 = Band.curve(there, t)
			var up := Vector3(0, 0, 0.7 * sin(PI * 0.5 * (k0 + 0.1)) * t)
			v.append(seen(a.lerp(b, k0) + up) - n.position)
			v.append(seen(a.lerp(b, k1) + up) - n.position)
			var al := (0.05 + 0.10 * s) * smoothstep(0.1, 0.8, t)
			c.append(Color(0.98, 0.90, 0.74, al))
			c.append(Color(0.98, 0.90, 0.74, al))
		Band._strip(n, v, PackedVector2Array(), c)


## The floor broken where it came down: cracks along its way, stone thrown up, a burst of gold and pink.
func _broken(p: Vector3, way: Vector2, long: float) -> void:
	var n := _more(true)
	var o := seen(p)
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	n.draw.connect(func() -> void:
		rng.seed = 11
		for i in 15:
			var a := way.angle() + PI + (rng.randf_range(-0.22, 0.22) if i < 5 else rng.randf_range(-PI, PI))
			var r := long * (rng.randf_range(0.7, 1.3) if i < 5 else rng.randf_range(0.35, 0.75))
			var line := PackedVector2Array([o])
			for s in 5:
				var q := Vector2.from_angle(a + rng.randf_range(-0.34, 0.34)) * r * (s + 1) / 5.0
				line.append(seen(p + Vector3(q.x, q.y, -p.z)))
			n.draw_polyline(line, Color("#ff4f8a", 0.75), 5.0)
			n.draw_polyline(line, Color("#0c0818"), 3.0)
			n.draw_polyline(line.slice(0, 3), Color("#ffd07a"), 1.0))
	var up := _more(false, at.x + at.y + p.x + p.y + 0.9)
	var u := o - up.position
	up.draw.connect(func() -> void:
		rng.seed = 5
		for i in 13:
			var a := -PI * (0.04 + 0.92 * i / 12.0)
			var r := rng.randf_range(34, 84)
			var d := Vector2.from_angle(a)
			var s := d.orthogonal() * rng.randf_range(3.0, 6.0)
			up.draw_colored_polygon(PackedVector2Array([u - s, u + d * r, u + s]), Color("#ffb070") if i % 2 else Color("#ff4f8a"))
		for i in 11:
			var a := -PI * (0.02 + 0.96 * i / 10.0)
			var d := Vector2.from_angle(a)
			var s := d.orthogonal() * 4.0
			up.draw_colored_polygon(PackedVector2Array([u - s, u + d * rng.randf_range(20, 46), u + s]), Color("#fff6d0"))
		for i in 26:
			var q := u + Vector2(rng.randf_range(-92, 92), -absf(rng.randfn(0.0, 40.0)) - 4.0)
			var z := rng.randf_range(2.0, 6.5)
			up.draw_colored_polygon(PackedVector2Array([q + Vector2(-z, 0), q + Vector2(-z * 0.2, -z), q + Vector2(z, -z * 0.3), q + Vector2(z * 0.3, z * 0.7)]), [Color("#2a2f6c"), Color("#3a4490"), Color("#dc9a34")][i % 3]))


## The marks of his heels, and the dust of them.
func _drag(c: Vector3) -> void:
	var n := _more(true)
	n.draw.connect(func() -> void:
		for s in [-0.16, 0.16]:
			var l := PackedVector2Array()
			for i in 12:
				l.append(seen(Vector3(c.x + 0.15 + i * 0.2 + s, c.y - 0.05 + i * 0.03 - s + 0.03 * sin(i * 2.1), 0)))
			n.draw_polyline(l, Color("#d8c48e", 0.55), 5.0)
			n.draw_polyline(l, Color("#0c0818", 0.8), 2.0))
	var d := _more(false, at.x + at.y + c.x + c.y + 0.5)
	d.draw.connect(func() -> void:
		var rng := RandomNumberGenerator.new()
		rng.seed = 3
		for i in 22:
			var q := seen(c + Vector3(rng.randf_range(-0.7, 0.5), rng.randf_range(-0.4, 0.5), 0)) - d.position - Vector2(0, rng.randf_range(0, 11))
			d.draw_circle(q, rng.randf_range(1.0, 3.2), Color("#d8c48e", rng.randf_range(0.35, 0.8))))


## The burnt line the beam leaves over his floor.
func _scorch() -> void:
	var n := _more(true)
	n.draw.connect(func() -> void:
		for q in [[9.0, Color("#0c0818", 0.6)], [5.0, Color("#c0541c", 0.75)], [2.5, Color("#ffd07a")], [1.0, Color("#fffbe8")]]:
			var l := PackedVector2Array()
			for i in 30:
				var w := mirror + AWAY * (2.4 + i * 0.283)
				l.append(seen(Vector3(w.x, w.y, 0)) + Vector2(0, 1.4 * sin(i * 1.9)))
			n.draw_polyline(l, q[1], q[0]))


## THE CURSE: one ring, out over the floor from under him.
func _curse(p: Vector3, r: float) -> void:
	var n := _more(true)
	n.draw.connect(func() -> void:
		var o := seen(p)
		n.draw_set_transform(o, 0.0, Vector2(1.0, 0.5))
		var w := r * 45.25
		for q in [[0.80, 60.0, 0.10], [0.90, 34.0, 0.20], [0.965, 14.0, 0.45]]:
			n.draw_arc(Vector2.ZERO, w * float(q[0]), 0, TAU, 96, Color(1.0, 0.31, 0.54, q[2]), q[1])
		n.draw_arc(Vector2.ZERO, w, 0, TAU, 96, Color("#ff4f8a"), 7.0)
		n.draw_arc(Vector2.ZERO, w - 2.0, 0, TAU, 96, Color("#fff0a0"), 2.5)
		for i in 40:
			var a := i * TAU / 40.0
			var d := Vector2.from_angle(a)
			n.draw_line(d * w, d * (w + 8.0 + 13.0 * absf(sin(i * 2.7))), Color("#ff4f8a", 0.8), 3.0))


## Torn bits of him in the air.
func _scraps(p: Vector3, n: int, r: float, high: float) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 21
	var on := {}
	for i in n:
		var a := rng.randf() * TAU
		var q := p + Vector3(cos(a), sin(a), 0) * r * sqrt(rng.randf()) + Vector3(0, 0, rng.randf_range(0.3, high))
		# (none before him: he is what is to be seen)
		if q.x + q.y > p.x + p.y - 0.5 and absf(q.x - q.y) < 3.0 and q.z > 0.8:
			continue
		var k := roundi(q.x + q.y)
		if not on.has(k):
			on[k] = []
		on[k].append([q, a + PI * 0.5 + rng.randf_range(-0.6, 0.6), rng.randf_range(6, 15), rng.randf_range(2.0, 4.0), rng.randf() < 0.35])
	for k in on:
		var m := _more(false, at.x + at.y + k)
		m.draw.connect(func() -> void:
			for e in on[k]:
				var o: Vector2 = seen(e[0]) - m.position
				var d: Vector2 = Iso.to_screen(cos(e[1]), sin(e[1])).normalized() * float(e[2])
				var s: Vector2 = d.orthogonal().normalized() * float(e[3])
				var bend := s * 1.4
				var line := PackedVector2Array([o - d - s, o + bend - s, o + d - s, o + d + s * 0.6, o + bend + s, o - d + s])
				var edge := line.duplicate()
				edge.append(line[0])
				m.draw_colored_polygon(line, Color("#6f5668") if e[4] else Color("#dfc9a0"))
				m.draw_polyline(edge, Color("#1a1228"), 1.0))


## One of his dead, for his pictures: `name` one of the sheet's, or the floor's own of one leaving a wall.
func one_of_his(name: String, x: float, y: float, mat := "own", z := 0.0) -> void:
	if name.begins_with("wall:"):
		_extra.append(P._put(name.substr(5), at.x + x, at.y + y))
		return
	if not name.begins_with("lain"):
		shadow(Vector3(x, y, 0), 17.0)
	_mat("burn", 0.0, 1.0)
	_extra.append(pic(name, seen(Vector3(x, y, z)), at.x + at.y + x + y, mat))
