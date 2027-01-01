## THE HEROES FOR SALE (the app's in-app purchases): the Warlock, the Tinkerer and the Brawler, each bought once for $2.99 and
## kept for good, on every save. His words, 25 Nov 2026: “I want the sell the warlock, tinkerer and brawler for $0.99”; asked
## whether to start on them, his pick: “Yes, start them (Recommended)”.
##   PAID_HEROES: on at his yes to the pictures (docs/mockups/paid_heroes/), 25 Nov 2026: “Yes, that's good (Recommended)”, and
## to the price, “$0.99 each (Recommended)”. RAISED TO $2.99, his words, 11 Dec 2026: “I think what I would like to do is up
## the price of each character to $2.99 and tack on a word that the class unlocks as well.  Hexing probably for the warlock.”;
## asked when, “$2.99 tonight, words next (Recommended)” (the word each class unlocks: next). A hero for sale and not bought is locked on the class cards (class_cards.gd): a
## padlock and the price on its card, and, chosen, BUY in place of CONFIRM.
##   WHERE THEY ARE SOLD: in the Android app, through Google Play (Google's own purchase sheet; Google takes the payment, the game
## never sees it). Where there is no shop to buy them from (a build with no Google Play: the computer, the checks), nothing is
## locked, unless the stand-in shop is asked for (`--shop=fake`, for the checks and pictures: a purchase goes through at once).
##   WHAT IS OWNED is kept on the device (user://owned.cfg) and asked of Google Play again each time the game starts, so a hero
## bought on one phone is the player's on another, and a refund takes it back.
##   ON THE IPHONE (apple_shop.gd): Apple's own purchase system, StoreKit 2, through a plugin built into the iPhone app
## (.github/workflows/ios.yml), the same three heroes at the same price; and RESTORE on the class cards, as Apple asks of every app
## that sells something kept for good. His pick, 11 Dec 2026, asked what to start next: “The iPhone shop (Recommended)”.
##   IOS_SHOP: OFF until his yes to the picture of the cards with RESTORE (pictures first); off, the iPhone is as before, every hero
## free. `--iosshop=1` (or `0`) for a run; with `--shop=fake` the stand-in shop is then the iPhone's, Apple's side played by a
## stand-in (fake_storekit.gd).
##   THE "NO ADS" PASS (`no_ads`, $2.99, bought once, kept for good): with it the ad revive (ad_revive.gd) gets him back up without an
## ad, still once per floor. His pick, 10 Dec 2026: "$2.99 (Recommended)". Sold only with the ad revive switched on (ad_revive.gd
## AD_REVIVE, or `--adrevive=1`): off, Google Play and the App Store are never asked about it, and the shop is as before. On both
## stores; the iPhone's RESTORE brings it back too.
##   THE SHOPS' VERSION (release.gd, the builds' input `release`): nine heroes for sale (RELEASE_FOR_SALE), each `hero_<id>`, the pass, both stores on; without it
## every hero is open (ALL_HEROES_OPEN), as in the testers' builds. Its check: check_release.gd.
extends Node

const AdRevive := preload("res://scripts/ad_revive.gd")
## (THE SHOPS' VERSION, one switch: release.gd)
const Release := preload("res://scripts/release.gd")
## (THE SIX NEW HEROES, for sale as the others are while their switch is on: `hero_<id>`: heroes/six.gd)
const Six := preload("res://scripts/heroes/six.gd")

## (what is owned, or the prices, changed: the cards drawn again)
signal changed
## (a purchase went through: the class bought)
signal bought(cls: String)

