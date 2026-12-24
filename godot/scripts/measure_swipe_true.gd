## THE MEASURE (check_swipe_true.gd, --truth=<file of tools/swing_truth.ts>): in the running game, for every weapon, side and blow, each picture shown while the
## sheet is laid: how far its front edge lies from the blade as the painter painted it in that very picture (dots; two at most), and that it goes the blade's way.
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const Anew := preload("res://scripts/warrior_anew.gd")
const Iso := preload("res://scripts/iso.gd")
var C
var h
var truth := {}
var wrong := 0
var res := {}


func run(check) -> void:
	C = check
	h = C.h
	truth = JSON.parse_string(FileAccess.get_file_as_string(C.M._arg("truth")))
	await C._place_him(1.0)
	h.fx.holds = false
	Swipe.ON = true
	var only: String = C.M._arg("group")
	for g in (["warrior", "warrior-moves", "warrior-axe", "warrior-hammer"] if only == "" else [only]):
		Moves.ON = g == "warrior-moves"
		Anew.ON = g != "warrior"
		h.talents = []
		h.arm()
		if g in ["warrior-axe", "warrior-hammer"]:
			C.arm_him(g.trim_prefix("warrior-"))
		else:
			h._lay_arts({})
		var moves := ["cuts", "whirl", "lunge"]
		for w in 8:
			var way: Vector2 = Iso.screen_dir_to_world(C.WAYS[w].normalized()).normalized()
			for mv in moves:
				await _one(g, way, mv)
			if g == "warrior-moves":
				h.talents = ["gswhirlwind"]
				h.arm()
				await _one(g, way, "wind")
				h.talents = []
				h.arm()
	var keys := res.keys()
	keys.sort()
	for k in keys:
		var v: Dictionary = res[k]
		var ok: bool = v["edge"] <= 2.0 and v["tip"] <= 2.0 and v["against"] == 0 and v["sides"].size() == (1 if str(k).ends_with(" 41") or str(k) == "warrior 44" else 8)
		if not ok and not v.is_empty():
			wrong += 1
		print("SWIPE %s: %s: %d pictures from %d sides; its front edge at most %.2f dots beside the painted blade, its tip %.2f from the painted tip; %d ran against the blade" % ["OK" if ok else "WRONG", k, v["n"], v["sides"].size(), v["edge"], v["tip"], v["against"]])
	if res.is_empty():
		wrong += 1
	print("SWIPE measured, %d wrong, %d blows" % [wrong, res.size()])


func _one(g: String, way: Vector2, mv: String) -> void:
	C.back(way)
	await C.frames(6)
	if mv == "lunge":
		h.auto_lunge = h.world + way * 3.0
	var was := ""
	for k in {"cuts": 70, "whirl": 18 if g != "warrior-hammer" else 40, "lunge": 18 if g != "warrior-axe" else 34, "wind": 50}[mv]:
		h.auto_attack = mv == "cuts" and k < 60
		h.auto_whirl = (mv == "whirl" and k < 3) or (mv == "wind" and k < 44)
		await RenderingServer.frame_post_draw
		var sw = h.swipe
		if sw != null and not sw.edge.is_empty() and not sw._now.over:
			_hold(g, sw)
		await C.M.get_tree().process_frame
	h.auto_attack = false
	h.auto_whirl = false


## The edge drawn against the blade painted, of the picture shown.
func _hold(g: String, sw) -> void:
	var key := "%s|%d|%d|%d" % [g, sw._list, sw._now.side, sw._now.last]
	if not truth.has(key):
		return
	var e: Array = truth[key]
	var feet: Vector2 = h.position - Vector2(0.0, h._lift)
	var a := Vector2(e[0], e[1])
	var b := Vector2(e[2], e[3])
	var r: Vector2 = sw.edge[0] - feet
	var t: Vector2 = sw.edge[1] - feet
	var line := (b - a).normalized()
	var name := "%s %d" % [g, sw._list]
	var v: Dictionary = res.get(name, {"n": 0, "edge": 0.0, "tip": 0.0, "against": 0, "sides": {}})
	v["n"] += 1
	v["sides"][sw._now.side] = true
	if a.distance_to(b) > 6.0 and not sw._now.thrust:
		v["edge"] = maxf(v["edge"], maxf(absf((r - a).cross(line)), absf((t - a).cross(line))))
	# (a blade that points at the eye is painted six dots long all the same: there its tip is no measure)
	if a.distance_to(b) > 7.0 or sw._list == 45:
		v["tip"] = maxf(v["tip"], t.distance_to(b))
	# (the painted tip's own way from the picture before, against the sheet's)
	var old = truth.get("%s|%d|%d|%d" % [g, sw._list, sw._now.side, sw._now.last - 1])
	if old != null and b.distance_to(Vector2(old[2], old[3])) > 12.0:
		var s = sw._now
		var n: int = s.t.size()
		var on: Vector2 = s.t[n - 1] - s.t[maxi(0, n - 1 - s.clip.sub)]
		if on.dot(b - Vector2(old[2], old[3])) <= 0.0:
			v["against"] += 1
	res[name] = v
