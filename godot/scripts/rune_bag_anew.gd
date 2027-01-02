## THE RUNE BAG, PAINTED ANEW (slate.gd ON: MENUS_ANEW): rune_bag.gd's half in the new look: the groups down its left as slabs, the search, the
## runes four across, each its stone and its name; a rune's card shows one of its three texts at a time, large, by three buttons. What it holds, how
## it is sorted, scrolled, held and dragged is rune_bag.gd's own; `hits` are laid here as there. (A third smaller with all letters and buttons: slate.gd.)
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Words := preload("res://scripts/words.gd")
const Book := preload("res://scripts/lexicon_book.gd")
const K := 2.0

var B  # rune_bag.gd
var ci: Control
var W := 632.0
var H := 585.0
var x0 := 40.0
var x1 := 620.0
var rail := 88.0
var row2 := 66.0
## (how high the search is, a rune's slab; a stone on one, a stone at the left)
var find := 40.0
var tile_h := 76.0
var big := 36.0
var wee := 24.0
## (which of a card's texts is shown: "front", "behind", "monster"; of which rune)
var side := "front"
var _of := ""


func _init(bag) -> void:
	B = bag
	ci = B.inv


## (its ground, its own place at nought)
var beyond := Rect2()


func top() -> float:
	return (row2 + find + 8.0 + (60.0 if B.group == "MELDS" and B.q == "" else 0.0)) / K


func _hit(r: Rect2, kind: String, arg = null) -> void:
	B.hits.append([Rect2(B.rect.position + r.position, r.size), kind, arg])


func _stone(w: String, mid: Vector2, z := 48.0, a := 1.0) -> void:
	B.inv._nu.stone(w, mid, z, Color(1, 1, 1, a))


func draw(r: Rect2, smith: bool) -> void:
	B.track()
	if smith != B.at_smith:
		B._dirty = true
	B.at_smith = smith
	B.hits = []
	var slide: float = B._ease((B._now - B.open_t) / 0.22) if not smith else 1.0
	var off := -(1.0 - slide) * r.size.x if r.position.x >= B.inv._hw() else (1.0 - slide) * r.size.x
	B.rect = Rect2(r.position + Vector2(off, 0), r.size)
	W = r.size.x
	H = r.size.y
	B._hh = floorf(H / K)
	var left_half: bool = r.position.x >= B.inv._hw()
	x0 = maxf(10.0, 40.0 - B.inv.offset_left) if left_half or B.inv._tall() else 14.0
	x1 = W - (10.0 if left_half and not B.inv._tall() else maxf(10.0, 40.0 + B.inv.offset_right))
	var fine := S.LINE == 2
	row2 = 10.0 + S.TALL + 12.0
	rail = 90.0 if fine else 98.0
	find = S.TALL - 6.0
	tile_h = 76.0 if fine else 96.0
	big = 36.0 if fine else 48.0
	wee = 24.0 if fine else 36.0
	var gx := x0 + rail + 8.0
	var gw := x1 - 16.0 - gx
	var cols := maxi(3 if gw > 270.0 else 2, int(floorf(gw / (88.0 if fine else 112.0))))
	# (no more of them side by side than leave the longest plain word its room: LIGHTNING, SPLITTING left theirs on a Pixel with a deep notch: --phone=2424x1080 --safe=200,0,200,0)
	while cols > 2 and floorf(gw / cols) - 4.0 < _word_room():
		cols -= 1
	var geo := [gx / K, tile_h / K + 2.0, 15.0, 24.0, row2 / K, cols, gw / K / cols]
	if geo != [B.GRID_X, B.TILE_H, B.HEAD_H, B.CHIP, B.HEAD_Y, B._cols, B._tile_w]:
		B._dirty = true
	B.GRID_X = geo[0]
	B.TILE_H = geo[1]
	B.HEAD_H = geo[2]
	B.CHIP = geo[3]
	B.HEAD_Y = geo[4]
	B._cols = geo[5]
	B._tile_w = geo[6]
	B._grid_r = (x1 - 16.0) / K
	if B._dirty:
		B._lay()
	B.scroll = clampf(B.scroll, 0.0, B._max())
	ci.draw_set_transform(B.inv._xf + B.rect.position)
	S.shift = B.rect.position
	# (its ground goes on under a phone's notch and home bar, to the screen's edges)
	var L: float = B.inv.offset_left if left_half or B.inv._tall() else 0.0
	var R: float = 0.0 if left_half and not B.inv._tall() else -B.inv.offset_right
	beyond = Rect2(-L, -B.inv.offset_top, W + L + R, H + B.inv.offset_top - B.inv.offset_bottom)
	ci.draw_rect(beyond, S.NIGHT)
	S.tell("cover", ci, beyond)
	if B.card == "":
		_grid(smith)
		_head(smith)
		_rail()
		if B.group == "MELDS" and B.q == "":
			_chips()
		_bar()
	else:
		_card()
	if left_half and not B.inv._tall():
		ci.draw_rect(Rect2(W - 2.0, 0, 2, H), S.EDGE)
	B._place_search(Rect2(gx / K, row2 / K, (x1 - gx) / K, find / K))
	ci.draw_set_transform(B.inv._xf)
	S.shift = Vector2.ZERO


