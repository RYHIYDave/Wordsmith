## A HIDDEN DIAGNOSTICS PAGE, so that he can send us his own phone's numbers in one screenshot (the launch audit's findings that
## end "only a real phone can tell": the Android screen's corners, the lag between levels and the heat, the bosses' memory, whether
## a one-byte picture costs one byte on his phone's graphics chip). It only shows: nothing is sent, nothing saved, no network.
##   HOW IT IS OPENED: on the start screen's About page (about_page.gd, title.gd), five taps on the VERSION row within 3 seconds.
##   BACK (or Esc, or Android's back) returns to About. Never reachable in play.
##   WHAT IT SHOWS, in the About page's own letters and colours, in two columns: 1 PHONE, 2 SCREEN, 3 SPEED, 4 MEMORY (one
##   screenshot); then 5 THE ONE-BYTE TEST, its button and its numbers; and COPY, the page's text onto the clipboard. Anything the
##   phone does not tell reads "not told by this phone".
## THE SWITCH: DIAG_PAGE, OFF till his yes to its pictures (docs/mockups/diag_page/); off, nothing differs and there is no gesture.
## `--diag=1` (or `0`) for a run. What it costs: the floor changes' times are always kept (five numbers, main.gd go_to); with the
## switch on, a small sampler of the frame times and of the picture counter runs from the game's start (Sampler, main.gd _ready).
## Checked by `--only=diagpage` (check_diag_page.gd).
extends RefCounted

const PF := preload("res://scripts/pixel_font.gd")
const About := preload("res://scripts/about_page.gd")
const TouchGrow := preload("res://scripts/touch_grow.gd")
const Slate := preload("res://scripts/slate.gd")
const TestPage := preload("res://scripts/test_page.gd")

## (ON at his pick, 13 Dec 2026, by pop-up: “Yes, put it in (Recommended)”)
static var DIAG_PAGE := true
## THE FEW THINGS OF IT (26 Dec 2026, everything_on.gd): the five taps open a page with FIGHT A BOSS, the frames a second and the memory, and nothing else. `--diagfew=0`: the
## whole page as it was (its check's).
static var FEW := true
const NOT_TOLD := "not told by this phone"
const MIB := 1048576.0

## (the last five floor changes: {where, down (ms, the curtain shut to the floor made), whole (ms, curtain down to curtain up)})
static var floor_times: Array = []
static var _fc_t0 := 0
static var _fc_t1 := 0
static var _fc_ts := 0
## (the sampler's: each frame's length (s) over the last 10 s as [time, dt]; the longest since the game began; the picture counter's peak)
## (each frame's REAL length, by the clock (Time.get_ticks_usec), whatever the game's own clock does (a Heavy blow's hold slows it,
## --fixed-fps pins it): two rings of fixed size, [when (s), how long (s)]: every frame (LAST 10 S), and only the frames of play
## (IN PLAY, LAST MINUTE: a hero in play, no title, not paused, no floor change's curtain))
const RING_ALL := 4096
const RING_PLAY := 16384
static var all_t := PackedFloat64Array()
static var all_dt := PackedFloat64Array()
static var all_n := 0
static var play_t := PackedFloat64Array()
static var play_dt := PackedFloat64Array()
static var play_n := 0
static var longest := 0.0
static var _stats_at := -10.0
static var _stats: Array = []
static var tex_peak := 0.0
## (the VERSION row's taps: their times, ms)
static var taps: Array = []
## (the one-byte test: running, and its lines)
static var busy := false
static var test_lines: Array = []
## (where the lowest line of parts 1 to 4 ended, as last drawn: the check's)
static var drawn_bottom := 0.0


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--diag="):
			DIAG_PAGE = a == "--diag=1"
		if a.begins_with("--diagfew="):
			FEW = a == "--diagfew=1"


## (never in the shops' version: no five taps, so no floor select, no list of bosses: release.gd)
static func on() -> bool:
	return DIAG_PAGE and not preload("res://scripts/release.gd").on()


# --- the floor changes (main.gd go_to: always kept, nothing drawn) ---

static func curtain_down() -> void:
	_fc_t0 = Time.get_ticks_msec()


static func curtain_shut() -> void:
	_fc_ts = Time.get_ticks_msec()


static func floor_made() -> void:
	_fc_t1 = Time.get_ticks_msec()


static func curtain_up(where: String) -> void:
	var now := Time.get_ticks_msec()
	floor_times.append({"where": where, "down": _fc_t1 - _fc_ts, "whole": now - _fc_t0})
	while floor_times.size() > 5:
		floor_times.pop_front()


