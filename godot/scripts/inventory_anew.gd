## THE GEAR SCREEN, PAINTED ANEW (slate.gd ON: MENUS_ANEW; the page he said yes to: docs/audit/2026-12-24/menus/one_page.png): where everything
## stands on inventory.gd's panel and how it looks. What a press does, what may go where and what is read is inventory.gd's own: the same rects
## (_tabs, _cells, _pouch, _slots, _plates, _hits) are laid here, so every press, drag and check finds its thing.
##   GEAR: the hero large in his light on a piece of ground, his things in two columns each side, his level and his gold beside them; one
##   line of words and RUNES (every word he holds, over the game's half: pressed again, away); the bag. ATTACKS: a row for each move over the
##   whole upper half, under them the very same line of words and bag as on GEAR; what the chosen move does on a card over the game's half
##   (`attack_card`). STATS: his numbers. His level's +5 is chosen on a card over the game's half.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const HudAnew := preload("res://scripts/hud_anew.gd")
const Words := preload("res://scripts/words.gd")

const TOP := 10.0
var TAB_H := 62.0
## where each thing he wears stands: its column of the eight, its row
const DOLL := {"mainhand": [0, 0], "ring1": [0, 1], "helm": [1, 0], "chest": [1, 1], "gloves": [1, 2],
	"amulet": [6, 0], "belt": [6, 1], "boots": [6, 2], "offhand": [7, 0], "ring2": [7, 1]}

var I  # inventory.gd
## (the panel's own room, from its left edge; one of the eight columns; a cell of the bag, one he wears)
var x0 := 18.0
## (the four tabs and DONE: their letters' size, the air in each, the gap between; ATTACKS: the size of the names, of how they are made, of the hits)
var tab_n := S.LINE
const TAB_PAD := 10.0
const TAB_GAP := 6.0
## (a word's slot in the line of words: drawn smaller than the bag's, its stone in the next smaller painting, 36 dots)
var word := 46.0
var name_n := S.LINE
var how_n := S.LINE
var hit_n := S.LINE
## (ATTACKS on a tablet: each name on a line of its own over its slab, for there is no room in it)
var over := false
## (the moves' signs in their large painting, 48 dots; the moves not open yet: [the slab's place, which])
var sign_large := false
var shut: Array = []
## (each move's hit as last drawn, and since when it has been another: [low, high, from low, from high, how long])
var _hits_seen := {}
var _hits_at := 0
var x1 := 600.0
var col := 72.0
var cell := 60.0
var worn := 66.0
var row := 74.0
## the game's half: from, to (in the lay's own measure, from W)
var g0 := 0.0
var g1 := 0.0


func _init(inv) -> void:
	I = inv


## (a phone's round corners: 40 dots in; a tablet's screen, not half as wide again as it is high, has none that reach so far, and every dot is needed)
func _ix(offset: float) -> float:
	return maxf(10.0, (14.0 if _narrow() else 40.0) - offset)


func _narrow() -> bool:
	return not I._tall() and I.get_viewport_rect().size.x < 900.0


## Everything's place, for inventory.gd `_lay`.
func lay() -> void:
	var W: float = I._hw()
	var H: float = I._vh()
	var tall: bool = I._tall()
	S.fit_to(I.get_viewport_rect().size.y)
	TAB_H = S.TALL
	x0 = _ix(I.offset_left) if tall else (12.0 if _narrow() else 18.0)
	x1 = W - _ix(-I.offset_right)
	CARD_W = 330.0 if S.LINE == 2 else 440.0
	CARD_TWO = 270.0 if S.LINE == 2 else 320.0
	g0 = W + _ix(I.offset_left)
	g1 = 2.0 * W - 8.0 if not tall else 2.0 * W - _ix(-I.offset_right)
	col = floorf((x1 - x0 + 6.0) / 8.0)
	I._page_y = TOP + TAB_H + 12.0
	var page: String = I._page
	var service: bool = I.shop != "" or I.altar >= 0 or I.wsmith != "" or I.svc != ""
	# (THE LOWER HALF OF ATTACKS IS THE LOWER HALF OF GEAR, to the dot, at a service too: from page to page only what stands over it changes. STATS is everywhere the very
	# same as in his own inventory)
	if service and page == "stats":
		service = false
	if service:
		I._lex = false
	else:
		I._all = false
	# (three rows of what he wears, his words' line, three rows of the bag: as large as the height allows)
	#   THE THINGS' SLOTS stay as large as a finger wants them and their pictures (54 dots) are painted, only closer round them; what the smaller letters, tabs and words
	#   leave free goes to his own things and himself)
	var free: float = H - I._page_y - 8.0
	var bag_rows := ceili(float(I.loot.BAG) / 8.0)
	var k := clampf((free - 60.0) / (3.0 * 80.0 + S.TALL + 3.0 * 62.0), 0.6, 1.3)
	cell = minf(maxf(floorf(58.0 * k), 56.0 if free > 440.0 else 40.0), col - 6.0)
	worn = minf(maxf(floorf(64.0 * k), cell), col - 6.0)
	word = minf(S.TALL, cell)
	var pitch := cell + 4.0
	var bag_h := bag_rows * pitch - 4.0
	row = minf(floorf((free - bag_h - word - 34.0) / 3.0), worn + 26.0)
	var bag: bool = page == "gear" or page == "attacks" or service
	I._bag_y = H - 9.0 - bag_h if bag else H
	I._pouch_y = I._bag_y - 12.0 - word if bag else H - 12.0 - word
	I._strip_y = I._pouch_y - 8.0
	if page == "talents" or (page == "stats" and not service):
		I._strip_y = H
		I._pouch_y = H
		I._bag_y = H
	I._page_h = I._strip_y - 4.0 - I._page_y
	# the four pages' names and DONE
	I._tabs = []
	var n := S.LINE
	var names := S.width("DONE", n)
	for pg in I.PAGES:
		names += S.width(I.PAGE_LABEL[pg], n)
	if names + 5.0 * TAB_PAD + 4.0 * TAB_GAP > x1 - x0:
		n = S.LOW
		names = S.width("DONE", n)
		for pg in I.PAGES:
			names += S.width(I.PAGE_LABEL[pg], n)
	# (one size for all five)
	tab_n = n
	# (as wide as their names want them, DONE by itself at the end)
	var pad := minf(floorf((x1 - x0 - 4.0 * TAB_GAP - names) / 5.0), S.u(34.0))
	var x := x0
	for pg in I.PAGES:
		var w: float = roundf(S.width(I.PAGE_LABEL[pg], n) + pad)
		I._tabs.append({"r": Rect2(x, TOP, w, TAB_H), "page": pg})
		x += w + TAB_GAP
	x = x1 - roundf(S.width("DONE", n) + pad)
	I._done = Rect2(x, TOP, x1 - x, TAB_H)
	# his words: one line of them, and the button that opens them all (RUNES; at a service, the bag turned into words and back)
	I._swap_r = Rect2()
	I._lex_r = Rect2()
	I._lex_panel = Rect2()
	I._pouch = []
	if I._strip_y < H:
		var br := Rect2(x0 + 6.0 * col + floorf((col - 6.0 - cell) / 2.0), I._pouch_y, x1 - x0 - 6.0 * col - floorf((col - 6.0 - cell) / 2.0), word)
		if service:
			I._swap_r = br
		else:
			I._lex_r = br
		var held: Array = I.loot.held()
		# (a word in hand that is not among the first six is shown first)
		# (and the one a lesson is to show: lesson.gd)
		var L = I.main.lesson_now() if I.main != null else null
		var front: String = L.word if L != null else I._word
		if front != "" and held.find(front) >= 6:
			held = held.duplicate()
			held.erase(front)
			held.push_front(front)
		var most: int = 6 + (bag_rows * 8 if I._all else 0)
		for i in mini(held.size(), most):
			var r := Rect2(x0 + i * col, I._pouch_y, word, word) if i < 6 else Rect2(x0 + ((i - 6) % 8) * col, I._bag_y + floorf((i - 6) / 8.0) * pitch, cell, cell)
			I._pouch.append({"r": Rect2(r.position + Vector2(floorf((col - 6.0 - r.size.x) / 2.0), 0), r.size), "w": held[i], "bare": false, "stone": true, "line": 0 if i < 6 else 1})
	_lay_attacks(page)
	I._cells = []
	if page == "gear":
		for slot in I.loot.EQUIP:
			var at: Array = DOLL[slot]
			I._cells.append({"r": Rect2(x0 + int(at[0]) * col, I._page_y + int(at[1]) * row, worn, worn), "where": slot, "item": I.loot.gear[slot], "worn": true})
	if bag and not I._all:
		for i in I.loot.BAG:
			I._cells.append({"r": Rect2(x0 + (i % 8) * col + floorf((col - 6.0 - cell) / 2.0), I._bag_y + floorf(i / 8.0) * pitch, cell, cell), "where": i,
				"item": I.loot.bag[i] if i < I.loot.bag.size() else null, "worn": false})
	I._over = I._target_at(I._mouse) if I._word != "" and I._pending.is_empty() else {}


