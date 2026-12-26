## THE MIST WOLF COMES, on his frozen lake (snow/wolf_lake.gd; in place of boss_cines/mistwolf.gd's arrival, which is of his glade: `instead` there). THE LAKE LIES EMPTY under the moon,
## mist on it. The wind goes over it; and one low bank comes against the wind. Ears and a back go in it, like a fin. It comes to within three tiles of the hero, and lies still, and
## opens; and he steps out of it, his head low, all of him, one paw before the other. Nothing bursts.
##   His pictures: src/art/mist_wolf_hunt.ts, `stalkL`, `stalkR` and `walk`; the mist: snow/wolf_mist.gd.
extends RefCounted

const WolfAnew := preload("res://scripts/act1/mistwolf_anew.gd")
const Arrival := preload("res://scripts/arrival.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const ENTRANCE := {
	"near": 9.0,
	"walk": {"to": "mark", "until": 1.5}, "cam": "cam", "looks": "looks", "long": 4.7, "breath": 0.35, "ease": 5.0,
	"no_line": true, "no_ring": true, "no_shadow": true, "alone": true, "walks": true,
	"beats": [
		{"t": 2.7, "do": "name", "secs": 2.0, "at": 0.8},
	],
}
## It has come; it opens; he steps out, so many tiles, and stands.
const COMES := 2.1
const OPENS := 2.35
const STEPS := 2.45
const WALK := {"secs": 1.1, "n": 22, "tiles": 1.7}
const OUT := 2.4
const OFF := 5.1


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func looks(c) -> Vector2:
	var s = Arrival.of(c.m)
	return s.m.world if s != null else c.m.world