# --- the sampler (switch on only) ---

class Sampler extends Node:
	var _sec := 0.0
	var _last := 0
	var DP

	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
		DP = load("res://scripts/diag_page.gd")
		DP.all_t.resize(DP.RING_ALL)
		DP.all_dt.resize(DP.RING_ALL)
		DP.play_t.resize(DP.RING_PLAY)
		DP.play_dt.resize(DP.RING_PLAY)

	func _process(_dt: float) -> void:
		var us := Time.get_ticks_usec()
		if _last == 0:
			_last = us
			return
		var real := float(us - _last) / 1000000.0
		_last = us
		var now := float(us) / 1000000.0
		var i: int = DP.all_n % DP.RING_ALL
		DP.all_t[i] = now
		DP.all_dt[i] = real
		DP.all_n += 1
		DP.longest = maxf(DP.longest, real)
		var m = get_parent()
		if m != null and m.get("hero") != null and m.get("_title") == null and not m.get("_going") and not get_tree().paused:
			var j: int = DP.play_n % DP.RING_PLAY
			DP.play_t[j] = now
			DP.play_dt[j] = real
			DP.play_n += 1
		_sec += real
		if _sec >= 1.0:
			_sec = 0.0
			DP.tex_peak = maxf(DP.tex_peak, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED))


## Over a ring's frames of the last `span` seconds: [frames, average (s), longest (s), over 33 ms, over 100 ms, s since the
## newest]. `played`: the span is the frames' own summed length, whenever they were (a minute of play stands still between plays).
static func _ring(t: PackedFloat64Array, dt: PackedFloat64Array, count: int, size: int, span: float, played := false) -> Array:
	var now := float(Time.get_ticks_usec()) / 1000000.0
	var k := 0
	var sum := 0.0
	var mx := 0.0
	var o33 := 0
	var o100 := 0
	for q in mini(count, size):
		var i: int = (count - 1 - q) % size
		if (sum >= span) if played else (now - t[i] > span):
			break
		var d: float = dt[i]
		k += 1
		sum += d
		mx = maxf(mx, d)
		if d > 0.033:
			o33 += 1
		if d > 0.1:
			o100 += 1
	var ago: float = (now - t[(count - 1) % size]) if count > 0 else 0.0
	return [k, sum / maxf(1.0, k), mx, o33, o100, ago]


## The two rings' figures, worked out at most twice a second while the page is open.
static func speed_stats() -> Array:
	var now := float(Time.get_ticks_msec()) / 1000.0
	if now - _stats_at >= 0.5 or _stats.is_empty():
		_stats_at = now
		_stats = [_ring(all_t, all_dt, all_n, RING_ALL, 10.0), _ring(play_t, play_dt, play_n, RING_PLAY, 60.0, true)]
	return _stats


# --- the gesture ---

## A tap on the VERSION row: true on the fifth within 3 seconds.
static func tap() -> bool:
	var now := Time.get_ticks_msec()
	taps.append(now)
	while not taps.is_empty() and now - int(taps[0]) > 3000:
		taps.pop_front()
	if taps.size() >= 5:
		taps.clear()
		return true
	return false


# --- what it shows ---

static func _told(v) -> String:
	if v == null:
		return NOT_TOLD
	var s := str(v).strip_edges()
	if s == "" or s == "nan" or s == "-1" or s == "GenericDevice" or s == "<null>":
		return NOT_TOLD
	# (the game's letters have no @: a processor's "@ 2.30GHz")
	return s.replace("@", "AT")


static func _mib(b: float) -> String:
	return "%.1f MiB" % (b / MIB)


