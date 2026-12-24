## THE TINKERER ON THE CLASS CARDS AS A TURRET HERO (class_cards.gd, with heroes/tinkerer_turrets.gd TINK_TURRETS on): her words, her tap's
## picture, and what she does left standing: she holds a folded turret up to look at (where she had a vial), tosses it down beside her,
## it springs open and shoots, folds up again and hops back into her hand. Chosen, she runs, and a turret trots along beside her.
## Its pictures are cut out of her effects' sheet, which is let go of again: some thirty little ones.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Anew := preload("res://scripts/heroes/tinkerer_anew.gd")
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const RL := preload("res://scripts/heroes/tinkerer_rigs_look.gd")

## Her standing's frames (ten a second): her hand up from HOLD to TOSS, empty again from BARE; where her hand is meanwhile, over her foot,
## in her picture's own pixels.
const HOLD := 27
const TOSS := 34
const BARE := 37
const HAND := [Vector2(6, -33), Vector2(7, -41), Vector2(7, -51), Vector2(7, -52), Vector2(7, -50), Vector2(7, -52), Vector2(7, -50), Vector2(7, -50)]
## Where it stands beside her; how it goes, seconds: thrown, on the floor, opened; then a shot every EVERY; folding from BACK of her next
## loop, in her hand at its HOLD.
const AT := Vector2(25, -1)
const FLY := 0.4
const OPEN := 0.85
const EVERY := 0.9
const BACK := 2.1

var _pics := {}
var _t := 0.0
## (seconds since she tossed it; below 0, none)
var out := -1.0
var _was := -1


var _new := false


func _init() -> void:
	if load("res://scripts/heroes/tinkerer_roller.gd").now():
		_new = true
		_of_roller()
		return
	RL.irons()
	var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(Anew.file("tinkerer_fx.json")))
	var tex: Texture2D = load(Ink.path(Anew.file("tinkerer_fx-0.png")))
	var img: Image = Ink.image(tex) if Ink.listed(tex) else tex.get_image()
	if img.is_compressed():
		img.decompress()
	for s in [["tumble", 8], ["open", 15], ["shot", 11], ["stand", 1]]:
		for k in int(s[1]):
			var p: Array = d["pics"]["con:bombs:front:%s:%d" % [s[0], k]]
			_pics["%s:%d" % [s[0], k]] = [ImageTexture.create_from_image(img.get_region(Rect2i(int(p[0]), int(p[1]), int(p[2]), int(p[3])))), float(p[4]), float(p[5])]


## (HER NEW TURRETS, heroes/tinkerer_roller_look.gd: the bombs' one, by the same names)
func _of_roller() -> void:
	RL.irons()
	var d: Dictionary = load("res://scripts/heroes/tinkerer_roller_look.gd").pics_of("tinkerer_roller_turrets")
	var tex: Texture2D = load(Ink.path("res://assets/heroes_anew/tinkerer_roller_turrets-0.png"))
	var img: Image = Ink.image(tex) if Ink.listed(tex) else tex.get_image()
	if img.is_compressed():
		img.decompress()
	for s in [["tumble", 8, 8], ["open", 15, 8], ["shot", 11, 12], ["stand", 1, 1]]:
		for k in int(s[1]):
			var p: Array = d["pics"]["bombs:%s:%s:%d" % ["side" if s[0] == "tumble" else "front", s[0], floori(k * float(s[2]) / float(s[1]))]]
			_pics["%s:%d" % [s[0], k]] = [ImageTexture.create_from_image(img.get_region(Rect2i(int(p[0]), int(p[1]), int(p[2]), int(p[3])))), float(p[4]), float(p[5])]


## Her frame `lf` ([list, frame]) this step, as it is shown with a turret in her hand in place of the vial.
func step(dt: float, lf: Array) -> Array:
	_t += dt
	if out >= 0.0:
		out += dt
	if int(lf[0]) != 0:
		out = -1.0
		_was = -1
		return lf
	var f := int(lf[1])
	if f != _was:
		if f == TOSS + 1:
			out = 0.0
		elif f >= HOLD and f <= TOSS:
			out = -1.0
		_was = f
	# (the vial going back to her belt left out: her hand comes down empty)
	return [0, BARE] if f > TOSS and f < BARE else lf


