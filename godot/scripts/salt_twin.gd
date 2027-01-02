## THE HERO'S REFLECTION WITH A WILL OF ITS OWN (boss_cines/saltworm.gd; salt.gd): the hero's own pictures, whichever hero, turned over under the
## water, with a scarf of its own that hangs from them as his does, and his own cyan light. It stands, walks and runs where the scene has it;
## at the end of the fight it climbs up out of the deep to its hero's feet again.
extends Node2D

const InkArt := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Tails := preload("res://scripts/tails.gd")
const Glow := preload("res://scripts/figure_glow.gd")

var hero
var at := Vector2.ZERO
## (which way it goes or looks, on the floor; how fast its legs go, pictures a second: 0, it stands)
var way := Vector2(1, 0)
var pace := 0.0
## (how far under the surface, picture pixels; how clear)
var deep := 0.0
var clear := 1.0
var _t := 0.0
var _tails: Tails
var _f := {}
var _flip := false
var _light: Node2D
var _body: Node2D
var _salt = null


func begin(h) -> void:
	hero = h
	at = h.world
	way = h.face
	_tails = Tails.new(h.tails.defs)
	_light = Node2D.new()
	_light.material = Glow.added()
	_light.show_behind_parent = true
	_light.draw.connect(func(): _light.draw_texture_rect(Glow.tex(), Rect2(-120, -60, 240, 120), false, Color(0.16, 0.86, 0.94, 0.34 * clear)))
	add_child(_light)
	_body = Node2D.new()
	_body.draw.connect(_draw_body)
	add_child(_body)


func step(dt: float) -> void:
	_t += dt
	var art: BakedHero = hero.art
	var side: int = BakedHero.SIDES.find(hero.FACING[posmod(roundi(rad_to_deg(atan2(way.y, way.x)) / 45.0), 8)])
	_flip = false
	if art.sides() == 2:
		side = 1 if way.x + way.y < -0.2 else 0
		_flip = way.x - way.y < 0.0
	var list := BakedHero.WALK if pace > 0.0 else BakedHero.IDLE
	var n := art.count(side, list)
	if n == 0:
		return
	_f = art.frame(side, list, int(_t * (pace if pace > 0.0 else hero.idle_fps())) % n)
	var p: Dictionary = _f["part"]
	var ax := float(p["ax"])
	var roots: Array = p.get("tails", [])
	if _flip:
		var w := float(p["w"])
		roots = roots.map(func(r): var q: Dictionary = r.duplicate(); q["x"] = w - float(r["x"]); return q)
		ax = w - ax
	var s := Iso.to_screen(at.x, at.y)
	var to := -1.0 if BakedHero.SIDES[side] in ["frontL", "sideL", "backL"] or _flip else 1.0
	_tails.step(dt, roots, ax, float(p["ay"]), to, s.x / 2.0, s.y / 2.0)
	_tails.refresh()
	position = (s + Vector2(0, deep)).round()
	_light.queue_redraw()
	if _body.material == null and material != null and hero.monsters != null:
		_salt = hero.monsters.main.salt
		_body.material = _salt._made((material as ShaderMaterial).shader.code)
	InkArt.dress(_body, _f["tex"])
	_body.queue_redraw()
	queue_redraw()


## (turned over: his feet on the water's under side)
func _draw() -> void:
	if _f.is_empty() or clear <= 0.01:
		return
	# (red: how broken the water has it, none: salt.gd MIRROR)
	var c := Color(0, 1, 1, clear)
	var over := Transform2D(Vector2(1, 0), Vector2(0, -1), Vector2.ZERO)
	draw_set_transform_matrix(over)
	_tails.draw_on(self, 0.0, 0.0, false, 2.0, c)
	draw_set_transform_matrix(over)
	_tails.draw_on(self, 0.0, 0.0, true, 2.0, c)


## (his body by a node of its own: his sheets are numbers, read through their list of colours: ink.gd)
func _draw_body() -> void:
	if _f.is_empty() or clear <= 0.01:
		return
	var k: float = _f["scale"]
	_body.draw_set_transform_matrix(Transform2D(Vector2(1, 0), Vector2(0, -1), Vector2.ZERO) * Transform2D(Vector2(-k if _flip else k, 0), Vector2(0, k), Vector2.ZERO))
	_body.draw_texture(_f["tex"], _f["offset"], Color(0, 1, 1, clear))


func _exit_tree() -> void:
	if _salt != null and is_instance_valid(_salt) and _body != null:
		_salt._mats.erase(_body.material)
