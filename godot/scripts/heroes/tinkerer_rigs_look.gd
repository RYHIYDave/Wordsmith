## HOW THE TINKERER'S NEW TALENTS LOOK (their rules: tinkerer_rigs.gd; tinkerer_look.gd draws a turret and asks here where its foot is and
## what else belongs to it). All of it in code over what is drawn already: no picture of its own.
##   a totem: each turret's works on an iron post out of the one below, each turned its own way; it sways as it fires, most at its top;
##   on the march: its body bobbing on three jointed legs that trot; on the Golem: astride his shoulder; Flames: tongues of the game's own
##   fire (fx_class_melds.gd _flame), her cyan, torn off at their ends; Crossfire: a thin line from each turret to the one they share.
extends RefCounted

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const Rigs := preload("res://scripts/heroes/tinkerer_rigs.gd")
const Iso := preload("res://scripts/iso.gd")

## A storey of a totem (a turret's own picture pixels, before SEEN), and the foot of the first bolted on over the floor.
const STOREY := 20.0
const FIRST := 18.0
## Her cyan, the brightest first; her irons.
const CY := [Color("#ffffff"), Color("#d8fffc"), Color("#7af4ff"), Color("#22d0e0"), Color("#0c6a80")]
const INK := Color("#0a0a24")
static var IRON := [Color("#a59ce6"), Color("#6a60b4"), Color("#3a3478")]
static var BRASS := [Color("#fbe48a"), Color("#d2a644"), Color("#6a4a18")]
## (each side of the Golem's: his two shoulders over his foot, his picture's own pixels)
const SHOULDERS := {
	"front": [Vector2(-15, -47), Vector2(17, -58)], "toward": [Vector2(-21, -56), Vector2(20, -51)],
	"frontL": [Vector2(-15, -62), Vector2(9, -44)], "sideL": [Vector2(-10, -60), Vector2(10, -47)],
	"backL": [Vector2(-21, -52), Vector2(15, -58)], "away": [Vector2(-21, -60), Vector2(20, -56)],
	"back": [Vector2(-10, -58), Vector2(11, -50)], "side": [Vector2(-3, -44), Vector2(12, -60)],
}

var look
var kit:
	get:
		return look.kit


## (THE TINKERER PAINTED ANEW, tinkerer_anew.gd: posts and legs in the irons her machines are painted in; off, as they were)
static func irons() -> void:
	if preload("res://scripts/heroes/tinkerer_anew.gd").ON:
		IRON = [Color("#b8bedc"), Color("#5a5e8e"), Color("#25224e")]
		BRASS = [Color("#eec25a"), Color("#9a6426"), Color("#432234")]
	else:
		IRON = [Color("#a59ce6"), Color("#6a60b4"), Color("#3a3478")]
		BRASS = [Color("#fbe48a"), Color("#d2a644"), Color("#6a4a18")]


func _init(l) -> void:
	look = l
	irons()


func _h(a: int, b: int, c := 0) -> float:
	return look.L.hash2(a, b, c)


## Where turret `c`'s foot is drawn over its place on the floor, in screen pixels.
func off(c: Dictionary) -> Vector2:
	if look.ro != null:
		return look.ro.off(c)
	if kit == null or kit.rigs == null:
		return Vector2.ZERO
	var S: float = TK.SEEN
	# (thrown up onto it: there as it comes down)
	var come := clampf(float(c["t"]) / 0.4, 0.0, 1.0)
	var out := Vector2.ZERO
	if c.has("ride"):
		var g: Dictionary = c["ride"]
		out = (SHOULDERS[look._side8(g)][int(c["seat"])] as Vector2) * kit.golem_grow(g) + Vector2(0, 7)
		out.y -= look._drop(g) * 2.0
		if g["act"] == "jump":
			# (crouched under it, and up again)
			var f: int = look._rf(g)
			if f < int(look.RK["blast"]):
				out.y += 9.0 * sin(PI * f / float(look.RK["blast"]))
		out += shake(g)
		return out * come
	var lvl := int(c.get("lvl", 0))
	if lvl > 0:
		out.y = -(FIRST + STOREY * lvl) * S
		out.x = sway(c) * lvl
	if c.has("fell") and float(c["fell"]) < 0.34:
		var f: float = c["fell"]
		var high := float(c["fell_by"]) * STOREY * S
		if f < 0.2:
			out.y -= high * (1.0 - pow(f / 0.2, 2.0))
		else:
			# (it comes down hard, and gives)
			out.y += 4.0 * sin((f - 0.2) / 0.14 * PI)
	if c.get("march", false) or float(c.get("aside", 0.0)) > 0.0:
		out.y -= absf(sin(float(c.get("walked", 0.0)) * 4.6)) * 5.0
	return out * come


