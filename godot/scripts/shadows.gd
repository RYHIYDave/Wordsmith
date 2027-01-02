## THE SHADOW UNDER A FIGURE (render.ts shadow; the owner, 6 Oct 2026: "Draw a soft, semi-transparent black oval/circle on
## the floor directly beneath the Player and the Monsters to anchor them into the 3D space"). One soft oval (mage_look.gd blot:
## black, full at its middle, gone at its rim), stretched to each figure: `r` tiles round as the game has it, reaching half as
## far again, since its outer half is nearly nothing.
##   UNDER EVERY MONSTER in sight and not dead: m.r * 0.75 round, at SHADOW (0.7). One hidden (an inkling going about as a pool
##     of ink, the Fleshmancer between his two pits) has none, as its picture is not shown either.
##   UNDER THE HERO: 0.36 round; a hero in the air is further from his shadow, so it is smaller and fainter at the top of a
##     leap (the Warrior's Lunge, 9 pixels at its middle: wild.ts leapLiftOf) and in the Veteran's moves that lift him off the
##     floor (as high as the art has him: veteran_fx.ts liftOf, 40 pixels his highest).
## And THE RING THAT MARKS ONE NAMED (render.ts ringDots, under it before its shadow): round the feet of an elite (a yellow
## pack's leader is one), of each of a blue pack and of a boss, a ring of single dots m.r x 1.5 round, breathing a little, in its
## first word's colour (orange, P.fr4, for one with none). (The game's pack marks, PACK_MARKS, are off; the ring round the one
## locked onto is the touch screen's.)
## On the floor where the figure stands, lifted with the ground there, over the floor's marks and under every figure. (The
## Golem's and the Mage's orbs' are their own looks'.)
extends Node2D

const MageLook := preload("res://scripts/heroes/mage_look.gd")
const Looks := preload("res://scripts/fx_looks.gd")
const Iso := preload("res://scripts/iso.gd")
const SHADOW := 0.7
## (wild.ts THRUST_LIFT, LEAP_LIFT: how high the Warrior's Lunge lifts him at its middle, and the height a shadow is measured by)
const THRUST_LIFT := 9.0
const LEAP_LIFT := 40.0

## (art/palette.ts P.fr4: a named one's ring with no word)
const FR4 := Color("#ff8a2a")

var hero
var monsters
var _t := 0.0


func _process(dt: float) -> void:
	_t += dt
	queue_redraw()


## THE FRAME MADE LIGHTER (docs/audit/2026-12-23/frame/NUMBERS.md): the soft shadow and a plain white square on ONE picture, so that
## the rings' dots and the shadows, drawn turn by turn in the order they always were, go to the screen together: 236 draw calls of
## 278 at a busy spot of floor 5 were the two taking turns. The shadow the left half, dot for dot mage_look.gd blot; the white in the right.
static var _sheet: ImageTexture = null
const BLOT := Rect2(0, 0, 64, 64)
const WHITE := Rect2(80, 16, 2, 2)


## (for a film alone: no ring of dots under one named)
static var NO_RING := false


static func sheet() -> Texture2D:
	if _sheet == null:
		var img := Image.create(128, 64, false, Image.FORMAT_RGBA8)
		img.blit_rect(MageLook.blot().get_image(), Rect2i(0, 0, 64, 64), Vector2i.ZERO)
		img.fill_rect(Rect2i(72, 8, 32, 32), Color.WHITE)
		_sheet = ImageTexture.create_from_image(img)
	return _sheet


## (a ring of `n` dots: each dot's way from its middle, across and down, for a ring one tile round, game pixels; made once for each `n`)
static var _rounds := {}


static func _round_of(n: int) -> PackedFloat64Array:
	if not _rounds.has(n):
		var out := PackedFloat64Array()
		for i in n:
			var a := float(i) / n * TAU
			out.append((cos(a) - sin(a)) * 16.0)
			out.append((cos(a) + sin(a)) * 8.0)
		_rounds[n] = out
	return _rounds[n]


