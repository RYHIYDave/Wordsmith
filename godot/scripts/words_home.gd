## THE WORDS FLY HOME (moment 7 of docs/gameplay/city_town_moments.md; main.gd CITY_MOMENTS_STAIR, off). His words, 3 Dec 2026:
## “I'd like to get some ideas for the city town and, like the prison town, have moments that interact with the town to move the
## story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it
## for the city town.”; his pick of the note's four, 4 Dec 2026: “Our 4 picks (Recommended)”.
##
## WHEN: the first time he is home in the camp after the Censor (floor 15) has fallen (`due`: the way to floor 16 his, `loot.words_home`
## not yet set), as he arrives, once the curtain is up. ONCE: `loot.words_home`, saved with the run (`wordsHome`, save.gd), set as it
## ends, with the hill stair's own (`loot.hill_stair`, city_stair.gd).
##
## WHAT HE SEES (about five seconds, his hands off him, the eye drawn back over the camp and home to him again after): the book of
## stolen words burst in the Censor's hall, and here the city getting its words back. Letters of light, the words' cyan (a friend's
## colour: they are the city's, given back), stream in over the roofs from up the hill; they pour down into the houses' windows and
## chimneys, a little flash as each goes in; a last flight of them swirls once round the wordsmith's ring, which flares (its light
## thrown out round it, its column over the slab), and the camp's bell rings by itself if the armourer has hung it (act2/quest1115.gd);
## then they sweep to the back of the yard and strike the hill stair's seal, which breaks and lets its chains fall (city_stair.gd,
## about two seconds). The three by the fire do not look up (his pick of 22 Oct 2026: “No, they keep to themselves”). One line as it
## ends: LINE. The letters are the ring's own (assets/town/ring_fx: its runes small and big, at their hottest), no new pictures.
## Checked and filmed: check_city_stair.gd (`--only=citystair`, `--film=1`).
extends Node2D

signal done

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const RFX := "res://assets/town/ring_fx"
const LINE := "The words are home. The Order's seal on the hill stair is broken."
const LINE_COLOR := Color("#b0f0dc")
const CYAN := Color("#7ff6ff")
const CYAN_DEEP := Color("#22d0e0")

## THE MOMENT'S BEATS (seconds from its start, the curtain up): the eye drawn over the camp; the letters into the houses (one every
## HOUSE_EVERY, each HOUSE_FLIGHT long); the ring's flight in, round it, its flare and the bell; the sweep to the seal; the seal's own
## film (city_stair.gd); the eye home again; his hands back.
const PAN := 0.8
const HOUSE_FROM := 0.45
const HOUSE_EVERY := 0.04
const HOUSE_FLIGHT := 1.15
const RING_FROM := 1.2
const RING_EVERY := 0.045
const RING_FLIGHT := 1.0
const RING_ROUND := 1.1
const FLARE_AT := 2.85
const SWEEP_FROM := 3.35
const SWEEP_EVERY := 0.018
const SWEEP_FLIGHT := 0.7
const HOLD := 0.45
const BACK := 0.7
## How many letters go into the houses; how many round the ring and on to the seal.
const HOUSE_N := 44
const RING_N := 14

var main
var hero
var town
var stair
## (the camp's things the letters go to: its ring's middle, the slab before him)
var ring_mid := Vector2(21.5, 28.5)
var t := -1.0
var wait := 0.0
var over := false
## (for the checks: whether the ring flared, the bell was rung, the seal struck; the most letters seen at once)
var flared := false
var rang := false
var struck_at := -1.0
var most := 0

var _tex: Texture2D
var _rfx := {}
var _letters: Array = []
var _glows: Node2D
var _lit: Array = []
var _house: Array = []
var _from := Vector2.ZERO
var _frame := Vector2.ZERO
var _was_lean := Vector2.ZERO
var _seal_done_at := -1.0


## Whether the moment is due as the camp is laid: the Censor has fallen (the way to floor 16 his) and the words have not yet flown home.
static func due(m) -> bool:
	return m.city_stair_on() and int(m.way_depth) >= 16 and not m.loot.words_home and int(m.endless) <= 0


func _ready() -> void:
	var d = JSON.parse_string(FileAccess.get_file_as_string(RFX + ".json"))
	_tex = load(RFX + ".png")
	for p in d["pics"]:
		_rfx[p["name"]] = p
	for i in HOUSE_N + RING_N + 8:
		var s := Sprite2D.new()
		s.texture = _tex
		s.region_enabled = true
		s.centered = false
		s.visible = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.z_index = 52
		add_child(s)
		_letters.append(s)
	_glows = Node2D.new()
	_glows.material = Glow.added()
	_glows.z_index = 51
	_glows.draw.connect(_draw_glows)
	add_child(_glows)
	for p in town.data.get("props", []):
		if str(p["kind"]) == "runeRing":
			ring_mid = Vector2(float(p["x"]), float(p["y"]))
	_house = _house_targets()


