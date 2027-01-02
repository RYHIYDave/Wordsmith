## THE PAGES BEHIND THE GAME PAINTED ANEW (MENUS_ANEW: slate.gd ON): the pause panel and its audio, the fall's question and its last screen, ONE
## LIFE's word, the start screen's pages (options, audio, about, level select, the Lexicon) and the test page. What each says and what its buttons
## do is still minimap.gd's, ad_revive.gd's, title.gd's and test_page_panel.gd's; here is where it stands and how it looks.
##   All of it in the screen's own dots; what is pressed is handed back in game pixels, two dots each, as those scripts read it.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const AudioOpts := preload("res://scripts/audio_opts.gd")
const Words := preload("res://scripts/words.gd")
const Touch := preload("res://scripts/touch.gd")


static func gp(r: Rect2) -> Rect2:
	return Rect2(r.position / 2.0, r.size / 2.0)


static func dots(r: Rect2) -> Rect2:
	return Rect2(r.position * 2.0, r.size * 2.0)


## A press at `p` beside what is drawn at `rs` (all in game pixels), as one on the nearest whose place hears it (slate.gd near).
static func near(p: Vector2, rs: Array) -> Vector2:
	return S.near(p * 2.0, rs.map(func(r): return dots(r))) / 2.0 if S.ON else p


## The longest a switch's name becomes as it is turned: its button is as wide as that from the first, and stands still under the finger.
static func widest(s: String) -> String:
	var all: Array = []
	if s.begins_with("ATTACKS: "):
		all = Touch.LABEL.values() if s in Touch.LABEL.values() else Touch.MOUSE_LABEL.values()
	elif s.begins_with("MOVE: "):
		all = Touch.SIDES_LABEL.values()
	elif s.ends_with(": ON"):
		return s.trim_suffix("ON") + "OFF"
	for q in all:
		if S.width(q) > S.width(s):
			s = q
	return s