func _grid(smith: bool) -> void:
	var t: float = B._top() * K
	var bot: float = B._bottom() * K
	var gx: float = B.GRID_X * K
	var tw: float = B._tile_w * K
	var th: float = B.TILE_H * K
	if B._items.is_empty():
		S.text(ci, Vector2((gx + x1) / 2.0, t + 60.0), "NO WORD FOUND" if B.q != "" else "YOU HOLD NO SPARE WORDS", S.DIM, S.LINE, "c")
	var partner = null
	if smith and B.inv._ms != null and B.inv._ms.anim.is_empty():
		if B.inv.meld_in[0] != null and B.inv.meld_in[1] == null:
			partner = B.inv.meld_in[0]
		elif B.inv.meld_in[0] == null and B.inv.meld_in[1] != null:
			partner = B.inv.meld_in[1]
	for it in B._items:
		var y: float = t + (float(it["y"]) - B.scroll) * K
		if y > bot or y + th < t:
			continue
		if it.has("head"):
			if y < t - 2.0 or y + 24.0 > bot:
				continue
			var w := S.text(ci, Vector2(gx, y + 6.0), it["head"], S.DIM, S.LOW)
			w += S.text(ci, Vector2(gx + w + 8.0, y + 6.0), str(it["count"]), S.FAINT, S.LOW) + 20.0
			ci.draw_rect(Rect2(gx + w, y + 12.0, x1 - 16.0 - gx - w, 2), S.EDGE)
			continue
		var r := Rect2(float(it["x"]) * K + 2.0, y + 2.0, tw - 4.0, th - 4.0)
		_tile(it["id"], r, partner)
		var vis := r.intersection(Rect2(0, t, W, bot - t))
		if vis.size.y > 8.0:
			_hit(vis, "tile", it["id"])
	# (what runs on past the grid's top and foot is covered again)
	for r in [Rect2(beyond.position, Vector2(beyond.size.x, t - beyond.position.y)), Rect2(beyond.position.x, bot, beyond.size.x, beyond.end.y - bot)]:
		ci.draw_rect(r, S.NIGHT)
		S.tell("cover", ci, r)


## (what a tile keeps free beside a name, both sides together; how wide a name is with its letters as near as they go: slate.gd snug)
const AIR := 6.0
static func _least(s: String) -> float:
	return S.width(s, S.LOW) - (S.LOW - 1.0) * (s.length() - 1)