## (a row of ATTACKS: a slab with its two lines of letters, 5 dots of air over and under them, chosen or not; what `rows` of them take with their heading)
func _slab_h() -> float:
	return 2.0 * S.CAP + 5.0 + (15.0 if S.LINE == 2 else 18.0)


func _least_row() -> float:
	return _slab_h() + 5.0


## How each move is made: with a finger, a controller, the keys.
func _how() -> Array:
	var big: bool = preload("res://scripts/swipe_hold.gd").on
	if I.main != null and I.main.pad_live:
		return ["RT", "LT", "HOLD A" if big else "A"]
	if I.main != null and I.main._touch != null and I.main._touch.on:
		return ["TAP", "HOLD", "SWIPE+HOLD" if big else "SWIPE"]
	return ["LEFT", "RIGHT", "HOLD SPACE" if big else "SPACE"]


func _hit(s: int) -> String:
	var hit: Array = I.hit_range(s)
	return ("%d" % hit[0]) if hit[0] == hit[1] else ("%d-%d" % hit)


## The coach's words under the rows, as they are broken.
func _coach_lines() -> Array:
	# (A LESSON UP says it itself)
	var coach: String = I._coach() if I.main == null or I.main.lesson_now() == null else ""
	return [] if coach == "" else S.wrap(coach, x1 - x0).slice(0, 3)


func _lay_attacks(page: String) -> void:
	I._slots = []
	I._plates = [null, null, null]
	I._nums = []
	I._caps = []
	I._ring = {}
	I._rows_end = I._page_y
	shut = []
	if page != "attacks":
		return
	var L = I.hero.loadout
	var mf := 1
	var mb := 0
	for i in 3:
		mf = maxi(mf, L.front[i].size())
		mb = maxi(mb, L.behind[i].size())
	var rg = I._hold_ring()
	var rows := 4 if rg != null else 3
	# (THE ROWS FILL THE HALF OVER HIS WORDS, evenly; while the coach has something to say, its lines stand under them. How wide each thing in them must be: like things in
	# one size, all of them small if one must be; the hits keep theirs the longest)
	var top := S.STEP + 6.0
	var said := _coach_lines().size()
	var free: float = I._strip_y - 4.0 - (said * (S.STEP + 1.0) + 8.0 if said > 0 else 0.0) - I._page_y - top
	var h := clampf(floorf((free - (rows - 1) * 8.0) / rows), minf(_slab_h(), floorf(free / rows) - 4.0), S.THUMB + 8.0)
	var step := floorf((free - h) / (rows - 1))
	var how: Array = _how()
	var wide := func(all: Array, n: int) -> float: return all.reduce(func(a, q): return maxf(a, S.width(q, n)), 0.0)
	var called: Array = []
	var hits: Array = []
	var paces: Array = []
	for s in 3:
		called.append(str(I._skill(s)["name"]).to_upper())
		if Words.move_open(s, I.loot.level):
			hits.append(_hit(s))
			paces.append(str(I._pace(s)[0]))
	if rg != null:
		called.append(str(I.HoldRings.move_of(rg)["verb"]))
	var plate_w := 0.0
	var nums := 0.0
	# (the signs large where the slabs are high enough and the longest name leaves them the room)
	for k in [[S.LINE, S.LINE, S.LINE, true], [S.LINE, S.LINE, S.LINE, false], [S.LINE, S.LOW, S.LINE, false], [S.LOW, S.LOW, S.LINE, false], [S.LOW, S.LOW, S.LOW, false]]:
		if k[3] and h < 60.0:
			continue
		name_n = k[0]
		how_n = k[1]
		hit_n = k[2]
		sign_large = k[3]
		plate_w = _in() + maxf(wide.call(called, name_n), wide.call(how, how_n)) + 12.0
		nums = maxf(maxf(wide.call(hits, hit_n), wide.call(paces, S.LOW)) + 8.0, S.width("BEHIND") + S.width("HIT") + 20.0 - mb * 46.0 if mb > 0 else 0.0)
		over = plate_w + nums + (mf + mb) * 46.0 > x1 - x0
		if not over:
			break
	var head := 0.0
	if over:
		head = 7.0 * S.LOW + 6.0
		# (never lower than its name and a small slab under it: with the coach's three lines and a ring's row there was less than no height left)
		h = maxf(head + 14.0, minf(floorf((free - (rows - 1) * 8.0) / rows), S.THUMB + 8.0 + head))
		step = floorf((free - h) / (rows - 1))
		var long: float = wide.call(called, S.LINE) + 16.0 + wide.call(how, S.LINE)
		name_n = S.LINE if step > 90.0 and long <= x1 - x0 else S.LOW
		how_n = name_n
		head = 7.0 * name_n + 6.0
		sign_large = h - head >= 60.0
		hit_n = S.LINE if wide.call(hits, S.LINE) + 8.0 + 70.0 + (mf + mb) * 46.0 <= x1 - x0 else S.LOW
		nums = maxf(wide.call(hits, hit_n), wide.call(paces, S.LOW)) + 8.0
		plate_w = 70.0
	# (the sockets stand in the columns of the bag under them, where there is the room; the slab as wide as its words want: the hits stand by themselves at the end)
	var sq := clampf(floorf((x1 - x0 - nums - plate_w) / (mf + mb)), 46.0, col)
	plate_w = clampf(x1 - x0 - nums - (mf + mb) * sq, 66.0 if over else 120.0, INF if over else maxf(plate_w + 30.0, (3.0 if mb > 0 else 4.0) * col))
	var z := maxf(8.0, minf(sq - 6.0, minf(cell, h - head)))
	var px := x0 + mf * sq
	for s in 3:
		var y: float = I._page_y + top + s * step + head
		var plate := Rect2(px, y, plate_w - 6.0, h - head)
		if Words.move_open(s, I.loot.level):
			var nf: int = L.front[s].size()
			for j in nf:
				I._slots.append({"r": Rect2(x0 + (mf - nf + j) * sq + floorf((sq - 6.0 - z) / 2.0), y + floorf((h - head - z) / 2.0), z, z), "i": s, "side": "front", "k": j, "word": L.front[s][j]})
			for j in L.behind[s].size():
				I._slots.append({"r": Rect2(px + plate_w + j * sq + floorf((sq - 6.0 - z) / 2.0), y + floorf((h - head - z) / 2.0), z, z), "i": s, "side": "behind", "k": j, "word": L.behind[s][j]})
			I._plates[s] = plate
			I._nums.append(Vector2(x1, y))
		else:
			shut.append([plate, s])
			I._nums.append(null)
		I._rows_end = y + h - head
	I._caps = [["IN FRONT", x0, false], ["HIT", x1, true]]
	if mb > 0:
		I._caps.append(["BEHIND", px + plate_w, false])
	if rg != null:
		var y4: float = I._page_y + top + 3.0 * step + head
		var bx := px + plate_w
		var bw := maxf(8.0, floorf((x1 - bx - 8.0) / 3.0))
		var bts: Array = []
		for b in [["ring_one", "+1"], ["ring_all", "ALL"], ["ring_empty", "EMPTY"]]:
			bts.append([Rect2(bx, y4, bw, h - head), b[0], b[1]])
			bx += bw + 4.0
		I._ring = {"it": rg, "slot": Rect2(px - sq + floorf((sq - 6.0 - z) / 2.0), y4 + floorf((h - head - z) / 2.0), z, z), "plate": Rect2(px, y4, plate_w - 6.0, h - head), "buttons": bts}
		I._rows_end = y4 + h - head


## (where a slab's words begin, its sign before them)
func _in() -> float:
	return 64.0 if sign_large else (48.0 if S.LINE == 2 else 57.0)


# --- the panel ---

