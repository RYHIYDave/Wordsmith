## HIS ENTRANCE ON HIS SHORE (ship_shore.gd, off), for boss_cine.gd, in place of boss_cines/chained.gd whose clock, camera and pictures of him it is: HE HANGS BY HIS WRISTS BETWEEN TWO MASTS,
## UNDER HALF A HULL that lies keel up over his back, on the sand between his ring and the sea; from the great anchor his chain runs to him over the sand. The hero comes in; his head comes up;
## he hauls; the masts bend over him and crack; they go, whip back and come down behind him; the hull is lifted off its sand, breaks along its keel and falls open to both sides. He throws up his
## fists. "FREE...", and the great chain comes tight at his neck: the anchor stirs, and holds. What the pieces are: src/art/shore_entrance.ts. They stay where they fell, outside his ring.
extends RefCounted

const Base := preload("res://scripts/boss_cines/chained.gd")
const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Times := preload("res://scripts/chained_entrance_times.gd")
const Collar := preload("res://scripts/shore/shore_collar_marks.gd")
const Anew := preload("res://scripts/chained_anew.gd")
const Shore := preload("res://scripts/shore/ship_shore.gd")
## (where he hangs, and where the hero stands as it begins)
const HANGS := Vector2(33.8, 42.4)
const HERO := Vector2(45.6, 37.2)

static var ENTRANCE: Dictionary = _mine()


static func _mine() -> Dictionary:
	var e: Dictionary = Base.ENTRANCE.duplicate(true)
	e["toward"] = 1.16
	# (first a look back at the chain that has just come tight across the way in, then over to him, who is still at his work)
	e["cam"] = "eye"
	e["wait"]["min_lead"] = 1.7
	var out: Array = []
	for b in e["beats"]:
		# (what was stone is timber, and falls on wet sand)
		if b.get("name", "") in ["ledge_crumble", "slam", "explode"] or b.get("fn", "") in ["floor_dust", "shed"] or (b["do"] == "sound" and b.get("name", "") == "f3_chains" and float(b["t"]) > Base.T_SETTLE):
			continue
		out.append(b)
	out.append_array([
		{"t": Base.GO, "do": "sound", "name": "moor_masts_break", "db": 0.0},
		{"t": Base.GO, "do": "own", "fn": "goes"},
		{"t": Base.CRASH, "do": "sound", "name": "moor_masts_land", "db": 0.0},
		{"t": Base.CRASH, "do": "own", "fn": "lands"},
		# (the word is hardly said: he is not)
		{"t": Base.T_SETTLE + 0.02, "do": "own", "fn": "holds"},
	])
	out.sort_custom(func(a, b): return float(a["t"]) < float(b["t"]))
	e["beats"] = out
	return e


## (the gate of the whole way, src/art/shore_rooms.ts POSTS; its middle)
const GATE := Vector2(52.7, 34.6)
const BACK := 0.95
const OVER := 0.4
static func eye(c, _V: Vector2) -> Dictionary:
	if Shore.files() != "mooring" or not is_instance_valid(c.m) or not is_instance_valid(c.hero):
		return {}
	if not c.has_meta("eye_from"):
		c.set_meta("eye_from", c.t)
	var u: float = c.t - float(c.get_meta("eye_from"))
	if u >= BACK + OVER:
		return {}
	var gate: Vector2 = c.hero.position.lerp(Iso.to_screen(GATE.x, GATE.y), 0.72) + Vector2(0, -20)
	var him: Vector2 = c.hero.position.lerp(c._drawn_at() + Vector2(0, -float(c.spec["up"])), float(c.spec["toward"]))
	var k := smoothstep(0.0, 1.0, clampf((u - BACK) / OVER, 0.0, 1.0))
	return {"at": gate.lerp(him, k), "zoom": lerpf(1.35, float(c.spec["zoom"]), k)}


static func his_way(c, b) -> void:
	Base.his_way(c, b)


static func his_line(c, b) -> void:
	Base.his_line(c, b)


static func strain(c, b) -> void:
	Base.strain(c, b)
	c.m.mgr.sfx.play("moor_masts_bend", 0.0)


static func stride(c, b) -> void:
	Base.stride(c, b)
	var fx = _fx(c.m)
	if fx != null:
		fx.early = true


static func his_own(c, b) -> void:
	Base.his_own(c, b)


static func _fx(m):
	return m.h2.fx if m.h2 != null and "fx" in m.h2 and is_instance_valid(m.h2.fx) else null


## The masts go and the hull breaks: long pieces of both, thrown up behind him.
static func goes(c, _b) -> void:
	var p = c.m.get_meta("pillars") if c.m.has_meta("pillars") else null
	if p != null:
		p.splinters(30, 1.0)


static func lands(c, _b) -> void:
	var p = c.m.get_meta("pillars") if c.m.has_meta("pillars") else null
	if p != null:
		p.splinters(16, 0.55)
		p.thrown(26)


