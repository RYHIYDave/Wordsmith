## QUEST ITEMS IN THEIR OWN GREEN (the Art lane, 3 Dec 2026; QUEST_ITEM_LOOK, a look behind its switch, OFF until his yes to
## the pictures). His words, 1 Dec 2026: “Question items dropped by enemies need to be a bright color.  Green or cyan or
## something.  It’s hard to tell them apart from the white loot”.
##   WHAT IS A QUEST ITEM HERE: what a quest asks for, lying where an enemy dropped it: the ward-stone's pieces and the muster
##     roll's pages (act1/quest610.gd), the unstruck pages and the clapper (act2/quest1115.gd), the songbird's key and spring
##     (act3/quest1620.gd), the Stoker's crank gear (furnace.gd) and the temple door's keys (keybearers.gd TempleKey). Today
##     each but the keys is named in a near-white (#e8dcc0) a step off plain gear's (#cfc6bc); the keys in no name at all.
##   THE LOOK, switch on: its name over it in the quests' GREEN (#5cff8a) on the same dark strip; under it, a light of that green
##     on the floor, three soft bands of an oval, breathing, the dark lifted round it; standing on it, a slim shaft of the green
##     (7 game pixels wide, 48 tall, half a unique's), its core white, thinning upward, breathing, motes of it rising; as it
##     lands, a ring of the green running out on the floor once. All in whole game pixels, as the rest of the game.
##   WHY GREEN: every other colour that lies on the floor is taken: plain gear white, magic blue, rare yellow, unique orange
##     (loot.gd RARITY_COLOR); the friend's cyan glows on the heroes, friendly magic, runedust and the Meldstone, and the art
##     rulebook keeps it there (Colour 3); pink and gold glow on the enemy. A bright, full green stands apart from all of them,
##     and from the words' own greens (Swift #84c84c, Poison #b4cc24: duller, and a word lies in its shaft with a framed plate).
## With the switch off nothing here is made and everything draws as before (`--only=questitems` proves it, picture by picture).
extends RefCounted

const Things := preload("res://scripts/things_anew.gd")

## (ON since his yes, 3 Dec 2026: “Yes, put them in (Recommended)”)
static var QUEST_ITEM_LOOK := true

## (the quests' green; its deep shade for the floor's outer band; how tall the shaft stands, game pixels)
const GREEN := Color("#5cff8a")
const DEEP := Color("#1fbf5a")
const TALL := 48.0
const RING := 0.5


## A quest item lying: `thing` the node it lies as (its position its foot), `label` its name over it (a loot.gd _Tag) or null,
## `look` the place's look.gd (its floor layer and its dark). Switch off: nothing.
static func mark(thing: Node2D, label, look) -> void:
	if not QUEST_ITEM_LOOK or thing == null:
		return
	if label != null:
		label.color = GREEN
	# (marked already, without its name: the Stoker's gear lit as it lies, named later by furnace.gd's steps)
	for c in thing.get_children():
		if c is _Shaft:
			if label != null:
				c.label = label
			return
	var s := _Shaft.new()
	s.thing = thing
	s.label = label
	s.look = look
	s.z_index = 55
	thing.add_child(s)


## The colour of a quest item's name or its count over him: green with the switch on, else as given.
static func name_color(today: Color) -> Color:
	return GREEN if QUEST_ITEM_LOOK else today


