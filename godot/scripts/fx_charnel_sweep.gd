## CHARNEL IN FRONT: WIDENING SWEEP'S MARK ON HIM (Art, 1 Dec 2026; words.gd CHARNEL_SWEEP_LOOK, off: pictures first). The card
## change-ten-melds-to-his-new-descriptions; the design, docs/gameplay/ten_meld_changes.md part 7e: “Widening Sweep needs a mark of its
## stacks on him (Art).” His pick, 30 Nov 2026: “Widening Sweep”; its rule, Build's to make: “Each soul gathered gives 10% increased AOE
## for 4 seconds, up to 5 times.”
##   THE WHEEL, on the floor round his feet, outside Frenzy's ring and Might's (0.4 to 0.7 of a tile, fire's colours): five places on a
##     ring that turns slowly, one for each stack he may hold. Each stack held is a scythe blade of the friend's cyan lying on it, its
##     leading edge white and hooked, thick at the head and thin at the tail; a place not held shows only a dim notch, so the count
##     reads at a glance. Each blade is as long as its 4 s are left and shrinks as they run out, and blinks in its last moment (as
##     Might's embers and Frenzy's ring do in theirs), then crumbles to bone dust. The wheel itself is wider by a tenth for every
##     stack (1.01 tiles out with one, 1.38 with five): the mark is as wide as what it gives. At five it turns fastest and the
##     friend's light lifts off its rim.
##   A SOUL GATHERED: a cyan wisp with a bone glint streaks from the dead to him; where it lands, its blade unfurls white and the
##     wheel kicks out to its new width with a ring and chips of bone thrown out along the floor (at the fifth, heavier, and the
##     screen kicked). One gathered at five renews the oldest: its blade flashes and grows long again.
##   HIS SWING, WIDER: while he holds any, each swing (and each burst of his round a spot) shows, as the cut goes, where it would
##     have ended (a dim dotted edge) and a rim of the friend's light pushed out from there to where it now ends, motes thrown off it.
## WHAT IT READS (Build's to drive): `hero.sweep`, an Array of the seconds left of each stack he holds (at most 5; one gathered adds
## one, each runs down by itself); and, optional, a telling {"t": "sweepSoul", "x", "y"} where the soul came from, as each is gathered
## (with it the blade waits for its soul to arrive; without it, it unfurls at once). The swing's sign takes the swing's `reach` as
## told (which Build widens, as a word's size widens it) and draws the edge it would have had at reach / (1 + 0.1 x stacks).
## (A film may stand in for the rule with the hero's meta "charnel_sweep", the same Array: film_charnel_sweep.gd.)
extends RefCounted

const L := preload("res://scripts/fx_looks.gd")

## (the rule's numbers, as his pick has them: the most, how long each lasts, how much wider each makes)
const MOST := 5
const SECS := 4.0
const EACH := 0.10
## (the wheel's width with none, tiles: inside a Strike's reach, outside Might's embers and Frenzy's ring)
const R0 := 0.92
## (a stack's blade blinks in its last so many seconds)
const BLINK := 0.8
## (how long a soul takes to fly to him)
const FLY := 0.45

var fx
## The stacks as drawn: {slot (0 to 4, its place on the wheel), left (seconds), born (seconds since its blade unfurled; below 0,
## its soul still on its way), renew (seconds since it was last renewed)}.
var stacks: Array = []
## Blades crumbling, their time run out: {slot, span, r, t}.
var gone: Array = []
## Souls flying to him: {x0, y0, t, dur, bend}.
var flights: Array = []
## His swings' and bursts' signs: {x, y, a, reach, plain, t, dur, round}.
var rims: Array = []
## (the wheel's width now, eased toward its width for the stacks held; its turn; how hard it was last kicked out)
var radius := R0
var spin := 0.0
var push := 0.0
var clock := 0.0
## (cyan, the friend's: white, its light, itself, its deep; and bone)
var CY := PackedColorArray()
var BONE := PackedColorArray()


