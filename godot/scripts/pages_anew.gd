## THE PAGES BEHIND THE GAME PAINTED ANEW (MENUS_ANEW: slate.gd ON): the pause panel and its audio, the fall's question and its last screen, ONE
## LIFE's word, the start screen's pages (options, audio, about, level select, the Lexicon) and the test page. What each says and what its buttons
## do is still minimap.gd's, ad_revive.gd's, title.gd's and test_page_panel.gd's; here is where it stands and how it looks.
##   All of it in the screen's own dots; what is pressed is handed back in game pixels, two dots each, as those scripts read it.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const AudioOpts := preload("res://scripts/audio_opts.gd")
const Words := preload("res://scripts/words.gd")


static func gp(r: Rect2) -> Rect2:
	return Rect2(r.position / 2.0, r.size / 2.0)


static func dots(r: Rect2) -> Rect2:
	return Rect2(r.position * 2.0, r.size * 2.0)


## A PANEL THAT ASKS OR TELLS, in the middle of `size`. `d`: title, color, lines [[text, colour, letters' size]], pairs [[name, what]] (two
## columns), rows [[{id, label, kind, k, icon}, ...], ...] of buttons (`k` 0 to 1: a button that waits, filling; id "": nothing to press), wide,
## veil. Returns [[the button's place, game pixels, its id], ...].
static func dialog(ci: CanvasItem, size: Vector2, d: Dictionary, ptr := Vector2(-1, -1)) -> Array:
	S.fit_to(size.y)
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(-ci.position if ci is Control else Vector2.ZERO, size + Vector2(400, 200)), Color(S.HOLE, float(d.get("veil", 0.7))))
	var w := minf(size.x - 60.0, float(d.get("wide", 760.0)))
	var inner := w - 56.0
	var th := S.THUMB
	var rows: Array = d.get("rows", [])
	var pairs: Array = d.get("pairs", [])
	var room := size.y - 16.0 - 22.0 - 35.0 - 18.0 - rows.size() * (th + 8.0) - 18.0
	# (its lines in the large letters; if they will not go in, closer, then all but the first in the small)
	var told: Array = []
	var tall := 0.0
	for n in [S.LINE, S.LOW]:
		told = []
		tall = 0.0
		for i in (d.get("lines", []) as Array).size():
			var l: Array = d["lines"][i]
			var m: int = mini(l[2], n if i > 0 else S.LINE)
			for part in S.wrap_even(str(l[0]), inner, m):
				told.append([part, l[1], m, tall])
				tall += 7.0 * m + (6.0 if m >= S.LINE else 5.0)
			tall += 7.0
		if tall + ceilf(pairs.size() / 2.0) * 27.0 <= room:
			break
	var pairs_h := ceilf(pairs.size() / 2.0) * 27.0 + (8.0 if not pairs.is_empty() else 0.0)
	var h := 22.0 + 35.0 + 18.0 + tall + pairs_h + rows.size() * (th + 8.0) + 18.0
	var r := Rect2(Vector2((size.x - w) / 2.0, maxf(8.0, (size.y - h) / 2.0)).round(), Vector2(w, roundf(h)))
	S.panel(ci, r)
	var mid := r.position.x + w / 2.0
	S.text(ci, Vector2(mid, r.position.y + 22.0), str(d["title"]), d.get("color", S.TEXT), S.HEAD, "c")
	var y := r.position.y + 75.0
	for l in told:
		S.text(ci, Vector2(mid, y + l[3]), l[0], l[1], l[2], "c")
	y += tall
	for i in pairs.size():
		var x := r.position.x + 28.0 + (i % 2) * (inner / 2.0 + 28.0)
		var at := Vector2(x, y + floorf(i / 2.0) * 27.0)
		var kw := S.text(ci, at, str(pairs[i][0]).to_upper(), S.DIM)
		var left := inner / 2.0 - 28.0 - kw - 14.0
		var n := S.fit(str(pairs[i][1]), left, [S.LINE, S.LOW])
		S.text(ci, at + Vector2(inner / 2.0 - 28.0, 21.0 - 7.0 * n), str(pairs[i][1]), S.TEXT, n, "r")
	var hits: Array = []
	y = r.end.y - 18.0 - rows.size() * (th + 8.0) + 8.0
	for row in rows:
		var total := 0.0
		for b in row:
			total += float(b.get("part", 1.0))
		var x := r.position.x + 28.0
		var free: float = inner - 8.0 * (row.size() - 1)
		for b in row:
			var br := Rect2(x, y, roundf(free * float(b.get("part", 1.0)) / total), th)
			x = br.end.x + 8.0
			var hot := gp(br).has_point(ptr)
			if b.has("k"):
				S.button(ci, br, b["label"], false, "dead")
				ci.draw_rect(Rect2(br.position.x + 4.0, br.end.y - 10.0, (br.size.x - 8.0) * clampf(float(b["k"]), 0.0, 1.0), 4), S.DIM)
			elif b.has("color"):
				var up := S.slab(ci, br, false, "slate", hot)
				var n := S.fit(b["label"], br.size.x - 10.0, [S.LINE, S.LOW])
				S.text(ci, Vector2(br.get_center().x, br.get_center().y - 3.5 * n + up), b["label"], b["color"], n, "c")
			else:
				S.button(ci, br, b["label"], bool(b.get("down", false)), str(b.get("kind", "slate")), hot)
			if b.get("play", false):
				# (the sign of a film to be watched)
				var tw := S.width(b["label"])
				for j in 7:
					ci.draw_rect(Rect2(br.get_center().x - tw / 2.0 - 30.0, br.get_center().y - 13.0 + j * 3.0, (mini(j, 6 - j) + 1) * 4.0, 3), Color.WHITE)
			if str(b["id"]) != "":
				hits.append([gp(br), b["id"]])
		y += th + 8.0
	return hits