## The great chain, all of it out: it comes tight at his neck, the anchor stirs in its sand, and holds.
static func holds(c, _b) -> void:
	var fx = _fx(c.m)
	if fx != null:
		fx._jerk = fx._t
	c.m.mgr.sfx.play("moor_chain_taut", 0.0)
	c.hero.kick(3.0)


static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.main == null or m.has_meta("pillars") or not Shore.on() or not (m.mgr.main.prison_anew is Shore):
		return {}
	if not hang_up(m):
		return {}
	return {"at": HANGS, "face": Vector2(1, 0), "view": "front", "hero": HERO}


static func hang_up(m) -> bool:
	var place = m.mgr.main.prison_anew
	var name := Anew.ENTRANCE_FIGHT + "_shore"
	var two: Array = place.scene_things()
	if two.is_empty() or m.mgr.perils == null or m.mgr.perils.stands == null or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [Base.DIR, name]):
		return false
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [Base.DIR, name]))
	var p := Wreck.new()
	p.m = m
	p.place = place
	p.head = two[0]
	p.tex = two[1]
	p.art = BakedFigure.new(Base.DIR, name, data["info"])
	p.own_art = m.art
	p.shift = Vector2(data["shift"]["fwd"], data["shift"]["left"])
	m.art = p.art
	m.set_meta("pillars", p)
	m.mgr.add_child(p)
	return true