## The panel's ground, the pages' names and DONE.
func head(first: bool, blink: bool) -> void:
	for tb in I._tabs:
		var on: bool = tb["page"] == I._page
		var off: bool = first and tb["page"] != "attacks"
		S.button(I, tb["r"], I.PAGE_LABEL[tb["page"]], on, "dead" if off else "slate", not off and not on and tb["r"].has_point(I._mouse), tab_n)
	S.button(I, I._done, "DONE", false, "pink", (I._coached and blink) or I._done.has_point(I._mouse), tab_n)


func ground(gl: float, gt: float, gr: float, gb: float) -> void:
	var W: float = I._hw()
	var H: float = I._vh()
	I.draw_rect(Rect2(-gl, -gt, W + gl + gr, H + gt + gb), S.NIGHT)
	I.draw_rect(Rect2(0, -gt, 2, H + gt + gb), S.EDGE)
	I.draw_rect(Rect2(2, -gt, 1, H + gt + gb), S.INK)


## A thing in its slot: as large as its picture goes in whole dots.
func thing(key: String, r: Rect2, alpha := 1.0) -> void:
	if r.size.x < 8.0 or r.size.y < 8.0:
		return
	# (the things painted anew, in these slots' own size: items_anew.gd)
	var big: Array = S.Items.large(key)
	if not big.is_empty() and minf(r.size.x, r.size.y) >= 54.0:
		var z: Vector2 = big[1].size
		I.draw_texture_rect_region(big[0], Rect2((r.get_center() - z / 2.0).round(), z), big[1], Color(1, 1, 1, alpha))
		return
	var p: Dictionary = I.loot.pics.get(key, {})
	if p.is_empty():
		return
	var src: Rect2 = p["rect"]
	var room := minf(r.size.x, r.size.y) - 6.0
	var k := maxf(1.0, floorf(room / maxf(src.size.x, src.size.y) * 2.0) / 2.0)
	if maxf(src.size.x, src.size.y) > room:
		k = room / maxf(src.size.x, src.size.y)
	var d := src.size * k
	I.draw_texture_rect_region(I.loot.sheet, Rect2((r.position + (r.size - d) / 2.0).round(), d), src, Color(1, 1, 1, alpha))


func _cell(c: Dictionary, dim := 1.0) -> void:
	var r: Rect2 = c["r"]
	var it = c["item"]
	var edge: Color = I._cell_edge(c)
	if it != null and edge == I.EDGE:
		edge = S.RARITY[clampi(int(it["rarity"]), 0, 3)]
	S.slot(I, r, S.RIM if it == null and edge == I.EDGE else edge, Color("#1a1c4c") if r.has_point(I._mouse) and it != null else S.INK)
	if it != null:
		thing(it["icon"], r, dim)
		pips(it, r)


## The words burned into a thing and the room left for more: small lights along its slot's foot, only of a piece that has any words in it.
func pips(it: Dictionary, r: Rect2) -> void:
	var ims: Array = it.get("imbues", [])
	for i in ims.size():
		var x := r.position.x + 7.0 + i * 12.0
		I.draw_rect(Rect2(x - 1, r.end.y - 12, 11, 8), S.INK)
		I.draw_rect(Rect2(x, r.end.y - 11, 9, 6), I.loot.word_color(ims[i]["word"]))


func gear() -> void:
	var mid := x0 + 4.0 * col - 3.0
	var foot: float = I._page_y + 2.0 * row + worn - 6.0
	_light(mid, foot)
	var box := Rect2(x0 + 2.0 * col - 4.0, I._page_y - 6.0, 4.0 * col + 2.0, 3.0 * row + 6.0)
	I._draw_doll(box, Vector2(mid, foot + 2.0))
	for c in I._cells:
		if not c["worn"]:
			continue
		_cell(c)
		if c["item"] == null:
			thing(I.ghost(str(c["where"])), c["r"], 0.22)
		I._hits.append([c["r"], "worn", c["where"], c["item"]])
	# his level, and what he has
	var y: float = I._page_y + 2.0 * row
	var lx := x0 + worn / 2.0
	var ty := y + floorf((worn - 2.0 * S.CAP - 7.0) / 2.0)
	S.text(I, Vector2(lx, ty), "LEVEL", S.DIM, S.fit("LEVEL", worn + 4.0, [S.LINE, S.LOW]), "c")
	S.text(I, Vector2(lx, ty + S.CAP + 7.0), "%d" % I.loot.level, S.CYAN, S.LINE, "c")
	# (what he has, each said whole, one over the other under his boots at the right: GOLD as in every shop)
	var has: Array = [["GOLD: %d" % I.loot.gold, S.GOLD]]
	var q6 = I.main.quest610 if I.main != null else null
	if q6 != null and (q6.dust > 0 or I.loot.meld != ""):
		has.push_front(["RUNEDUST: %d" % q6.dust, Color(str(q6.Q["dust"]["color"]))])
	var step := 7.0 * S.LOW + 4.0
	var gy: float = I._page_y + 2.0 * row + worn + (7.0 if has.size() == 1 else 2.0)
	for q in has:
		S.text(I, Vector2(x1, gy), q[0], q[1], S.LOW, "r")
		gy += step


## HIS OWN LIGHT, from the upper left, in two flat steps, on a piece of ground broken out of a floor.
func _light(mid: float, foot: float) -> void:
	var half := 1.72 * col
	var top: float = I._page_y - 4.0
	for k in [1.0, 0.55]:
		var c := Color("#7ac8ff", 0.07) if k == 1.0 else Color("#7adcff", 0.09)
		I.draw_colored_polygon(PackedVector2Array([Vector2(mid - half * k * 0.85 - 60.0, top), Vector2(mid + half * k * 0.3 - 60.0, top), Vector2(mid + half * k * 0.86, foot), Vector2(mid - half * k * 0.86, foot)]), c)
	S.pic(I, "ground", Vector2(mid, foot + 8.0), 1.0)


# --- his words' line, and the bag ---

func words(first: bool) -> void:
	if I._strip_y >= I._vh():
		return
	var held: int = I.loot.held().size()
	if I._pouch.is_empty():
		var why := "No spare words in the bag."
		if not I.loot.ring_lit:
			why = "Bring the MASTER RUNE-STONE to the wordsmith to open word slots." if I.loot.quest != "" else "The wordsmith opens word slots."
		var ls: Array = S.wrap(why, 6.0 * col - 10.0, S.LOW)
		for i in ls.size():
			S.text(I, Vector2(x0, I._pouch_y + (word - ls.size() * 19.0 + 5.0) / 2.0 + i * 19.0), ls[i], S.DIM, S.LOW)
	for r in [[I._lex_r, "lex"], [I._swap_r, "swap"]]:
		if not (r[0] as Rect2).has_area():
			continue
		var down: bool = r[1] == "lex" and I._lex
		var label := "RUNES" if r[1] == "lex" or not I._all else "BAG"
		S.slab(I, r[0], down, "slate", r[0].has_point(I._mouse))
		# (how many he holds under it, where the button is high enough for two lines)
		var f := S.face(r[0], down)
		var more: bool = (held > 6 or r[1] == "swap") and f.size.y >= S.CAP + 4.0 + 14.0 + 4.0
		# (in the middle of its face, sunk or not)
		var ry: float = f.position.y + floorf((f.size.y - S.CAP - (18.0 if more else 0.0)) / 2.0)
		S.text(I, Vector2(r[0].get_center().x, ry), label, S.CYAN if down else S.TEXT, S.fit(label, r[0].size.x - 8.0, [S.LINE, S.LOW]), "c")
		if more:
			S.text(I, Vector2(r[0].get_center().x, ry + S.CAP + 4.0), ("%d" % held) if label == "RUNES" else "%d/%d" % [I.loot.bag.size(), I.loot.BAG], S.DIM, S.LOW, "c")
		I._hits.append([r[0], r[1], null, null])
	for c in I._pouch:
		word_cell(c["r"], c["w"], int(I.loot.words[c["w"]]))
		if first and c["w"] == I.loot.first_spare() and I._word == "":
			I._arrow(Vector2(c["r"].end.x + 2.0, c["r"].get_center().y))
	var at: Dictionary = I.altar_teach()
	if at.get("point", "") == "word":
		for c in I._pouch:
			if c["w"] == at["word"]:
				var r: Rect2 = c["r"]
				I.draw_set_transform(I._xf, 0.0, Vector2(2, 2))
				I.Guide.point_edge(I, Rect2(r.position / 2.0, r.size / 2.0), I._t)
				I.Guide.point_arrow(I, roundf(r.get_center().x / 2.0), r.end.y / 2.0 + 1.0, I._t, true)
				I.draw_set_transform(I._xf)
				break