## The page's rows: [label, value], "" label a heading; in four parts.
static func parts(main) -> Array:
	var phone: Array = [["", "PHONE"]]
	phone.append(["SYSTEM", "%s %s" % [_told(OS.get_name()), _told(OS.get_version())]])
	phone.append(["MODEL", _told(OS.get_model_name())])
	phone.append(["PROCESSOR", "%s, %d" % [_told(OS.get_processor_name()), OS.get_processor_count()]])
	phone.append(["GRAPHICS", _told(RenderingServer.get_video_adapter_name())])
	phone.append(["ITS MAKER", _told(RenderingServer.get_video_adapter_vendor())])
	phone.append(["ITS API", _told(RenderingServer.get_video_adapter_api_version())])
	phone.append(["THE GAME", "VERSION " + About.version()])
	var scr: Array = [["", "SCREEN"]]
	var ss: Vector2i = DisplayServer.screen_get_size()
	var ws: Vector2i = DisplayServer.window_get_size()
	scr.append(["SCREEN", "%d x %d px" % [ss.x, ss.y]])
	scr.append(["WINDOW", "%d x %d px" % [ws.x, ws.y]])
	var dpi := DisplayServer.screen_get_dpi()
	scr.append(["DPI, SCALE", "%s, %s" % [_told(dpi if dpi > 0 else null), _told(snappedf(DisplayServer.screen_get_scale(), 0.01))]])
	var hz := DisplayServer.screen_get_refresh_rate()
	var vs: int = DisplayServer.window_get_vsync_mode()
	var vname: String = {DisplayServer.VSYNC_DISABLED: "OFF", DisplayServer.VSYNC_ENABLED: "ON", DisplayServer.VSYNC_ADAPTIVE: "ADAPTIVE", DisplayServer.VSYNC_MAILBOX: "MAILBOX"}.get(vs, NOT_TOLD)
	scr.append(["REFRESH, V-SYNC", "%s, %s" % [("%.0f HZ" % hz) if hz > 0.0 and not is_nan(hz) else NOT_TOLD, vname]])
	scr.append(["FRAME CAP", preload("res://scripts/frame_cap.gd").said_page()])
	var sa: Rect2i = DisplayServer.get_display_safe_area()
	if sa.size.x > 0 and sa.size.y > 0:
		scr.append(["SAFE MARGINS", "L %d  T %d  R %d  B %d PX" % [sa.position.x, sa.position.y, ss.x - sa.end.x, ss.y - sa.end.y]])
	else:
		scr.append(["SAFE MARGINS", NOT_TOLD])
	var cuts: Array = DisplayServer.get_display_cutouts()
	var cs := "%d" % cuts.size()
	for c in cuts:
		var r: Rect2 = c
		cs += "  [%d,%d %dx%d]" % [r.position.x, r.position.y, r.size.x, r.size.y]
	scr.append(["CUT-OUTS", cs])
	if main != null:
		var view: Vector2 = main.get_viewport().get_visible_rect().size
		var k: float = float(ws.x) / maxf(1.0, view.x)
		scr.append(["GAME SIZE", "%d x %d GAME PX, K %d" % [int(view.x / 2.0), int(view.y / 2.0), roundi(k)]])
		scr.append(["A GAME PX", "%.2f PT" % TouchGrow.points_per_game_px(main)])
		var s: Dictionary = main.safe_insets()
		scr.append(["ITS INSETS", "L %d  T %d  R %d  B %d GAME PX" % [s["l"], s["t"], s["r"], s["b"]]])
	var spd: Array = [["", "SPEED"]]
	spd.append(["FRAMES A SECOND", "%.0f" % Performance.get_monitor(Performance.TIME_FPS)])
	var st: Array = speed_stats()
	var a: Array = st[0]
	spd.append(["LAST 10 S", ("AVERAGE %.1f MS, LONGEST %.0f MS" % [float(a[1]) * 1000.0, float(a[2]) * 1000.0]) if int(a[0]) > 0 else NOT_TOLD])
	var b: Array = st[1]
	if int(b[0]) > 0:
		var ago: String = (", ENDED %d S AGO" % int(b[5])) if float(b[5]) >= 1.0 else ""
		spd.append(["IN PLAY, LAST MINUTE", "AVERAGE %.1f MS (%.0f A SECOND), OVER 33 MS %d, OVER 100 MS %d, LONGEST %.0f MS, %d FRAMES%s" % [float(b[1]) * 1000.0, 1.0 / maxf(0.0001, float(b[1])), int(b[3]), int(b[4]), float(b[2]) * 1000.0, int(b[0]), ago]])
	else:
		spd.append(["IN PLAY, LAST MINUTE", "no play yet"])
	spd.append(["LONGEST SINCE OPEN", ("%.0f MS" % (longest * 1000.0)) if longest > 0.0 else NOT_TOLD])
	# (THE CROWDS, on a tester's phone that has met one: how many of them it can have at once: crowd_pace.gd)
	var crowd: String = preload("res://scripts/crowd_pace.gd").said() if FEW or TestPage.gate() else ""
	if crowd != "":
		spd.append(["CROWD", crowd])
		# (how many of it really stood: a narrow place holds fewer than may)
		spd.append(["THE MOST SEEN", str(int(preload("res://scripts/crowd_pace.gd").last["stood"]))])
	if floor_times.is_empty():
		spd.append(["FLOOR CHANGES", "none yet"])
	for i in floor_times.size():
		var f: Dictionary = floor_times[floor_times.size() - 1 - i]
		spd.append(["FLOOR CHANGE %d" % (i + 1), "%s: %d MS (MADE IN %d)" % [str(f["where"]).to_upper(), int(f["whole"]), int(f["down"])]])
	var mem: Array = [["", "MEMORY"]]
	mem.append(["STATIC", "%s, PEAK %s" % [_mib(Performance.get_monitor(Performance.MEMORY_STATIC)), _mib(Performance.get_monitor(Performance.MEMORY_STATIC_MAX))]])
	var tx := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	mem.append(["PICTURES", "%s (TRULY ABOUT %s)" % [_mib(tx), _mib(tx * 0.75)]])
	mem.append(["PICTURES' PEAK", ("%s (TRULY ABOUT %s)" % [_mib(tex_peak), _mib(tex_peak * 0.75)]) if tex_peak > 0.0 else NOT_TOLD])
	mem.append(["VIDEO", _mib(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED))])
	var mi: Dictionary = OS.get_memory_info()
	var g := func(key: String) -> String: return _mib(float(mi[key])) if mi.has(key) and float(mi[key]) > 0.0 else NOT_TOLD
	mem.append(["PHONE'S MEMORY", "%s, FREE %s" % [g.call("physical"), g.call("free")]])
	mem.append(["AVAILABLE", g.call("available")])
	return [phone, scr, spd, mem]