# --- in play: minimap.gd ---

static func _ptr(c: Control) -> Vector2:
	return (c.get_viewport().get_mouse_position() - c.position) / 2.0


static func pause(m) -> Array:
	var main = m.main
	var touch: bool = main._touch != null and main._touch.on
	var pad: bool = main.pad_live
	var help: Array = m._swipehold_help(m.HELP_PAD if pad else (m.HELP_TOUCH if touch else m.HELP))
	if touch and not pad and main._touch.swapped():
		help = help.map(func(r): return ["MOVE", "right thumb"] if r[0] == "MOVE" else r)
	# (the switches two in a row)
	var sw: Array = []
	if touch:
		sw.append({"id": "aim", "label": main._touch.label()})
		if not pad and main._touch.sides_on():
			sw.append({"id": "sides", "label": main._touch.sides_label()})
		if main.UPRIGHT_ON:
			sw.append({"id": "turn", "label": main.turn_label()})
	elif main._touch != null and not pad:
		sw.append({"id": "maim", "label": main._touch.mouse_label()})
	if m._pass_shown():
		var sh = main.shop
		var b := {"id": "pass", "label": "NO-ADS PASS: %s" % sh.price(sh.PASS), "color": S.CYAN}
		if sh.has_pass():
			b = {"id": "", "label": "NO-ADS PASS: YOURS", "kind": "dead"}
		elif sh.busy == sh.PASS:
			b = {"id": "", "label": "WAIT...", "kind": "dead"}
		elif sh.why != "" and sh.busy == "":
			b["label"] = "STORE NOT REACHED: TRY AGAIN"
		sw.append(b)
	if not m.Aimed.SWIPE_HOLD_ALL:
		sw.append({"id": "swipehold", "label": m.SwipeHold.label()})
	var rows: Array = []
	for i in range(0, sw.size(), 2):
		rows.append(sw.slice(i, i + 2))
	var last: Array = [{"id": "resume", "label": "RESUME", "kind": "pink"}, {"id": "sound", "label": "AUDIO" if AudioOpts.AUDIO_OPTIONS else ("SOUND OFF" if AudioServer.is_bus_mute(0) else "SOUND ON")}]
	if not m.held_in():
		var s: String = "LEAVE" if main.trial > 0 or main.practice else ("GIVE UP" if main.OneRun.on() else "END RUN")
		last.append({"id": "quit", "label": s + "?" if m.end_armed else s, "color": S.BAD})
	rows.append(last)
	var d := {"title": "PAUSED", "color": S.CYAN, "rows": rows, "wide": 900.0, "pairs": help.map(func(r): return [r[0], _cap(r[1])])}
	if m.end_armed:
		var cn: Dictionary = Words.data()["classes"].get(main.hero.cls, {})
		var who := str(cn.get("name", str(main.hero.cls).capitalize()))
		d["pairs"] = []
		d["title"] = "GIVE THIS HERO UP?" if main.OneRun.on() else "END THIS RUN?"
		d["color"] = S.BAD
		d["lines"] = [["Your %s will be lost." % who, S.TEXT, S.LINE], ["The Lexicon and the stash are kept.", S.DIM, S.LINE],
			["Press %s once more to do it." % ("GIVE UP" if main.OneRun.on() else "END RUN"), S.BAD, S.LINE]]
		rows.assign([last])
	var got := dialog(m, m.size, d, _ptr(m))
	if m.DiagPage.on() and not got.is_empty():
		# (the heading, tapped five times: over the first of the rows)
		var top: float = m.size.y / 2.0
		for g in got:
			top = minf(top, (g[0] as Rect2).position.y)
		m.DiagPage.pause_head = Rect2(m.size.x / 4.0 - 80.0, maxf(0.0, top - ceilf(help.size() / 2.0) * 13.5 - 46.0), 160.0, 34.0)
	return got