## One of his words, its stone in a slot, how many; in hand, its rim cyan; carried off, gone from here.
func word_cell(r: Rect2, w: String, n: int) -> void:
	var sel: bool = I._word == w or (not I._pending.is_empty() and I._pending["word"] == w)
	var gone: bool = sel and n <= 1 and ((not I._drag.is_empty() and I._drag["moving"]) or not I._pending.is_empty())
	S.slot(I, r, S.CYAN if sel else (S.LIT2 if r.has_point(I._mouse) else S.RIM))
	if gone:
		return
	stone(w, r.get_center() - Vector2(0, 2.0 if n > 1 else 0.0), 48.0 if r.size.x >= 54.0 else 36.0)
	if n > 1:
		S.text(I, r.end - Vector2(3, S.CAP + 3.0), "%d" % n, Color.WHITE, S.LINE, "r", true)


func stone(w: String, mid: Vector2, z := 48.0, mod := Color.WHITE) -> void:
	S.stone(I, mid, w, z, mod)


func bag(first: bool) -> void:
	if I._bag_y >= I._vh() or I._all:
		return
	for c in I._cells:
		if c["worn"]:
			continue
		_cell(c, 0.3 if first else 1.0)
		if c["item"] != null:
			if I._hand_problem(c["item"]) != "":
				I.draw_rect(c["r"].grow(-3.0), Color(S.INK, 0.55))
				I._no_sign(Vector2(c["r"].end.x - 22.0, c["r"].position.y + 4.0))
			I._hits.append([c["r"], "bag", c["where"], c["item"]])


# --- ATTACKS ---

func attacks(blink: bool, first: bool) -> void:
	var hero = I.hero
	for c in I._caps:
		S.text(I, Vector2(c[1], I._page_y + 1.0), c[0], S.DIM, S.LINE, "r" if c[2] else "l")
	var how: Array = _how()
	for s in 3:
		if I._plates[s] == null:
			continue
		var a: Rect2 = I._plates[s]
		var on: bool = I._focus == s
		var def: Dictionary = I._skill(s)
		S.slab(I, a, on, "slate", a.has_point(I._mouse))
		_sign(a, on, def)
		_two_lines(a, on, str(def["name"]).to_upper(), how[s], S.CYAN if on else S.TEXT, how_n)
		if I._nums[s] != null:
			var el = hero.loadout.r(s)["element"]
			var ramp = I._hud["element_ramp"].get(el) if el != "phys" else null
			var at: Vector2 = I._nums[s] + Vector2(0, roundf((a.size.y - 7.0 * hit_n - 21.0) / 2.0))
			var now := _hit_now(s)
			S.text(I, at, now[0], now[1] if now[1] != null else (Color(ramp[3]) if ramp != null else Color.WHITE), hit_n, "r")
			S.text(I, at + Vector2(0, 7.0 * hit_n + 7.0), str(I._pace(s)[0]), S.DIM, S.LOW, "r")
	_hits_at = Engine.get_process_frames()
	for q in shut:
		_shut(q[0], q[1])
	for c in I._slots:
		_socket(c, blink, first)
	if not I._ring.is_empty():
		_ring(blink)
	var y: float = I._rows_end + 12.0
	for ln in _coach_lines():
		S.text(I, Vector2(x0 + (x1 - x0) / 2.0, y), ln, S.CYAN, S.LINE, "c")
		y += S.STEP + 1.0


func _sign(a: Rect2, on: bool, def: Dictionary, mod := Color.WHITE) -> void:
	HudAnew.ability(I, str(def["icon"]), Vector2(a.get_center().x if over else a.position.x + _in() / 2.0 + 1.0, S.face(a, on).get_center().y), I._hud["pics"], I._hud_tex,
		S.LINE > 2 or sign_large, not sign_large and S.LINE == 2, mod)


## A move not his yet: its slab dark in its place, and the level it comes at.
func _shut(a: Rect2, s: int) -> void:
	S.slab(I, a, false, "dead")
	var def: Dictionary = I._skill(s)
	_sign(a, false, def, Color(1, 1, 1, 0.35))
	_two_lines(a, false, str(def["name"]).to_upper(), "LEVEL %d" % int(Words.data()["moveOpens"][s]), S.FAINT, how_n)


## A move's hit as it is written: another than a moment ago (a weapon put on, a word set), it counts over to the new one, cyan if it is more.
const HIT_COUNT := 0.45
const HIT_STAYS := 1.4
func _hit_now(s: int) -> Array:
	var hit: Array = I.hit_range(s)
	var was: Array = _hits_seen.get(s, [])
	# (the page just opened, or he another: nothing has changed before anybody's eyes)
	if was.is_empty() or Engine.get_process_frames() - _hits_at > 3 or was[5] != I.hero.loadout.id(s):
		was = [hit[0], hit[1], hit[0], hit[1], HIT_STAYS, I.hero.loadout.id(s)]
	elif was[0] != hit[0] or was[1] != hit[1]:
		was = [hit[0], hit[1], was[0], was[1], 0.0, was[5]]
	_hits_seen[s] = was
	if was[4] >= HIT_STAYS:
		return [_hit(s), null]
	was[4] += I._dt
	var e := clampf(was[4] / HIT_COUNT, 0.0, 1.0)
	var lo := roundi(lerpf(was[2], was[0], e))
	var hi := roundi(lerpf(was[3], was[1], e))
	return [("%d" % lo) if lo == hi else "%d-%d" % [lo, hi], S.CYAN if was[0] + was[1] > was[2] + was[3] else S.DIM]


## A slab's two lines of letters beside its sign, in the middle of its face.
func _two_lines(a: Rect2, on: bool, top: String, low: String, c: Color, n: int) -> void:
	if over:
		var x := x0 + S.text(I, Vector2(x0, a.position.y - 7.0 * name_n - 5.0), top, c, name_n) + 16.0
		S.text(I, Vector2(x, a.position.y - 7.0 * name_n - 5.0), low, S.DIM, name_n)
		return
	var face := S.face(a, on)
	var gap := 5.0
	var y := roundf(face.position.y + (face.size.y - 7.0 * name_n - gap - 7.0 * n) / 2.0)
	S.text(I, Vector2(a.position.x + _in(), y), top, c, name_n)
	S.text(I, Vector2(a.position.x + _in(), y + 7.0 * name_n + gap), low, S.DIM, n)


func _socket(c: Dictionary, blink: bool, first: bool) -> void:
	var r: Rect2 = c["r"]
	var ok: bool = I._word != "" and I.place_problem(c["i"], c["side"], c["k"], I._word) == ""
	var hot: bool = r.has_point(I._mouse)
	var o: Dictionary = I._over
	var over: bool = not o.is_empty() and o["kind"] == "slot" and o["i"] == c["i"] and o["side"] == c["side"] and o["k"] == c["k"]
	var z := 48.0 if r.size.x >= 50.0 else 36.0
	var lit: Color = S.CYAN if blink else Color("#22a8c0")
	if ok and over:
		S.slot(I, r, Color.WHITE)
		stone(I._word, r.get_center(), z)
	elif c["word"] != null:
		var looked: bool = I._look != null and I._look == [c["i"], c["side"], c["k"]]
		S.slot(I, r, lit if ok else (S.CYAN if looked or I._focus == c["i"] else (S.LIT2 if hot else S.RIM)))
		stone(c["word"], r.get_center(), z)
	else:
		var wanted: bool = first and c["i"] == 0 and c["side"] == "front" and c["k"] == 0
		var fresh: bool = Words.SLOT_MOMENT_LOOK and I.main != null and I.main.slot_fresh.has("%d:%s:%d" % [c["i"], c["side"], c["k"]])
		if fresh:
			I._fresh_glow(r)
		S.slot(I, r, lit if ok else (I._fresh_edge() if fresh else (S.DIM if wanted or hot else S.RIM)), (Color("#12506a") if blink else Color("#0f3654")) if ok or fresh else S.INK)
		S.plus(I, r.get_center() + (Vector2(0, 8) if fresh else Vector2.ZERO), S.CYAN if ok or fresh else S.LIT2)
		if fresh:
			S.text(I, Vector2(r.get_center().x, r.position.y + 5.0), "NEW", S.CYAN, S.LOW, "c")


