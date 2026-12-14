## CHECKS: THE FIRST MELD TAUGHT AT THE WORDSMITH (loot.gd FIRST_MELD, meld_taught; town.gd _first_meld; guide.gd its banner, its
## quest line, the wordsmith a giver; inventory.gd fm_now, its steps; rune_bag.gd and meld_stone.gd the pointer and the lines;
## save.gd meldTaught; docs/story/first_meld_tutorial.md, section 4). His words, 30 Nov 2026: “Then there needs a be a tutorial on
## how to meld your first words when you get back to town with the meld stone.” The switches are off in the game: this check puts
## them on for itself (FIRST_MELD with FLESH_DUST, as it must go on) and puts back what it found.
##   `--only=firstmeld --shots=<dir>` (with `--fixed-fps 30`; for the mock-up, `--phone=1266x585 --touch=1`): off, the game as today
##   (the two lesson lines); on, for each of the six classes: the hand-in, his line at 2.9 s, each step's line and what it points
##   at, each press moving it on, done at the meld, his last words as the screen is closed, never again; the flag saved and read;
##   then the cases of the doc's section 3 (closed mid-way, left town, no runedust, a pair word sold, B laid first, off his pair,
##   a first meld of two of one word, an old save, the practice room, a test hero, an endless level). The Warrior's every step
##   pictured (w01 ...), and step 1 and step 7 for each class (c_<class>_...), the no-runedust line (x_no_runedust). A line each,
##   OK or WRONG; the last line FIRSTMELD: N checks, M wrong.
extends RefCounted

const Loot := preload("res://scripts/loot.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Guide := preload("res://scripts/guide.gd")

## (docs/story/first_meld_tutorial.md, section 2: each class's A, B and M, as the doc has them)
const PAIRS := {
	"warrior": ["POWER", "SWIFT", "ONRUSH"],
	"ranger": ["POISON", "PRECISE", "NEEDLE"],
	"mage": ["FROST", "FLAME", "SCALD"],
	"warlock": ["FLAME", "POISON", "FUMES"],
	"tinkerer": ["LIGHTNING", "VOLATILE", "CHAIN REACTION"],
	"brawler": ["HEAVY", "POWER", "SUNDER"],
}
const CLASSES := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]

var M
var h
var loot
var inv
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FIRSTMELD %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## A picture with the pointer's edge lit (it pulses three times a second: hud.gd's own beat).
func _snap(name: String) -> void:
	if dir == "":
		return
	var t := 0.0
	while int(floorf(float(inv._t) * 3.0)) % 2 != 0 and t < 0.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await M._snap(dir + "/" + name + ".png")


func _said(text: String) -> bool:
	for hd in M._speech.heard:
		if str(hd[1]) == text:
			return true
	return false


func _inner(line: String) -> String:
	var a := line.find("\"")
	return line.substr(a + 1, line.rfind("\"") - a - 1)


## A hero of class `c` back in town with the Meldstone, the floors 1 to 5 done: his class's pair not yet given, `dust` runedust.
func _hero(c: String, dust := 3) -> void:
	if inv.visible:
		inv.toggle()
	M.set_class(c, true)
	loot.taught = true
	loot.quest_given = true
	loot.ring_lit = true
	loot.quest = ""
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "stone"
	loot.meld_taught = false
	loot.level = 12
	loot.derive()
	for k in loot.words.keys():
		loot.words[k] = 0
	M.quest610.dust = dust
	M._speech.heard.clear()
	loot.msgs.clear()
	h.walked = 5.0
	M.way_depth = 5
	await M.go_to("town", "gate")
	await M._wait(0.8)
	h.world = M._spot_near(M.town.smith_at(), 1.6, h.world)
	await M._wait(0.4)


## The Meldstone given at the wordsmith (E): the time left to his first line, as the town counts it.
func _hand_in() -> float:
	await M._key(KEY_E)
	return float(M.town.fm_say_at) - float(M.town._t)


func _open_stone() -> void:
	if not inv.visible or inv.wsmith == "":
		if inv.visible:
			inv.toggle()
		h.world = M._spot_near(M.town.smith_at(), 1.4, h.world)
		await M._wait(0.3)
		await M._key(KEY_E)
		await M._wait(0.3)
	if inv.wsmith == "trade":
		inv._press("ws_tab", null)
	await M._wait(0.3)