## A PANEL THAT ASKS OR TELLS, in the middle of `size`. `d`: title, color, lines [[text, colour, letters' size]], pairs [[name, what]] (two
## columns), rows [[{id, label, kind, k, icon}, ...], ...] of buttons (`k` 0 to 1: a button that waits, filling; id "": nothing to press), wide,
## veil. Returns [[the button's place, game pixels, its id], ...].
static func dialog(ci: CanvasItem, size: Vector2, d: Dictionary, ptr := Vector2(-1, -1)) -> Array:
	S.fit_to(size.y)
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(-ci.position if ci is Control else Vector2.ZERO, size + Vector2(400, 200)), Color(S.HOLE, float(d.get("veil", 0.7))))
	var w := minf(size.x - 60.0, float(d.get("wide", 760.0)) * (0.7 if S.LINE == 2 else 1.0))
	var side := S.u(34.0)
	var inner := w - 2.0 * side
	var th := S.TALL
	var gap := 10.0
	var title := 7.0 * S.HEAD
	var pp := S.STEP + 2.0
	var rows: Array = d.get("rows", [])
	var pairs: Array = d.get("pairs", [])
	var room := size.y - 16.0 - 20.0 - title - 16.0 - rows.size() * (th + gap) - 18.0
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
				tall += 7.0 * m + 5.0
			tall += 5.0
		if tall + ceilf(pairs.size() / 2.0) * pp <= room:
			break
	var pairs_h := ceilf(pairs.size() / 2.0) * pp + (10.0 if not pairs.is_empty() else 0.0)
	var h := 20.0 + title + 16.0 + tall + pairs_h + rows.size() * (th + gap) + 18.0
	var r := Rect2(Vector2((size.x - w) / 2.0, maxf(8.0, (size.y - h) / 2.0)).round(), Vector2(w, roundf(h)))
	S.panel(ci, r)
	var mid := r.position.x + w / 2.0
	S.text(ci, Vector2(mid, r.position.y + 20.0), str(d["title"]), d.get("color", S.TEXT), S.HEAD, "c")
	var y := r.position.y + 36.0 + title
	for l in told:
		S.text(ci, Vector2(mid, y + l[3]), l[0], l[1], l[2], "c")
	y += tall
	# (what they say all in one size)
	var pn := S.LINE
	for p in pairs:
		pn = mini(pn, S.fit(str(p[1]), inner / 2.0 - side / 2.0 - S.width(str(p[0]).to_upper()) - 14.0, [S.LINE, S.LOW]))
	for i in pairs.size():
		var x := r.position.x + side + (i % 2) * (inner / 2.0 + side / 2.0)
		var at := Vector2(x, y + floorf(i / 2.0) * pp)
		S.text(ci, at, str(pairs[i][0]).to_upper(), S.DIM)
		S.text(ci, at + Vector2(inner / 2.0 - side / 2.0, S.CAP - 7.0 * pn), str(pairs[i][1]), S.TEXT, pn, "r")
	var hits: Array = []
	y = r.end.y - 18.0 - rows.size() * (th + gap) + gap
	# (every button of it in one size; a row's buttons alike in width while their names let them)
	var bn := S.one_size(rows.map(func(row): return row.map(func(b): return widest(str(b["label"])))), inner, gap)
	for row in rows:
		var ws: Array = S.shares(row.map(func(b): return widest(str(b["label"]))), inner, bn, gap)
		var x := r.position.x + side
		for i in row.size():
			var b: Dictionary = row[i]
			var br := Rect2(x, y, ws[i] if i < row.size() - 1 else r.end.x - side - x, th)
			x = br.end.x + gap
			var hot := gp(br).has_point(ptr)
			if b.has("k"):
				S.button(ci, br, b["label"], false, "dead", false, bn)
				ci.draw_rect(Rect2(br.position.x + 4.0, br.end.y - 8.0, (br.size.x - 8.0) * clampf(float(b["k"]), 0.0, 1.0), 3), S.DIM)
			elif b.has("color"):
				var up := S.slab(ci, br, false, "slate", hot)
				S.text(ci, Vector2(br.get_center().x, br.get_center().y - 3.5 * bn + up), b["label"], b["color"], bn, "c")
			else:
				S.button(ci, br, b["label"], bool(b.get("down", false)), str(b.get("kind", "slate")), hot, bn)
			if b.get("play", false):
				# (the sign of a film to be watched)
				var tw := S.width(b["label"], bn)
				for j in 7:
					ci.draw_rect(Rect2(br.get_center().x - tw / 2.0 - 10.0 * S.LINE, br.get_center().y - 1.0 - 3.5 * S.LINE + j * S.LINE, (mini(j, 6 - j) + 1) * (S.LINE + 1.0), S.LINE), Color.WHITE)
			if str(b["id"]) != "":
				hits.append([br, b["id"]])
		y += th + gap
	# (what hears the finger is larger than what is drawn)
	var hears: Array = S.apart(hits.map(func(q): return q[0]))
	for i in hits.size():
		hits[i][0] = gp(hears[i])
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
			b = {"id": "", "label": "NO-ADS PASS: BOUGHT", "kind": "dead"}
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
	if main.can_exit():
		last.append({"id": "exit", "label": "NOT SAVED. AGAIN?" if m.unsaved else "SAVE AND EXIT", "part": 1.35})
	if not m.held_in():
		var s: String = "LEAVE" if main.trial > 0 or main.practice else ("GIVE UP" if main.OneRun.on() else "END RUN")
		last.append({"id": "quit", "label": s + "?" if m.end_armed else s, "color": S.BAD})
	rows.append(last)
	var d := {"title": "PAUSED", "color": S.CYAN, "rows": rows, "wide": 900.0, "pairs": help.map(func(r): return [r[0], _cap(r[1])])}
	# (THE PORTAL RUN: which level he is on)
	if main.PortalRun.active(main) and not main.is_home(main.place):
		d["lines"] = [[main.PortalRun.name_here(main), S.TEXT, S.LINE]]
		if main.can_exit():
			d["lines"].append(["You can exit at any time. The floor stays just as you leave the floor.", S.DIM, S.LOW])
	if m.end_armed:
		var cn: Dictionary = Words.data()["classes"].get(main.hero.cls, {})
		var who := str(cn.get("name", str(main.hero.cls).capitalize()))
		d["pairs"] = []
		d["title"] = "GIVE THIS HERO UP?" if main.OneRun.on() else "END THIS RUN?"
		d["color"] = S.BAD
		d["lines"] = [["Your %s will be deleted for good." % who, S.TEXT, S.LINE], ["You keep the Lexicon and the stash.", S.DIM, S.LINE],
			["Press %s once more to delete the hero." % ("GIVE UP" if main.OneRun.on() else "END RUN"), S.BAD, S.LINE]]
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
	var w := minf(size.x - 80.0, S.u(860.0))
	var rh := S.THUMB if S.LINE > 2 else 56.0
	var top := 7.0 * S.HEAD + 38.0
	var h := top + n * (rh + 4.0) + 12.0 + S.TALL + 18.0
	var r := Rect2(Vector2((size.x - w) / 2.0, maxf(8.0, (size.y - h) / 2.0)).round(), Vector2(w, h))
	var rows: Array = []
	for i in n:
		rows.append(gp(Rect2(r.position.x + 28.0, r.position.y + top + i * (rh + 4.0), w - 84.0, rh)))
	var lw := 0.0
	for b in AudioOpts.BUSES:
		lw = maxf(lw, S.width(AudioOpts.LABELS[b]))
	return {"panel": r, "rows": rows, "back": gp(Rect2(r.position.x + w / 2.0 - S.u(90.0), r.end.y - 18.0 - S.TALL, 2.0 * S.u(90.0), S.TALL)), "lw": lw / 2.0 + 4.0,
		"pw": w / 2.0, "ph": h / 2.0, "px": r.position.x / 2.0, "py": r.position.y / 2.0}