func _ring(blink: bool) -> void:
	var it = I._ring["it"]
	var hd: Dictionary = it["hold"]
	var r: Rect2 = I._ring["slot"]
	var ok: bool = I._word != "" and I.hero.rings.load_problem(it, I._word) == ""
	S.slot(I, r, (S.CYAN if blink else Color("#22a8c0")) if ok else S.RIM)
	if int(hd["n"]) > 0:
		stone(str(hd["w"]), r.get_center(), 48.0 if r.size.x >= 50.0 else 36.0)
		S.text(I, r.end - Vector2(3, 18), "x%d" % int(hd["n"]), Color.WHITE, S.LOW, "r", true)
	else:
		S.plus(I, r.get_center(), S.CYAN if ok else S.LIT2)
	var a: Rect2 = I._ring["plate"]
	var on: bool = I._focus == 3
	S.slab(I, a, on, "slate", a.has_point(I._mouse))
	thing(str(it["icon"]), Rect2(Vector2(a.get_center().x - 25.0 if over else a.position.x + 3.0, a.position.y + 1.0), Vector2(minf(50.0, _in() - 6.0), a.size.y - 6)))
	var grows: String = str(I.HoldRings.ATTR_NAME[I.HoldRings.RINGS[str(it["unique"])]["attr"]]).to_upper()
	if not over and S.width("RING  " + grows, S.LOW) > a.size.x - _in() - 7.0:
		grows = grows.substr(0, 3)
	_two_lines(a, on, str(I.HoldRings.move_of(it)["verb"]), "RING  " + grows, S.CYAN, S.LOW)
	var bn := S.LINE if I._ring["buttons"].all(func(b): return S.width(b[2]) <= b[0].size.x - 8.0) else S.LOW
	for b in I._ring["buttons"]:
		S.button(I, b[0], b[2], false, "slate", b[0].has_point(I._mouse), bn)


## Whether the chosen move's card stands open: always in his own inventory, while nothing else is read there; beside a service only once a
## move has been pressed, for it lies over the service's half (as a piece's card does).
func reads_attack() -> bool:
	if I._page != "attacks" or I._rb_on != "" or not I._picked.is_empty() or I._reading() != "" or not I._hover.is_empty() and I._hover["item"] != null and not I._fingers():
		return false
	return I._read_on or I.shop == "" and I.altar < 0 and I.wsmith == "" and I.svc == ""


## THE CHOSEN MOVE, READ: its whole name in its words' colours, its hit, what it does, what each word on it does; on a card over the game's
## half where a piece's stands and made like one, no wider than it must be to have all of it. Were there ever more than the whole half takes
## (two melds in front and two behind), the air between goes first, then what the last words do, whole, never a sentence cut: a word pressed
## says its own.
func attack_card(blink: bool) -> void:
	I._read_r = Rect2()
	# (A LESSON UP: what the word does is told there, word_lesson.gd)
	if not reads_attack() or I.main != null and I.main.lesson_now() != null:
		return
	var ring: bool = I._focus == 3 and not I._ring.is_empty()
	var s := clampi(I._focus, 0, 2)
	if not ring and not Words.move_open(s, I.loot.level):
		s = 0
	var buttons: Array = []
	var choices: Array = [] if ring else I.hero.move_choices(s)
	if choices.size() > 1:
		var nxt: String = choices[(choices.find(I.hero.loadout.id(s)) + 1) % choices.size()]
		buttons = [["CHANGE TO %s" % str(Words.skill(nxt)["name"]).to_upper(), "change_on"]]
	var room: float = I._vh() - 24.0 - (S.TALL + 12.0 if not buttons.is_empty() else 0.0) - 36.0
	I._sl = true
	var w := 0.0
	var rows: Array = []
	var high := func() -> float: return rows.reduce(func(a, r): return a + I._row_h(r), 0.0)
	for k in [CARD_W, S.u(560.0), S.u(640.0), g1 - g0]:
		w = minf(maxf(k, CARD_W), g1 - g0)
		rows.assign(_ring_rows(w - 36.0) if ring else _attack_rows(s, w - 36.0))
		if high.call() <= room:
			break
	if high.call() > room:
		for r in rows:
			if r.has("gap"):
				r["gap"] = 3.0
	while high.call() > room and rows.size() > 4:
		while not rows.pop_back().has("gap"):
			pass
	card(rows, buttons, null, w, w - 36.0, blink, I._page_y)
	I._read_r = I._bt_card
	I._sl = false


func _attack_rows(s: int, inner: float) -> Array:
	var hero = I.hero
	var move: Dictionary = hero.loadout.r(s)
	var rows: Array = []
	for ln in I._name_lines(I._name_parts(s, hero.loadout.front[s], hero.loadout.behind[s]), inner, I.NORMAL):
		rows.append({"parts": ln, "px": I.NORMAL})
	rows.append({"gap": 6.0})
	var hits: Array = I.hit_range(s)
	var el: String = "" if move["element"] == "phys" else str(move["element"]) + " "
	var pace: String = I._pace(s)[1]
	var tt: Dictionary = I.AttrTint.of(hero, I.loot, s)
	var tint: Array = [tt["hit"]] if hits[0] == hits[1] else [tt["hit"], tt["hit"]]
	if pace != "":
		tint.append(tt["pace"])
	_say_in(rows, "%s %sdamage a hit%s." % [("%d" % hits[0]) if hits[0] == hits[1] else ("%d to %d" % hits), el, (", " + pace) if pace != "" else ""], Color.WHITE, tint, inner)
	for i in move["lines"].size():
		rows.append({"gap": 8.0})
		_say_in(rows, str(move["lines"][i]), S.DIM if i == 0 else S.TEXT, tt["lines"][i] if i < tt["lines"].size() else [], inner)
	return rows


## A sentence in rows of its own, its numbers in the colours of what they grow with.
func _say_in(rows: Array, line: String, c: Color, tint: Array, inner: float) -> void:
	var nth := 0
	for p in I._wrap(line, inner, I.SMALL):
		rows.append({"t": p, "c": c, "px": I.SMALL, "tint": tint, "nth": nth})
		nth += I.AttrTint.pieces(p, tint, nth)[1]


## THE RING's row, read (inventory.gd _ring_read, the same words).
func _ring_rows(inner: float) -> Array:
	var it = I._ring["it"]
	var hd: Dictionary = it["hold"]
	var mv: Dictionary = I.HoldRings.move_of(it)
	var rows: Array = []
	if int(hd["n"]) <= 0:
		rows = [{"t": str(mv["verb"]), "c": S.CYAN, "px": I.NORMAL}, {"gap": 6.0}]
		I._lines(rows, str(mv["desc"]), S.DIM, I.SMALL, inner)
		rows.append({"gap": 8.0})
		I._lines(rows, "The ring is empty. Load a word, and your HOLD attack becomes the ring's attack with the word's effect. With no word loaded, HOLD uses your own attack.", S.TEXT, I.SMALL, inner)
		return rows
	var hw: String = str(hd["w"])
	var hero = I.hero
	var got: Array = hero.rings.with_word(str(mv["id"]), hw, func(): return [hero.loadout.r(1).duplicate(true), hero.hit_span(1)])
	var rr: Dictionary = got[0]
	var hits: Array = got[1]
	var parts: Array = [{"text": str(mv["verb"]), "color": S.CYAN, "small": false}, {"text": "of", "color": S.DIM, "small": true},
		{"text": I._form(hw, "behind"), "color": S.named(I.loot.word_color(hw)), "small": false}]
	for ln in I._name_lines(parts, inner, I.NORMAL):
		rows.append({"parts": ln, "px": I.NORMAL})
	rows.append({"gap": 6.0})
	var el: String = "" if rr["element"] == null or str(rr["element"]) == "phys" else str(rr["element"]) + " "
	I._lines(rows, "%s %sdamage a hit. The ring holds %d words." % [("%d" % hits[0]) if hits[0] == hits[1] else ("%d to %d" % hits), el, int(hd["n"])], Color.WHITE, I.SMALL, inner)
	for i in rr["lines"].size():
		rows.append({"gap": 8.0})
		I._lines(rows, str(rr["lines"][i]), S.DIM if i == 0 else S.TEXT, I.SMALL, inner)
	return rows


# --- STATS ---

