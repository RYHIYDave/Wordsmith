## THE TWO KEYBEARERS' ARRIVAL (floor 5, before the temple's door; arrival.gd, begun by key_gate.gd in place of its meeting's lines and
## name; their pictures: src/art/side_arrivals_acts.ts). Behind KEYS_ARRIVE, off: `--keysarrive=1`. They stand back to back, their heads
## bowed, among hundreds of years of keys hanging still in the air. All the keys turn at once, at the hero, with one sound; and both heads
## come up. Then the keys fall; one falls into a hand of each, and is hung at his hip; and they go each his own way, to where they fight.
extends RefCounted

static var KEYS_ARRIVE: bool = preload("res://scripts/late_flags.gd").of("boss_cines/keyblade", "KEYS_ARRIVE", false)

const Arrival := preload("res://scripts/arrival.gd")
const ENTRANCE := {
	"switch": "KEYS_ARRIVE", "near": 5.0,
	"walk": {"to": "mark", "until": 2.3}, "cam": "cam", "long": 3.7, "breath": 0.7, "breath_other": 0.6, "ease": 7.0,
	"no_line": true, "no_ring": true, "alone": true, "names": "The Keybearers",
	"beats": [
		{"t": 1.6, "do": "name", "secs": 2.1, "at": 0.8},
	],
}
const TURN := 0.72
const FALL := 1.86
const TAKE := 2.08
const PART := 2.56
const THERE := 3.34


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	var a: float = s.e(PART - 0.1, THERE, c.t)
	var h: Vector2 = s.screen(s.mark)
	var p: Vector2 = (s.mid.lerp(h, 0.4) + Vector2(0, -44)).lerp(s.mid.lerp(h, 0.34) + Vector2(0, -44), a)
	return {"at": p, "zoom": (lerpf(2.5, 2.7, s.e(TURN, TURN + 0.3, c.t)) + (2.1 - 2.7) * a) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	var other
	var mid := Vector2.ZERO
	## (which way on the screen the Knife goes: -1 left, 1 right)
	var f := -1.0
	var act := ""
	var way := ""
	var knife: Sprite2D
	var flame: Sprite2D
	var keys: Array = []
	var glows: Array = []

	func them() -> Array:
		return [m, other]

	func laid() -> bool:
		if other == null or not is_instance_valid(other):
			return false
		var a := screen(m.world)
		var b := screen(other.world)
		f = -1.0 if a.x < b.x else 1.0
		way = "a" if f < 0.0 else "b"
		act = "keys_" + way
		mid = (a + b) / 2.0
		at = mid
		# (a floor whose door has them stand one behind the other to the eye: side by side, as they part, and there they fight from)
		if absf(a.y - b.y) > 40.0:
			var mw: Vector2 = (m.world + other.world) / 2.0
			var u := Vector2(1.35, -1.35) * f
			if [mw + u, mw - u].all(func(q): return main.map.walkable(floori(q.x), floori(q.y)) and m.mgr.clear(q.x, q.y, 0.42)):
				m.world = mw + u
				other.world = mw - u
				m._place()
				other._place()
		var w: Vector2 = (m.world + other.world) / 2.0
		mark = stand_near(w + (Vector2(-4.0, 2.5) if way == "a" else Vector2(2.5, -4.0)), 1.5)
		if mark == Vector2.INF:
			return false
		knife = sprite(look.stands)
		flame = sprite(look.stands)
		_hang(w)
		return true

	func pick_side() -> String:
		return way

	func files() -> Array:
		return [act, "keys_air"]

	## (key_gate.gd says when)
	func ready_now(_d: float) -> bool:
		return false

	## THE KEYS: over the open floor all round the two, each on its own spot of it and at its own height; none before the two or the hero
	func _hang(w: Vector2) -> void:
		var rng := RandomNumberGenerator.new()
		rng.seed = 51
		var tries := 0
		while keys.size() < 40 and tries < 1500:
			tries += 1
			var r := randf_from(rng, 1.3, 7.0)
			var q := w + Vector2.from_angle(rng.randf() * TAU) * r
			if not main.map.walkable(floori(q.x), floori(q.y)):
				continue
			var p := screen(q)
			var up := randf_from(rng, 34.0, 128.0)
			var o := p - Vector2(0, up)
			var near := p.y > mid.y + 14.0
			# (before them only low, and to the side; none over their faces, the way between them and the hero, or the hero)
			if absf(o.x - mid.x) < 58.0 and o.y > mid.y - 124.0:
				continue
			var h := screen(mark)
			if absf(o.x - h.x) < 34.0 and o.y > h.y - 110.0 and o.y < h.y + 14.0:
				continue
			if near and up > 60.0:
				continue
			if keys.any(func(k): return (k["o"] as Vector2).distance_to(o) < 33.0):
				continue
			keys.append({"s": sprite(look.stands), "p": p, "up": up, "o": o, "kind": [0, 1, 3][keys.size() % 3], "a": 270.0, "sway": rng.randf() * TAU, "late": rng.randf() * 0.05, "drop": rng.randf() * 0.12, "v": rng.randf_range(-400, 400)})
		# (and one over each of them, a little before him)
		for i in 2:
			var g := f if i == 0 else -f
			var p := mid + Vector2(g * 32.0, 3.0)
			keys.append({"s": sprite(look.stands), "p": p, "up": 122.0, "o": p - Vector2(0, 122.0), "kind": 1, "a": 270.0, "sway": 1.0 + i, "late": 0.0, "drop": 0.0, "v": 0.0, "his": g})

	static func randf_from(r: RandomNumberGenerator, a: float, b: float) -> float:
		return a + (b - a) * r.randf()

	func _key(k: Dictionary, o_up: float, deg: float, a := 1.0, warm := 0.0) -> void:
		var F: Array = acts["keys_air"]["clips"]["key%d" % int(k["kind"])]
		var i := posmod(roundi(deg / 7.5), 48)
		var s: Sprite2D = k["s"]
		frame(s, "keys_air", F[i], k["p"])
		s.offset.y -= roundf(o_up)
		s.modulate = Color(1.15 + warm * 0.75, 1.05 + warm * 0.62, 0.95 + warm * 0.4, a)

	func waiting(_dt: float) -> void:
		clock_keys(0.0)
		show(knife, act, "knife", 0.0, mid + Vector2(f * 11.0, 0))
		show(flame, act, "flame", 0.0, mid + Vector2(-f * 11.0, 0))

	func clock_keys(_x: float) -> void:
		var now := Time.get_ticks_msec() / 1000.0
		for k in keys:
			_key(k, float(k["up"]) + 1.6 * sin(now * 1.3 + float(k["sway"])), 270.0 + 3.0 * sin(now * 0.9 + float(k["sway"])))

	func began_now() -> void:
		glows = [glow(mid + Vector2(0, -50), Vector2(170, 110), Color(1.0, 0.62, 0.32, 0.0))]

	func play(_dt: float) -> void:
		var heart: Vector2 = hero.position + Vector2(0, -44)
		if t < TURN:
			clock_keys(0.0)
		else:
			for k in keys:
				var o: Vector2 = k["o"]
				var d := heart - o
				var to := fposmod(rad_to_deg(atan2(-d.y, d.x)), 360.0)
				var way := wrapf(to - 270.0, -180.0, 180.0)
				# (all at once: round in a fifth of a second, a little past, and still)
				var r := clampf((t - TURN - float(k["late"])) / 0.24, 0.0, 1.0)
				var turned := 1.0 + 2.2 * pow(r - 1.0, 3.0) + 1.2 * pow(r - 1.0, 2.0)
				var fall := t - FALL - float(k["drop"])
				if fall <= 0.0:
					_key(k, float(k["up"]), 270.0 + way * turned, 1.0, 0.35 + 0.65 * (1.0 - e(TURN + 0.2, TURN + 0.8, t)))
				elif k.has("his"):
					# (his own: down into his hand)
					var h := lerpf(122.0, 66.0, clampf(fall / (TAKE - FALL), 0.0, 1.0))
					_key(k, h, 270.0 + way * (1.0 - clampf(fall / 0.16, 0.0, 1.0)), 1.0, 0.5)
					k["s"].visible = t < TAKE
				else:
					var up := float(k["up"]) - 620.0 * fall * fall
					if up > 2.0:
						_key(k, up, to + float(k["v"]) * fall)
					elif not k.has("down"):
						k["down"] = t
						for i in 3:
							bits().throw(k["p"], 2.0, Vector2(randf_range(-60, 60), randf_range(-20, 20)), randf_range(30, 110), Color("#f6dc96"), 2.0, 0.35)
						k["s"].visible = false
		if due("turn", TURN):
			sound("rare", -2.0, 0.55)
			sound("chain_snap", -3.0, 1.35)
			sound("bell_ring", -6.0, 1.5)
			hero.kick(3.0)
		if due("steel", 1.0):
			sound("atkSteel", -4.0, 0.9)
			sound("fire_pop", 0.0, 0.7)
		if due("fall", FALL + 0.2):
			sound("coin", 2.0, 0.6)
			sound("crank_gear", -4.0, 1.5)
		if due("fall2", FALL + 0.33):
			sound("f3_chains", -4.0, 1.5)
		if due("take", TAKE):
			sound("equip", 1.0, 1.1)
		if due("hung", 2.46):
			sound("click", 2.0, 0.8)
		for i in 3:
			if due("step%d" % i, PART + 0.12 + 0.24 * i):
				sound("step_gravel", 1.0, 0.8)
		if due("round", THERE - 0.02):
			sound("fire", -4.0, 1.2)
		# THE TWO: up; each his own way
		var ka := screen(m.world)
		var fa := screen(other.world)
		var k0 := mid + Vector2(f * 11.0, 0)
		var f0 := mid + Vector2(-f * 11.0, 0)
		var g: float = clampf((t - PART) / (THERE - PART), 0.0, 1.0)
		if t < PART:
			show(knife, act, "knife", t, k0)
			show(flame, act, "flame", t, f0)
		else:
			if g < 1.0:
				show(knife, act, "knifeWalk", fmod(t - PART, 0.78), k0.lerp(ka, g))
			else:
				show(knife, act, "knife", 2.6, ka)
			if g < 0.55:
				show(flame, act, "flameWalk", fmod((t - PART) * 1.7, 1.2), f0.lerp(fa, g))
			else:
				# (his last step goes round, his fire with him, to the hero)
				show(flame, act, "flameTurn", (g - 0.55) / 0.45 * 0.5 * 0.9 + e(THERE, 3.5, t) * 0.05, f0.lerp(fa, g))
		knife.modulate = Color(1.12, 1.1, 1.1)
		flame.modulate = Color(1.12, 1.1, 1.1)
		glows[0].modulate.a = 0.13 * e(TURN, TURN + 0.15, t) * (1.0 - e(2.2, 3.2, t))
		spot(mid + Vector2(0, -44), 200.0, e(0.0, 0.4, t) * (1.0 - e(3.3, 3.7, t)))
		spot(hero.position + Vector2(0, -24), 60.0, 0.9)