const PAID_HEROES := true
## ALL TWELVE HEROES CAN BE PLAYED, none is shut and no price is shown on one, while nobody can buy anything yet. false: they are sold as before, everything behind it is as it was.
## (both follow THE SHOPS' VERSION, release.gd: off, every hero open and no iPhone shop; on, sold in both stores)
static var ALL_HEROES_OPEN := not Release.on()
static var IOS_SHOP := Release.on()
const FOR_SALE := ["warlock", "tinkerer", "brawler"]
## THE NINE FOR SALE in the shops' version, each `hero_<id>` in both stores. (The Warlock is not in the game yet and not for sale.)
const RELEASE_FOR_SALE := ["brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
## WHAT IS SOLD, ONE LINE EACH: the product id (the same in the Play Console and in App Store Connect) -> what it unlocks. (Later,
## his word, 11 Dec 2026: a pass with no ads, $2.99, and skins, $0.99 each; each a line here.)
const PRODUCTS := {
	"hero_warlock": "warlock",
	"hero_tinkerer": "tinkerer",
	"hero_brawler": "brawler",
}
## THE "NO ADS" PASS: its product id, the same in the Play Console and in App Store Connect (one-time, non-consumable), and what is
## kept as owned when it is bought; and its price until the store gives its own.
const PASS := "no_ads"
const PASS_PRICE := "$2.99"
## (the price shown until Google Play gives its own, in the player's money)
const PRICE := "$2.99"
const KEEP := "user://owned.cfg"
## (where what is owned is kept: KEEP; a check's own shop keeps it elsewhere)
var keep := KEEP
## (the game's command line read as the shop starts; a check's own shop does not)
var use_args := true

## (the shop is open: the switch on, and a shop to buy from)
var on := false
## class -> true, bought
var owned := {}
## class -> the price as Google Play shows it to this player ("$2.99", "2,99 €")
var prices := {}
## (the class whose purchase is under way, or "")
var busy := ""
## (why BUY did nothing, said on the cards: Google Play not reached; "" when nothing is wrong)
var why := ""
## (a line for the cards after RESTORE: what came back; "" when there is nothing to say)
var said := ""
## (the store the player buys from, as the cards name it)
var store_name := "Google Play"
## (the iPhone shop switched on: IOS_SHOP, or `--iosshop`)
var ios := false
## (RESTORE under way)
var restoring := false
## (the stand-in shop of the checks)
var fake := false
## (the "no ads" pass sold: the ad revive switched on, ad_revive.gd)
var pass_on := false
## (Google Play: play_shop.gd, on Android with the billing plugin; else null)
var play = null
## (the App Store: apple_shop.gd, on the iPhone with the StoreKit plugin, IOS_SHOP on; else null)
var apple = null


## The product id of a class (as set up in the Play Console, Monetize, In-app products, and in App Store Connect).
static func product(cls: String) -> String:
	if cls == PASS:
		return PASS
	for id in PRODUCTS:
		if PRODUCTS[id] == cls:
			return id
	return "hero_" + cls


static func class_of(product_id: String) -> String:
	return str(PRODUCTS.get(product_id, product_id.trim_prefix("hero_")))


## The heroes who are sold here.
static func heroes_for_sale() -> Array:
	return RELEASE_FOR_SALE.duplicate() if Release.on() else FOR_SALE + Six.for_sale()


## Every product id the stores are asked about: the heroes, and the "no ads" pass with the ad revive on.
func sold() -> Array:
	var out: Array = heroes_for_sale().map(func(c): return product(c))
	if pass_on:
		out.append(PASS)
	return out


## Whether a product id is one of ours (sold()).
func sells(product_id: String) -> bool:
	return (product_id.begins_with("hero_") and heroes_for_sale().has(class_of(product_id))) or (pass_on and product_id == PASS)


## Whether the "no ads" pass is the player's (sold, and bought).
func has_pass() -> bool:
	return pass_on and owned.has(PASS)


## Whether the pass can be bought now: a store to buy from, sold, and not yet the player's.
func pass_for_sale() -> bool:
	return on and pass_on and not owned.has(PASS)


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_load()
	var main = get_parent()
	var args: bool = use_args and main != null and main.has_method("_arg")
	var want: bool = PAID_HEROES or (args and main._arg("paid") == "1")
	pass_on = AdRevive.switched(main if args else null)
	ios = IOS_SHOP
	if args and main._arg("iosshop") != "":
		ios = main._arg("iosshop") == "1"
	fake = args and str(main._arg("shop")) == "fake"
	if fake:
		on = want
		if main._arg("owned") != "":
			owned = {}
			for c in main._arg("owned").split(","):
				owned[c] = true
		if want and ios:
			# (the stand-in shop as the iPhone's: Apple's side a stand-in, the player's Apple Account owning what they own here)
			var kit = load("res://scripts/fake_storekit.gd").new()
			for c in owned:
				kit.account[product(c)] = true
			open_store("iOS", kit)
		return
	if want:
		open_store(OS.get_name())


## The store of this device: Google Play on Android; the App Store on the iPhone, the iPhone shop switched on (`kit`, the StoreKit
## plugin, or a check's stand-in for it). Elsewhere, or with the switch off on the iPhone, none: nothing is locked.
func open_store(os_name: String, kit = null) -> void:
	if os_name == "Android":
		var P = load("res://scripts/play_shop.gd")
		if P != null:
			play = P.new()
			if play.start(self):
				on = true
			else:
				play = null
	elif os_name == "iOS" and ios:
		var A = load("res://scripts/apple_shop.gd")
		if Release.on():
			store_name = "The App Store"
		if A != null:
			apple = A.new()
			if apple.start(self, kit):
				on = true
				store_name = "The App Store"
			else:
				apple = null


## Whether a class is for sale and not yet bought (so locked on the cards). In the shops' version locked too where no store answers: BUY then says so.
func locked(cls: String) -> bool:
	return (on or Release.on()) and not ALL_HEROES_OPEN and heroes_for_sale().has(cls) and not owned.has(cls)


func price(cls: String) -> String:
	return str(prices.get(cls, PASS_PRICE if cls == PASS else PRICE))


## Buy a class: Google Play's purchase sheet comes up; the cards hear `bought` (or `changed`, if it was let go) when it is done.
func buy(cls: String) -> void:
	if not (locked(cls) or (cls == PASS and pass_for_sale())) or busy != "":
		return
	busy = cls
	why = ""
	said = ""
	changed.emit()
	if apple != null:
		if not apple.buy(cls):
			let_go(_unreached())
		return
	if fake:
		await get_tree().create_timer(0.4, true, false, true).timeout
		_grant(cls)
		return
	if play == null or not play.buy(cls):
		let_go(_unreached())


func _unreached() -> String:
	return "The game cannot reach %s right now. Try again in a minute." % store_name.replace("The App", "the App")


## Whether RESTORE is offered (the iPhone: Apple asks for it).
func can_restore() -> bool:
	return on and apple != null


## RESTORE: the App Store asked again what this Apple Account owns (its sign-in may come up); the cards hear `bought` for each hero
## that comes back, and `changed`.
func restore() -> void:
	if not can_restore() or restoring or busy != "":
		return
	restoring = true
	why = ""
	said = ""
	changed.emit()
	if not apple.restore():
		_restored(false, [])


## (from the App Store: RESTORE done; `back`, the heroes that came back)
func _restored(ok: bool, back: Array) -> void:
	restoring = false
	if not ok:
		why = "The game cannot reach %s right now, so no purchase was restored. Try again in a minute." % store_name.replace("The App", "the App")
	elif back.is_empty():
		said = "Your purchases are restored. The store had no further purchase to bring back."
	else:
		said = "Restored: %s." % ", ".join(back.map(func(c): return "the no-ads pass" if c == PASS else "the " + c.capitalize()))
	changed.emit()


## (from the store: a purchase let go, or one that failed, and why, if it is to be said)
func let_go(why_ := "") -> void:
	busy = ""
	why = why_
	changed.emit()


## (from the store: a purchase begun and not paid yet, cash at a shop or a parent's yes; the hero is the player's once the store has the payment)
func not_paid_yet(cls: String) -> void:
	let_go("" if cls == PASS or not Release.on() else "%s is waiting for the payment. The %s unlocks once the payment is through." % [store_name, hero_name(cls)])


static func hero_name(cls: String) -> String:
	return str(preload("res://scripts/words.gd").data()["classes"].get(cls, {}).get("name", cls.capitalize()))


## (the game looked at again: what was paid for meanwhile, outside the game, is asked of the store)
func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_RESUMED and Release.on() and play != null and busy == "":
		play.look_again()


## (from Google Play: a class is the player's)
func _grant(cls: String) -> void:
	var fresh := not owned.has(cls)
	owned[cls] = true
	if busy == cls:
		busy = ""
	_save()
	changed.emit()
	if fresh:
		bought.emit(cls)


## (from the store: a purchase refunded or taken back by the store, while the game runs)
func _revoke(cls: String) -> void:
	if owned.erase(cls):
		_save()
		changed.emit()


## (from the store, as the game starts or on RESTORE: what the player owns now; a class refunded is taken back. `shine`: each class
## new to this device heard as `bought`, so UNLOCKED shines on its card. The classes new to it, returned.)
func _owned_now(classes: Array, shine := false) -> Array:
	var now := {}
	for c in classes:
		now[c] = true
	var fresh: Array = []
	for c in now:
		if not owned.has(c):
			fresh.append(c)
	if now != owned:
		owned = now
		_save()
		changed.emit()
	if shine:
		for c in fresh:
			bought.emit(c)
	return fresh


func _load() -> void:
	var cf := ConfigFile.new()
	if cf.load(keep) == OK:
		for c in cf.get_value("owned", "classes", []):
			owned[str(c)] = true


func _save() -> void:
	if fake:
		return
	var cf := ConfigFile.new()
	cf.set_value("owned", "classes", owned.keys())
	cf.save(keep)
