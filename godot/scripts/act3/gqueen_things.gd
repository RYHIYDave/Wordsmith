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


## HER, SEEN IN A GLASS, or made of it: her own pictures through another list of colours, her light and dark kept, all of it ice (the page's: tools/gqueen_fight_drawn.py
## glassy).
const ICE := [Color("#16225c"), Color("#3a58a8"), Color("#7ca0e2"), Color("#c4dcfc"), Color("#fafdff")]
static var _glassy: Texture2D
static func glassy() -> ShaderMaterial:
	var G := preload("res://scripts/gqueen_anew.gd")
	if _glassy == null:
		var im: Image = (load("res://assets/monsters/%s_ink.png" % G.DRAWN) as Texture2D).get_image()
		im.decompress()
		im.convert(Image.FORMAT_RGBA8)
		for x in im.get_width():
			var c := im.get_pixel(x, 0)
			var l := clampf((c.r + c.g + c.b) / 3.0 * 1.25 + 0.12, 0.0, 0.999) * 4.0
			var i := floori(l)
			var q: Color = ICE[i].lerp(ICE[mini(i + 1, 4)], floorf((l - i) * 2.0) / 2.0)
			im.set_pixel(x, 0, Color(q, c.a))
		_glassy = ImageTexture.create_from_image(im)
	return G.All.ink(_glassy)