func _init() -> void:
	CY = PackedColorArray([Color("#ffffff"), Color("#b8fff8"), Color("#22d0e0"), Color("#0c6a80"), Color("#06303c")])
	BONE = PackedColorArray([Color("#f4eee0"), Color("#d8d0bc"), Color("#a89c88"), Color("#6e665a")])


func clear() -> void:
	stacks = []
	gone = []
	flights = []
	rims = []
	radius = R0
	spin = 0.0
	push = 0.0


func alive() -> bool:
	return not (stacks.is_empty() and gone.is_empty() and flights.is_empty() and rims.is_empty())


## What he holds, as the rule keeps it: the seconds left of each stack, longest first.
static func held(hero) -> Array:
	if hero == null:
		return []
	var s = hero.get("sweep")
	if s == null and hero.has_meta("charnel_sweep"):
		s = hero.get_meta("charnel_sweep")
	var out: Array = []
	if s is Array:
		for v in s:
			if float(v) > 0.0:
				out.append(float(v))
	out.sort()
	out.reverse()
	return out.slice(0, MOST)


func _width(n: int) -> float:
	return R0 * (1.0 + EACH * n)


func event(e: Dictionary) -> void:
	match str(e.get("t", "")):
		"sweepSoul":
			flights.append({"x0": float(e["x"]), "y0": float(e["y"]), "t": 0.0, "dur": FLY, "bend": L.rnd(-0.9, 0.9), "claimed": false})
		"swing":
			if int(e.get("n", 0)) == 0 and not e.get("echo", false) and not stacks.is_empty():
				var k := 1.0 + EACH * stacks.size()
				rims.append({"x": float(e["x"]), "y": float(e["y"]), "a": atan2(float(e["dy"]), float(e["dx"])), "reach": float(e["reach"]),
					"plain": float(e["reach"]) / k, "t": -0.1, "dur": 0.5, "round": false})
		"burst":
			# (his own: a monster's burst carries no words of his)
			if e.get("words") is Array and not (e["words"] as Array).is_empty() and not e.get("echo", false) and not stacks.is_empty() and float(e.get("r", 0.0)) > 0.3:
				var k := 1.0 + EACH * stacks.size()
				rims.append({"x": float(e["x"]), "y": float(e["y"]), "a": 0.0, "reach": float(e["r"]), "plain": float(e["r"]) / k,
					"t": -0.12, "dur": 0.55, "round": true})


## (a free place on the wheel: the first not held, else the first)
func _free_slot() -> int:
	var used := {}
	for s: Dictionary in stacks:
		used[int(s["slot"])] = true
	for k in MOST:
		if not used.has(k):
			return k
	return 0


## The flight not yet answered by a blade, if one is on its way: how long until it lands (else 0).
func _soul_due() -> float:
	for f: Dictionary in flights:
		if not f["claimed"]:
			f["claimed"] = true
			return maxf(0.0, float(f["dur"]) - float(f["t"]))
	return 0.0


