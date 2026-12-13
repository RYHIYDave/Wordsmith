## CHECKS: THE CLASS MELDS ON EVERY SCREEN THAT DRAWS A WORD'S TILE (class_melds.gd; inventory.gd builds its own copy of the HUD's
## tables, which once left them out: every tile of one drawn was an error), `--only=classmeldsgear --paid=1 --shop=fake
## --classmelds=1 --phone=1266x585 --touch=1 --shots=<dir>`: a hero given all 53 class melds and the three class words; each screen
## opened and drawn a second and more with one on show, and pictured: the gear page; the words page with a meld in front and
## behind on each move; his runes at every scroll; the bench with one in a hollow; the wordsmith's shelf selling them; the stranger;
## the stash; the Lexicon's shelf keeping one; an altar given one. Each one's name, front and behind as the screens draw them its
## own. The run is right only with no script error in its whole log (tools: the runner counts them).
extends RefCounted

const CM := preload("res://scripts/class_melds.gd")
const CW := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")

var M
var h
var inv
var loot
var n := 0
var bad: Array = []
var dir := ""
var shot := 0


## A stand-in altar's holds (holds.gd's own wants a stronghold's floor): what the altar's half reads to draw what was given.
class Holds:
	var st: Array = [{"words": [], "open": false}]
	var Q := {}
	var T := {"dust": [0, 1, 2, 3]}
	func dust_for(words: Array) -> int:
		return preload("res://scripts/foe_words.gd").words_weight(words)
	func problem(_a: int, _w: String) -> String:
		return ""
	func lay(a: int, w: String) -> String:
		st[a]["words"].append(w)
		return ""
	func take_back(a: int, i: int) -> void:
		st[a]["words"].remove_at(i)
	func open_door(_a: int) -> bool:
		return false


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLASSMELDSGEAR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Drawn `secs` (redrawn every frame), then pictured.
func _hold(name: String, secs := 1.2) -> void:
	var t := 0.0
	while t < secs:
		inv.queue_redraw()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	shot += 1
	await M._snap("%s/cmg_%02d_%s.png" % [dir, shot, name])