static func _cap(s: String) -> String:
	return s.substr(0, 1).to_upper() + s.substr(1)


## The four sliders and BACK, their places in game pixels: minimap.gd's `_audio_layout` and title.gd's read them.
static func audio_lay(size: Vector2) -> Dictionary:
	S.fit_to(size.y)
	var n := AudioOpts.BUSES.size()
	var w := minf(size.x - 80.0, 820.0)
	var rh := S.THUMB
	var h := 78.0 + n * (rh + 4.0) + 10.0 + S.THUMB + 18.0
	var r := Rect2(Vector2((size.x - w) / 2.0, maxf(8.0, (size.y - h) / 2.0)).round(), Vector2(w, h))
	var rows: Array = []
	for i in n:
		rows.append(gp(Rect2(r.position.x + 32.0, r.position.y + 74.0 + i * (rh + 4.0), w - 92.0, rh)))
	var lw := 0.0
	for b in AudioOpts.BUSES:
		lw = maxf(lw, S.width(AudioOpts.LABELS[b]))
	return {"panel": r, "rows": rows, "back": gp(Rect2(r.position.x + w / 2.0 - 110.0, r.end.y - 18.0 - S.THUMB, 220.0, S.THUMB)), "lw": lw / 2.0 + 4.0,
		"pw": w / 2.0, "ph": h / 2.0, "px": r.position.x / 2.0, "py": r.position.y / 2.0}


static func audio(ci: CanvasItem, size: Vector2, L: Dictionary, lit: Callable, ptr: Vector2) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2(-200, -100), size + Vector2(400, 200)), Color(S.HOLE, 0.7))
	var r: Rect2 = L["panel"]
	S.panel(ci, r)
	S.text(ci, Vector2(r.get_center().x, r.position.y + 22.0), "AUDIO", S.CYAN, S.HEAD, "c")
	for i in L["rows"].size():
		var bus: String = AudioOpts.BUSES[i]
		var row := dots(L["rows"][i])
		var pp := AudioOpts.parts(L["rows"][i], L["lw"])
		var tr := dots(pp["track"])
		var on: bool = lit.call(i)
		var v := int(AudioOpts.level.get(bus, 100))
		var ty := row.get_center().y - 10.5
		S.text(ci, Vector2(row.position.x, ty), AudioOpts.LABELS[bus], S.CYAN if on else S.TEXT)
		S.slot(ci, Rect2(tr.position.x, tr.get_center().y - 9.0, tr.size.x, 18.0), S.CYAN if on else S.LIT2)
		var kx := tr.position.x + roundf(tr.size.x * v / 100.0)
		if v > 0:
			ci.draw_rect(Rect2(tr.position.x + 3.0, tr.get_center().y - 5.0, maxf(0.0, kx - tr.position.x - 3.0), 10), Color("#2f9fb4"))
		S.slab(ci, Rect2(kx - 15.0, tr.get_center().y - 25.0, 30, 50), on)
		S.text(ci, Vector2(row.end.x + 28.0, ty), AudioOpts.shown(bus), S.FAINT if v == 0 else S.TEXT, S.LINE, "r")
	S.button(ci, dots(L["back"]), "BACK", false, "slate", (L["back"] as Rect2).has_point(ptr))


static func death(m) -> Array:
	var d: Dictionary = m.main.death_info()
	var lines: Array = (d["rows"] as Array).map(func(s): return [s, S.TEXT, S.LINE])
	if d["wakes"]:
		lines.append([str(d.get("line", "You wake in town.")), S.CYAN, S.LINE])
	lines.append([str(d["after"]), S.DIM, S.LINE])
	var b := {"id": "death", "label": str(d["button"]).to_upper(), "kind": "pink"}
	var g := float(d.get("guard", 0.0))
	if m._shown_t < g:
		b["k"] = m._shown_t / g
	return dialog(m, m.size, {"title": str(d["title"]), "color": S.BAD, "lines": lines, "rows": [[b]], "veil": 0.75, "wide": 800.0}, _ptr(m))