func update(dt: float) -> void:
	clock += dt
	var hero = fx.hero()
	var want: Array = held(hero)
	var h: Vector2 = fx.hero_at()
	# (what he holds matched to the blades: one more is a soul gathered; one fewer, the oldest run out; as many but a longer time
	# than any held, the oldest renewed)
	stacks.sort_custom(func(a, b) -> bool: return float(a["left"]) > float(b["left"]))
	if want.size() > stacks.size():
		for k in want.size() - stacks.size():
			stacks.push_front({"slot": _free_slot(), "left": SECS, "born": -_soul_due(), "renew": 9.0, "told": false})
	elif want.size() < stacks.size():
		while stacks.size() > want.size():
			var s: Dictionary = stacks.pop_back()
			_crumble(s, h)
	elif not want.is_empty() and float(want[0]) > float(stacks[0]["left"]) + 0.05:
		var s: Dictionary = stacks.pop_back()
		s["renew"] = 0.0
		s["born"] = minf(float(s["born"]), -_soul_due())
		if float(s["born"]) < 0.0:
			s["told"] = false
		stacks.push_front(s)
	for k in stacks.size():
		var s: Dictionary = stacks[k]
		s["left"] = float(want[k])
		var was: float = s["born"]
		s["born"] = was + dt
		s["renew"] = float(s["renew"]) + dt
		if not s["told"] and float(s["born"]) >= 0.0:
			s["told"] = true
			_gained(s, h)
	# (the wheel eases to its width for the stacks whose blades are out, kicked a little past it on a gain)
	var out := 0
	for s: Dictionary in stacks:
		if float(s["born"]) >= 0.0:
			out += 1
	var to := _width(out)
	radius += (to - radius) * minf(1.0, dt * 14.0)
	push = maxf(0.0, push - dt * 4.0)
	spin += dt * (0.9 + 0.35 * out)
	for i in range(gone.size() - 1, -1, -1):
		gone[i]["t"] = float(gone[i]["t"]) + dt
		if float(gone[i]["t"]) >= 0.4:
			gone.remove_at(i)
	for i in range(flights.size() - 1, -1, -1):
		var f: Dictionary = flights[i]
		f["t"] = float(f["t"]) + dt
		if float(f["t"]) >= float(f["dur"]):
			flights.remove_at(i)
			fx.flash(h.x, h.y, 14.0, 0.4, 0.1, PackedColorArray([CY[0], CY[1], CY[2]]))
	for i in range(rims.size() - 1, -1, -1):
		var before: float = rims[i]["t"]
		rims[i]["t"] = before + dt
		if before < 0.0 and float(rims[i]["t"]) >= 0.0:
			_rim_motes(rims[i])
		if float(rims[i]["t"]) >= float(rims[i]["dur"]):
			rims.remove_at(i)
	# (at five: the friend's light lifting off the rim, a mote at a time)
	if out >= MOST and randf() < 16.0 * dt * fx.room():
		var a := randf() * TAU
		fx.add(h.x + cos(a) * radius, h.y + sin(a) * radius, 1.0, 0.0, 0.0, L.rnd(14, 30), L.rnd(0.35, 0.6), CY[1], 1.0, -10.0, PackedColorArray([CY[0], CY[1], CY[2], CY[3]]))


## A soul's blade unfurled: the wheel kicks out to its new width with a ring, chips of bone thrown out along the floor.
func _gained(s: Dictionary, h: Vector2) -> void:
	var n := 0
	for o: Dictionary in stacks:
		if float(o["born"]) >= 0.0:
			n += 1
	var full := n >= MOST
	push = 1.0
	var R := _width(n)
	fx.ring(h.x, h.y, R + 0.12, 0.3, PackedColorArray([CY[0], CY[1], CY[2], CY[3]]), false, {"heavy": full})
	var a0 := _slot_angle(int(s["slot"]))
	for i in (14 if full else 8):
		var a := a0 + L.rnd(-0.5, 0.5) if i % 2 == 0 else randf() * TAU
		var sp := L.rnd(1.6, 3.2)
		fx.add(h.x + cos(a) * R * 0.8, h.y + sin(a) * R * 0.8, L.rnd(1, 4), cos(a) * sp, sin(a) * sp, L.rnd(10, 40), L.rnd(0.25, 0.45), BONE[i % 3], 2.0 if i % 4 == 0 else 1.0, 160.0)
	if full:
		fx.kick(1.6)
		fx.ring(h.x, h.y, R + 0.35, 0.36, PackedColorArray([CY[0], CY[1], CY[2]]), false, {"delay": 0.06})


