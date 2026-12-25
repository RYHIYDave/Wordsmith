## WHAT STANDS IN THE QUEEN OF GLASS'S NEW FIGHT (act3/gqueen_fight_marks.gd uses it): her glasses, and any picture of hers put among what stands.
## One sheet, assets/gqueen_fight/things.png (tools/gqueen_things.py, src/art/gqueen_pawn.ts); its names are said there.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/gqueen_fight/things"

static var _at := {}
static var _tex: Texture2D


static func at(name: String) -> Array:
	if _at.is_empty():
		_at = JSON.parse_string(FileAccess.get_file_as_string(DIR + ".json"))
		_tex = load(DIR + ".png")
	return _at[name]


## `s` shows picture `name`, its foot where `s` is; of it only the upper `k` (it rises out of the floor).
static func wear(s: Sprite2D, name: String, k := 1.0) -> void:
	var q := at(name)
	s.texture = _tex
	s.centered = false
	s.region_enabled = true
	var h := roundf(float(q[3]) * k)
	s.region_rect = Rect2(q[0], q[1], q[2], h)
	s.offset = Vector2(-float(q[4]), float(q[3]) - float(q[5]) - h)


static func sprite(parent: Node, name := "") -> Sprite2D:
	var s := Sprite2D.new()
	parent.add_child(s)
	if name != "":
		wear(s, name)
	return s


## A STANDING GLASS: `tag` which way it stands. Its silver, what is seen in it, the light lying over it, and its cracks; or, `gone`, what teeth are left.
class Pane extends Node2D:
	const T := preload("res://scripts/act3/gqueen_things.gd")
	const Iso2 := preload("res://scripts/iso.gd")
	const Glass := preload("res://scripts/gqueen_anew.gd")
	var tag := "p"
	var w := Vector2.ZERO
	var frame: Sprite2D
	var mask: Sprite2D
	var her: Sprite2D
	var him: Sprite2D
	var pane: Sprite2D
	var crack: Sprite2D
	var gone := false
	var hero = null
	var _thin := 1.0

	func set_up(P, at: Vector2, tag_: String) -> Pane:
		tag = tag_
		hero = P.hero
		w = at
		P.stands.add_child(self)
		position = Iso2.to_screen(w.x, w.y)
		frame = T.sprite(self, "frame_" + tag)
		mask = T.sprite(self, "mask_" + tag)
		mask.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		her = Sprite2D.new()
		her.centered = false
		mask.add_child(her)
		him = Sprite2D.new()
		him.centered = false
		mask.add_child(him)
		pane = T.sprite(mask, "pane_" + tag)
		crack = T.sprite(self, "crack1_" + tag)
		crack.visible = false
		her.visible = false
		him.visible = false
		return self

	## `k` risen so far; `cr` 0, 1, 2 cracked; `lit` how bright it stands; `shake` dots it trembles.
	func show_it(k: float, cr: int, lit := 0.0, shake := 0.0) -> void:
		visible = k > 0.02
		T.wear(frame, ("gone_" if gone else "frame_") + tag, k)
		mask.visible = not gone and k >= 0.98
		crack.visible = cr > 0 and mask.visible
		if cr > 0:
			T.wear(crack, "crack%d_%s" % [mini(cr, 2), tag])
		var b := 1.0 + lit
		# (he behind it is seen through it)
		var over := false
		if hero != null and is_instance_valid(hero):
			var d: Vector2 = Iso2.to_screen(hero.world.x - w.x, hero.world.y - w.y)
			over = absf(d.x) < 44.0 and d.y < -2.0 and d.y > -104.0
		_thin = move_toward(_thin, 0.45 if over else 1.0, 0.08)
		modulate = Color(b, b, b * 1.02, _thin)
		position = Iso2.to_screen(w.x, w.y) + Vector2(roundf(randf_range(-shake, shake)), 0)

	## Her in it: `truly`, she herself, dark and solid; else her likeness, pale and seen through, and him beside her.
	func seen(queen, hero, clock: float, truly: bool, i: int) -> void:
		her.visible = true
		# (looking out of it at him, never turned away)
		var to: Vector2 = (hero.world - w).normalized()
		var f := Vector2.from_angle(clampf(wrapf(to.angle() - PI / 4.0, -PI, PI), -PI / 4.0, PI / 4.0) + PI / 4.0)
		var fr: Dictionary = queen.art.frame(f.x, f.y, "idle", floori(clock * 10.0 + i * 5) % 28)
		if her.material == null:
			her.material = Glass.ink(Glass.DRAWN)
		her.texture = fr["tex"]
		her.offset = fr["offset"]
		var s: float = fr["scale"]
		her.scale = Vector2(s if truly else -s, s) * 0.84
		her.position = Vector2(0 if truly else 9, 0)
		her.modulate = Color(1.0, 1.0, 1.04) if truly else Color(0.9, 1.15, 1.7, 0.42)
		him.visible = not truly and hero._sprite != null and hero._sprite.texture != null
		if him.visible:
			var S: Sprite2D = hero._sprite
			# (a packed picture is places in a list: ink.gd)
			preload("res://scripts/ink.gd").wear(him, S.texture)
			him.region_enabled = S.region_enabled
			him.region_rect = S.region_rect
			him.offset = S.offset
			him.scale = S.scale * Vector2(-1, 1)
			him.position = Vector2(-15, -2)
			him.modulate = Color(1.0, 1.08, 1.2)
