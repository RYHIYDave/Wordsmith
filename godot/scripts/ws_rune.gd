## THE HERO'S OWN WORD, AS IRON: the word's rune as the game draws it (words.json's own glyph: art/icons.ts GLYPH), each of its squares a
## piece of hot iron. Bent, it bends as iron does: the squares stay whole and hard-edged, their corners moved, and out of its two
## upper corners the hammer draws it into horns. Never a picture stretched: it is painted again, dot by dot, in each shape.
##   bend   0 the rune as it is; 1, 2, 3 after each of the three blows (between them, on its way)
##   pink   0 all the hero's cyan ... 1 all the enemy's pink, from where the hammer strikes down
extends RefCounted

const CYAN := ["#0a2c40", "#137a96", "#3fd0ea", "#a4f4ff", "#f2ffff"]
const PINK := ["#3a0a2a", "#a01a5c", "#ff4f8a", "#ffb45c", "#fff0b8"]
const INK := "#0a0610"


static func _h(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


## Where a corner of it (u across, v down, each -0.5 ... 0.5) has been driven to; its foot stays on the anvil (v 0.5).
static func _to(u: float, v: float, b: float) -> Vector2:
	var k := b / 3.0
	var up := 0.5 - v
	var x := u * (1.0 + 0.3 * k) + 0.14 * minf(b, 1.0) * up * sin(up * 4.0)
	var y := up * (1.0 - 0.3 * k)
	# (its middle driven in where the hammer came down, its two shoulders standing up from it)
	y += k * up * (0.62 * pow(absf(u) * 2.0, 1.6) - 0.3)
	# (cracked across, its upper part slipped along the crack and turned)
	if v < -0.02:
		x += 0.1 * k
		y += u * 0.22 * k
	else:
		x -= 0.05 * k
		y -= u * 0.12 * k * up
	return Vector2(x, -y)


## The rune painted: `wide` how many dots across it is unbent; `ax`, `ay` the ways across and up it on the screen, one dot long along the screen.
## Returns {tex, at}: `at` from its foot's middle to the picture's corner, dots.
static func paint(rows: Array, bend: float, pink: float, wide: float, ax := Vector2(1, 0), ay := Vector2(0, -1), hot := 1.0) -> Dictionary:
	var n := rows.size()
	var polys: Array = []
	var place := func(u: float, v: float) -> Vector2:
		var p := _to(u, v, bend) * wide
		return ax * p.x - ay * p.y
	for j in n:
		for i in str(rows[j]).length():
			var ch := str(rows[j])[i]
			if ch == ".":
				continue
			var q := PackedVector2Array()
			for c in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
				q.append(place.call((i + c.x) / n - 0.5, (j + c.y) / n - 0.5))
			polys.append({"q": q, "o": ch == "o", "v": (j + 0.5) / n, "u": (i + 0.5) / n - 0.5, "id": j * 16 + i})
	# (THE HORNS: drawn out of its two upper corners, a blow at a time, up and out and in again to a point)
	var L := clampf((bend - 0.6) / 2.4, 0.0, 1.0)
	if L > 0.0:
		for s: float in [-1.0, 1.0]:
			# (from whichever of its squares stands highest and furthest out on that side: never from the air)
			var best := -INF
			var cell := Vector2.ZERO
			for c in polys:
				if int(c["id"]) < 300 and s * float(c["u"]) * 1.25 - float(c["v"]) > best:
					best = s * float(c["u"]) * 1.25 - float(c["v"])
					cell = Vector2(float(c["u"]), float(c["v"]) - 0.5)
			var root := _to(cell.x, cell.y, bend)
			var pts: Array = []
			var a: float = -PI / 2.0 + s * 1.0
			var p := root
			var w := 0.12
			for k in 6:
				var d := Vector2(cos(a), sin(a))
				var o := d.orthogonal() * w
				pts.append([p + o, p - o])
				p += d * (0.135 if s < 0 else 0.115) * L
				a -= s * 0.4
				w *= 0.74
			for k in 5:
				var q := PackedVector2Array()
				for c in [pts[k][0], pts[k][1], pts[k + 1][1], pts[k + 1][0]]:
					q.append(ax * c.x * wide - ay * c.y * wide)
				polys.append({"q": q, "o": false, "v": -0.1, "u": 0.4 * s, "id": 300 + k + int(s) * 10})
	var box := Rect2(polys[0]["q"][0], Vector2.ZERO)
	for p in polys:
		for c: Vector2 in p["q"]:
			box = box.expand(c)
	var thick := maxi(2, int(wide * 0.055))
	box = box.grow(3.0)
	box.size.y += thick
	var o0 := box.position.floor()
	var W := int(box.size.x) + 2
	var H := int(box.size.y) + 2
	var id := PackedInt32Array()
	id.resize(W * H)
	id.fill(-1)
	for k in polys.size():
		var q: PackedVector2Array = polys[k]["q"]
		var b := Rect2(q[0], Vector2.ZERO)
		for c in q:
			b = b.expand(c)
		for y in range(int(b.position.y - o0.y) - 1, int(b.end.y - o0.y) + 2):
			for x in range(int(b.position.x - o0.x) - 1, int(b.end.x - o0.x) + 2):
				if x >= 0 and y >= 0 and x < W and y < H and Geometry2D.is_point_in_polygon(o0 + Vector2(x + 0.5, y + 0.5), q):
					id[y * W + x] = k
	var im := Image.create(W, H, false, Image.FORMAT_RGBA8)
	var at := func(x: int, y: int) -> int: return id[y * W + x] if x >= 0 and y >= 0 and x < W and y < H else -1
	for y in H:
		for x in W:
			var k: int = at.call(x, y)
			if k < 0:
				# (its thickness, under its lower edges; and a dark seam round it all)
				var over := -1
				for e in range(1, thick + 1):
					if at.call(x, y - e) >= 0:
						over = at.call(x, y - e)
						break
				if over >= 0:
					im.set_pixel(x, y, Color((PINK if _turned(polys[over], pink) else CYAN)[1]))
				elif at.call(x - 1, y) >= 0 or at.call(x + 1, y) >= 0 or at.call(x, y + 1) >= 0 or at.call(x, y - thick - 1) >= 0:
					im.set_pixel(x, y, Color(INK))
				continue
			var P: Dictionary = polys[k]
			var R: Array = PINK if _turned(P, pink) else CYAN
			var tone := 3 if P["o"] else 2
			if at.call(x, y - 1) < 0 or at.call(x - 1, y) < 0:
				tone += 1
			elif at.call(x, y + 1) < 0 or at.call(x + 1, y) < 0:
				tone -= 1
			# (one piece of iron, and the marks of the hammer on it)
			if bend > 0.0 and _h(x / 4 + int(P["id"]) * 7, y / 3) < 0.05 * bend:
				tone -= 1
			if hot > 1.0 and float(P["v"]) < 0.45:
				tone += 1
			im.set_pixel(x, y, Color(R[clampi(tone, 1, 4)]))
	return {"tex": ImageTexture.create_from_image(im), "at": o0}


static func _turned(p: Dictionary, pink: float) -> bool:
	return float(p["v"]) * 0.8 + 0.3 * _h(int(p["id"]), 5) < pink * 1.2 - 0.02
