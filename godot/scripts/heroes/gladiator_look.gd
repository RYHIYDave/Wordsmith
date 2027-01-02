## THE GLADIATOR'S STAND-IN LOOK (six_look.gd): the shield that flies and leaps; the crest up whose hairs a thin cyan fire runs as the crowd warms.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (gladiator_anew-things.png): his shield in flight, twelve pictures of a turn; the tongues of flame on a plume that burns whole. What his blade and
## his shield's edge leave on the air is the sheet they really sweep (`sweep` in his bake, every 1/240 s).


var _dust: Array = []


## THE SHEET HIS BLADE AND HIS SHIELD'S EDGE TEAR (torn_sheet.gd), along the whole way of the blow, there as it lands; with the new paint (attack_kit.gd clean).
const Sheet := preload("res://scripts/torn_sheet.gd")
var _sheet
var _was := ["", -1]


func _ready() -> void:
	super()
	process_priority = 50
	_sheet = Sheet.new()
	add_child(_sheet)


func _torn() -> void:
	_sheet.begin()
	var n_: String = kit._shown[0]
	var L: Dictionary = kit.h.art.lists.get(n_, {})
	var S = L.get("sweep")
	if S is Dictionary and L["hit"] != null and kit.h.alive:
		var i: int = kit._shown[1]
		var hit := roundi(float(L["hit"]) * float(L["fps"]))
		var foot := at(kit.h.world, kit.h._lift)
		var pts: Array = S["at"][kit.h._side]
		if n_ == "tap1" and kit.arms() == "shield":
			# (a stab: the torn tongue it drives on ahead of the point)
			if i >= hit and i < hit + 3 and (_was[0] != n_ or int(_was[1]) < hit):
				var q: Array = pts[-1]
				var u := (Vector2(q[2], q[3]) - Vector2(q[0], q[1])).normalized()
				var P = kit.h.fx.kit.pile("page_own")
				P._bit("tongue", foot + Vector2(q[2], q[3]) * 2.0 - u * 26.0, u)
				P._bits[-1]["fps"] = 24.0
		else:
			_lay(L, S, i, foot)
			# (two swords: the other hand's as well)
			if L.get("sweep2") is Dictionary:
				_lay(L, L["sweep2"], i, foot)
	_was = [kit._shown[0], int(kit._shown[1])]
	_hop()
	_sheet.end()


## OVER THEIR HEADS, what his two blades leave on the air: the one hop he is on, one ribbon curved as he goes, as wide behind him as a blade is long, nothing where it began, a quarter of a second old at
## most. It ends short of him: he is what is seen. Landed, it is gone before he is off again: two hops are never one line.
const HOP_LIFE := 0.25
func _hop() -> void:
	var q: Dictionary = kit.heads
	if kit.anew():
		_streak(q)
		return
	if q.is_empty() or not q.has("b"):
		return
	var t := float(q["t"])
	var old := 0.0
	if q["st"] == "cut":
		if not q.has("came"):
			return
		old = clampf(t / 0.09, 0.0, 1.0)
		q = q["came"]
		t = float(q["dur"])
		if old >= 1.0:
			return
	var dur := float(q["dur"])
	var s1 := clampf(t / dur, 0.0, 1.0)
	var s0 := lerpf(maxf(0.0, s1 - HOP_LIFE / dur), s1, old)
	var ground: float = kit.h._lift - kit.h.fling_lift
	var tips := PackedVector2Array()
	var ages := PackedFloat32Array()
	var him: Array = kit.on_the_way(q, s1)
	var here := at(him[0], ground + float(him[1]) + 26.0)
	for i in 19:
		var u := i / 18.0
		var w: Array = kit.on_the_way(q, lerpf(s0, s1, u))
		var p := at(w[0], ground + float(w[1]) + 26.0)
		if p.distance_to(here) < 16.0:
			break
		tips.append(p)
		ages.append(clampf(0.92 - 0.88 * u + 0.4 * old, 0.0, 1.0))
	if tips.size() > 3:
		# (straight up or down it would stand on his helmet like a quill: the steeper, the narrower)
		var on := here - tips[0]
		var flat := clampf(absf(on.x) / maxf(1.0, on.length()) * 1.7 - 0.25, 0.0, 1.0)
		if flat > 0.2:
			_sheet.lay(tips, ages, (tips[0] + here) * 0.5 + Vector2(0.0, 400.0), 14.0 * flat, 20.0 * flat, "cyan", 0.0)


