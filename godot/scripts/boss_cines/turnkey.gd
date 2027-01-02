## THE TURNKEY'S ENTRANCE (floor 2, his room; arrival.gd): HE LOCKS YOU IN (his pictures: src/art/turnkey_comes.ts, baked by
## tools/bake_side_arrivals_acts.ts turnkey_a). Behind TURNKEY_COMES, off: `--turnkeycomes=1`; `--newfights=turnkey` turns it on with his fight.
## He stands by his great key, planted beside him, a padlock as big as his chest hanging open from his hand on its chain. He looks up; swings it, back, round
## over his head; it goes over the hero's head and shuts round a bar of the gate behind them (his gate: down till he falls). Twice he hauls on the chain, hand
## over hand, all his weight on it: the gate shakes, and holds. He lets the chain fall and heaves the great key on to his shoulder. IT TOUCHES NOBODY.
## THE LOCK STAYS on the gate, and falls off it as the gate goes up (cell_row.gd raise_gate).
extends RefCounted

static var TURNKEY_COMES: bool = preload("res://scripts/late_flags.gd").of("boss_cines/turnkey", "TURNKEY_COMES", false)

const Arrival := preload("res://scripts/arrival.gd")
const New := preload("res://scripts/turnkey_anew.gd")
const LOOK := 0.2
const GO := 1.4
const ON := 2.04
const HAUL := [2.2, 2.66]
const DROP := 2.98
const UP := 3.42
const LONG := 3.8
const ENTRANCE := {
	"switch": "TURNKEY_COMES", "near": 6.4,
	"walk": {"to": "mark", "until": 2.0}, "cam": "cam", "long": LONG, "breath": 0.6, "ease": 7.0,
	"no_line": true, "no_ring": true, "alone": true, "names": "The Turnkey",
	"beats": [
		{"t": 1.9, "do": "name", "secs": 1.9, "at": 0.8},
	],
}


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	# (him, the hero and the gate's bars in one picture; a little nearer to him as he takes his key)
	var a: float = s.e(DROP, UP, c.t)
	var p: Vector2 = s.home.lerp(s.bar, 0.46) + Vector2(0, -36)
	return {"at": p.lerp(s.home.lerp(s.screen(s.mark), 0.4) + Vector2(0, -48), a), "zoom": lerpf(1.68, 1.95, a) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	const DARK := Color("#070512")
	const IRON := [Color("#282e44"), Color("#5a6a80"), Color("#a8bccb"), Color("#f0fbff")]
	const S := preload("res://scripts/boss_cines/turnkey.gd")
	var row
	var home := Vector2.ZERO
	var bar := Vector2.ZERO
	var him: Sprite2D
	var lock: Sprite2D
	var bow: Sprite2D
	var links: Node2D
	var hands: Array = []
	var eye := Vector2.ZERO
	var slack := 0.0

	func laid() -> bool:
		row = main.cell_row
		if row == null or not New.TURNKEY_ANEW:
			return false
		var x := float(row.gate_x) + 1.5
		var top := float((row.rooms["turnkey"] as Rect2i).end.y)
		var w := Vector2(x, top - 4.9)
		if not main.map.walkable(floori(w.x), floori(w.y)):
			return false
		m.world = w
		m.face = Vector2(0, 1)
		m._place()
		home = screen(w)
		# (a step to the side of the chain's way: it passes before the hero, never through them)
		mark = stand_near(Vector2(x - 1.0, top - 1.2), 0.8)
		if mark == Vector2.INF:
			return false
		# (a bar of his gate, at the height of a man's breast)
		bar = screen(Vector2(x, float(row.gate_wall_y) + 1.0)) + Vector2(4, -62)
		him = sprite(look.stands)
		return true

	func files() -> Array:
		return ["turnkey_a"]

	func pick_side() -> String:
		return "a"

	## (he, the hero and the gate's bars are to be seen, wherever the place's own lights are)
	func _lit(k: float) -> void:
		spot(home + Vector2(0, -40), 150.0, k)
		spot(bar + Vector2(0, -10), 130.0, k)
		spot(home.lerp(bar, 0.5) + Vector2(0, -20), 150.0, 0.8 * k)

	func waiting(_dt: float) -> void:
		spot(home + Vector2(0, -40), 120.0, 0.8)
		show(him, "turnkey_a", "waits", fmod(Time.get_ticks_msec() / 1000.0, 2.4), home)

	func began_now() -> void:
		hands = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/turnkey_a.json"))["hands"]
		lock = sprite(look.stands)
		bow = sprite(look.stands)
		links = Node2D.new()
		links.z_index = 1
		links.draw.connect(_draw_links)
		look.stands.add_child(links)
		_nodes.append(links)
		lock.visible = false
		bow.visible = false

	func hand() -> Vector2:
		var p: Array = hands[clampi(roundi(t * 30.0), 0, hands.size() - 1)]
		return home + Vector2(p[0], p[1])

	func _pose(s: Sprite2D, clip: String, deg: float, at_px: Vector2, sort_y: float) -> void:
		var F: Array = acts["turnkey_a"]["clips"][clip]
		frame(s, "turnkey_a", F[posmod(roundi(deg / 15.0), 24)], at_px, sort_y - at_px.y)

	func play(_dt: float) -> void:
		show(him, "turnkey_a", "him", t, home)
		him.modulate = Color(1.1, 1.1, 1.12)
		var gate_y: float = screen(Vector2(float(row.gate_x) + 1.5, float(row.gate_wall_y) + 1.0)).y
		var pull := 0.0
		for h in S.HAUL:
			pull = maxf(pull, clampf((t - h) / 0.12, 0.0, 1.0) * (1.0 - e(h + 0.2, h + 0.36, t)))
		if t >= S.GO and t < S.ON:
			# (over the hero's head: heavy, up, over, down on to the bar; it turns over once as it goes)
			var u := (t - S.GO) / (S.ON - S.GO)
			# (it hangs a breath over the hero, and drops)
			u += 0.8 * sin(TAU * u) / TAU
			var a := home + _at(S.GO)
			eye = a.lerp(bar + Vector2(20, -6), u) - Vector2(0, 92.0 * 4.0 * u * (1.0 - u))
			slack = 10.0
			_pose(lock, "open", 35.0 - 400.0 * u + 5.0, eye, gate_y + 6.0 if u > 0.8 else maxf(eye.y, hero.position.y + 6.0))
		elif t >= S.ON:
			# (its bow round the bar: he hauls, and it lies out along the chain; he lets go, and it hangs)
			var drop: float = clampf((t - S.DROP) / 0.22, 0.0, 1.0)
			var out: float = maxf(pull, 1.0 - e(S.ON, S.ON + 0.1, t)) * (1.0 - drop)
			var deg := lerpf(90.0, 8.0, clampf(0.35 * (1.0 - drop) + out, 0.0, 1.0)) + 9.0 * sin(t * 17.0) * (1.0 - e(S.DROP, S.LONG, t)) * drop
			var u2 := deg_to_rad(deg)
			var way := Vector2(-cos(u2) * 0.87, cos(u2) * 0.44 - sin(u2) * 0.9)
			eye = bar - way * 27.0 + Vector2(randf_range(-1.5, 1.5), 0) * pull
			slack = lerpf(26.0, 0.0, pull)
			# (as it shuts the chain is snapped straight, and jumps)
			if t < S.HAUL[0]:
				slack = -16.0 * exp(-(t - S.ON) * 16.0) * cos((t - S.ON) * 62.0)
			_pose(lock, "shut", deg, eye, gate_y - 3.0)
			_pose(bow, "bow", deg, eye, gate_y + 8.0)
		else:
			lock.visible = false
		_jolt()
		links.queue_redraw()
		_lit(e(0.0, 0.4, t) * (1.0 - e(S.LONG - 0.3, S.LONG, t)))
		_heard()

	func _at(when: float) -> Vector2:
		var p: Array = hands[clampi(roundi(when * 30.0), 0, hands.size() - 1)]
		return Vector2(p[0], p[1])

	## The whole gate jolts in its arch: hard as the lock shuts, less at each haul.
	func _jolt() -> void:
		var up := 0.0
		for q in [[S.ON, 13.0], [S.HAUL[0] + 0.08, 5.0], [S.HAUL[1] + 0.08, 8.0]]:
			var a: float = t - float(q[0])
			if a >= 0.0 and a < 0.2:
				up = float(q[1]) * absf(cos(a * 48.0)) * (1.0 - a / 0.2)
		row.jolt_gate(up)

	func _heard() -> void:
		var s = m.mgr.sfx
		if due("look", S.LOOK):
			New.say(s, "f3_chains", -12.0, 0.7)
		if due("round", 1.02):
			New.say(s, "swing", -4.0, 0.5)
		if due("cry", S.GO - 0.05):
			New.say_new(s, "turnkey_wake", 0.0, "hushed_hurt", 0.0, 0.7, 2)
		if due("shut", S.ON):
			New.say(s, "gate_fall", 1.0, 0.8, 1)
			hero.kick(5.0)
			for i in 9:
				bits().throw(bar + Vector2(0, 46), 40.0, Vector2(randf_range(-70, 70), randf_range(-14, 14)), randf_range(-20, 90), Color("#8a94a8") if i % 2 else Color("#5b6076"), 2.0, 0.45)
			# (dust and grit out of the arch over it)
			for i in 70:
				bits().throw(bar + Vector2(randf_range(-46, 40), 58), randf_range(92, 116), Vector2(randf_range(-14, 14), randf_range(-4, 6)), randf_range(-30, 24), [Color("#c4bcc4"), Color("#9a93a2"), Color("#6a6478")][i % 3], 4.0 if i % 5 == 0 else 3.0 if i % 2 else 2.0, randf_range(0.5, 0.95), 300.0)
		for i in 2:
			if due("haul%d" % i, S.HAUL[i] + 0.1):
				New.say(s, "f3_ball", -4.0, 0.72 - 0.06 * i, 1)
				hero.kick(2.6)
		if due("fall", S.DROP + 0.14):
			New.say(s, "f3_chains", -8.0, 0.8)
		if due("up", S.UP):
			New.say(s, "golem_step", -5.0, 0.8)
			hero.kick(1.6)

	func _draw_links() -> void:
		if t < S.GO:
			return
		var A := hand()
		var B := eye
		if t >= S.DROP:
			# (let go: it falls along the floor from his feet to the gate)
			var k: float = clampf((t - S.DROP) / 0.2, 0.0, 1.0)
			A = A.lerp(home + Vector2(-34, 20), k * k)
			slack = lerpf(26.0, 6.0, k)
		var floor_y0 := home.y + 16.0
		var floor_y1 := bar.y + 56.0
		var full := A.distance_to(B)
		var n := maxi(3, int(full / 6.0))
		var last := A
		for i in range(1, n + 1):
			var u := float(i) / n
			var c := A.lerp(B, u) + Vector2(0, slack * 4.0 * u * (1.0 - u))
			if t >= S.DROP:
				# (what is not at the lock lies on the stones)
				var k2: float = clampf((t - S.DROP) / 0.24, 0.0, 1.0)
				var lie := lerpf(floor_y0, floor_y1, u) + 6.0 * sin(i * 0.31)
				c.y = lerpf(c.y, lie, k2 * k2 * (1.0 - smoothstep(0.86, 1.0, u)))
			c = c.round()
			var w := (c - last).normalized()
			var v := Vector2(-w.y, w.x)
			if i % 2 == 0:
				links.draw_line(last - w, c + w, DARK, 7.0)
				for s in [-1.0, 1.0]:
					links.draw_line(last + v * 2.0 * s, c + v * 2.0 * s, IRON[1] if v.y * s > 0.0 else IRON[2], 1.0)
			else:
				links.draw_line(last - w, c + w, DARK, 5.0)
				links.draw_line(last, c, IRON[1], 2.0)
				if i % 6 == 1:
					links.draw_rect(Rect2(((c + last) * 0.5).round(), Vector2(2, 1)), IRON[3])
			last = c

	## The lock and the chain stay on his gate; he has come: his fight's own coming is not played again.
	func let_go() -> void:
		if row != null:
			row.jolt_gate(0.0)
		if not began:
			return
		m.h2.woken = true
		var F: Array = acts["turnkey_a"]["clips"]["shut"] if acts.has("turnkey_a") and lock != null else []
		if F.is_empty():
			return
		var f: Array = F[6]
		var gate_y: float = screen(Vector2(float(row.gate_x) + 1.5, float(row.gate_wall_y) + 1.0)).y
		var img: Image = _tex("turnkey_a", int(f[0])).get_image()
		if img.is_compressed():
			img.decompress()
		var s := Sprite2D.new()
		s.texture = ImageTexture.create_from_image(img.get_region(Rect2i(f[1], f[2], f[3], f[4])))
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		var p := bar + Vector2(0, 0.9 * 27.0)
		s.position = Vector2(p.x, gate_y + 1.0)
		s.offset = Vector2(-roundf(f[5]), p.y - gate_y - 1.0 - roundf(f[6]))
		look.stands.add_child(s)
		s.set_meta("gate", true)
		# (sprung, for when he falls: it breaks open, and drops, and then the gate goes up)
		var g: Array = acts["turnkey_a"]["clips"]["open"][6]
		var other: Image = _tex("turnkey_a", int(g[0])).get_image()
		if other.is_compressed():
			other.decompress()
		s.set_meta("open", [ImageTexture.create_from_image(other.get_region(Rect2i(g[1], g[2], g[3], g[4]))), Vector2(-roundf(g[5]), p.y - gate_y - 1.0 - roundf(g[6]))])
		row.gate["lock"] = s
