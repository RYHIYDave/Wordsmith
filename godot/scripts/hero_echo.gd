## THE HERO'S OWN ECHO (the Cantor's entrance: boss_cines/cantor.gd; "Your echo is mine now."): whoever is playing, as they look now, their own
## pictures and their own scarf or feather drawn once more, through one small shader: their light and dark turned to the pink the Cantor's
## echoes are painted in (src/art/cantor.ts ghostInto), the same checker of holes in whole game pixels, thicker at the head and thinner at the
## feet; the canyon's stone still on it as it comes, running off it from the head down; and to dust at the last. Nothing is painted for it and
## nothing kept: the pictures are the hero's. It never strikes.
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Tails := preload("res://scripts/tails.gd")
const Ink := preload("res://scripts/ink.gd")

const CODE := """
shader_type canvas_item;
// (local dots to a game pixel; how tall the hero is in them; where the feet are)
uniform float cell = 2.0;
uniform float tall = 100.0;
uniform float feet = 0.0;
// (how high the stone still clings, 0 to 1 of the height; how far gone to dust, 0 to 1)
uniform float stone = 0.0;
uniform float gone = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 g = floor(at / cell);
	float high = clamp((feet - at.y) / tall, 0.0, 1.2);
	if (c.a < 0.5) discard;
	float l = dot(c.rgb, vec3(0.3, 0.59, 0.11));
	float tongue = 0.12 * h2(vec2(floor(g.x / 2.0), 3.0)) - (h2(vec2(floor(g.x / 2.0), 5.0)) < 0.2 ? 0.2 : 0.0);
	if (high < stone + tongue && stone > 0.0) {
		vec3 s = l < 0.12 ? vec3(0.298, 0.220, 0.196) : l < 0.3 ? vec3(0.510, 0.314, 0.290) : l < 0.55 ? vec3(0.643, 0.424, 0.329) : vec3(0.769, 0.541, 0.400);
		if (high > stone + tongue - 0.03) s = vec3(1.0, 0.690, 0.439);
		COLOR = vec4(s, 1.0) * vec4(1.0, 1.0, 1.0, COLOR.a);
	} else {
		// (the line round each part whole; the rest a checker, its other half filled in more and more toward the head, opened more toward the feet)
		bool other = mod(g.x + g.y, 2.0) > 0.5;
		if (l > 0.1) {
			if (other && h2(g) > (high - 0.62) * 1.6) discard;
			if (!other && h2(g + 9.0) < (0.3 - high) * 1.5) discard;
		}
		vec3 p = l < 0.1 ? vec3(0.478, 0.063, 0.345) : l < 0.25 ? vec3(0.753, 0.125, 0.416) : l < 0.5 ? vec3(1.0, 0.310, 0.541) : vec3(1.0, 0.478, 0.659);
		COLOR = vec4(p, COLOR.a);
	}
	if (gone > 0.0) {
		float u = clamp((gone - 0.45 * (1.0 - high) - 0.18 * h2(g + 3.0)) / 0.37, 0.0, 1.0);
		if (h2(g + 21.0) < u * 1.05) discard;
		if (u > 0.3) COLOR.rgb = vec3(0.769, 0.541, 0.400);
	}
}
"""

var hero
var tails
var _spr: Sprite2D
var _back: Node2D
var _front: Node2D
var _mats: Array = []
var _tall := 100.0
var _dt := 0.0


func _init(h) -> void:
	hero = h
	z_index = 2
	if h.get("tails") != null:
		tails = Tails.new(h.tails.defs)
	_back = Node2D.new()
	_spr = Sprite2D.new()
	_spr.centered = false
	_front = Node2D.new()
	var sh := Shader.new()
	sh.code = CODE
	for n in [_back, _spr, _front]:
		var m := ShaderMaterial.new()
		m.shader = sh
		n.material = m
		_mats.append(m)
		add_child(n)
	if tails != null:
		_back.draw.connect(func(): tails.draw_on(_back, 0.0, 0.0, false, 2.0))
		_front.draw.connect(func(): tails.draw_on(_front, 0.0, 0.0, true, 2.0))
	visible = false


func _process(dt: float) -> void:
	_dt += dt


## THE WEAPON UP, each hero's own: the picture of theirs that has it highest without reaching out at the hero, [list, frame] (the hero's lists by
## their place, baked_hero.gd): the great sword over the head; the bow drawn; the staff flung up; the burning hand; the fist; the wrench.
const RAISED := {"warrior": [14, 19], "ranger": [14, 13], "mage": [14, 4], "warlock": [20, 22], "brawler": [69, 9], "tinkerer": [20, 37]}

func raised(side: int) -> Array:
	var q: Array = RAISED.get(str(hero.cls), [BakedHero.ATTACK, 0])
	var n: int = hero.art.count(side, int(q[0]))
	# (a look that has not that move: the hero's plain blow, a third of the way in, as it is drawn back)
	return q if n > int(q[1]) else [BakedHero.ATTACK, int(hero.art.count(side, BakedHero.ATTACK) * 0.33)]


## Seen now: at `at` on the floor, facing the way `side` is ("front", "side", ...), in frame `i` of `list` (the hero's own lists).
func pose(at: Vector2, lift: float, side_name: String, list: int, i: int, stone: float, gone: float, step := -1.0, way := Vector2.ZERO) -> void:
	var art = hero.art
	var side: int = BakedHero.SIDES.find(side_name)
	if art == null or side >= art.sides() or art.count(side, list) == 0:
		visible = false
		return
	var n: int = art.count(side, list)
	var f: Dictionary = art.frame(side, list, i % n if list == BakedHero.IDLE or list == BakedHero.WALK else clampi(i, 0, n - 1))
	position = Iso.to_screen(at.x, at.y) - Vector2(0, lift)
	Ink.wear(_spr, f["tex"])
	_spr.offset = f["offset"]
	_spr.scale = Vector2.ONE * float(f["scale"])
	var d: float = 2.0 / float(f["scale"])
	if list == BakedHero.IDLE or _tall == 100.0:
		_tall = -float(f["offset"].y) / d
	# (`step`: 0 to 1 through a step toward the hero with the weapon still up, `way` on the screen, all from the one picture: the feet hold where
	# they are while the body goes over them, then come up and under it. `at` is where the body is.)
	transform = Transform2D(0.0, position)
	if step > 0.0 and step < 1.0:
		var body := step * step * (3.0 - 2.0 * step)
		var q := clampf((step - 0.42) / 0.4, 0.0, 1.0)
		var feet := q * q * (3.0 - 2.0 * q)
		var lag: Vector2 = way * (feet - body)
		var up := 7.0 * sin(PI * q)
		# (so far behind the body the feet are: the picture leaned over them, foot to head)
		transform = Transform2D(Vector2.RIGHT, Vector2(lag.x / maxf(60.0, _tall * 2.0), 1.0), position + Vector2(lag.x, lag.y - up))
	for k in 3:
		var u := d if k == 1 else 2.0
		_mats[k].set_shader_parameter("cell", u)
		_mats[k].set_shader_parameter("tall", _tall * u)
		_mats[k].set_shader_parameter("stone", stone)
		_mats[k].set_shader_parameter("gone", gone)
	if tails != null:
		var p: Dictionary = f["part"]
		tails.step(_dt, p.get("tails", []), float(p["ax"]), float(p["ay"]), -1.0 if side_name in ["frontL", "sideL", "backL"] else 1.0, position.x / 2.0, position.y / 2.0)
		tails.refresh()
		_back.queue_redraw()
		_front.queue_redraw()
	_dt = 0.0
	visible = true