## The room the longest plain word wants that is never broken in two (nine letters; PLUNDERING is).
static func _word_room() -> float:
	var most := 0.0
	for w in Words.data()["words"]:
		var q: Dictionary = Words.data()["words"][w]
		var s := str(q["name"]).to_upper()
		if str(q.get("kind", "")) in ["damage", "shape"] and s.length() <= 9 and not s.contains(" "):
			most = maxf(most, _least(s))
	return most + AIR


func _tile(w: String, r: Rect2, partner) -> void:
	var n: int = B.count(w)
	var sel: bool = B.inv._word == w and not B.at_smith
	var c: Color = B.inv.loot.word_color(w)
	var on_move: bool = n <= 0 and B.set_count(w) > 0
	var none := false
	var ask := false
	var lit := false
	if partner != null:
		var res := ""
		if B.inv._ws_problem(w) == "" and Words.meld_problem(partner, w) == "":
			res = Words.meld_of(partner, w)
		none = res == ""
		ask = res != "" and not B.inv._ms.known(res)
		lit = res != ""
	var d := S.slab(ci, r, sel, "dead" if none or on_move else "slate", lit)
	var mid := Vector2(r.get_center().x, r.position.y + big / 2.0 + 5.0 + maxf(0.0, d))
	_stone(w, mid, big, 0.35 if none else (0.55 if on_move else 1.0))
	if B.flash_id == w and B._now - B.flash_t < 1.6:
		ci.draw_rect(r.grow(2.0), Color(S.CYAN, 1.0 - (B._now - B.flash_t) / 1.6), false, 4.0)
	if ask:
		S.text(ci, r.position + Vector2(r.size.x - 9.0, 7.0), "?", S.CYAN if sin(B._now * 8.0) > 0.0 else Color.WHITE, S.LINE, "r", true)
	if n > 1:
		S.text(ci, Vector2(r.end.x - 7.0, r.position.y + big + 4.0 - S.CAP + d), "%d" % n, Color.WHITE, S.LINE, "r", true)
	elif on_move:
		S.text(ci, Vector2(r.end.x - 7.0, r.position.y + big - 10.0 + d), "SET", S.CYAN, S.LOW, "r", true)
	var nm: String = B.name_of(w)
	if Words.is_rank(w):
		nm = B.name_of(str(Words.data()["melds"]["rankOf"][w]["word"]))
		S.text(ci, r.position + Vector2(7.0, 7.0 + d), "II", Color.WHITE, S.LOW, "l", true)
	var ls: Array = [nm.to_upper()]
	if S.width(ls[0], S.LOW) > r.size.x - 8.0:
		ls = B.tile_name(nm)
		# (one whose letters, as near each other as they go, still want more than the tile has: in two, as DEMO-LITION is; POWDERKEG was a dot too wide)
		if ls.size() == 1 and _least(ls[0]) > r.size.x - 2.0:
			ls = B.tile_name(nm, true)
	for i in ls.size():
		S.snug(ci, Vector2(r.get_center().x, r.position.y + big + (13.0 if ls.size() == 1 else 6.0) + (6.0 if big > 36.0 else 0.0) + i * 15.0 + d), ls[i], S.CYAN if sel else (S.FAINT if none else c), S.LOW, r.size.x - 10.0)
	if B.fresh.has(w):
		S.runes(ci, r.position + Vector2(14, 16), ["..X..", "..X..", "XXoXX", "..X..", "..X.."], S.CYAN, Color.WHITE, 2.0 + roundf(0.5 + 0.5 * sin(B._now * 5.0)))
	if not B.ptr.is_empty() and B.ptr["mode"] == "pending" and B.ptr["kind"] == "tile" and B.ptr["arg"] == w:
		var k := clampf((B._now - float(B.ptr["t0"]) - 0.08) / (B.HOLD - 0.08), 0.0, 1.0)
		ci.draw_rect(Rect2(r.position.x + 4.0, r.end.y - 6.0, (r.size.x - 8.0) * k, 4), S.CYAN)


