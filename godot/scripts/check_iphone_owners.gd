## CHECKS: THE IPHONE COUNTS EVERY PAID HERO BOUGHT UNTIL ITS SHOP GOES ON (class_words.gd FREE_WITHOUT_SHOP), `--only=iphoneowners
## --shots=<dir>` (no `--shop=fake`: no shop open, as on the iPhone today): a line a step (OK or WRONG).
##   THE EDITOR, NO SHOP: nothing bought, the game as before.
##   AN EXPORTED IPHONE APP, NO SHOP (played from the editor, class_words.gd app_os as `--asapp=iOS` has it): all three bought; a
##     fresh save given Hexing, Smoking and Charging once each, and not again on the next load; Smoking and Charging drop from floor
##     1; a class meld made at the bench. The Windows copy the same.
##   AN EXPORTED ANDROID APP, NO SHOP: nothing bought (the Play shop decides there).
##   THE IPHONE WITH ITS SHOP ON, the stand-in App Store owning only the Tinkerer: only Smoking's hero bought.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const CM := preload("res://scripts/class_melds.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("IPHONEOWNERS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _count(w: String) -> int:
	return int(M.loot.words.get(w, 0))


## This run played as an exported app on `os_name` ("" the editor), and what is bought read again from the game's own shop.
func _as(os_name: String) -> void:
	CW._as_app = os_name
	CW.sync(M.shop)


func run(main, hero, _out: String) -> void:
	M = main
	h = hero
	var sh = M.shop
	var all3 := {"warlock": true, "tinkerer": true, "brawler": true}
	_line(CW.on() and CW.free_on() and not sh.on and not sh.fake and not sh.ios, "the run as the iPhone has it today: class words on, the switch on, no shop open, the iPhone shop off")
	# (1) the editor
	_line(CW.app_os() == "" and CW.bought.is_empty(), "the editor, no shop: nothing bought, the game as before (%s)" % [CW.bought])
	# (3) Android
	_as("Android")
	_line(CW.bought.is_empty() and not CW.all_free(sh), "an exported Android app, no shop: nothing bought (%s)" % [CW.bought])
	# (2) Windows, then the iPhone
	_as("Windows")
	_line(CW.bought == all3, "the exported Windows copy, no shop: all three bought (%s)" % [CW.bought.keys()])
	_as("iOS")
	_line(CW.bought == all3, "an exported iPhone app, no shop: all three bought (%s)" % [CW.bought.keys()])
	await _gift()
	await _drops()
	_bench()
	# (the switch off: as before)
	CW._free = false
	CW.sync(sh)
	_line(CW.bought.is_empty(), "the iPhone app with the switch off (`--freeowners=0`): nothing bought, as before")
	CW._free = null
	# (4) the iPhone shop on
	await _ios_shop()
	_as("")
	_line(CW.bought.is_empty(), "back to the editor: nothing bought")
	print("IPHONEOWNERS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])


func _gift() -> void:
	M.class_words_given = {}
	var before := {"hexing": _count("hexing"), "smoking": _count("smoking"), "charging": _count("charging")}
	var got: Array = M.settle_class_words()
	await _run(0.3)
	var once: bool = _count("hexing") == before["hexing"] + 1 and _count("smoking") == before["smoking"] + 1 and _count("charging") == before["charging"] + 1
	_line(once and got.size() == 3, "a fresh save on the iPhone: given Hexing, Smoking and Charging once each (%s)" % [got])
	# (the next load: the save's flag read back)
	var meta: Dictionary = Save.meta_of(M)
	var kept: Array = meta.get("classWords", [])
	M.class_words_given = {}
	Save.restore_meta(M, JSON.parse_string(JSON.stringify(meta)))
	var again: Array = M.settle_class_words()
	var same: bool = _count("hexing") == before["hexing"] + 1 and _count("smoking") == before["smoking"] + 1 and _count("charging") == before["charging"] + 1
	kept.sort()
	_line(same and again.is_empty() and kept == ["brawler", "tinkerer", "warlock"], "the next load (the save's classWords %s read back): not given again" % [kept])


func _drops() -> void:
	await M.go_to("floor1", "down")
	await _run(1.0)
	var loot = M.loot
	var a := RandomNumberGenerator.new()
	a.seed = 777
	var c := {}
	for i in 6000:
		var w: String = loot.tilt_word(str(loot.drops_at(1).pick_random()), a)
		c[w] = int(c.get(w, 0)) + 1
	_line(int(c.get("smoking", 0)) > 0 and int(c.get("charging", 0)) > 0, "on the iPhone, floor 1: Smoking (%d) and Charging (%d) drop, of 6000 words" % [int(c.get("smoking", 0)), int(c.get("charging", 0))])


func _bench() -> void:
	var L = M.loot
	L.ring_lit = true
	L.meld = "open"
	L.words["smoking"] = int(L.words.get("smoking", 0)) + 1
	L.words["power"] = int(L.words.get("power", 0)) + 1
	M.quest610.dust = 99
	var had := int(L.words.get("blackjack", 0))
	var why: String = L.meld_words("smoking", "power", true)
	_line(CM.on() and why == "" and int(L.words.get("blackjack", 0)) == had + 1, "on the iPhone, at the bench: Smoking and Power make Blackjack (%s)" % ("made" if why == "" else why))
	var amb: String = CM.problem("smoking", "charging")
	_line(amb == "" and CM.may("ambuscade"), "and Ambuscade (Smoking and Charging) is his to make")


func _ios_shop() -> void:
	var S = load("res://scripts/shop.gd")
	var sh = S.new()
	sh.use_args = false
	M.add_child(sh)
	await _run(0.1)
	sh.ios = true
	sh.fake = true
	sh.owned = {"tinkerer": true}
	var kit = load("res://scripts/fake_storekit.gd").new()
	kit.account[S.product("tinkerer")] = true
	sh.open_store("iOS", kit)
	await _run(0.5)
	CW._as_app = "iOS"
	CW.sync(sh)
	_line(sh.on and sh.ios and CW.bought == {"tinkerer": true}, "the iPhone with its shop on, the stand-in App Store owning only the Tinkerer: only he is bought (%s)" % [CW.bought.keys()])
	# (the iPhone shop switched on but the App Store not answering: still the shop's word, nothing handed out)
	sh.on = false
	sh.owned = {}
	CW.sync(sh)
	_line(CW.bought.is_empty(), "the iPhone shop switched on, the App Store not answering: nothing handed out")
	sh.queue_free()