func stats() -> void:
	var s: Dictionary = I.hero.stats
	var y: float = I._page_y + 4.0
	var end: float = I._strip_y - 6.0
	var w := x1 - x0
	# his three attributes and his level, how far to the next under them
	var cw := floorf(w / 4.0)
	var i := 0
	# (the three by their whole names where every one has room, else all by their first letters)
	var whole: bool = ["str", "dex", "int"].all(func(a): return S.width(I.ATTR_NAME[a]) <= cw - 6.0)
	for a in ["str", "dex", "int", ""]:
		var x := x0 + cw * i + cw / 2.0
		var nm: String = "LEVEL" if a == "" else (I.ATTR_NAME[a] if whole else I.ATTR_NAME[a].substr(0, 3))
		S.text(I, Vector2(x, y), nm, I.ATTR_COLOR[a] if a != "" else S.DIM, S.fit("LEVEL", cw - 6.0, [S.LINE, S.LOW]), "c")
		S.text(I, Vector2(x, y + S.STEP + 2.0), "%d" % (roundi(s[a]) if a != "" else I.loot.level), Color.WHITE, S.HEAD, "c")
		i += 1
	y += S.STEP + 2.0 + 7.0 * S.HEAD + 14.0
	S.slot(I, Rect2(x0, y, w, 12.0))
	I.draw_rect(Rect2(x0 + 3, y + 3, roundf((w - 6.0) * clampf(I.loot.xp / maxf(1.0, I.loot.xp_to_next(I.loot.level)), 0.0, 1.0)), 6), S.CYAN)
	y += 28.0
	# what the elements do to him, a sign each
	var res := [["fire", "res_fire"], ["frost", "res_frost"], ["lightning", "res_light"], ["poison", "res_poison"]]
	var ry := end - 56.0
	var stop: int = roundi(I.hero.armour_cut() * 100.0) if I.hero.has_method("armour_cut") else 0
	var armor := float(s.get("armor", 0.0))
	var hero = I.hero
	var left := [["LIFE", "%d / %d" % [ceili(hero.life), roundi(hero.max_life)]], ["LIFE A SECOND", "%.1f" % s.get("life_regen", 0.0)],
		["ARMOUR", ("%d (%d%%)" % [roundi(armor), stop]) if armor > 0.0 else "0"]]
	if I.loot.DEFENCE_LAYERS:
		left.append(["DODGE", ("%d (%d%%)" % [roundi(s.get("dodge", 0.0)), roundi(hero.dodge_chance() * 100.0)]) if s.get("dodge", 0.0) > 0.0 else "0"])
		left.append(["BARRIER", "%d / %d" % [ceili(hero.barrier), roundi(hero.max_barrier)]])
	left.append(["POTIONS", "%d" % I.loot.potions])
	var mana: bool = hero.loadout.limit == "mana"
	var right := [["WEAPON DAMAGE", "%d-%d" % [roundi(s["dmg_min"]), roundi(s["dmg_max"])]], ["ATTACKS A SECOND", "%.2f" % s["aps"]],
		["CRITICAL CHANCE", "%.1f%%" % s["crit_chance"]], ["CRITICAL DAMAGE", "+%d%%" % roundi(s.get("crit_mult", 0.0))]]
	if mana:
		right.append(["MANA", "%d / %d" % [floori(hero.mana), roundi(hero.max_mana)]])
		right.append(["MANA A SECOND", "%.1f" % hero.mana_regen])
	if float(s.get("cdr", 0.0)) > 0.0:
		right.append(["MANA COST" if mana else "COOLDOWNS", "-%d%%" % roundi(float(s["cdr"]) * 100.0)])
	if float(s.get("area", 1.0)) != 1.0:
		right.append(["AREA", "+%d%%" % roundi((float(s["area"]) - 1.0) * 100.0)])
	if float(s.get("move_speed", 0.0)) != 0.0:
		right.append(["MOVE SPEED", "+%d%%" % roundi(float(s["move_speed"]))])
	# (side by side, each side as wide as its longest line; what they are called in one size and what they come to in one size: large where every line has room so; one
	# under the other where the panel is narrow and tall)
	var need := func(list: Array, a: int, b: int) -> float: return list.reduce(func(m, q): return maxf(m, S.width(q[0], a) + S.width(q[1], b)), 0.0) + 14.0
	var under_head := S.STEP + 12.0
	var free: float = ry - 10.0 - y - under_head
	var under := false
	var ln := S.LOW
	var vn := S.LOW
	var wl := 0.0
	for k in [[S.LINE, S.LINE, false], [S.LINE, S.LINE, true], [S.LOW, S.LINE, false], [S.LOW, S.LINE, true], [S.LOW, S.LOW, false], [S.LOW, S.LOW, true]]:
		ln = k[0]
		vn = k[1]
		under = k[2]
		var nl: float = need.call(left, ln, vn)
		var nr: float = need.call(right, ln, vn)
		if under and maxf(nl, nr) <= w and floorf(free / (left.size() + right.size() + 2)) >= 7.0 * vn + 5.0:
			break
		if not under and nl + nr + 18.0 <= w and floorf(free / maxi(left.size(), right.size())) >= 7.0 * vn + 5.0:
			wl = floorf(clampf((w - 18.0) / 2.0, nl, w - 18.0 - nr))
			break
	if not under and wl <= 0.0:
		wl = floorf((w - 18.0) / 2.0)
	var wr := w if under else w - 18.0 - wl
	var lines: int = left.size() + right.size() + 2 if under else maxi(left.size(), right.size())
	var pitch := clampf(floorf(free / lines), 7.0 * vn + 3.0, S.STEP + 18.0)
	for b in [[x0, "DEFENCE", left, y, w if under else wl], [x0 if under else x0 + wl + 18.0, "ATTACK", right, y + (left.size() + 1) * pitch + 14.0 if under else y, wr]]:
		S.text(I, Vector2(b[0], b[3]), b[1], S.CYAN)
		I.draw_rect(Rect2(b[0], b[3] + S.STEP, b[4], 2), S.EDGE)
		var yy: float = b[3] + under_head
		for q in b[2]:
			if yy + 7.0 * vn > ry - 4.0:
				break
			S.text(I, Vector2(b[0] + b[4], yy), q[1], Color.WHITE, vn, "r")
			S.text(I, Vector2(b[0], yy + (7.0 * (vn - ln)) / 2.0), q[0], S.DIM, ln)
			yy += pitch
	# (under the lists, with air, not at the page's foot by themselves)
	ry = minf(ry, y + under_head + lines * pitch + 24.0)
	var rn := S.LINE
	for k in 4:
		var x := x0 + cw * k
		stone(res[k][0], Vector2(x + (18.0 if S.LINE == 2 else 28.0), ry + 26.0), 36.0 if S.LINE == 2 else 48.0)
		S.text(I, Vector2(x + (44.0 if S.LINE == 2 else 58.0), ry + 26.0 - 3.5 * rn), "%d%%" % roundi(s.get(res[k][1], 0.0)), S.named(I.loot.word_color(res[k][0])), rn)


# --- over the game's half ---

## What stands over the game's half on the GEAR page when nothing is read there: a level's +5 to place, his numbers as they change, the Pack
## Collar's companions.
func beside() -> void:
	if I.main != null and I.main.lesson_now() != null:
		return
	if I._page != "gear" or I.shop != "" or I.altar >= 0 or I.wsmith != "" or I.svc != "" or I._rb_on != "" or not I._picked.is_empty() or I._reading() != "":
		return
	var w := minf(S.u(560.0), g1 - g0)
	var x := g1 - w
	if I.loot.points > 0 and I._lv_tick.is_empty():
		_levelup(x, w)
	elif not I._lv_tick.is_empty():
		_ticking(x, w)
	var pets: Array = I._collar_kinds()
	if not pets.is_empty() and I.loot.points <= 0:
		var rh := S.TALL + 8.0
		var h := S.CAP + 28.0 + ceilf(pets.size() / 2.0) * rh
		var r := Rect2(x, I._vh() - h - 12.0, w, h)
		S.panel(I, r)
		S.text(I, r.position + Vector2(16, 13), "PACK COLLAR", S.DIM)
		var now: String = I.main._companions.collar_pick()
		var bw := floorf((w - 34.0) / 2.0)
		for i in pets.size():
			var br := Rect2(x + 14.0 + (i % 2) * (bw + 6.0), r.position.y + S.CAP + 22.0 + floorf(i / 2.0) * rh, bw, S.TALL)
			S.button(I, br, str(I.main._companions.D["info"][pets[i]]["name"]).to_upper(), pets[i] == now, "slate", br.has_point(I._mouse))
			I._hits.append([br, "collar", pets[i], null])