static func audio(ci: CanvasItem, size: Vector2, L: Dictionary, lit: Callable, ptr: Vector2) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2(-200, -100), size + Vector2(400, 200)), Color(S.HOLE, 0.7))
	var r: Rect2 = L["panel"]
	S.panel(ci, r)
	S.text(ci, Vector2(r.get_center().x, r.position.y + 20.0), "AUDIO", S.CYAN, S.HEAD, "c")
	for i in L["rows"].size():
		var bus: String = AudioOpts.BUSES[i]
		var row := dots(L["rows"][i])
		var pp := AudioOpts.parts(L["rows"][i], L["lw"])
		var tr := dots(pp["track"])
		var on: bool = lit.call(i)
		var v := int(AudioOpts.level.get(bus, 100))
		var ty := row.get_center().y - S.CAP / 2.0
		S.text(ci, Vector2(row.position.x, ty), AudioOpts.LABELS[bus], S.CYAN if on else S.TEXT)
		S.slot(ci, Rect2(tr.position.x, tr.get_center().y - 7.0, tr.size.x, 14.0), S.CYAN if on else S.LIT2)
		var kx := tr.position.x + roundf(tr.size.x * v / 100.0)
		if v > 0:
			ci.draw_rect(Rect2(tr.position.x + 3.0, tr.get_center().y - 4.0, maxf(0.0, kx - tr.position.x - 3.0), 8), Color("#2f9fb4"))
		S.slab(ci, Rect2(kx - S.u(15.0), tr.get_center().y - S.u(25.0), 2.0 * S.u(15.0), 2.0 * S.u(25.0)), on)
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
		lines.append(["Rise again without an ad: you own the no-ads pass." if pass_ else ("Rise again?" if free_ else "Watch an ad to rise again?"), S.TEXT, S.LINE])
		lines.append([a._note, S.BAD, S.LINE] if a._note != "" else ["You rise %s with 50%% of your life. %s" % ["in town" if a.main.is_home(a.main.place) else "where you fell", a.OneLife.once()], S.CYAN, S.LINE])
		lines.append(["If you do not rise again, this hero is dead for good." if a.main.daily == null else a.main.PortalRun.named_level("If you do not rise again, today's floor is over. Your own heroes are safe."), S.BAD, S.LINE])
		yes["label"] = "RISE AGAIN" if pass_ or free_ else "WATCH AND RISE"
		yes["play"] = not (pass_ or free_)
		if a.main.daily != null:
			yes["label"] += ", + " + a.main.Daily.told(a.main.Daily.RISE_ADDS)
		yes["part"] = 1.6
	else:
		var hard: bool = str(a.main.hero_mode) == "hardcore"
		lines = [["Rise again?" if pass_ else "Watch an ad to rise again?", S.TEXT, S.LINE],
			["You own the no-ads pass: no ad to watch." if pass_ else "You rise with full life where you fell.", S.CYAN, S.LINE], ["You can rise again once per floor.", S.DIM, S.LINE]]
		if hard:
			lines.append(["%s: this hero is dead for good." % _cap(str(a.no_label()).to_lower()), S.BAD, S.LINE])
		yes["label"] = "RISE AGAIN" if pass_ else "WATCH AD"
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
	return S.ON and t.size.x >= 760.0 and t.size.x > t.size.y


## The buttons' places on the start screen and its options, game pixels: at the foot, in rows, each as high as a thumb; all their names in one size.
static var title_n := S.LINE


static func title_rects(t, items: Array, menu: bool) -> Array:
	S.fit_to(t.size.y)
	var e := _edges(t)
	var gap := 14.0 if S.LINE == 2 else 8.0
	var room: float = e[1] - e[0]
	var names: Array = items.map(func(q): return widest(str(q[1])))
	# (four to a row, or three; where not every name has room so, as many to a row as have it)
	var per := names.size() if menu else (4 if t.size.x > 1150.0 else 3)
	var rows: Array = []
	for i in range(0, names.size(), per):
		rows.append(names.slice(i, i + per))
	title_n = S.LINE
	if not rows.all(func(row): return row.reduce(func(a, s): return a + S.width(s) + 24.0 + gap, -gap) <= room):
		rows = [[]]
		var x := -gap
		for s in names:
			x += S.width(s) + 24.0 + gap
			if x > room:
				rows.append([])
				x = S.width(s) + 24.0
			rows[-1].append(s)
		if menu and rows.size() > 1 or names.any(func(s): return S.width(s) + 24.0 > room):
			title_n = S.LOW
			rows = [names] if menu else rows
	var y0: float = e[2] - 4.0 - rows.size() * S.TALL - (rows.size() - 1) * gap
	var out: Array = []
	# (options: its rows' buttons under one another, a column as wide as its longest name, where there is room for that)
	var cols: Array = []
	if not menu and rows.size() > 1 and rows.all(func(row): return row.size() <= rows[0].size()):
		cols = range(rows[0].size()).map(func(k): return rows.reduce(func(m, row): return maxf(m, S.width(row[k], title_n) + 28.0 if k < row.size() else 0.0), 0.0))
		if cols.reduce(func(a, w): return a + w, 0.0) + gap * (cols.size() - 1) > room:
			cols = []
	for i in rows.size():
		var ws: Array = cols.slice(0, rows[i].size()) if not cols.is_empty() else S.shares(rows[i], room, title_n, gap, S.u(230.0) if menu else S.u(260.0), 24.0)
		var x: float = (e[0] + e[1]) / 2.0 - ((cols if not cols.is_empty() else ws).reduce(func(a, w): return a + w, 0.0) + gap * ((cols if not cols.is_empty() else ws).size() - 1)) / 2.0
		for w in ws:
			out.append(gp(Rect2(roundf(x), y0 + i * (S.TALL + gap), w, S.TALL)))
			x += w + gap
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
		S.slab(ci, Rect2(at, Vector2(S.u(118.0), S.TALL)), true)
		S.text(ci, at + Vector2(S.u(118.0) / 2.0, (S.TALL - S.CAP) / 2.0 + 1.0), "TEST", S.CYAN, S.LINE, "c")
	# (the game's name, its pink shadow under it; painted anew it is in the picture: title_anew.gd)
	if not t.Anew.on():
		var n := S.BIG
		var y := 24.0 if t.page != "menu" else maxf(16.0, float(L["nameY"]) * 2.0)
		S.text(ci, Vector2(t.size.x / 2.0 + 6.0, y + 6.0), str(t.K["title"]).to_upper(), S.PINK, n, "c")
		S.text(ci, Vector2(t.size.x / 2.0, y), str(t.K["title"]).to_upper(), S.TEXT, n, "c")
	if t.page == "options":
		S.text(ci, Vector2(t.size.x / 2.0, top - S.CAP - 16.0), "OPTIONS", S.CYAN, S.LINE, "c", true)
	for i in items.size():
		var m: Array = items[i]
		var r := dots(L["rects"][i])
		S.button(ci, r, str(m[1]), false, "pink" if m[4] else "slate", (L["rects"][i] as Rect2).has_point(t._pointer()), title_n)
		if str(m[2]) != "" and t.page == "menu":
			# (which hero CONTINUE carries on with)
			var w := S.width(m[2])
			var x := clampf(r.get_center().x, SIDE + w / 2.0, t.size.x - SIDE - w / 2.0)
			S.text(ci, Vector2(x, r.position.y - S.CAP - 10.0), str(m[2]), S.CYAN, S.LINE, "c", true)