## ENCORE, drawn new: what a dash leaves behind it, of the same stuff as the trails painted with his blows (src/art/first/gladiator_blows.ts `torn`, its tones): white where he is, clear cyan, torn lengthwise,
## running out to a point where he came from; dot by dot on the grid of his own pictures. Once he has cut, its tail comes after him: gone in a tenth of a second.
const STREAK := "shader_type canvas_item;
render_mode unshaded;
uniform vec2 tail;
uniform vec2 head;
uniform float wide = 15.0;
uniform float gone = 0.0;
uniform float seed = 1.0;
varying vec2 at;
float hash(float a, float b) { return fract(sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = (floor(at / 2.0) + 0.5) * 2.0;
	vec2 way = head - tail;
	float len = max(1.0, length(way));
	way /= len;
	float u = 1.0 - dot(p - tail, way) / len;
	float v = dot(p - tail, vec2(-way.y, way.x)) / wide;
	float b = floor(v * 5.0 + 0.5);
	float edge = pow(clamp(1.0 - u, 0.0, 1.0), 0.75) * (1.0 - 0.35 * smoothstep(0.1, 0.0, u));
	float tear = hash(b, 11.0);
	bool on = u >= 0.0 && u <= 1.0 && abs(v) <= max(edge, 1.2 / wide * step(u, 0.96)) * (1.0 - 0.55 * gone);
	// (long tears open in it from its tail, never in the middle of it)
	if (abs(b) > 0.5 && u > 0.34 + 0.5 * tear - 0.5 * gone && hash(b, 17.0) < 0.62) { on = false; }
	float k = 0.2 + abs(v) / max(0.25, edge) * 1.45 + u * 2.0 + gone * 0.9 + (hash(b, 23.0) - 0.5) * 0.7;
	vec3 tone = k < 1.0 ? vec3(1.0) : k < 1.75 ? vec3(0.824, 1.0, 0.98) : k < 2.75 ? vec3(0.478, 0.941, 0.941) : vec3(0.165, 0.816, 0.886);
	COLOR = vec4(tone, on ? 1.0 : 0.0);
}
"
var _dash: Node2D = null
func _streak(q: Dictionary) -> void:
	if _dash == null:
		_dash = Node2D.new()
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = STREAK
		_dash.material = m
		_dash.z_index = _sheet.z_index
		add_child(_dash)
		_dash.draw.connect(func() -> void:
			if _dash.has_meta("box"):
				_dash.draw_rect(_dash.get_meta("box"), Color.WHITE))
	_dash.visible = false
	if q.is_empty() or not q.has("c"):
		return
	var t := float(q["t"])
	var met := float(q["when"]) * float(q["dur"])
	var gone := clampf((t - met - 0.02) / 0.1, 0.0, 1.0)
	if gone >= 1.0:
		return
	# (straight on along the way he came, as far as he is by now; his body ends it)
	var a: Vector2 = q["a"]
	var u: Vector2 = q["way"]
	var high: float = kit.h._lift - kit.h.fling_lift + 38.0
	var head := at(a + u * maxf(0.0, (kit.h.world - a).dot(u)), high)
	var tail := at(a, high)
	var long := tail.distance_to(head) - 16.0
	if long < 24.0:
		return
	head = tail + (head - tail).normalized() * long
	tail = tail.lerp(head, gone * gone * 0.85)
	var m: ShaderMaterial = _dash.material
	m.set_shader_parameter("tail", tail)
	m.set_shader_parameter("head", head)
	m.set_shader_parameter("gone", gone)
	m.set_shader_parameter("seed", float(int(q.get("cuts", 1)) % 7))
	_dash.set_meta("box", Rect2(tail, Vector2.ZERO).expand(head).grow(20.0))
	_dash.visible = true
	_dash.queue_redraw()


## The blow on a shoulder: a short burst out of where each blade goes in.
var _stabs: Array = []
var _left := -1
func _stab(c: CanvasItem) -> void:
	var q: Dictionary = kit.heads
	if q.is_empty():
		_left = -1
	elif q["st"] == "cut" and str(kit._shown[0]) == "over_cut" and _left != int(q["left"]):
		_left = int(q["left"])
		for which in ["tip", "tip2"]:
			var p: Vector2 = kit.h.art.tip("over_cut", kit.h._side, kit._shown[1], which)
			if p != Vector2.INF:
				_stabs.append({"p": at(kit.h.world, kit.h._lift) + p * 2.0, "t": 0.0, "n": _left})
	for x in _stabs:
		x["t"] = float(x["t"]) + get_process_delta_time()
		var k: float = float(x["t"]) / 0.12
		for i in 6:
			var u := Vector2.from_angle(-PI * 0.5 + (i - 2.5) * 0.62 + 0.25 * sin(i * 5.0 + int(x["n"])))
			var from: Vector2 = x["p"] + u * (2.0 + 13.0 * k)
			var long := 15.0 * (1.0 - k) * (0.55 + 0.45 * absf(sin(i * 2.9 + int(x["n"]))))
			var w := u.orthogonal() * 2.1 * (1.0 - k)
			if long > 1.0:
				c.draw_primitive(PackedVector2Array([from - w, from + w, from + u * long]), PackedColorArray([CYAN[0], CYAN[0], CYAN[1]]), PackedVector2Array())
	_stabs = _stabs.filter(func(x): return float(x["t"]) < 0.12)


func _lay(L: Dictionary, S: Dictionary, i: int, foot: Vector2) -> void:
	var pts: Array = S["at"][kit.h._side]
	var now: float = (i + 1) / float(L["fps"])
	var step_: float = S["step"]
	# (his three turns: what is behind the blade is as long as one of them, no longer)
	var life := clampf(pts.size() * step_ * 1.5, 0.2, 0.3)
	var tips := PackedVector2Array()
	var ages := PackedFloat32Array()
	for j in range(0, pts.size(), 2):
		var t0: float = float(S["from"]) + j * step_
		if t0 <= now and now - t0 < life:
			tips.append(foot + Vector2(pts[j][2], pts[j][3]) * 2.0)
			ages.append(0.12 + 0.88 * (now - t0) / life)
	if tips.size() > 2:
		var way: Array = Sheet.smooth(tips, ages)
		_sheet.lay(way[0], way[1], foot - Vector2(0.0, 30.0), 17.0, 5.0)


## THE SWORD HE THREW UP (the Finish with two): out of his left hand at picture 8, high, turning end over end, flashing, and into it again at 41 (the bake's `hold`).
const UP := [8, 41, 150.0]
func _thrown(c: CanvasItem, T: Dictionary) -> void:
	if str(kit._shown[0]) != "hold" or not T.has("thrown") or not kit.h.alive:
		return
	var i: int = kit._shown[1]
	if i <= UP[0] or i >= UP[1]:
		return
	var a: Vector2 = kit.h.art.tip("hold", kit.h._side, UP[0], "tip2")
	var b: Vector2 = kit.h.art.tip("hold", kit.h._side, UP[1], "tip2")
	var u := (i - UP[0]) / float(UP[1] - UP[0])
	var o := at(kit.h.world, kit.h._lift) + a.lerp(b, u) * 2.0 - Vector2(0.0, float(UP[2]) * 4.0 * u * (1.0 - u))
	var n := int(i * 0.8) % 12
	# (nothing but the sword, seen whole, and behind its point the thin arc it draws)
	var far := 17.0 * float(kit.h.art.last_scale)
	var was := PackedVector2Array()
	for q in 13:
		var j := maxf(float(UP[0]), i - 3.4 * (1.0 - q / 12.0))
		var v := (j - UP[0]) / float(UP[1] - UP[0])
		var turn := -TAU / 12.0 * (j * 0.8 - (i * 0.8 - int(i * 0.8)))
		was.append(at(kit.h.world, kit.h._lift) + a.lerp(b, v) * 2.0 - Vector2(0.0, float(UP[2]) * 4.0 * v * (1.0 - v)) + Vector2.from_angle(turn) * far)
	for q in range(1, was.size()):
		var on := was[q] - was[q - 1]
		if on.length() < 0.5:
			continue
		var side := on.normalized().orthogonal()
		var w0 := 1.7 * (q - 1) / 12.0
		var w1 := 1.7 * q / 12.0
		c.draw_primitive(PackedVector2Array([was[q - 1] - side * w0, was[q] - side * w1, was[q] + side * w1]), PackedColorArray([CYAN[2], CYAN[1], CYAN[1]]), PackedVector2Array())
		c.draw_primitive(PackedVector2Array([was[q - 1] - side * w0, was[q] + side * w1, was[q - 1] + side * w0]), PackedColorArray([CYAN[2], CYAN[1], CYAN[2]]), PackedVector2Array())
	# (as large and as fine as the one still in his hand: a dot of his figure is a dot of it)
	thing(c, T["thrown"]["at"][n], o, T["thrown"]["middle"], Color.WHITE, kit.h.art.last_scale)


func _process(dt: float) -> void:
	super(dt)
	for q in _dust:
		q["t"] = float(q["t"]) + dt
	_dust = _dust.filter(func(q): return float(q["t"]) < 0.45)


## The floor cracked in rays out from where he struck, and slabs of it thrown up: torn pieces, each its own.
func floor_things() -> void:
	for q in _dust:
		var u: float = float(q["t"]) / 0.45
		var many := 9 + int(6.0 * float(q["k"]))
		for i in many:
			var a := i * 2.39996 + float(q["r"]) * 3.0
			var far: float = float(q["r"]) * (0.45 + 0.55 * fposmod(i * 0.618, 1.0))
			var d := Vector2.from_angle(a)
			var from := at((q["at"] as Vector2) + d * 0.35)
			var to := at((q["at"] as Vector2) + d * far * minf(1.0, u * 4.0))
			var side := (to - from).normalized().orthogonal() * (4.0 + 3.0 * fposmod(i * 0.37, 1.0)) * (1.0 - u)
			if from.distance_to(to) > 6.0:
				draw_colored_polygon(PackedVector2Array([from + side, to, from - side]), Color(0.07, 0.05, 0.12, 0.85 * (1.0 - u * u)))
			var s_ := 5.0 + 5.0 * fposmod(i * 0.77, 1.0)
			piece(self, to - Vector2(0, sin(minf(1.0, u * 1.6) * PI) * (22.0 + 26.0 * fposmod(i * 0.51, 1.0))), [[-s_, 1], [-s_ * 0.3, -s_ * 0.8], [s_, -2], [s_ * 0.4, s_ * 0.6]], [Color("#c8bca4"), Color("#8e8274"), Color("#544a54")][i % 3], u * 4.0 + i)


func mine() -> bool:
	return kit.own() and kit.h.art.more.has("things")


func _sweep(c: CanvasItem) -> void:
	var L: Dictionary = kit.h.art.lists.get(kit._shown[0], {})
	var S = L.get("sweep")
	if not S is Dictionary or L["hit"] == null:
		return
	var now: float = (int(kit._shown[1]) + 1) / float(L["fps"])
	var pts: Array = S["at"][kit.h._side]
	var foot := at(kit.h.world, kit.h._lift)
	var last_ := mini(pts.size() - 1, int((now - float(S["from"])) / float(S["step"])))
	var first := maxi(1, last_ - 26)
	for i in range(first, last_ + 1):
		var p: Array = pts[i - 1]
		var q: Array = pts[i]
		var al := pow((i - first + 1) / 27.0, 1.4)
		if now - float(S["from"]) - pts.size() * float(S["step"]) > 0.0:
			al *= clampf(1.0 - (now - float(S["from"]) - pts.size() * float(S["step"])) / 0.1, 0.0, 1.0)
		var a1 := foot + Vector2(p[2], p[3]) * 2.0
		var a2 := foot + Vector2(q[2], q[3]) * 2.0
		var b1 := foot + Vector2(p[0], p[1]).lerp(Vector2(p[2], p[3]), 0.35) * 2.0
		var b2 := foot + Vector2(q[0], q[1]).lerp(Vector2(q[2], q[3]), 0.35) * 2.0
		if a1.distance_to(a2) < 1.0:
			continue
		c.draw_primitive(PackedVector2Array([a1, a2, b1]), PackedColorArray([Color(CYAN[0], al), Color(CYAN[0], al), Color(CYAN[2], al * 0.3)]), PackedVector2Array())
		c.draw_primitive(PackedVector2Array([a2, b2, b1]), PackedColorArray([Color(CYAN[1], al), Color(CYAN[2], al * 0.3), Color(CYAN[2], al * 0.3)]), PackedVector2Array())


func told(e: Dictionary, fx) -> void:
	if mine():
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		match str(e["t"]):
			"glStylish", "glFull", "glCaught", "glHome":
				fx.spray(p.x, p.y, 5, cols(), 1.6, 70.0, 40.0)
			"glFinish":
				# (the ground gives under his heel, and the dust of it goes up under them: no hoop)
				_dust.append({"at": p, "r": float(e["r"]), "t": 0.0, "k": float(e["k"])})
				# (the attack kit's: slabs of the floor flung up over the heads of the crowd)
				if fx.Kit.ON:
					fx.kit.pile("stone").slabs(p, 6 + int(8.0 * float(e["k"])), Vector2.ZERO, 200.0 + 90.0 * float(e["k"]), 10.0)
				fx.spray(p.x, p.y, 10 + int(12.0 * float(e["k"])), PackedColorArray([Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]), 3.2, 90.0, 4.0)
			"glTurn":
				# (what his heel tears off the floor, low, all round)
				fx.spray(p.x, p.y, 6 + int(5.0 * float(e["k"])), PackedColorArray([Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]), 3.4, 26.0, 3.0)
			"glClang":
				fx.spray(p.x, p.y, 6, cols(), 2.2, 40.0, 16.0 + float(e.get("z", 0.0)) * 0.6)
		return
	match str(e["t"]):
		"glStylish":
			fx.spray(e["x"], e["y"], 5, cols(), 1.6, 70.0, 40.0)
		"glFull", "glSalute", "glCaught":
			fx.ring(e["x"], e["y"], 0.9, 0.3, cols(), false)
		"glFinish":
			burst(fx, e, 18)
			fx.ring(e["x"], e["y"], float(e["r"]) * 0.6, 0.25, cols(), false, {"delay": 0.06})
		"glClang":
			fx.spray(e["x"], e["y"], 6, cols(), 2.2, 40.0, 16.0)


## THE FINISH SEEN OVER A CROWD: the crowd's cyan light shoots up through the cracks, each shaft to a point, gone in a quarter of a second.
func _shafts(c: CanvasItem) -> void:
	for q in _dust:
		var u: float = float(q["t"]) / 0.26
		if u >= 1.0:
			continue
		var many := 6 + int(6.0 * float(q["k"]))
		for i in many:
			var a := i * 2.39996 + float(q["r"]) * 3.0
			var foot := at((q["at"] as Vector2) + Vector2.from_angle(a) * float(q["r"]) * (0.3 + 0.6 * fposmod(i * 0.618, 1.0)))
			var tall := (45.0 + 85.0 * fposmod(i * 0.37, 1.0)) * (0.6 + 0.6 * float(q["k"])) * sin(minf(1.0, u * 1.6 + 0.2) * PI * 0.62)
			var lean := (foot.x - at(q["at"]).x) * 0.22
			for step in 2:
				var w := (9.0 - 5.0 * step) * (1.0 - u)
				if w > 0.6:
					c.draw_colored_polygon(PackedVector2Array([foot + Vector2(-w, 0), foot + Vector2(lean, -tall * (1.0 - 0.2 * step)), foot + Vector2(w, 0), foot + Vector2(0, w * 0.6)]), CYAN[1 - step] if step == 1 else Color(CYAN[1], 0.8))


## THE SHIELD'S OWN WAKE, as his page shows it: torn cyan light along the way it came, and a burst of it where it turns off somebody. [{q: the shield, pts, u}], [{p, u, t}]
var _ways: Array = []
var _turns: Array = []


func _wakes(c: CanvasItem) -> void:
	var dt := get_process_delta_time()
	# (the shield in flight)
	var goes: Array = kit.discs.map(func(q): return [q, at(Vector2(q["x"], q["y"]), 34.0)])
	for g in goes:
		var q: Dictionary = g[0]
		var o: Vector2 = g[1]
		var w = null
		for x in _ways:
			if is_same(x["q"], q):
				w = x
		if w == null:
			w = {"q": q, "pts": PackedVector2Array(), "u": Vector2.ZERO}
			_ways.append(w)
		var pts: PackedVector2Array = w["pts"]
		if pts.is_empty() or pts[-1].distance_to(o) > 2.0:
			if not pts.is_empty():
				var u := (o - pts[-1]).normalized()
				if w["u"] != Vector2.ZERO and u.dot(w["u"]) < 0.8 and _turns.size() < 8:
					_turns.append({"p": pts[-1], "u": w["u"], "t": 0.0})
				w["u"] = u
			pts.append(o)
			while pts.size() > 9:
				pts.remove_at(0)
			w["pts"] = pts
	_ways = _ways.filter(func(x): return goes.any(func(g): return is_same(g[0], x["q"])))
	for w in _ways:
		var pts: PackedVector2Array = w["pts"]
		for lay in 3:
			for i in range(1, pts.size()):
				# (torn: streaks side by side, each its own length, narrowing to its tail)
				for s in 3:
					var from := (i * 7 + s * 5 + lay * 3) % 4
					if i < 2 + lay + from / 2:
						continue
					var o := (pts[i] - pts[i - 1]).orthogonal().normalized()
					var k := float(i) / pts.size()
					var side := (s - 1) * (6.5 - lay * 2.0) * k
					var wide := (3.4 - lay * 0.7) * k
					var a: Vector2 = pts[i - 1] - (pts[i] - pts[i - 1]) * 0.9 + o * side * 0.7
					var b: Vector2 = pts[i] + o * side
					if a.distance_to(b) > 1.0 and wide > 0.4:
						c.draw_primitive(PackedVector2Array([a, b + o * wide, b - o * wide]), PackedColorArray([CYAN[2 - lay], CYAN[2 - lay], CYAN[2 - lay]]), PackedVector2Array())
	for q in _turns:
		q["t"] = float(q["t"]) + dt
		var k: float = float(q["t"]) / 0.2
		for i in 9:
			var u: Vector2 = (q["u"] as Vector2).rotated((i - 4) * 0.27 + 0.1 * sin(i * 5.0))
			var a: Vector2 = q["p"] + u * (4.0 + 26.0 * k * (0.6 + 0.4 * absf(sin(i * 2.4))))
			var long := (24.0 - 18.0 * k) * (0.5 + 0.5 * absf(sin(i * 3.1)))
			var n := u.orthogonal() * (3.2 - 2.2 * k)
			c.draw_primitive(PackedVector2Array([a - n, a + n, a + u * long]), PackedColorArray([CYAN[i % 2], CYAN[i % 2], CYAN[i % 2]]), PackedVector2Array())
	_turns = _turns.filter(func(q): return float(q["t"]) < 0.2)


func air_things(c: CanvasItem) -> void:
	if mine():
		_shafts(c)
		var T: Dictionary = kit.h.art.more["things"]
		if kit.h.fx != null and kit.h.fx.kit.clean():
			_torn()
		else:
			_sweep(c)
			_sheet.begin()
			_hop()
			_sheet.end()
		_wakes(c)
		_stab(c)
		_thrown(c, T)
		for q in kit.discs:
			thing(c, T["disc"]["at"][int(_t * 30.0) % 12], at(Vector2(q["x"], q["y"]), 34.0), T["disc"]["middle"], Color.WHITE, float(T["disc"].get("big", 2.0)))
		if k >= 0.999:
			var p: Vector2 = kit.h.art.tip(kit._shown[0], kit.h._side, kit._shown[1], "crest")
			if p != Vector2.INF:
				thing(c, T["flame"]["at"][int(_t * 12.0) % 6], at(kit.h.world, kit.h._lift) + p * 2.0, T["flame"]["foot"], Color.WHITE, 1.35 * float(kit.h.art.last_scale))
		return
	for q in kit.discs:
		var o := at(Vector2(q["x"], q["y"]), 34.0)
		c.draw_set_transform(o, 0.0, Vector2(1.0, 0.45))
		c.draw_circle(Vector2.ZERO, 19.0, IRON[0])
		c.draw_circle(Vector2.ZERO, 16.0, Color("#a8383c"))
		c.draw_arc(Vector2.ZERO, 17.0, _t * 18.0, _t * 18.0 + 2.0, 12, CYAN[0], 4.0)
		c.draw_circle(Vector2.ZERO, 5.0, Color("#d8a860"))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in 9:
		var lit := (i + 1) / 9.0 <= k + 0.001
		var up := 15.0 + (6.0 * absf(sin(_t * 12.0 + i)) if k >= 1.0 else 0.0)
		piece(c, f + Vector2(-16 + i * 4, -72 - 6.0 * sin(i / 8.0 * PI)), [[-3, 0], [3, 0], [1, -up], [-2, -up * 0.8]], CYAN[1] if lit else Color("#8c2430"))
