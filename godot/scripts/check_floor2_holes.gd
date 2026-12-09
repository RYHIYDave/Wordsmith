## FLOOR 2'S BLACK HOLES (`--only=floor2holes --shots=<dir> --phone=1266x585`; his words, 6 Dec 2026: “There are still black holes in
## floor 2”). Floor 2 as it is live (longer, with the cell row), walked over the whole of it: the hero set down at stops a few tiles
## apart that between them cover every tile he can stand on, first once over all of them (what he sees as he goes is seen, as in a
## game played through), then again, each stop pictured at the phone's size with the screen's writing and the vignette put by. Each
## stop is drawn twice, once over the game's own black behind everything and once over a bright magenta: a pixel near him that
## changes is one where nothing of the place is drawn (bare); a pixel of pure black, or inside the cell row one where the row's dark
## is laid whole (its own map, cell_row.gd seal_at, and the picture as dark as that), is one the place draws black over its ground
## (black: a patch at least BLACK_SIDE across both ways, so that a window's black glass is not one). Either, over the map's ground (a
## floor tile, or a wall tile up its face; inside the cell row, only what the row is drawn over: cell_row.gd claims, its ground, its
## walls toward the eye, the ground just out of its ways out) is a hole. A line a stop that has any, with where; then the sum,
## F2HOLES OK or WRONG. `--keep=1` keeps every stop's picture, not only those with a hole; `--only_stops=a,b` only those; `--rowmend=1`
## with the mend (cell_row.gd ROW_MEND). Pictures: <dir>/holes_<i>.png (each with a hole), <dir>/stops.json (each stop, its holes).
## `--floor=N`: another floor walked the same way (floor 6 longer, the bigger quarry: `--floor=6 --longer=6`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")

## (tiles between stops, along each of the map's two ways)
const STEP := 5
## (how near him on the screen a pixel is looked at, picture px either side of his feet, and above and below them: well inside the
## phone's screen)
const NEAR_X := 560.0
const NEAR_UP := 260.0
const NEAR_DOWN := 250.0
## (looked at on a grid of one pixel in GRID by GRID)
const GRID := 2
## (pure black: no channel above BLACK_LOW, 0 to 255; inside the cell row, its dark laid whole there (cell_row.gd DARK, SEALED here, up
## to BLACK_NEAR over it), by its own map of what is the row's (seal_at): stone far from any light under its dark, however dark, is
## not that)
const SEALED := Color("#05040c")
const BLACK_NEAR := 2
const BLACK_LOW := 4
const BLACK_SIDE := 16.0
## (a bare hole: at least this many of the grid's pixels together)
const BARE_MOST := 4
## (how far up a wall's face a point over its tile is its, picture px: its pictures stand 63 over its tile's top corner, less a little,
## so that the dark over its top is not counted)
const WALL_UP := 56.0
const MAGENTA := Color(1, 0, 1)

