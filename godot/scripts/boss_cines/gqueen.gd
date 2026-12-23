## THE QUEEN OF THE HIGH CITY'S ENTRANCE (floor 18, the Mirror Hall), for boss_cine.gd: SHE IS BEHIND YOU, BUT ONLY IN THE GLASS (its art:
## src/art/glass_queen_entrance.ts, baked by tools/bake_gqueen_entrance.ts). Behind GQUEEN_INTRO, off: `--gqueenintro=1`.
## THE POSES' STAGE (its motion to come): each great picture of the scene held in turn, by the times below, its pictures read from the
## folder WS_GQ_PICS. Without that folder there is no scene, and her opening is as today.
##   ALONE     the hero before her great glass at the hall's end; in it himself, a true mirror's image of him, and the hall's own floor
##   SHOULDER  she in the glass at his shoulder; behind him in the hall nobody
##   THROUGH   half out of it
##   FULL      before it, at her full height
##   CRACK     every glass in the hall cracked, and no hero in any
## THE HALL HAS ONE LAYING (assets/floor18): her glass at 133.2, 44.5, facing +x, at the head of the runner; the doorway he comes in by is four
## tiles up the same wall. Nothing stands between it and the camera. An image in it is as far behind it as its thing is before it, so
## he is seen in its middle standing as far along it as he is out from it: to its right on the screen, never before it.
extends RefCounted