func _head(smith: bool) -> void:
	var z := S.TALL
	S.text(ci, Vector2(x0, 15.0), "RUNES", S.CYAN)
	S.text(ci, Vector2(x0, 17.0 + S.STEP), "%d HELD" % B.held_ids().size(), S.DIM, S.LOW)
	var x := x1
	if smith:
		var r := Rect2(x - S.width("DONE") - 26.0, 10.0, S.width("DONE") + 26.0, z)
		S.button(ci, r, "DONE", false, "pink")
		_hit(r, "done")
		x = r.position.x - 12.0
	else:
		var r := Rect2(x - z, 10.0, z, z)
		S.slab(ci, r)
		S.runes(ci, r.get_center() - Vector2(0, 1), ["X.....X", ".X...X.", "..X.X..", "...X...", "..X.X..", ".X...X.", "X.....X"], S.TEXT, S.TEXT, 3.0 if z < 56.0 else 4.0)
		_hit(r, "close")
		x = r.position.x - 12.0
		# (THE LEXICON, every word and every meld ever made: lexicon_book.gd)
		if Book.on():
			var lw := S.width("LEXICON") + 26.0
			var lr := Rect2(x - lw, 10.0, lw, z)
			S.button(ci, lr, "LEXICON")
			_hit(lr, "lexicon")
			x = lr.position.x - 8.0
	var s: String = "SORT " + B.sort
	var w := S.width("SORT GROUP") + 26.0
	if x - w < x0 + S.u(130.0):
		w = x - x0 - S.u(130.0)
	# (no room for both words with air round them: how it is sorted alone)
	if Book.on() and S.width(s) + 16.0 > w:
		s = B.sort
	var sr := Rect2(x - w, 10.0, w, z)
	S.button(ci, sr, s)
	_hit(sr, "sort")
	# the search
	var gx: float = B.GRID_X * K
	var q := Rect2(gx, row2, x1 - gx, find)
	var qy := q.get_center().y - q.position.y
	var typing: bool = B.typing()
	S.slot(ci, q, S.CYAN if typing else S.LIT2)
	S.runes(ci, q.position + Vector2(22, qy), [".XXX...", "X...X..", "X...X..", "X...X..", ".XXX...", "....XX.", ".....XX"], S.CYAN if B.q != "" else S.DIM, S.DIM, 2.0 if S.LINE == 2 else 3.0)
	var caret: bool = typing and int(B._now * 2.0) % 2 == 0
	var room := q.size.x
	if B.q != "":
		var tw := S.text(ci, q.position + Vector2(42, qy - S.CAP / 2.0), B.q.to_upper(), S.TEXT)
		if caret:
			ci.draw_rect(Rect2(q.position + Vector2(46.0 + tw, qy - 12.0), Vector2(3, 24)), S.CYAN)
		var n := 0
		for it in B._items:
			if it.has("id"):
				n += 1
		var c := Rect2(q.end.x - 54.0, q.position.y, 54.0, find)
		S.runes(ci, c.get_center(), ["X...X", ".X.X.", "..X..", ".X.X.", "X...X"], S.TEXT, S.TEXT, 3.0)
		_hit(c, "clear")
		S.text(ci, Vector2(c.position.x - 4.0, q.position.y + qy - 7.0), "%d FOUND" % n, S.DIM, S.LOW, "r")
		room -= 56.0
	elif not typing:
		S.text(ci, q.position + Vector2(42, qy - S.CAP / 2.0), "SEARCH", S.FAINT)
	elif caret:
		ci.draw_rect(Rect2(q.position + Vector2(42, qy - 12.0), Vector2(3, 24)), S.CYAN)
	_hit(Rect2(q.position, Vector2(room, q.size.y)), "search")