func _levelup(x: float, w: float) -> void:
	var by: Dictionary = I._lv_changes()
	I._sl = true
	var blocks: Array = []
	var step := S.STEP + 1.0
	var h := S.CAP + 30.0
	for a in ["str", "dex", "int"]:
		var ls: Array = I._lv_lines(a, by[a], w - 56.0)
		blocks.append([a, ls])
		h += maxf(S.CAP + 28.0 + ls.size() * step, S.TALL) + 8.0
	h += 8.0
	var r := Rect2(x, maxf(8.0, (I._vh() - h) / 2.0), w, h)
	S.panel(I, r)
	S.text(I, r.position + Vector2(18, 16), "CHOOSE AN ATTRIBUTE", S.CYAN)
	if I.loot.points > 1:
		S.text(I, Vector2(r.end.x - 34.0, r.position.y + 16.0), "x%d" % I.loot.points, S.TEXT, S.LINE, "r")
	var y := r.position.y + S.CAP + 30.0
	for b in blocks:
		var br := Rect2(x + 14.0, y, w - 28.0, maxf(S.CAP + 28.0 + b[1].size() * step, S.TALL))
		S.slab(I, br, false, "slate", br.has_point(I._mouse))
		S.text(I, br.position + Vector2(14, 10), "+5 " + I.ATTR_NAME[b[0]], I.ATTR_COLOR[b[0]])
		var ly := br.position.y + S.CAP + 18.0
		for l in b[1]:
			if l[0] == "text":
				S.text(I, Vector2(br.position.x + 14.0, ly), l[1], l[2])
			else:
				var ix := br.position.x + 14.0
				for c in l[1]:
					ix = I._lv_item(c, ix, ly) + 10.0
			ly += step
		I._hits.append([br, "attr", b[0], null])
		y = br.end.y + 8.0
	I._sl = false


func _ticking(x: float, w: float) -> void:
	var t: Dictionary = I._lv_tick
	var rows: Array = []
	for k in t["before"]:
		# (his hit, its least and its most, counts up with the rest)
		if k == "hit" and I._lv_places(t["before"][k], t["after"][k]) >= 0:
			rows.append([I.LV_NAME[k], k, t["before"][k], t["after"][k]])
		if not t["after"].has(k) or t["before"][k] is Array:
			continue
		var b := float(t["before"][k])
		var f := float(t["after"][k])
		if absf(f - b) > 0.0001:
			rows.append([I.LV_NAME.get(k, str(k).to_upper()), k, b, f])
	if rows.is_empty():
		return
	var step := S.STEP + 7.0
	var h := 26.0 + rows.size() * step
	var r := Rect2(x, (I._vh() - h) / 2.0, w, h)
	S.panel(I, r)
	var e := 1.0 - pow(1.0 - clampf(float(t["t"]) / I.LV_COUNT, 0.0, 1.0), 2.0)
	for i in rows.size():
		var q: Array = rows[i]
		var y := r.position.y + 17.0 + i * step
		S.text(I, Vector2(x + 18.0, y), q[0], S.DIM)
		if q[1] == "hit":
			var at := [lerpf(q[2][0], q[3][0], e), lerpf(q[2][1], q[3][1], e)]
			S.text(I, Vector2(r.end.x - 34.0, y), I._lv_fmt("hit", at, I._lv_places(q[2], q[3])), S.CYAN, S.LINE, "r")
			continue
		var fine: bool = I._lv_fmt(q[1], q[2]) == I._lv_fmt(q[1], q[3])
		var vw := S.text(I, Vector2(r.end.x - 34.0, y), I._lv_fmt(q[1], lerpf(q[2], q[3], e), fine), S.CYAN, S.LINE, "r")
		S.text(I, Vector2(r.end.x - 44.0 - vw, y), I._lv_gain(q[1], q[3] - q[2], fine), S.CYAN, S.LOW, "r")


## What is being read (inventory.gd _draw_reading's rows), on a card over the game's half, its buttons a thumb high at its foot.
## (`from`: how far down it begins, where it is about no one thing)
func card(rows: Array, buttons: Array, about, w: float, inner: float, blink: bool, from := -1.0) -> void:
	var foot := S.TALL + 12.0 if not buttons.is_empty() else 0.0
	var room: float = I._vh() - 24.0
	var tall := 0.0
	for r in rows:
		tall += I._row_h(r)
	var h := 22.0 + tall + foot + 14.0
	# (more than the height takes: its rows closer, the last left off whole)
	while h > room and rows.size() > 1:
		h -= I._row_h(rows.pop_back())
	var x := g1 - w
	var mid: float = about.get_center().y if about != null else I._vh() / 2.0
	# (THE FIRST BURN SHOWN: its line stands under the buttons, burn_lesson.gd)
	var under: float = I.main.burn_lesson.under() if I.main != null and I.main.burn_lesson != null else 0.0
	var y := clampf(roundf(mid - h / 2.0) if from < 0.0 else from, 10.0, maxf(10.0, I._vh() - h - 12.0 - under))
	if I._tall():
		y = maxf(8.0, I.size.y - I._ph() - h - 10.0)
	var box := Rect2(x, y, w, h)
	S.panel(I, box, from < 0.0)
	I._bt_card = box
	var ty := y + 20.0
	for r in rows:
		if r.has("parts"):
			I._draw_name(r["parts"], x + 18.0, ty, r["px"])
		elif r.has("tint"):
			I._top_tinted(Vector2(x + 18.0, ty), r["t"], r["px"], r["c"], r["tint"], int(r["nth"]))
		elif r.has("t"):
			I._top(Vector2(x + 18.0, ty), r["t"], r["px"], r["c"])
		if r.get("could", false):
			var rr := Rect2(x + 18.0, ty, inner, I._row_h(r))
			I._bt_could = rr if not I._bt_could.has_area() else I._bt_could.merge(rr)
		ty += I._row_h(r)
	var bw := floorf((inner - 8.0 * (buttons.size() - 1)) / maxf(1.0, buttons.size()))
	for i in buttons.size():
		var b: Array = buttons[i]
		var br := Rect2(x + 18.0 + i * (bw + 8.0), box.end.y - 14.0 - S.TALL, bw, S.TALL)
		var pink: bool = b[1] == "yes" or (b[1] == "ws_to_meld" and I._ws_problem(I._word) == "")
		S.button(I, br, b[0], false, "pink" if pink else "slate", pink and blink)
		I._card_buttons.append([br, b[1]])


# --- a thing's card ---

var CARD_W := 330.0
var CARD_TWO := 270.0
## (set while two cards stand side by side: both narrower, in the smaller letters)
var _two := false
var _two_w := CARD_TWO
## (for the check: how high the picked thing's card is, and where its lowest button ends)
var cmp_h := 0.0
var cmp_foot := 0.0


## `rows` as inventory.gd `_card` makes them: [text, colour, small, the line its numbers are read from]. Returns its height.
func piece_card(it: Dictionary, rows: Array, at: Vector2, fixed: bool, measure: bool, vs) -> float:
	var w := _two_w if _two else CARD_W
	var n := S.LOW if _two else S.LINE
	var room: float = I.size.y - 24.0 - (2.0 * S.TALL + 26.0 if fixed else 0.0)
	var lines: Array = []
	var h := 0.0
	for pass_n in 2:
		lines = []
		h = 20.0
		for i in rows.size():
			var r: Array = rows[i]
			var first := true
			for part in S.wrap(str(r[0]), w - 34.0 - (14.0 if vs != null else 0.0), n):
				lines.append([part, r[1], str(r[3]) if first and r.size() > 3 else "", i == 0])
				first = false
			if i == 1:
				h += 6.0
		h += lines.size() * (7.0 * n + 5.0) + 10.0
		if h <= room or n == S.LOW:
			break
		n = S.LOW
	if measure:
		return h
	var p := at
	if not fixed:
		p = at + Vector2(16, 0) if at.x < I.size.x / 2.0 else at - Vector2(w + 16.0, 0)
		p.x = clampf(p.x, 8.0, I.size.x - w - 8.0)
		p.y = clampf(p.y, 8.0, maxf(8.0, I.size.y - h - 8.0))
	var c: Color = S.RARITY[clampi(int(it["rarity"]), 0, 3)]
	S.cut(I, Rect2(p, Vector2(w, h)), c, 10.0)
	S.cut(I, Rect2(p + Vector2(2, 2), Vector2(w - 4.0, h - 4.0)), S.NIGHT, 9.0)
	var mine := {}
	var his := {}
	if vs != null:
		mine = I._gb_sums([it])
		his = I._gb_sums(vs)
	var y := p.y + 16.0
	var line := 0
	for l in lines:
		if not l[3] and line == 0:
			line = 1
		S.text(I, Vector2(p.x + 17.0, y), l[0], l[1], n)
		if vs != null and l[2] != "":
			var lk: String = I._gb_line(l[2])[0]
			var d: float = float(mine.get(lk, 0.0)) - float(his.get(lk, 0.0))
			if lk != "" and absf(d) > 0.005:
				I._gb_arrow(Vector2(p.x + w - 24.0, y + 2.0), d > 0.0, S.CYAN if d > 0.0 else S.DIM)
		y += 7.0 * n + 5.0
	return h