## How far a totem leans at each storey: kicked back by each shot of its heads, rocking as it trots, and a little always.
func sway(c: Dictionary) -> float:
	var s := sin(look._t * 1.7 + float(c.get("tw", 0))) * 0.7
	for q in kit.rigs.tower(c):
		var a: float = q["shot_age"]
		if a < 1.0:
			s += (-1.0 if float(q["fx"]) - float(q["fy"]) > 0.0 else 1.0) * 4.0 * exp(-a * 5.0) * cos(a * 20.0)
		if float(q["t"]) > 0.4 and float(q["t"]) < 1.2 and int(q["lvl"]) > 0:
			var b := float(q["t"]) - 0.4
			s += 4.0 * exp(-b * 5.0) * sin(b * 24.0)
	if c.get("march", false):
		s += sin(float(c.get("walked", 0.0)) * 4.6) * 5.0
	return clampf(s, -9.0, 9.0)


## The Golem shaking himself after one has blown up on him.
func shake(g: Dictionary) -> Vector2:
	var k: float = float(g.get("shake", 0.0)) / float(TK.SADDLE["shake"])
	if k <= 0.0:
		return Vector2.ZERO
	var u := 1.0 - k
	# (knocked down and to a side first, then shaking it off)
	if u < 0.3:
		return Vector2(-10.0, 5.0) * sin(u / 0.3 * PI * 0.5)
	return Vector2(-10.0 * (1.0 - (u - 0.3) / 0.7) * cos((u - 0.3) * 44.0), 5.0 * (1.0 - (u - 0.3) / 0.7))


func lean(g: Dictionary) -> float:
	var k: float = float(g.get("shake", 0.0)) / float(TK.SADDLE["shake"])
	if k <= 0.0:
		return 0.0
	var u := 1.0 - k
	return -0.16 * sin(u / 0.3 * PI * 0.5) if u < 0.3 else -0.16 * (1.0 - (u - 0.3) / 0.7) * cos((u - 0.3) * 44.0)


## Its mouth over its place on the floor, in screen pixels.
func mouth(c: Dictionary) -> Vector2:
	if look.ro != null:
		return look.ro.mouth(c)
	var up: float = look._tall_of(c)
	if not Rigs.grounded(c):
		up = 0.0
	var side := 1.0 if float(c["fx"]) - float(c["fy"]) >= 0.0 else -1.0
	var back: bool = float(c["fx"]) + float(c["fy"]) < -0.2
	# (painted anew, the flame-thrower is a machine of its own: its lip lower and further out than the mortar's mouth)
	if preload("res://scripts/heroes/tinkerer_anew.gd").ON and kit.ammo() == "flames":
		return off(c) + Vector2(side * (4.0 if back else 11.0), -((22.0 if back else 14.0) + up)) * float(TK.SEEN)
	return off(c) + Vector2(side * (3.0 if back else 9.0), -(21.0 + up)) * float(TK.SEEN)


## Turret `c`'s picture `key` on `node`, its foot at `y` (its own pixels): bolted on another, astride the Golem, or up on its legs and off.
## False: as any turret stands, tinkerer_look.gd draws it.
func draw(node: CanvasItem, c: Dictionary, key: String, y: float) -> bool:
	var S: float = TK.SEEN
	var o := off(c) / S
	var flip := float(c["fx"]) - float(c["fy"]) < 0.0
	var set_up: bool = float(c["t"]) >= float(kit._C()["set"]) and float(c["broke"]) < 0.0
	if not Rigs.grounded(c):
		c["top"] = [key, y + o.y, 0.0, flip, o.x]
		if c.has("ride") or not set_up:
			look.fpiece(node, key, roundf(o.x), roundf(y + o.y), flip)
			return true
		# (its post, out of the one under it; then its works)
		var foot := Vector2(roundf(o.x), roundf(y + o.y))
		_box(node, Rect2(foot.x - 4, foot.y - 11, 8, 9), IRON)
		_box(node, Rect2(foot.x - 8, foot.y - 4, 16, 4), BRASS)
		look._part(node, key, foot.x, foot.y, 1.0, 0.0, flip, false)
		return true
	var trots: bool = set_up and (c.get("march", false) or float(c.get("aside", 0.0)) > 0.0)
	if trots:
		var up: float = look._tall_of(c)
		c["top"] = [key, y + o.y, up, flip, o.x]
		legs(node, Vector2(0, y), Vector2(o.x, y + o.y - up - 9.0), float(c.get("walked", 0.0)) * 4.6, Vector2(c.get("mx", 1.0), c.get("my", 0.0)))
		look._part(node, key, roundf(o.x), roundf(y + o.y), 1.0, up, flip, false)
		return true
	if o != Vector2.ZERO:
		look._tall(node, c, key, y + o.y)
		return true
	return false