## A page over the picture put back into the dark: its name, and BACK at the foot's left. Returns BACK's place, dots.
static func page_back(t) -> Rect2:
	S.fit_to(t.size.y)
	var e := _edges(t)
	return Rect2(e[0], e[2] - 4.0 - S.TALL, S.u(160.0), S.TALL)


static func page_head(t, ci: CanvasItem, title: String, under := "") -> void:
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2.ZERO, t.size), Color(S.DEEP, 0.9))
	var e := _edges(t)
	var w := S.text(ci, Vector2(e[0], 18.0), title, S.TEXT, S.HEAD)
	if under != "":
		S.text(ci, Vector2(e[0] + w + 22.0, 18.0 + 7.0 * (S.HEAD - S.LINE)), under, S.DIM, S.fit(under, e[1] - e[0] - w - 26.0, [S.LINE, S.LOW]))
	var b := page_back(t)
	S.button(ci, b, "BACK", false, "slate", gp(b).has_point(t._pointer()))


static func about_lay(t) -> Dictionary:
	var b := page_back(t)
	var top := 36.0 + 7.0 * S.HEAD
	var view := Rect2(b.position.x, top, t.size.x - 2.0 * b.position.x, b.position.y - 14.0 - top)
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
				y += S.STEP + 4.0 if r[1] == "head" else 19.0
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
		if y < v.position.y or y + S.CAP + 1.0 > v.end.y:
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
	var bw := minf(S.u(150.0), floorf((x1 - x0 - hw - 4.0 * 8.0) / 5.0))
	var pitch := minf(S.TALL + 18.0, (b.position.y - 84.0) / rows.size())
	var y := 44.0 + 7.0 * S.HEAD
	for r in rows:
		heads.append([r[0], Vector2(x0, y + S.TALL / 2.0 - S.CAP / 2.0 - 1.0), hw - 16.0])
		for d in range(int(r[1]), mini(int(r[2]), last) + 1):
			floors.append([d, gp(Rect2(x0 + hw + (d - int(r[1])) * (bw + 12.0), y, bw, S.TALL))])
		y += pitch
	return {"heads": heads, "floors": floors, "back": gp(b)}


static func floors(t, ci: CanvasItem) -> void:
	var L: Dictionary = t._floors_layout()
	page_head(t, ci, "FLOOR SELECT", "A test hero, geared for the floor. Not saved.")
	var hn := S.fit_all(L["heads"].map(func(h): return h[0]), L["heads"][0][2] if not L["heads"].is_empty() else 0.0)
	for h in L["heads"]:
		S.text(ci, h[1], h[0], S.DIM, hn)
	for f in L["floors"]:
		S.button(ci, dots(f[1]), str(f[0]), false, "slate", (f[1] as Rect2).has_point(t._pointer()))


# --- the start screen's Lexicon ---

## Which of a word's four texts is read there.
static var lex_side := "front"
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
	var th := S.TALL
	var close := Rect2(e[1] - S.u(160.0), 10.0, S.u(160.0), th)
	# (the pages' names in one row under the head; two rows if they are too many)
	var tabs: Array = []
	var per: int = pages.size() if (e[1] - e[0]) / pages.size() >= S.u(116.0) else ceili(pages.size() / 2.0)
	var tw := floorf((e[1] - e[0] + 6.0) / per)
	for i in pages.size():
		tabs.append(gp(Rect2(e[0] + (i % per) * tw, 10.0 + th + 10.0 + (i / per) * (th + 8.0), tw - 6.0, th)))
	var y0: float = float((tabs[-1] as Rect2).end.y) * 2.0 + 14.0
	# (its words at the left, each its stone; as large as they go in)
	var lw: float = floorf((e[1] - e[0]) * 0.44)
	var high: float = e[2] - y0
	var z := S.u(78.0) + 6.0
	while z > 50.0 and ceilf(listed.size() / floorf(lw / z)) * z > high:
		z -= 1.0
	var cols := int(floorf(lw / z))
	var cells: Array = []
	for i in listed.size():
		cells.append([gp(Rect2(e[0] + (i % cols) * z, y0 + floorf(float(i) / cols) * z, z - 5.0, z - 5.0)), listed[i]])
	# (few enough: two in a row, each with its name)
	var rows2 := ceilf(listed.size() / 2.0)
	if rows2 * (th + 2.0) <= high + 6.0:
		cells = []
		var cw := floorf(lw / 2.0)
		for i in listed.size():
			cells.append([gp(Rect2(e[0] + (i % 2) * cw, y0 + floorf(i / 2.0) * minf(th + 12.0, floorf((high + 6.0) / rows2)), cw - 10.0, th)), listed[i]])
	var open: String = t.lx_sel if t.lx_sel != "" and listed.has(t.lx_sel) else ""
	if open == "":
		for w in listed:
			if t._found(w):
				open = w
				break
	var page := Rect2(e[0] + lw + 10.0, y0, e[1] - e[0] - lw - 10.0, high)
	var sides: Array = []
	if open != "":
		var rs := side_places(page)
		for i in 4:
			sides.append([gp(rs[i][0]), SIDES[i][0], SIDES[i][1]])
	return {"px": 0.0, "py": 0.0, "pw": t.size.x / 2.0, "ph": t.size.y / 2.0, "found": found, "ids": ids, "pages": pages, "at": at, "tabs": tabs, "cells": cells, "open": open,
		"chips": [], "close": gp(close), "page": page, "sides": sides}