## The whole page as text (COPY).
static func text(main) -> String:
	var out := "WORDSMITH DIAGNOSTICS\n"
	for part in parts(main):
		for r in part:
			out += ("\n" + str(r[1]) + "\n") if str(r[0]) == "" else ("%s: %s\n" % [r[0], r[1]])
	out += "\nTHE ONE-BYTE TEST\n"
	for l in (test_lines if not test_lines.is_empty() else ["not run"]):
		out += str(l) + "\n"
	return out


# --- the page, drawn on the start screen (title.gd) ---

## Where things go: the two columns, the test's lines under them, and the three buttons at the foot, a finger's height (44 points).
## A finger's height, 44 points, in game pixels (no less than the game's own 18).
static func finger(ts) -> float:
	return finger_for(ts.main)


static func finger_for(main) -> float:
	var pt: float = TouchGrow.points_per_game_px(main) if main != null else 1.0
	return clampf(ceilf(44.0 / maxf(0.1, pt)), 18.0, 44.0)


static func layout(ts) -> Dictionary:
	if FEW and Slate.ON:
		# (in the menus' own look: two buttons at the foot, as the About page has its one)
		var s0: Dictionary = ts._safe()
		var x0: float = maxf(20.0, float(s0["l"]) + 5.0)
		var fy: float = ts._H() - float(s0["b"]) - 5.0 - Slate.TALL / 2.0
		return {"top": 7.0 + float(s0["t"]), "foot": fy, "bh": Slate.TALL / 2.0, "c0": x0, "back": Rect2(x0, fy, 80.0, Slate.TALL / 2.0),
			"bd": Rect2(ts._W() - maxf(20.0, float(s0["r"]) + 5.0) - 150.0, fy, 150.0, Slate.TALL / 2.0)}
	var W: float = ts._W()
	var Hh: float = ts._H()
	var S: Dictionary = ts._safe()
	var bh := finger(ts)
	var foot: float = Hh - bh - 4.0 - float(S["b"])
	var l0: float = 6.0 + float(S["l"])
	var Ws: float = W - float(S["l"]) - float(S["r"])
	var back := Rect2(l0, foot, PF.width("BACK") + 24.0, bh)
	var copy := Rect2(l0 + Ws - 12.0 - (PF.width("COPY") + 24.0), foot, PF.width("COPY") + 24.0, bh)
	var tw := PF.width("TEST ONE-BYTE PICTURES") + 24.0
	var test := Rect2(floorf(l0 + (Ws - 12.0 - tw) / 2.0), foot, tw, bh)
	# (THE FRAME CAP stepped for this run, frame_cap.gd step: its button half way between TEST and COPY)
	var fw := PF.width("FRAME CAP") + 24.0
	var cap := Rect2(floorf((test.end.x + copy.position.x - fw) / 2.0), foot, fw, bh)
	var top := 6.0 + float(S["t"])
	if FEW:
		var fb := PF.width("FIGHT A BOSS") + 24.0
		return {"top": top, "colw": floorf((Ws - 12.0 - 8.0) / 2.0), "c0": l0, "c1": l0 + floorf((Ws - 12.0 - 8.0) / 2.0) + 8.0, "foot": foot, "back": back, "bh": bh,
			"bd": Rect2(l0 + Ws - 12.0 - fb, foot, fb, bh)}
	var cw: float = floorf((Ws - 12.0 - 8.0) / 2.0)
	var out := {"top": top, "colw": cw, "c0": l0, "c1": l0 + cw + 8.0, "foot": foot, "back": back, "copy": copy, "test": test, "cap": cap, "bh": bh}
	# (LEVEL SELECT, hidden at launch (title.gd LEVEL_SELECT_HIDDEN): here instead of OPTIONS, a button over COPY, at the right)
	if ts.main != null and preload("res://scripts/title.gd").level_select_hidden(ts.main):
		var lw := PF.width("LEVEL SELECT") + 24.0
		out["ls"] = Rect2(copy.end.x - lw, foot - bh - 4.0, lw, bh)
	# (THE BOSS DOOR, the testers' alone (boss_door.gd BOSS_DOOR_TESTERS): BOSSES, left of LEVEL SELECT, or in its place without it)
	if ts.main != null and preload("res://scripts/boss_door.gd").testers(ts.main):
		var bw := PF.width("BOSSES") + 24.0
		var right: float = (out["ls"] as Rect2).position.x - 8.0 if out.has("ls") else copy.end.x
		out["bd"] = Rect2(right - bw, foot - bh - 4.0, bw, bh)
	# (THE TEST PAGE, test_page.gd TEST_PAGE: NEW THINGS, left of those)
	if ts.main != null and TestPage.gate():
		var nw := PF.width("NEW THINGS") + 24.0
		var end: float = (out["bd"] as Rect2).position.x - 8.0 if out.has("bd") else ((out["ls"] as Rect2).position.x - 8.0 if out.has("ls") else copy.end.x)
		out["nt"] = Rect2(end - nw, foot - bh - 4.0, nw, bh)
	return out