static func _box(n: CanvasItem, r: Rect2, C: Array) -> void:
	n.draw_rect(r.grow(1.0), INK)
	n.draw_rect(r, C[1])
	n.draw_rect(Rect2(r.position, Vector2(r.size.x * 0.35, r.size.y)), C[0])
	n.draw_rect(Rect2(r.position + Vector2(r.size.x * 0.75, 0), Vector2(r.size.x * 0.25, r.size.y)), C[2])


## Three jointed legs from the body's foot at `hip` down to the floor at `foot`, trotting: `phase` the round they are in, `way` the way it
## goes over the floor. The one farthest from the eye first.
static func legs(n: CanvasItem, foot: Vector2, hip: Vector2, phase: float, way: Vector2, big := 1.0) -> void:
	var on := Iso.to_screen(way.x, way.y)
	on = on.normalized() if on.length() > 0.01 else Vector2.RIGHT
	for k in 3:
		var x: float = [1.0, -8.0, 8.0][k]
		var ph: float = phase + [0.0, 2.1, 4.2][k]
		var a := hip + Vector2(x * 0.6, 0)
		var lift := maxf(0.0, sin(ph)) * 9.0 * big
		var b := foot + Vector2(x * 1.3, -4.0 if k == 0 else 0.0) + Vector2(on.x, on.y * 0.6) * cos(ph) * 9.0 * big - Vector2(0, lift)
		# (the knee: out, and the higher the more it lifts)
		var j := (a + b) * 0.5 + Vector2((3.0 if x >= 0.0 else -3.0) + on.x * lift * 0.5, -3.0 - lift * 0.35)
		for w in [[3, INK], [1, IRON[1] if k > 0 else IRON[2]]]:
			_line(n, a, j, w[0], w[1])
			_line(n, j, b, w[0], w[1])
		if k > 0:
			_line(n, a + Vector2(-1, 0), j + Vector2(-1, 0), 0, IRON[0])
		var f := b.round()
		n.draw_rect(Rect2(f.x - 4, f.y - 3, 8, 5), INK)
		n.draw_rect(Rect2(f.x - 3, f.y - 2, 6, 3), BRASS[1])
		n.draw_rect(Rect2(f.x - 3, f.y - 2, 3, 1), BRASS[0])
		n.draw_rect(Rect2(j.round() - Vector2(1, 1), Vector2(3, 3)), BRASS[1])


## A line on the grid, `w` dots to either side.
static func _line(n: CanvasItem, a: Vector2, b: Vector2, w: int, col: Color) -> void:
	var steps := maxi(1, ceili(a.distance_to(b) / 1.5))
	for i in steps + 1:
		var p := a.lerp(b, float(i) / steps).round()
		n.draw_rect(Rect2(p.x - (w >> 1) , p.y - (w >> 1), w + 1, w + 1), col)


# --------------------------------------------------------------------------------------------------------------- over everything

func draw_air(c: CanvasItem) -> void:
	if kit == null or kit.rigs == null:
		return
	if kit.h.has("crossfire"):
		_draw_cross(c)
	for q in kit.contraptions:
		if q.has("flame"):
			_draw_flame(c, q)


func _floor(x: float, y: float) -> Vector2:
	return Vector2(look._gx(x, y), look._gy(x, y)) * 2.0


## (Crossfire) From each turret to the one they shoot at together: a thin line of her cyan, dashes running along it, and where they meet,
## its corners closing.
func _draw_cross(c: CanvasItem) -> void:
	var seen: Array = []
	for q in kit.contraptions:
		var m = q.get("mark")
		if m == null or not is_instance_valid(m) or m.dead or seen.has(m):
			continue
		var at: Array = kit.rigs.at_it(m)
		if at.size() < 2:
			continue
		seen.append(m)
		var to := _floor(m.world.x, m.world.y) + Vector2(0, -34)
		for o in at:
			var a := _floor(o["x"], o["y"]) + mouth(o)
			var d := a.distance_to(to)
			c.draw_line(a, to, Color(CY[4], 0.55), 4.0)
			c.draw_line(a, to, Color(CY[2], 0.75), 2.0)
			var run := fmod(look._t * 260.0, 44.0)
			while run < d:
				c.draw_line(a.lerp(to, run / d), a.lerp(to, minf(1.0, (run + 14.0) / d)), CY[0], 2.0)
				run += 44.0
		var r := 15.0 + 3.0 * sin(look._t * 12.0)
		for s in [Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1)]:
			var p: Vector2 = (to + s * r).round()
			for w in [[6.0, INK], [2.0, CY[1] if at.size() >= 3 else CY[2]]]:
				c.draw_line(p, p - Vector2(s.x * 9.0, 0), w[1], w[0])
				c.draw_line(p, p - Vector2(0, s.y * 9.0), w[1], w[0])