## The lake first, wide, he small in it; nearer as it comes; and the two of them as he steps out, his ears and the hero's feet in the picture at every moment.
static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	var h: Vector2 = s.screen(s.mark)
	var w: Vector2 = s.screen(s.m.world)
	var near: float = s.e(0.4, COMES + 0.3, c.t)
	var close: float = s.e(OPENS, STEPS + 1.5, c.t)
	var wide: Vector2 = h + Vector2((w.x - h.x) * 0.36, -86.0)
	var both: Vector2 = h.lerp(w, 0.5) + Vector2(0, lerpf(-46.0, -14.0, close))
	return {"at": wide.lerp(both, near), "zoom": lerpf(lerpf(1.06, 1.32, near), 1.56, close) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	var him: Sprite2D
	var shade: Sprite2D
	var G = null
	var bank = null
	## Where it comes to, and which way he looks then: down the picture, to the left of the hero's or to the right.
	var stop := Vector2.ZERO
	var way := Vector2(0, 1)
	var _gait := 0.0
	var _foot := 0
	var _sent := false

	func laid() -> bool:
		at = screen(m.world)
		return true

	func _free(w: Vector2, r := 0.45) -> bool:
		return main.map.walkable(floori(w.x), floori(w.y)) and m.mgr.clear(w.x, w.y, r)

	func waiting(_dt: float) -> void:
		G = m.h2._fog(m) if m.h2 != null and m.h2.has_method("_fog") else null
		if G == null:
			return
		G.fresh()
		if hero.world.distance_to(m.world) < meet + 5.0:
			for f in [Vector2(0, 1), Vector2(1, 0)]:
				for l in ["walk", "stalkL", "stalkR", "idle"]:
					m.art.want(l, m.art.side_of(f.x, f.y, true)[0])

	## Where the two of them meet: on the lake, room before him and behind; rather with the wind in the bank's face, from up the picture on the right.
	func began_now() -> void:
		G = m.h2._fog(m)
		var best := -INF
		var h0: Vector2 = hero.world
		var mid: Vector2 = main.lake.middle
		mark = h0
		for dx in range(-6, 7):
			for dy in range(-6, 7):
				var h := h0 + Vector2(dx, dy) * 0.8
				if not _free(h) or not m.mgr.sees(h0, h):
					continue
				for q in [[Vector2(0, 1), 1.5], [Vector2(1, 0), 0.0]]:
					var w: Vector2 = q[0]
					var p := h - w * OFF
					if not _free(p, 0.8) or not _free(p + w * OUT, 0.8) or not _free(p - w * 2.0, 0.5):
						continue
					var sc: float = q[1] - 0.55 * maxf(0.0, h.distance_to(h0) - 1.0) - 0.8 * h.distance_to(mid + Vector2(1.0, 1.6)) - 0.35 * p.distance_to(mid + Vector2(-0.5, -1.0))
					for z in G.stands_at:
						sc -= 1.5 * maxf(0.0, 2.4 - Vector2(z[0], z[1]).distance_to(h)) + 1.5 * maxf(0.0, 2.4 - Vector2(z[0], z[1]).distance_to(p + w * 1.2))
					if sc > best:
						best = sc
						mark = h
						way = w
						stop = p
		# (the bank that lies furthest up the wind from there, and not over the hero)
		var worth := -INF
		for b in G.banks:
			var v: float = -absf(b.at.distance_to(stop) - 6.0) + 1.2 * (b.at - stop).dot(Vector2(0.7071, -0.7071)) * 0.5 - (6.0 if b.at.distance_to(mark) < 4.0 else 0.0)
			if v > worth:
				worth = v
				bank = b
		m.world = bank.at
		m.face = way
		m._place()
		# (his shadow on the ice, as he has it from then on)
		shade = Sprite2D.new()
		shade.texture = Glow.tex()
		shade.scale = Vector2(128.0, 46.0) / Glow.tex().get_size()
		shade.modulate = Color(0.0, 0.0, 0.02, 0.0)
		main.lake.flats.add_child(shade)
		_nodes.append(shade)
		him = sprite(look.stands)
		him.material = WolfAnew.ink_for(m.art)
		him.visible = false
		m.h2.hear(m, "wind", -9.0)

	func let_go() -> void:
		if bank != null and is_instance_valid(G):
			bank.let_go()

	func _shown(list: String, i: int, f: Vector2, sunk: float) -> void:
		var got: Dictionary = m.art.frame(f.x, f.y, list, posmod(i, maxi(1, m.art.count(0, list))), true)
		if got.get("tex") == null:
			return
		var a: AtlasTexture = got["tex"]
		him.texture = a.atlas
		him.region_rect = a.region
		him.position = screen(m.world)
		him.offset = (got["offset"] as Vector2) + Vector2(0, roundf(sunk))
		him.flip_h = got["flip"]
		him.visible = true
		shade.position = him.position + Vector2(4, -2)
		shade.modulate.a = 0.62 * e(OPENS + 0.15, STEPS + 0.25, t)
		him.material.set_shader_parameter("feet", him.position)
		him.material.set_shader_parameter("line", him.position.y - 25.0 + 90.0 * e(OPENS, OPENS + 0.35, t))

	func play(dt: float) -> void:
		if G == null or bank == null:
			return
		G.fresh()
		if t < STEPS:
			# (it comes, straight over the ice to him, slower at the end; he goes in it)
			bank.call_to(stop, 6.2 if t < COMES - 0.5 else 4.0, 1.12, 1.4, 5.0)
			m.world = bank.at
			var v: Vector2 = bank.v
			var f: Vector2 = v.normalized() if v.length() > 1.0 else way
			m.face = m.face.lerp(way if t > COMES - 0.55 else f, 1.0 - exp(-dt * 7.0)).normalized()
			_gait += dt * (4.0 + 3.2 * v.length())
			_shown("stalkL" if way.x < 0.5 else "stalkR", floori(_gait), m.face, lerpf(lerpf(118.0, 62.0, e(0.25, 0.8, t)), 0.0, e(OPENS - 0.1, STEPS, t)))
		else:
			# (out of it: one paw before the other)
			bank.call_to(stop - way * 0.7, 1.0, 1.0, 1.0, 0.0)
			var u := clampf((t - STEPS) / (WALK["secs"] * OUT / WALK["tiles"]), 0.0, 1.0)
			var far: float = OUT * u
			m.world = stop + way * far
			m.face = way
			if u < 1.0:
				var i := floori(far / float(WALK["tiles"]) * float(WALK["n"]))
				_shown("walk", i, way, 0.0)
				if i / 11 > _foot:
					_foot = i / 11
					m.h2.hear(m, "print" if main.lake.snowy(m.world) else "crust", -8.0)
			else:
				_shown("idle", floori((t - STEPS) * 10.0), way, 0.0)
		m._place()
		# (it opens: from its middle outward, before him first)
		var o: float = e(OPENS - 0.15, OPENS + 0.55, t)
		if o > 0.0:
			for x in [0.0, 0.8, 1.6, 2.4]:
				G.part(stop + way * x, 0.4 + 1.15 * o, o)
		for x in [1.05, 0.0, -1.0]:
			G.part(m.world + m.face * x, 0.75, o)
		if due("growl", 0.95):
			m.h2.hear(m, "near", -3.0)
		if due("opens", OPENS - 0.25):
			m.h2.hear(m, "slip", 0.0)
		if due("stands", STEPS + 0.35):
			m.h2.hear(m, "arrive", -1.0, 3.61, 2.75)
		_colours()

	## (he keeps the colours his page has, in the place's night)
	func _colours() -> void:
		var c: Color = m._sprite.modulate if m._sprite != null else Color.WHITE
		him.modulate = Color.WHITE
		if c.r < 0.98:
			him.modulate = Color(lerpf(c.r, 1.0, 0.85), lerpf(c.g, 1.0, 0.85), lerpf(c.b, 1.0, 0.85))
