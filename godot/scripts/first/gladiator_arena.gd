## WHAT THE CROWD GIVES THE GLADIATOR, AS IT IS PAINTED (first/gladiator_kit.gd says when): assets/first/gladiator/gladiator_arena_anew.json over him with sword and shield, gladiator_two_arena_anew.json with two
## swords (tools/first/gladiator_lay.py lay_arena). `<net|trident|chain>_<list>` lies over his own picture of that list, dot on dot; what flies and lies stands in the first of the two: `toss_<what>` tumbling in,
## `flying` (so many ways) and `stuck` the trident, `falls` the net on its way and down, `over` the net on somebody, `wake` the stroke behind what flies.
## Each list has a sheet of its own, taken in when it is first shown and let go KEEP seconds after it was last.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const DIR := "res://assets/first/gladiator"
const KEEP := 6.0

var d := {}
var lists := {}
var _inks: Texture2D = null
var _held := {}
var _used := {}
var _cut := {}
var _looked := 0.0


static func of(arms: String):
	return new("gladiator_two_arena_anew" if arms == "two" else "gladiator_arena_anew")


func _init(name_: String) -> void:
	d = JSON.parse_string(Ink.words("%s/%s.json" % [DIR, name_]))
	lists = d["lists"]
	var cols := PackedByteArray()
	for c in d["inks"]:
		var k := Color.html(str(c))
		cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
	_inks = Ink.Loader.list_of(name_ + str(hash(d["inks"])), cols)


func count(n: String) -> int:
	return int(lists[n]["n"]) if lists.has(n) else 0


## Picture `i` of list `n` from `side`, as baked_hero.gd frame gives one; {} nothing of it is seen there.
func frame(n: String, side: int, i: int) -> Dictionary:
	if not lists.has(n):
		return {}
	var s: Array = lists[n]["sides"][side]
	if i < 0 or i >= (s[1] as Array).size():
		return {}
	var p := int(s[1][i])
	if p < 0:
		return {}
	var k := int(s[0])
	var now := Time.get_ticks_msec() / 1000.0
	_used[k] = now
	_let_go(now)
	var key := k * 100000 + p
	if _cut.has(key):
		return _cut[key]
	if not _held.has(k):
		_held[k] = Ink.told(load(Ink.path("%s/%s" % [DIR, d["packs"][k]["sheet"]])), _inks)
	var f: Array = d["packs"][k]["frames"][p]
	var tex := AtlasTexture.new()
	tex.atlas = _held[k]
	tex.region = Rect2(f[0], f[1], f[2], f[3])
	var out := {"tex": tex, "offset": -Vector2(f[4], f[5]), "scale": 1.0}
	_cut[key] = out
	return out


## (asked with each picture, and once in a while by who shows him, or the last of them would stay)
func _let_go(now: float) -> void:
	if now - _looked < 1.0:
		return
	_looked = now
	for k in _held.keys():
		if now - float(_used.get(k, 0.0)) > KEEP:
			_held.erase(k)
			for key in _cut.keys():
				if int(key) / 100000 == int(k):
					_cut.erase(key)


func rest() -> void:
	_let_go(Time.get_ticks_msec() / 1000.0)