## A blade whose time is out: it crumbles where it lay, to bone dust falling off it.
func _crumble(s: Dictionary, h: Vector2) -> void:
	if float(s["born"]) < 0.0:
		return
	gone.append({"slot": int(s["slot"]), "span": _span(0.0, 1.0), "r": radius, "t": 0.0})
	var a0 := _slot_angle(int(s["slot"]))
	for i in 7:
		var a := a0 + L.rnd(-0.25, 0.25)
		fx.add(h.x + cos(a) * radius, h.y + sin(a) * radius, L.rnd(1, 3), cos(a) * L.rnd(0.2, 0.6), sin(a) * L.rnd(0.2, 0.6), L.rnd(8, 22), L.rnd(0.3, 0.55), BONE[1 + i % 3], 1.0, 120.0)


## (a few motes of the friend's light thrown out off a sign's rim)
func _rim_motes(r: Dictionary) -> void:
	var n := 10 if r["round"] else 6
	for i in n:
		var a: float = (randf() * TAU) if r["round"] else float(r["a"]) + L.rnd(-1.0, 1.0)
		var sp := L.rnd(1.2, 2.6)
		fx.add(float(r["x"]) + cos(a) * float(r["reach"]), float(r["y"]) + sin(a) * float(r["reach"]), 0.0 if r["round"] else 10.0, cos(a) * sp, sin(a) * sp, L.rnd(6, 20), L.rnd(0.2, 0.36), CY[1], 1.0, 60.0, PackedColorArray([CY[0], CY[1], CY[2], CY[3]]))


func _slot_angle(slot: int) -> float:
	return spin + float(slot) / MOST * TAU


## A blade's sweep round the wheel, radians: as long as the share of its 4 s left, unfurled over its first moment.
func _span(k: float, unfurl: float) -> float:
	return TAU / MOST * (0.22 + 0.62 * clampf(k, 0.0, 1.0)) * clampf(unfurl, 0.0, 1.0)


## A point on the floor round him, `r` tiles out at angle `a`, on the screen (game pixels).
func _at(cx: float, cy: float, r: float, a: float) -> Vector2:
	return Vector2(floorf(cx + (cos(a) - sin(a)) * 16.0 * r + 0.5), floorf(cy + (cos(a) + sin(a)) * 8.0 * r + 0.5))


func _px(c: CanvasItem, p: Vector2, col: Color, w := 1, hh := 1) -> void:
	c.draw_rect(Rect2(p.x * 2.0, p.y * 2.0, w * 2.0, hh * 2.0), col)


## One blade on the wheel: a scythe of the friend's light lying on the floor. Its head leads the way the wheel turns: broad, its
## edge white, its point hooked in toward him; it narrows to a tail of the deep cyan. Filled from its outer edge in, a line of the
## game's pixels for every step round it; a dark seam under its edge. `bright` 0 to 1 how white it burns (fresh or renewed).
func _blade(c: CanvasItem, cx: float, cy: float, R: float, a0: float, span: float, bright: float, al: float) -> void:
	if span <= 0.01:
		return
	var n := maxi(8, int(span * R * 70.0))
	var pts: Array = []
	for i in n + 1:
		var u := float(i) / n
		var a := a0 - span * 0.5 + span * u
		# (broadest just behind the head; the hook: its last bends in toward him and comes to a point)
		var thick := 0.05 + 0.24 * pow(u, 1.2)
		var bend := 0.0
		if u > 0.84:
			var v := (u - 0.84) / 0.16
			bend = 0.2 * v * v
			thick *= 1.0 - 0.85 * v
		pts.append([u, _at(cx, cy, R - bend, a), _at(cx, cy, R - bend - thick, a)])
	# (its shadow: the seam of deep cyan a pixel under its outer edge)
	for q in pts:
		_px(c, q[1] + Vector2(0, 1), Color(CY[4], 0.8 * al))
	# (its body: from the inner edge out, the deep cyan, the cyan, its light)
	for q in pts:
		var u: float = q[0]
		if u < 0.12 and int(u * 100.0) % 2 == 1:
			continue
		var o: Vector2 = q[1]
		var inn: Vector2 = q[2]
		var body: Color = CY[1] if bright > 0.5 else (CY[2] if u > 0.3 else CY[3])
		fx.pline(c, inn.x, inn.y, o.x, o.y, Color(body, al))
		_px(c, inn, Color(CY[3] if bright <= 0.5 else CY[2], al))
	# (its edge: white at the head, its light along the rest)
	for q in pts:
		var u: float = q[0]
		var edge: Color = CY[0] if (u > 0.62 or bright > 0.5) else (CY[1] if u > 0.25 else CY[2])
		_px(c, q[1], Color(edge, al))
	# (the hook's point: a glint just past the head)
	var last: Vector2 = pts[pts.size() - 1][1]
	_px(c, last + Vector2(0, -1), Color(CY[0], al))


