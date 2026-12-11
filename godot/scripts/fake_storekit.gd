## A STAND-IN FOR APPLE'S SIDE OF THE IPHONE SHOP (apple_shop.gd), for the checks and pictures: it answers as the StoreKit plugin's
## singleton (IOSInAppPurchase) does, `request(name, data)` answered later by `response(name, data)`, with an Apple Account of its
## own. What it is to do next is set on it (a purchase cancelled, the App Store not reached), and a refund made (`refund`).
extends RefCounted

signal response(name: String, data: Dictionary)

## (the price the App Store shows this player; the "no ads" pass's, `pass_price`)
var price := "$0.99"
var pass_price := "$2.99"
## product id -> true: bought on this Apple Account
var account := {}
## (false: the account's purchases not yet on this iPhone until it is asked to bring them, RESTORE)
var synced := true
## (what a purchase does: success, userCancelled, pending, unverified, error)
var answer := "success"
## (whether bringing the purchases, RESTORE, reaches the App Store)
var sync_ok := true
## (product ids bought, not yet finished: a game closed before it took them)
var unfinished: Array = []
## every request, [name, data]
var asked: Array = []
## the transaction ids finished
var finished: Array = []
var auto_finish := true
var updating := false
var _id := 2000000000


func request(what: String, data: Dictionary) -> int:
	asked.append([what, data.duplicate(true)])
	match what:
		"setAutoFinish":
			auto_finish = bool(data.get("autoFinish", true))
		"startUpdateTask":
			if updating:
				return 1
			updating = true
		"products":
			var out: Array = []
			for id in data.get("productIDs", []):
				var dp: String = pass_price if str(id) == "no_ads" else price
				out.append({"id": id, "type": "Non-Consumable", "displayName": str(id).capitalize(), "description": "", "price": "2.99" if str(id) == "no_ads" else "0.99",
					"displayPrice": dp, "isFamilyShareable": "false", "json": "{}"})
			_say("products", {"request": "products", "result": "success", "products": out})
		"purchase":
			var id := str(data.get("productID", ""))
			if answer == "success":
				account[id] = true
				_say("purchase", _tx(id, "success"))
			elif answer == "error":
				_say("purchase", {"request": "purchase", "result": "error", "error": "The App Store could not be reached."})
			else:
				_say("purchase", {"request": "purchase", "productID": id, "result": answer})
		"purchasedProducts":
			_say("purchasedProducts", {"request": "purchasedProducts", "result": "success", "productIDs": account.keys() if synced else []})
		"proceedUnfinishedTransactions":
			for id in unfinished:
				account[id] = true
				_say("purchase", _tx(id, "success"))
			unfinished = []
			_say("proceedUnfinishedTransactions", {"request": "proceedUnfinishedTransactions", "result": "success"})
		"appStoreSync":
			if sync_ok:
				synced = true
				_say("appStoreSync", {"request": "appStoreSync", "result": "success"})
			else:
				_say("appStoreSync", {"request": "appStoreSync", "result": "error", "error": "Cannot connect to iTunes Store"})
		"finishTransaction":
			finished.append(str(data.get("transactionID", "")))
			_say("finishTransaction", {"request": "finishTransaction", "transactionID": str(data.get("transactionID", "")), "result": "success"})
		_:
			return 1
	return 0


## A refund (or Apple taking a purchase back): told as StoreKit tells it, through its news (Transaction.updates).
func refund(id: String) -> void:
	account.erase(id)
	if updating:
		var t := _tx(id, "revoked")
		t["revocationDate"] = "2026-12-11T12:00:00.000Z"
		_say("purchase", t)


## (how many times a request was made)
func count(what: String) -> int:
	return asked.filter(func(a): return a[0] == what).size()


func _tx(id: String, result: String) -> Dictionary:
	_id += 1
	return {"request": "purchase", "result": result, "productID": id, "transactionID": str(_id), "purchasedQuantity": "1",
		"productType": "Non-Consumable", "json": "{}", "jwsRepresentation": ""}


## (answered later, as StoreKit answers)
func _say(what: String, data: Dictionary) -> void:
	response.emit.call_deferred(what, data)
