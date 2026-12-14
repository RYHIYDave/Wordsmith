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

static var DIAG_PAGE := false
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
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--diag="):
			DIAG_PAGE = a == "--diag=1"


static func on() -> bool:
	return DIAG_PAGE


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


## Over a ring's frames of the last `span` seconds: [frames, average (s), longest (s), over 33 ms, over 100 ms].
static func _ring(t: PackedFloat64Array, dt: PackedFloat64Array, count: int, size: int, span: float) -> Array:
	var now := float(Time.get_ticks_usec()) / 1000000.0
	var k := 0
	var sum := 0.0
	var mx := 0.0
	var o33 := 0
	var o100 := 0
	for q in mini(count, size):
		var i: int = (count - 1 - q) % size
		if now - t[i] > span:
			break
		var d: float = dt[i]
		k += 1
		sum += d
		mx = maxf(mx, d)
		if d > 0.033:
			o33 += 1
		if d > 0.1:
			o100 += 1
	return [k, sum / maxf(1.0, k), mx, o33, o100]


## The two rings' figures, worked out at most twice a second while the page is open.
static func speed_stats() -> Array:
	var now := float(Time.get_ticks_msec()) / 1000.0
	if now - _stats_at >= 0.5 or _stats.is_empty():
		_stats_at = now
		_stats = [_ring(all_t, all_dt, all_n, RING_ALL, 10.0), _ring(play_t, play_dt, play_n, RING_PLAY, 60.0)]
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
		spd.append(["IN PLAY, LAST MINUTE", "AVERAGE %.1f MS (%.0f A SECOND), OVER 33 MS %d, OVER 100 MS %d, LONGEST %.0f MS, %d FRAMES" % [float(b[1]) * 1000.0, 1.0 / maxf(0.0001, float(b[1])), int(b[3]), int(b[4]), float(b[2]) * 1000.0, int(b[0])]])
	else:
		spd.append(["IN PLAY, LAST MINUTE", "no play yet"])
	spd.append(["LONGEST SINCE OPEN", ("%.0f MS" % (longest * 1000.0)) if longest > 0.0 else NOT_TOLD])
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
	var pt: float = TouchGrow.points_per_game_px(ts.main) if ts.main != null else 1.0
	return clampf(ceilf(44.0 / maxf(0.1, pt)), 18.0, 44.0)


static func layout(ts) -> Dictionary:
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
	var top := 6.0 + float(S["t"])
	var cw: float = floorf((Ws - 12.0 - 8.0) / 2.0)
	return {"top": top, "colw": cw, "c0": l0, "c1": l0 + cw + 8.0, "foot": foot, "back": back, "copy": copy, "test": test, "bh": bh}


static func draw(ts, ci: CanvasItem) -> void:
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W: float = ts._W()
	var Hh: float = ts._H()
	var L := layout(ts)
	ts._rect(ci, 0, 0, W, Hh, Color(Color(ts.K["smithNight"]), 0.92))
	ts._text(ci, "Diagnostics", floorf(W / 2.0), L["top"], ts.T["accent"], {"align": "center"})
	var p: Array = parts(ts.main)
	var cols := [p[0] + [["", ""]] + p[1], p[2] + [["", ""]] + p[3]]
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
		if ci_i == 1:
			# THE ONE-BYTE TEST'S LINES, under the second column
			y += 4.0
			ts._text(ci, "THE ONE-BYTE TEST", x, y, ts.T["accent"], {"font": "small"})
			y += 7.0
			var tl: Array = test_lines if not test_lines.is_empty() else ["NOT RUN. THE FIGURES ARE THE WHOLE PHONE'S, SO THEY WOBBLE."]
			for l in tl:
				for w in PF.wrap(str(l), float(L["colw"]), "small"):
					if y + 6.0 < float(L["foot"]) - 2.0:
						ts._text(ci, str(w), x, y, ts.T["text"], {"font": "small"})
					y += 6.0
	ts._button(ci, L["back"], "BACK")
	ts._button(ci, L["test"], "TESTING..." if busy else "TEST ONE-BYTE PICTURES", {"disabled": busy})
	ts._button(ci, L["copy"], "COPY")


## A press on the page (game pixels).
static func press(ts, p: Vector2) -> void:
	var L := layout(ts)
	if (L["back"] as Rect2).has_point(p):
		ts._click()
		ts.page = "about"
	elif (L["test"] as Rect2).has_point(p) and not busy:
		ts._click()
		one_byte_test(ts)
	elif (L["copy"] as Rect2).has_point(p):
		ts._click()
		DisplayServer.clipboard_set(text(ts.main))
		test_lines.append("COPIED TO THE CLIPBOARD.")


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