## On the floor, under what stands: the wheel.
func draw_floor(c: CanvasItem) -> void:
	if stacks.is_empty() and gone.is_empty():
		return
	var h: Vector2 = fx.hero_at()
	var cx: float = fx.gx(h.x, h.y)
	var cy: float = fx.gy(h.x, h.y)
	var R: float = radius + 0.06 * push
	var held_slots := {}
	var out := 0
	for s: Dictionary in stacks:
		if float(s["born"]) >= 0.0:
			held_slots[int(s["slot"])] = true
			out += 1
	if out > 0:
		# (a faint glow of the friend's light on the floor along the wheel, stronger the more held)
		fx.floor_oval(c, cx, cy, R + 0.04, CY[3], 0.05 + 0.025 * out)
		# (the places not held: a dim notch each, so five can be counted)
		for k in MOST:
			if held_slots.has(k):
				continue
			var a := _slot_angle(k)
			for j in 3:
				_px(c, _at(cx, cy, R - 0.04, a + (j - 1) * 0.07), Color(CY[3], 0.85))
	for s: Dictionary in stacks:
		var born: float = s["born"]
		if born < 0.0:
			continue
		var left: float = s["left"]
		if left < BLINK and int(floorf(clock * 12.0)) % 2 == 0:
			# (its last moment: blinking, only its tail's dim line left between)
			var a := _slot_angle(int(s["slot"]))
			_px(c, _at(cx, cy, R - 0.04, a), Color(CY[3], 0.85))
			continue
		# (a glow of the friend's light on the floor under it)
		var am := _slot_angle(int(s["slot"]))
		fx.floor_oval(c, cx + (cos(am) - sin(am)) * 16.0 * (R - 0.1), cy + (cos(am) + sin(am)) * 8.0 * (R - 0.1), 0.3, CY[2], 0.16)
		var fresh: float = maxf(clampf(1.0 - born / 0.16, 0.0, 1.0), clampf(1.0 - float(s["renew"]) / 0.16, 0.0, 1.0))
		_blade(c, cx, cy, R, _slot_angle(int(s["slot"])), _span(left / SECS, born / 0.14 if float(s["renew"]) > born else 1.0), fresh, 1.0)
	for g: Dictionary in gone:
		# (crumbling: its dots falling away, bone-coloured, fading)
		var k: float = float(g["t"]) / 0.4
		var a0 := _slot_angle(int(g["slot"]))
		var span: float = g["span"]
		var n := maxi(5, int(span * float(g["r"]) * 30.0))
		for i in n:
			if fmod(float(i) * 0.618, 1.0) < k:
				continue
			var a := a0 - span * 0.5 + span * float(i) / n
			var p := _at(cx, cy, float(g["r"]), a) + Vector2(0, floorf(k * 3.0 * fmod(float(i) * 0.37, 1.0)))
			_px(c, p, Color(BONE[1 + i % 2], 1.0 - k))