## THE MASTS AND THE HULL, each a picture among the figures at its own foot, played by his scene's own clock; their shades and what the wet sand shows of them; and his great chain, that lies
## from the anchor to him till he is out of it. At the end what is left stays, as three pictures, and all the rest is let go of.
class Wreck extends Node:
	var m
	var place
	var head: Dictionary
	var tex: Texture2D
	var art
	var own_art
	var shift: Vector2
	var done := false
	var spr := {}
	var links: Array = []
	var last := {}

	func at_of(k: String) -> Vector2:
		return HANGS if k == "hull" else HANGS + Vector2(float(head["at"]["L" if k == "mastL" else "R"][0]), float(head["at"]["L" if k == "mastL" else "R"][1]))

	## (deeper: the hull behind his masts, both behind him)
	func _show(k: String, i: int) -> void:
		var q: Array = head["pics"][int(head["films"][k][0]) + i]
		var at := at_of(k)
		var foot := Iso.to_screen(at.x, at.y).round()
		if not spr.has(k):
			var three: Array = []
			for w in 3:
				var s := Sprite2D.new()
				s.centered = false
				s.region_enabled = true
				if w == 0:
					m.mgr.perils.stands.add_child(s)
					s.material = place.things_mat()
				else:
					place._cast.add_child(s)
					s.material = place.scene_cast(w == 2)
					s.self_modulate = Color(0.5, 1, 1)
					s.transform = place._laid(foot, w == 2, at)
				three.append(s)
			spr[k] = three
		last[k] = i
		for w in 3:
			var s: Sprite2D = spr[k][w]
			s.texture = tex
			s.region_rect = Rect2(q[0], q[1], q[2], q[3])
			if w == 0:
				var y := foot.y - (52.0 if k == "hull" else 6.0)
				s.position = Vector2(foot.x, y)
				s.offset = Vector2(float(q[4]), float(q[5]) + foot.y - y)
			else:
				s.offset = Vector2(float(q[4]), float(q[5]))

	func _process(_dt: float) -> void:
		if not is_instance_valid(m):
			queue_free()
			return
		var c = m.cine
		if not done and (c == null or m.dead):
			# (cut short)
			give_back()
		var t := 0.0
		if done:
			t = 99.0
		elif str(m._list) == "scene":
			t = float(m._anim_t)
		elif str(m._list) in ["rise", "settle"]:
			t = float(c.t)
		if not done and own_art != null and own_art.near and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 26.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
		var H: Dictionary = head["hauls"]
		var G: Dictionary = head["goes"]
		var i := 0
		if t >= float(G["from"]):
			i = int(H["n"]) + mini(int((t - float(G["from"])) * float(G["fps"])), int(G["n"]) - 1)
		elif t >= float(H["from"]):
			i = mini(int((t - float(H["from"])) * float(H["fps"])), int(H["n"]) - 1)
		for k in ["hull", "mastL", "mastR"]:
			_show(k, i)
		_lies(t)
		if done:
			_keep()
			set_process(false)

	## His collar's ring, the top of his left shoulder and outside his left hip in the picture he is in now: [where on the floor, picture pixels up] each.
	func _on_him() -> Array:
		var l: String = m._list if Collar.AT.has(m._list) else "scene"
		var q: Array = Collar.AT[l]["at"]
		var n := q.size() / 9
		var i := floori(m._anim_t * float(Collar.AT[l]["fps"]) + 1e-3)
		i = (posmod(i, n) if l == "idle" else clampi(i, 0, n - 1)) * 9
		var out: Array = []
		for k in 3:
			out.append([m.world + Vector2(float(q[i + k * 3]), -float(q[i + k * 3 + 1])), float(q[i + k * 3 + 2]) * 2.0])
		return out

	## His great chain as it lies: from the ring at the anchor's head down its shank and over the sand in two slack bends, to him under the hull.
	func _lies(t: float) -> void:
		var fx = m.h2.fx if m.h2 != null and is_instance_valid(m.h2.fx) else null
		if fx == null or fx.early or done or t > Times.STRODE:
			return
		var ring: Vector3 = fx._ring if fx._ring != Vector3.ZERO else fx._ring_of(0, 0)
		var post: Vector2 = m.h2.post
		var from := Vector2(ring.x, ring.y)
		var pts: Array = [[from, ring.z], [from + Vector2(0.05, 0.35), ring.z * 0.45], [from + Vector2(0.1, 0.75), 5.0]]
		var a := from + Vector2(0.1, 0.75)
		# (to the sand beside his left hip, wherever he leans)
		var on := _on_him()
		var b: Vector2 = on[2][0] + Vector2(0.2, -0.55)
		for q in range(1, 25):
			var u := q / 24.0
			pts.append([a.lerp(b, u) + Vector2(0.35, 1.0).normalized() * (1.9 * sin(u * PI) + 0.42 * sin(u * 11.0)) * (1.0 - 0.4 * u), 5.0])
		# (up beside his hip, over his shoulder, to the ring of his collar)
		pts.append([on[2][0], on[2][1]])
		pts.append([(on[2][0] as Vector2).lerp(on[1][0], 0.6) + Vector2(0.03, -0.05), lerpf(on[2][1], on[1][1], 0.6)])
		pts.append(on[1])
		# (what is left of it, behind his neck, is hidden by the cage on his head)
		pts.append([(on[1][0] as Vector2).lerp(on[0][0], 0.28), lerpf(on[1][1], on[0][1], 0.28)])
		if post != Vector2.INF:
			fx._links("lie", pts, true, 0, 0.0)

	## Wood off them, long pieces and short, up and out behind him.
	func splinters(n: int, hard: float) -> void:
		var fx = m.h2.fx if m.h2 != null and is_instance_valid(m.h2.fx) else null
		if fx == null:
			return
		for i in n:
			var r: float = fx.CoFx._hash(i, 31)
			var a: float = PI + (r - 0.5) * 3.6
			var at := HANGS + Vector2(-1.2 - 1.2 * fx.CoFx._hash(i, 32), (fx.CoFx._hash(i, 33) - 0.5) * 2.6)
			fx._bits.append({"at": at, "v": Vector2.from_angle(a) * (1.0 + 4.2 * fx.CoFx._hash(i, 34)) * hard, "z": (40.0 + 90.0 * fx.CoFx._hash(i, 35)) * hard, "u": (110.0 + 170.0 * fx.CoFx._hash(i, 36)) * hard, "k": i, "w": [0, 1, 2, 0, 3, 1, 2, 3][i % 8], "t": 0.0})

	## Wet sand, where they come down.
	func thrown(n: int) -> void:
		var fx = m.h2.fx if m.h2 != null and is_instance_valid(m.h2.fx) else null
		if fx == null:
			return
		for i in n:
			var k := at_of("mastL" if i % 2 else "mastR")
			var w := Vector2(-0.62, -0.78) if i % 2 else Vector2(-0.7, 0.71)
			var a: float = fx.CoFx._hash(i, 41) * TAU
			fx._bits.append({"at": k + w * (1.0 + 4.6 * fx.CoFx._hash(i, 42)), "v": Vector2.from_angle(a) * (0.7 + 1.9 * fx.CoFx._hash(i, 43)), "z": 4.0, "u": 100.0 + 150.0 * fx.CoFx._hash(i, 44), "k": i, "t": 0.0})

	func give_back() -> void:
		if done:
			return
		done = true
		var fx = m.h2.fx if is_instance_valid(m) and m.h2 != null and is_instance_valid(m.h2.fx) else null
		if fx != null:
			fx.early = false
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	## (what is left, each as a picture of its own size, and the great sheet let go of)
	func _keep() -> void:
		var from := tex.get_image()
		for k in spr:
			var q: Array = head["pics"][int(head["films"][k][0]) + int(last[k])]
			var one := ImageTexture.create_from_image(from.get_region(Rect2i(q[0], q[1], q[2], q[3])))
			for s in spr[k]:
				s.region_enabled = false
				s.texture = one
		tex = null
		place.scene_done()
		if is_instance_valid(m):
			m.remove_meta("pillars")

	func _exit_tree() -> void:
		for k in spr:
			for s in spr[k]:
				if is_instance_valid(s):
					s.queue_free()