static func onelife(m) -> Array:
	var paras: Array = m.OneLife.told(m.main.hero_mode)
	var lines: Array = []
	for i in paras.size():
		lines.append([paras[i], S.BAD if i == 1 else S.TEXT, S.LINE])
	var b := {"id": "onelife", "label": str(m.OneLife.TOLD_BUTTON).to_upper(), "kind": "pink"}
	if m._shown_t < m.OneLife.GUARD:
		b["k"] = m._shown_t / m.OneLife.GUARD
	return dialog(m, m.size, {"title": m.OneLife.TOLD_TITLE, "color": S.BAD, "lines": lines, "rows": [[b]], "veil": 0.75, "wide": 960.0}, _ptr(m))


## THE LARGE MAP'S FRAME AND ITS LEGEND: [[colour, name, sign or ""], ...]; the map itself is minimap.gd's.
static func legend(m, items: Array, icon: Callable) -> void:
	m.draw_set_transform(Vector2.ZERO)
	var h := 40.0
	var y: float = m.size.y - h
	m.draw_rect(Rect2(-m.position.x, y, m.size.x + 400.0, h + 200.0), S.NIGHT)
	m.draw_rect(Rect2(-m.position.x, y - 2.0, m.size.x + 400.0, 2), S.EDGE)
	var n := S.LINE
	var w := 0.0
	for k in [S.LINE, S.LOW]:
		n = k
		w = 0.0
		for it in items:
			w += 26.0 + S.width(it[1], n) + 24.0
		if w - 24.0 <= m.size.x - 80.0:
			break
	var x: float = roundf((m.size.x - w + 24.0) / 2.0)
	for it in items:
		icon.call(it, Vector2(x + 8.0, y + 19.0))
		m.draw_set_transform(Vector2.ZERO)
		x += 26.0
		x += S.text(m, Vector2(x, y + 20.0 - 3.5 * n), str(it[1]).to_upper(), S.TEXT, n) + 24.0


# --- the fall's question: ad_revive.gd ---

static func revive(a) -> Array:
	var pass_: bool = a.has_pass()
	var lines: Array = []
	var yes := {"id": "yes", "kind": "pink"}
	var no := {"id": "no", "label": a.no_label()}
	if a._one():
		var by: String = a.OneLife.killed_line(a.main.hero)
		if by != "":
			lines.append([by, S.TEXT, S.LINE])
		var free_: bool = a.for_nothing()
		lines.append(["No-ads pass: rise again, no ad to watch." if pass_ else ("Rise again?" if free_ else "Watch an ad and rise again?"), S.TEXT, S.LINE])
		lines.append([a._note, S.BAD, S.LINE] if a._note != "" else ["Half your life, %s. %s" % ["back on your feet" if a.main.is_home(a.main.place) else "right where you fell", a.OneLife.once()], S.CYAN, S.LINE])
		lines.append(["Let go, and this hero is lost for good." if a.main.daily == null else "Let go, and today's floor is over. Your own heroes are safe.", S.BAD, S.LINE])
		yes["label"] = "RISE AGAIN" if pass_ or free_ else "WATCH AND RISE"
		yes["play"] = not (pass_ or free_)
		if a.main.daily != null:
			yes["label"] += ", + " + a.main.Daily.told(a.main.Daily.RISE_ADDS)
		yes["part"] = 1.6
	else:
		var hard: bool = str(a.main.hero_mode) == "hardcore"
		lines = [["Get back up?" if pass_ else "Watch an ad to get back up?", S.TEXT, S.LINE],
			["No-ads pass: no ad to watch." if pass_ else "Full life, right where you fell.", S.CYAN, S.LINE], ["Once per floor.", S.DIM, S.LINE]]
		if hard:
			lines.append(["%s: this hero is lost." % _cap(str(a.no_label()).to_lower()), S.BAD, S.LINE])
		yes["label"] = "GET UP" if pass_ else "WATCH AD"
		yes["play"] = not pass_
	if a.state == "watching":
		yes = {"id": "yes", "label": "WAIT...", "kind": "dead", "part": yes.get("part", 1.0)}
		no["kind"] = "dead"
	elif a._one() and a._asked_for < a.OneLife.GUARD:
		var k: float = a._asked_for / a.OneLife.GUARD
		yes["k"] = k
		yes["play"] = false
		no["k"] = k
	return dialog(a, a.size, {"title": "YOU FELL", "color": S.BAD, "lines": lines, "rows": [[yes, no]], "veil": 0.72, "wide": 880.0}, _ptr(a))


# --- the start screen: title.gd ---

const SIDE := 40.0


