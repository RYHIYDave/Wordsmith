## THE PAINTED MOVES (24 Dec 2026; docs/audit/2026-12-24/heroes6/<hero>/BAKED.md): each hero's three taps in turn, his hold, his roll, how he is struck, how he falls and his big
## move, painted anew, in files of their own beside his others. `--paintedmoves=1`, off; on with the heroes' row of the test page. PICTURES ONLY: what a move does, when
## and how far, stays the rules' own; the pictures follow (kit.gd attack_frame).
##   hero.gd asks `picture` for whoever stands, strikes or falls, aimed_move.gd and roll.gd ask `with` for a list by its name.
## TWO PICTURES, ONE OVER THE OTHER: what he holds may be a file of its own (`over`): the same side, list and picture at the same anchor. hero.gd lays it on (`layer`), and
## Layer.on gives every tint, light and edge laid over his picture the same second one: whoever lays a copy of his picture somewhere calls it.
extends RefCounted

const Baked := preload("res://scripts/baked_hero.gd")
const Ink := preload("res://scripts/ink.gd")
const Kit := preload("res://scripts/heroes/kit.gd")
const DIR := "res://assets/heroes"

static var ON := false

## The hold each hero's list `hold` was painted for: any other move learnt in its place keeps its own pictures.
const HOLDS := ["volley", "orb", "golem", "dmdamning", "axethrow", "quake"]
## (Scattershot, the Ranger's talent in Volley's place: straight ahead and not at the sky: his full draw, the third arrow's pictures)
const FAN := "scattershot"
## After so long without a tap the first of the three comes again (seconds).
const PAUSE := 0.4
## His fall is over before the card comes (main.gd FALL_SEEN).
const FALL_IN := 1.9
const FADE := [2.15, 2.5]


## One file of them: any hero's as baked_hero.gd reads it; the Warrior's sixteen, whose sheets are places in a list of the file's own (`inks`), told of it.
class Art extends "res://assets/heroes/warrior_moves_look.gd":
	var fps := {}
	var hit := {}
	var next := {}
	var tip := {}
	var _list: Texture2D = null

	func _init(dir: String, of: String, at_place := "dungeon", cls := "") -> void:
		var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [dir, of]))
		var plain: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [dir, d["of"]])) if d.has("of") else d
		if plain.get("inks") is Array:
			var cols := PackedByteArray()
			for c in plain["inks"]:
				var q := Color.html(c)
				cols.append_array([q.r8, q.g8, q.b8, q.a8])
			_list = Ink.Loader.list_of(cols.hex_encode().md5_text(), cols)
		super(dir, of, at_place, cls)
		if _list != null:
			for s in sheets:
				Ink.told(s, _list)
		for from in [plain, d]:
			for k in from.get("fps", {}):
				fps[k] = float(from["fps"][k])
			for k in from.get("hit", {}):
				hit[k] = float(from["hit"][k])
			for k in from.get("next", {}):
				next[k] = float(from["next"][k])
			for k in from.get("lists", {}):
				var l: Dictionary = from["lists"][k]
				fps[k] = float(l.get("fps", 30.0))
				if l.has("hit"):
					hit[k] = float(l["hit"])
				if l.has("next"):
					next[k] = float(l["next"]) / 30.0
				if l.has("tip"):
					tip[k] = l["tip"]

	func _pack_frame(at: Vector2i) -> Dictionary:
		var f := super(at)
		if _list != null:
			Ink.told(_ptex[at.x], _list)
		return f


## THE SECOND PICTURE laid over `sp`, a picture of hero `h` or a copy of one: made once, a child of it (so it goes, turns, fades and is hidden with it), its material the same.
class Layer extends RefCounted:
	static func on(sp: Sprite2D, h) -> void:
		var l: Dictionary = h.layer
		var o = sp.get_meta(&"layer") if sp.has_meta(&"layer") else null
		if l.is_empty():
			if o != null and is_instance_valid(o):
				o.visible = false
			return
		if o == null or not is_instance_valid(o):
			o = Sprite2D.new()
			o.name = "Layer"
			o.texture_filter = sp.texture_filter
			sp.add_child(o)
			sp.move_child(o, 0)
			sp.set_meta(&"layer", o)
		o.visible = true
		o.centered = sp.centered
		var m: Material = Ink.base(sp.material)
		var id := m.get_instance_id() if m != null else 0
		if int(o.get_meta(&"of", -1)) != id:
			o.set_meta(&"of", id)
			o.material = null if m == null else (m if m.has_meta(&"ink_shared") else m.duplicate())
			if o.material != null and o.material != m:
				# (a copy of one that already reads his list: it is told its own afresh)
				o.material.remove_meta(&"ink_of")
		elif m is ShaderMaterial and not m.has_meta(&"ink_shared") and o.material is ShaderMaterial:
			for u in m.shader.get_shader_uniform_list():
				if not str(u["name"]).begins_with("ink_"):
					o.material.set_shader_parameter(u["name"], m.get_shader_parameter(u["name"]))
		o.use_parent_material = false
		Ink.wear(o, l["tex"])
		o.offset = l["offset"]
		o.self_modulate = sp.self_modulate


