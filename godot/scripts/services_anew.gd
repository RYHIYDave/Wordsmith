## THE TOWN'S HALVES PAINTED ANEW (MENUS_ANEW: slate.gd ON), over the game's half beside the gear screen: a keeper's shelf, the wordsmith's
## trade, the letters on his melding stone, the stranger and his cards, the stash, the Lexicon's shelf, the altar, the Rim's gate, the record
## stone. What each does when pressed is inventory.gd's own (`_hits` and `_card_buttons` are laid here with its names for them); here is where
## it stands and how it looks. In dots, in the panel's own lay (from W on).
extends RefCounted

const S := preload("res://scripts/slate.gd")
const Pages := preload("res://scripts/pages_anew.gd")
const Words := preload("res://scripts/words.gd")
const FoeWords := preload("res://scripts/foe_words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const Guide := preload("res://scripts/guide.gd")

var I  # inventory.gd
var N  # inventory_anew.gd
var x0 := 0.0
var x1 := 0.0
var H := 0.0
## (which of a word's four texts is read, and of which word)
var side := "front"
var _of := ""


func _init(inv, nu) -> void:
	I = inv
	N = nu


func measure() -> void:
	x0 = N.g0
	x1 = N.g1 - 6.0
	H = I._vh()


## His half's ground and its title; `tab`: a button at its top right [label, action, arg]. Returns where its own things begin.
func head(title: String, tab := [], under := "") -> float:
	measure()
	var W: float = I._hw()
	I.draw_rect(Rect2(W - 200.0, -I.offset_top, W + 200.0, H + I.offset_top - I.offset_bottom), S.NIGHT)
	var room := x1 - x0
	if not tab.is_empty():
		var tw := maxf(S.width(tab[0]) + 30.0, S.TALL)
		var r := Rect2(x1 - tw, 10.0, tw, S.TALL)
		S.button(I, r, tab[0], false, "slate", r.has_point(I._mouse))
		I._hits.append([r, tab[1], tab[2], null])
		room -= tw + 14.0
	var n := S.fit(title, room, [S.HEAD, S.LINE])
	S.text(I, Vector2(x0, 16.0), title, S.CYAN, n)
	if under != "":
		S.text(I, Vector2(x0, 24.0 + 7.0 * n), under, S.DIM, S.LOW)
	var y := 20.0 + S.TALL
	# (his own word as he was chosen: small, never over the page)
	if I.keeper_line != "" and (I.shop != "" or I.svc == "stranger"):
		var ls := S.wrap(I.keeper_line, x1 - x0, S.LOW)
		for i in ls.size():
			S.text(I, Vector2(x0, y - 16.0 + i * 18.0), ls[i], S.TEXT, S.LOW)
		y += ls.size() * 18.0 - 8.0
	return y


## The one thing to do, at the half's foot, at its right. Returns its place.
func foot(label: String, action: String, can := true, why := "", w := 0.0) -> Rect2:
	w = maxf(S.u(w), S.width(label) + 36.0)
	var r := Rect2(x1 - w, H - 12.0 - S.TALL, w, S.TALL)
	S.button(I, r, label, false, "pink" if can else "dead", can and r.has_point(I._mouse))
	I._hits.append([r, action, null, null])
	if why != "":
		var ls := S.wrap(why, r.position.x - 14.0 - x0)
		for i in ls.size():
			S.text(I, Vector2(r.position.x - 14.0, r.get_center().y - (ls.size() * S.STEP - 5.0) / 2.0 + i * S.STEP), ls[i], S.BAD, S.LINE, "r")
	return r


func lines(s: String, y: float, c := S.TEXT, n := S.LINE, x := -1.0, w := -1.0) -> float:
	for l in S.wrap(s, w if w > 0.0 else x1 - x0, n):
		S.text(I, Vector2(x if x >= 0.0 else x0, y), l, c, n)
		y += 7.0 * n + 5.0
	return y


## Slots as large as go into `high` dots, `n` of them, at most a thumb's.
func _fill(n: int, high: float) -> Dictionary:
	var z := S.THUMB
	while true:
		var cols := maxi(1, int(floorf((x1 - x0 + 4.0) / (z + 4.0))))
		var rows := ceili(float(n) / cols)
		if rows * (z + 4.0) <= high or z <= 40.0:
			return {"cols": cols, "z": z, "rows": rows}
		z -= 1.0
	return {}


## As much of `s` as goes into two lines of `w`, by whole sentences.
func _short(s: String, w: float) -> Array:
	var best: Array = S.wrap(s, w, S.LOW)
	while best.size() > 2:
		var k := s.strip_edges().trim_suffix(".").rfind(". ")
		if k < 0:
			# (one long sentence: its last clause left out, never cut in the middle)
			k = s.rfind(", ")
			if k < 0:
				return best.slice(0, 2)
			s = s.substr(0, k) + "."
			best = S.wrap(s, w, S.LOW)
			continue
		s = s.substr(0, k + 1)
		best = S.wrap(s, w, S.LOW)
	return best


## How large a slot may be that `n` of them go into `rows` rows, at most a thumb's.
func _grid(n: int, rows: int) -> Dictionary:
	var cols := ceili(float(n) / rows)
	var z := minf(S.THUMB, floorf((x1 - x0 + 4.0) / cols) - 4.0)
	if z >= S.THUMB:
		cols = int(floorf((x1 - x0 + 4.0) / (z + 4.0)))
	return {"cols": cols, "z": z, "rows": ceili(float(n) / cols)}


# --- a keeper's shelf ---

func shelf() -> void:
	var y := head(str(I.SHOP_NAME.get(I.shop, I.shop)).to_upper())
	var loot = I.loot
	S.text(I, Vector2(x1, 23.0), "GOLD: %d" % loot.gold, S.GOLD, S.LINE, "r")
	var stock: Array = loot.shops.get(I.shop, [])
	var kept := int(loot._tune.get("soldKept", 10))
	var pick := Rect2()
	# (his shelf and what he was sold, both in slots of one size, as large as go in over the line at the foot)
	# (no larger than the bag's beside them)
	var z: float = N.cell
	while z > 40.0:
		var c := floorf((x1 - x0 + 4.0) / (z + 4.0))
		if (ceilf(stock.size() / c) + ceilf(kept / c)) * (z + 4.0) <= H - 2.0 * S.STEP - 14.0 - y - 2.0 * (S.STEP + 3.0) - 24.0:
			break
		z -= 1.0
	var G := {"z": z, "cols": floorf((x1 - x0 + 4.0) / (z + 4.0))}
	for sh in [["FOR SALE", "buy", stock, stock.size()], ["BUY BACK", "buyback", loot.sold, kept]]:
		if int(sh[3]) <= 0:
			continue
		S.text(I, Vector2(x0, y), sh[0], S.DIM)
		y += S.STEP + 3.0
		G["rows"] = ceilf(int(sh[3]) / float(G["cols"]))
		for i in int(sh[3]):
			var r := Rect2(x0 + (i % int(G["cols"])) * (G["z"] + 4.0), y + floorf(float(i) / G["cols"]) * (G["z"] + 4.0), G["z"], G["z"])
			var items: Array = sh[2]
			var it = items[i] if i < items.size() else null
			var away: bool = it != null and not I._shelf_drag.is_empty() and I._shelf_drag["moving"] and I._shelf_drag["what"] == [sh[1], i]
			var picked: bool = it != null and I._shelf_pick == [sh[1], i]
			S.slot(I, r, S.CYAN if picked else (S.RARITY[clampi(int(it["rarity"]), 0, 3)] if it != null else S.RIM), Color("#1a1c4c") if it != null and (picked or r.has_point(I._mouse)) else S.INK)
			if it == null:
				continue
			if not away:
				var price: int = int(it["value"]) if sh[1] == "buy" else loot.sell_value(it)
				N.thing(it["icon"], r, 1.0 if loot.gold >= price else 0.35)
				N.pips(it, r)
			if picked:
				pick = r
			I._hits.append([r, sh[1], i, it])
		y += int(G["rows"]) * (G["z"] + 4.0) + 12.0
	# what is picked: its card, and what pressing it again does
	if not I._shelf_pick.is_empty():
		var buying: bool = I._shelf_pick[0] == "buy"
		var items: Array = stock if buying else loot.sold
		var i: int = I._shelf_pick[1]
		if i >= items.size():
			I._shelf_pick = []
			return
		var it: Dictionary = items[i]
		var price: int = int(it["value"]) if buying else loot.sell_value(it)
		var h: float = I._card(it, Vector2.ZERO, true, true)
		var cw: float = N.CARD_W
		# (beside the piece where there is room, else over the shelf's other end)
		var cx := x1 - cw if pick.get_center().x < (x0 + x1) / 2.0 else x0
		var cy := clampf(pick.end.y + 8.0, 8.0, maxf(8.0, H - h - S.TALL - 20.0))
		I._card(it, Vector2(cx, cy), true)
		var br := Rect2(cx, cy + h + 6.0, cw, S.TALL)
		var label := "%s: %d GOLD" % ["BUY" if buying else "BUY BACK", price]
		if loot.gold < price:
			S.button(I, br, "NEEDS %d GOLD" % price, false, "dead")
			I._hits.append([br, "nothing", null, null])
		else:
			S.button(I, br, label, false, "pink", br.has_point(I._mouse))
			I._card_buttons.append([br, "shelf_take"])
		return
	if not I._piece_drag.is_empty() and I._piece_drag["moving"] and I._mouse.x >= I._hw() and not I._piece_drag.get("worn", false) and int(I._piece_drag["i"]) < loot.bag.size():
		_let_go("LET GO TO SELL: %d GOLD" % loot.sell_value(loot.bag[int(I._piece_drag["i"])]))
	elif y + 2.0 * S.STEP + 6.0 < H and I._word == "" and I._pending.is_empty():
		var hint := "Tap gear to read the card, then buy or sell." if I._fingers() else "Right-click gear to buy or sell, or drag the gear across."
		lines(hint, maxf(y, H - 14.0 - S.STEP * S.wrap(hint, x1 - x0).size()), S.DIM)


## (a thing carried over this half: its edge lit, and what letting go will do)
func _let_go(s: String) -> void:
	var W: float = I._hw()
	I.draw_rect(Rect2(W + 4.0, 4.0, W - 8.0, H - 8.0), S.CYAN if sin(I._t * 7.0) > 0.0 else S.LIT2, false, 4.0)
	var w := S.width(s) + 40.0
	var r := Rect2((x0 + x1 - w) / 2.0, H - S.TALL - 16.0, w, S.TALL)
	S.slab(I, r, true)
	S.text(I, Vector2(r.position.x + 20.0, S.face(r, true).get_center().y - S.CAP / 2.0), s, S.CYAN)


# --- a word, read ---

func _word_page(w: String, r: Rect2) -> void:
	if _of != w:
		_of = w
		side = "front"
	for q in Pages.word_panel(I, I.loot, str(I._hud["words"].get(w, {}).get("grows", "")), r, w, side, I._mouse):
		I._hits.append([q[0], "anew_side", q[1], null])


## A word on a slab of its own: its stone, its name; `n` how many.
## `f`: how large its name's letters are, where others stand beside it (0: as large as they go).
func _word_slab(r: Rect2, w: String, on: bool, n := 0, dim := false, f := 0) -> void:
	S.slab(I, r, on, "dead" if dim else "slate", r.has_point(I._mouse) and not on)
	var d := S.face(r, on).get_center().y - r.get_center().y
	var z := 36.0 if r.size.y < 56.0 else 48.0
	N.stone(w, Vector2(r.position.x + z / 2.0 + 8.0, r.get_center().y + d), z, Color(1, 1, 1, 0.45 if dim else 1.0))
	var nm := str(Words.word(w)["name"]).to_upper()
	if f == 0:
		f = S.fit(nm, r.size.x - z - 24.0 - (S.width("x99") if n > 0 else 0.0), [S.LINE, S.LOW])
	S.text(I, Vector2(r.position.x + z + 15.0, r.get_center().y - 3.5 * f + d), nm, S.CYAN if on else (S.FAINT if dim else I.loot.word_color(w)), f)
	if n > 0:
		S.text(I, Vector2(r.end.x - 10.0, r.get_center().y - S.CAP / 2.0 + d), "x%d" % n, S.TEXT, S.LINE, "r")


func _busy() -> bool:
	return I._word != "" or not I._pending.is_empty() or not I._result.is_empty() or I._look != null


# --- the wordsmith: his trade ---

func trade_layout() -> Dictionary:
	measure()
	var y := 20.0 + S.TALL
	var step := S.TALL + 10.0
	var kept := int(I.loot._tune["wordsSoldKept"])
	var cells: Array = []
	var many: int = I.loot.word_stock.size()
	var cols := 2 if many <= 6 else 3
	var bw := floorf((x1 - x0 + 6.0) / cols)
	y += S.STEP + 3.0
	for i in many:
		cells.append({"id": "word:%d" % i, "r": Rect2(x0 + (i % cols) * bw, y + floorf(i / float(cols)) * step, bw - 6.0, S.TALL), "bought": false})
	y += ceilf(many / float(cols)) * step + 8.0
	var cap := y
	y += S.STEP + 3.0
	var z := minf(S.THUMB - 8.0, floorf((x1 - x0 + 4.0) / maxf(1.0, kept)) - 4.0)
	for i in kept:
		cells.append({"id": "wsold:%d" % i, "r": Rect2(x0 + i * (z + 4.0), y, z, z), "bought": true})
	return {"cap": 20.0 + S.TALL, "sold_cap": cap, "cells": cells, "page_y": y + z + 8.0, "next": cells[many + mini(I.loot.words_sold.size(), kept - 1)]["r"]}


func trade() -> void:
	var loot = I.loot
	var open: bool = loot.meld == "open"
	head("WORDSMITH", ["MELD", "ws_tab", null] if open else [])
	var T := trade_layout()
	if I.ws_pick != "" and (I._ws_cell_word(I.ws_pick) == null or _busy()):
		I.ws_pick = ""
	S.text(I, Vector2(x0, T["cap"]), "WORDS FOR SALE: %d GOLD EACH" % loot.word_price(), S.DIM)
	# (always, his first meld taught or not: it stands nowhere else on the play screen)
	S.text(I, Vector2(x1, T["cap"]), "GOLD: %d" % loot.gold, S.GOLD, S.LINE, "r")
	# (a word of his being read: its page over what lies under his shelf)
	if I.ws_pick == "":
		S.text(I, Vector2(x0, T["sold_cap"]), "BUY BACK: %d GOLD EACH" % loot.word_sell_value(), S.DIM)
	var stock: Array = T["cells"].filter(func(c): return not c["bought"])
	var f := S.LINE
	if not stock.is_empty():
		f = S.fit_all(stock.map(func(c): return I._ws_cell_word(c["id"])).filter(func(w): return w != null).map(func(w): return str(Words.word(w)["name"]).to_upper()), stock[0]["r"].size.x - (60.0 if S.TALL < 56.0 else 72.0))
	for c in T["cells"]:
		var r: Rect2 = c["r"]
		var w = I._ws_cell_word(c["id"])
		if c["bought"]:
			if I.ws_pick != "" and not I.ws_pick.begins_with("wsold"):
				continue
			S.slot(I, r, S.RIM if w == null else (S.CYAN if I.ws_pick == c["id"] else S.LIT2))
			if w != null:
				N.stone(w, r.get_center(), 48.0 if r.size.x >= 52.0 else 36.0)
		elif w == null:
			S.slot(I, r)
			S.text(I, r.get_center() - Vector2(0, S.CAP / 2.0), "SOLD", S.FAINT, S.LINE, "c")
		else:
			_word_slab(r, w, I.ws_pick == c["id"], 0, loot.gold < int(I._ws_offer(c["id"])["cost"]) and I.ws_pick != c["id"], f)
		if w != null:
			I._hits.append([r, "ws_cell", c["id"], null])
	if not I._over.is_empty() and I._over["kind"] == "sell" and not I._drag.is_empty() and I._drag["moving"]:
		_let_go("LET GO TO SELL: %d GOLD" % loot.word_sell_value())
		return
	if I.ws_pick != "":
		var o: Dictionary = I._ws_offer(I.ws_pick)
		var poor: bool = loot.gold < int(o["cost"])
		var top: float = T["page_y"] if I.ws_pick.begins_with("wsold") else T["sold_cap"]
		_word_page(I._ws_cell_word(I.ws_pick), Rect2(x0, top, x1 - x0, H - 22.0 - S.TALL - top))
		foot(o["label"], "ws_buy", not poor, "You have %d gold" % loot.gold if poor else "")
	elif not _busy():
		lines("Tap a word to read what the word does. To sell a spare word, tap the word and press SELL, or drag the word to this side." if I._fingers() else "Click a word to read what the word does. To sell a spare word, click the word and press SELL, or drag the word to this side.", float(T["page_y"]) + 10.0, S.DIM)


## A finger's place pointed at (guide.gd's own edge and arrow, in game pixels).
func _point(r: Rect2, under := false) -> void:
	I.draw_set_transform(I._xf, 0.0, Vector2(2, 2))
	Guide.point_edge(I, Rect2(r.position / 2.0, r.size / 2.0), I._t)
	if under:
		Guide.point_arrow(I, r.get_center().x / 2.0, r.end.y / 2.0 + 1.0, I._t, true)
	else:
		Guide.point_arrow(I, r.get_center().x / 2.0, r.position.y / 2.0, I._t)
	I.draw_set_transform(I._xf)


## (where MELD, and TAKE BOTH BACK beside it, and the foot of what is written there were drawn last: meld_lesson.gd)
var meld_r := Rect2()
var back_r := Rect2()
var said_y := 0.0


## The melding stone's own words, over its picture (meld_stone.gd `draw` calls it in place of its small letters): what will come out or came
## out, how it is done, MELD, the runedust, his name and the trade's button. `mid` the stone's middle, `foot_y` its hollow's foot, dots.
func meld_words(m, hits: Array, mid: float, foot_y: float, t: float) -> void:
	measure()
	I.draw_set_transform(I._xf)
	var loot = I.loot
	S.text(I, Vector2(x0, 8.0), "MELDING", S.CYAN, S.LINE, "l", true)
	S.text(I, Vector2(x0, 7.0 + S.STEP), "RUNEDUST: %d" % loot.dust(), Color(str(Words.data()["melds"]["dust"])), S.LINE, "l", true)
	if loot.GoldSinks.meld_gold_on():
		S.text(I, Vector2(x0, 6.0 + 2.0 * S.STEP), "GOLD: %d" % loot.gold, S.GOLD, S.LINE, "l", true)
	var tw := S.width("TRADE") + 30.0
	var tr := Rect2(x1 - tw, 10.0, tw, S.TALL)
	# (SKIP stands there while the first meld is shown: meld_lesson.gd)
	if I.main == null or I.main.lesson_now() == null:
		S.button(I, tr, "TRADE", false, "slate", tr.has_point(I._mouse))
		hits.append([tr, "ws_tab", null, null])
	var made: String = m.waiting()
	var pt: Dictionary = m.pair()
	var said: Array = []
	if made != "":
		var head_: String = "A NEW RUNE, FOUND!" if m.anim["first"] else ("RANKED UP" if Words.is_rank(made) or made.ends_with("2") else "MELDED")
		said = [[head_, S.CYAN if m.anim["first"] else S.DIM, S.LINE], [str(Words.word(made)["name"]).to_upper(), loot.word_color(made), S.HEAD]]
		if t - m.M_NAME > 0.45:
			said.append(["TAP TO TAKE THE NEW RUNE" if I._fingers() else "PRESS TO TAKE THE NEW RUNE", S.CYAN if int(m._now * 2.0) % 2 == 1 else S.DIM, S.LINE])
	elif m.anim.is_empty():
		if str(pt["s"]) != "":
			said.append([pt["s"], pt["c"], S.LINE])
		if str(pt["s"]) == "":
			var one = I.meld_in[0] if I.meld_in[0] != null else I.meld_in[1]
			said.append(["%s two runes to meld the two into one new rune." % ("Tap" if I._fingers() else "Click") if one == null else "The lit runes meld with %s." % str(Words.word(one)["name"]), S.TEXT, S.LINE])
	var tall := 0.0
	var wide := 0.0
	var laid: Array = []
	for q in said:
		var n: int = q[2]
		if n > S.LINE:
			n = S.fit(q[0], x1 - x0 - 30.0, [n, S.LINE, S.LOW])
		for l in S.wrap(q[0], x1 - x0 - 30.0, n):
			laid.append([l, q[1], n])
			tall += 7.0 * n + 6.0
			wide = maxf(wide, S.width(l, n))
	# (while the new rune waits to be taken there is nothing to meld: its name has MELD's room)
	var by := H - 14.0 - S.TALL if made == "" else H - 4.0
	var y := minf(foot_y + (18.0 if made != "" else 0.0), by - 12.0 - tall)
	if not laid.is_empty():
		S.cut(I, Rect2(mid - wide / 2.0 - 14.0, y - 8.0, wide + 28.0, tall + 8.0), Color(S.INK, 0.86), 6.0)
	for l in laid:
		S.text(I, Vector2(mid, y), l[0], l[1], l[2], "c")
		y += 7.0 * int(l[2]) + 6.0
	said_y = y + 4.0
	if made != "":
		return
	var can: bool = m.anim.is_empty() and pt["ok"]
	var label := "MELD: %d RUNEDUST" % loot.meld_cost()
	if loot.meld_gold() > 0:
		label += ", %d GOLD" % loot.meld_gold()
	var w := minf(x1 - x0, S.width(label) + 44.0)
	var br := Rect2(mid - w / 2.0, by, w, S.TALL)
	# (THE FIRST MELD SHOWN, meld_lesson.gd: nobody has to: TAKE BOTH BACK beside it)
	if I.main != null and I.main.meld_lesson != null and I.main.meld_lesson.chooses():
		var bw := S.width("TAKE BOTH BACK") + 30.0
		w = minf(w, x1 - x0 - bw - 14.0)
		br = Rect2(mid - (w + 14.0 + bw) / 2.0, by, w, S.TALL).abs()
		back_r = Rect2(br.end.x + 14.0, by, bw, S.TALL)
		S.button(I, back_r, "TAKE BOTH BACK")
		# (no room for the price beside it: the lesson's plate tells it)
		if S.width(label) + 24.0 > w:
			label = "MELD"
	meld_r = br
	S.button(I, br, label, false, "pink" if can else "dead", can and sin(I._t * 5.0) > 0.0)
	hits.append([br, "ws_meld", null, null])


# --- words given to a door: the altar's, the Rim's gate's ---

## The three places a word goes: `laid` in them; `put`, `take` their actions; `says` what each does; `no` why the word in hand may not.
func _places(y: float, laid: Array, put: String, take: String, says: Callable, ok: bool, no: String, empty: String, blink: bool) -> float:
	# (the place drawn smaller; the whole row hears the finger: its name and two lines beside it)
	var high := maxf(S.TALL, S.CAP + 7.0 + 14.0 + 19.0) + 4.0
	for i in 3:
		var r := Rect2(x0, y + 2.0, S.TALL, S.TALL)
		var row := Rect2(x0, y, x1 - x0, high)
		var tx := r.end.x + 12.0
		var tw := x1 - tx
		if i < laid.size():
			var w: String = laid[i]
			S.slot(I, r, I.loot.word_color(w), Color("#1a1c4c") if row.has_point(I._mouse) else S.INK)
			N.stone(w, r.get_center(), 48.0 if S.TALL >= 54.0 else 36.0)
			S.text(I, Vector2(tx, y + 1.0), str(Words.word(w)["name"]).to_upper(), I.loot.word_color(w))
			var ty := y + S.CAP + 7.0
			for l in _short(says.call(w), tw):
				S.text(I, Vector2(tx, ty), l, S.TEXT, S.LOW)
				ty += 19.0
			I._hits.append([row, take, i, null])
		else:
			var here: bool = i == laid.size()
			var lit := here and ok
			S.slot(I, r, (S.CYAN if blink else S.LIT2) if lit else S.RIM, S.SUNK if lit else S.INK)
			S.plus(I, r.get_center(), S.CYAN if lit else S.LIT2)
			if here and no != "":
				var ls := S.wrap(no, tw)
				for k in ls.size():
					S.text(I, Vector2(tx, r.get_center().y - (S.STEP * ls.size() - 5.0) / 2.0 + S.STEP * k), ls[k], S.BAD)
			elif here and laid.is_empty():
				var ls := S.wrap(empty, tw)
				for k in ls.size():
					S.text(I, Vector2(tx, r.get_center().y - (S.STEP * ls.size() - 5.0) / 2.0 + S.STEP * k), ls[k], S.DIM)
			I._hits.append([row, put, i, null])
		y += high + 8.0
	return y


func altar(blink: bool) -> void:
	var y := head("ALTAR OF THE WORDS")
	y = lines("Burn one to three spare runes on the altar to open the door. The runes burn up, and every monster behind the door carries the same words.", y - 8.0) + 8.0
	var A = I.altar_holds
	var n: int = I.altar
	var laid: Array = A.st[n]["words"]
	var hand: String = I._word
	var hang: String = hand if hand != "" and not I._over.is_empty() and I._over["kind"] == "altar" else ""
	var why: String = A.problem(n, hang) if hang != "" else ""
	I.altar_teach()
	var y1 := y
	y = _places(y, laid, "altar_put", "altar_take", func(w): return "Every monster: " + I._lower(I._monster_text(w)), hand != "" and A.problem(n, hand) == "", why, I._hollow_line(), blink)
	if I._altar_teach.get("point", "") == "hollow":
		_point(Rect2(x0, y1 + laid.size() * (maxf(S.TALL, S.CAP + 40.0) + 12.0) + 2.0, S.TALL, S.TALL))
	if not laid.is_empty():
		var dust := int(I._holds_dust(laid))
		var waves: Dictionary = A.Q.get("hold", {}).get("waves", {})
		var s := "Behind the door: a pack of the cult's strongest fighters. Reward: %d runedust and gear." % dust
		if bool(waves.get("on", false)):
			s = "Behind the door: %d waves of monsters, every monster with the words above. Reward: %d runedust, gear and gold." % [int(waves["n"]), dust]
		y = lines(s, y + 4.0, S.CYAN)
	var br := foot("OPEN THE DOOR", "altar_open", not laid.is_empty())
	if I._altar_teach.get("point", "") == "open":
		var ls := S.wrap(str(I.main.quest610.R["teach"]), br.position.x - 14.0 - x0, S.LOW)
		for k in ls.size():
			S.text(I, Vector2(x0, H - 14.0 - (ls.size() - k) * 19.0), ls[k], S.CYAN, S.LOW)
		_point(br)


func gate(blink: bool) -> void:
	var main = I.main
	if I.gate_help:
		_gate_help(blink)
		return
	var where: String = main.endless_name(main.endless).to_upper()
	var y := head("GATE: " + where, ["?", "gate_help", null])
	var laid: Array = main.plan
	# (said till the first word is laid; then its room goes to what the words do)
	if laid.is_empty():
		y = lines("Burn up to three spare runes into this floor. The runes burn up, and every monster on the floor carries the same words.", y - 8.0) + 6.0
	var hand: String = I._word
	var hang: String = hand if hand != "" and not I._over.is_empty() and I._over["kind"] == "gate" else ""
	var says := func(w: String) -> String:
		if DoorWords.is_door(w):
			return "%s No monster carries this rune." % DoorWords.line(w, true)
		if I.DOOR_GOLD_LINE and I.loot.DOOR_GOLD_WORDS.has(w):
			return "%d%% increased gold found on this floor. No monster carries this rune." % roundi(I.loot.DOOR_GOLD)
		if I.DOOR_GOLD_LINE and I.loot.DOOR_MF_WORDS.has(w):
			return "%d%% increased magic find on this floor. No monster carries this rune." % roundi(I.loot.DOOR_MF)
		return "Every monster: " + I._lower(I._monster_text(w))
	y = _places(y, laid, "gate_put", "gate_take", says, hand != "" and main.plan_problem(hand) == "", main.plan_problem(hang) if hang != "" else "",
		"Tap one of your runes, then this slot." if I._fingers() else "Click one of your runes, then this slot.", blink)
	var n: float = FoeWords.words_weight(laid)
	var told: Array = []
	if n > 0:
		told.append(["Reward: " + I._burn_reward(n), S.CYAN])
		if I.DOOR_ODDS_LINE:
			var B: Dictionary = I.loot.burned_runes(laid)
			var bits: Array = []
			for k in B:
				if not I.loot.DOOR_WORDS.has(k):
					bits.append("%d%% increased %s drops" % [200 * int(B[k]), str(Words.word(k)["name"]).to_upper()])
			if not bits.is_empty():
				told.append([", ".join(PackedStringArray(bits)) + ".", S.CYAN])
	var br := foot("ENTER", "gate_enter", true, "", 180.0)
	if main.delve_on():
		var d: int = main.delve
		var asking: bool = main.delve_ask > 0.0
		if d > 1:
			told.append(["Depth %d: monsters have %d%% more life and damage, gear drops as if %d floors deeper, %d%% increased magic find." % [d, roundi((pow(float(main.DELVE["tough"]), d - 1) - 1.0) * 100.0),
				int(main.DELVE["power"]) * (d - 1), roundi(float(main.DELVE["mf"]) * (d - 1))], S.TEXT])
		told.push_front([preload("res://scripts/percent_words.gd").say("Depth %d: monsters gain another 33%% life and damage, and gear drops as if %d floors deeper. You cannot return to a lower depth." % [d + 1, int(main.DELVE["power"]) * d]), S.BAD if asking else S.DIM])
		var dr := Rect2(x0, br.position.y, minf(br.position.x - 10.0 - x0, S.u(420.0)), S.TALL)
		S.button(I, dr, "CONFIRM DEPTH %d" % (d + 1) if asking else "DEPTH %d: DELVE DEEPER" % d, asking, "slate", dr.has_point(I._mouse) or (asking and blink))
		I._hits.append([dr, "gate_delve", null, null])
	# (the warnings first: if anything has no room, it is the last of the reward)
	told.push_front(["A boss waits at the end of the floor." if main.OneRun.on() else "A boss waits at the end of the floor. %s." % main.endless_warn(), S.BAD])
	var room := br.position.y - 6.0 - y
	for f in [S.LINE, S.LOW]:
		var step: float = 7.0 * f + 5.0
		var all: Array = []
		for q in told:
			for l in S.wrap(q[0], x1 - x0, f):
				all.append([l, q[1]])
		if all.size() * step > room and f == S.LINE:
			continue
		if all.size() * step > room:
			step = 17.0
		for l in all:
			if y + 14.0 > br.position.y:
				break
			S.text(I, Vector2(x0, y), l[0], l[1], f)
			y += step
		break


## The wordsmith's word on the gate: as many of his sayings as go in, then NEXT.
func _gate_help(_blink: bool) -> void:
	var y0 := head("THE GATE")
	S.text(I, Vector2(x0, y0 - 4.0), "THE WORDSMITH:", S.DIM)
	y0 += S.STEP + 3.0
	var pages: Array = [[]]
	var y := y0
	for s in I.gate_says():
		var ls: Array = S.wrap(s, x1 - x0)
		if y + ls.size() * S.STEP > H - S.TALL - 26.0 and not (pages[-1] as Array).is_empty():
			pages.append([])
			y = y0
		(pages[-1] as Array).append(ls)
		y += ls.size() * S.STEP + 12.0
	I.gate_page = clampi(I.gate_page, 0, pages.size() - 1)
	y = y0
	for ls in pages[I.gate_page]:
		for l in ls:
			S.text(I, Vector2(x0, y), l, S.TEXT)
			y += S.STEP
		y += 12.0
	if pages.size() > 1:
		S.text(I, Vector2(x0, H - 12.0 - (S.TALL + S.CAP) / 2.0), "%d of %d" % [I.gate_page + 1, pages.size()], S.DIM)
	if I.gate_page < pages.size() - 1:
		foot("NEXT", "gate_help_next", true, "", 190.0)
	else:
		foot("CLOSE", "gate_help_done", true, "", 190.0)


## The record stone: his deepest with each hero. `rows`: [[class, his record], ...], the deepest first.
func record(rows: Array) -> void:
	var y := head("RECORD STONE")
	y = lines("The greatest depth each hero reached, and the last endless floor the hero cleared at that depth.", y - 8.0, S.DIM) + 8.0
	var c1 := x0 + (x1 - x0) * 0.74
	S.text(I, Vector2(c1, y), "DEPTH", S.DIM, S.LINE, "r")
	S.text(I, Vector2(x1 - 10.0, y), "FLOOR", S.DIM, S.LINE, "r")
	y += S.STEP + 4.0
	var step := clampf(floorf((H - 14.0 - y) / maxf(1.0, rows.size())), S.STEP + 1.0, S.STEP + 15.0)
	var rank := 0
	for q in rows:
		var r: Dictionary = q[1]
		var has := int(r["depth"]) > 0
		var now: bool = I.hero != null and str(I.hero.cls) == q[0]
		if now:
			S.cut(I, Rect2(x0 - 6.0, y, x1 - x0 + 6.0, step - 3.0), S.SUNK, 4.0)
		if has:
			rank += 1
		var ty := y + (step - 3.0 - S.CAP) / 2.0
		var c := S.CYAN if now else (S.TEXT if has else S.FAINT)
		S.text(I, Vector2(x0, ty), str(rank) if has else "-", c)
		S.text(I, Vector2(x0 + S.u(44.0), ty), str(I.CLASS_NAME.get(q[0], q[0])).to_upper(), c)
		S.text(I, Vector2(c1, ty), str(r["depth"]) if has else "-", S.CYAN if has else S.FAINT, S.LINE, "r")
		S.text(I, Vector2(x1 - 10.0, ty), str(r["endless"]) if has and int(r["endless"]) > 0 else "-", c, S.LINE, "r")
		y += step


# --- the stranger ---

## (SKIP stands where his tab is while the first hand is shown: hand_lesson.gd)
func stranger(_blink: bool) -> void:
	var loot = I.loot
	var cards: bool = I._cards_open()
	if not cards:
		I.gm_cards = false
	var y := head("THE STRANGER", ["GAMBLE" if I.gm_cards else "CARDS", "gm_tab", null] if cards and (I.main == null or I.main.lesson_now() == null) else [])
	if I.gm_cards:
		_cards(y)
		return
	if I._gm_blurb() != "":
		y = lines(I._gm_blurb(), y - 4.0) + 6.0
	S.text(I, Vector2(x0, y), "A THROW FOR", S.DIM)
	S.text(I, Vector2(x1, y), "GOLD: %d" % loot.gold, S.GOLD, S.LINE, "r")
	y += S.STEP + 3.0
	var kinds: Array = loot.gamble_kinds()
	var G := _fill(kinds.size(), 216.0 if H < 640.0 else 340.0)
	for k in kinds.size():
		var r := Rect2(x0 + (k % int(G["cols"])) * (G["z"] + 4.0), y + floorf(k / float(G["cols"])) * (G["z"] + 4.0), G["z"], G["z"])
		var on: bool = k == I.gm_pick
		S.slot(I, r, S.CYAN if on else S.LIT2, S.SUNK if on else (Color("#1a1c4c") if r.has_point(I._mouse) else S.INK))
		N.thing(str(kinds[k]["icon"]), r, 1.0 if loot.gold >= loot.gamble_price(k) else 0.35)
		I._hits.append([r, "gm_kind", k, null])
	y += int(G["rows"]) * (G["z"] + 4.0) + 14.0
	if _busy():
		return
	if loot.won >= 0 and loot.won < loot.bag.size():
		var it: Dictionary = loot.bag[loot.won]
		# (its name on two lines where the half is narrow)
		var nl: Array = S.wrap_even(str(it["name"]).to_upper(), x1 - x0 - 103.0, S.LINE)
		var said: Array = S.wrap_even("The %s gear is in your bag." % I.RARITY_WORD[clampi(int(it["rarity"]), 0, 3)], x1 - x0 - 103.0, S.LOW)
		var tall := 14.0 + 6.0 + nl.size() * S.STEP + 1.0 + said.size() * 19.0 - 5.0
		var r := Rect2(x0, y, x1 - x0, maxf(92.0, tall + 26.0))
		S.panel(I, r, false)
		var c: Color = S.RARITY[clampi(int(it["rarity"]), 0, 3)]
		var cr := Rect2(r.position + Vector2(13, roundf((r.size.y - 66.0) / 2.0)), Vector2(66, 66))
		S.slot(I, cr, c)
		N.thing(it["icon"], cr)
		var ty := roundf(r.get_center().y - tall / 2.0)
		S.text(I, Vector2(cr.end.x + 14.0, ty), "YOU WON", S.DIM, S.LOW)
		ty += 20.0
		for l in nl:
			S.text(I, Vector2(cr.end.x + 14.0, ty), l, c)
			ty += S.STEP
		ty += 1.0
		for l in said:
			S.text(I, Vector2(cr.end.x + 14.0, ty), l, S.TEXT, S.LOW)
			ty += 19.0
		y += r.size.y + 14.0
	if I.gm_pick < 0:
		lines("Tap a kind of gear to gamble for." if I._fingers() else "Click a kind of gear to gamble for.", y, S.DIM)
		return
	var why: String = loot.gamble_problem(I.gm_pick)
	S.text(I, Vector2(x0, y + 4.0), str(kinds[I.gm_pick]["name"]).to_upper(), S.CYAN, S.LINE)
	foot("THROW: %d GOLD" % loot.gamble_price(I.gm_pick), "gm_throw", why == "", why if why != "" else "")


## (where each royal's cards, each hand, TRADE and KEEP COLLECTING were drawn last: hand_lesson.gd)
var card_r := {}
var hand_r := {}
var trade_r := Rect2()
var keep_r := Rect2()


func _cards(y: float) -> void:
	hand_r = {}
	var loot = I.loot
	var R: Dictionary = loot.royal
	var RC = I.RoyalCards
	y = lines(("" if H < 560.0 else "Bring me the royals\u2019 cards. ") + "The rarer the hand, the rarer the gear I give you.", y - 6.0, S.TEXT) + 6.0
	# (the four royals' cards, how many of each he holds)
	for i in RC.ROYALS.size():
		var r: String = RC.ROYALS[i]
		var n: int = RC.held(loot.cards, r)
		var fr := Rect2(x0 + i * (S.THUMB + 10.0), y, S.THUMB, S.THUMB)
		card_r[r] = fr
		S.slot(I, fr, S.LIT2 if n > 0 else S.RIM)
		N.thing("card:" + r, fr, 1.0 if n > 0 else 0.28)
		S.text(I, fr.end - Vector2(4, S.CAP + 4.0), str(n), Color.WHITE if n > 0 else S.FAINT, S.LINE, "r", true)
	y += S.THUMB + 10.0
	if _busy():
		return
	var hands: Array = loot.hands()
	S.text(I, Vector2(x0, y), "HANDS TO TRADE" if not hands.is_empty() else "NO HAND YET", S.DIM)
	y += S.STEP + 3.0
	if hands.is_empty():
		y = lines("You need at least a pair: two cards of the same royal.", y, S.DIM)
	var foot_y := H - 20.0 - S.TALL
	var many := mini(hands.size(), 6)
	var rh := minf(S.TALL + 4.0, floorf((foot_y - y) / maxf(1.0, many)) - 3.0)
	if rh < 42.0:
		many = maxi(1, int(floorf((foot_y - y) / 45.0)))
		rh = minf(S.TALL + 4.0, floorf((foot_y - y) / many) - 3.0)
	if hands.size() > many:
		S.text(I, Vector2(x1, y - S.STEP - 3.0), "+%d MORE" % (hands.size() - many), S.DIM, S.LINE, "r")
	var picked = null
	var bw := x1 - x0
	for i in many:
		var h: Dictionary = hands[i]
		var key: String = RC.key_of(h)
		var rr := Rect2(x0, y + i * (rh + 3.0), bw, rh)
		var on: bool = key == I.cd_pick
		if on:
			picked = h
		S.slab(I, rr, on, "slate", rr.has_point(I._mouse))
		var nm: String = RC.hand_name(h, R["names"]).to_upper()
		var pays: String = RC.pays_name(RC.hand_pays(h), loot.hand_level(h))
		var tall: bool = rh >= 56.0 and hands.all(func(q): return S.width(RC.hand_name(q, R["names"]).to_upper()) <= bw - 24.0)
		# (its two lines in the middle of its face)
		var hn := S.LINE if tall else S.LOW
		var ty := roundf(S.face(rr, on).get_center().y - (7.0 * hn + 5.0 + 14.0) / 2.0)
		S.snug_left(I, Vector2(rr.position.x + 12.0, ty), nm, S.CYAN if on else Color(R["label"][h["main"]]), hn, bw - 20.0)
		S.snug_left(I, Vector2(rr.position.x + 12.0, ty + 7.0 * hn + 5.0), pays, S.TEXT, S.LOW, bw - 20.0)
		hand_r[key] = rr
		I._hits.append([rr, "cd_hand", key, null])
	y += many * (rh + 3.0)
	if I.cd_pick != "" and picked == null:
		I.cd_pick = ""
	if picked == null:
		var won: Array = []
		for i in loot.won_hand:
			if int(i) < loot.bag.size():
				won.append(loot.bag[int(i)])
		if not won.is_empty():
			# (apart from what is said above it, while the pieces have room under it)
			y += clampf(H - 6.0 - (y + (won.size() + 1.0) * S.STEP), 0.0, 12.0)
			S.text(I, Vector2(x0, y + 1.0), "NEW GEAR IN YOUR BAG", S.DIM)
			y += S.STEP + 3.0
			for it in won:
				if y + S.CAP > H - 6.0:
					break
				S.text(I, Vector2(x0, y), str(it["name"]).to_upper(), S.RARITY[clampi(int(it["rarity"]), 0, 3)])
				y += S.STEP
		return
	var why: String = loot.hand_problem(picked)
	# (THE FIRST HAND SHOWN, hand_lesson.gd: nobody has to: KEEP COLLECTING beside it)
	if I.main != null and I.main.hand_lesson != null and I.main.hand_lesson.chooses():
		keep_r = Rect2(0, H - 12.0 - S.TALL, S.width("KEEP COLLECTING") + 30.0, S.TALL)
		keep_r.position.x = x1 - keep_r.size.x
		var tw := minf(S.u(200.0), keep_r.position.x - 14.0 - x0)
		trade_r = Rect2(keep_r.position.x - 14.0 - tw, keep_r.position.y, tw, S.TALL)
		S.button(I, trade_r, "TRADE", false, "pink")
		S.button(I, keep_r, "KEEP COLLECTING")
		return
	foot("TRADE", "cd_in", why == "", why, 200.0)


# --- the stash, the Lexicon's shelf ---

func stash() -> void:
	var loot = I.loot
	var y := head("STASH", ["LEXICON", "svc_swap", "lexicon"] if preload("res://scripts/town.gd").LEXICON_IN_STASH else [], "")
	S.text(I, Vector2(x0, y - 2.0), "The stash waits for your next hero.", S.DIM)
	y += S.STEP + 5.0
	var n: int = loot.stash.size()
	var z: float = N.cell
	var foot_y := H - S.STEP - 20.0
	while z > 40.0 and ceilf(n / floorf((x1 - x0 + 4.0) / (z + 4.0))) * (z + 4.0) > foot_y - y:
		z -= 1.0
	var cols := int(floorf((x1 - x0 + 4.0) / (z + 4.0)))
	for i in n:
		var r := Rect2(x0 + (i % cols) * (z + 4.0), y + floorf(i / float(cols)) * (z + 4.0), z, z)
		var it = loot.stash[i]
		S.slot(I, r, S.RIM if it == null else S.RARITY[clampi(int(it["rarity"]), 0, 3)], Color("#1a1c4c") if it != null and r.has_point(I._mouse) else S.INK)
		if it != null:
			N.thing(it["icon"], r)
			N.pips(it, r)
			I._hits.append([r, "st_take", i, it])
	S.text(I, Vector2(x0, H - S.CAP - 12.0), "Tap gear to put in or take out." if I._fingers() else "Click gear to put in or take out.", S.DIM)


func lexicon(_blink: bool) -> void:
	var loot = I.loot
	var pages: Array = I._lx_pages()
	var found := 0
	for p in pages:
		for w in p["words"]:
			if I._lx_found(w):
				found += 1
	var y := head("LEXICON", ["STASH", "svc_swap", "stash"] if preload("res://scripts/town.gd").LEXICON_IN_STASH else [], "%d OF %d FOUND" % [found, I._lx_total()])
	# (one more kept is paid for: his gold in the title's line, left of the button)
	var tabbed: bool = preload("res://scripts/town.gd").LEXICON_IN_STASH
	S.text(I, Vector2(x1 - (maxf(S.width("STASH") + 30.0, S.TALL) + 14.0 if tabbed else 0.0), 23.0), "GOLD: %d" % loot.gold, S.GOLD, S.LINE, "r")
	y += 2.0
	var names: Array = pages.map(func(p): return str(p["name"]).to_upper())
	# (THE MELDS EVER MADE, a button beside the words' pages: lexicon_book.gd, over the whole screen)
	if preload("res://scripts/lexicon_book.gd").on():
		names.append("MELDS")
	# (a low phone: its rows closer, so that the longest word can be read whole)
	var low := H < 560.0
	var row := S.row_of(names, x0, x1, y, S.TALL)
	# (a narrow half: its pages' names in two rows)
	if x1 - x0 < 500.0 and pages.size() > 3:
		var h := ceili(names.size() / 2.0)
		row = S.row_of(names.slice(0, h), x0, x1, y, S.TALL)
		y += S.TALL + 8.0
		row.append_array(S.row_of(names.slice(h), x0, x1, y, S.TALL))
	for i in pages.size():
		var r: Rect2 = row[i][0]
		S.button(I, r, str(pages[i]["name"]).to_upper(), i == I.lx_tab, "slate", r.has_point(I._mouse), row[i][1])
		I._hits.append([r, "lx_tab", i, null])
	if names.size() > pages.size():
		var r: Rect2 = row[-1][0]
		S.button(I, r, "MELDS", false, "slate", r.has_point(I._mouse), row[-1][1])
		I._hits.append([r, "lx_melds", null, null])
	y += S.TALL + 10.0
	var words: Array = pages[I.lx_tab]["words"]
	var G := _grid(words.size(), 1 if words.size() <= 10 else 2)
	if low:
		G["z"] = minf(G["z"], S.TALL)
	for i in words.size():
		var w: String = words[i]
		var r := Rect2(x0 + (i % int(G["cols"])) * (G["z"] + 4.0), y + floorf(i / float(G["cols"])) * (G["z"] + 4.0), G["z"], G["z"])
		if not I._lx_found(w):
			S.slot(I, r)
			S.text(I, r.get_center() - Vector2(0, S.CAP / 2.0), "?", S.FAINT, S.LINE, "c")
			continue
		var d := S.slab(I, r, w == I.lx_sel, "slate", r.has_point(I._mouse))
		N.stone(w, r.get_center() + Vector2(0, d), 48.0 if G["z"] >= 54.0 else 36.0)
		I._hits.append([r, "lx_word", w, null])
	y += int(G["rows"]) * (G["z"] + 4.0) + 6.0
	# the shelf: words kept for the next hero
	var kept: Array = []
	for p in pages:
		for w in p["words"]:
			if int(loot.lexicon.get(w, 0)) > 0:
				kept.append(w)
	for w in loot.lexicon:
		if int(loot.lexicon[w]) > 0 and not kept.has(w) and Words.data()["words"].has(w):
			kept.append(w)
	var z := minf(S.TALL, floorf((x1 - x0 + 4.0) / maxf(8.0, kept.size())) - 4.0)
	var sy := H - 10.0 - z
	var room := x1 - x0
	if I.lx_pick != "":
		var br := foot("TAKE WORD OUT", "lx_take")
		room = br.position.x - 10.0 - x0
		z = minf(z, floorf((room + 4.0) / maxf(4.0, kept.size())) - 4.0)
		sy = H - 10.0 - z
	var kl := "WORDS KEPT FOR THE NEXT HERO" if not kept.is_empty() else "NO WORDS KEPT FOR YOUR NEXT HERO YET"
	if I.lx_pick == "" and S.width(kl, S.LOW) + 12.0 + S.width("KEEP A WORD: %d GOLD" % loot.keep_cost(), S.LOW) > x1 - x0:
		kl = "WORDS KEPT" if not kept.is_empty() else "NO WORDS KEPT"
	S.text(I, Vector2(x0, sy - 22.0), kl, S.DIM, S.LOW)
	if I.lx_pick == "":
		S.text(I, Vector2(x1, sy - 22.0), "KEEP A WORD: %d GOLD" % loot.keep_cost(), S.GOLD, S.LOW, "r")
	if kept.is_empty():
		S.text(I, Vector2(x0, sy + 14.0), "Tap a spare word, then KEEP." if I._fingers() else "Click a spare word, then KEEP.", S.DIM)
	for i in kept.size():
		var w: String = kept[i]
		var r := Rect2(x0 + i * (z + 4.0), sy, z, z)
		var on: bool = w == I.lx_pick
		S.slot(I, r, S.CYAN if on else S.LIT2, S.SUNK if on else S.INK)
		N.stone(w, r.get_center(), 48.0 if z >= 52.0 else 36.0)
		S.text(I, Vector2(r.end.x - 3.0, r.end.y - S.CAP - 3.0), str(int(loot.lexicon[w])), Color.WHITE, S.LINE, "r", true)
		I._hits.append([r, "lx_kept", w, null])
	if _busy():
		return
	if I.lx_sel != "" and I._lx_found(I.lx_sel):
		_word_page(I.lx_sel, Rect2(x0, y, x1 - x0, sy - 28.0 - y))
	elif found == 0:
		lines(preload("res://scripts/pages_anew.gd")._no_word(), y + 8.0, S.DIM)
