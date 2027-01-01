## A STAND-IN FOR GOOGLE PLAY'S SIDE OF THE SHOP (play_shop.gd), for the checks: it answers as the billing plugin's BillingClient does, later, by the same
## signals, with a Google account of its own. What a purchase does next is set on it (`answer`), and whether the store is reached (`net`).
extends RefCounted

signal connected
signal disconnected
signal connect_error(code, msg)
signal query_product_details_response(r)
signal query_purchases_response(r)
signal on_purchase_updated(r)
signal acknowledge_purchase_response(r)

## (the account, shared by every start of the game on it: product id -> 1 paid, 2 not paid yet)
static var account := {}
static var acked := {}
static var net := true
static var asked: Array = []
## (what a purchase does: "ok", "cancel", "pending", "error")
static var answer := "ok"
static var price := "$2.99"
var up := false


func start_connection() -> void:
	up = net
	if net:
		connected.emit.call_deferred()
	else:
		connect_error.emit.call_deferred(2, "no net")


func query_product_details(ids, _kind) -> void:
	asked = Array(ids)
	query_product_details_response.emit.call_deferred({"response_code": 0 if net else 2, "product_details": asked.map(func(id): return {"product_id": id,
		"one_time_purchase_offer_details": {"formatted_price": price}}) if net else []})


func query_purchases(_kind) -> void:
	query_purchases_response.emit.call_deferred({"response_code": 0 if net else 2, "purchases": account.keys().map(func(id): return _p(id)) if net else []})


func _p(id: String) -> Dictionary:
	return {"product_ids": [id], "purchase_state": account[id], "is_acknowledged": acked.has(id), "purchase_token": "t_" + id}


func acknowledge_purchase(token: String) -> void:
	acked[token.trim_prefix("t_")] = true
	acknowledge_purchase_response.emit.call_deferred({"response_code": 0})


func purchase(id: String) -> Dictionary:
	if not net:
		return {"response_code": 2}
	match answer:
		"cancel":
			on_purchase_updated.emit.call_deferred({"response_code": 1, "purchases": []})
		"error":
			on_purchase_updated.emit.call_deferred({"response_code": 6, "purchases": []})
		_:
			account[id] = 2 if answer == "pending" else 1
			on_purchase_updated.emit.call_deferred({"response_code": 0, "purchases": [_p(id)]})
	return {"response_code": 0}