func _draw() -> void:
	var tex := sheet()
	# (what the screen shows, on this node: a figure whose ring and shadow both lie outside it draws neither)
	var view: Rect2 = get_global_transform_with_canvas().affine_inverse() * get_viewport_rect()
	if monsters != null:
		for m in monsters.list:
			if not is_instance_valid(m) or m.dead or not m.seen or not m.is_visible_in_tree():
				continue
			var p := _floor_at(m.world)
			# (its ring reaches 1.62 of it, 45 picture pixels a tile; its shadow 2.25 of its own three quarters: the wider, and a little)
			var wide: float = m.r * 80.0 + 8.0
			if not view.intersects(Rect2(p.x - wide, p.y - wide, wide * 2.0, wide * 2.0)):
				continue
			if m._sprite == null or not m._sprite.visible:
				continue
			# (one with a body and a light of its own, no shadow and no ring laid under it: the Fire Djinn; one gone into its own flood: flood_fight.gd)
			if m.has_meta("no_shadow") or (m.h2 != null and m.h2.has_method("gone_under") and m.h2.gone_under()):
				continue
			# (none under one up on a wall or behind it: floor 2's wall climbers, climber.gd shadowless)
			if m.h2 != null and m.h2.has_method("shadowless") and m.h2.shadowless(m):
				continue
			# (BOSS INTROS: an entrance that says so (`no_ring`, boss_cine.gd) is played with no ring under him, his wait before it too)
			var asks: Dictionary = m.cine.spec if m.cine != null and is_instance_valid(m.cine) else {}
			var bare: bool = bool(asks.get("no_ring", false)) or m.has_meta("ws_scene") or m.has_meta("own_ring") or (m.kind == "wsboss" and m.h2 != null and int(m.h2.a1.get("dying", 0)) != 0 and load("res://scripts/act3/wsboss_anew.gd").WSBOSS_ANEW) \
					or (not asks.is_empty() and m.kind == "headsman" and preload("res://scripts/headsman_anew.gd").HEADSMAN_ANEW)
			if (m.named() or m.boss) and not bare and not NO_RING:
				Looks.ready_up()
				var col: Color = Looks.WORD.get(str(m.words[0]), FR4) if not m.words.is_empty() else FR4
				if not preload("res://scripts/bare_film.gd").ON:
					_ring_dots(tex, p, m.r * (1.5 + 0.12 * sin(_t * 5.0)), col)
			# (`no_shadow`, the same: a scene that lays its own under what it shows)
			if bare and bool(asks.get("no_shadow", false)):
				continue
			# (THE PRINCESS'S FIGHT on her floor anew: the place throws hers and her swans' by its own light: garden_anew.gd)
			if m.h2 != null and m.h2.has_method("lit_by_place") and m.h2.lit_by_place():
				continue
			# (a boss's entrance whose pictures carry him over the floor says where he is in them: `drawn_on`, a point of the floor)
			_shadow(tex, _floor_at(m.get_meta("drawn_on")) if m.has_meta("drawn_on") else p, m.r * 0.75, SHADOW)
	# (coming up in the town's cage, still under the hall's floor, he throws no shadow on it: hero.gd ride_lift)
	if hero != null and is_instance_valid(hero) and hero.is_visible_in_tree() and hero.ride_lift > -0.5:
		var up := hero_up()
		# (THE HEROES FIRST: his own shade, by where his feet are: first/first.gd shades)
		if hero.first != null and hero.first.shows():
			for q in hero.first.shades():
				_shadow(tex, _floor_at(hero.world + q[0]), float(q[1]) * (1.0 - 0.3 * up), float(q[2]) * (1.0 - 0.35 * up))
			return
		_shadow(tex, _floor_at(hero.world), 0.36 * (1.0 - 0.3 * up), SHADOW * (1.0 - 0.35 * up))


## How far up in the air the hero is, 0 to 1 (render.ts: `up`).
func hero_up() -> float:
	# (flung in a boss's entrance: hero.gd fling_lift, picture pixels, two to a game pixel)
	if hero.fling_lift > 0.0:
		return minf(1.0, hero.fling_lift / 2.0 / LEAP_LIFT)
	var kit = hero.kit
	if kit != null and kit.has_method("lift_now"):
		var v: float = kit.lift_now()
		if v > 0.0:
			return minf(1.0, v / LEAP_LIFT)
	if hero.cls == "warrior" and hero._act == "lunge" and not hero._lunge.is_empty():
		var k := minf(1.0, hero._act_t / maxf(0.01, float(hero._lunge["dur"])))
		return sin(PI * k) * (THRUST_LIFT / LEAP_LIFT)
	return 0.0


## (`p`: its place on the floor, picture pixels: _floor_at)
## THE DROWNED EYE'S FIGHT (act1/eye_feast_draw.gd): what stands there throws its own shade, on the stone and in his stomach; no soft oval besides.
static var own_shades := false
func _shadow(tex: Texture2D, p: Vector2, r: float, alpha: float) -> void:
	if own_shades:
		return
	var w := r * 22.6 * 1.5 * 2.0
	var hh := r * 11.3 * 1.5 * 2.0
	draw_texture_rect_region(tex, Rect2(p.x - w, p.y - hh, w * 2.0, hh * 2.0), BLOT, Color(1, 1, 1, clampf(alpha, 0.0, 1.0)))


## (render.ts ringDots) A ring of single game pixels `r` tiles round `p` (picture pixels), as the floor lies.
func _ring_dots(tex: Texture2D, p: Vector2, r: float, col: Color) -> void:
	var at := p / 2.0
	var d := _round_of(maxi(16, roundi(r * 44.0)))
	for i in range(0, d.size(), 2):
		draw_texture_rect_region(tex, Rect2(roundf(at.x + d[i] * r) * 2.0, roundf(at.y + d[i + 1] * r) * 2.0, 2.0, 2.0), WHITE, col)


## Where `at` is on the floor, picture pixels, lifted with the ground there.
func _floor_at(at: Vector2) -> Vector2:
	var p := Iso.to_screen(at.x, at.y)
	var map = hero.map if hero != null else null
	if map != null:
		p.y -= map.lift_at(at.x, at.y)
	return p