static func _edges(t) -> Array:
	var ins: Dictionary = t._safe()
	return [maxf(SIDE, float(ins["l"]) * 2.0 + 10.0), t.size.x - maxf(SIDE, float(ins["r"]) * 2.0 + 10.0), t.size.y - maxf(10.0, float(ins["b"]) * 2.0)]


## Whether the start screen is held so that the new pages fit it (sideways; else its old ones).
static func wide(t) -> bool:
	return S.ON and t.size.x >= 900.0 and t.size.x > t.size.y


## The buttons' places on the start screen and its options, game pixels: at the foot, in rows, each as high as a thumb.
static func title_rects(t, count: int, menu: bool) -> Array:
	S.fit_to(t.size.y)
	var e := _edges(t)
	var per := count if menu else (4 if t.size.x > 1150.0 else 3)
	var rows := ceili(float(count) / per)
	var gap := 8.0
	var bw := minf(300.0 if menu else 292.0, floorf((e[1] - e[0] - (per - 1) * gap) / per))
	var y0: float = e[2] - rows * S.THUMB - (rows - 1) * gap
	var out: Array = []
	for i in count:
		var row := i / per
		var n := mini(per, count - row * per)
		var x0: float = (e[0] + e[1]) / 2.0 - (n * bw + (n - 1) * gap) / 2.0
		out.append(gp(Rect2(roundf(x0 + (i - row * per) * (bw + gap)), y0 + row * (S.THUMB + gap), bw, S.THUMB)))
	return out


static func title_front(t, ci: CanvasItem, L: Dictionary) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	var items: Array = t._items()
	var top := float(L["rowsTop"]) * 2.0
	if t.page != "menu":
		ci.draw_rect(Rect2(Vector2.ZERO, t.size), Color(S.HOLE, 0.55))
	if preload("res://scripts/test_page.gd").on():
		var ins: Dictionary = t._safe()
		var at := Vector2(maxf(SIDE, float(ins["l"]) * 2.0 + 10.0), 14.0 + float(ins["t"]) * 2.0)
		S.slab(ci, Rect2(at, Vector2(118, 50)), true)
		S.text(ci, at + Vector2(59, 17), "TEST", S.CYAN, S.LINE, "c")
	# (the game's name, its pink shadow under it)
	var n := S.BIG
	var y := 24.0 if t.page != "menu" else maxf(16.0, float(L["nameY"]) * 2.0)
	S.text(ci, Vector2(t.size.x / 2.0 + 6.0, y + 6.0), str(t.K["title"]).to_upper(), S.PINK, n, "c")
	S.text(ci, Vector2(t.size.x / 2.0, y), str(t.K["title"]).to_upper(), S.TEXT, n, "c")
	if t.page == "options":
		S.text(ci, Vector2(t.size.x / 2.0, top - 40.0), "OPTIONS", S.CYAN, S.LINE, "c", true)
	for i in items.size():
		var m: Array = items[i]
		var r := dots(L["rects"][i])
		S.button(ci, r, str(m[1]), false, "pink" if m[4] else "slate", (L["rects"][i] as Rect2).has_point(t._pointer()))
		if str(m[2]) != "" and t.page == "menu":
			# (which hero CONTINUE carries on with)
			var w := S.width(m[2])
			var x := clampf(r.get_center().x, SIDE + w / 2.0, t.size.x - SIDE - w / 2.0)
			S.text(ci, Vector2(x, r.position.y - 32.0), str(m[2]), S.CYAN, S.LINE, "c", true)


## A page over the picture put back into the dark: its name, and BACK at the foot's left. Returns BACK's place, dots.
static func page_back(t) -> Rect2:
	S.fit_to(t.size.y)
	var e := _edges(t)
	return Rect2(e[0], e[2] - S.THUMB, 160.0, S.THUMB)


static func page_head(t, ci: CanvasItem, title: String, under := "") -> void:
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2.ZERO, t.size), Color(S.DEEP, 0.9))
	var e := _edges(t)
	var w := S.text(ci, Vector2(e[0], 18.0), title, S.TEXT, S.HEAD)
	if under != "":
		S.text(ci, Vector2(e[0] + w + 26.0, 31.0), under, S.DIM, S.fit(under, e[1] - e[0] - w - 26.0, [S.LINE, S.LOW]))
	var b := page_back(t)
	S.button(ci, b, "BACK", false, "slate", gp(b).has_point(t._pointer()))