func _pic(n: CanvasItem, key: String, at: Vector2, cut := -1.0, low := true) -> void:
	var p: Array = _pics[key]
	var tex: Texture2D = p[0]
	var r := Rect2(Vector2.ZERO, tex.get_size())
	if cut >= 0.0:
		var row := float(p[2]) - 9.0
		r = Rect2(0, row, r.size.x, r.size.y - row) if low else Rect2(0, 0, r.size.x, row)
	n.draw_texture_rect_region(tex, Rect2((at + r.position - Vector2(p[1], p[2])).round(), r.size), r)


## Drawn with her: `lf` her list and frame; `n` her node, her foot at its middle, two of its units to a picture's pixel.
func draw(n: Node2D, lf: Array) -> void:
	n.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var f := int(lf[1])
	if int(lf[0]) == 2:
		# (chosen: it trots along)
		var ph := _t * 15.0
		var foot := AT + Vector2(2, 0)
		var hop := absf(sin(ph)) * 3.0
		if _new:
			_pic(n, "stand:0", foot + Vector2(0, -hop * 2.0))
			n.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			return
		RL.legs(n, foot, foot + Vector2(0, -16.0 - hop), ph, Vector2(1, 0), 0.55)
		_pic(n, "stand:0", foot + Vector2(0, -7.0 - hop), 0.0, false)
	elif int(lf[0]) == 0:
		if f >= HOLD and f <= TOSS:
			_pic(n, "tumble:0", (HAND[f - HOLD] as Vector2) + Vector2(1, 5))
		elif out >= 0.0:
			var at := AT
			var key := "stand:0"
			var back := f / 10.0 - BACK if f < HOLD else -1.0
			if back >= 0.0:
				# (folding, and up into her hand)
				key = "open:%d" % clampi(14 - floori(back / 0.3 * 15.0), 0, 14)
				if back > 0.35:
					var u := clampf((back - 0.35) / 0.22, 0.0, 1.0)
					at = AT.lerp((HAND[0] as Vector2) + Vector2(1, 5), u) + Vector2(0, -14.0 * 4.0 * u * (1.0 - u))
					key = "tumble:%d" % (floori(_t * 24.0) % 8)
			elif out < FLY:
				var u := out / FLY
				at = (HAND[7] as Vector2).lerp(AT, u) + Vector2(0, -12.0 * 4.0 * u * (1.0 - u))
				key = "tumble:%d" % (floori(_t * 24.0) % 8)
			elif out < OPEN:
				key = "open:%d" % clampi(floori((out - FLY) / (OPEN - FLY) * 15.0), 0, 14)
			else:
				var s := fmod(out - OPEN, EVERY)
				if s < 11.0 / 30.0:
					key = "shot:%d" % clampi(floori(s * 30.0), 0, 10)
				_shot(n, s)
			_pic(n, key, at)
	n.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Its shot: her cyan at its mouth, and the little bomb away over the card's edge.
func _shot(n: Node2D, s: float) -> void:
	var m := AT + Vector2(10, -25)
	if s < 0.12:
		var r := 5.0 if s < 0.05 else 3.0
		n.draw_colored_polygon(PackedVector2Array([m + Vector2(-r, 0), m + Vector2(r * 0.4, -r * 1.6), m + Vector2(r * 1.8, -r), m + Vector2(r, r * 0.6)]), RL.CY[2])
		n.draw_colored_polygon(PackedVector2Array([m + Vector2(-r * 0.4, 0), m + Vector2(r * 0.3, -r), m + Vector2(r, -r * 0.5), m + Vector2(r * 0.4, r * 0.3)]), RL.CY[0])
	if s < 0.5:
		var p := (m + Vector2(46.0 * s, -70.0 * s + 120.0 * s * s)).round()
		n.draw_rect(Rect2(p - Vector2(2, 2), Vector2(5, 5)), RL.INK)
		n.draw_rect(Rect2(p - Vector2(1, 1), Vector2(3, 3)), RL.IRON[2])
		n.draw_rect(Rect2(p + Vector2(1, -3), Vector2(2, 2)), RL.CY[1])
