## THE TOWN'S FOUR PAINTED ANEW, AT THEIR WORK (src/art/townsfolk_anew.ts, townsfolk_anew_moves.ts; baked by tools/town_folk_bake.ts into <place>/folk.solid: one byte a
## dot, a row of colours to each; the wordsmith two rows, his ring dark and burning). town.gd hands each frame over to it while the town is town_anew.gd's (`step`).
##   Each rests at his work, and every so often goes through HIS BUSINESS once (`act`), with a rest of its own length after it, so that no two are in step.
##   SOMEBODY COMES (LOOK_AT): he breaks off (`cut<k>`: from wherever he is in it, eight pictures) and lifts his head to him, on his right, before him or on his left.
##   RIGHT UP TO HIM (town.gd TURN_TO): he turns, fifteen degrees a step, the short way round, and turns back when he has gone (TURN_BACK).
##   HE HAS BOUGHT (his gold went down in the shop, and the shop is shut again): his small answer (`thanks`).
##   THE STRANGER does nothing but breathe, and his eyes follow you.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Solid := preload("res://scripts/solid_place.gd")
const FPS := 30.0
const LOOK_AT := 3.6
const LOOK_OFF := 4.3
const SIDE := {"sw": 0, "se": 6, "ne": 12, "nw": 18}   # (steps of fifteen degrees, the way he turns to his left)
## (how long each rests between two rounds of his business, at the least and at the most, in turns of his idle)
const REST := {"armourer": [1, 3], "mystic": [2, 4], "wordsmith": [2, 4]}
const PAINT := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform int row = 0;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	COLOR = n == 0 ? vec4(0.0) : texelFetch(pal, ivec2(n, row), 0);
}
"""

var place = null       # town_anew.gd
var sfx = null
var hero = null
var loot = null
var main = null
var town = null
var _head := {}
var _who := {}
var _t := 0.0
var _gold := -1
var _owes := ""


static func made(dir: String) -> bool:
	return FileAccess.file_exists(dir + "folk.solid")


func _init(dir: String) -> void:
	var f: Array = Solid._open(dir + "folk.solid")
	_head = f[0]
	for k in _head["people"]:
		var p: Dictionary = _head["people"][k]
		var i := Image.create(256, p["pal"].size(), false, Image.FORMAT_RGBA8)
		for y in p["pal"].size():
			for x in p["pal"][y].size():
				var c: Array = p["pal"][y][x]
				i.set_pixel(x, y, Color8(int(c[0]), int(c[1]), int(c[2]), int(c[3])))
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = PAINT
		m.set_shader_parameter("pal", ImageTexture.create_from_image(i))
		_who[k] = {"sheet": ImageTexture.create_from_image(Solid._numbers(dir + "folk.solid", f[1], p["at"])), "mat": m, "frames": p["frames"], "lists": p["lists"],
			"list": "gaze2" if k == "stranger" else "idle", "f": 7.0 * k.length(), "rounds": 1, "then": [], "side": 0, "near": false, "look": -1, "told": -1, "k": 2}


## How many megabytes of picture memory the four hold.
func held() -> float:
	var b := 0.0
	for k in _who:
		b += _who[k]["sheet"].get_width() * _who[k]["sheet"].get_height()
	return b / 1048576.0


## Seconds into his business, or -1: town.gd asks it of the wordsmith, for the letters round him and the slab's flare.
func into_act(kind: String) -> float:
	var w: Dictionary = _who[kind]
	return w["f"] / FPS if w["list"] == "act" else -1.0


func begin(dt: float) -> void:
	_t += dt
	if loot != null and main != null:
		var open: bool = main._inv != null and main._inv.visible
		if open and _gold >= 0 and int(loot.gold) < _gold:
			_owes = town.station_near()
		elif not open and _owes != "":
			if _who.has(_owes):
				_who[_owes]["thank"] = true
			_owes = ""
		_gold = int(loot.gold)


## One of them, `f` (town.gd _folk): on a little further, and shown. `cold`: the wordsmith's ring is dark.
func step(f: Dictionary, dt: float, cold: bool) -> void:
	var kind: String = f["kind"]
	var w: Dictionary = _who[kind]
	var n: Sprite2D = f["node"]
	var to_him: Vector2 = hero.world - Vector2(f["x"], f["y"])
	if kind == "stranger":
		_stranger(w, to_him, dt)
	else:
		_at_work(kind, w, to_him, dt, cold)
	var list: Array = w["lists"][w["list"]]
	var fr: Array = w["frames"][int(list[clampi(int(w["f"]), 0, list.size() - 1)])]
	if n.material != w["mat"]:
		n.material = w["mat"]
		n.texture = w["sheet"]
		n.region_enabled = true
		# (a hair before what stands on the same line: the forge's coals)
		n.position.y += 0.3
	n.region_rect = Rect2(fr[0], fr[1], fr[2], fr[3])
	n.offset = Vector2(fr[4], fr[5] - 0.3)
	if kind == "wordsmith":
		w["mat"].set_shader_parameter("row", 1 if cold else 0)


func _go(w: Dictionary, list: String, at := 0.0) -> void:
	w["list"] = list
	w["f"] = at
	w["told"] = -1


func _len(w: Dictionary) -> int:
	return w["lists"][w["list"]].size()


## Where he would turn to face him, as town.gd has it for the old four: the side of the grid he stands on.
func _side(d: Vector2) -> String:
	return ("se" if d.x >= 0.0 else "nw") if absf(d.x) >= absf(d.y) else ("sw" if d.y >= 0.0 else "ne")


func _at_work(kind: String, w: Dictionary, d: Vector2, dt: float, cold: bool) -> void:
	var far := d.length()
	var near: bool = far < (LOOK_OFF if w["near"] else LOOK_AT) and hero.alive
	var close: bool = far < (town.TURN_BACK if w.get("close", false) else town.TURN_TO) and hero.alive
	w["near"] = near
	w["close"] = close
	w["f"] += dt * FPS
	var list: String = w["list"]
	var over: bool = w["f"] >= _len(w)
	# (what is heard and seen elsewhere as he does it)
	if list == "act":
		_tell(kind, w, far)
	if kind == "armourer" and place != null:
		_shadow(w)
	var want := _side(d) if close else "sw"
	# --- on his way round
	if list == "turn":
		var at: float = w["turn"]
		var goal := float(SIDE[want])
		var left := fposmod(goal - at + 12.0, 24.0) - 12.0
		var step := minf(absf(left), dt * FPS * 0.6) * signf(left)
		w["turn"] = fposmod(at + step, 24.0)
		w["f"] = float(posmod(roundi(w["turn"]), 24))
		if absf(left) < 0.51:
			w["side"] = SIDE[want]
			_go(w, "look1" if want == "sw" else want)
			w["look"] = 1
		return
	if list.begins_with("cut"):
		if over:
			_go(w, "look1")
			w["look"] = 1
		return
	if list.begins_with("thanks"):
		if over:
			_go(w, "look1" if int(w["side"]) == 0 else ["sw", "se", "ne", "nw"][int(w["side"]) / 6])
			w["look"] = 1
		return
	if list.begins_with("up"):
		# (up, or down again: then its pictures run back)
		if w.get("down", false):
			w["g"] -= dt * FPS
			w["f"] = maxf(0.0, w["g"])
			if w["g"] <= 0.0:
				w["down"] = false
				w["look"] = -1
				w["rounds"] = 1
				_go(w, "idle")
		elif over:
			_go(w, "look%d" % int(w["look"]))
		return
	# --- broken off in the middle of it
	if list == "act":
		if near or cold:
			_go(w, "cut%d" % mini(int(w["f"]) / 12, (_len(w) - 1) / 12))
		elif over:
			w["rounds"] = REST[kind][0] + int(Solid._rand(int(_t * 7.0), kind.length()) * (REST[kind][1] - REST[kind][0] + 1))
			_go(w, "idle")
		return
	if w.get("thank", false):
		w["thank"] = false
		_go(w, "thanks%d" % (int(w["side"]) / 6))
		return
	if want != ["sw", "se", "ne", "nw"][int(w["side"]) / 6]:
		w["turn"] = float(w["side"])
		_go(w, "turn", float(w["side"]))
		return
	if list == "idle":
		if near:
			w["look"] = _where(w, d)
			_go(w, "up%d" % int(w["look"]))
			w["down"] = false
			return
		if over:
			w["f"] = fmod(w["f"], float(_len(w)))
			w["rounds"] = int(w["rounds"]) - 1
			if int(w["rounds"]) <= 0 and not cold:
				_go(w, "act")
		return
	if over:
		w["f"] = fmod(w["f"], float(_len(w)))
	if list.begins_with("look"):
		var k := _where(w, d)
		if not near or k != int(w["look"]):
			# (his head goes down, or by way of it to the other side)
			w["down"] = true
			_go(w, "up%d" % int(w["look"]), 8.0)
			w["g"] = 8.0


## To which side of him he looks: 0 to his right, 1 before him, 2 to his left (he faces the lower left).
func _where(w: Dictionary, d: Vector2) -> int:
	var a := rad_to_deg(atan2(d.x, d.y)) # (0 before him, over 0 to his left)
	var was := int(w["look"])
	if was == 1 and absf(a) < 40.0:
		return 1
	return 1 if absf(a) < 26.0 else (2 if a > 0.0 else 0)


func _tell(kind: String, w: Dictionary, far: float) -> void:
	for b in _head["beats"][kind]:
		if int(w["f"]) >= int(b[0]) and int(w["told"]) < int(b[0]):
			w["told"] = int(b[0])
			var name: String = {"strike": "anvil", "swirl": "crystal", "write": "rune_write", "sink": ""}[b[1]]
			if name != "" and far < 9.0 and sfx != null:
				sfx.play(name, -6.0 - far)
			if b[1] == "strike" and place != null:
				place.spark()


## What of him is on the wall behind him, and whether the iron lies on the anvil.
func _shadow(w: Dictionary) -> void:
	var f := int(w["f"])
	var act: bool = w["list"] == "act"
	var k := 0
	if act:
		if f > 22 and f < 112:
			k = 3
		for b in [144, 173, 201]:
			if f >= b and f < b + 9:
				k = 1
			elif f >= b + 9 and f < b + 13:
				k = 2
	elif str(w["list"]).begins_with("thanks"):
		k = 1 if f > 10 and f < 32 else 0
	place.smith(k, act and f >= int(_head["carried"][0]) and f < int(_head["carried"][1]) or str(w["list"]).begins_with("cut") and f < 4 and place.iron_gone)


## THE STRANGER: his eyes, and a little his head, follow him; two fingers and a nod when he has staked and won, or lost.
func _stranger(w: Dictionary, d: Vector2, dt: float) -> void:
	w["f"] += dt * FPS
	if w["list"] == "thanks0":
		if w["f"] >= _len(w):
			_go(w, "gaze%d" % int(w["k"]))
		return
	if w.get("thank", false):
		w["thank"] = false
		_go(w, "thanks0")
		return
	if w["f"] >= _len(w):
		w["f"] = fmod(w["f"], float(_len(w)))
	# (he faces the lower right; over 0: to his left, which is up the picture)
	var a := rad_to_deg(atan2(-d.y, d.x))
	var k := clampi(roundi(a / 32.0) + 2, 0, 4) if d.length() < 11.0 else 2
	w["wait"] = w.get("wait", 0.0) - dt
	if k != int(w["k"]) and w["wait"] <= 0.0:
		# (one step at a time, unhurried)
		w["k"] = int(w["k"]) + signi(k - int(w["k"]))
		w["wait"] = 0.16
		w["list"] = "gaze%d" % int(w["k"])
