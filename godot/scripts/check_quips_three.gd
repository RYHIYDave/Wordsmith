## THE THREE HERO LINES REPLACED, CHECKED (his pick, 15 Dec 2026: “Yes, those three (Recommended)”; voices.json `quips`, `hero`).
## `--only=quipsthree --place=floor1`. The three new lines in the quips' tables where the old ones were; each said by speech.gd say as
## a kill line is, over the hero's head, its own voice file played (each hero who has it); a picture of each at the phone's size.
## QUIPSTHREE lines, and the last: `QUIPSTHREE: N checks, M wrong`.
extends RefCounted

const OLD := ["Get over here.", "Ice to meet you.", "Hammer time."]
const NEW := {"pulling": "Reeled in.", "rimeward": "A cold reception.", "smash": "The hammer falls."}

var M
var n := 0
var bad := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("QUIPSTHREE %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func run(main, hero, dir: String) -> void:
	M = main
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	hero.unhurt = true
	await _frames(30)
	var S = M._speech
	var V: Dictionary = S.V
	var Q: Dictionary = V["quips"]
	_line(Q["word"]["pulling"][1] == NEW["pulling"] and Q["word"]["rimeward"][1] == NEW["rimeward"] and Q["skill"]["smash"][1] == NEW["smash"],
		"the tables: word.pulling[1] \"%s\", word.rimeward[1] \"%s\", skill.smash[1] \"%s\"" % [Q["word"]["pulling"][1], Q["word"]["rimeward"][1], Q["skill"]["smash"][1]])
	var left := []
	for c in V["hero"]:
		for t in OLD:
			if V["hero"][c].has(t):
				left.append("%s: %s" % [c, t])
	_line(left.is_empty(), "no old line left in any hero's voices: %s" % [left])
	var files := 0
	var missing := []
	for c in V["hero"]:
		for t in NEW.values():
			var f = V["hero"][c].get(t)
			if f != null:
				files += 1
				if not ResourceLoader.exists("res://assets/voices/" + str(f)):
					missing.append(f)
	_line(files == 13 and missing.is_empty(), "the new lines' voice files: %d (13 wanted), missing %s" % [files, missing])
	# each said over the Warrior's head, its own file played; pictured
	var k := 0
	for t in NEW.values():
		k += 1
		S.say(t)
		await _frames(2)
		var p = M.sfx.get("last_player")
		var want = V["hero"].get(hero.cls, {}).get(t)
		var got := ""
		if p != null and p.playing and p.stream != null:
			got = p.stream.resource_path.replace("res://assets/voices/", "")
		_line(str(S.quip.get("text", "")) == t and got == str(want), "\"%s\" over the %s's head, heard from %s" % [t, hero.cls, got])
		await _frames(20)
		await M._snap(dir + "/quip_%d.png" % k)
		await _frames(int(2.8 * 60))
	print("QUIPSTHREE: %d checks, %d wrong" % [n, bad])