func _close() -> void:
	if inv.visible:
		inv.toggle()
	await M._wait(0.2)


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	inv = M._inv
	loot = M.loot
	if not CM.on():
		_line(false, "the class melds are off: run with --paid=1 --shop=fake --classmelds=1")
		print("CLASSMELDSGEAR: %d checks, WRONG: %s" % [n, str(bad)])
		return
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var ids: Array = CM.order()
	for id in ids:
		loot.words[id] = 1
	for w in ["hexing", "smoking", "charging"]:
		loot.words[w] = 1
	loot.derive()
	# --- the names as the screens' own tables give them
	var wrong: Array = []
	for id in ids + ["hexing", "smoking", "charging"]:
		var nm := str(Words.word(id)["name"]).to_upper()
		var got_name = inv._form(id, "name")
		var f = inv._form(id, "front")
		var b = inv._form(id, "behind")
		if got_name != nm or not (f is String) or str(f) == "" or not (b is String) or str(b) == "" or not (inv._hud["words"][id].get("grows", "") is String):
			wrong.append(id)
		if M._hud._data["words"].get(id, {}).get("name", "") != Words.word(id)["name"]:
			wrong.append("hud:" + id)
	_line(wrong.is_empty(), "the gear screen's tables and the HUD's: each of the 53 and Hexing, Smoking, Charging its own name, front, behind, grows%s" % ("" if wrong.is_empty() else " (not: %s)" % [wrong]))
	# --- the gear page
	inv.toggle()
	inv._page = "gear"
	await _hold("gear_page")
	_line(inv.visible and inv._page == "gear", "the gear page drawn with all 53 held")
	# --- the words page: a meld in front and behind on each move, each read out
	await _close()
	loot.level = 20
	loot.ring_lit = true
	loot.derive()
	M._w_put(h, 0, "front", [])
	var why_put: Array = []
	for i in 3:
		for p in [["front", ids[(i * 7) % ids.size()]], ["behind", ids[(i * 7 + 30) % ids.size()]]]:
			var why: String = h.loadout.put(i, p[0], p[1])
			if why != "":
				why_put.append("%s %s of move %d: %s" % [p[1], p[0], i + 1, why])
	await M._wait(0.1)
	inv.toggle()
	for i in 3:
		inv._page = "attacks"
		inv._focus = i
		inv._word = ids[(i * 11) % ids.size()]
		await _hold("words_move%d" % (i + 1))
	var lines_ok := true
	for i in 3:
		var r: Dictionary = h.loadout.r(i)
		var fn := str(Words.word(ids[(i * 7) % ids.size()])["name"])
		if not (r["lines"] as Array).any(func(l): return str(l).begins_with(fn + ": ")) or not h.loadout.slots(i, "behind").has(ids[(i * 7 + 30) % ids.size()]):
			lines_ok = false
	_line(lines_ok and why_put.is_empty(), "the words page: a meld in front and behind on each of his three moves, each move's page with its meld's own line%s" % ("" if why_put.is_empty() else " (%s)" % [why_put]))
	# --- his runes, at every scroll
	inv._word = ""
	inv._page = "attacks"
	inv._press("lex", null)
	await M._wait(0.2)
	var rb = inv._rb
	var top: float = rb._max()
	var steps := maxi(1, ceili(top / 120.0))
	for s in steps + 1:
		rb.scroll = minf(top, s * top / float(steps))
		rb.vel = 0.0
		await _hold("runes_scroll%02d" % s, 1.0)
	_line(inv._lex and top > 0.0, "his runes opened and drawn at %d scrolls, top to bottom (%.0f)" % [steps + 1, top])
	inv._press("lex", null)
	await _close()
	# --- the bench: one laid in a hollow
	loot.ring_lit = true
	loot.meld = "open"
	M.quest610.dust = 99
	inv.open_wordsmith()
	inv.wsmith = "meld"
	inv.meld_in = ["blackjack", null]
	await _hold("bench_hollow")
	inv.meld_in = ["ambuscade", "smoking"]
	await _hold("bench_two")
	_line(inv.wsmith == "meld", "the bench: a class meld laid in a hollow, then two")
	inv.meld_in = [null, null]
	# --- the wordsmith's shelf selling them
	loot.word_stock = ["smoking", "charging", "hexing"]
	loot.words_sold = ["blackjack", "ridedown"]
	inv.wsmith = "trade"
	inv.ws_pick = "word:0"
	await _hold("shelf")
	inv.ws_pick = "wsold:0"
	await _hold("shelf_sold_meld")
	_line(inv.wsmith == "trade", "the wordsmith's shelf: Smoking, Charging and Hexing for sale, Blackjack and Ridedown among those sold him")
	await _close()
	# --- the stranger, the stash
	inv.open_service("stranger")
	inv._word = "thunderhead"
	await _hold("stranger")
	await _close()
	inv.open_service("stash")
	inv._word = "comet"
	await _hold("stash")
	await _close()
	# --- the Lexicon's shelf, keeping one
	loot.lexicon["blackjack"] = 1
	loot.lexicon["smoking"] = 1
	inv.open_service("lexicon")
	inv._word = "rimefog"
	await _hold("lexicon")
	var had := int(loot.words.get("blackjack", 0))
	inv._press("lx_kept", "blackjack")
	await _hold("lexicon_kept_picked", 0.6)
	inv._press("lx_take", null)
	await M._wait(0.2)
	_line(int(loot.lexicon.get("blackjack", 0)) == 0 and int(loot.words.get("blackjack", 0)) == had + 1, "the Lexicon's shelf: Blackjack and Smoking kept there are on it, and Blackjack taken out again")
	await _close()
	_line(true, "the stranger, the stash and the Lexicon's shelf drawn with a class meld in hand")
	# --- an altar given one
	var R := Holds.new()
	R.st[0]["words"] = ["cinderhaze", "smoking"]
	inv.open_altar(0, R)
	inv._word = "thunderstride"
	await _hold("altar")
	await _close()
	_line(true, "an altar given Cinderhaze and Smoking, Thunderstride in hand")
	print("CLASSMELDSGEAR: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])