const FoeWords := preload("res://scripts/foe_words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const SIDES := [["front", "IN FRONT"], ["behind", "BEHIND"], ["gear", "GEAR"], ["dungeon", "FLOOR"]]


## What a word does there, and whether it is known.
static func word_text(loot, w: String, side: String) -> Array:
	var wd: Dictionary = Words.word(w)
	var k: Dictionary = loot._know(w)
	var door: bool = DoorWords.is_door(w)
	if not bool(k.get(side, false)) and not door:
		return ["Undiscovered.", false]
	match side:
		"front":
			return [str(wd["frontText"]), true]
		"behind":
			return [str(wd["frontText"] if door else wd["behindText"]), true]
		"gear":
			var pg: Dictionary = Words.data()["page"].get(w, {"gear": [], "note": ""})
			var rows: Array = (pg["gearMana"] if loot.limit == "mana" and pg.has("gearMana") else pg["gear"]).duplicate()
			if str(pg.get("note", "")) != "" and str(wd.get("kind", "")) in ["meld", "rank"]:
				rows.append(pg["note"])
			return ["\n".join(rows.map(func(q): return str(q))), true]
	if door:
		return [DoorWords.line(w), true]
	var ft: String = str(wd.get("monsterText", ""))
	if str(wd.get("kind", "")) in ["meld", "rank"]:
		ft = str(FoeWords.page(w))
	return ["Every monster on the floor: " + ft, true]


## (its four buttons' places in the panel `pr`; a low panel keeps less for its head)
static func side_places(pr: Rect2) -> Array:
	var low := pr.size.y < 330.0
	return S.row_of(SIDES.map(func(q): return q[1]), pr.position.x + 12.0, pr.end.x - 12.0, pr.position.y + (60.0 if low else 78.0), S.TALL, 6.0)


## A WORD READ: its stone, its name, what it grows with, and one of its four texts, large, by four buttons. Returns the buttons [[place in dots,
## which], ...].
static func word_panel(ci: CanvasItem, loot, grows: String, pr: Rect2, w: String, side: String, ptr := Vector2(-1, -1)) -> Array:
	S.panel(ci, pr)
	var low := pr.size.y < 330.0
	S.stone(ci, pr.position + (Vector2(42, 34) if low else Vector2(46, 44)), w, 48.0 if low else 60.0)
	var name_ := str(Words.word(w)["name"]).to_upper()
	S.text(ci, pr.position + (Vector2(76, 33.0 - 3.5 * S.HEAD) if low else Vector2(88, 20)), name_, loot.word_color(w), S.fit(name_, pr.size.x - 130.0, [S.HEAD, S.LINE]))
	if grows != "" and not low:
		var g := grows.to_upper()
		if S.width(g, S.LOW) > pr.size.x - 100.0:
			g = g.replace("YOUR WEAPON'S ATTRIBUTE", "YOUR WEAPON")
		S.text(ci, pr.position + Vector2(88, 30.0 + 7.0 * S.HEAD), g, S.DIM, S.LOW)
	var out: Array = []
	var rs := side_places(pr)
	for i in 4:
		var br: Rect2 = rs[i][0]
		S.button(ci, br, SIDES[i][1], side == SIDES[i][0], "slate", br.has_point(ptr), rs[i][1])
		out.append([br, SIDES[i][0]])
	var y: float = (rs[0][0] as Rect2).end.y + (10.0 if low else 14.0)
	var said := word_text(loot, w, side)
	var room := pr.end.y - 10.0 - y
	var wide_ := pr.size.x - 40.0
	var n := S.LINE
	var step := S.STEP
	var lines: Array = S.lines_of(said[0], wide_, n)
	var about_: Array = S.lines_of(str(Words.word(w)["about"]), wide_, n)
	if (lines.size() + about_.size()) * step > room:
		about_ = []
	if lines.size() * step > room:
		n = S.LOW
		step = 19.0
		lines = S.lines_of(said[0], wide_, n)
		if lines.size() * step > room:
			step = 17.0
	for l in about_:
		S.text(ci, Vector2(pr.position.x + 20.0, y), l, S.DIM, n)
		y += step
	for l in lines:
		if y + 7.0 * n > pr.end.y - 6.0:
			break
		S.text(ci, Vector2(pr.position.x + 20.0, y), l, S.TEXT if said[1] else S.FAINT, n)
		y += step
	return out


## (THE PORTAL RUN: the first word is the wordsmith's own to give; no satchel holds one)
static func _no_word() -> String:
	return "No word found yet." + (" The wordsmith gives you the first word after floor 1." if load("res://scripts/portal_run.gd").on() else " The first lies in a satchel, half way through the first floor.")


static func lex(t, ci: CanvasItem) -> void:
	var L: Dictionary = t._lex_layout()
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2.ZERO, t.size), S.DEEP)
	var e := _edges(t)
	var CW := preload("res://scripts/class_words.gd")
	var n_found: int = CW.lex_found_count(t._found) if CW.lexicon_own_on() else (L["found"] as Array).size()
	var n_all: int = CW.lex_total(t._found) if CW.lexicon_own_on() else (L["ids"] as Array).size()
	var ptr: Vector2 = t._pointer()
	# (lexicon_book.gd draws a head of its own, with the MELDS page's button)
	if not "own_head" in t:
		var hw := S.text(ci, Vector2(e[0], 18.0), "LEXICON", S.CYAN, S.HEAD)
		S.text(ci, Vector2(e[0] + hw + 22.0, 18.0 + 7.0 * (S.HEAD - S.LINE)), "%d of %d words found" % [n_found, n_all], S.DIM)
		S.button(ci, dots(L["close"]), "CLOSE", false, "slate", (L["close"] as Rect2).has_point(ptr))
	var tabs: Array = range(L["tabs"].size())
	var tn := S.LINE if tabs.all(func(i): return S.width(str(L["pages"][i]["name"]).to_upper()) <= (L["tabs"][i] as Rect2).size.x * 2.0 - 10.0) else S.LOW
	for i in tabs:
		var nm := str(L["pages"][i]["name"]).to_upper()
		S.button(ci, dots(L["tabs"][i]), nm, i == int(L["at"]), "slate", (L["tabs"][i] as Rect2).has_point(ptr), tn)
	var loot = t.main.loot
	var cn := S.LINE if L["cells"].all(func(c): return not t._found(c[1]) or S.width(str(Words.word(c[1])["name"]).to_upper()) <= (c[0] as Rect2).size.x * 2.0 - 62.0) else S.LOW
	for c in L["cells"]:
		var r := dots(c[0])
		var w: String = c[1]
		if not t._found(w):
			S.slot(ci, r, S.RIM)
			S.text(ci, r.get_center() - Vector2(0, S.CAP / 2.0), "?" if r.size.x < 100.0 else "? ? ?", S.FAINT, S.LINE, "c")
			continue
		var on: bool = L["open"] == w
		S.slab(ci, r, on, "slate", (c[0] as Rect2).has_point(ptr))
		var d := S.face(r, on).get_center().y - r.get_center().y
		var named: bool = r.size.x > 100.0
		var z := 48.0 if r.size.y >= 56.0 else 36.0
		if named:
			var nm := str(Words.word(w)["name"]).to_upper()
			S.snug_left(ci, Vector2(r.position.x + z + 14.0, r.get_center().y - 3.5 * cn + d), nm, S.CYAN if on else loot.word_color(w), cn, r.size.x - z - 20.0)
		S.stone(ci, (Vector2(r.position.x + z / 2.0 + 8.0, r.get_center().y) if named else r.get_center()) + Vector2(0, d), w, z)
		# (the words kept in it for the next hero, how many)
		var kept := int(loot.lexicon.get(w, 0))
		if kept > 0:
			S.text(ci, Vector2(r.end.x - 5.0, S.face(r, on).end.y - S.CAP - 1.0), str(kept), Color.WHITE, S.LINE, "r", true)
	var pr: Rect2 = L["page"]
	var open: String = L["open"]
	if open == "":
		S.panel(ci, pr)
		var y := pr.position.y + 24.0
		for l in S.wrap("No word of this page found yet." if not (L["found"] as Array).is_empty() else _no_word(), pr.size.x - 40.0):
			S.text(ci, Vector2(pr.position.x + 20.0, y), l, S.DIM)
			y += S.STEP + 1.0
		return
	if _lex_of != open:
		_lex_of = open
		lex_side = "front"
	word_panel(ci, loot, str(t.H["words"].get(open, {}).get("grows", "")), pr, open, lex_side, ptr * 2.0)