func _rail() -> void:
	var counts := {"ALL": 0}
	var ids: Array = B.held_ids()
	if B.q.strip_edges() != "":
		ids = []
		var keep: String = B.group
		B.group = "ALL"
		for s in B._sections():
			ids.append_array(s["ids"])
		B.group = keep
	for w in ids:
		counts["ALL"] += 1
		counts[B.group_of(w)] = int(counts.get(B.group_of(w), 0)) + 1
	var cn := S.fit_all(B.GROUPS.map(func(g): return "%d" % int(counts.get(g, 0))), 36.0)
	var n: int = B.GROUPS.size()
	# (nearer each other where the screen is low, so that the chosen one, sunk, still holds its name)
	var gap := 8.0 if S.LINE == 2 and H - 10.0 - row2 >= 50.0 * n + 8.0 * (n - 1) else 4.0
	var h := minf(54.0 if S.LINE == 2 else 76.0, floorf((H - 10.0 - row2 - gap * (n - 1)) / n))
	for i in n:
		var g: String = B.GROUPS[i]
		var r := Rect2(x0, row2 + i * (h + gap), rail, h)
		var on: bool = B.group == g
		var c: int = counts.get(g, 0)
		var d := S.slab(ci, r, on, "slate" if c > 0 or on else "dead")
		# (its sign and how many, its name under them, in the middle of its face)
		var fc := S.face(r, on)
		var ry := roundf(fc.position.y + (fc.size.y - wee - 15.0) / 2.0)
		var y := ry + wee / 2.0
		if g == "ALL":
			S.runes(ci, Vector2(r.position.x + 24.0, y), ["XX.XX", "XX.XX", ".....", "XX.XX", "XX.XX"], S.CYAN if on else S.TEXT, S.TEXT, 3.0 if wee < 30.0 else 4.0)
		else:
			_stone(B.GROUP_ICON[g], Vector2(r.position.x + 24.0, y), wee, 1.0 if c > 0 else 0.35)
		S.text(ci, Vector2(r.end.x - 9.0, y - 3.5 * cn), "%d" % c, S.CYAN if on else (S.TEXT if c > 0 else S.FAINT), cn, "r")
		S.text(ci, Vector2(r.get_center().x, ry + wee + 1.0), g, S.CYAN if on else (S.TEXT if c > 0 else S.FAINT), S.LOW, "c")
		_hit(r, "group", g)


## MADE WITH: the runes a meld is made of, one or two picked.
func _chips() -> void:
	var gx: float = B.GRID_X * K
	var y := row2 + find + 8.0
	var vw := x1 - gx
	var step: float = B.CHIP * K
	var full: float = B._base.size() * B.CHIP
	B.chip_scroll = clampf(B.chip_scroll, 0.0, maxf(0.0, full - vw / K))
	if not B.made.is_empty():
		var cw := S.width("CLEAR") + 24.0
		var r := Rect2(x1 - cw, y + 5.0, cw, S.TALL)
		S.button(ci, r, "CLEAR")
		_hit(r, "unmade")
		vw -= cw + 8.0
	for i in B._base.size():
		var b: String = B._base[i]
		var x: float = gx + i * step - B.chip_scroll * K
		if x < gx - 1.0 or x + step > gx + vw + 1.0:
			continue
		var on: bool = B.made.has(b)
		S.slot(ci, Rect2(x, y + 4.0, step - 3.0, 48.0), S.CYAN if on else S.RIM)
		_stone(b, Vector2(x + step / 2.0 - 1.0, y + 28.0), 36.0, 1.0 if on or B.made.size() < 2 else 0.4)
	_hit(Rect2(gx, y, vw, 56.0), "chips")
	if B.chip_scroll > 0.0:
		ci.draw_rect(Rect2(gx - 5.0, y + 14.0, 3, 28), S.CYAN)
	if B.chip_scroll < full - vw / K - 1.0:
		ci.draw_rect(Rect2(gx + vw + 1.0, y + 14.0, 3, 28), S.CYAN)