## The top of the buttons over the foot's row (LEVEL SELECT, BOSSES), the page's lines kept above it; the foot's without them.
static func _lines_end(L: Dictionary) -> float:
	for k in ["ls", "bd", "nt"]:
		if L.has(k):
			return float((L[k] as Rect2).position.y)
	return float(L["foot"])


## (FEW, in the menus' own look: slate.gd) The frames a second and the memory, large enough to be read on a phone, and the two buttons.
static func _draw_few(ts, ci: CanvasItem) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	var L := layout(ts)
	ci.draw_rect(Rect2(0, 0, ts._W() * 2.0, ts._H() * 2.0), Slate.DEEP)
	var x: float = float(L["c0"]) * 2.0
	var y: float = float(L["top"]) * 2.0
	Slate.text(ci, Vector2(x, y), "TESTING", Slate.CYAN, Slate.HEAD)
	y += 30.0 + 7.0 * Slate.HEAD
	var st: Array = speed_stats()
	var mi: Dictionary = OS.get_memory_info()
	var mb := func(b: float) -> String: return "%d MB" % roundi(b / MIB)
	var rows: Array = [["FRAMES A SECOND", "%d" % roundi(Performance.get_monitor(Performance.TIME_FPS))]]
	if int(st[1][0]) > 0:
		rows.append(["IN PLAY, LAST MINUTE", "%d A SECOND, LONGEST %d MS" % [roundi(1.0 / maxf(0.0001, float(st[1][1]))), roundi(float(st[1][2]) * 1000.0)]])
	else:
		rows.append(["IN PLAY, LAST MINUTE", "NO PLAY YET"])
	var crowd: String = preload("res://scripts/crowd_pace.gd").said()
	if crowd != "":
		rows.append(["CROWD", crowd])
	rows.append(["MEMORY", "%s, AT MOST %s" % [mb.call(Performance.get_monitor(Performance.MEMORY_STATIC)), mb.call(Performance.get_monitor(Performance.MEMORY_STATIC_MAX))]])
	rows.append(["PICTURES", "%s, AT MOST %s" % [mb.call(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)), mb.call(tex_peak)]])
	rows.append(["THE PHONE HAS FREE", mb.call(float(mi.get("available", 0))) if float(mi.get("available", 0)) > 0.0 else "NOT TOLD"])
	for r in rows:
		Slate.text(ci, Vector2(x, y), r[0], Slate.DIM)
		Slate.text(ci, Vector2(x + Slate.u(360.0), y), r[1], Slate.TEXT)
		y += Slate.STEP + 9.0
	var p: Vector2 = ci.get_local_mouse_position() / 2.0
	var two := func(r: Rect2) -> Rect2: return Rect2(r.position * 2.0, r.size * 2.0)
	Slate.button(ci, two.call(L["back"]), "BACK", false, "slate", (L["back"] as Rect2).has_point(p))
	Slate.button(ci, two.call(L["bd"]), "FIGHT A BOSS", false, "pink", (L["bd"] as Rect2).has_point(p))


