## THE TOWN AFTER FLOOR 20, CHECKED (speech.gd TOWN_AFTER_20, _after20_line, _tags; voices.json `townAfter20`, town/<who>_6.ogg).
## `--only=townafter20 --place=town`. The town's passing lines drawn many times by the game's own _tags (each of the four walked up
## to afresh, the gaps and the chance set aside so that every walk-up draws), and what was said and the file played read back:
##   switch ON, before floor 20: none of the four ever says the new line; ON, after floor 20: each says the new line first, once,
##   in its own file, then draws from its seven; OFF, after floor 20: only today's six, and voices.json's tags as they were
##   (six lines each, none of the four new); the hero's run keeps who has said it (town20Said). TOWNAFTER20 lines, and a total.
extends RefCounted

const Speech := preload("res://scripts/speech.gd")
const NEW := {"wordsmith": "The words are home. Well done.", "armourer": "Heard the bells? Fine work.",
	"mystic": "The stars are loud tonight.", "stranger": "Quiet's bad for business."}

var M
var S
var n := 0
var bad := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("TOWNAFTER20 %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## One walk-up to `who`: the game's own draw, every gap and the chance set aside. Returns [line, file played] ("" none).
func _draw(who: String) -> Array:
	var at = S._where(M.town, who)
	if at == null:
		return ["", ""]
	M.hero.world = at
	S._tag_near[who] = false
	S._run += 1000.0
	S.talk_line = {}
	var was: int = S.heard.size()
	var played_before = M.sfx.get("last_player")
	S._tags()
	if S.heard.size() == was:
		return ["", ""]
	var said: String = str(S.heard.back()[1])
	var p = M.sfx.get("last_player")
	var f := ""
	if p != null and p.playing and p.stream != null:
		f = p.stream.resource_path.replace("res://assets/voices/", "")
	return [said, f]


## Every one of the four walked up to `k` times: {who: [[line, file], ...]}
func _round(k: int) -> Dictionary:
	var out := {}
	for i in k:
		for who in NEW:
			if not out.has(who):
				out[who] = []
			out[who].append(_draw(who))
	return out


func run(main, hero, _dir: String) -> void:
	M = main
	S = M._speech
	hero.unhurt = true
	await _frames(30)
	_line(M.town != null and S != null and not S.V.is_empty(), "in town, the speech and the voices' table: %s" % M.place)
	var T: Dictionary = S.V["tags"]
	T["chance"] = 1.0
	# THE TABLE, as voices.json has it: tags as before, the four new in `town` and `townAfter20` only
	var six := true
	for who in NEW:
		var lines: Array = T["lines"][who]
		six = six and lines.size() == 6 and not lines.has(NEW[who])
	_line(six, "voices.json's tags: six lines each, none of the four new among them (nothing changes with the switch off)")
	var files_ok := true
	for who in NEW:
		var f = S.V["town"][who].get(NEW[who])
		files_ok = files_ok and f == "town/%s_6.ogg" % who and ResourceLoader.exists("res://assets/voices/" + str(f)) and str(S.V["townAfter20"].get(who, "")) == NEW[who]
	_line(files_ok, "each new line has its own voice file, town/<who>_6.ogg, and is in townAfter20")
	# 1. ON, BEFORE FLOOR 20
	Speech.set_after20(true)
	M.loot.cleared = 19
	M.endless = 0
	M.loot.town20_said = []
	S._tag_said = {}
	var r := _round(60)
	var none := true
	var count := 0
	for who in r:
		for d in r[who]:
			count += 1 if d[0] != "" else 0
			none = none and d[0] != NEW[who]
	_line(none and count >= 200, "ON, cleared 19: %d lines drawn, none of the four new ones" % count)
	# 2. ON, AFTER FLOOR 20: the new one first, once, in its own file
	M.loot.cleared = 20
	S._tag_said = {}
	var firsts := []
	var first_ok := true
	for who in NEW:
		var d := _draw(who)
		firsts.append("%s: \"%s\" (%s)" % [who, d[0], d[1]])
		first_ok = first_ok and d[0] == NEW[who] and d[1] == "town/%s_6.ogg" % who
	await _frames(2)
	_line(first_ok, "ON, cleared 20, the first walk-up to each: %s" % ", ".join(firsts))
	_line(M.loot.town20_said.size() == 4, "the run keeps who has said it (town20Said): %s" % [M.loot.town20_said])
	r = _round(140)
	var seven := true
	var news := {}
	var files_match := true
	for who in r:
		var kinds := {}
		for d in r[who]:
			if d[0] == "":
				continue
			kinds[d[0]] = true
			if d[0] == NEW[who]:
				news[who] = int(news.get(who, 0)) + 1
			var want = S.V["town"][who].get(d[0])
			files_match = files_match and d[1] == str(want)
		seven = seven and kinds.size() == 7
	_line(seven, "after that each draws from seven (its six and the new one): %s" % [news])
	var share_ok := true
	for who in NEW:
		# (140 walk-ups, seven lines in a turn: each line about 20 times; a share far from it says the new one is weighted)
		share_ok = share_ok and int(news.get(who, 0)) >= 10 and int(news.get(who, 0)) <= 30
	_line(share_ok, "the new line as likely as the others (each said 10 to 30 times in 140): %s" % [news])
	_line(files_match, "every line drawn played its own voice file")
	# 3. OFF, AFTER FLOOR 20: today's six only
	Speech.set_after20(false)
	S._tag_said = {}
	M.loot.town20_said = []
	r = _round(60)
	var off_ok := true
	for who in r:
		for d in r[who]:
			off_ok = off_ok and d[0] != NEW[who] and (d[0] == "" or (T["lines"][who] as Array).has(d[0]))
	_line(off_ok and M.loot.town20_said.is_empty(), "OFF, cleared 20: only today's six lines, never the new one, nothing kept")
	# 4. ENDLESS OPEN counts as past floor 20
	Speech.set_after20(true)
	M.loot.cleared = 5
	M.endless = 1
	S._tag_said = {}
	var d4 := _draw("mystic")
	_line(d4[0] == NEW["mystic"], "endless open to him counts as floor 20 cleared: the mystic says \"%s\"" % d4[0])
	Speech.set_after20(false)
	print("TOWNAFTER20: %d checks, %d WRONG" % [n, bad])