func _bar() -> void:
	var m: float = B._max()
	if m <= 0.0:
		return
	var t: float = B._top() * K
	var vh: float = B._bottom() * K - t
	var bx := x1 - 10.0
	var h := maxf(36.0, vh * vh / maxf(1.0, B._h * K))
	var y: float = t + (vh - h) * (B.scroll / m)
	ci.draw_rect(Rect2(bx, t, 8, vh), S.INK)
	var active: bool = not B.ptr.is_empty() and B.ptr["mode"] == "thumb"
	S.cut(ci, Rect2(bx, y, 8, h), S.CYAN if active else S.LIT, 2.0)
	_hit(Rect2(bx - 18.0, t, 30.0, vh), "thumb")
	if active or B._now - B.bubble_t < 0.6:
		var title := ""
		for q in B._heads:
			if float(q["y"]) <= B.scroll + 4.0 or title == "":
				title = q["title"]
		if B._heads.size() == 1 or (B.sort == "GROUP" and title == "MELDS"):
			for it in B._items:
				if it.has("id") and float(it["y"]) + B.TILE_H > B.scroll + 4.0:
					title = ("x%d" % B.count(it["id"])) if B.sort == "MOST" else ("NEWER" if B.sort == "NEW" else B.name_of(it["id"]).substr(0, 1).to_upper())
					break
		var w := maxf(50.0, S.width(title) + 28.0)
		var r := Rect2(bx - 26.0 - w, clampf(y + h / 2.0 - S.TALL / 2.0, t, t + vh - S.TALL), w, S.TALL)
		S.slab(ci, r, true)
		S.text(ci, Vector2(r.get_center().x, S.face(r, true).get_center().y - S.CAP / 2.0), title, S.TEXT, S.LINE, "c")