static func about_lay(t) -> Dictionary:
	var b := page_back(t)
	var view := Rect2(b.position.x, 72.0, t.size.x - 2.0 * b.position.x, b.position.y - 14.0 - 72.0)
	if not is_equal_approx(t._ab_w, view.size.x):
		t._ab_w = view.size.x
		t._ab_rows = []
		var y := 0.0
		for r in t.About.rows():
			if r[1] == "gap":
				y += 10.0
				continue
			var n := S.LINE if r[1] == "head" else S.LOW
			for l in S.lines_of(str(r[0]), view.size.x - 56.0, n):
				t._ab_rows.append([l, r[1], y])
				y += 30.0 if r[1] == "head" else 19.0
	var total: float = float(t._ab_rows[-1][2]) + 24.0 if not t._ab_rows.is_empty() else 0.0
	var v := gp(view.grow(-10.0))
	return {"back": gp(b), "view": v, "total": total / 2.0, "most": maxf(0.0, total / 2.0 - v.size.y), "panel": view}


static func about(t, ci: CanvasItem) -> void:
	var L: Dictionary = t._about_layout()
	page_head(t, ci, "ABOUT")
	S.panel(ci, L["panel"], false)
	var v := dots(L["view"])
	for r in t._ab_rows:
		var y: float = v.position.y + float(r[2]) - t.ab_scroll * 2.0
		if y < v.position.y or y + 22.0 > v.end.y:
			continue
		S.text(ci, Vector2(v.position.x + 8.0, y), str(r[0]), S.CYAN if r[1] == "head" else S.TEXT, S.LINE if r[1] == "head" else S.LOW)
	if float(L["most"]) > 0.0:
		var h := maxf(40.0, v.size.y * v.size.y / (float(L["total"]) * 2.0))
		ci.draw_rect(Rect2(v.end.x - 8.0, v.position.y, 8, v.size.y), S.INK)
		S.cut(ci, Rect2(v.end.x - 8.0, v.position.y + (v.size.y - h) * t.ab_scroll / float(L["most"]), 8, h), S.LIT, 2.0)


## The level select: a row of floors for each part of the way down, its name before it.
static func floors_lay(t) -> Dictionary:
	var b := page_back(t)
	var last: int = t._last_floor()
	var rows: Array = t.FLOOR_ROWS.filter(func(r): return int(r[1]) <= last)
	var heads: Array = []
	var floors: Array = []
	var x0 := b.position.x
	var x1: float = t.size.x - b.position.x
	var hw := 0.0
	for r in rows:
		hw = maxf(hw, S.width(r[0]))
	hw = minf(hw + 24.0, (x1 - x0) * 0.42)
	var bw := minf(150.0, floorf((x1 - x0 - hw - 4.0 * 8.0) / 5.0))
	var pitch := minf(S.THUMB + 14.0, (b.position.y - 84.0) / rows.size())
	var y := 78.0
	for r in rows:
		heads.append([r[0], Vector2(x0, y + S.THUMB / 2.0 - 13.0), hw - 16.0])
		for d in range(int(r[1]), mini(int(r[2]), last) + 1):
			floors.append([d, gp(Rect2(x0 + hw + (d - int(r[1])) * (bw + 8.0), y, bw, S.THUMB))])
		y += pitch
	return {"heads": heads, "floors": floors, "back": gp(b)}


static func floors(t, ci: CanvasItem) -> void:
	var L: Dictionary = t._floors_layout()
	page_head(t, ci, "LEVEL SELECT", "A test hero, geared for the floor. Not saved.")
	for h in L["heads"]:
		S.text(ci, h[1], h[0], S.DIM, S.fit(h[0], h[2], [S.LINE, S.LOW]))
	for f in L["floors"]:
		S.button(ci, dots(f[1]), str(f[0]), false, "slate", (f[1] as Rect2).has_point(t._pointer()))


# --- the start screen's Lexicon ---

## Which of a word's four texts is read there.
static var lex_side := "front"
static var lex_scroll := 0.0
static var _lex_of := ""