static func lex_press(t, p: Vector2) -> bool:
	for q in t._lex_layout()["sides"]:
		if (q[0] as Rect2).has_point(p):
			t._click()
			lex_side = q[1]
			return true
	return false


# --- the test page (test_page_panel.gd) and the boss door's list (boss_list.gd) ---

static func _room_of(p) -> Array:
	S.fit_to(p.size.y)
	var ins: Dictionary = p.main.safe_insets()
	return [maxf(SIDE, float(ins["l"]) * 2.0 + 10.0), p.size.x - maxf(SIDE, float(ins["r"]) * 2.0 + 10.0), p.size.y - maxf(10.0, float(ins["b"]) * 2.0)]


static func sideways(p) -> bool:
	return S.ON and p.size.x >= 760.0 and p.size.x > p.size.y


static func test_lay(p) -> Dictionary:
	var e := _room_of(p)
	var x0: float = e[0]
	var x1: float = e[1]
	var foot: float = e[2] - 4.0 - S.TALL
	var y0 := 46.0 + 7.0 * S.HEAD + S.STEP
	var said: Array = S.wrap(p.say, x1 - x0) if p.say != "" else []
	var view := Rect2(x0, y0, x1 - x0, foot - 10.0 - y0 - said.size() * S.STEP)
	var out := {"panel": gp(Rect2(0, 0, p.size.x, p.size.y)), "title_y": 0.0, "say_y": view.end.y + 8.0, "said": said, "buttons": [], "over": 0.0, "list": gp(view)}
	var put := func(what: String, r: Rect2, more := {}) -> void:
		var b := {"do": what, "r": gp(r)}
		b.merge(more)
		out["buttons"].append(b)
	var wide_ := view.size.x - 16.0
	if p.heroes:
		var ids: Array = p._real.keys()
		var bw := floorf((wide_ - 8.0) / 2.0)
		for i in ids.size():
			put.call("bring", Rect2(x0 + (i % 2) * (bw + 8.0), y0 + (i / 2) * (S.TALL + 18.0) - p.scroll * 2.0, bw, S.TALL + 8.0), {"id": ids[i]})
		out["over"] = maxf(0.0, ceilf(ids.size() / 2.0) * (S.TALL + 18.0) - 10.0 - view.size.y) / 2.0
	else:
		var list: Array = p.TestPage.rows()
		var rh := S.TALL + 18.0
		for i in list.size():
			put.call("row", Rect2(x0, y0 + i * rh - p.scroll * 2.0, wide_, rh - 8.0), {"id": list[i][0], "row": list[i]})
		out["over"] = maxf(0.0, list.size() * rh - 8.0 - view.size.y) / 2.0
	var names := ["BACK"] if p.heroes else ["BACK", "BRING A HERO", "FIGHT A BOSS", "START WITH THESE"]
	var does := ["back"] if p.heroes else ["back", "heroes", "bosses", "start"]
	var row := S.row_of(names, x0, x1 if not p.heroes else x0 + S.u(170.0), foot, S.TALL, 12.0)
	for i in names.size():
		put.call(does[i], row[i][0], {"label": names[i], "n": row[i][1]})
	return out