var h
var _files := {}
var _key := ""
var _arts: Array = []
## {art: the file laid over it}
var _over := {}
var _tap := -1
var _seen = null
var _idle := 9.0
var _tail := []
var _tail_t := 0.0
var _struck := ""
var _struck_t := 0.0
var _hat := -1.0
var _at := 0.0


func _init(hero) -> void:
	h = hero


## The names of his files as he is dressed now: [[the figure, what lies over it or ""], ...], the first that has a list is asked.
func names() -> Array:
	var g: String = h.skin
	match str(h.cls):
		"warrior":
			return [[(g if g != "" else ("warrior-" + h.arms() if h.arms() != "" else "warrior")) + "_moves", ""]]
		"ranger":
			return [["ranger_moves", "ranger_moves-" + (g.get_slice("-", 1) if g != "" else "plain")]]
		"tinkerer":
			var wrench: String = g.get_slice("-", 1) if g != "" else "plain"
			var hers := [["tinkerer_moves", "tinkerer_moves-" + wrench]]
			# (her salvo made anew: aimed.gd TINK_DRAGONS)
			return hers + [["tinkerer_salvo", "tinkerer_salvo-" + wrench]] if preload("res://scripts/aimed.gd").TINK_DRAGONS else hers
		"mage":
			return [["mage_moves", ""]] if g == "" else [["mage-bare_moves", g + "_moves"]]
		"demon":
			return [["demon_moves", ""], ["demon_moves_big", ""], ["demon_moves_walk", ""]]
		"warlock":
			return [["demon_moves_warlock" + ("-" + g.get_slice("-", 1) if g != "" else ""), ""]]
		"brawler":
			return [["brawler_moves", ("brawler_moves-" + g.get_slice("-", 1)) if g != "" else ""]]
	return []


func _file(n: String):
	var place := "town" if h.in_town else "dungeon"
	var k := n + ":" + place
	if not _files.has(k):
		var there := preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, n])
		var has := false
		if there:
			# (a unique weapon's file says only whose moves it wears, `of`: that file has the places)
			var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, n]))
			for q in (JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, d["of"]])) if d.has("of") else d)["keys"]:
				has = has or q["place"] == place
		_files[k] = Art.new(DIR, n, place, str(h.cls)) if has else null
	return _files[k]


## His files now; made when they are first wanted, let go of when he is dressed otherwise.
func arts() -> Array:
	var key := "%s|%s|%s|%s" % [h.cls, h.skin, h.arms(), h.in_town]
	if key == _key:
		return _arts
	# (from his town into a level and back he wears the same: both lists are kept)
	if key.get_slice("|", 0) != _key.get_slice("|", 0) or key.get_slice("|", 1) != _key.get_slice("|", 1) or key.get_slice("|", 2) != _key.get_slice("|", 2):
		_files = {}
	_key = key
	_arts = []
	_over = {}
	_tail = []
	_struck = ""
	if not ON:
		return _arts
	for q in names():
		var a = _file(q[0])
		if a == null:
			continue
		_arts.append(a)
		if q[1] != "":
			_over[a] = _file(q[1])
	return _arts


## The file of his that has the list `what`, seen from his side now; null none.
func with(what: String):
	for a in arts():
		var l: int = a.named(what)
		if l >= 0 and a.count(h._side, l) > 0:
			return a
	return null


func fps(a, what: String) -> float:
	return float(a.fps.get(what, 30.0))


## The second picture that belongs to a picture of `a`; {} none.
func layer(a, side: int, list: int, i: int) -> Dictionary:
	var o = _over.get(a)
	if o == null or side >= o.sides() or i >= o.count(side, list):
		return {}
	return o.frame(side, list, i)


## A blow that hurts him: `way` the way it goes, on the floor (as warrior_moves.gd struck).
func struck(way: Vector2) -> void:
	if _struck != "" and _struck_t < 0.2:
		return
	_struck = "struck_b" if way != Vector2.ZERO and way.dot(h.face) > 0.0 else "struck_f"
	_struck_t = 0.0


static func fall_alpha(t: float, stays: bool) -> float:
	return 1.0 if stays else clampf((FADE[1] - t) / (FADE[1] - FADE[0]), 0.0, 1.0)


func falls() -> bool:
	return with("fall") != null


func _pic(a, what: String, i: int) -> Array:
	var l: int = a.named(what)
	return [a, l, clampi(i, 0, a.count(h._side, l) - 1), what]


