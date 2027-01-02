## THE HEROES FIRST, WHERE A HERO IS SHOWN AND NOT PLAYED (first.gd `on`): on his card, on the start screen, which is his card too, and in the bag. The same pictures he fights in
## (first.gd File), asked for by the old numbers (baked_hero.gd): 0 he stands, 2 he runs, 115 he makes ready. What he holds is the weapon he has: a unique one is laid over him, `over` in what
## frame() gives, drawn at the same place by whoever draws him.
##   Any hero with a file of his own has this; HOW says what is his own: which side he is seen from and which of his lists is his making ready.
##   class_cards.gd and inventory.gd ask `card` and `doll`; null: as it was.
extends RefCounted

const First := preload("res://scripts/first/first.gd")
const Skins := preload("res://scripts/skins.gd")
const Ink := preload("res://scripts/ink.gd")
## {hero: [the side on his card, the side in the bag (baked_hero.gd SIDES), the list he makes ready in, how large on the card and in the bag (1: a dot of his as a dot of the others')]}. A hero
## who is not here is shown as he was, till his own helper has looked at him there.
## With these in his hands he stands in the bag and on his card as he does in town: the Rainwalker's cloud hangs before his eyes as he stands ready, and in town it is over his shoulder.
const AT_EASE := ["ranger-rainwalker"]
const HOW := {"ranger": [0, 0, "rally", 0.75, 0.8]}

var file
var over = null
var side := 0
var large := 1.0
var ready := "stand"
## (how he stands there)
var stands := "stand"
## (what a picture of the old kind is asked for besides)
var tail_looks := {}
## (how many pictures the card thinks his making ready has)
var _ready_n := 0


static func _of(cls: String, item, arms := ""):
	if not First.on(cls) or not HOW.has(cls):
		return null
	var f = First._file(cls + ("-" + arms if arms != "" else ""))
	if f == null:
		return null
	var it = new()
	it.file = f
	var s: Dictionary = Skins.worn(cls, item, arms)
	if not s.is_empty():
		it.over = First._file(str(s["group"]).replace("-", "_"))
		if str(s["group"]) in AT_EASE:
			it.stands = "town_stand"
	it.ready = str(HOW[cls][2])
	return it


## His figure on his card: the hero in play, else the one saved, with the weapon he has. `ready_n`: how many pictures his making ready has there.
static func card(cls: String, main, ready_n: int):
	if not First.on(cls) or not HOW.has(cls):
		return null
	var item = null
	if main != null and main.get("hero") != null and str(main.hero.cls) == cls:
		item = main.loot.gear.get("mainhand")
	else:
		var run = preload("res://scripts/save.gd").others.get(cls)
		if run is Dictionary and run.get("gear") is Dictionary:
			item = run["gear"].get("mainhand")
	var it = _of(cls, item)
	if it != null:
		it.side = int(HOW[cls][0])
		it.large = float(HOW[cls][3]) * (0.9 if it.stands != "stand" else 1.0)
		it._ready_n = ready_n
	return it


## His figure in the bag.
static func doll(hero):
	if not First.on(hero.cls) or hero.first == null and First.of(hero) == null:
		return null
	var it = _of(str(hero.cls), hero.main.loot.gear.get("mainhand") if hero.get("main") != null and hero.main != null else null, str(hero.arms()))
	if it == null:
		return null
	if str(hero.skin) != "":
		it.over = First._file(str(hero.skin).replace("-", "_"))
		if str(hero.skin) in AT_EASE:
			it.stands = "town_stand"
	it.side = int(HOW[hero.cls][1])
	it.large = float(HOW[hero.cls][4]) * (0.9 if it.stands != "stand" else 1.0)
	return it


func sides() -> int:
	return 8


func _list(list: int) -> String:
	var w: String = {0: stands, 2: "run", 115: ready}.get(list, "")
	return w if file.lists.has(w) else ""


func count(_side: int, list: int) -> int:
	var w := _list(list)
	return int(file.lists[w]["n"]) if w != "" else 0


## (he stands and runs by the clock, at his own pace; he makes ready over as many pictures as the card has for it)
func frame(_side: int, list: int, i: int) -> Dictionary:
	var w := _list(list)
	if w == "":
		w = "stand"
	var L: Dictionary = file.lists[w]
	var n: int = L["n"]
	var j := int(First.clock() * float(L["fps"])) % n if list != 115 else clampi(roundi(float(i) / maxf(1.0, _ready_n - 1.0) * (n - 1)), 0, n - 1)
	var f := _sized(file.frame(int(L["at"][side][j])))
	if over != null and over.lists.has(w):
		f["over"] = _sized(over.frame(int(over.lists[w]["at"][side][j])))
	return f


func _sized(of_: Dictionary) -> Dictionary:
	var f := of_.duplicate()
	var p: Dictionary = (f["part"] as Dictionary).duplicate()
	for k in ["w", "h", "ax", "ay"]:
		p[k] = float(p[k]) * large
	p["density"] = float(p["density"]) / large
	if p.get("aura") is Dictionary:
		p["aura"] = (p["aura"] as Dictionary).duplicate()
		for k in ["x", "y", "r"]:
			p["aura"][k] = float(p["aura"][k]) * large
	f["part"] = p
	return f


## What lies over him drawn by hand as he was: `u` the size of one of a part's pixels, `at` his floor point.
static func draw_over(c: CanvasItem, f: Dictionary, at: Vector2, u: float, kind: StringName, mod := Color.WHITE) -> void:
	if not f.has("over"):
		return
	var o: Dictionary = f["over"]
	var p: Dictionary = o["part"]
	var tex: AtlasTexture = o["tex"]
	if tex.region.size.x <= 1.0:
		return
	Ink.among(c, tex, kind)
	c.draw_texture_rect_region(tex.atlas, Rect2(at - Vector2(float(p["ax"]), float(p["ay"])) * u, Vector2(float(p["w"]), float(p["h"])) * u), tex.region, mod)