static func draw(ts, ci: CanvasItem) -> void:
	if FEW and Slate.ON:
		_draw_few(ts, ci)
		return
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W: float = ts._W()
	var Hh: float = ts._H()
	var L := layout(ts)
	ts._rect(ci, 0, 0, W, Hh, Color(Color(ts.K["smithNight"]), 0.92))
	ts._text(ci, "Testing" if FEW else "Diagnostics", floorf(W / 2.0), L["top"], ts.T["accent"], {"align": "center"})
	var p: Array = parts(ts.main)
	var cols := [p[0] + [["", ""]] + p[1], p[2] + [["", ""]] + p[3]]
	if FEW:
		cols = [p[2].filter(func(r): return not str(r[0]).begins_with("FLOOR CHANGE")), p[3]]
	drawn_bottom = 0.0
	for ci_i in 2:
		var lw := 0.0
		for r in cols[ci_i]:
			if str(r[0]) != "":
				lw = maxf(lw, PF.width(str(r[0]), "small"))
		var x: float = L["c0"] if ci_i == 0 else L["c1"]
		var y: float = float(L["top"]) + 12.0
		for r in cols[ci_i]:
			if str(r[0]) == "" and str(r[1]) == "":
				y += 3.0
				continue
			if str(r[0]) == "":
				ts._text(ci, str(r[1]), x, y, ts.T["accent"], {"font": "small"})
				y += 7.0
				continue
			ts._text(ci, str(r[0]), x, y, ts.T["dim"], {"font": "small"})
			var lines: Array = PF.wrap(str(r[1]), float(L["colw"]) - lw - 6.0, "small")
			for l in lines:
				ts._text(ci, str(l), x + lw + 6.0, y, ts.T["text"], {"font": "small"})
				y += 6.0
		drawn_bottom = maxf(drawn_bottom, y)
		if ci_i == 1 and not FEW:
			# THE ONE-BYTE TEST'S LINES, under the second column
			y += 4.0
			ts._text(ci, "THE ONE-BYTE TEST", x, y, ts.T["accent"], {"font": "small"})
			y += 7.0
			var tl: Array = test_lines if not test_lines.is_empty() else ["NOT RUN. THE FIGURES ARE THE WHOLE PHONE'S, SO THEY WOBBLE."]
			for l in tl:
				for w in PF.wrap(str(l), float(L["colw"]), "small"):
					if y + 6.0 < _lines_end(L) - 2.0:
						ts._text(ci, str(w), x, y, ts.T["text"], {"font": "small"})
					y += 6.0
	ts._button(ci, L["back"], "BACK")
	if L.has("ls"):
		ts._button(ci, L["ls"], "LEVEL SELECT")
	if L.has("bd"):
		ts._button(ci, L["bd"], "FIGHT A BOSS" if FEW else "BOSSES")
	if L.has("nt"):
		ts._button(ci, L["nt"], "NEW THINGS")
	if FEW:
		return
	ts._button(ci, L["test"], "TESTING..." if busy else "TEST ONE-BYTE PICTURES", {"disabled": busy})
	ts._button(ci, L["copy"], "COPY")
	ts._button(ci, L["cap"], "FRAME CAP")


## A press on the page (game pixels).
static func press(ts, p: Vector2) -> void:
	var L := layout(ts)
	if (L["back"] as Rect2).has_point(p):
		ts._click()
		ts.page = "about"
	elif L.has("test") and (L["test"] as Rect2).has_point(p) and not busy:
		ts._click()
		one_byte_test(ts)
	elif L.has("ls") and (L["ls"] as Rect2).has_point(p):
		ts._click()
		level_select(ts)
	elif L.has("bd") and (L["bd"] as Rect2).has_point(p):
		ts._click()
		bosses(ts)
	elif L.has("nt") and (L["nt"] as Rect2).has_point(p):
		ts._click()
		new_things(ts)
	elif L.has("cap") and (L["cap"] as Rect2).has_point(p):
		ts._click()
		preload("res://scripts/frame_cap.gd").step(ts.main)
	elif L.has("copy") and (L["copy"] as Rect2).has_point(p):
		ts._click()
		DisplayServer.clipboard_set(text(ts.main))
		test_lines.append("COPIED TO THE CLIPBOARD.")


