## THE ASSASSIN DRAWN NEW (first.gd): what of his is more than pictures.
##   THROUGH THEM (his third stab, heroes/assassin.gd `_tap`; tools/first/assassin_lists.ts tap3): it strikes when, whom and as hard as it did; then he IS THROUGH: he stands beyond the one he struck, his back to him.
##     Only through somebody no broader than a man, only where he can stand and nothing is between; before a big one, a boss, a wall, or nobody, he strikes from where he stands, in the same pictures.
##   THE CUT he went through him with stands there, a hair of black and jade; a sixth of a second nobody knows it. THEN IT OPENS, and only then the struck one is flung (answers.gd).
extends "res://scripts/first/first.gd"

## (off: he strikes from where he stands: `--throughthem=0`)
static var THROUGH := true
## how broad one may be to be gone through (tiles); how far beyond him he stands; seconds till the cut opens
const BROAD := 0.62
const BEYOND := 1.0
const SHUT := 0.17
## how much of the way back his picture is yet, so many thirtieths after the blow: in the middle of them, then a last slide
const LAG := [0.52, 0.16, 0.05]

## the cuts that stand: {m, at, z, w (which of the twelve ways), t, way, open}
var cuts: Array = []
var _from := Vector2.ZERO
var _gone_t := -1.0
var _back := Vector2.ZERO
var _things := {}
var _tex: Texture2D
var _node: Node2D = null
var _slid := true
## (for the checks)
var went := 0
var stood := 0


func begun() -> void:
	var a: String = "%s/%s/%s_things" % [DIR, cls, cls]
	if Ink.words_here(a + ".json"):
		_things = JSON.parse_string(Ink.words(a + ".json"))
		_tex = File._sheet(a + ".png")


## His third has been struck, at `m` (null: nobody), the way `way`.
func through(m, way: Vector2) -> void:
	if not shows() or m == null or not is_instance_valid(m):
		return
	var was: Vector2 = h.world
	var u: Vector2 = (m.world - was).normalized() if m.world.distance_to(was) > 0.05 else way
	var spot = _beyond(m, u) if THROUGH and not m.boss and m.r <= BROAD else null
	if spot != null:
		went += 1
		u = ((spot as Vector2) - was).normalized()
		_back = Iso.to_screen(was.x, was.y) - Iso.to_screen(spot.x, spot.y)
		_gone_t = 0.0
		_from = was
		_slid = false
		h.glide_from(was, spot)
		h.world = spot
		h._turn(u)
	else:
		stood += 1
	if _things.has("through"):
		cuts.append({"m": m, "at": m.world, "z": clampf(m._head() * 0.95, 14.0, 52.0) + m._lift, "w": posmod(roundi((Iso.to_screen(u.x, u.y)).angle() / PI * 12.0), 12), "t": 0.0, "way": u})


## Where he can stand beyond `m`: straight on, else a little to one side, where it is freest; null: nowhere.
func _beyond(m, u: Vector2):
	var best = null
	var least := INF
	for a in [0.0, 0.3, -0.3, 0.65, -0.65]:
		var p: Vector2 = m.world + u.rotated(a) * (m.r + BEYOND)
		if not h._clear(p.x, p.y) or not h.monsters.sees(m.world, p):
			continue
		var v := absf(a) * 0.5
		for o in h.monsters.list:
			if is_instance_valid(o) and o != m and not o.dead:
				v += clampf(0.9 - o.world.distance_to(p) + o.r, 0.0, 1.0)
		if v < least:
			least = v
			best = p
	return best


## (his picture is not there at once: a picture in the middle of them, one sliding, then he stands)
func _lag() -> Vector2:
	if _gone_t < 0.0:
		return Vector2.ZERO
	var i := int(_gone_t * 30.0 + 0.01)
	return _back * float(LAG[i]) if i < LAG.size() else Vector2.ZERO


func pic(a, side: int, list: int, i: int) -> Dictionary:
	var g := super(a, side, list, i)
	var by := _lag()
	if by != Vector2.ZERO and not g.is_empty():
		g = g.duplicate()
		g["offset"] = (g["offset"] as Vector2) + by.round()
	return g


func shades() -> Array:
	var out := super()
	if _gone_t >= 0.0 and int(_gone_t * 30.0 + 0.01) < LAG.size():
		var by: Vector2 = (_from - h.world) * float(LAG[int(_gone_t * 30.0 + 0.01)])
		for q in out:
			q[0] = (q[0] as Vector2) + by
	return out


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	if _gone_t >= 0.0:
		_gone_t += dt
		if not _slid and _gone_t > 0.05:
			# (what he comes to a stand on: his heel and the point he lets down draw two pale lines behind him)
			_slid = true
			var u: Vector2 = (h.world - _from).normalized()
			var a = Answers.of(h)
			if a != null:
				a.floor_cut(h.world - u * 0.95 + u.orthogonal() * 0.12, h.world + u * 0.1 + u.orthogonal() * 0.12, 0.7)
		if _gone_t > 0.5:
			_gone_t = -1.0
	for q in cuts:
		q["t"] = float(q["t"]) + dt
	cuts = cuts.filter(func(q): return float(q["t"]) < SHUT + 6.0 / 30.0)
	if not cuts.is_empty() and (_node == null or not is_instance_valid(_node) or _node.get_parent() != h.fx) and h.fx != null:
		_node = Node2D.new()
		_node.name = "AssassinCuts"
		_node.z_index = 42
		_node.draw.connect(_draw_cuts)
		h.fx.add_child(_node)
	if _node != null and is_instance_valid(_node):
		_node.queue_redraw()


func _draw_cuts() -> void:
	var shut: int = int(_things["shut"])
	for q in cuts:
		var t: float = q["t"]
		var m = q["m"]
		if is_instance_valid(m) and not m.dead:
			q["at"] = m.world
		var i: int = mini(shut - 1, int(t * 30.0 + 0.01)) if t < SHUT else shut + int((t - SHUT) * 30.0 + 0.01)
		var F: Array = _things["through"][int(q["w"])]
		if i >= F.size() or float(F[i][2]) <= 0.0:
			continue
		var f: Array = F[i]
		var at: Vector2 = q["at"]
		var o: Vector2 = Iso.to_screen(at.x, at.y) - Vector2(0.0, float(q["z"]) + (h.map.lift_at(at.x, at.y) if h.map != null and not h.map.height.is_empty() else 0.0))
		_node.draw_texture_rect_region(_tex, Rect2((o - Vector2(f[4], f[5])).round(), Vector2(f[2], f[3])), Rect2(f[0], f[1], f[2], f[3]))


func gone() -> void:
	super()
	if _node != null and is_instance_valid(_node):
		_node.queue_free()
	cuts.clear()
