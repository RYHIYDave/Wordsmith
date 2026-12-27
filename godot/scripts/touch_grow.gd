## A FINGER'S TOUCH GROWN TO THE BUTTON NEAREST IT (the launch audit, 13 Dec 2026, phone-ux: on the small iPhone 160 of 166
## buttons under the 44 points a fingertip needs, the MELD tab about 14 by 7, a talent stone 11). Nothing is drawn or moved: a
## touch that lands outside every button drawn is given to the nearest small button whose touch area, grown toward 44 points
## each way about its middle, holds the place it landed. A touch inside a button drawn is that button's, always: so no touch that
## pressed one button before presses another now, and a grown area never reaches into a neighbour's drawn body. NOT GROWN: the
## pause panel's "End run" (it ends the hero's run) and a piece's DROP (it drops at once); in play only the pause button (the thumbs' stick and attack areas are left as they are: INVENTORY, the flask, the attack
## plates and LEVEL UP sit in them). Nor what a finger drags (NO_GROW). A grown touch keeps its offset for its whole life (touch.gd). With a finger only (touch.gd); a mouse, keys and a controller are untouched.
## ONE SWITCH: TOUCH_GROW, on (it draws nothing); `--touchgrow=0` (or `1`) for a run. Checked by `--only=touchtargets`
## (check_touch_targets.gd).
extends RefCounted

static var TOUCH_GROW := true
## (the touch area each way, in the phone's points: Apple's 44, Android's 48 dp the same finger)
const POINTS := 44.0
## (never grown: what cannot be taken back)
const NEVER := ["quit", "gb_drop", "drop", "runebag", "cell"]
## (never grown either: what a finger drags, a piece, a word on a shelf or in a hollow, a rune: if in doubt, not)
const NO_GROW := ["bag", "worn", "buy", "buyback", "st_take", "ws_cell", "ws_buy", "lx_word", "gate_put", "gate_take", "altar_put", "altar_take", "ws_hollow", "cd_hand"]
## (a small button's least margin all round, game pixels: so that a touch just beside a wide one, in a gap, is the nearest's)
const MIN_PAD := 3.0


static func on(main) -> bool:
	if main != null and main.has_method("_arg") and main._arg("touchgrow") != "":
		return main._arg("touchgrow") == "1"
	return TOUCH_GROW


## The phone's points to one game pixel (`--ptgp=` for the checks): the screen's pixels to a game pixel over the screen's
## pixels to a point (an iPhone's scale; on Android its dpi over 160).
static func points_per_game_px(main) -> float:
	if main != null and main.has_method("_arg") and main._arg("ptgp") != "":
		return maxf(0.1, float(main._arg("ptgp")))
	var win: Vector2i = DisplayServer.window_get_size()
	var view: Vector2i = main.get_tree().root.content_scale_size if main != null else win
	var px_per_gp: float = float(win.x) / float(maxi(1, view.x)) * 2.0
	var px_per_pt := 1.0
	if OS.get_name() == "iOS":
		px_per_pt = maxf(1.0, DisplayServer.screen_get_scale())
	elif OS.get_name() == "Android":
		px_per_pt = maxf(1.0, float(DisplayServer.screen_get_dpi()) / 160.0)
	return px_per_gp / px_per_pt


static func _named(out: Array, r: Rect2, name: String) -> void:
	if r.size.x > 0.0 and r.size.y > 0.0:
		out.append([r, name])