func _fm() -> Dictionary:
	return inv.fm_now()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	loot = M.loot
	inv = M._inv
	h.unhurt = true
	var was_fm: bool = Loot.FIRST_MELD
	var was_fd: bool = Loot.FLESH_DUST
	var known0: Dictionary = loot.known.duplicate(true)

	# ===== OFF: the game as today =====
	Loot.FIRST_MELD = false
	await _hero("warrior")
	await _hand_in()
	await M._wait(3.3)
	var lessons := 0
	for m in loot.msgs:
		if Loot.MELD_LESSON.has(str(m["text"])):
			lessons += 1
	var b: Dictionary = M.guide.banner(false)
	_line(lessons == 2 and not _said(_inner(loot.first_meld_line())) and not loot.first_meld_due() and str(b.get("text", "")) != "Meld at the WORDSMITH",
		"off: the Meldstone given, the two lesson lines said (%d), no line of the tutorial, nothing due, the banner '%s'" % [lessons, b.get("text", "")])
	await _open_stone()
	_line(_fm().is_empty() and inv._rb.fm_point == "", "off: at the stone, nothing pointed at, no step (%s)" % str(_fm()))
	await _snap("o01_off_the_stone_as_today")

	# ===== ON =====
	Loot.FIRST_MELD = true
	Loot.FLESH_DUST = true
	for c in CLASSES:
		await _walk_class(c, c == "warrior")
	await _cases()
	loot.known = known0
	Loot.FIRST_MELD = was_fm
	Loot.FLESH_DUST = was_fd
	if inv.visible:
		inv.toggle()
	print("FIRSTMELD: %d checks, %d wrong" % [n, bad.size()])
	for x in bad:
		print("  WRONG: %d" % x)


