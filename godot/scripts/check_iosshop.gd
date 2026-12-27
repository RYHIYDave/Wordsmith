## THE IPHONE SHOP, ITS CHECK AND PICTURE (--only=iosshop --shop=fake --iosshop=1 --shots=<dir>): the heroes for sale bought through
## Apple's purchase system (shop.gd, apple_shop.gd), Apple's side played by a stand-in (fake_storekit.gd), a line a step (OK or
## WRONG):
##   the switch off: the iPhone as before (no store, nothing locked, no RESTORE, Apple never asked); on: the prices in the player's
##   money, what the account owns asked; BUY: the hero the player's, then the purchase finished; a purchase cancelled, or the App
##   Store not reached: nothing bought; a refund: locked again; a game closed before it took a purchase: taken as it starts; a
##   refund made while the game was closed: locked as it starts; RESTORE on a new iPhone: the heroes back, UNLOCKED; RESTORE not
##   reached: said; Android as before (no RESTORE). Then the class cards with RESTORE (cards_restore.png); each hero for sale chosen,
##   for App Review (review_<class>.png); RESTORE pressed: what comes back (cards_restored.png).
## Each shop of the check keeps what is owned in a file of its own, thrown away after.
extends RefCounted

const Shop := preload("res://scripts/shop.gd")
const Kit := preload("res://scripts/fake_storekit.gd")
const KEEP := "user://check_iosshop_owned.cfg"

var M
var n := 0
var bad: Array = []
var dir := ""
var _shops: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("IOSSHOP %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k := 4) -> void:
	for i in k:
		await M.get_tree().process_frame


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## A shop of the check's own: the iPhone shop switched as `ios`, what is owned kept in its own file (`fresh`: a new iPhone).
func _shop(ios: bool, fresh := true) -> Node:
	if fresh:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(KEEP))
	var s: Node = Shop.new()
	s.keep = KEEP
	s.use_args = false
	M.add_child(s)
	s.ios = ios
	_shops.append(s)
	return s