static var GQUEEN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const QN := preload("res://scripts/act3/gqueen.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const ALONE := 1.6
const SHOULDER := 2.6
const THROUGH := 3.6
const FULL := 4.6
const CRACK := 5.6
const OVER := 6.6

const ENTRANCE := {
	"switch": "GQUEEN_INTRO",
	"wait": {"at": "gone", "clip": "idle"},
	"walk": {"to": "mark", "until": ALONE},
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0,
	"beats": [
		{"t": CRACK, "do": "sound", "name": "shatter", "db": 0.0},
		{"t": CRACK, "do": "kick", "n": 8.0},
		{"t": CRACK + 0.1, "do": "name", "secs": 3.0, "at": 0.8},
	],
}


static func scene_of(m):
	return m.get_meta("gqueen_scene") if m.has_meta("gqueen_scene") and is_instance_valid(m.get_meta("gqueen_scene")) else null


## Where he stands: out from the glass, and a little further along it.
const OUT := 1.05
const ALONG := 1.27
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return sc.glass + sc.into * OUT - sc.along * ALONG if sc != null else c.hero.world


static func gone(m) -> Dictionary:
	var pics := OS.get_environment("WS_GQ_PICS")
	if not GQUEEN_INTRO or pics == "" or m.mgr == null or m.mgr.main == null or scene_of(m) != null:
		return {}
	var F := QN.hall_frame(m.mgr.main)
	if F.is_empty() or not F["along_x"]:
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.F = F
	sc.dir = pics
	sc.glass = F["mirror"]
	sc.foot = Iso.to_screen(sc.glass.x, sc.glass.y)
	m.set_meta("gqueen_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.glass + sc.into * 1.0, "face": sc.into}


static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var k := minf(V.x / 1266.0, V.y / 585.0)
	if sc == null:
		return {"at": c.hero.position, "zoom": k}
	var t: float = c.t
	var at: Vector2 = sc.foot + Vector2(34, -72)
	var z := 2.4
	# (the hall as he first sees it: the game's own view of him, coming in)
	if t < ALONE - 0.5:
		at = c.hero.position + Vector2(0, -24)
		z = 1.0
	if t >= SHOULDER:
		at = sc.foot + Vector2(30, -80)
		z = 3.1
	if t >= THROUGH:
		at = sc.foot + Vector2(24, -74)
		z = 2.8
	if t >= FULL:
		at = sc.foot + Vector2(56, -58)
		z = 2.45
	if t >= CRACK:
		at = sc.foot + Vector2(372, 8)
		z = 1.16
	return {"at": at, "zoom": z * k}


class Scene extends Node:
	const GREAT := Vector2(95, 236)
	const HALL := Vector2(70, 176)
	const HER := Vector2(170, 236)
	var m
	var F: Dictionary
	var dir := ""
	var glass: Vector2
	var foot: Vector2
	## (the way her glass faces, and along it, down the screen)
	var into := Vector2(1, 0)
	var along := Vector2(0, 1)
	var _tex := {}
	var _made := {}
	var _barred := false

	func _ready() -> void:
		# (after the hero and her hall's glasses have set their own pictures for the frame)
		process_priority = 60

	func tex(name: String) -> Texture2D:
		if not _tex.has(name):
			_tex[name] = ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [dir, name]))
		return _tex[name]

	## A picture among what stands, its foot's place `w`, as near the eye as `depth`.
	func stand(key: String, name: String, w: Vector2, anchor: Vector2, depth: float) -> Sprite2D:
		var s: Sprite2D = _made.get(key)
		if s == null:
			s = Sprite2D.new()
			s.centered = false
			m.mgr.perils.stands.add_child(s)
			_made[key] = s
		var scr := Iso.to_screen(w.x, w.y)
		s.texture = tex(name)
		s.position = Vector2(scr.x, depth * 16.0)
		s.offset = Vector2(0, scr.y - depth * 16.0) - anchor
		s.visible = true
		return s

	func inside(key: String, tint := Color.WHITE) -> Sprite2D:
		var s: Sprite2D = _made.get(key)
		if s == null:
			s = Sprite2D.new()
			s.centered = false
			_made["mask"].add_child(s)
			_made[key] = s
		s.modulate = tint
		s.visible = true
		return s

	func _process(_dt: float) -> void:
		var c = m.cine if is_instance_valid(m) else null
		if c == null or m.dead or c.t >= OVER - 0.001:
			_clear()
			return
		m._sprite.visible = false
		# (the bar of his life over him, which he draws himself, put away while the scene has the screen: his pictures are his children's)
		if not c.waiting and not _barred:
			_barred = true
			m.mgr.hero.self_modulate.a = 0.0
		var t: float = c.t if not c.waiting else 0.0
		for k in _made:
			if k != "mask":
				_made[k].visible = false
		var P: Dictionary = QN.hall_of(m)
		if P.is_empty() or m.mgr.perils.stands == null:
			return
		var h = m.mgr.hero
		# (she is not in the hall: where the stage has her is only where he looks, square into the glass)
		if t >= ALONE and t < FULL:
			h.world = glass + into * OUT - along * ALONG
		m.world = glass + into * 1.0 if t >= FULL else glass - into * 0.5 - along * ALONG
		if t >= FULL:
			h.world = glass + into * 2.7 - along * 1.9
		var d := glass.x + glass.y
		if t >= CRACK:
			light(foot + Vector2(30, -40), 190, 0.95)
			for i in [0, 2, 4, 6, 8, 10]:
				var w: Vector2 = QN.pier_glass(F, i)[0]
				light(Iso.to_screen(w.x, w.y) + Vector2(0, -40), 120, 0.95)
		elif t >= THROUGH:
			light(foot + Vector2(30, -50), 230, 0.95)
		elif t > 0.0:
			light(foot + Vector2(20, -50), 130, 0.6)
		# HER GREAT GLASS: what is in it (cut to its glass), then its frame over that
		if P.get("fx_talk") != null and is_instance_valid(P["fx_talk"]):
			P["fx_talk"].visible = false
		var mask := stand("mask", "great_mask", glass, GREAT, d)
		mask.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		var o := mask.offset + GREAT
		# (made in the order they lie in: the glass, she behind him, he, her hand over him)
		if not _made.has("back"):
			for k in ["back", "rings", "into", "her", "his_light", "him", "hand"]:
				inside(k).visible = false
		var back := inside("back")
		back.texture = tex("great_cracked" if t >= CRACK else ("great_lit" if t >= THROUGH else "great_clear"))
		back.offset = mask.offset
		if t < THROUGH:
			if t >= SHOULDER:
				_in_glass("her", "shoulder", o, h)
			_himself(o, h)
			if t >= SHOULDER:
				_in_glass("hand", "shoulder_hand", o, h)
		elif t < FULL:
			var r := inside("rings")
			r.texture = tex("great_rings")
			r.offset = mask.offset
			var b := inside("into", Color(0.62, 0.62, 0.95))
			b.texture = tex("through_in")
			b.offset = o - HER
		stand("frame", "great_hole", glass, GREAT, d + 0.01)
		if t >= THROUGH and t < FULL:
			stand("out", "through_out", glass, HER, d + 0.02)
		if t >= FULL:
			stand("full", "full", glass + into * 1.0, HER, d + 1.0)
		if t >= CRACK:
			for i in 12:
				if int(QN.HALL_MIRRORS[i][2]) != 1:
					continue
				var w: Vector2 = QN.pier_glass(F, i)[0]
				stand("hall%d" % i, "hall_%d" % i, w, HALL, w.x + w.y)
				var s = P.get("fx_glass%d" % i)
				if s != null and is_instance_valid(s):
					s.visible = false

	## HIS OWN IMAGE: as far behind the glass as he is before it, turned as a mirror turns him, whichever hero he is and whatever he is doing. A
	## picture turned over left for right shows one who faces (x, y) as facing (y, x), his hands changed over: so the one that a mirror facing
	## +x shows of him is his picture facing (y, -x), turned over.
	func _himself(o: Vector2, h) -> void:
		# (his own cyan light, on the floor of the glass as it is on the hall's)
		var g := inside("his_light", Color(0.35, 0.9, 1.0, 0.5))
		g.texture = Glow.tex()
		g.material = Glow.added()
		g.scale = Vector2(120, 62) / g.texture.get_size()
		g.position = o + _image(h) - Vector2(60, 31)
		var face: Vector2 = h.face
		h.face = Vector2(face.y, -face.x)
		h._show()
		var s := inside("him", Color(0.86, 0.9, 1.08))
		var from: Sprite2D = h._sprite
		s.texture = from.texture
		s.offset = from.offset
		s.scale = from.scale * Vector2(-1, 1)
		s.position = o + _image(h)
		h.face = face
		h._show()

	## A hole in the hall's dark for the frame (look.gd spot: game pixels).
	func light(at: Vector2, r: float, a: float) -> void:
		m.mgr.main.look.spot(at / 2.0, r / 2.0, a)

	func _image(h) -> Vector2:
		var q: Vector2 = h.world - glass
		return Iso.to_screen(-q.x, q.y)

	## She in it, behind his image (src/art/glass_queen_entrance.ts SHOULDER_AT: her hand on its near shoulder).
	func _in_glass(key: String, name: String, o: Vector2, h) -> void:
		var s := inside(key, Color(1.36, 1.34, 1.4))
		s.texture = tex(name)
		s.offset = -HER
		s.position = o + _image(h) + Vector2(-7, -8)

	func _clear() -> void:
		for k in ["frame", "out", "full", "mask"] + range(12).map(func(i): return "hall%d" % i):
			if _made.has(k) and is_instance_valid(_made[k]):
				_made[k].queue_free()
		_made.clear()
		if is_instance_valid(m):
			if _barred and m.mgr != null and is_instance_valid(m.mgr.hero):
				m.mgr.hero.self_modulate.a = 1.0
			m._sprite.visible = true
			m.remove_meta("gqueen_scene")
		queue_free()
