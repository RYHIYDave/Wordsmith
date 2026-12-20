## "A THIRD", "A QUARTER" AS PERCENTAGES: ITS PROOF (percent_words.gd). `--only=percentwords --percentwords=1`.
## Every text it changes, as the game has it: the delve's two lines (their words as main.gd and inventory.gd write them), each
## melds table's strings with a phrase of SAYS in them (read raw from the file). Each printed
## with the switch off (say(s, false): wanted, the very text of today) and on (wanted: no fraction phrase of SAYS left, its
## percentage there, and not longer than today but where the new words must be). Then the tables as the game read them this
## run (the switch on as it started): none of the old phrases left. Lines PERCENTWORDS ...; the last PERCENTWORDS DONE: n, m WRONG.
extends RefCounted

const PW := preload("res://scripts/percent_words.gd")

var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("PERCENTWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _has_old(s: String) -> bool:
	for p in PW.SAYS:
		if s.contains(p[0]):
			return true
	return false


func _strings(o, out: Array) -> void:
	if o is Dictionary:
		for k in o:
			_strings(o[k], out)
	elif o is Array:
		for v in o:
			_strings(v, out)
	elif o is String:
		out.append(o)


func _one(where: String, s: String) -> void:
	var off := PW.say(s, false)
	var on := PW.say(s, true)
	print("PERCENTWORDS %s\n    OFF: %s\n    ON:  %s" % [where, off, on])
	_ok(off == s and not _has_old(on) and on.contains("%") and on != s, "%s: off as today %s, on with its percentage %s (%d letters, was %d)" % [where, off == s, not _has_old(on), on.length(), s.length()])


func run(main, _hero, _dir: String) -> void:
	print("PERCENTWORDS the switch as the game started: %s" % PW.PERCENT_WORDS)
	_one("main.gd the delve's warning", "Delve deeper, to Depth %d? Monsters a third stronger, better finds. It can't be undone. Press again to delve." % 3)
	_one("inventory.gd the gate's delve line", "Deeper, Depth %d: monsters a third stronger again, better finds. It can't be undone." % 3)
	for f in ["res://assets/words/melds52.json", "res://assets/words/class_melds.json"]:
		var raw: Array = []
		_strings(JSON.parse_string(FileAccess.get_file_as_string(f)), raw)
		var seen := {}
		var count := 0
		for s in raw:
			if _has_old(s):
				count += 1
				# (the same text many times over, as the gear note is: each told once)
				var key := PW.say(s, true)
				for p in PW.SAYS:
					if s.contains(p[0]):
						key = p[0]
				if not seen.has(key):
					seen[key] = true
					_one("%s (one of %s)" % [f.get_file(), key], s)
				elif PW.say(s, false) != s or _has_old(PW.say(s, true)):
					_ok(false, "%s: '%s'" % [f.get_file(), s])
		print("PERCENTWORDS %s: %d strings with a fraction phrase" % [f.get_file(), count])
	# (the tables as the game read them this run)
	var live: Array = []
	_strings(preload("res://scripts/melds52.gd").T(), live)
	_strings(preload("res://scripts/class_melds.gd").T(), live)
	var left := live.filter(func(s): return _has_old(s)).size()
	var made := live.filter(func(s): return s.contains("33% shorter") or s.contains("33% less time") or s.contains("25% weaker than alone")).size()
	_ok((left == 0 and made > 0) if PW.PERCENT_WORDS else (left > 0 and made == 0), "the melds' tables as read this run (switch %s): old phrases left %d, new ones %d" % [PW.PERCENT_WORDS, left, made])
	var card := ""
	for x in preload("res://scripts/talents.gd").tree("brawler")["talents"]:
		if x["id"] == "vquickhands":
			card = str(x["text"])
	# (heroes/brawler4.gd's "not a third" left: the card the game builds is brawler5.gd's while BRAWLER_COMBOS is on, as it ships)
	_ok(card != "" and not card.contains("a third") and preload("res://scripts/heroes/brawler5.gd").on(), "the Brawler's Quick Hands card as the game builds it (brawler5 on %s), no fraction word: '%s'" % [preload("res://scripts/heroes/brawler5.gd").on(), card])
	print("PERCENTWORDS DONE: %d, %d WRONG" % [n, wrong])