## [file, list, picture, its name] of whatever he does now; [] his own pictures say it (hero.gd _show; not asked in his big move or his roll).
func picture() -> Array:
	var dt := clampf(h._clock - _at, 0.0, 0.1)
	_at = h._clock
	if arts().is_empty():
		return []
	if not h.alive:
		_tail = []
		var f = with("fall")
		if f == null:
			return []
		var n: int = f.count(h._side, f.named("fall"))
		return _pic(f, "fall", int(h._down_for * maxf(fps(f, "fall"), n / FALL_IN)))
	if str(h.cls) == "brawler":
		return _brawler(dt)
	if h.in_town or h.kit == null:
		return []
	var K = h.kit
	_idle += dt
	if not K.attack.is_empty() and K.channel.is_empty() and K.move.is_empty():
		_struck = ""
		_hat = -1.0
		var s: int = K.attack["skill"]
		if s == 0:
			if not is_same(_seen, K.attack):
				_seen = K.attack
				_tap = (_tap + 1) % 3 if _idle < PAUSE else 0
			_idle = 0.0
		elif s != 1 or not (h.loadout.id(1) in HOLDS or h.loadout.id(1) == FAN) or h.has("twinaxes"):
			_tail = []
			return []
		var what: String = "tap%d" % (_tap + 1) if s == 0 else ("tap3" if h.loadout.id(1) == FAN else "hold")
		var way: int = K._way_of()
		if way >= 0:
			what += "_walk%d" % way
		var a = with(what)
		if a == null:
			_tail = []
			return []
		var c := {"hit": a.hit.get(what, a.hit.get(what.get_slice("_", 0), 0.0)), "fps": fps(a, what)}
		var i: int = Kit.attack_frame(c, float(K.attack["age"]), float(K.attack["wind"]), float(K.attack.get("pace", 1.0)))
		# (the next begins where this one stands at its `next`: it is not gone past while he is still at it)
		if a.next.has(what):
			i = mini(i, int(float(a.next[what]) * fps(a, what)))
		_tail = [a, what, i] if way < 0 else []
		_tail_t = 0.0
		return _pic(a, what, i)
	if K._way_of() >= 0 or not K.channel.is_empty() or not K.move.is_empty() or h._act != "":
		_tail = []
		_struck = ""
		_hat = -1.0
		return []
	# (THE THROWN AXE: his hands empty while it flies, and its catch)
	if h.arms() == "axe" and not h.has("twinaxes") and (K.hands_empty or K.caught_t >= 0.0):
		var a = with("hold_end" if K.caught_t >= 0.0 else "hold_on")
		_tail = []
		if a == null:
			return []
		if K.caught_t >= 0.0:
			return _pic(a, "hold_end", int(K.caught_t * 30.0)) if int(K.caught_t * 30.0) < a.count(h._side, a.named("hold_end")) else []
		return _pic(a, "hold_on", int(K._anim_t * 30.0) % a.count(h._side, a.named("hold_on")))
	# (he stands: his way home from the last blow; a blow that rocks him; her hat set straight)
	if not _tail.is_empty():
		_tail_t += dt
		var i: int = int(_tail[2]) + int(_tail_t * fps(_tail[0], _tail[1]))
		if i < _tail[0].count(h._side, _tail[0].named(_tail[1])):
			return _pic(_tail[0], _tail[1], i)
		_tail = []
	if _struck != "":
		var a = with(_struck)
		_struck_t += dt
		if a != null and int(_struck_t * fps(a, _struck)) < a.count(h._side, a.named(_struck)):
			return _pic(a, _struck, int(_struck_t * fps(a, _struck)))
		_struck = ""
	if _hat >= 0.0:
		var a = with("hat")
		_hat += dt
		if a != null and int(_hat * 30.0) < a.count(h._side, a.named("hat")):
			return _pic(a, "hat", int(_hat * 30.0))
		_hat = -1.0
	return []


## THE BRAWLER: his file has today's lists at today's numbers (BAKED.md), so whatever picture the rules name is the same picture of his new body; what his file
## has not (his thrown pieces, a move learnt from another) stays his own pictures.
func _brawler(dt: float) -> Array:
	var a = arts()[0]
	var K = h.kit
	var own: Array = K.picture(h._side) if K != null and not h.in_town else []
	# (THE HEROES FIRST: his guard is a picture of his kit's own too: a blow rocks him out of it, which it never did)
	if own.is_empty() or (_struck != "" and h.first != null and int(own[0]) == 0):
		if _struck != "":
			_struck_t += dt
			var l: int = a.named(_struck)
			var i := int(_struck_t * fps(a, _struck))
			if l >= 0 and i < a.count(h._side, l):
				return [a, l, i, _struck]
			_struck = ""
			if not own.is_empty():
				return [a, int(own[0]), clampi(int(own[1]), 0, a.count(h._side, int(own[0])) - 1), ""]
		var n: int = a.count(h._side, h._list)
		if n == 0:
			return []
		return [a, h._list, int(h._t * (h.idle_fps() if h._list == Baked.IDLE else h.RUN_FPS)) % n, ""]
	_struck = ""
	var n: int = a.count(h._side, int(own[0]))
	return [a, int(own[0]), clampi(int(own[1]), 0, n - 1), ""] if n > 0 else []


## (roll.gd) Come up out of a roll.
func rolled() -> void:
	_hat = 0.0
	_tail = []
	_struck = ""