## Begun, `w` seconds from now (the curtain going up): his hands off him from now.
func play(w: float) -> void:
	wait = w
	t = 0.0
	hero.scene_pace = 0.0001
	hero.auto_dir = Vector2.ZERO
	_was_lean = hero.lean
	_from = Iso.to_screen(hero.world.x, hero.world.y)
	_frame = _frame_at()


## THE WINDOWS AND CHIMNEYS THE WORDS GO INTO: on the screen (Godot units), each a point on a house front of the camp's back row (its
## fronts along y = 14) or its left row (along x = 16), at its upper storey's windows or its lower's, and the two chimneys on the roofs
## (game/camp.ts CAMP_TOPS). Not the archway's stretch, nor the houses toward the eye (their fronts look away).
func _house_targets() -> Array:
	if stair != null and stair.anew != null:
		return stair.anew.house_targets()
	var out: Array = []
	var back := [17.2, 18.6, 20.1, 21.4, 22.8, 24.2, 25.6, 27.0, 31.0, 32.4, 33.8, 35.2]
	var left := [15.2, 16.6, 18.0, 23.6, 25.0, 26.4, 27.8, 29.2, 30.6]
	for i in back.size():
		out.append(Iso.to_screen(back[i], 14.0) - Vector2(0, 98.0 if i % 2 == 0 else 46.0))
	for i in left.size():
		out.append(Iso.to_screen(16.0, left[i]) - Vector2(0, 98.0 if i % 2 == 1 else 46.0))
	out.append(Iso.to_screen(23.6, 11.2) - Vector2(0, 205.0))
	out.append(Iso.to_screen(12.6, 27.4) - Vector2(0, 205.0))
	return out


## Where on the screen the eye is drawn back to: between the ring and the stair, a little above them.
func _frame_at() -> Vector2:
	var a := Iso.to_screen(ring_mid.x, ring_mid.y) - Vector2(0, 30)
	var b: Vector2 = stair.seal_at() if stair != null else Iso.to_screen(28.4, 14) - Vector2(0, 60)
	return (a + b) / 2.0 + Vector2(0, -24)


func _process(dt: float) -> void:
	if t < 0.0 or over:
		return
	if wait > 0.0:
		wait -= dt
		_from = Iso.to_screen(hero.world.x, hero.world.y)
		_frame = _frame_at()
		return
	t += dt
	hero.scene_pace = 0.0001
	_lit = []
	# THE EYE: drawn from him over the camp, held, and home again once the seal's film is done
	var end_t := (_seal_done_at + HOLD) if _seal_done_at >= 0.0 else INF
	var k := _ease(t / PAN) if t < end_t else 1.0 - _ease((t - end_t) / BACK)
	hero.lean = _was_lean + (_frame - _from) * k
	var shown := 0
	var li := 0
	# THE LETTERS INTO THE HOUSES: from up the hill (the screen's upper right), over the roofs, down into a window or a chimney
	var src := _frame + Vector2(760, -470)
	for i in HOUSE_N:
		var s0 := HOUSE_FROM + i * HOUSE_EVERY
		var u := (t - s0) / HOUSE_FLIGHT
		var to: Vector2 = _house[(i * 7) % _house.size()]
		var a := src + Vector2(_j(i, 1) * 260.0 - 130.0, _j(i, 2) * 160.0 - 80.0)
		var c := (a + to) / 2.0 + Vector2(_j(i, 3) * 120.0 - 60.0, -180.0 - _j(i, 4) * 120.0)
		if u >= 0.0 and u < 1.0:
			_letter(li, _bez(a, c, to, _ease_in(u)), i, 2 if i % 3 == 0 else 1, i % 3 == 0, 1.15, 1.0)
			shown += 1
		elif u >= 1.0 and u < 1.25:
			# (gone in: a little flash at the window)
			_lit.append([to, 24.0 + 40.0 * (u - 1.0), CYAN, 0.9 * (1.0 - (u - 1.0) / 0.25)])
			_letters[li].visible = false
		else:
			_letters[li].visible = false
		li += 1
	# THE LAST OF THEM ROUND THE RING, ITS FLARE, THE BELL; ON TO THE SEAL
	var ring_screen := Iso.to_screen(ring_mid.x, ring_mid.y)
	var seal: Vector2 = stair.seal_at() if stair != null else Iso.to_screen(28.4, 14)
	for i in RING_N:
		var s0 := RING_FROM + i * RING_EVERY
		var u := t - s0
		var ang := float(i) / RING_N * TAU + (t - RING_FROM) * (2.4 + 2.0 * _flare(t))
		var r := 1.35 + 0.25 * sin(t * 2.0 + i)
		var z := 16.0 + 14.0 * (0.5 + 0.5 * sin(t * 1.7 + i * 2.3))
		var round_at := ring_screen + Iso.to_screen(cos(ang) * r, sin(ang) * r) - Vector2(0, z * 2.0)
		var p := Vector2.INF
		if u >= 0.0 and u < RING_FLIGHT:
			var a := src + Vector2(_j(i, 5) * 200.0 - 100.0, _j(i, 6) * 100.0)
			var c := (a + round_at) / 2.0 + Vector2(-80.0, -220.0)
			p = _bez(a, c, round_at, _ease_in(u / RING_FLIGHT))
		elif u >= RING_FLIGHT and t < SWEEP_FROM + i * SWEEP_EVERY:
			p = round_at
		else:
			var w := (t - (SWEEP_FROM + i * SWEEP_EVERY)) / SWEEP_FLIGHT
			if w >= 0.0 and w < 1.0:
				var c := (round_at + seal) / 2.0 + Vector2(-40.0, -200.0 - _j(i, 7) * 60.0)
				p = _bez(round_at, c, seal + Vector2(_j(i, 8) * 10.0 - 5.0, _j(i, 9) * 10.0 - 5.0), _ease_in(w))
			elif w >= 1.0 and struck_at < 0.0 and stair != null:
				struck_at = t
				stair.break_seal()
		if p != Vector2.INF:
			_letter(li, p, 50 + i, 2, i % 3 == 0, 1.1, 1.0)
			shown += 1
		else:
			_letters[li].visible = false
		li += 1
	# (the ring's flare: its light thrown out round it, a burst over the slab; the bell rung by itself)
	var fl := _flare(t)
	if fl > 0.0:
		_lit.append([ring_screen - Vector2(0, 20), 60.0 + 110.0 * (1.0 - fl), CYAN_DEEP, 0.75 * fl])
		_lit.append([ring_screen - Vector2(0, 28), 34.0, Color.WHITE, 0.5 * fl * fl])
	if t >= FLARE_AT and not flared:
		flared = true
		main.sfx.play("ring_power", linear_to_db(0.7))
		var q = main.get("quest1115")
		if q != null and q.has_method("ring_by_itself"):
			rang = q.ring_by_itself()
	for i in range(li, _letters.size()):
		_letters[i].visible = false
	most = maxi(most, shown)
	# THE END: the seal's film done (city_stair.gd), held, the eye home, his hands back
	if _seal_done_at < 0.0 and stair != null and stair.state == "open" and struck_at >= 0.0:
		_seal_done_at = t
	if stair == null and t > SWEEP_FROM + 2.0:
		_seal_done_at = t
	if _seal_done_at >= 0.0 and t >= end_t + BACK:
		_finish()
	_glows.queue_redraw()


