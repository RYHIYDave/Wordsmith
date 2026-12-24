## THE ARMY HE SWALLOWED (floor 10, HE EATS THE FLOOR; act1/stone.gd steps it, act1/eye_feast_draw.gd's pictures): what is left of it stands in the water all
## round his stone, near and far, low fog between. It rocks where he glides past under it: so one sees where he is. When he drinks the swamp it stands there down
## to its feet. Nothing of it before the near edge, where it would hide the fight.
extends RefCounted

const Show := preload("res://scripts/act1/eye_feast_draw.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
const FenWater := preload("res://scripts/act1/fen_water.gd")
const Inside := preload("res://scripts/act1/eye_belly_draw.gd")
const Iso := preload("res://scripts/iso.gd")
## [what (src/art/eye_feast_more.ts ARMY), where: tiles of the stone]
const STANDS := [[5, -5.8, -6.2], [0, 22.4, -5.8], [7, 26.2, 1.2], [8, -10.4, -0.4], [1, -4.4, -2.4], [2, 20.6, -2.0], [6, 1.0, -9.8], [3, 15.6, -9.4], [9, 9.4, -13.4], [11, 5.2, -12.0],
	[12, 27.8, -4.8], [13, -12.4, -4.6], [0, -13.4, -10.6], [7, 12.8, -12.4], [4, -1.6, -8.6], [1, 25.8, -10.6], [10, 18.6, -7.6], [11, 23.8, 7.8], [2, -7.4, 7.4], [13, 22.6, 13.2], [10, -5.4, 12.8], [12, -11.6, 14.8], [6, 27.4, 12.0], [9, -15.4, 4.2], [5, 30.6, -12.4]]
## (the fen's water anew, fen_water.gd: four great wrecks and no more, src/art/eye_hulks.ts HULKS: [which, where, half how wide it stands in the water])
const HULKS := [[0, 19.3, -5.2, 0.0], [3, -0.6, -6.2, 17.0], [2, -4.4, 11.0, 0.0], [1, 21.0, 10.4, 0.0]]
const FOG := [[-8.0, -4.4, 300.0], [2.6, -8.4, 420.0], [14.0, -7.6, 380.0], [23.8, -2.2, 320.0], [-9.6, 5.4, 280.0], [25.6, 6.0, 300.0], [8.0, -12.0, 460.0], [-8.0, 12.6, 260.0], [25.0, 12.8, 260.0]]

static var now := {}


class Fog extends Node2D:
	var wide := 300.0
	var t := 0.0
	var s := 0.0
	func _draw() -> void:
		# (flat torn sheets of it, three deep)
		for q in 3:
			var pts := PackedVector2Array()
			var w := wide * (1.0 - 0.2 * q)
			var o := Vector2(sin(t * 0.13 + q * 2.0 + s) * 26.0 + (q - 1) * 34.0, -7.0 * q)
			for i in 40:
				var a := i / 40.0 * TAU
				var e := 0.66 + 0.24 * sin(a * 3.0 + s * 5.0 + q + t * 0.11) + 0.16 * sin(a * 7.0 - t * 0.17 + s * 3.0) + 0.1 * Show.h(i, s * 7.0 + q)
				pts.append((o + Vector2(cos(a) * w * e, sin(a) * (15.0 + 3.0 * q) * e * (1.0 if sin(a) > 0.0 else 1.5))).round())
			draw_colored_polygon(pts, Color(0.36, 0.36, 0.54, 0.13 + 0.03 * q))


static func close() -> void:
	if now.is_empty():
		return
	for n in now["all"] + now["fog"]:
		if is_instance_valid(n["n"]):
			if n["n"].has_meta("twin") and is_instance_valid(n["n"].get_meta("twin")):
				n["n"].get_meta("twin").queue_free()
			n["n"].queue_free()
	Anew.let_go(now["held"])
	now = {}


## `f` his fight, or null; `hold`: nothing of the hall is seen.
static func step(main, S: Vector2, dt: float, f) -> void:
	if main.look == null or main.look.stands == null:
		return
	if not now.is_empty() and now["stands"] != main.look.stands:
		now["all"] = []
		now["fog"] = []
		close()
	if now.is_empty():
		Show.ask()
		now = {"stands": main.look.stands, "all": [], "fog": [], "held": Anew.fetch("feast.hulk", Show.man["groups"]["hulk"]) if FenWater.ON else Anew.fetch("feast.army", Show.man["groups"]["army"]), "t": 0.0, "was": Vector2.INF, "rocks": 0.0, "dry": 0.0}
		for q in HULKS if FenWater.ON else STANDS:
			var n: Show.Pic = Show.Pic.new()
			n.material = Anew.material()
			n.set_meta("mon", true)
			now["stands"].add_child(n)
			now["all"].append({"n": n, "k": int(q[0]), "u": float(q[1]), "v": float(q[2]), "a": 0.0, "va": 0.0, "wide": float(q[3]) if q.size() > 3 else 60.0})
		for q in FOG:
			var n := Fog.new()
			n.wide = q[2]
			n.s = float(q[0]) * 0.37
			n.set_meta("mon", true)
			now["stands"].add_child(n)
			now["fog"].append({"n": n, "u": float(q[0]), "v": float(q[1])})
	now["t"] = float(now["t"]) + dt
	Anew.step({"army": now["held"]})
	var seen: bool = Inside.now.is_empty()
	var mid := Iso.to_screen(S.x, S.y) + Vector2(0, float(Show.G.get("tip", 0.0)))
	var dry: float = Show.G.get("dry", 0.0) if f != null and f.mv.get("k", "") == "drink" else 0.0
	var light: Vector2 = f.light if f != null else Vector2(8.5, -40.0)
	var fast: float = 0.0
	if now["was"] != Vector2.INF and dt > 0.0:
		fast = clampf(light.distance_to(now["was"]) / dt / 12.0, 0.0, 2.0)
	now["was"] = light
	var near := 99.0
	var P = main.prison_anew
	var stirs: Array = []
	for q in now["all"]:
		var n: Show.Pic = q["n"]
		n.visible = seen
		if not seen:
			continue
		# (it stands loose in the mud: his passing lifts it, it swings back and is long in coming to rest)
		var d := Vector2(q["u"], q["v"]).distance_to(light)
		near = minf(near, d - 4.0 * fast)
		var pull := maxf(0.0, 1.0 - d / 7.5) * fast * signf(float(q["u"]) - light.x + 0.01)
		q["va"] = float(q["va"]) + (pull * 1.5 - float(q["a"]) * 13.0 - float(q["va"]) * 1.1) * dt
		q["a"] = clampf(float(q["a"]) + float(q["va"]) * dt, -0.16, 0.16)
		var far := Vector2(float(q["u"]) - 8.5, (float(q["v"]) + 3.3) * 1.3).length()
		var bare: bool = dry * 26.0 > far
		# (where his head comes up to drink nothing is left standing)
		if not FenWater.ON and dry > 0.0 and absf(float(q["u"]) - 8.5) < 8.6 and float(q["v"]) < -5.0:
			n.visible = false
			continue
		var goes := 0.0
		if FenWater.ON and f != null and f.mv.get("k", "") == "drink" and float(f.mv["t"]) < float(FenWater.DRINK["back"]) + 1.0:
			# (they turn, drift, and go in, the nearest first, faster the nearer)
			goes = pow(clampf((float(Show.G.get("takes", 0.0)) * 1.25 - 0.05 * float(now["all"].find(q))) , 0.0, 1.0), 2.4)
			n.visible = goes < 0.985
			if not n.visible:
				if n.has_meta("twin"):
					n.get_meta("twin").visible = false
				continue
			bare = false
		var pics: Array = Show.man["groups"]["hulk" if FenWater.ON else "army"]["pics"]
		var m: Array = pics[int(q["k"]) * 2 + (1 if bare else 0)]
		var tex := Anew.sheet(now["held"], int(m[0]))
		if tex == null:
			n.visible = false
			continue
		# (never over the stone: along its end first, then in to him behind it)
		var from := Vector2(float(q["u"]), float(q["v"]))
		var by := Vector2(8.5 + (14.5 if from.x > 8.5 else -14.5), -8.5)
		var in_ := Vector2(8.5, -7.0)
		var long := from.distance_to(by)
		var way := goes * (long + by.distance_to(in_))
		var to := from.lerp(by, way / long) if way < long else by.lerp(in_, (way - long) / by.distance_to(in_))
		var at := mid + Show.uv(to.x, to.y)
		n.put([tex, m, now["held"]], at, at.y)
		n.rotation = snappedf(-goes * 1.1 * (1.0 if float(q["u"]) > 8.5 else -1.0), 0.02) if FenWater.ON else snappedf(float(q["a"]) + 0.006 * sin(float(now["t"]) * 0.9 + float(q["u"])), 0.004)
		n.modulate = Color.WHITE
		if FenWater.ON:
			n.scale = Vector2.ONE * (1.0 - 0.55 * goes)
		if FenWater.ON:
			var line := at.y - Show.SEA * Show.C30 * Show.DOT
			Show.twin(n, line, float(now["held"]["row"]), 120.0, now["t"], P.mirrors if P != null and is_instance_valid(P) else null)
			if not bare and float(q["wide"]) > 0.0:
				stirs.append(Vector4(at.x, line, float(q["wide"]), 0.25))
	if not Show.G.is_empty():
		Show.G["stands_in"] = stirs
	elif FenWater.ON:
		Show.water_told(P, stirs, mid)
	for q in now["fog"]:
		var n: Fog = q["n"]
		n.visible = seen and dry < 0.05 and not FenWater.ON
		n.t = now["t"]
		n.position = (mid + Show.uv(q["u"], q["v"], Show.SEA)).round()
		n.queue_redraw()
	# (its creaking: at most once in six seconds, as he goes by)
	now["rocks"] = float(now["rocks"]) - dt
	if f != null and f.mode == "fight" and f.mv.is_empty() and near < 3.0 and float(now["rocks"]) <= 0.0:
		now["rocks"] = 6.0
		if main.get("sfx") != null:
			load("res://scripts/act1/eye_feast_boss.gd").says(main.sfx, "eyf_timber")