var M
var h
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var fl: String = "floor" + (M._arg("floor") if M._arg("floor") != "" else "2")
	if M.place != fl:
		M.go_to(fl, "down")
		await M._wait(0.3)
		var t := 0.0
		while (M.place != fl or M._going) and t < 20.0:
			await M._wait(0.2)
			t += 0.2
	await M._wait(1.5)
	var map = M.map
	var stops: Array = _stops(map)
	var only: Array = []
	if M._arg("only_stops") != "":
		for s in M._arg("only_stops").split(","):
			only.append(int(s))
	print("F2HOLES %s (%s), %dx%d, %d stops, the cell row %s" % [fl, M.look.place if M.look != null else "-", map.w, map.h, stops.size(),
		"laid" if M.cell_row != null else "not laid"])
	h.unhurt = true
	_away()
	# (nothing over the pictures but the place's own: the screen's writing, the vignette)
	if M._veil != null:
		M._veil.visible = false
	for c in M.get_children():
		if c is CanvasLayer and c.layer > 0:
			c.visible = false
	# (first over all of them: what he sees as he goes is seen)
	for i in stops.size():
		if not only.is_empty() and not only.has(i):
			continue
		_put(stops[i])
		await M._wait(0.12)
	var keep: bool = M._arg("keep") == "1"
	var clear: Color = ProjectSettings.get_setting("rendering/environment/defaults/default_clear_color")
	var rows: Array = []
	var bad: Array = []
	var total := 0
	for i in stops.size():
		if not only.is_empty() and not only.has(i):
			continue
		if i % 25 == 0:
			print("F2HOLES at stop %d of %d" % [i, stops.size()])
		_put(stops[i])
		_away()
		await M._wait(0.45)
		# (`--nodark=1`: the cell row's own dark put by, to see what is under it)
		if M._arg("nodark") == "1" and M.cell_row != null and M.cell_row.dark != null:
			M.cell_row.dark.visible = false
		RenderingServer.set_default_clear_color(MAGENTA)
		await RenderingServer.frame_post_draw
		var over: Image = M.get_viewport().get_texture().get_image()
		RenderingServer.set_default_clear_color(clear)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		var xf: Transform2D = M._place.get_global_transform_with_canvas()
		var scale: Vector2 = Vector2(img.get_width(), img.get_height()) / M.get_viewport().get_visible_rect().size
		var found: Array = _holes(img, over, xf, scale, map)
		var inside: bool = M.cell_row != null and M.cell_row.inside
		rows.append({"i": i, "at": [stops[i].x, stops[i].y], "inside": inside, "holes": found})
		if not found.is_empty():
			total += found.size()
			bad.append(i)
			var where: Array = []
			for f in found:
				where.append("%s at (%d, %d), %d by %d px" % [f["kind"], f["tile"][0], f["tile"][1], f["box"][2], f["box"][3]])
			print("F2HOLES stop %d at (%.1f, %.1f)%s: %s" % [i, stops[i].x, stops[i].y, " (inside the cell row)" if inside else "", ", ".join(where)])
		if keep or not found.is_empty():
			img.save_png("%s/holes_%03d.png" % [dir, i])
	var f := FileAccess.open(dir + "/stops.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"w": map.w, "h": map.h, "rows": rows}))
	f.close()
	print("F2HOLES %s: %d stops, %d with a hole, %d holes%s" % ["OK" if bad.is_empty() else "WRONG", rows.size(), bad.size(), total,
		(" (stops " + ",".join(bad.map(func(x): return str(x))) + ")") if not bad.is_empty() else ""])


## Stops a STEP apart over the tiles he can stand on, each the nearest such tile to the middle of its square.
func _stops(map) -> Array:
	var out: Array = []
	for y in range(0, map.h, STEP):
		for x in range(0, map.w, STEP):
			var best := Vector2i(-1, -1)
			var bd := 1e9
			for dy in STEP:
				for dx in STEP:
					var tx: int = x + dx
					var ty: int = y + dy
					if tx >= map.w or ty >= map.h or not map.walkable(tx, ty):
						continue
					var dd: float = Vector2(dx, dy).distance_to(Vector2(STEP / 2, STEP / 2))
					if dd < bd:
						bd = dd
						best = Vector2i(tx, ty)
			if best.x >= 0:
				out.append(Vector2(best.x + 0.5, best.y + 0.5))
	return out


func _put(w: Vector2) -> void:
	h.world = w
	h.position = Iso.to_screen(w.x, w.y)
	h.life = h.max_life


## The monsters put by (the held ones in the cell row stay as they are).
func _away() -> void:
	if M._monsters == null:
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.held_in:
			m.world = Vector2(-500, -500)
			m.state = "sleep"


## The holes in a stop's picture `img` (over the game's black) and `over` (the same frame over magenta): the pixels near him over the
## map's ground where nothing is drawn (bare) or pure black is (black), put together where they touch on the grid; each big enough,
## {kind, tile (the ground at its middle), box (x, y, w, h: the picture's px), n}.
func _holes(img: Image, over: Image, xf: Transform2D, scale: Vector2, map) -> Array:
	var inv := xf.affine_inverse()
	var feet: Vector2 = xf * h.position
	var x0 := int(maxf(0.0, feet.x - NEAR_X))
	var y0 := int(maxf(0.0, feet.y - NEAR_UP))
	var x1 := int(minf(img.get_width() / scale.x - 1.0, feet.x + NEAR_X))
	var y1 := int(minf(img.get_height() / scale.y - 1.0, feet.y + NEAR_DOWN))
	# (inside the cell row, only what the row is drawn over: beyond its walls its dark is whole by its rule, cell_row.gd claims)
	var row = M.cell_row if M.cell_row != null and M.cell_row.inside else null
	var gw := (x1 - x0) / GRID + 1
	var gh := (y1 - y0) / GRID + 1
	# (1 bare, 2 black, 0 neither)
	var g := PackedByteArray()
	g.resize(gw * gh)
	# (the tile of ground under each, its index in the map and 1)
	var under := PackedInt32Array()
	under.resize(gw * gh)
	for gy in gh:
		for gx in gw:
			var p := Vector2(x0 + gx * GRID, y0 + gy * GRID)
			var px := Vector2i(mini(img.get_width() - 1, floori(p.x * scale.x)), mini(img.get_height() - 1, floori(p.y * scale.y)))
			var c := img.get_pixel(px.x, px.y)
			var o := over.get_pixel(px.x, px.y)
			# (the magenta behind shows through: red and blue over green where the game's black has none of it; a frame's
			# own change, a torch's flicker, is not that)
			var tint := minf(o.r - o.g, o.b - o.g) - maxf(c.r - c.g, c.b - c.g)
			var bare: bool = tint > 0.1
			# (black: no channel above BLACK_LOW; inside the cell row, as dark as its dark laid whole, and the row's dark laid whole
			# there by its own map, cell_row.gd seal_at)
			var black: bool = c.r8 <= BLACK_LOW and c.g8 <= BLACK_LOW and c.b8 <= BLACK_LOW
			var dim: bool = row != null and c.r8 <= SEALED.r8 + BLACK_NEAR and c.g8 <= SEALED.g8 + BLACK_NEAR and c.b8 <= SEALED.b8 + BLACK_NEAR
			if not bare and not black and not dim:
				continue
			var t := _over_ground(inv * p, map, row)
			if t.x < 0:
				continue
			if not bare and not black and row.seal_at(inv * p) >= 0.5:
				continue
			g[gy * gw + gx] = 1 if bare else 2
			under[gy * gw + gx] = t.y * map.w + t.x + 1
	var out: Array = []
	var seen := PackedByteArray()
	seen.resize(gw * gh)
	for start in gw * gh:
		if g[start] == 0 or seen[start] == 1:
			continue
		var q := PackedInt32Array([start])
		seen[start] = 1
		var head := 0
		var lo := Vector2i(gw, gh)
		var hi := Vector2i(-1, -1)
		var nb := 0
		var tiles := {}
		while head < q.size():
			var k := q[head]
			head += 1
			var kx := k % gw
			var ky := k / gw
			lo = Vector2i(mini(lo.x, kx), mini(lo.y, ky))
			hi = Vector2i(maxi(hi.x, kx), maxi(hi.y, ky))
			if g[k] == 1:
				nb += 1
			tiles[under[k]] = int(tiles.get(under[k], 0)) + 1
			for dd in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var nx: int = kx + dd.x
				var ny: int = ky + dd.y
				if nx < 0 or ny < 0 or nx >= gw or ny >= gh:
					continue
				var j := ny * gw + nx
				if g[j] != 0 and seen[j] == 0:
					seen[j] = 1
					q.append(j)
		var w := float(hi.x - lo.x + 1) * GRID
		var ht := float(hi.y - lo.y + 1) * GRID
		var kind := ""
		if nb >= BARE_MOST:
			kind = "bare"
		elif w >= BLACK_SIDE and ht >= BLACK_SIDE and q.size() >= 30:
			kind = "black"
		if kind == "":
			continue
		# (the ground it is most over)
		var most := 0
		var ti := 0
		for k in tiles:
			if int(tiles[k]) > most:
				most = int(tiles[k])
				ti = int(k) - 1
		out.append({"kind": kind, "tile": [ti % map.w, ti / map.w], "tiles": tiles.size(), "n": q.size(),
			"box": [int((x0 + lo.x * GRID) * scale.x), int((y0 + lo.y * GRID) * scale.y), int(w * scale.x), int(ht * scale.y)]})
	out.sort_custom(func(a, b): return int(a["n"]) > int(b["n"]))
	return out


## The map's ground a point of the place (picture px) is over: a floor tile at ground level, or a wall's tile anywhere up its face (up
## to WALL_UP above its ground); (-1, -1) none.
func _over_ground(p: Vector2, map, row) -> Vector2i:
	var w := Iso.to_world(p)
	var t := Vector2i(floori(w.x), floori(w.y))
	if map.tile(t.x, t.y) == FloorMap.FLOOR:
		return t if row == null or row.claims(t) else Vector2i(-1, -1)
	var k := 0.0
	while k <= WALL_UP:
		var u := Iso.to_world(p + Vector2(0, k))
		var ut := Vector2i(floori(u.x), floori(u.y))
		if map.tile(ut.x, ut.y) == FloorMap.WALL and (row == null or row.claims(ut)):
			return ut
		k += 8.0
	return Vector2i(-1, -1)