static func test_back(p) -> void:
	var L: Dictionary = p.layout()
	p.draw_set_transform(Vector2.ZERO)
	p.draw_rect(Rect2(Vector2.ZERO, p.size), S.DEEP)
	var e := _room_of(p)
	S.text(p, Vector2(e[0], 14.0), "BRING A HERO OVER" if p.heroes else "TRY THE NEW THINGS", S.CYAN, S.HEAD)
	var under := "A copy goes into the test game. The real hero stays as he is." if p.heroes else "With anything on, you play with test heroes. Yours are safe."
	S.text(p, Vector2(e[0], 26.0 + 7.0 * S.HEAD), under, S.DIM, S.fit(under, e[1] - e[0], [S.LINE, S.LOW]))
	for b in L["buttons"]:
		if not b["do"] in ["row", "bring"]:
			S.button(p, dots(b["r"]), b["label"], false, "pink" if b["do"] == "start" else "slate", false, b["n"])
	var y: float = L["say_y"]
	for l in L["said"]:
		S.text(p, Vector2(e[0], y), l, S.GOLD)
		y += S.STEP


static func test_list(p) -> void:
	var L: Dictionary = p.layout()
	var v := dots(L["list"])
	var g: Control = p._list
	g.position = v.position
	g.size = v.size
	g.draw_set_transform(-v.position)
	var n := S.LINE
	for b in L["buttons"]:
		if b["do"] == "row" and S.width(str(b["row"][2])) > dots(b["r"]).size.x - 150.0:
			n = S.LOW
	for b in L["buttons"]:
		var r := dots(b["r"])
		if not v.intersects(r):
			continue
		if b["do"] == "row":
			var on: bool = p.rows.has(b["id"])
			var d := S.slab(g, r, on)
			S.text(g, r.position + Vector2(16, 11.0 + d), str(b["row"][1]), S.CYAN if on else S.TEXT)
			S.text(g, r.position + Vector2(16, 14.0 + S.STEP + d), str(b["row"][2]), S.TEXT if on else S.DIM, n)
			S.text(g, Vector2(r.end.x - 22.0, r.get_center().y - S.CAP / 2.0 + d), "ON" if on else "OFF", S.CYAN if on else S.FAINT, S.LINE, "r")
		elif b["do"] == "bring":
			var d := S.slab(g, r)
			S.text(g, r.position + Vector2(16, 9.0 + d), p._name(b["id"]).trim_prefix("Your ").to_upper(), S.TEXT)
			S.text(g, r.position + Vector2(16, 12.0 + S.STEP + d), "LEVEL %d" % int(p._real[b["id"]].get("level", 1)), S.DIM, S.LOW)
			S.text(g, Vector2(r.end.x - 18.0, r.get_center().y - S.CAP / 2.0 + d), "COPY", S.CYAN, S.LINE, "r")
	if float(L["over"]) > 0.0:
		var over := float(L["over"]) * 2.0
		var h := maxf(36.0, v.size.y * v.size.y / (v.size.y + over))
		g.draw_rect(Rect2(v.end.x - 8.0, v.position.y, 8, v.size.y), S.INK)
		S.cut(g, Rect2(v.end.x - 8.0, v.position.y + (v.size.y - h) * p.scroll * 2.0 / over, 8, h), S.LIT, 2.0)


## (a boss's name as his slab tells it)
static func boss_name(s: String) -> String:
	return s.to_upper().trim_prefix("THE ").replace(" AND THE ", " AND ")