## The buttons up now, in the view's picture pixels (the forwarded press's own), each [Rect2, name]; `in_play`: in play.
static func targets(main) -> Array:
	var out: Array = []
	if main == null:
		return out
	# (THE DAILY FLOOR's panel, over whatever else is up: daily/daily_panel.gd)
	if main.has_node("DailyPanel"):
		var dp = main.get_node("DailyPanel").get_child(0)
		for h in dp._hits:
			_named(out, Rect2((h[0] as Rect2).position * 2.0 + dp.global_position, (h[0] as Rect2).size * 2.0), "daily:" + str(h[1]))
		return out
	if main._title != null and main._title.get_child_count() > 0:
		var ts = main._title.get_child(0)
		var cc = ts.get("cards")
		if cc != null:
			_cards(out, cc)
		elif str(ts.get("page")) in ["menu", "options"] and not bool(ts.get("lex_open")):
			var L: Dictionary = ts.layout()
			var items: Array = ts._items()
			var at: Vector2 = ts.global_position
			for i in mini(items.size(), (L["rects"] as Array).size()):
				var r: Rect2 = L["rects"][i]
				_named(out, Rect2(r.position * 2.0 + at, r.size * 2.0), "title:" + str(items[i][0]))
		return out
	if main._cards != null and main._cards.get_child_count() > 0:
		_cards(out, main._cards.get_child(0))
		return out
	var inv = main._inv
	if inv != null and inv.visible:
		# (the gear screen lays its parts out in its panel's own place and swaps the screen's halves round to it, inventory.gd
		# _to_panel: each part put back where it is drawn, _to_screen)
		for h in inv._hits:
			_named(out, _inv_rect(inv, h[0]), str(h[1]))
		for tb in inv._tabs:
			_named(out, _inv_rect(inv, tb["r"]), "tab:" + str(tb["page"]))
		for c in inv._cells:
			_named(out, _inv_rect(inv, c["r"]), "cell")
		# (the rune bag over the game's half: all of it the bag's own, never a touch given to a button near it)
		if str(inv.get("_rb_on")) != "" and inv.get("_rb") != null:
			_named(out, _inv_rect(inv, inv._rb.rect), "runebag")
		if inv._page == "talents":
			for b in inv._tal_buttons:
				_named(out, _inv_rect(inv, b[0]), "tal:" + str(b[1]))
			if inv._tal != null:
				for nd in inv._tal.lay.get("nodes", []):
					var r: Rect2 = nd["r"]
					_named(out, _inv_rect(inv, Rect2(r.position * inv.K, r.size * inv.K)), "stone:" + str(nd["def"]["id"]))
		return out
	var mini = main._mini
	# (the hidden diagnostics page over the pause panel: its buttons a finger's height already, nothing under it given a touch)
	var Diag := preload("res://scripts/diag_page.gd")
	if Diag.host != null:
		return out
	if mini != null and mini.open in ["pause", "death"] and not bool(mini.get("audio")):
		var at: Vector2 = mini.global_position
		for h in mini._hits:
			_named(out, Rect2((h[0] as Rect2).position * 2.0 + at, (h[0] as Rect2).size * 2.0), str(h[1]))
		# (its switch on, the pause panel's heading a target of its own, so its taps are never given to RESUME or a neighbour)
		if mini.open == "pause" and Diag.on():
			var r: Rect2 = Diag.pause_head
			_named(out, Rect2(r.position * 2.0 + at, r.size * 2.0), "diaghead")
		return out
	if mini != null and mini.open == "":
		var W := floorf(mini.size.x / 2.0)
		# (where it is drawn: minimap.gd _pause_r)
		var pr: Rect2 = mini._pause_r(W)
		_named(out, Rect2(pr.position * 2.0 + mini.global_position, pr.size * 2.0), "pause")
	return out


static func _cards(out: Array, cc) -> void:
	var L: Dictionary = cc._layout()
	var at: Vector2 = cc.global_position
	for i in (L["cards"] as Array).size():
		var r: Rect2 = L["cards"][i]
		_named(out, Rect2(r.position * 2.0 + at, r.size * 2.0), "card%d" % i)
	for k in ["confirm", "back", "mode", "restore", "over"]:
		if L.get(k) is Rect2:
			var r: Rect2 = L[k]
			_named(out, Rect2(r.position * 2.0 + at, r.size * 2.0), "cards:" + k)


## Where a finger's touch at `pos` (the view's picture pixels) presses: itself, inside a button drawn or near none; else a point
## just inside the nearest small button whose grown touch area holds it. `list`: the buttons, or [] to read them now.
static func snap(main, pos: Vector2, list: Array = []) -> Vector2:
	if not on(main):
		return pos
	var T: Array = list if not list.is_empty() else targets(main)
	for t in T:
		if (t[0] as Rect2).has_point(pos):
			return pos
	var need: float = POINTS / points_per_game_px(main) * 2.0
	var best = null
	var bd := INF
	for t in T:
		if str(t[1]) in NEVER or str(t[1]) in NO_GROW:
			continue
		var r: Rect2 = t[0]
		var gx: float = maxf(0.0, (need - r.size.x) / 2.0)
		var gy: float = maxf(0.0, (need - r.size.y) / 2.0)
		if gx <= 0.0 and gy <= 0.0:
			continue
		gx = maxf(gx, MIN_PAD * 2.0)
		gy = maxf(gy, MIN_PAD * 2.0)
		if not r.grow_individual(gx, gy, gx, gy).has_point(pos):
			continue
		var inside := Vector2(clampf(pos.x, r.position.x, r.end.x), clampf(pos.y, r.position.y, r.end.y))
		var d := pos.distance_to(inside)
		if d < bd:
			bd = d
			best = r
	if best == null:
		return pos
	var b: Rect2 = best
	return Vector2(clampf(pos.x, b.position.x + 1.0, b.end.x - 1.0), clampf(pos.y, b.position.y + 1.0, b.end.y - 1.0))


## A part of the gear screen (its panel's own place) where it is drawn on the view, picture pixels.
static func _inv_rect(inv, r: Rect2) -> Rect2:
	return Rect2(inv._to_screen(r.position) + inv.global_position, r.size)