## A RUNE'S CARD: its stone large, its name, what it is; IN FRONT, BEHIND, MONSTER: what it does there, one at a time.
func _card() -> void:
	var w: String = B.card
	var wd: Dictionary = Words.word(w)
	var texts := {"front": str(wd.get("frontText", "")), "behind": str(wd.get("behindText", "")), "monster": str(wd.get("monsterText", ""))}
	if _of != w:
		_of = w
		side = "front"
	if texts[side] == "":
		for k in texts:
			if texts[k] != "":
				side = k
				break
	var c: Color = B.inv.loot.word_color(w)
	var r := Rect2(x0 - 2.0, 8.0, x1 - x0 + 4.0, H - 18.0)
	S.panel(ci, r)
	_hit(r, "card")
	# (a narrow half, a tablet's: its stone a size smaller)
	var z := 144.0 if r.size.x > 420.0 else 96.0
	_stone(w, r.position + Vector2(12.0 + z / 2.0, 8.0 + z / 2.0), z)
	var tx := r.position.x + z + 22.0
	var room := r.end.x - 34.0 - tx
	var nm := str(wd["name"]).to_upper()
	S.text(ci, Vector2(tx, r.position.y + 20.0), nm, c, S.fit(nm, room, [S.BIG, S.HEAD, S.LINE, 2]))
	var what: String = "MELDED RUNE"
	if Words.is_rank(w):
		what = "RANK %s OF %s" % ["II" if Words.rank_of(w) == 2 else str(Words.rank_of(w)), B.name_of(str(Words.data()["melds"]["rankOf"][w]["word"])).to_upper()]
	elif not Words.is_meld(w):
		what = B.group_of(w) + " RUNE"
	S.text(ci, Vector2(tx, r.position.y + 34.0 + 7.0 * S.BIG), what, S.DIM, S.fit(what, room, [S.LINE, S.LOW]))
	var on: int = B.set_count(w)
	var have := "YOU HAVE %d" % int(B.inv.loot.words.get(w, 0)) + (", %d SET" % on if on > 0 else "")
	S.text(ci, Vector2(tx, r.position.y + 38.0 + 7.0 * S.BIG + S.STEP), have, S.TEXT, S.fit(have, room, [S.LINE, S.LOW]))
	var attr := Words.word_attr(w)
	if B.ATTR.has(attr):
		S.text(ci, Vector2(tx, r.position.y + 42.0 + 7.0 * S.BIG + 2.0 * S.STEP), "GROWS WITH " + B.ATTR[attr], B.inv.ATTR_COLOR[attr], S.LOW)
	# the three
	var y := r.position.y + maxf(z + 18.0, 42.0 + 7.0 * S.BIG + 2.0 * S.STEP + 26.0)
	var bw := minf(floorf((r.size.x - 24.0 - 16.0) / 3.0), S.u(200.0))
	var i := 0
	for q in [["front", "IN FRONT"], ["behind", "BEHIND"], ["monster", "MONSTER"]]:
		var br := Rect2(r.position.x + 14.0 + i * (bw + 8.0), y, bw, S.TALL)
		S.button(ci, br, q[1], side == q[0], "slate" if texts[q[0]] != "" else "dead")
		if texts[q[0]] != "":
			_hit(br, "side", q[0])
		i += 1
	y += S.TALL + 16.0
	# what a meld is made of
	var ps: Array = B.parts(w)
	if not ps.is_empty():
		if ps.size() == 1:
			ps = [ps[0], ps[0]]
		var x := r.position.x + 14.0
		var n := S.fit_all(ps.map(func(q): return B.name_of(q).to_upper()), (r.size.x - 60.0) / 2.0 - 60.0)
		for j in ps.size():
			if j == 1:
				S.plus(ci, Vector2(x + 6.0, y + S.TALL / 2.0 - 2.0), S.DIM, S.LINE == 2)
				x += 22.0
			var pn: String = B.name_of(ps[j]).to_upper()
			var pr := Rect2(x, y, 58.0 + S.width(pn, n), S.TALL)
			S.slab(ci, pr)
			var py := S.face(pr).get_center().y
			_stone(ps[j], Vector2(x + 24.0, py), 36.0)
			S.text(ci, Vector2(x + 47.0, py - 3.5 * n), pn, B.inv.loot.word_color(ps[j]), n)
			_hit(pr, "part", ps[j])
			x = pr.end.x + 10.0
		y += S.TALL + 14.0
	var foot := r.end.y - 14.0 - S.TALL
	var lines: Array = S.wrap(texts[side], r.size.x - 34.0)
	var vh := foot - 10.0 - y
	var n := S.LINE
	var step := S.STEP + 1.0
	var total := lines.size() * step - 4.0
	var m := maxf(0.0, total - vh)
	B.card_scroll = clampf(B.card_scroll, 0.0, m / K)
	for k in lines.size():
		var ly: float = y + k * step - B.card_scroll * K
		if ly < y - 1.0 or ly + S.CAP + 1.0 > y + vh + 1.0:
			continue
		S.text(ci, Vector2(r.position.x + 16.0, ly), lines[k], S.PINK_HI if side == "monster" else S.TEXT, n)
	if m > 0.0:
		_hit(Rect2(r.position.x, y, r.size.x, vh), "card_body")
		var h := maxf(24.0, vh * vh / total)
		ci.draw_rect(Rect2(r.end.x - 9.0, y + (vh - h) * (B.card_scroll * K / m), 5, h), S.LIT)
	var btns: Array = [["CLOSE", "card_away", "slate"]]
	if B.at_smith:
		btns.push_front(["TO THE MELD", "to_meld", "pink"])
	elif not Words.is_meld(w) and not Words.is_rank(w) and B.held_ids().any(func(q): return B.parts(q).has(w) and Words.is_meld(q)):
		btns.push_front(["SHOW THE WORD'S MELDS", "its_melds", "slate"])
	var left := r.position.x + 14.0
	if btns.size() > 1:
		var br := Rect2(left, foot, S.width(btns[0][0]) + 36.0, S.TALL)
		S.button(ci, br, btns[0][0], false, btns[0][2])
		_hit(br, btns[0][1])
	var cw := S.width("CLOSE") + 40.0
	var cr := Rect2(r.end.x - 14.0 - cw, foot, cw, S.TALL)
	S.button(ci, cr, "CLOSE")
	_hit(cr, "card_away")