## One class through all seven steps; `shots` every step pictured (the Warrior), else steps 1 and 7.
func _walk_class(c: String, shots: bool) -> void:
	var P: Array = PAIRS[c]
	var C := c.to_upper()
	await _hero(c)
	var pair: Array = loot.meldstone_words()
	var names: Array = [str(Words.word(pair[0])["name"]).to_upper(), str(Words.word(pair[1])["name"]).to_upper(), str(Words.word(Words.meld_of(pair[0], pair[1]))["name"]).to_upper()]
	_line(names == P, "%s: his pair %s and %s make %s (the doc's: %s)" % [C, names[0], names[1], names[2], str(P)])
	# --- the hand-in; his line 2.9 s after, the stone settled
	var left: float = await _hand_in()
	var lessons := 0
	for m in loot.msgs:
		if Loot.MELD_LESSON.has(str(m["text"])):
			lessons += 1
	var want := "With the MELDSTONE, %s and %s become one. Let me show you." % [P[0], P[1]]
	await M._w_until(func(): return M.town.fm_told, 4.0)
	var at_said: float = float(M.town._t)
	_line(loot.meld == "open" and lessons == 0 and left > 2.6 and left <= 2.9 and _said(want) and M.town._given.is_empty() and loot.first_meld_due(),
		"%s: the Meldstone given, the two lesson lines left out (%d); his line due %.2f s on (2.9 s after the hand-in), said once the stone settled: \"%s\"" % [C, lessons, left, want if _said(want) else "-"])
	await M._wait(0.6)
	var b: Dictionary = M.guide.banner(false)
	var q: Array = M.guide.quest_log()
	var gives: bool = M.quest610.givers().has("wordsmith") and not M.guide._givers_now().has("wordsmith")
	_line(str(b.get("caption", "")) == "WORDSMITHING" and str(b.get("text", "")) == "Meld at the WORDSMITH" and str(b.get("sub", "")) == M.guide._go_up() and q.has(["THE MELDSTONE", "Meld two words at the wordsmith."]) and gives,
		"%s step 1: the banner %s / '%s' / '%s'; the quest's line %s; the rune over him: %s" % [C, b.get("caption", ""), b.get("text", ""), b.get("sub", ""), str(q), gives])
	if M._touch != null and M._touch.on:
		var g: Dictionary = M.guide.gesture
		var to: Vector2 = M._touch.to_view(M.town.smith_at()) - Vector2(0, Guide.FM_TAP_UP)
		_line(g.get("kind", "") == "tap" and Vector2(g.get("at", Vector2.INF)).distance_to(to) < 1.0, "%s step 1, by touch: the tap's ghost on the wordsmith (%s)" % [C, str(g)])
	await _snap(("w01_step1_his_line_and_banner" if shots else "c_%s_step1" % c))
	if shots:
		# (his box gone: the rune over him, the banner and the quest's line stay while it waits)
		await M._w_until(func(): return M._speech.talk_line.is_empty(), 8.0)
		await M._wait(0.3)
		await M._snap(dir + "/w01b_step1_the_rune_over_him.png")
	# --- step 2: used, his half on TRADE
	h.world = M._spot_near(M.town.smith_at(), 1.4, h.world)
	await M._wait(0.3)
	await M._key(KEY_E)
	await M._wait(0.4)
	var f := _fm()
	_line(inv.visible and inv.wsmith == "trade" and f.get("step") == 2 and f.get("line") == "PRESS MELD AT THE TOP." and f.get("point") == "tab",
		"%s step 2: his half on TRADE, \"%s\", pointed at the MELD tab (%s)" % [C, f.get("line", ""), f.get("point", "")])
	if shots:
		await _snap("w02_step2_trade_meld_tab")
	# --- step 3: MELD pressed; the stone; A pointed at in the bag
	inv._press("ws_tab", null)
	await M._wait(0.4)
	f = _fm()
	_line(inv.wsmith == "meld" and f.get("step") == 3 and f.get("line") == "PRESS %s IN YOUR RUNES." % P[0] and f.get("word") == pair[0] and inv._rb.fm_point == pair[0] and inv._rb.tile_shown(pair[0]),
		"%s step 3: the stone, \"%s\", %s's tile pointed at in the bag and in view (%s)" % [C, f.get("line", ""), P[0], inv._rb.tile_shown(pair[0])])
	if shots:
		await _snap("w03_step3_press_first_rune")
	# --- step 4: A laid in; B pointed at
	inv._ms_lay(pair[0])
	await M._wait(0.5)
	f = _fm()
	_line(inv.meld_in == [pair[0], null] and f.get("step") == 4 and f.get("line") == "NOW PRESS %s." % P[1] and f.get("word") == pair[1] and inv._rb.fm_point == pair[1] and inv._rb.tile_shown(pair[1]),
		"%s step 4: %s laid in, \"%s\", %s pointed at" % [C, P[0], f.get("line", ""), P[1]])
	if shots:
		await _snap("w04_step4_press_second_rune")
	# --- step 5: both laid; MELD pointed at
	inv._ms_lay(pair[1])
	await M._wait(0.5)
	f = _fm()
	_line(f.get("step") == 5 and f.get("line") == "PRESS MELD. A MELD TAKES 1 RUNEDUST." and f.get("point") == "meld" and inv._rb.fm_point == "" and loot.dust() == 3,
		"%s step 5: both laid in, \"%s\", MELD pointed at; %d runedust at the stone's top" % [C, f.get("line", ""), loot.dust()])
	if shots:
		await _snap("w05_step5_press_meld")
	# --- MELD: done
	# (GOLD SINKS, gold at the meld, `--meldgold=1`: the first meld goes through with no gold at all: gold_sinks.gd)
	if preload("res://scripts/gold_sinks.gd").meld_gold_on():
		loot.gold = 0
		print("FIRSTMELD (gold at the meld on: %s's first meld pressed with 0 gold, %d asked)" % [C, loot.meld_gold()])
	inv._press("ws_meld", null)
	var made: String = str(loot.melded.get("word", ""))
	var busy_step: Dictionary = _fm()
	_line(made == Words.meld_of(pair[0], pair[1]) and loot.meld_taught and not loot.first_meld_due() and busy_step.is_empty() and loot.dust() == 2 and inv.fm_close == made,
		"%s: MELD pressed: %s made, taught (flag %s), runedust %d, nothing pointed at while it melds" % [C, made.to_upper(), loot.meld_taught, loot.dust()])
	if shots:
		await M._wait(0.9)
		await M._snap(dir + "/w05b_melding.png")
	await M._w_until(func(): return inv._ms.waiting() != "", 3.0)
	await M._wait(0.8)
	f = _fm()
	_line(f.get("step") == 6 and f.get("point") == "new" and inv._ms.waiting() == made, "%s step 6: %s formed in the hollow beneath, pointed at (the game's \"PRESS IT TO TAKE IT\")" % [C, P[2]])
	if shots:
		await _snap("w06_step6_take_the_new_rune")
	# --- step 7: taken
	inv._press("ms_take", null)
	await M._wait(0.8)
	f = _fm()
	_line(f.get("step") == 7 and f.get("line") == "NOW SET %s ON AN ATTACK." % P[2] and f.get("point") == "", "%s step 7: taken into the bag, \"%s\", nothing pointed at" % [C, f.get("line", "")])
	await _snap(("w07_step7_set_it_on_an_attack" if shots else "c_%s_step7" % c))
	# --- closed: his last words
	inv.toggle()
	await M._wait(0.4)
	var last := "%s does the work of both, and then some. Find more runedust with the cult, below." % P[2]
	_line(_said(last) and inv.fm_close == "" and inv.fm_made == "", "%s: the screen closed, he says \"%s\"" % [C, last if _said(last) else "-"])
	if shots:
		await M._snap(dir + "/w08_closed_his_last_words.png")
	# --- never again
	var b2: Dictionary = M.guide.banner(false)
	await _open_stone()
	var f2 := _fm()
	_line(f2.is_empty() and str(b2.get("text", "")) != "Meld at the WORDSMITH" and not M.quest610.givers().has("wordsmith") and not M.guide.quest_log().has(["THE MELDSTONE", "Meld two words at the wordsmith."]),
		"%s: never again: no banner ('%s'), no step at the stone, no rune over him, no quest line" % [C, b2.get("text", "")])
	inv.toggle()
	# --- the flag saved, and read
	var run: Dictionary = Save.run_of(M)
	_line(run.get("meldTaught") == true, "%s: saved, meldTaught %s" % [C, str(run.get("meldTaught"))])