## The thing picked with a finger: its card over the game's half beside its slot, under it what may be done, each a thumb high.
func picked(it: Dictionary, r: Rect2) -> void:
	if not is_same(I._gb_for, it):
		I._gb_for = it
		I._gb_view = ""
		I._gb_ring = ""
	var cmp: bool = I._gb_view == "compare"
	_two = cmp
	var w := CARD_TWO if cmp else CARD_W
	var rows: Array = I._gb_rows()
	var gap := 8.0
	var foot := rows.size() * (S.TALL + gap)
	var gx1: float = I._to_screen(Vector2(g1, 0)).x if not I._tall() else I.size.x - 10.0
	var gx0: float = I._to_screen(Vector2(g0, 0)).x if not I._tall() else 10.0
	# (side by side it is measured as it is drawn, its marks' room taken off: it was measured without, and its last lines lay under EQUIP. A long one that would still reach
	# there is given the width there is)
	var worn: Dictionary = I._gb_worn(it) if cmp else {}
	var top := (S.TALL + 10.0 if worn.get("tabs", false) else S.STEP + 6.0) if cmp else 0.0
	_two_w = w
	var h: float = I._card(it, Vector2.ZERO, true, true, worn.get("pieces"))
	if cmp and h > I.size.y - foot - top - 16.0:
		w = clampf(floorf((gx1 - gx0 - 12.0) / 2.0), CARD_TWO, CARD_W)
		_two_w = w
		h = I._card(it, Vector2.ZERO, true, true, worn.get("pieces"))
	# (over the game's half, against the panel; at a vendor's, over his half too)
	var p := Vector2(maxf(gx0, gx1 - w), clampf(r.position.y - 40.0, 8.0, maxf(8.0, I.size.y - h - foot - 8.0)))
	if cmp:
		# (EQUIPPED, or the two tabs, stand over his own card: only that one keeps their room; the longest takes all the height there is)
		p.y = clampf(p.y, 8.0 + top, maxf(8.0 + top, I.size.y - h - foot - 8.0))
		if p.y + h + foot - 2.0 > I.size.y:
			p.y = maxf(4.0, I.size.y - h - foot + 1.0)
		_beside_card(Vector2(maxf(4.0, p.x - w - 8.0), maxf(p.y, 8.0 + top)), w, worn, top)
	I._card(it, p, true, false, worn.get("pieces") if cmp else null)
	var y := p.y + h + 6.0
	for q in rows:
		for b in q:
			var half := floorf((w - 6.0) / 2.0)
			var br := Rect2(p.x if int(b[3]) <= 0 else p.x + w - half, y, w if int(b[3]) < 0 else half, S.TALL)
			var no: bool = b[1] == "pick_do" and I._pick_blocked()
			S.button(I, br, b[0], false, "dead" if no else ("pink" if b[2] else "slate"), not no and br.has_point(I._to_screen(I._mouse)))
			I._gb_hit(br, b[1])
		y += S.TALL + gap
	_two = false
	cmp_h = h
	cmp_foot = y - gap


## What he has on there, beside it: EQUIPPED over it, or a ring's two tabs.
func _beside_card(q: Vector2, w: float, worn: Dictionary, top: float) -> void:
	var ps: Array = worn["pieces"]
	if worn.get("tabs", false):
		var tw := floorf((w - 6.0) / 2.0)
		for k in 2:
			var tr := Rect2(q.x + k * (tw + 6.0), q.y - top + 2.0, tw, S.TALL)
			S.button(I, tr, ["LEFT RING", "RIGHT RING"][k], I._gb_ring == "ring%d" % (k + 1))
			I._gb_hit(tr, "gb_ring%d" % (k + 1))
	elif not ps.is_empty():
		S.text(I, q - Vector2(-4, S.STEP + 3.0), "EQUIPPED" if ps.size() == 1 else "BOTH ITEMS COME OFF", S.TEXT, S.LINE, "l", true)
	if ps.is_empty():
		var box := Rect2(q, Vector2(w, 86))
		S.panel(I, box, false)
		var c := Rect2(q + Vector2(10, 10), Vector2(66, 66))
		S.slot(I, c)
		thing(I.ghost(str(worn["slot"])), c, 0.3)
		S.text(I, Vector2(c.end.x + 14.0, q.y + 43.0 - S.CAP / 2.0), "No gear equipped", S.DIM)
		if worn.get("note", "") != "":
			var ls: Array = S.wrap(worn["note"], w, S.LINE)
			for i in ls.size():
				S.text(I, Vector2(q.x + 4.0, box.end.y + 10.0 + i * S.STEP), ls[i], S.BAD, S.LINE, "l", true)
		return
	var y := q.y
	for g in ps:
		y += I._card(g, Vector2(q.x, minf(y, maxf(8.0, I.size.y - I._card(g, Vector2.ZERO, true, true) - 8.0))), true) + 6.0


## A word has just been set: the move's new name, large, across the screen over its line.
func flash() -> void:
	var s: int = I._flash["skill"]
	var parts: Array = I._name_parts(s, I.hero.loadout.front[s], I.hero.loadout.behind[s]).map(func(p): return [str(p["text"]).to_upper(), p["color"]])
	var n := S.LOW
	for q in [S.BIG, S.HEAD, S.LINE]:
		if S.pieces(null, Vector2.ZERO, parts, q) <= I.size.x - 60.0:
			n = q
			break
	var k: float = I._flash["t"]
	var band := 7.0 * n + 32.0
	var y0: float = I._plates[s].position.y if I._plates[s] != null else I._page_y
	var by := clampf(I._to_screen(Vector2(0, y0)).y + 35.0 - band / 2.0, 8.0, I.size.y - band - 8.0)
	var a := 0.94 if k < 0.8 else maxf(0.0, 0.94 * (1.0 - (k - 0.8) / 0.3))
	I.draw_rect(Rect2(0, by, I.size.x, band), Color(Color.WHITE if k < 0.12 else S.INK, a))
	S.tell("cover", I, Rect2(0, by, I.size.x, band))
	var c: Color = I.loot.word_color(I._flash["word"])
	for y in [by, by + band - 4.0]:
		I.draw_rect(Rect2(0, y, I.size.x, 4), Color(c, a))
	if k >= 0.12:
		S.pieces(I, Vector2(I.size.x / 2.0, by + 16.0 + roundf(maxf(0.0, 0.25 - k) * 40.0)), parts.map(func(p): return [p[0], Color(p[1], a)]), n, "c")


## A line of refusal: over the game's half, at its foot; at a service, on the panel over his words.
func note() -> void:
	var service: bool = I.shop != "" or I.altar >= 0 or I.wsmith != "" or I.svc != "" or I._rb_on == "game"
	var ls: Array
	var r: Rect2
	if service or I._tall():
		ls = S.wrap(I._note, I._hw() - 60.0)
		r = Rect2(12.0, minf(I._strip_y, I._vh() - 20.0) - ls.size() * S.STEP - 24.0, I._hw() - 24.0, ls.size() * S.STEP + 19.0)
	else:
		ls = S.wrap(I._note, g1 - g0 - 40.0)
		var w := 0.0
		for l in ls:
			w = maxf(w, S.width(l))
		r = Rect2(g1 - w - 44.0, I._vh() - ls.size() * S.STEP - 32.0, w + 40.0, ls.size() * S.STEP + 19.0)
	S.panel(I, r, false, S.INK)
	for i in ls.size():
		S.text(I, Vector2(r.get_center().x, r.position.y + 12.0 + i * S.STEP), ls[i], S.BAD, S.LINE, "c")