static func lex_lay(t) -> Dictionary:
	S.fit_to(t.size.y)
	var e := _edges(t)
	var ids: Array = Words.data()["ids"]
	var pages: Array = preload("res://scripts/class_words.gd").lex_pages(t._found)
	var found: Array = ids.filter(t._found)
	if t.lx_sel != "" and not t._found(t.lx_sel):
		t.lx_sel = ""
	if t.lx_sel == "" and not found.is_empty():
		t.lx_sel = found[0]
	var at: int = t.lx_tab if t.lx_tab >= 0 and t.lx_tab < pages.size() else (t._page_of(t.lx_sel) if t.lx_sel != "" else 0)
	var listed: Array = pages[at]["words"]
	var th := S.THUMB
	var close := Rect2(e[1] - 160.0, 8.0, 160.0, th)
	# (the pages' names in one row under the head; two rows if they are too many)
	var tabs: Array = []
	var per: int = pages.size() if (e[1] - e[0]) / pages.size() >= 116.0 else ceili(pages.size() / 2.0)
	var tw := floorf((e[1] - e[0] + 6.0) / per)
	for i in pages.size():
		tabs.append(gp(Rect2(e[0] + (i % per) * tw, 8.0 + th + 6.0 + (i / per) * (th - 4.0), tw - 6.0, th - 8.0)))
	var y0: float = float((tabs[-1] as Rect2).end.y) * 2.0 + 10.0
	# (its words at the left, each its stone; as large as they go in)
	var lw: float = floorf((e[1] - e[0]) * 0.44)
	var high: float = e[2] - y0
	var z := 78.0
	while z > 50.0 and ceilf(listed.size() / floorf(lw / z)) * z > high:
		z -= 1.0
	var cols := int(floorf(lw / z))
	var cells: Array = []
	for i in listed.size():
		cells.append([gp(Rect2(e[0] + (i % cols) * z, y0 + floorf(float(i) / cols) * z, z - 5.0, z - 5.0)), listed[i]])
	# (few enough: two in a row, each with its name)
	if ceilf(listed.size() / 2.0) * th <= high + 6.0:
		cells = []
		var cw := floorf(lw / 2.0)
		for i in listed.size():
			cells.append([gp(Rect2(e[0] + (i % 2) * cw, y0 + floorf(i / 2.0) * (th + 4.0 if ceilf(listed.size() / 2.0) * (th + 4.0) <= high + 6.0 else th), cw - 6.0, th - 2.0)), listed[i]])
	var open: String = t.lx_sel if t.lx_sel != "" and listed.has(t.lx_sel) else ""
	if open == "":
		for w in listed:
			if t._found(w):
				open = w
				break
	var page := Rect2(e[0] + lw + 10.0, y0, e[1] - e[0] - lw - 10.0, high)
	var sides: Array = []
	if open != "":
		var bw := floorf((page.size.x - 24.0 + 4.0) / 4.0)
		var i := 0
		for q in [["front", "IN FRONT"], ["behind", "BEHIND"], ["gear", "GEAR"], ["dungeon", "FLOOR"]]:
			sides.append([gp(Rect2(page.position.x + 12.0 + i * bw, page.position.y + 82.0, bw - 4.0, th - 8.0)), q[0], q[1]])
			i += 1
	return {"px": 0.0, "py": 0.0, "pw": t.size.x / 2.0, "ph": t.size.y / 2.0, "found": found, "ids": ids, "pages": pages, "at": at, "tabs": tabs, "cells": cells, "open": open,
		"chips": [], "close": gp(close), "page": page, "sides": sides}


## What a word does there, and whether it is known.
static func _lex_text(t, w: String, side: String) -> Array:
	var wd: Dictionary = Words.word(w)
	var k: Dictionary = t.main.loot._know(w)
	if not bool(k.get(side, false)):
		return ["Undiscovered.", false]
	match side:
		"front":
			return [str(wd["frontText"]), true]
		"behind":
			return [str(wd["behindText"]), true]
		"gear":
			var pg: Dictionary = Words.data()["page"].get(w, {"gear": [], "note": ""})
			var rows: Array = (pg["gearMana"] if t.main.loot.limit == "mana" and pg.has("gearMana") else pg["gear"]).duplicate()
			if str(pg.get("note", "")) != "" and str(wd.get("kind", "")) in ["meld", "rank"]:
				rows.append(pg["note"])
			return ["\n".join(rows.map(func(q): return str(q))), true]
	var ft: String = str(wd.get("monsterText", ""))
	if str(wd.get("kind", "")) in ["meld", "rank"]:
		ft = str(t.FoeWords.page(w))
	return ["Every monster on it: " + ft, true]