func _finish() -> void:
	over = true
	hero.lean = _was_lean
	hero.scene_pace = 0.0
	main.loot.words_home = true
	main.loot.say(LINE, LINE_COLOR)
	for s in _letters:
		s.visible = false
	_lit = []
	_glows.queue_redraw()
	main.save_now()
	done.emit()


## How hard the ring flares at time `tt`: up as the letters come round, at its height at FLARE_AT, gone 0.9 s after.
func _flare(tt: float) -> float:
	if tt < FLARE_AT - 0.3:
		return 0.0
	if tt < FLARE_AT:
		return (tt - (FLARE_AT - 0.3)) / 0.3
	return maxf(0.0, 1.0 - (tt - FLARE_AT) / 0.9)


## Letter `i` of the sprites at the screen point `p`: the ring's rune `k` (small, or big), at heat `h`, scaled `sc`; its glow.
func _letter(i: int, p: Vector2, k: int, h: int, big: bool, sc: float, a: float) -> void:
	var s: Sprite2D = _letters[i]
	var name := "%s %d %d" % ["big" if big else "letter", h, posmod(k, 8)]
	var q: Dictionary = _rfx.get(name, {})
	if q.is_empty():
		s.visible = false
		return
	s.visible = true
	s.region_rect = Rect2(q["x"], q["y"], q["w"], q["h"])
	s.offset = -Vector2(float(q["ax"]), float(q["ay"]) / 2.0)
	s.scale = Vector2(sc, sc) * 2.0
	s.position = p
	s.modulate.a = a
	_lit.append([p, 22.0 if big else 15.0, CYAN_DEEP, 0.55])


func _draw_glows() -> void:
	for l in _lit:
		var c: Vector2 = l[0]
		var r: float = l[1]
		var col: Color = l[2]
		col.a = clampf(float(l[3]), 0.0, 1.0)
		_glows.draw_texture_rect(Glow.tex(), Rect2(c.x - r, c.y - r * 0.8, r * 2.0, r * 1.6), false, col)


func _bez(a: Vector2, c: Vector2, b: Vector2, u: float) -> Vector2:
	var v := 1.0 - u
	return a * v * v + c * 2.0 * v * u + b * u * u


func _ease(u: float) -> float:
	var k := clampf(u, 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


func _ease_in(u: float) -> float:
	var k := clampf(u, 0.0, 1.0)
	return k * (0.6 + 0.4 * k)


## A fixed jitter for letter `i`, 0..1.
func _j(i: int, n: int) -> float:
	return fposmod(sin(float(i) * 12.9898 + float(n) * 78.233) * 43758.5453, 1.0)