## THE SHAFT over everything (over the dark, under the names); it keeps the light on the floor, which lies in the place's floor
## layer under every figure, where the place has one.
class _Shaft extends Node2D:
	var thing: Node2D
	var label
	var look
	var age := 0.0
	var _pool: _Pool

	func _ready() -> void:
		_pool = _Pool.new()
		_pool.shaft = self
		var host = look.flat_layer if look != null and look.get("flat_layer") != null and is_instance_valid(look.flat_layer) else null
		if host != null:
			host.add_child.call_deferred(_pool)
		else:
			_pool.show_behind_parent = true
			add_child(_pool)

	func _exit_tree() -> void:
		if _pool != null and is_instance_valid(_pool) and _pool.get_parent() != self:
			_pool.queue_free()

	## Whether it is seen now: not while its name waits to be shown (the Stoker's gear, still falling), nor while it is hidden.
	func shown() -> bool:
		return is_instance_valid(thing) and thing.is_visible_in_tree() and (label == null or not is_instance_valid(label) or label.visible)

	func _process(dt: float) -> void:
		if shown():
			age += dt
		var at: Vector2 = thing.position
		if _pool != null and is_instance_valid(_pool) and _pool.is_inside_tree() and _pool.get_parent() != self:
			_pool.global_position = global_position
			at = _pool.position
		# (the dark lifted round it, as round runedust and the keys: look.gd spot, in game pixels of the place)
		if shown() and look != null and is_instance_valid(look) and look.has_method("spot"):
			look.spot(at / 2.0 + Vector2(0, -3), 18.0 + 2.0 * sin(age * 3.0), 0.4)
		queue_redraw()
		if _pool != null and is_instance_valid(_pool):
			_pool.queue_redraw()

	func _draw() -> void:
		if not shown():
			return
		if Things.THINGS_ANEW:
			# (painted anew: three thin blades with the dark between them, each going out dot by dot as it rises)
			var up := minf(1.0, age / 0.3)
			for b in [[-8.0, 2.0, 52.0, DEEP], [-2.0, 4.0, 96.0, GREEN], [6.0, 2.0, 66.0, DEEP]]:
				var y := 0.0
				var most: float = float(b[2]) * up * (0.92 + 0.08 * sin(age * 4.0 + float(b[0])))
				while y < most:
					var left := 1.0 - y / float(b[2])
					if left > 0.45 or (int(y / 4.0) % 2 == 0 and left > 0.2) or int(y / 4.0) % 4 == 0:
						draw_rect(Rect2(b[0], -10.0 - y, b[1], 4), Color(b[3], 0.8 if left > 0.45 else 0.55))
						if float(b[1]) > 2.0 and left > 0.6:
							draw_rect(Rect2(float(b[0]) + 1.0, -10.0 - y, 2, 4), Color("#eafff0"))
					y += 4.0
			return
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var grow := minf(1.0, age / 0.3)
		var tall := TALL * grow
		var i := 0.0
		while i < tall:
			# (brightest at its foot, thinning to nothing at its top; it breathes)
			var k := pow(1.0 - i / TALL, 0.7)
			var beat := 0.8 + 0.2 * sin(age * 4.0 - i * 0.15)
			draw_rect(Rect2(-3, -4.0 - i, 7, 2), Color(GREEN, 0.28 * k * beat))
			draw_rect(Rect2(-1, -4.0 - i, 3, 2), Color(GREEN, 0.6 * k * beat))
			draw_rect(Rect2(0, -4.0 - i, 1, 2), Color(Color("#eafff0"), 0.9 * k))
			i += 2.0
		# (motes of it rising up the shaft)
		if grow >= 1.0:
			for m in 3:
				var u := fmod(age * 0.5 + float(m) / 3.0, 1.0)
				var x := float([-3, 2, -1][m])
				draw_rect(Rect2(x, roundf(-6.0 - u * TALL * 0.85), 1, 1), Color(GREEN if m != 1 else Color.WHITE, 0.95 * (1.0 - u)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## THE LIGHT ON THE FLOOR under it: three bands of an oval of the green, row by row in whole game pixels, breathing; as it lands,
## a ring of it running out once.
class _Pool extends Node2D:
	var shaft

	func _draw() -> void:
		if shaft == null or not is_instance_valid(shaft) or not shaft.shown():
			return
		var age: float = shaft.age
		if Things.THINGS_ANEW:
			# (its light on the stones: two flat tones, the outer broken up, and the ring that runs out as it lands)
			for y in range(-14, 15, 2):
				for x in range(-30, 32, 2):
					var e := Vector2(x / 30.0, y / 14.0).length()
					var h := fposmod(sin(x * 12.9898 + y * 78.233) * 43758.5453, 1.0)
					if e < 0.42 or (e < 0.98 and h > e * 0.95 - 0.1 + 0.06 * sin(age * 3.0)):
						draw_rect(Rect2(x, y, 2, 2), Color(GREEN if e < 0.42 else DEEP, 0.62 if e < 0.42 else 0.5))
			var run: float = age / RING
			if run < 1.0:
				for j in 40:
					if j % 3 != 0:
						draw_rect(Rect2((Vector2.from_angle(j / 40.0 * TAU) * Vector2(1, 0.5) * (10.0 + 34.0 * sqrt(run))).snapped(Vector2(2, 2)), Vector2(4, 2)), Color(GREEN, 0.9 * (1.0 - run)))
			return
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var beat := 0.85 + 0.15 * sin(age * 3.0)
		var bands := [[16.0, DEEP, 0.45], [11.0, GREEN, 0.4], [5.0, Color("#c8ffd8"), 0.55]]
		for b in bands:
			var rx: float = float(b[0]) * (0.96 + 0.04 * sin(age * 3.0))
			var ry := rx / 2.0
			var yy := -ceilf(ry)
			while yy <= ceilf(ry):
				var w := floorf(rx * sqrt(maxf(0.0, 1.0 - (yy * yy) / (ry * ry))))
				if w > 0.0:
					draw_rect(Rect2(-w, yy - 1.0, w * 2.0 + 1.0, 1.0), Color(b[1], float(b[2]) * beat))
				yy += 1.0
		# (as it lands, a ring running out on the floor once)
		var k := age / RING
		if k < 1.0:
			var rr := 4.0 + 16.0 * sqrt(k)
			var n := roundi(rr * 3.0)
			for j in n:
				var an := float(j) / n * TAU
				draw_rect(Rect2(roundf(cos(an) * rr), roundf(sin(an) * rr * 0.5) - 1.0, 1, 1), Color(Color.WHITE if k < 0.25 else GREEN, 0.9 * (1.0 - k)))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