static func lex(t, ci: CanvasItem) -> void:
	var L: Dictionary = t._lex_layout()
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2.ZERO, t.size), S.DEEP)
	var e := _edges(t)
	var CW := preload("res://scripts/class_words.gd")
	var n_found: int = CW.lex_found_count(t._found) if CW.lexicon_own_on() else (L["found"] as Array).size()
	var n_all: int = CW.lex_total(t._found) if CW.lexicon_own_on() else (L["ids"] as Array).size()
	var hw := S.text(ci, Vector2(e[0], 18.0), "LEXICON", S.CYAN, S.HEAD)
	S.text(ci, Vector2(e[0] + hw + 26.0, 31.0), "%d of %d words found" % [n_found, n_all], S.DIM)
	var ptr: Vector2 = t._pointer()
	S.button(ci, dots(L["close"]), "CLOSE", false, "slate", (L["close"] as Rect2).has_point(ptr))
	for i in L["tabs"].size():
		var nm := str(L["pages"][i]["name"]).to_upper()
		S.button(ci, dots(L["tabs"][i]), nm, i == int(L["at"]), "slate", (L["tabs"][i] as Rect2).has_point(ptr))
	var loot = t.main.loot
	for c in L["cells"]:
		var r := dots(c[0])
		var w: String = c[1]
		if not t._found(w):
			S.slot(ci, r, S.RIM)
			S.text(ci, r.get_center() - Vector2(0, 10), "?" if r.size.x < 100.0 else "? ? ?", S.FAINT, S.LINE, "c")
			continue
		var on: bool = L["open"] == w
		var d := S.slab(ci, r, on, "slate", (c[0] as Rect2).has_point(ptr))
		var named: bool = r.size.x > 100.0
		if named:
			var nm := str(Words.word(w)["name"]).to_upper()
			var n := S.fit(nm, r.size.x - 72.0, [S.LINE, S.LOW])
			S.text(ci, Vector2(r.position.x + 62.0, r.get_center().y - 3.5 * n + d), nm, S.CYAN if on else loot.word_color(w), n)
		S.stone(ci, (Vector2(r.position.x + 33.0, r.get_center().y) if named else r.get_center()) + Vector2(0, d), w, t._word_pics(), loot.sheet, 48.0 if r.size.x >= 54.0 else 36.0, Color.WHITE, Words.is_meld(w) or Words.is_rank(w))
		# (the words kept in it for the next hero, how many)
		var kept := int(loot.lexicon.get(w, 0))
		if kept > 0:
			S.text(ci, Vector2(r.end.x - 5.0, r.end.y - 28.0 + d), str(kept), Color.WHITE, S.LINE, "r", true)
	var pr: Rect2 = L["page"]
	S.panel(ci, pr)
	var open: String = L["open"]
	if open == "":
		var y := pr.position.y + 24.0
		for l in S.wrap("No word of this page found yet." if not (L["found"] as Array).is_empty() else "No word found yet. The first lies in a satchel, half way through the first floor.", pr.size.x - 40.0):
			S.text(ci, Vector2(pr.position.x + 20.0, y), l, S.DIM)
			y += 27.0
		return
	if _lex_of != open:
		_lex_of = open
		lex_side = "front"
		lex_scroll = 0.0
	var wc: Color = loot.word_color(open)
	S.stone(ci, pr.position + Vector2(46, 44), open, t._word_pics(), loot.sheet, 60.0, Color.WHITE, Words.is_meld(open) or Words.is_rank(open))
	var name_ := str(Words.word(open)["name"]).to_upper()
	S.text(ci, pr.position + Vector2(88, 16), name_, wc, S.fit(name_, pr.size.x - 130.0, [S.HEAD, 4, S.LINE]))
	var grows := str(t.H["words"].get(open, {}).get("grows", ""))
	if grows != "":
		S.text(ci, pr.position + Vector2(88, 58), grows.to_upper(), S.DIM, S.LOW)
	for q in L["sides"]:
		S.button(ci, dots(q[0]), q[2], lex_side == q[1], "slate", (q[0] as Rect2).has_point(ptr))
	var y := pr.position.y + 82.0 + S.THUMB + 4.0
	var said := _lex_text(t, open, lex_side)
	var n := S.LINE
	var step := 26.0
	var lines: Array = S.lines_of(str(Words.word(open)["about"]), pr.size.x - 40.0, n).map(func(l): return [l, S.DIM])
	lines.append_array(S.lines_of(said[0], pr.size.x - 40.0, n).map(func(l): return [l, S.TEXT if said[1] else S.FAINT]))
	if lines.size() * step > pr.end.y - 10.0 - y:
		lines = S.lines_of(said[0], pr.size.x - 40.0, n).map(func(l): return [l, S.TEXT if said[1] else S.FAINT])
	if lines.size() * step > pr.end.y - 10.0 - y:
		n = S.LOW
		step = 19.0
		lines = S.lines_of(said[0], pr.size.x - 40.0, n).map(func(l): return [l, S.TEXT if said[1] else S.FAINT])
	for l in lines:
		if y + 7.0 * n > pr.end.y - 6.0:
			break
		S.text(ci, Vector2(pr.position.x + 20.0, y), l[0], l[1], n)
		y += step


static func lex_press(t, p: Vector2) -> bool:
	for q in t._lex_layout()["sides"]:
		if (q[0] as Rect2).has_point(p):
			t._click()
			lex_side = q[1]
			return true
	return false