## The doc's section 3, on the Warrior.
func _cases() -> void:
	# --- closed mid-way: nothing lost, back at step 1; opened again, from what the screen shows
	await _hero("warrior")
	await _hand_in()
	await M._wait(3.2)
	await _open_stone()
	inv._ms_lay("power")
	await M._wait(0.2)
	inv.toggle()
	await M._wait(0.3)
	var b: Dictionary = M.guide.banner(false)
	var ok1: bool = str(b.get("text", "")) == "Meld at the WORDSMITH" and int(loot.words.get("power", 0)) == 1 and not loot.meld_taught and not _said(_inner(loot.first_meld_done_line("onrush")))
	await M._key(KEY_E)
	await M._wait(0.3)
	var f := _fm()
	_line(ok1 and f.get("step") == 2 and inv.meld_in == [null, null], "closed with POWER laid: POWER his still (x%d), no last words, step 1's banner; opened again: step %s" % [int(loot.words.get("power", 0)), str(f.get("step"))])
	inv.toggle()
	# --- left town: on a floor only the quest's line; back, step 1's banner, his line said as he comes near
	await M.go_to("floor1", "start")
	await M._wait(1.0)
	b = M.guide.banner(false)
	var ql: Array = M.guide.quest_log()
	# (nothing of the wordsmith's at the top there: another's quest may have its own line)
	var floor_ok: bool = not str(b.get("text", "")).contains("WORDSMITH") and ql.has(["THE MELDSTONE", "Meld two words at the wordsmith."])
	var floor_said: String = str(b.get("text", ""))
	await M._snap(dir + "/x01_on_a_floor_the_quest_line.png")
	M._speech.heard.clear()
	await M.go_to("town", "gate")
	await M._wait(0.8)
	b = M.guide.banner(false)
	var told_far: bool = M.town.fm_told
	h.world = M._spot_near(M.town.smith_at(), 2.5, h.world)
	await M._wait(0.3)
	_line(floor_ok and str(b.get("text", "")) == "Meld at the WORDSMITH" and not told_far and M.town.fm_told and _said(_inner(loot.first_meld_line())),
		"left town: on floor 1 no banner ('%s'), the quest's line; back in town step 1's banner, his line said as he came near (%s)" % [floor_said, M.town.fm_told])
	# --- no runedust: steps 1 to 4 run; at 5, its line, nothing pointed at; the quest's line
	M.quest610.dust = 0
	await _open_stone()
	inv._ms_lay("power")
	inv._ms_lay("swift")
	await M._wait(0.4)
	f = _fm()
	_line(f.get("line") == "NEEDS 1 RUNEDUST. THE CULT BELOW DROPS IT." and f.get("point") == "" and inv._ws_why() == "Needs 1 runedust" and M.guide.quest_log().has(["THE MELDSTONE", "Find runedust. The cult drops it."]),
		"no runedust: \"%s\", nothing pointed at, the game's red '%s'; the quest's line 'Find runedust. The cult drops it.'" % [f.get("line", ""), inv._ws_why()])
	await _snap("x02_no_runedust")
	inv.toggle()
	M.quest610.dust = 3
	# --- B laid first: step 4 asks for A
	await _open_stone()
	inv._ms_lay("swift")
	await M._wait(0.3)
	f = _fm()
	_line(f.get("step") == 4 and f.get("line") == "NOW PRESS POWER." and f.get("word") == "power", "SWIFT laid first: \"%s\"" % f.get("line", ""))
	inv.meld_in = [null, null]
	# --- off his pair: no pointer, the game's own lines
	loot.words["fire"] = 1
	inv._ms_lay("fire")
	await M._wait(0.2)
	f = _fm()
	_line(f.is_empty() and inv._rb.fm_point == "", "FLAME laid (off his pair): nothing pointed at, the game's own line (%s)" % str(f))
	inv.meld_in = [null, null]
	loot.words["fire"] = 0
	inv.toggle()
	# --- a pair word sold: no pointer; with no two spare that meld, its own line; with two others, the game's own
	var sold: String = loot.sell_word("swift")
	await _open_stone()
	f = _fm()
	var none_line: bool = f.get("line") == "YOU NEED TWO SPARE RUNES THAT MELD." and f.get("point") == ""
	await _snap("x03_no_two_spare_runes")
	loot.words["fire"] = 1
	loot.words["frost"] = 1
	await M._wait(0.1)
	f = _fm()
	_line(sold == "" and none_line and f.is_empty(), "SWIFT sold ('%s'): \"YOU NEED TWO SPARE RUNES THAT MELD.\" %s; given FLAME and FROST, the game's own line (%s)" % [sold, none_line, str(f)])
	loot.words["fire"] = 0
	loot.words["frost"] = 0
	inv.toggle()
	# --- a first meld of two of one word: his last words, "one word, made stronger"
	loot.words["power"] = 2
	await _open_stone()
	inv._ms_lay("power")
	inv._ms_lay("power")
	await M._wait(0.2)
	f = _fm()
	var five: bool = f.get("step") == 5 and f.get("point") == "meld"
	if preload("res://scripts/gold_sinks.gd").meld_gold_on():
		loot.gold = 0
	inv._press("ws_meld", null)
	await M._wait(0.2)
	inv.toggle()
	await M._wait(0.2)
	var last := "POWER II: one word, made stronger. Find more runedust with the cult, below."
	_line(five and loot.meld_taught and _said(last), "two of POWER as his first meld (step 5 %s): made %s; his last words \"%s\"" % [five, str(loot.melded.get("word", "")).to_upper(), last if _said(last) else "-"])
	# --- the flag read back; a save from before it
	var run: Dictionary = Save.run_of(M)
	loot.meld_taught = false
	Save.restore_run(M, run)
	var back: bool = loot.meld_taught
	var old: Dictionary = run.duplicate(true)
	old.erase("meldTaught")
	old["words"] = {"power": 1, "swift": 1}
	var keep: Dictionary = loot.known.duplicate(true)
	for w in loot.known.keys():
		if Words.is_meld(w) or Words.is_rank(w):
			loot.known.erase(w)
	Save.restore_run(M, old)
	var waits: bool = not loot.meld_taught and loot.first_meld_due()
	loot.known["onrush"] = {"found": true, "front": true, "behind": true}
	Save.restore_run(M, old)
	var done_old: bool = loot.meld_taught
	loot.known = keep
	_line(back and waits and done_old, "the flag read back from the save: %s; a save from before it, the Meldstone given: no melded word found, it waits (%s); one found, done (%s)" % [back, waits, done_old])
	# --- never for the practice room, a test hero, an endless level
	loot.meld_taught = false
	var due0: bool = loot.first_meld_due()
	M.practice = true
	var pr: bool = loot.first_meld_due()
	var pb: Dictionary = M.guide.banner(false)
	M.practice = false
	M.trial = 1
	var tr: bool = loot.first_meld_due()
	M.trial = 0
	M.in_endless = true
	var en: bool = loot.first_meld_due()
	M.in_endless = false
	_line(due0 and not pr and not tr and not en and str(pb.get("text", "")) != "Meld at the WORDSMITH", "due for a hero of the story (%s); the practice room %s, a test hero %s, an endless level %s" % [due0, pr, tr, en])
	loot.meld_taught = true