## A STANDING GLASS: `tag` which way it stands. Its silver, what is seen in it, the light lying over it, and its cracks; or, `gone`, the board behind it with what wedges are left
## in the frame (`brk`: which of five breaks; the great one has its own), and the rest of it on the floor before it.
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
	var water: Node2D
	var lies: Node2D
	var _glow := 0.0
	var _rings := -1.0
	var gone := false
	var brk := 0
	var dusk := 0.92
	var heap: Sprite2D
	var hero = null
	var _thin := 1.0

	func set_up(P, at: Vector2, tag_: String, brk_ := 0) -> Pane:
		tag = tag_
		brk = brk_ % 5 if tag_ in ["p", "n"] else 0
		hero = P.hero
		w = at
		P.stands.add_child(self)
		position = Iso2.to_screen(w.x, w.y)
		# (the light a whole glass gives back lies on the floor before it: under it, and under all who stand there)
		lies = Node2D.new()
		lies.draw.connect(_lies)
		add_child(lies)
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
		T.wear(frame, ("gone%d_" % brk if gone else "frame_") + tag, k)
		if gone and heap == null:
			# (what fell out of it: on the floor, under all who go there)
			heap = T.sprite(lies, "heap%d_%s" % [brk, tag])
		if heap != null:
			heap.visible = gone
			heap.modulate.a = clampf(k, 0.0, 1.0)
		mask.visible = not gone and k >= 0.98
		# (a cracked one sinks cracked)
		crack.visible = cr > 0 and not gone and k > 0.02
		if cr > 0:
			T.wear(crack, "crack%d_%s" % [mini(cr, 2), tag], clampf(k, 0.0, 1.0))
		# (a broken one gives no light back, and stands in the hall's own dusk: its board a shade darker than the wall)
		var b := 1.0 + lit if not gone else dusk
		# (he behind it is seen through it)
		var over := false
		if hero != null and is_instance_valid(hero):
			var d: Vector2 = Iso2.to_screen(hero.world.x - w.x, hero.world.y - w.y)
			over = absf(d.x) < 44.0 and d.y < -2.0 and d.y > -104.0
		_thin = move_toward(_thin, 0.45 if over else 1.0, 0.08)
		modulate = Color(b, b, b * 1.02, _thin) if not gone else Color(b * 0.93, b * 0.97, b * 1.12, _thin)
		var g := 0.0 if gone or cr > 1 else clampf(k, 0.0, 1.0) * (0.55 + 0.45 * minf(lit, 1.0))
		if absf(g - _glow) > 0.02:
			_glow = g
			lies.queue_redraw()
		position = Iso2.to_screen(w.x, w.y) + Vector2(roundf(randf_range(-shake, shake)), 0)

	## Her in it: `truly`, she herself, dark and solid, alone; else her likeness, of ice, and him before her in it.
	func seen(queen, hero, clock: float, truly: bool, i: int) -> void:
		# (looking out of it at him, never turned away)
		var to: Vector2 = (hero.world - w).normalized()
		var f := Vector2.from_angle(clampf(wrapf(to.angle() - PI / 4.0, -PI, PI), -PI / 4.0, PI / 4.0) + PI / 4.0)
		_her(queen, f, "idle", floori(clock * 10.0 + i * 5) % 28, not truly, 0.84)
		if truly:
			her.scale.x = absf(her.scale.x)
		her.position = Vector2(0 if truly else 9, -4)
		him.visible = not truly and hero._sprite != null and hero._sprite.texture != null
		if him.visible:
			_him(hero, 0.92)
			him.position = Vector2(-15, -5)


	func _her(queen, f: Vector2, list: String, i: int, ice: bool, k: float) -> void:
		# (struck down before her own sheets are there: an empty glass)
		if not queen.art.has(list):
			her.visible = false
			return
		var fr: Dictionary = queen.art.frame(f.x, f.y, list, i)
		if her.material == null or bool(her.get_meta("ice", not ice)) != ice:
			her.material = T.glassy() if ice else Glass.ink(Glass.DRAWN)
			her.set_meta("ice", ice)
		her.visible = true
		her.texture = fr["tex"]
		her.offset = fr["offset"]
		var s: float = fr["scale"]
		her.scale = Vector2(-s, s) * k


	func _him(hero, k: float) -> void:
		var S: Sprite2D = hero._sprite
		# (a packed picture is places in a list: ink.gd)
		preload("res://scripts/ink.gd").wear(him, S.texture)
		him.region_enabled = S.region_enabled
		him.region_rect = S.region_rect
		him.centered = S.centered
		him.offset = S.offset
		him.scale = S.scale * Vector2(-1, 1) * k
		him.modulate = Color(0.86, 0.92, 1.12)


	## HER LAST GLASS: she kneels before it, `way` to it, and it gives her back, kneeling, cracked where she is cracked.
	func kneels(queen, way: Vector2) -> void:
		var across: bool = way.x * way.y < 0.0
		# (beside her it is seen broad and gives back her other side; before her, her face)
		var f := way if across else Vector2(-way.y, -way.x)
		_her(queen, f, "die", int(queen._anim_t * queen.art.fps("die")) if queen._list == "die" else 0, true, 1.0)
		if across:
			her.position = Vector2(12.0 * signf(way.x), -5)
		else:
			her.position = Vector2(0, -30)
		him.visible = false


	## A GLASS OF HER HALL gives back whoever goes by it, as far behind it as she is before it; `out` the way across the hall.
	func mirrors(queen, hero, out: Vector2) -> void:
		her.visible = false
		him.visible = false
		if queen != null and is_instance_valid(queen) and queen is Node and not queen.dead and queen._sprite != null and queen._sprite.visible and queen.h2 != null and queen.h2._id() != "gqueen:inring":
			var q := _behind(queen.world, out)
			if q != Vector2.INF:
				# (the picture of one who faces (x, y), turned over, faces (y, x))
				var f: Vector2 = queen.face - out * 2.0 * queen.face.dot(out)
				var list: String = queen._list if queen._list in ["idle", "walk"] else "idle"
				_her(queen, Vector2(f.y, f.x), list, floori(queen._anim_t * queen.art.fps(list)) % maxi(1, queen.art.count(0, list)), true, 1.0)
				her.position = q
		if hero != null and hero._sprite != null and hero._sprite.texture != null and hero._sprite.visible:
			var q := _behind(hero.world, out)
			if q != Vector2.INF:
				_him(hero, 1.0)
				him.position = q


	## Where what stands at `p` is seen in it, dots from its foot; INF: not in it.
	func _behind(p: Vector2, out: Vector2) -> Vector2:
		var d := p - w
		var far := absf(d.dot(out))
		if far > 4.5 or far < 0.15:
			return Vector2.INF
		var q: Vector2 = p - out * 2.0 * d.dot(out)
		var s := Iso2.to_screen(q.x - w.x, q.y - w.y)
		return s if absf(s.x) < 76.0 and absf(s.y) < 150.0 else Vector2.INF


	## (as broad as it is, slanting off from its foot; two steps of it, the paving seen through)
	func _lies() -> void:
		if _glow <= 0.02:
			return
		var half := 31.0 if tag in ["p", "n"] else 49.0
		var up := 0.5 if tag == "p" else (-0.5 if tag in ["n", "g"] else 0.0)
		var out := Vector2(-34, 17) if tag == "p" else (Vector2(34, 17) if tag in ["n", "g"] else Vector2(0, 26))
		for q in [[1.35, 1.0, 0.13], [0.82, 0.66, 0.15]]:
			var a := Vector2(-half, -half * up) * float(q[1])
			var b := -a
			var o: Vector2 = out * float(q[0])
			lies.draw_colored_polygon(PackedVector2Array([a, b, b + o * 0.86, a + o]), Color(0.72, 0.80, 1.0, float(q[2]) * _glow))


	## Rings run over it as over water, `t` seconds after she put her hand in; none before.
	func rings(t: float) -> void:
		if water == null:
			water = Node2D.new()
			mask.add_child(water)
			water.draw.connect(_water)
		_rings = t
		water.queue_redraw()


	func _water() -> void:
		if _rings < 0.0 or _rings > 1.1:
			return
		var up := 0.5 if tag == "p" else (-0.5 if tag in ["n", "g"] else 0.0)
		for k in 4:
			var u := (_rings - k * 0.13) / 0.62
			if u <= 0.0 or u >= 1.0:
				continue
			var r := 6.0 + 58.0 * sqrt(u)
			var was := Vector2.INF
			for j in 33:
				var a := j * TAU / 32.0
				var x := cos(a) * r * 0.62
				var q := Vector2(x, x * up - 58.0 + sin(a) * r)
				if was != Vector2.INF and (j * 7 + k * 3) % 11 != 0:
					water.draw_line(was, q, Color(T.ICE[4 if k < 2 else 3], 1.0 - u * u), 2.0 if u < 0.35 else 1.0)
				was = q