static func bosses_lay(p) -> Dictionary:
	var e := _room_of(p)
	var x0: float = e[0]
	var x1: float = e[1]
	var Door = p.Door
	var who: Array = Door.heroes()
	var out := {"panel": gp(Rect2(0, 0, p.size.x, p.size.y)), "heads": [], "buttons": [], "heroes": []}
	# (who fights: two rows of them where one will not hold their names)
	var names: Array = who.map(func(c): return Door.hero_name(str(c)))
	var per := who.size() if who.size() <= 6 else ceili(who.size() / 2.0)
	var y := 40.0 + 7.0 * S.HEAD
	var hh := S.TALL - 6.0 if who.size() > 6 else S.TALL
	for k in range(0, who.size(), per):
		var row := S.row_of(names.slice(k, k + per), x0, x1, y, hh)
		for i in row.size():
			out["heroes"].append({"cls": who[k + i], "name": names[k + i], "r": gp(row[i][0]), "n": row[i][1]})
		y += hh + 6.0
	y += 10.0
	var foot: float = e[2] - 4.0 - S.TALL
	var hw := minf(230.0, (x1 - x0) * 0.18)
	var rows: Array = Door.rows()
	# (a tablet is narrow: where the longest word of a name has no room beside the heads, the heads stand over their rows, or not at all if
	# there is but one, for each slab tells its floor; as many bosses to a row as their words allow, each slab as wide as its own need)
	var need := func(b) -> float:
		var most := S.width("SIDE BOSS" if Door.SIDE.has(b[0]) else "FLOOR %d" % int(b[1]), S.LOW)
		for q in boss_name(str(b[2])).split(" "):
			most = maxf(most, S.width(q))
		return most + 14.0
	var over_ := 0.0
	if rows.any(func(r): return r[1].any(func(b): return need.call(b) > floorf((x1 - x0 - hw + 5.0) / (r[1] as Array).size()) - 5.0)):
		hw = 0.0
		var groups: Array = []
		for r in rows:
			if r[0] != "" or groups.is_empty():
				groups.append([r[0], []])
			groups[-1][1].append_array(r[1])
		for most in [6, 5, 4, 3, 2, 1]:
			rows = []
			for g in groups:
				var n: int = g[1].size()
				var per_ := ceili(n / float(ceili(n / float(most))))
				for i in range(0, n, per_):
					rows.append([g[0] if i == 0 and groups.size() > 1 else "", g[1].slice(i, i + per_)])
			if rows.all(func(r): return r[1].reduce(func(sum, b): return sum + need.call(b) + 5.0, -5.0) <= x1 - x0):
				break
		over_ = S.STEP + 2.0 if groups.size() > 1 else 0.0
	var told := rows.filter(func(r): return r[0] != "").size()
	var bh := minf(S.TALL + 14.0, floorf((foot - 8.0 - y - told * over_) / rows.size()) - 4.0)
	for r in rows:
		if hw > 0.0:
			out["heads"].append([r[0], Vector2(x0, y), hw - 12.0, bh])
		elif r[0] != "":
			out["heads"].append([r[0], Vector2(x0, y), x1 - x0, S.STEP])
			y += over_
		var bw := floorf((x1 - x0 - hw + 5.0) / (r[1] as Array).size())
		var wides: Array = r[1].map(func(_b): return minf(190.0, bw) - 5.0 if hw > 0.0 else bw - 5.0)
		if hw == 0.0:
			# (those that need more have it, the others share what is left)
			var big: Array = []
			for _i in wides.size():
				for i in wides.size():
					if not i in big and need.call(r[1][i]) > wides[i]:
						big.append(i)
						wides[i] = ceilf(need.call(r[1][i]))
				var left_ := x1 - x0 - 5.0 * (wides.size() - 1)
				for i in big:
					left_ -= wides[i]
				for i in wides.size():
					if not i in big:
						wides[i] = floorf(left_ / (wides.size() - big.size()))
		var bx := x0 + hw
		for i in (r[1] as Array).size():
			var b: Array = r[1][i]
			out["buttons"].append({"kind": b[0], "name": b[2], "sub": "SIDE BOSS" if Door.SIDE.has(b[0]) else "FLOOR %d" % int(b[1]), "r": gp(Rect2(bx, y, wides[i], bh)), "finale": false, "tuned": Door.waiting_tuned(str(b[0]))})
			bx += wides[i] + 5.0
		y += bh + 4.0
	out["back"] = gp(Rect2(x0, foot, S.u(160.0), S.TALL))
	var F: Array = Door.FINALE
	out["buttons"].append({"kind": F[0], "name": F[2], "sub": "", "r": gp(Rect2(x1 - S.u(470.0), foot, S.u(470.0), S.TALL)), "finale": true, "tuned": Door.waiting_tuned(str(F[0]))})
	return out


static func bosses(p) -> void:
	var L: Dictionary = p.layout()
	p.draw_set_transform(Vector2.ZERO)
	p.draw_rect(Rect2(Vector2.ZERO, p.size), S.DEEP)
	var e := _room_of(p)
	var w := S.text(p, Vector2(e[0], 14.0), "BOSS DOOR", S.CYAN, S.HEAD)
	var under := "Pick a hero, then a boss. After a win or a death, you return to the boss list. The game saves nothing from the fight."
	var ls := S.wrap(under, e[1] - e[0] - w - 26.0, S.LINE)
	for i in mini(2, ls.size()):
		S.text(p, Vector2(e[0] + w + 26.0, (14.0 + 7.0 * (S.HEAD - S.LINE) if ls.size() == 1 else 10.0) + i * S.STEP), ls[i], S.DIM)
	var ptr: Vector2 = p._pointer()
	for b in L["heroes"]:
		S.button(p, dots(b["r"]), b["name"], b["cls"] == p.cls, "slate", (b["r"] as Rect2).has_point(ptr), b["n"])
	for h in L["heads"]:
		var hl := S.wrap(h[0], h[2])
		for i in hl.size():
			S.text(p, h[1] + Vector2(0, h[3] / 2.0 - (S.STEP * hl.size() - 5.0) / 2.0 + S.STEP * i), hl[i], S.DIM)
	var short := func(b) -> String: return boss_name(str(b["name"]))
	var n := S.LINE if L["buttons"].all(func(b): return b["finale"] or S.width(short.call(b)) <= (b["r"] as Rect2).size.x * 2.0 - 10.0) else S.LOW
	for b in L["buttons"]:
		var r := dots(b["r"])
		if b["finale"]:
			S.button(p, r, str(b["name"]).to_upper(), false, "pink", (b["r"] as Rect2).has_point(ptr))
			continue
		var d := S.slab(p, r, false, "slate", (b["r"] as Rect2).has_point(ptr))
		var nm: String = short.call(b)
		var nl := S.wrap(nm, r.size.x - 8.0, n)
		var step := 7.0 * n + (4.0 if nl.size() * (7.0 * n + 4.0) + 14.0 <= r.size.y - 12.0 else 2.0)
		var tall := nl.size() * step + 14.0
		var y := r.get_center().y - tall / 2.0 + d
		for l in nl:
			S.text(p, Vector2(r.get_center().x, y), l, S.TEXT, n, "c")
			y += step
		S.text(p, Vector2(r.get_center().x, y), "TUNED" if b["tuned"] else b["sub"], S.CYAN if b["tuned"] else S.DIM, S.LOW, "c")
	S.button(p, dots(L["back"]), "BACK", false, "slate", (L["back"] as Rect2).has_point(ptr))
