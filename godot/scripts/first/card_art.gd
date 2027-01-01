## A HERO DRAWN NEW ON HIS CARD, IN THE BAG AND ON THE START SCREEN (class_cards.gd, inventory.gd, title_alive.gd), while the heroes first are on (first.gd `on`): his own file asked as they ask the old ones (baked_hero.gd): which of its lists
## stand for which number, and each picture with its place. His loose cloth is painted with him there: the lists `card_stand`, `card_run`, `doll`, `title` and `title_up` (tools/first/bake.ts).
extends RefCounted

const First := preload("res://scripts/first/first.gd")
var file
var tail_looks := {}
var _of := {}


## For hero `cls` with what he holds (`skin`: skins.gd `group`; `arms`), or null where he has no new pictures of that kind.
static func of(cls: String, arms := "", skin := "", what := "card"):
	if not First.on(cls):
		return null
	var f = First._file(skin) if skin != "" else null
	if f == null:
		f = First._file(cls + ("-" + arms if arms != "" else ""))
	var its: Dictionary = {"card": {0: "card_stand", 2: "card_run"}, "doll": {0: "doll"}, "title": {0: "title", 1: "title_up"}}[what]
	if f == null or not f.lists.has(its[0]):
		return null
	var it = load("res://scripts/first/card_art.gd").new()
	it.file = f
	it._of = its
	return it


## The Warrior as the player has him, in a run of his or in the save (as class_cards.gd _with_his_weapon has it); his plain great sword where there is neither.
static func warrior(main, what: String):
	if not First.on("warrior"):
		return null
	var item = null
	var arm := ""
	if main != null and main.get("hero") != null and main.hero.cls == "warrior" and main.get("loot") != null:
		arm = main.hero.arms()
		item = main.loot.gear.get("mainhand")
	else:
		var run = preload("res://scripts/save.gd").others.get("warrior")
		if run is Dictionary:
			arm = {"battleaxe": "axe", "warhammer": "hammer"}.get(preload("res://scripts/talents.gd").warrior_weapon(run.get("talents", [])), "")
			item = run["gear"].get("mainhand") if run.get("gear") is Dictionary else null
	return of("warrior", arm, preload("res://scripts/skins.gd").worn("warrior", item, arm).get("group", ""), what)


func sides() -> int:
	return 8


func count(_side: int, list: int) -> int:
	return int(file.lists[_of[list]]["n"]) if _of.has(list) else 0


func frame(side: int, list: int, i: int) -> Dictionary:
	First.tidy()
	# (what only the menus show lies on a shelf of its own, his light in its colours: first.gd File `menu`)
	return file.frame(int(file.lists[_of.get(list, _of[0])]["at"][side][i]))


## All his colours, his light's among them.
func all_inks() -> Texture2D:
	return file.all


## Which picture of his own he is in when the card's old ones are at `list`: he runs, or he stands.
func at(list: int, t: float) -> Array:
	var l := 2 if list == 2 and _of.has(2) else 0
	return [l, posmod(floori(t * fps(l)), count(0, l))]


func fps(list: int) -> float:
	return float(file.lists[_of[list]].get("fps", 30.0))


func named(_what: String) -> int:
	return -1


func trim() -> void:
	pass
