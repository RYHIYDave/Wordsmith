## THE NEW NECROMANCER WHERE SHE STANDS OUTSIDE A FIGHT (`--only=necrofilm --part=places --cls=necromancer --necronew=1 --shots=<dir>`): on the choice of heroes, small among the others and large
## when chosen; in town, standing and walking; in the bag. With each scythe she can carry (`--arms=first,field,bone,grave`; none said: the one she comes with). A picture of each, and one line for each.
extends RefCounted

const Cards := preload("res://scripts/class_cards.gd")
const Arms := preload("res://scripts/heroes/six_arms.gd")
const Six := preload("res://scripts/heroes/six.gd")
const BASE := {"field": "Field Scythe", "bone": "Bone Scythe", "grave": "Grave Scythe"}

var M
var h
var dir := ""


func _go(secs: float) -> void:
	for i in int(secs * 30.0):
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _line(ok: bool, what: String) -> void:
	print("NECRONEW %s: %s" % ["OK" if ok else "WRONG", what])


## The scythe `a` put in her hands, as a piece found is.
static func carry(m, hero, a: String) -> void:
	var it: Dictionary = (m.loot._starters["necromancer"] as Dictionary).duplicate(true)
	if BASE.has(a):
		it.merge({"base": BASE[a], "name": BASE[a], "rarity": 1, "ilvl": 9}, true)
	m.loot.gear["mainhand"] = it
	m.loot.derive()
	hero.dress(it)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	await _go(1.0)
	await _card()
	var arms: Array = Array(M._arg("arms").split(",")) if M._arg("arms") != "" else ["first"]
	M.go_to("town", "start")
	await _go(3.0)
	for a in arms:
		carry(M, h, a)
		# (nobody talks to her now)
		if M.talk != null and is_instance_valid(M.talk):
			M.talk.close()
		h.auto_dir = Vector2(0.9, 0.44)
		await _go(0.3)
		h.auto_dir = Vector2.ZERO
		await _go(0.6)
		await _snap("town_%s" % a)
		_line(h.art.place_now == "town" and h.art.lists.has("stand"), "in town with %s: over her own pictures lies %s" % [a, "nothing" if h.art.over == null else h.art.over._group_of])
		h.auto_dir = Vector2(-1.0, 0.0)
		await _go(0.5)
		await _snap("town_%s_walk" % a)
		h.auto_dir = Vector2(0.9, 0.44)
		await _go(0.5)
		h.auto_dir = Vector2.ZERO
		M._inv.toggle()
		await _go(0.8)
		await _snap("bag_%s" % a)
		_line(M._inv.visible, "the bag open, %s in it" % a)
		M._inv.toggle()
		await _go(0.4)
	print("NECRONEW DONE")


## The choice of heroes with her chosen; whether her blade is whole in both her windows.
func _card() -> void:
	Six.OPEN = true
	var layer := CanvasLayer.new()
	layer.layer = 60
	var cc = Cards.new()
	cc.main = M
	cc.sfx = M.sfx
	cc.saves = {}
	cc.one_life = true
	cc.no_mode = true
	layer.add_child(cc)
	M.add_child(layer)
	await _go(0.5)
	cc.chosen = "necromancer"
	await _go(1.0)
	await _snap("card")
	var Ly: Dictionary = cc._layers["necromancer"]
	var f: Dictionary = cc._fig["necromancer"]["shown"]
	var p: Dictionary = f["part"]
	# (her picture's box may stand a little out of the window, clear: her dots may not)
	var tight := _dots(f["tex"])
	for q in [["small", Ly], ["large", cc._nu.big]]:
		var root: Node2D = q[1]["root"]
		var clip: Control = q[1]["clip"]
		var at := Rect2(root.position + (tight.position - Vector2(p["ax"], p["ay"]) * 2.0) * root.scale * 2.0, tight.size * root.scale * 2.0)
		_line(Rect2(Vector2.ZERO, clip.size).encloses(at), "on her card, %s: she lies at %s of %s, %.2f to a dot" % [q[0], at, clip.size, root.scale.x * 2.0])
	layer.queue_free()
	await M.get_tree().process_frame


## Where in a picture its dots are.
func _dots(t: AtlasTexture) -> Rect2:
	var img: Image = preload("res://scripts/ink.gd").image(t)
	return Rect2(img.get_used_rect())