## LEVEL SELECT from here (title.gd LEVEL_SELECT_HIDDEN on): the start screen's own floors page, the same level select and the same
## test heroes. On the start screen (by its About page), that page at once. In play (by the pause panel): the hero in play saved
## as he stands (main.gd save_now), the pause panel closed, and the start screen raised over the game, on that page; a test hero
## picked there begins the game again with him, as from OPTIONS (never saved: the hero in play's save, and every other hero's,
## left as they are).
static func level_select(ts) -> void:
	if ts.has_method("_floors_press"):
		ts.page = "floors"
		return
	var main = ts.main
	if main == null:
		return
	main.save_now()
	ts.page = "pause"
	_panel_shut(main)
	var t = main.title_up(main.place)
	t.page = "floors"


## BOSSES (the Boss Door the testers' alone: boss_door.gd BOSS_DOOR_TESTERS): the door's own list, its own fight. From the start
## screen the list opens over it (BACK: back to this page); from the pause in play, the hero in play saved first (as the game
## saves him leaving), the page and the pause panel closed, and the list over the game held behind it (BACK: the game goes on). A
## boss picked begins his fight as the door begins it (main.gd door_fight: a test hero, never saved), and it ends as the door's
## does, back in the practice room with its line (main.gd door_back).
static func bosses(ts) -> void:
	var main = ts.main
	if main == null:
		return
	if not ts.has_method("_floors_press"):
		main.save_now()
		ts.page = "pause"
		_panel_shut(main)
	preload("res://scripts/boss_door.gd").list_for(main)


## NEW THINGS (test_page.gd): this phone a tester's from now on, and to the practice room, where the board stands. In play the hero is saved
## first, as he is saved leaving; the practice room never saves.
static func new_things(ts) -> void:
	var main = ts.main
	if main == null:
		return
	TestPage.mark_tester()
	if main._title == null:
		main.save_now()
		ts.page = "pause"
		_panel_shut(main)
	main.new_hero = {"cls": main.hero.cls, "practice": true}
	main.trial_file = {}
	main.get_tree().paused = false
	main._begin_again()


## The pause panel closed under what opens next (the start screen, the bosses' list), the game kept held: the panel, closed, would
## let the game go on the frame after (minimap.gd _resume_at), under whatever was opened over it.
static func _panel_shut(main) -> void:
	if main._mini != null:
		main._mini.show_panel("")
		main._mini._resume_at = -1


# --- THE SECOND WAY IN, FROM THE PAUSE PANEL (minimap.gd): five taps on its heading "Paused" open the page over the paused game,
# so that he need not give his hero up to reach it; BACK (or Esc) returns to the pause panel. A small host gives the page the
# start screen's few helpers it draws with (title.gd's own). ---

static var host: Control = null
## (the pause panel's heading, its tap area a finger's height, in the panel's game pixels: set as the panel is drawn, switch on)
static var pause_head := Rect2()


## A tap on the pause panel's heading: the page opened over the paused game on the fifth within 3 s.
static func pause_tap(mini) -> void:
	if host == null and tap():
		var h := Host.new()
		h.main = mini.main
		h.T = mini.hud.T
		h.P = mini.hud.P
		mini.get_parent().add_child(h)
		host = h
		h._click()