## Over what stands: the souls flying to him; his swings' and bursts' signs.
func draw_air(c: CanvasItem) -> void:
	if flights.is_empty() and rims.is_empty():
		return
	var h: Vector2 = fx.hero_at()
	for f: Dictionary in flights:
		var k: float = float(f["t"]) / float(f["dur"])
		# (its tail, cooling from its light to the deep cyan; then its head, a bright knot with a glint of bone)
		for j in range(10, 0, -1):
			var u := clampf(k - j * 0.035, 0.0, 1.0)
			var p := _soul_at(f, h, u)
			var col: Color = CY[1] if j < 3 else (CY[2] if j < 7 else CY[3])
			_px(c, p, col, 2 if j < 7 else 1, 2 if j < 5 else 1)
		var hd := _soul_at(f, h, k)
		_px(c, hd + Vector2(-1, -1), CY[2], 4, 4)
		_px(c, hd + Vector2(-1, 0), CY[1], 4, 2)
		_px(c, hd + Vector2(0, -1), CY[1], 2, 4)
		_px(c, hd, CY[0], 2, 2)
		_px(c, hd + Vector2(1, -2), BONE[0])
	for r: Dictionary in rims:
		_rim(c, r)


## Where a soul is on its way, `u` of it: it rises off the dead, curves, and drops into him at his chest.
func _soul_at(f: Dictionary, h: Vector2, u: float) -> Vector2:
	var x0: float = f["x0"]
	var y0: float = f["y0"]
	var e := u * u * (3.0 - 2.0 * u)
	var side := Vector2(-(h.y - y0), h.x - x0) * float(f["bend"]) * 0.35 * sin(u * PI)
	var x := lerpf(x0, h.x, e) + side.x
	var y := lerpf(y0, h.y, e) + side.y
	var z := 8.0 + 10.0 * u + sin(u * PI) * 34.0
	return Vector2(floorf(fx.gx(x, y) + 0.5), floorf(fx.gy(x, y) - z + 0.5))


## A swing's (or a burst's) sign that it reaches wider, as the cut itself goes: the dim dotted edge where it would have ended, and a
## rim of the friend's light pushed out from there to where it ends, white as it moves; it holds a moment and fades.
func _rim(c: CanvasItem, r: Dictionary) -> void:
	var t: float = r["t"]
	if t < 0.0:
		return
	var k: float = t / float(r["dur"])
	var al := 1.0 if k < 0.5 else maxf(0.0, 1.0 - (k - 0.5) / 0.5)
	var x: float = r["x"]
	var y: float = r["y"]
	var cx: float = fx.gx(x, y)
	var cy: float = fx.gy(x, y)
	var lift := 0.0 if r["round"] else 6.0
	var reach: float = r["reach"]
	var plain: float = r["plain"]
	var from: float = 0.0 if r["round"] else float(r["a"]) - 1.15
	var sweep: float = TAU if r["round"] else 2.3
	# (out from the old edge to the new in its first fifth of a second, overshooting a hair)
	var o := clampf(t / 0.16, 0.0, 1.0)
	var out := plain + (reach - plain) * (1.0 - pow(1.0 - o, 3.0)) * (1.0 + 0.06 * sin(o * PI))
	var n := maxi(24, int(sweep * reach * 34.0))
	for i in n + 1:
		var u := float(i) / n
		var a := from + sweep * u
		# (the ends of an arc thin away)
		var end := 1.0 if r["round"] else clampf(minf(u, 1.0 - u) / 0.12, 0.0, 1.0)
		if end <= 0.0:
			continue
		if i % 3 == 0:
			_px(c, _at(cx, cy, plain, a) - Vector2(0, lift), Color(CY[3], al * end))
		var p1 := _at(cx, cy, out, a) - Vector2(0, lift)
		_px(c, p1 + Vector2(0, 1), Color(CY[4], al * end * 0.8))
		_px(c, p1, Color(CY[0] if o < 1.0 or end < 1.0 else CY[1], al * end))
		if not r["round"]:
			var p2 := _at(cx, cy, out - 0.06, a) - Vector2(0, lift)
			_px(c, p2, Color(CY[2], al * end * 0.9))