func _drop(s: Node) -> void:
	_shops.erase(s)
	s.queue_free()


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	var was := Shop.IOS_SHOP
	_line(not was, "the switch IOS_SHOP is off (pictures first)")

	# --- the switch off: the iPhone as before ------------------------------------------------------------------------------------
	var k0 = Kit.new()
	var s0 := _shop(false)
	s0.open_store("iOS", k0)
	await _frames()
	_line(not s0.on and s0.apple == null and s0.play == null and k0.asked.is_empty(), "switch off, on the iPhone: no store opened, Apple never asked (%d requests)" % k0.asked.size())
	_line(Shop.FOR_SALE.all(func(c): return not s0.locked(c)) and not s0.can_restore(), "switch off: every hero free, no RESTORE")
	s0.buy("warlock")
	await _frames()
	_line(s0.busy == "" and k0.asked.is_empty() and s0.why == "", "switch off: BUY does nothing (nothing is for sale)")
	_drop(s0)

	# --- the switch on: the shop opens ------------------------------------------------------------------------------------------
	var k1 = Kit.new()
	k1.price = "0,99 €"
	var s1 := _shop(true)
	var heard: Array = []
	s1.bought.connect(func(c): heard.append(c))
	s1.open_store("iOS", k1)
	await _frames()
	var order: Array = k1.asked.map(func(a): return a[0])
	_line(s1.on and s1.apple != null and s1.can_restore() and s1.store_name == "The App Store", "switch on, on the iPhone: the App Store's shop open, RESTORE offered")
	_line(order.slice(0, 3) == ["setAutoFinish", "startUpdateTask", "proceedUnfinishedTransactions"] and not k1.auto_finish and k1.updating,
		"as it starts: purchases finished only once the hero is given; Apple's news listened for; what was left unfinished taken (%s)" % [order])
	var asked_ids: Array = k1.asked.filter(func(a): return a[0] == "products")[0][1]["productIDs"]
	_line(asked_ids == ["hero_warlock", "hero_tinkerer", "hero_brawler"] and s1.price("warlock") == "0,99 €" and s1.price("brawler") == "0,99 €",
		"the prices asked of %s, shown in the player's money: '%s'" % [asked_ids, s1.price("warlock")])
	_line(k1.count("purchasedProducts") == 1 and s1.owned.is_empty() and Shop.FOR_SALE.all(func(c): return s1.locked(c)),
		"what the account owns asked: nothing yet, the three locked")

	# BUY
	s1.buy("warlock")
	var asked_buy: Array = k1.asked.back()
	var busy_then: String = s1.busy
	await _frames()
	_line(asked_buy[0] == "purchase" and asked_buy[1]["productID"] == "hero_warlock" and busy_then == "warlock", "BUY the Warlock: Apple's purchase sheet asked for hero_warlock")
	_line(s1.owned.has("warlock") and not s1.locked("warlock") and s1.busy == "" and heard == ["warlock"], "bought: the Warlock the player's, unlocked, heard as bought")
	_line(k1.finished.size() == 1 and k1.count("finishTransaction") == 1, "and only then the purchase finished (%s)" % [k1.finished])
	var cf := ConfigFile.new()
	_line(cf.load(KEEP) == OK and cf.get_value("owned", "classes", []).has("warlock"), "kept on the device")

	# a purchase cancelled; the App Store not reached; a purchase waiting for a parent's yes
	k1.answer = "userCancelled"
	s1.buy("tinkerer")
	await _frames()
	_line(not s1.owned.has("tinkerer") and s1.busy == "" and s1.why == "" and s1.locked("tinkerer"), "a purchase cancelled: nothing bought, nothing said, BUY again possible")
	k1.answer = "error"
	s1.buy("tinkerer")
	await _frames()
	_line(not s1.owned.has("tinkerer") and s1.busy == "" and s1.why.begins_with("The App Store can't be reached"), "the App Store not reached: nothing bought; said: '%s'" % s1.why)
	k1.answer = "pending"
	s1.buy("tinkerer")
	await _frames()
	_line(not s1.owned.has("tinkerer") and s1.busy == "", "a purchase waiting for a parent's yes: not yet the player's, BUY let go")

	# a refund
	var fin: int = k1.finished.size()
	k1.refund("hero_warlock")
	await _frames()
	_line(not s1.owned.has("warlock") and s1.locked("warlock") and k1.finished.size() == fin + 1, "a refund: the Warlock locked again (and the refund's news finished)")
	cf = ConfigFile.new()
	_line(cf.load(KEEP) == OK and not cf.get_value("owned", "classes", []).has("warlock"), "and no longer kept on the device")
	_drop(s1)

	# --- a game closed before it took a purchase: taken as it starts --------------------------------------------------------------
	var k2 = Kit.new()
	k2.unfinished = ["hero_tinkerer"]
	var s2 := _shop(true)
	s2.open_store("iOS", k2)
	await _frames()
	_line(s2.owned.has("tinkerer") and k2.finished.size() == 1, "a purchase left unfinished when the game closed: the Tinkerer the player's as it starts, then finished")
	_drop(s2)

	# --- a refund made while the game was closed: locked as it starts -----------------------------------------------------------
	var keep := ConfigFile.new()
	keep.set_value("owned", "classes", ["warlock", "brawler"])
	keep.save(KEEP)
	var k3 = Kit.new()
	k3.account = {"hero_brawler": true}
	var s3 := _shop(true, false)
	_line(s3.owned.has("warlock") and s3.owned.has("brawler"), "the device remembers the Warlock and the Brawler")
	s3.open_store("iOS", k3)
	await _frames()
	_line(not s3.owned.has("warlock") and s3.owned.has("brawler"), "the Warlock refunded while the game was closed: locked as it starts; the Brawler still the player's")
	_drop(s3)

	# --- RESTORE on a new iPhone ------------------------------------------------------------------------------------------------
	var k4 = Kit.new()
	k4.account = {"hero_warlock": true, "hero_brawler": true}
	k4.synced = false
	var s4 := _shop(true)
	var back: Array = []
	s4.bought.connect(func(c): back.append(c))
	s4.open_store("iOS", k4)
	await _frames()
	_line(s4.owned.is_empty(), "a new iPhone, its purchases not yet on it: the heroes locked")
	s4.restore()
	var restoring: bool = s4.restoring
	await _frames()
	_line(restoring and k4.count("appStoreSync") == 1 and not s4.restoring, "RESTORE: Apple asked to bring the account's purchases")
	_line(s4.owned.has("warlock") and s4.owned.has("brawler") and not s4.locked("warlock") and back == ["warlock", "brawler"],
		"restored: the Warlock and the Brawler the player's again, UNLOCKED on their cards (%s)" % [back])
	_line(s4.said == "Restored: the Warlock, the Brawler.", "said: '%s'" % s4.said)
	s4.restore()
	await _frames()
	_line(s4.said == "Your purchases are restored. The store had no further purchase to bring back." and s4.why == "", "RESTORE again: nothing more ('%s')" % s4.said)
	k4.sync_ok = false
	s4.restore()
	await _frames()
	_line(not s4.restoring and s4.why.begins_with("The App Store can't be reached") and s4.owned.size() == 2, "RESTORE not reached: said, and nothing taken away ('%s')" % s4.why)
	_drop(s4)

	# --- Android as before ------------------------------------------------------------------------------------------------------
	var s5 := _shop(true)
	s5.open_store("Android")
	await _frames()
	_line(s5.apple == null and not s5.can_restore() and s5.store_name == "Google Play", "on Android, the switch on: never the App Store, no RESTORE")
	_drop(s5)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(KEEP))

	# --- the class cards with RESTORE (the game's own shop: --shop=fake --iosshop=1) ----------------------------------------------
	var sh = M.shop
	if sh == null or not sh.can_restore():
		_line(false, "the cards' picture needs --shop=fake --iosshop=1 (the game's shop: on %s, RESTORE %s)" % [sh != null and sh.on, sh != null and sh.can_restore()])
	else:
		var cc = M.cards_up(M.place)
		cc.pointer = Vector2(2, 2)
		await _run(0.8)
		var L: Dictionary = cc._layout()
		_line(L.has("restore") and not L["restore"].intersects(L["confirm"]) and not L["restore"].intersects(L["back"]) and not L["restore"].intersects(L["mode"]),
			"the cards: RESTORE at the foot's right (%s), clear of CONFIRM, BACK and the mode" % [L.get("restore")])
		await M._snap("%s/cards_restore.png" % dir)
		# (App Store Connect's review picture of each hero for sale: chosen, BUY and the price)
		for c in Shop.FOR_SALE:
			cc.chosen = c
			await _run(0.4)
			await M._snap("%s/review_%s.png" % [dir, c])
		_line(cc._buy_label("warlock") == "BUY $2.99", "each hero for sale chosen, pictured for App Review: '%s'" % cc._buy_label("warlock"))
		cc.chosen = ""
		await _run(0.2)
		# (with the switch off, the same cards have no RESTORE)
		var a = sh.apple
		sh.apple = null
		_line(not cc._layout().has("restore"), "the switch off (no App Store shop): no RESTORE on the cards")
		sh.apple = a
		# the account owns the Tinkerer, not yet on this iPhone: RESTORE pressed
		sh.apple.kit.account["hero_tinkerer"] = true
		cc.press_at(L["restore"].get_center())
		await _run(0.5)
		_line(sh.owned.has("tinkerer") and not cc._locked("tinkerer") and cc._unlocked.has("tinkerer") and sh.said == "Restored: the Tinkerer.",
			"RESTORE pressed: the Tinkerer back, UNLOCKED on his card; said: '%s'" % sh.said)
		await M._snap("%s/cards_restored.png" % dir)
	Shop.IOS_SHOP = was
	print("IOSSHOP: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