class Host extends Control:
	const PF := preload("res://scripts/pixel_font.gd")
	var main
	var page := "diag"
	var T := {}
	var P := {}
	var K := {}
	var DP

	func _ready() -> void:
		DP = load("res://scripts/diag_page.gd")
		set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		mouse_filter = Control.MOUSE_FILTER_STOP
		process_mode = Node.PROCESS_MODE_ALWAYS
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		K = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))["cards"]
		tree_exiting.connect(func() -> void: DP.host = null)

	func _process(_dt: float) -> void:
		if page != "diag" and not is_queued_for_deletion():
			queue_free()
		queue_redraw()

	func _draw() -> void:
		DP.draw(self, self)

	func _gui_input(e: InputEvent) -> void:
		if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			DP.press(self, e.position / 2.0)
		accept_event()

	func _input(e: InputEvent) -> void:
		if e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_ESCAPE:
			_click()
			page = "pause"
			get_viewport().set_input_as_handled()

	func _W() -> float:
		return floorf(size.x / 2.0)

	func _H() -> float:
		return floorf(size.y / 2.0)

	func _safe() -> Dictionary:
		return main.safe_insets() if main != null and main.has_method("safe_insets") else {"l": 0.0, "t": 0.0, "r": 0.0, "b": 0.0}

	func _click() -> void:
		if main != null and main.get("sfx") != null:
			main.sfx.play("click")

	func _rect(ci: CanvasItem, x: float, y: float, w: float, h: float, c: Color) -> void:
		if w > 0.0 and h > 0.0:
			ci.draw_rect(Rect2(x, y, w, h), c)

	func _text(ci: CanvasItem, s: String, x: float, y: float, c: Color, opts := {}) -> float:
		return PF.draw(ci, s, x, y, c, opts)

	## (title.gd _box and _button, as the start screen draws them)
	func _box(ci: CanvasItem, x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
		_rect(ci, x + 1, y, w - 2, h, edge)
		_rect(ci, x, y + 1, w, h - 2, edge)
		_rect(ci, x + 0.5, y + 0.5, w - 1, h - 1, edge)
		_rect(ci, x + 1, y + 0.5, w - 2, h - 1, fill)
		_rect(ci, x + 0.5, y + 1, w - 1, h - 2, fill)

	func _button(ci: CanvasItem, r: Rect2, label: String, opts := {}) -> void:
		var off: bool = opts.get("disabled", false)
		var hot: bool = not off and r.has_point(get_local_mouse_position() / 2.0)
		_box(ci, r.position.x, r.position.y, r.size.x, r.size.y, T["bg"] if off else (T["hot"] if hot else T["bg2"]), T["edge"] if off else (T["accent"] if hot else T["edgeHi"]))
		_text(ci, label, r.position.x + floorf(r.size.x / 2.0), r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0, T["faint"] if off else T["text"], {"align": "center"})


# --- the one-byte test ---

static func _avail() -> float:
	var mi: Dictionary = OS.get_memory_info()
	return float(mi.get("available", -1))


static func _wait(node: Node, n: int) -> void:
	for i in n:
		await node.get_tree().process_frame


## Pictures of one format made, drawn small for a few frames (so the driver takes them), the phone's available memory read before,
## with them, and after they are let go: [before, with, after] in bytes.
static func _round(node: Node, fmt: int, count: int) -> Array:
	var before := _avail()
	var holder := Node2D.new()
	holder.modulate = Color(1, 1, 1, 0.02)
	node.add_child(holder)
	var texs: Array = []
	for i in count:
		var img := Image.create(2048, 2048, false, fmt)
		img.fill(Color(float(i) / count, 0.5, 0.5, 1.0))
		var t := ImageTexture.create_from_image(img)
		texs.append(t)
		var s := Sprite2D.new()
		s.texture = t
		s.centered = false
		s.position = Vector2(2 + i * 3, 2)
		s.scale = Vector2(1.0 / 1024.0, 1.0 / 1024.0)
		holder.add_child(s)
	await _wait(node, 30)
	var with := _avail()
	holder.queue_free()
	texs.clear()
	await _wait(node, 30)
	var after := _avail()
	return [before, with, after]


static func one_byte_test(ts) -> void:
	if busy:
		return
	test_lines.clear()
	var a := _avail()
	if a < 0.0:
		test_lines.append("THE PHONE DOES NOT TELL ITS AVAILABLE MEMORY: NOT RUN.")
		return
	if a < 1.5 * 1024.0 * MIB:
		test_lines.append("ONLY %s AVAILABLE, UNDER 1.5 GIB: NOT RUN." % _mib(a))
		return
	busy = true
	test_lines.append("RUNNING...")
	var l8: Array = await _round(ts, Image.FORMAT_L8, 16)
	var rgba: Array = await _round(ts, Image.FORMAT_RGBA8, 4)
	busy = false
	test_lines.clear()
	var l8_taken: float = (float(l8[0]) - float(l8[1])) / MIB
	var rgba_taken: float = (float(rgba[0]) - float(rgba[1])) / MIB
	test_lines.append("16 L8 PICTURES, 2048 SQUARE (64 MIB ASKED): AVAILABLE %s, WITH THEM %s, AFTER %s: TAKEN %.0f MIB" % [_mib(l8[0]), _mib(l8[1]), _mib(l8[2]), l8_taken])
	test_lines.append("4 RGBA8 PICTURES, 2048 SQUARE (64 MIB ASKED): AVAILABLE %s, WITH THEM %s, AFTER %s: TAKEN %.0f MIB" % [_mib(rgba[0]), _mib(rgba[1]), _mib(rgba[2]), rgba_taken])
	test_lines.append("ONE BYTE A DOT: YES" if l8_taken <= 96.0 else "NO: %.0f MIB TAKEN WHERE 64 WERE ASKED" % l8_taken)
	test_lines.append("THE FIGURES ARE THE WHOLE PHONE'S, SO THEY WOBBLE.")
	print("DIAG one-byte test: " + " | ".join(test_lines))
