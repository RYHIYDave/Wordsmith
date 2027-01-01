## THE APP STORE, FOR THE HEROES FOR SALE ON THE IPHONE (shop.gd, IOS_SHOP): Apple's own purchase system, StoreKit 2, through the
## plugin "Godot iOS plugin for In-App purchase" (hrk4649/godot_ios_plugin_iap, MIT; its singleton IOSInAppPurchase: `request(name,
## data)`, answered by its signal `response(name, data)`). The plugin is built into the iPhone app by .github/workflows/ios.yml,
## against Godot 4.7.2's own source; this script is loaded only on the iPhone, the iPhone shop switched on, where it is there. A
## check plays Apple's side with a stand-in (fake_storekit.gd).
##   As the game starts: purchases are finished only once the hero is the player's (Apple's order: a game closed in between gets
## the purchase again); Apple's news is listened for (a purchase approved later, a refund: the hero taken back); what was bought and
## not yet finished is taken; the prices asked, in the player's own money; and what this Apple Account owns (a hero bought on
## another iPhone, or before a reinstall, is theirs again; one refunded is not).
## BUY: Apple's own purchase sheet; bought, the hero is the player's, then the purchase is finished. RESTORE: Apple asked to bring
## the account's purchases to this iPhone (its sign-in may come up), then what it owns asked again.
##   THE "NO ADS" PASS (shop.gd PASS, `no_ads`, non-consumable): sold, bought, finished and restored as a hero is, with the ad revive
## switched on only (shop.gd sold(), sells()); off, Apple is never asked about it.
extends RefCounted

const PLUGIN := "IOSInAppPurchase"

var shop  # shop.gd
var kit  # the plugin's singleton, or a check's stand-in (fake_storekit.gd)
## (RESTORE under way: the next answer of what is owned is its answer)
var _restoring := false


## Start; false when the plugin is not in this build.
func start(s, k = null) -> bool:
	shop = s
	kit = k
	if kit == null and Engine.has_singleton(PLUGIN):
		kit = Engine.get_singleton(PLUGIN)
	if kit == null:
		return false
	# (the plugin answers from StoreKit's own threads: heard on the game's)
	kit.response.connect(_on_response, CONNECT_DEFERRED)
	kit.request("setAutoFinish", {"autoFinish": false})
	kit.request("startUpdateTask", {})
	kit.request("proceedUnfinishedTransactions", {})
	kit.request("products", {"productIDs": _products()})
	kit.request("purchasedProducts", {})
	return true


## (every product sold: shop.gd PRODUCTS, and the "no ads" pass with the ad revive on: shop.gd sold())
func _products() -> Array:
	return shop.sold()


func _ok(data: Dictionary) -> bool:
	return str(data.get("result", "")) == "success"


func _on_response(what: String, data: Dictionary) -> void:
	match what:
		"products":
			_on_prices(data)
		"purchase":
			_on_purchase(data)
		"purchasedProducts":
			_on_owned(data)
		"appStoreSync":
			if _ok(data):
				kit.request("purchasedProducts", {})
			elif _restoring:
				_restoring = false
				shop._restored(false, [])


## The prices, in the player's own money ("$2.99", "2,99 €").
func _on_prices(data: Dictionary) -> void:
	if not _ok(data):
		return
	for p in data.get("products", []):
		var id := str(p.get("id", ""))
		var price := str(p.get("displayPrice", ""))
		if shop.sells(id) and price != "":
			shop.prices[shop.class_of(id)] = price
	shop.changed.emit()


## What this Apple Account owns now (as the game starts, and on RESTORE); one refunded is not among them.
func _on_owned(data: Dictionary) -> void:
	if not _ok(data):
		if _restoring:
			_restoring = false
			shop._restored(false, [])
		return
	var mine: Array = []
	for id in data.get("productIDs", []):
		if shop.sells(str(id)):
			mine.append(shop.class_of(str(id)))
	var back: Array = shop._owned_now(mine, _restoring)
	if _restoring:
		_restoring = false
		shop._restored(true, back)


## A purchase: bought (here, or approved later), taken back (refunded), or let go (cancelled, waiting for a parent's yes, failed).
func _on_purchase(data: Dictionary) -> void:
	var r := str(data.get("result", ""))
	var id := str(data.get("productID", ""))
	var sold: bool = shop.sells(id)
	var cls: String = shop.class_of(id) if sold else ""
	if r == "success":
		if sold:
			shop._grant(cls)
		_finish(data)
		return
	if r == "revoked":
		if sold:
			shop._revoke(cls)
		_finish(data)
		return
	# (the purchase under way let go: cancelled, pending, unverified, or failed (an error names no product))
	if shop.busy != "" and (cls == shop.busy or id == ""):
		if r == "pending":
			shop.not_paid_yet(shop.busy)
		else:
			shop.let_go(shop._unreached() if r == "error" else "")


## (the purchase finished, once the hero is the player's: Apple stops offering it again)
func _finish(data: Dictionary) -> void:
	var t := str(data.get("transactionID", ""))
	if t != "":
		kit.request("finishTransaction", {"transactionID": t})


## Apple's purchase sheet for a class; false if it cannot be asked for now.
func buy(cls: String) -> bool:
	return int(kit.request("purchase", {"productID": shop.product(cls)})) == 0


## RESTORE: Apple asked to bring this account's purchases to the iPhone; false if it cannot be asked for now.
func restore() -> bool:
	_restoring = true
	if int(kit.request("appStoreSync", {})) != 0:
		_restoring = false
		return false
	return true
