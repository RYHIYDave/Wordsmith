## THE STOKER'S ARRIVAL (floor 3, at his furnace; arrival.gd; his pictures: src/art/side_arrivals_acts.ts). Behind STOKER_ARRIVES, off:
## `--stokerarrives=1`. He stands at the grate with his back to the door, coals on his shovel. They go in, and choke the fire: the room goes
## dark. Then the mouth bursts, and finds the wall beside him far higher than the room was thought to be, and on it HIS SHADOW, the shovel
## going up in its hand, before he himself comes round, his own fire-door open; and the shovel's blade comes down on the floor.
## THE FURNACE OF THE CHAINED ONE'S GATEWAY is not touched: only this room's own glow is dimmed, and given back.
extends RefCounted

static var STOKER_ARRIVES: bool = preload("res://scripts/late_flags.gd").of("boss_cines/stoker", "STOKER_ARRIVES", false)

const Arrival := preload("res://scripts/arrival.gd")
const ENTRANCE := {
	"switch": "STOKER_ARRIVES", "near": 7.0,
	"walk": {"to": "mark", "until": 1.6}, "cam": "cam", "long": 3.6, "breath": 0.9, "ease": 7.0,
	"no_line": true, "no_ring": true, "alone": true,
	"beats": [
		{"t": 1.2, "do": "name", "secs": 2.4, "at": 0.8},
	],
}
const BURST := 1.3
## (THE STOKER PAINTED ANEW, off: the same scene with him in it)
const STAnew := preload("res://scripts/stoker_anew.gd")
## (IN THE GREAT FURNACE, great_furnace.gd: the same scene before the great mouth: he feeds the coals that lie out of it; they choke it, the whole hall sinks to embers; it
## bursts, and his shadow goes over the floor, the hall long, over whoever has come. The small room's wall and what lay on it are not shown)
const Great := preload("res://scripts/great_furnace.gd")
const FROM_WALL := 5.1
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform int sort = 0;
uniform float strong = 0.8;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float a = sort == 3 ? texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0).a : sort > 0 ? (c.r > 0.001 ? 1.0 : 0.0) : c.a;
	COLOR = vec4(0.09, 0.035, 0.05, step(0.5, a) * strong);
}
"""


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	var f: float = -1.0 if s.side == "b" else 1.0
	var t: float = c.t
	# (close on him at the grate; thrown back by the burst, to take in the wall; in a little again as he comes round)
	var a: float = s.e(BURST - 0.34, BURST + 0.1, t)
	var b: float = s.e(2.3, 3.0, t)
	var p: Vector2 = (s.at + Vector2(-26 * f, -66)).lerp(s.at + Vector2(-96 * f, -104), a).lerp(s.at + Vector2(-46 * f, -66), b)
	return {"at": p, "zoom": lerpf(lerpf(1.72, 1.24, a), 1.6, b) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	var mouth := Vector2.ZERO
	var corner := Vector2.ZERO
	var him: Sprite2D
	var shades: Array = []
	var dark := false
	var fire: Sprite2D
	var walls: Array = []
	var warm: Array = []
	var act := ""
	var way := ""
	var shadow: Sprite2D = null

	func laid() -> bool:
		var A = main.map.arena
		if not (A is Dictionary) or A.get("furnace") == null:
			return false
		var R: Dictionary = A["room"]
		var F: Dictionary = A["furnace"]
		# (the furnace in the right far wall, "a", or in the left one, "b": all of it the other way round)
		way = "a" if bool(F.get("alongX", true)) else "b"
		act = "stoker_" + way + ("_anew" if STAnew.STOKER_ANEW else "")
		corner = Vector2(float(R["x"]), float(R["y"]))
		var along := float(F["a"]) + 2.0
		mouth = Vector2(along, corner.y) if way == "a" else Vector2(corner.x, along)
		if Great.laid:
			mouth = Vector2(float(F["a"]) + 2.0, float(F["plane"])) if way == "a" else Vector2(float(F["plane"]), float(F["a"]) + 2.0)
		var out: float = FROM_WALL if Great.laid else 2.3
		var w := mouth + (Vector2(-0.35, out) if way == "a" else Vector2(out, -0.35))
		if not main.map.walkable(floori(w.x), floori(w.y)):
			return false
		m.world = w
		m.face = Vector2(0, -1) if way == "a" else Vector2(-1, 0)
		m._place()
		at = screen(w)
		mark = stand_near(w + (Vector2(0.6, 3.7) if way == "a" else Vector2(3.7, 0.6)))
		if mark == Vector2.INF:
			return false
		him = sprite(look.stands)
		# (and not at the door as well: monsters.gd wake)
		if STAnew.STOKER_ANEW:
			m.set_meta("roars_in_scene", true)
		return true

	func pick_side() -> String:
		return way

	func files() -> Array:
		return [act]

	func waiting(_dt: float) -> void:
		show(him, act, "him", 0.0, at)

	## (the hall itself, where it is the great one)
	func hall():
		return Great.look if Great.laid and is_instance_valid(Great.look) else null

	func began_now() -> void:
		if hall() != null:
			shadow = Sprite2D.new()
			shadow.centered = false
			shadow.region_enabled = true
			shadow.visible = false
			hall()._cast.add_child(shadow)
			_nodes.append(shadow)
			return
		hold_glows(screen(mouth), 190.0)
		for g in look._glow_nodes:
			if is_instance_valid(g) and g.position.distance_to(screen(mouth)) >= 190.0 and g.position.distance_to(screen(corner) + Vector2(-190.0 if side == "a" else 190.0, 20.0)) < 230.0:
				_glows.append([g, g.modulate])
		var f := -1.0 if side == "b" else 1.0
		# (the wall, in strips, each sorted as the room's own wall is there: behind who stands on the floor before it)
		var W: Array = acts[act]["clips"]["wall"][0]
		var foot := screen(corner)
		var x := 0
		while x < int(W[3]):
			var s := sprite(look.stands)
			var wide := mini(16, int(W[3]) - x)
			s.texture = _tex(act, int(W[0]))
			s.region_rect = Rect2(W[1] + x, W[2], wide, W[4])
			var dy := absf(x + 8 - float(W[5])) * 0.5 + 4.0
			s.position = foot + Vector2(0, dy)
			s.offset = Vector2(x - float(W[5]), -float(W[6]) - dy)
			s.visible = false
			walls.append(s)
			x += 16
		for i in 30:
			shades.append(sprite(look.stands))
			shades[-1].visible = false
		fire = sprite(look.stands)
		fire.visible = false
		for q in [[screen(mouth) + Vector2(-60 * f, 34), Vector2(330, 170), Color(1.0, 0.36, 0.22)], [screen(mouth) + Vector2(-8 * f, -26), Vector2(80, 64), Color(1.0, 0.72, 0.5)]]:
			var g := glow(q[0], q[1], Color(q[2].r, q[2].g, q[2].b, 0.0))
			warm.append(g)

	## (his shadow in strips too, each just over the wall's own there)
	func _shade(p: Vector2, a: float) -> void:
		var F: Array = acts[act]["clips"]["shade"]
		var i := 0
		while i + 1 < F.size() and float(F[i + 1][7]) <= t + 0.001:
			i += 1
		var q: Array = F[i]
		var foot := screen(corner)
		for j in shades.size():
			var s: Sprite2D = shades[j]
			var x := j * 16
			s.visible = x < int(q[3]) and a > 0.02
			if not s.visible:
				continue
			s.texture = _tex(act, int(q[0]))
			s.region_rect = Rect2(q[1] + x, q[2], mini(16, int(q[3]) - x), q[4])
			var left := p.x - float(q[5]) + x
			var sort := foot.y + absf(left + 8.0 - foot.x) * 0.5 + 18.0
			s.position = Vector2(left, sort)
			s.offset = Vector2(0, p.y - float(q[6]) - sort)
			s.modulate.a = a

	## (the furnace's own picture of it gone out, for as long as the coals choke it; whatever it feeds elsewhere is far out of sight)
	func _choked(on: bool) -> void:
		if hall() != null:
			return
		if on == dark or not look.has_variant("furnace") or (on and look._shown.has("furnace")):
			return
		dark = on
		if on:
			look.show_variant("furnace", 1.0)
		else:
			look.clear_variant("furnace")

	func let_go() -> void:
		_choked(false)
		_give_back()

	func _give_back() -> void:
		if hall() != null:
			hall().force(0.0)
			hall().burst_out(0.0)

	## His shadow on the floor, away from the great mouth: `far` times his own height.
	func _on_floor(far: float, k: float) -> void:
		var f := Vector2(0.12, 1.0).normalized() if way == "a" else Vector2(1.0, 0.12).normalized()
		var across := Iso.to_screen(-f.y, f.x) / 45.25
		if across.x < 0.0:
			across = -across
		shadow.visible = k > 0.03
		shadow.material = hall()._mat_for(him, SHADE, hall()._side_mats, "scene")
		shadow.texture = him.texture
		shadow.region_rect = him.region_rect
		shadow.offset = him.offset
		shadow.transform = Transform2D(across * (1.0 + 0.12 * far), -Iso.to_screen(f.x * far, f.y * far) / 39.2, him.position)
		shadow.material.set_shader_parameter("strong", 0.82 * k)

	func _exit_tree() -> void:
		if look != null and is_instance_valid(look):
			_choked(false)
			_give_back()
		super()

	func play(_dt: float) -> void:
		var f := -1.0 if side == "b" else 1.0
		show(him, act, "him", t, at)
		var M := screen(mouth)
		# (the coals choke it; it bursts; it burns down to what it was)
		var choke: float = e(0.5, 0.85, t) * (1.0 if t < BURST else 0.0)
		var hot: float = 0.0 if t < BURST else 1.0 - e(2.55, 3.55, t)
		_choked(t >= 0.66 and t < BURST)
		var H = hall()
		if H != null:
			# (the coals go dark under what he has thrown on them; then all of it at once, the hall white with it; and down to what it was)
			H.force(-choke if t < BURST else 1.0 * hot)
			H.burst_out(0.0 if t < BURST else e(BURST, BURST + 0.07, t) * (1.0 - e(BURST + 0.22, BURST + 0.75, t)))
			_on_floor(lerpf(1.1, 3.3, hot) if t >= BURST else 1.1, 1.0 - 0.9 * choke if t < BURST else 1.0)
		var flick := 1.0 + 0.09 * sin(t * 41.0) * sin(t * 17.0)
		for g in _glows:
			if is_instance_valid(g[0]):
				# (the mouth's own go with the fire in it; a torch on the wall is nothing beside it)
				var by: bool = g[0].position.distance_to(M) < 190.0
				g[0].modulate.a = g[1].a * ((1.0 - 0.94 * choke) if by else (1.0 - hot))
		if due("swing", 0.3):
			sound("rake", -7.0, 0.8)
		if due("in", 0.44):
			sound("break_pottery", -8.0, 0.6)
			sound("f3_bars", -5.0, 0.7)
			hero.kick(1.2)
			for i in 12:
				bits().throw(M + Vector2(-10 * f, 6), 26.0, Vector2(randf_range(-70, 20) * f, randf_range(4, 30)), randf_range(30, 130), Color("#ff9c5c"), 2.0)
		if due("choked", 0.62):
			sound("furnace_out", -3.0, 0.8)
		if due("burst", BURST):
			sound("explode", 2.0, 0.72)
			sound("fire", 2.0, 0.6)
			hero.kick(9.0)
			m.mgr.fx.hold_for(0.06)
			for i in 46 if hall() == null else 90:
				bits().throw(M + Vector2(-14 * f, 8), 30.0, Vector2(randf_range(-330, -30) * f, randf_range(10, 150)), randf_range(20, 330), [Color("#ffe2b8"), Color("#f8a878"), Color("#de6448")][i % 3], 2.0, randf_range(0.3, 1.0), 420.0)
		# (painted anew he roars once, as he comes round with his own doors open)
		if due("roar", 1.95 if STAnew.STOKER_ANEW else 1.72):
			if STAnew.STOKER_ANEW:
				m.mgr.sfx.play_path("res://assets/sound/stoker2_roar_1.mp3", 2.0)
			else:
				sound("stoker_roar", 2.0)
		for i in 2:
			if due("step%d" % i, 1.88 + 0.3 * i):
				sound("step_stone", 5.0, 0.55)
				hero.kick(1.4)
		if due("down", 2.88):
			sound("slam", 2.0, 0.9)
			sound("atkSteel", -4.0, 0.6)
			hero.kick(5.0)
			for i in 14:
				bits().throw(at + Vector2(-74 * f, 26), 2.0, Vector2(randf_range(-120, 120), randf_range(-40, 50)), randf_range(40, 170), Color("#f8a878"), 2.0, 0.6)
		var on := t >= BURST
		if H != null:
			him.modulate = Color(1.0, 0.95, 0.95).lerp(Color(1.42, 1.26, 1.14), hot if on else 0.0) * (1.0 - 0.3 * choke)
			him.modulate.a = 1.0
			return
		for i in walls.size():
			walls[i].visible = on and hot > 0.02
			walls[i].modulate = Color(1.12 * flick, 1.08 * flick, 1.05 * flick, hot)
		if on:
			_shade(screen(corner + (Vector2(0, 5.6) if side == "a" else Vector2(5.6, 0))), hot)
			if t < BURST + 0.45:
				show(fire, act, "blast", t - BURST, M + Vector2(-6 * f, -22), 40.0)
				fire.modulate = Color(1.25, 1.2, 1.15)
			else:
				fire.visible = false
		warm[0].modulate.a = 0.2 * hot * flick
		warm[1].modulate.a = 0.6 * hot * flick
		# (HE is the lightest thing: his own fire on him from before)
		var lit: float = hot if on else 0.0
		him.modulate = Color(1.0, 1.0, 1.0).lerp(Color(1.48, 1.32, 1.2), lit)
		spot(at + Vector2(0, -60), 95.0, 1.0)
		spot(M + Vector2(-30 * f, -20), 70.0 + 110.0 * hot, lerpf(0.75 * (1.0 - choke), 1.0, hot))
		spot(hero.position + Vector2(0, -20), 46.0, 0.85)
		if on:
			spot(screen(corner) + Vector2(-190 * f, -90), 190.0, hot)
