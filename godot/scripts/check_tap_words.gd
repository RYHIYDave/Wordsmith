## FIX J, ITS CHECK (the launch audit of 13 Dec 2026, docs/audit/2026-12-13/text-story.md B1): phone players were told to "click".
## `--only=tapwords --shots=<dir>` (with or without `--touch=1`: it turns the touch on and off itself). A line a thing, OK or WRONG,
## then the sum TAPWORDS.
##   1  every line of the gear screen and the HUD that says "click" is said through `_tap` (or the HUD's own touch test), so that a
##      finger never reads it: the source of inventory.gd and hud.gd read, every "…click…" in it accounted for;
##   2  each of the 19 lines a mouse reads is exactly as it was (the table below, each the first text of a `_tap`);
##   3  each line a finger reads has no "click" in it;
##   4  each line a finger reads is no wider than the mouse's, in the game's own letters (so it fits where the mouse's fits);
##   5  `_tap` itself: the mouse's line with the touch off, the finger's with it on.
## Pictured: the gear screen's first lesson with a finger (tapwords_coach.png).
extends RefCounted

const PF := preload("res://scripts/pixel_font.gd")
## (the lines a mouse reads, as they were on 13 Dec 2026)
const MOUSE := [
	"Drag %s onto %s, or click the word and then the slot.",
	"Drag the word onto an attack, or click a word slot.",
	"Drag the word onto an attack, or click a word slot. A set word can be taken out again.",
	"Drag the word out of the slot, or right-click the word, to take the word back.",
	"Click to set the word %s. A set word can be taken out again.",
	"Click to choose the %s.",
	"Click one of your runes, then this slot. Or drag a rune to this slot.",
	"Click a piece of gear to burn the rune into that gear. The rune burns up, and the rune's energy imbues the gear with a modifier. Hold the rune over gear to see which modifiers are possible.",
	"Click a rune of yours, then a hollow. Or drag it here.",
	"Click a damage word of yours, then a hollow. Or drag it here.",
	"Click one of his words to read it. Right-click buys it.",
	"To sell a spare word of yours, click it and press SELL, or drag it here.",
	"Click a kind of piece to throw for it. Right-click throws at once.",
	"Click a hand to hand it in.",
	"CLICK A PIECE TO MOVE IT ACROSS.",
	"Click to change the attack's words.",
]
## (the HUD's and the vendor's own lines that already test for a finger, and the HUD's key names, shown with a mouse only: hud.gd
## draws TAP / HOLD in their place on touch)
const ALREADY := ["LEFT CLICK", "HOLD RIGHT CLICK", "RIGHT CLICK", "RIGHT-CLICK A PIECE TO BUY OR SELL IT, OR DRAG IT ACROSS."]

var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("TAPWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Every "…" in a line of code (its comment left off).
func _strings(code: String) -> Array:
	var out: Array = []
	var cut := code
	var q := false
	for i in code.length():
		var c := code[i]
		if c == "\"" and (i == 0 or code[i - 1] != "\\"):
			q = not q
		elif c == "#" and not q:
			cut = code.substr(0, i)
			break
	var rx := RegEx.new()
	rx.compile("\"((?:[^\"\\\\]|\\\\.)*)\"")
	for m in rx.search_all(cut):
		out.append(m.get_string(1))
	return out


func run(main, _hero, dir: String) -> void:
	var pairs := {}
	var loose: Array = []
	for f in ["res://scripts/inventory.gd", "res://scripts/hud.gd"]:
		var lines := FileAccess.get_file_as_string(f).split("\n")
		for i in lines.size():
			var l: String = lines[i]
			if l.strip_edges().begins_with("#"):
				continue
			var ss := _strings(l)
			for k in ss.size():
				var s: String = ss[k]
				if not s.to_lower().contains("click"):
					continue
				if ALREADY.has(s):
					continue
				# (said through _tap: "mouse", "finger")
				var at := l.find("_tap(\"" + s + "\"")
				if at >= 0 and k + 1 < ss.size():
					pairs[s] = ss[k + 1]
					continue
				# (the HUD's own test: "finger" if _touching() else "mouse")
				if l.contains("if _touching() else \"" + s + "\"") and k > 0:
					pairs[s] = ss[k - 1]
					continue
				loose.append("%s:%d \"%s\"" % [f.get_file(), i + 1, s])
	_line(loose.is_empty(), "every \"click\" said through _tap or a touch test; left as it was: %d %s" % [loose.size(), loose])
	for m in MOUSE:
		_line(pairs.has(m), "the mouse's line unchanged and given a finger's: \"%s\"" % m)
	var wider: Array = []
	var clicky: Array = []
	for m in pairs:
		var t: String = pairs[m]
		if t.to_lower().contains("click"):
			clicky.append(t)
		for font in ["normal", "small"]:
			if PF.width(t, font) > PF.width(m, font):
				wider.append("%s (%s)" % [t, font])
	_line(not pairs.is_empty() and clicky.is_empty(), "no finger's line says click (%d lines): %s" % [pairs.size(), clicky])
	_line(not pairs.is_empty() and wider.is_empty(), "no finger's line is wider than the mouse's: %s" % [wider])
	var inv = main._inv
	var has: bool = inv != null and inv.has_method("_tap")
	var t0 = main._touch.on if main._touch != null else null
	var a := ""
	var b := ""
	if has and main._touch != null:
		main._touch.on = false
		a = inv._tap("mouse", "finger")
		main._touch.on = true
		b = inv._tap("mouse", "finger")
		main._touch.on = t0
	_line(has and a == "mouse" and b == "finger", "_tap: touch off '%s', touch on '%s'" % [a, b])
	for m in pairs:
		print("TAPWORDS pair: %s  =>  %s" % [m, pairs[m]])
	# (the first lesson, pictured with a finger)
	if dir != "" and has and main._touch != null:
		main._touch.on = true
		await main._wait(0.2)
		print("TAPWORDS coach with a finger: %s" % inv._tap("Drag %s onto %s, or click the word and then the slot.", "Drag %s onto %s, or tap the word and then the slot.") % ["POWER", "STRIKE"])
	print("TAPWORDS: %d lines, %d WRONG" % [n, bad])