## Noise along `x`, 0 to 1, smooth from one whole number to the next; `lane` which row of it.
func _n(x: float, lane: int) -> float:
	var i := floori(x)
	var f := x - i
	f = f * f * (3.0 - 2.0 * f)
	return lerpf(_h(i, lane, 7), _h(i + 1, lane, 7), f)


## (Flames) A turret's breath, in the game's dots: narrow and white at its mouth, wider as it goes, streaming outward, its end torn into
## tongues that curl up and go out; scraps of it flying on. Gone soon after it stops.
func _draw_flame(c: CanvasItem, q: Dictionary) -> void:
	var age: float = q["flame"]
	if age > 0.45 or float(q["broke"]) >= 0.0:
		return
	var a := _floor(q["x"], q["y"]) + mouth(q)
	var far: float = minf(float(q["flame_far"]), float(q["flame_to"]) + 0.9)
	var to := _floor(float(q["x"]) + float(q["fx"]) * far, float(q["y"]) + float(q["fy"]) * far) + Vector2(0, -16)
	var way := (to - a).normalized()
	var nrm := way.orthogonal()
	var long := a.distance_to(to)
	var id := int(q["id"]) * 31
	var t: float = look._t
	# (stopping, it leaves its mouth first)
	var gone := clampf((age - 0.34) / 0.11, 0.0, 1.0)
	var at := gone * long
	while at < long * 1.1:
		var u := at / long
		# (its middle wanders and its edges billow, the more the farther out)
		var mid := (_n(u * 3.2 - t * 5.0, id) - 0.5) * 34.0 * u
		var wl := (3.0 + 25.0 * pow(u, 0.7)) * (0.5 + 0.95 * _n(u * 6.0 - t * 8.0, id + 1))
		var wr := (3.0 + 25.0 * pow(u, 0.7)) * (0.5 + 0.95 * _n(u * 6.0 - t * 8.0, id + 2))
		for k in range(-ceili(wl / 4.0), ceili(wr / 4.0) + 1):
			var v := k * 4.0
			var clot := _n(u * 8.0 - t * 9.0 + _h(k >> 1, id, 1) * 1.5, id + 40 + (k >> 1))
			var heat := 1.1 - absf(v) / (wl if v < 0.0 else wr) * 0.6 - u * 0.5 - clot * (0.25 + 0.75 * u)
			if heat < 0.08:
				continue
			var col: Color = CY[0] if heat > 0.86 else (CY[1] if heat > 0.7 else (CY[2] if heat > 0.48 else (CY[3] if heat > 0.24 else CY[4])))
			var p := a + way * at + nrm * (v + mid) + Vector2(0, -18.0 * u * u)
			c.draw_rect(Rect2((p / 2.0).round() * 2.0 - Vector2(2, 2), Vector2(4, 6)), col)
		at += 4.0
	# (tongues licking up off it all along, each up and out again in its own time)
	for i in 9:
		var life := fmod(t * (2.6 + _h(i, id, 5)) + _h(i, id, 6), 1.0)
		var u := clampf(0.25 + 0.09 * i + 0.12 * life, 0.0, 1.05)
		if u < gone:
			continue
		var foot := a + way * long * u + nrm * ((_h(i, id + floori(t * 2.6), 8) - 0.5) * 30.0 * u + (_n(u * 3.2 - t * 5.0, id) - 0.5) * 34.0 * u) + Vector2(0, -18.0 * u * u)
		var tall := (14.0 + 26.0 * u) * sin(PI * life)
		var y := 0.0
		while y < tall:
			var e := y / tall
			var half := (4.0 + 5.0 * u) * (1.0 - e) * (0.7 + 0.6 * sin(e * 3.0))
			var p := foot + Vector2(sin(t * 12.0 + i * 2.0 - e * 4.0) * 7.0 * e, -y)
			var z := maxf(2.0, roundf(half) * 2.0)
			c.draw_rect(Rect2(((p - Vector2(half, 0)) / 2.0).round() * 2.0, Vector2(z, 4)), CY[4] if e > 0.75 else CY[3])
			if e < 0.6 and half > 3.0:
				c.draw_rect(Rect2(((p - Vector2(half * 0.5, 0)) / 2.0).round() * 2.0, Vector2(maxf(2.0, roundf(half * 0.5) * 2.0), 4)), CY[2] if e > 0.3 else CY[1])
			y += 4.0
	for i in 7:
		var f := fmod(t * 2.2 + i * 0.143 + id * 0.37, 1.0)
		var p := a + way.rotated((_h(i, id, 3) - 0.5) * 0.7) * long * (0.7 + 0.45 * f) + Vector2(0, -34.0 * f)
		var z := 6.0 if f < 0.4 else (4.0 if f < 0.75 else 2.0)
		c.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(z, z)), CY[2 if f < 0.4 else (3 if f < 0.75 else 4)])
