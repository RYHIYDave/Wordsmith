## FLOOR 4'S DIGGERS' BREACH, ITS LOOK (docs/gameplay/cell_row_and_diggers_breach.md, 2c to 2f), BEHIND THE SWITCH BREACH_LOOK, OFF:
## pictures first; nothing of floor 4 lays it until he has seen it and said yes. Its pieces are baked by tools/godot_bake_breach.ts
## (assets/breach/place.json, art/diggers_breach.ts), its two figures by tools/godot_bake_breach_figs.ts (assets/monsters/breachdead.*,
## breachfm.*, art/diggers_breach_figs.ts; their lists in assets/breach/lists.json).
##
## What is here is what Art draws, laid in A TEST ROOM (`lay`) the check lays and films (--only=breach, check_breach.gd): the host
## room of the chapel with the breach in its north wall; the drift's first leg (its timber sets, the rails down it); the pass-by and
## its tools; the drift's second leg, turned; the gallery with the cut, the heap, the shaft, the cart on the rails' end, the miners'
## strongbox and their tally. Its moments as the plan has them, played by its figures as puppets (no rules of the game's monsters:
## the game's own for them are Build's to make, 2i):
##   THE PULSE (`pulse`): the breach's rock lit pink burning to gold from within, its rim lit, a glow on the chapel's floor before it:
##     up in 0.3 s, down over a second.
##   THE TIDE (`tide_out`): one of the tide's dead, white with bone dust, stumbling out through the breach, a hand on its prop.
##   THE GRIT: as he passes a set, grit runs from its cap (four frames).
##   THE SHAFT: its rope swaying and its drum creaking; now and then a stone rattling down it.
##   AT THE HEAP (`at_heap`): the lesser fleshmancer kneading his fire, a drop of it let fall, the heap answering with a slip of bones.
##   THE RAISING FROM THE HEAP (`raise_from_heap`): his claws thrown at the heap, his fire poured down onto it at 0.8 s, the heap
##     shaking, and ONE OSSUARY GOLEM hauled up out of its foot (4 Dec 2026, his words: “Isn't there a bigger ossuary golem type guy
##     we can put there?  Two skeletons isn't really substantial”; art/breach_golem.ts): the mound of bones heaving from 0.8 s, its
##     hand clawing out of it at the shriek (1.1 s, the breach pulsing with it), skull and shoulders, the heap's bones flying in onto
##     it and binding under the fleshmancer's fire, the heap a step smaller; standing at 2.05 s, shaking off its dust, done at 2.8 s;
##     then it comes for the hero, with the game's golem's life and moves (GOLEM: its swing and its hurl, `golem_swing`,
##     `golem_throw`). The tide's small dead still stumble out of the breach itself (`tide_out`).
##   THE SLIDE (`slide`): arms flung up and held 0.9 s; the heap's face cracking pink-gold; the fan marked on the floor from the
##     heap's foot, 100 degrees and 5 tiles, its edge and arc bright from the first frame, its inside filling outward, dim; then the
##     strike: the wave of bones over the fan in three frames, skulls rolling on past its edge, the dust, the screen's kick and the
##     tenth of a second's freeze, whoever stands in it thrown back 1.2 tiles; the heap a step smaller; the SCREE left for 4 s,
##     fading in its last second.
##   THE FALL (`fall`): his death; his dead fall where they stand; the heap stills and its fire dies; a puff of bone dust rolls out
##     of the breach's mouth into the host room and its glow is gone for good; the miners' strongbox opens.
##   THE DARK: the mine is unlit but by the miners' lanterns (an honest orange), the chapel's candles and his fire on the heap.
##
## ON THE FLOOR ITSELF (`lay_floor`: floor 4 laid longer, floor4v3, main.gd LONGER 4, its own switch, off; the plan's card 8 and 2d):
## the breach is carved by the floor's map-maker into the north wall of a room of the main way (src/game/diggers_breach_way.ts;
## layout.json `breach`), its shape the test room's tile for tile, `o` the host room's corner as the test room has it. What the floor's
## look stands on its tiles gives way to its own pictures (look.gd hide_tiles), each of them drawn once its tile has been seen; its
## lights are cut in the floor's own dark. Its monsters are the game's: its watch (four dagger cultists at the pass-by), and the lesser
## fleshmancer (the minifm, drawn as `breachfm`) with his four daggers at the heap, by his rules at the breach (minifm.gd `breach`):
##   HIS RAISING FROM THE HEAP (`heap_raise`): one Ossuary Golem (the game's golem, drawn as `breachgolem`, his pack's, worth
##     nothing) hauled up out of the heap's foot by its own clip, while no golem of his stands.
##   THE SLIDE (`slide_wind`, `slide_strike`): the fan marked; its strike, 0.9 of his blow to the hero in it, thrown back 1.2 tiles;
##     the scree 4 s, 30% slower to cross.
##   THE TIDE (`_step_tide`): from the breach's mouth first in his sight, or he within 24 tiles of it by the floor's ways: every 8 s
##     the breach pulses and one of the tide's dead (the floor's skeleton, drawn as `breachdead`, his pack's, worth nothing) stumbles
##     out of it a second later and comes for him by the floor's ways; never more than 3 standing; paused while he is more than 40
##     tiles from it by the floor's ways, or in the boss's hall.
##   THE FALL: as he falls everything he raised falls (fleshmancer.gd fall_with, and his golem); the heap stills and its fire dies,
##     the breach goes dark with its puff, and the miners' strongbox (a chest of the floor's, held shut till then) opens: a vault's
##     chest's gear and gold.
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const CultAnew := preload("res://scripts/cult_anew.gd")
const FloorMap := preload("res://scripts/floor_map.gd")

## THE SWITCH: on at his yes to the pictures (4 Dec 2026: “Yes, put it in (Recommended)”), with floor 4's own (main.gd LONGER 4): floor 4
## laid longer is floor4v3, and the breach is laid on it (`lay_floor`).
const BREACH_LOOK := true
const DIR := "res://assets/breach/"
const FIGS := "res://assets/monsters"
const FLAME1 := Color("#c02a6a")
const FLAME2 := Color("#ff4f8a")
const FLAME3 := Color("#ffb070")
const DARK := Color("#05040c")
const DARK_A := 0.8
const MOST_LIGHTS := 48
## THE PULSE: up in 0.3 s, down over a second
const PULSE_UP := 0.3
const PULSE_DOWN := 1.0
## THE SLIDE (2d beat 6): its wind-up, the blow's freeze, the knock, the scree's 4 s and its last second's fading
const SLIDE_MARK := 0.9
const SLIDE_FREEZE := 0.1
const SLIDE_KNOCK := 1.2
const SCREE_LONG := 4.0
const SCREE_FADE := 1.0
## THE HEAP: its shake, 0.6 s; the raised dead 0.16 s apart, 1.4 s each coming up
const SHAKE_LONG := 0.6
const RAISE_APART := 0.16
const TIDE_PACE := 3.0
## THE GOLEM HE RAISES (the game's Ossuary Golem: game/defs.ts MONSTERS.golem, life 100, 1.3 tiles a second; its moves, the
## swing and the hurl, game/defs.ts MONSTER_MOVES golemHurl, as their pictures play them: art/action_f4_fx.ts SWING, HURL): where it
## comes up (the heap's foot, tiles from the room's corner), when in his raising (his fire poured), the heap a step smaller when
## (seconds into its rise), its shadow's size
const GOLEM := {"life": 100.0, "pace": 1.3, "moves": {"swing": "attack", "throw": "throw"}, "hurlHit": 43.0 / 30.0, "swingHit": 26.0 / 30.0}
const GOLEM_AT := Vector2(-13.4, -17.2)
const GOLEM_FROM := 0.8
const GOLEM_SHRINK := 0.72
const GOLEM_SHADOW := 19.0
## (the lists that loop)
const LOOPS := ["idle", "walk", "atHeap", "hurled"]

var M
var hero
var map: FloorMap
var data := {}
var sheets: Array[Texture2D] = []
var lists := {}
var fm_art: BakedFigure
var dead_art: BakedFigure
var golem_art: BakedFigure
var dagger_art: BakedFigure
var o := Vector2i.ZERO
var floor_node: Node2D
var stands: Node2D
var dark: ColorRect
var glow: ColorRect
var air: Node2D
var floor_at := {}
var lit: Array = []  # [screen point (picture px), r (picture px), a, color, flicker]
var anims: Array = []  # {node, keys, fps, phase}
var puppets: Array = []
var later: Array = []  # [at, Callable]
var t := 0.0
var rules := true

## THE BREACH: its strips dark and lit, its lantern's frame, the pulse, gone dark
var breach_dark: Array = []
var breach_lit: Array = []
var breach_at := Vector2.ZERO
var breach_mouth := Vector2.ZERO
var pulse_t := -99.0
var gone_dark := false
var puff_node: Sprite2D
var puff_t := -99.0
## THE HEAP, its overlays, his fire on it
var heap_node: Sprite2D
var cracks_node: Sprite2D
var fire_node: Sprite2D
var heap_sz := 0
var shake_t := -99.0
var slip_t := -99.0
var fire_from := -99.0
var fire_to := -99.0
var cracks_t := -99.0
var heap_glow := 1.0
var heap_still := false
## THE SLIDE: its mark, its wave, its roll, its dust, the scree
var sl := {}
var wave_node: Sprite2D
var roll_node: Sprite2D
var dust_node: Sprite2D
var scree_node: Sprite2D
var scree_t := -99.0
var freeze_to := -99.0
var kick_t := -99.0
## THE SETS: [{nodes (strips), keys per frame, line point, along_x, t}]
var sets: Array = []
## THE SHAFT'S STONE, THE STRONGBOX
var stone_node: Sprite2D
var stone_t := -99.0
var box_node: Sprite2D
var box_t := -99.0
var fm = null
var raised: Array = []
## ON THE FLOOR (lay_floor): the layout's `breach`; the host room's tiles (from `o`); the lesser fleshmancer (a monster of the game's)
## and his golem; the tide standing; when the next of it comes; whether it has begun; how far each tile is from the breach's mouth by
## the floor's ways (tiles); the strongbox (the floor's chest); his fall
var on_floor := false
var B := {}
var host_at := {}
var fm_m = null
var golems: Array = []
var tide: Array = []
var tide_on := false
var tide_t := 0.0
var mouth_dist := PackedInt32Array()
var box_prop := {}
var fell := false
var hidden_n := 0
const TIDE := {"every": 8.0, "most": 3, "begin": 24, "pause": 40, "out": 1.0, "pace": 0.9}
const SCREE_SLOW := 0.3
## (what the golem has hurled, in the air: {p, from, to, t0, fly, arc, z0, z1}; its bursts: {node, t0})
var flying: Array = []
var bursts: Array = []
var _at_heap_last := -1.0


# =================================================================================================
# THE PICTURES

func load_art() -> void:
	data = JSON.parse_string(FileAccess.get_file_as_string(DIR + "place.json"))
	for s in data["sheets"]:
		sheets.append(_tex(DIR + s))
	lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "lists.json"))
	fm_art = BakedFigure.new(FIGS, "breachfm", lists)
	dead_art = BakedFigure.new(FIGS, "breachdead", lists)
	golem_art = BakedFigure.new(FIGS, "breachgolem", lists)
	var ml: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(FIGS + "/lists.json"))
	dagger_art = BakedFigure.new(FIGS, "dagger", ml)


static func _tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		return load(path)
	var img := Image.load_from_file(ProjectSettings.globalize_path(path))
	return ImageTexture.create_from_image(img)


func has_pic(key: String) -> bool:
	return data["pics"].has(key)


func pic(key: String) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.set_meta("dy", 0.0)
	set_pic(s, key)
	return s


func set_pic(s: Sprite2D, key: String) -> void:
	var q: Array = data["pics"][key]
	s.texture = sheets[int(q[0])]
	s.region_rect = Rect2(q[1], q[2], q[3], q[4])
	s.offset = Vector2(-float(q[5]), -float(q[6]) + float(s.get_meta("dy")))
	s.set_meta("key", key)


## A picture stood among the figures: its anchor at the screen point `at` (picture px), sorted at depth `d` (tiles).
func stand(key: String, at: Vector2, d: float) -> Sprite2D:
	var s := pic(key)
	s.set_meta("dy", at.y - d * Iso.HH)
	s.position = Vector2(at.x, d * Iso.HH)
	s.set_meta("breach", true)
	s.set_meta("anchor", at)
	set_pic(s, key)
	stands.add_child(s)
	return s


func lie(key: String, at: Vector2) -> Sprite2D:
	var s := pic(key)
	s.position = at
	floor_node.add_child(s)
	return s


## A thing standing along a line, laid as its strips ([key, du]: tools/godot_bake_breach.ts), its anchor at the world point `w`,
## each strip sorted where its part of the line is (`along_x`: the line runs along x; else along y), `back` tiles behind it.
func stand_strips(list: Array, w: Vector2, along_x: bool, back: float) -> Array:
	var out: Array = []
	var at := scr(w.x, w.y)
	for q in list:
		var du := float(q[1])
		out.append(stand(q[0], at, w.x + w.y + (du if along_x else -du) - back))
	return out


## The lights a picture gives off (the bake's, game pixels from its anchor), at its anchor's screen point.
func lights_of(key: String, at: Vector2, flicker := 0.0) -> void:
	for l in data["lights"].get(key, []):
		lit.append([at + Vector2(float(l[0]), float(l[1])) * 2.0, float(l[2]) * 2.0, float(l[3]), Color(l[4]), flicker])


static func scr(x: float, y: float) -> Vector2:
	return Iso.to_screen(x, y)


func w(x: float, y: float) -> Vector2:
	return Vector2(o) + Vector2(x, y)


# =================================================================================================
# THE TEST ROOM: laid at tile `at` of the floor's map (in rock), the floor carved for him to walk on

## Its rooms, in tiles from its corner (x, y, w, h); the plan's (2c), the drift turned at the pass-by.
const HOST := Rect2i(0, 0, 11, 8)
const BREACH_TILES := Rect2i(4, -1, 3, 1)
const DRIFT1 := Rect2i(4, -10, 3, 9)
const PASSBY := Rect2i(3, -15, 5, 5)
const DRIFT2 := Rect2i(-5, -13, 8, 3)
const GALLERY := Rect2i(-20, -19, 15, 11)
## The cut: five tiles of the gallery's north wall; the heap under it (3 by 2), its foot where the fan starts; the shaft in the corner
const CUT_X0 := -15
const CUT_Y := -20
const HEAP_AT := Vector2(-14, -19)
const FAN_APEX := Vector2(-12.5, -17)
const SHAFT_AT := Vector2(-19, -19)
## The sets: along the drift's first leg (on its west wall, the cap across along x), along its second (on its north wall, along y)
const SETS1 := [-3, -6, -9]
const SETS2 := [-4, -1, 2]
const SPLIT1 := -6


func lay(main, at: Vector2i) -> void:
	M = main
	hero = M.hero
	map = M.map
	o = at
	stands = M.look.stands if M.look != null else M._place
	floor_node = Node2D.new()
	floor_node.name = "BreachFloor"
	M._place.add_child(floor_node)
	if M.look != null:
		M._place.move_child(floor_node, M.look.floor_layer.get_index() + 1)
	for r in [HOST, BREACH_TILES, DRIFT1, PASSBY, DRIFT2, GALLERY]:
		for y in range(r.position.y, r.end.y):
			for x in range(r.position.x, r.end.x):
				floor_at[Vector2i(x, y)] = true
	for k in floor_at:
		_carve(k, not _under_heap(k))
	_lay_floors()
	_lay_rails()
	_lay_walls()
	_lay_breach()
	_lay_cut()
	_lay_heap()
	_lay_sets()
	_lay_pieces()
	_lay_dark()


func _under_heap(k: Vector2i) -> bool:
	return k.x >= int(HEAP_AT.x) and k.x < int(HEAP_AT.x) + 3 and k.y >= int(HEAP_AT.y) and k.y < int(HEAP_AT.y) + 2 \
		or k.x >= int(SHAFT_AT.x) and k.x < int(SHAFT_AT.x) + 2 and k.y >= int(SHAFT_AT.y) and k.y < int(SHAFT_AT.y) + 2


func _carve(k: Vector2i, open: bool) -> void:
	var tx := o.x + k.x
	var ty := o.y + k.y
	if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
		return
	var i := ty * map.w + tx
	map.tiles[i] = FloorMap.FLOOR
	map.carved(tx, ty)
	map.walk[i] = 1 if open else 0
	if i < map.cut.size():
		map.cut[i] = 0
	if i < map.height.size():
		map.height[i] = 0
	if i < map.step.size():
		var bits := 0
		for q in [[Vector2i(1, 0), 1], [Vector2i(-1, 0), 2], [Vector2i(0, 1), 4], [Vector2i(0, -1), 8]]:
			if floor_at.has(k + q[0]):
				bits |= int(q[1])
		map.step[i] = bits


func _floor_kind(k: Vector2i) -> String:
	var h := _hash(k.x, k.y, 3)
	if HOST.has_point(k):
		return "spill" if k.y == 0 and k.x >= 4 and k.x <= 6 else "flags"
	if BREACH_TILES.has_point(k):
		return "spill"
	if GALLERY.has_point(k):
		# (bone dust thickening toward the heap until the floor is white at its foot; raked earth and spilled ore beyond)
		# (raked earth, ore spilled over it here and there: one painting over the whole gallery, so that no tile's edge shows)
		return "ore"
	return "earth" if h > 0.78 else "drift"


func _lay_floors() -> void:
	for k in floor_at:
		var at := scr(o.x + k.x, o.y + k.y)
		# (the gallery: the bone dust round the heap one field, the earth round it laid by tile from the heap's corner to meet it)
		if GALLERY.has_point(k):
			var rel: Vector2i = k - Vector2i(HEAP_AT)
			var fk := "%d,%d" % [rel.x, rel.y]
			if data["field"]["x"].has(fk):
				lie(data["field"]["x"][fk], at)
				continue
			var gl: Array = data["floors"][_floor_kind(k)]
			lie(gl[posmod(rel.x, 4) * 4 + posmod(rel.y, 4)], at)
			continue
		var list: Array = data["floors"][_floor_kind(k)]
		lie(list[posmod(k.x + o.x, 4) * 4 + posmod(k.y + o.y, 4)], at)


## THE RAILS: up the drift's first leg at x 5, round the bend at the pass-by, along the second leg at y -12 into the gallery to
## their end-stop, the cart on their end.
func _lay_rails() -> void:
	var R: Dictionary = data["rails"]
	for y in range(-11, 0):
		lie(R["y"], scr(o.x + 5, o.y + y))
	lie(R["bend"], scr(o.x + 5, o.y - 12))
	for x in range(-8, 5):
		lie(R["x"], scr(o.x + x, o.y - 12))
	lie(R["endX"], scr(o.x - 9, o.y - 12))


## The bays of the rock walls, by tile and face: [kind, which of a run's four tiles].
func _bay(k: Vector2i, along_x: bool) -> String:
	var h := _hash(k.x, k.y, 9 if along_x else 11)
	var plain := "rock1" if h < 0.3 else ("rock2" if h > 0.78 else "rock0")
	if not along_x and k.x == DRIFT1.position.x - 1 and DRIFT1.has_point(Vector2i(k.x + 1, k.y)):
		if k.y in SETS1:
			return "postSplit" if k.y == SPLIT1 else "post"
		return {-8: "lantern", -5: "hook", -2: "rock1"}.get(k.y, plain)
	if along_x and k.y == DRIFT2.position.y - 1 and DRIFT2.has_point(Vector2i(k.x, k.y + 1)) and not PASSBY.has_point(Vector2i(k.x, k.y + 2)):
		if k.x in SETS2:
			return "post"
		return {-2: "lantern", 0: "hook"}.get(k.x, plain)
	if along_x and k.y == PASSBY.position.y - 1:
		return {4: "rack", 6: "lantern"}.get(k.x, plain)
	if along_x and k.y == GALLERY.position.y - 1:
		return {-17: "tally", -18: "hook", -8: "lantern", -10: "rock2", -9: "rock2"}.get(k.x, plain)
	if not along_x and k.x == GALLERY.position.x - 1:
		return {-14: "lantern", -11: "rock2"}.get(k.y, plain)
	return plain


## Whether a tile (from `o`) is floor for the walls round it: the breach's, and on the floor the host room's too.
func _fl(k: Vector2i) -> bool:
	return floor_at.has(k) or host_at.has(k)


func _lay_walls() -> void:
	var seen := {}
	for k in floor_at:
		for n in [Vector2i(k.x, k.y - 1), Vector2i(k.x - 1, k.y)]:
			if not floor_at.has(n):
				seen[n] = true
	for k in seen:
		var x_face: bool = _fl(Vector2i(k.x, k.y + 1))
		var y_face: bool = _fl(Vector2i(k.x + 1, k.y))
		# (the breach stands in its three tiles and paints its own jamb; the cut stands in its five)
		if k.y == BREACH_TILES.position.y and k.x == BREACH_TILES.position.x - 1:
			y_face = false
		if k.y == CUT_Y and k.x >= CUT_X0 and k.x < CUT_X0 + 5:
			x_face = false
		var top := scr(o.x + k.x, o.y + k.y)
		var d := float(o.x + k.x + o.y + k.y + 1)
		for face in [true, false]:
			if (face and not x_face) or (not face and not y_face):
				continue
			var onto := Vector2i(k.x, k.y + 1) if face else Vector2i(k.x + 1, k.y)
			var along: int = k.x if face else k.y
			var keys: Array
			if (host_at.has(onto) if on_floor else HOST.has_point(onto)):
				keys = data["walls"]["chapel"]["x" if face else "y"][posmod(along, 4)]
			else:
				keys = data["walls"][_bay(k, face)]["x" if face else "y"][posmod(along + (o.x if face else o.y), 4)]
			var s := stand(keys[0], top, d)
			if keys.size() > 1:
				anims.append({"node": s, "keys": keys, "fps": 8.0, "phase": _hash(k.x, k.y, 5) * 3.0})
			lights_of(keys[0], top, 0.08)


## THE BREACH: three tiles of the host room's north wall, its face on y = 0 from x 4 to 7; dark, and lit at the pulse's height over
## it (shown as much as the pulse is up); its lantern's four frames.
var bare := false
func _lay_breach() -> void:
	var B: Dictionary = data["breach"]["x"]
	breach_at = w(BREACH_TILES.position.x + 1.5, BREACH_TILES.position.y + 1)
	for f in 4:
		if bare:
			breach_dark.append([])
			breach_lit.append([])
			continue
		breach_dark.append(stand_strips(B["dark"][f], breach_at, true, 0.3))
		breach_lit.append(stand_strips(B["lit"][f], breach_at, true, 0.29))
	var a := scr(breach_at.x, breach_at.y)
	breach_mouth = a + Vector2(float(B["mouth"][0]), float(B["mouth"][1]))
	for l in B["lights"][0] if not bare else []:
		lit.append([a + Vector2(float(l[0]), float(l[1])) * 2.0, float(l[2]) * 2.0, float(l[3]), Color(l[4]), 0.1])
	puff_node = stand(B["puff"][0], a, breach_at.x + breach_at.y + 0.6)
	puff_node.visible = false


func _lay_cut() -> void:
	stand_strips(data["cut"]["x"], w(CUT_X0 + 2.5, CUT_Y + 1), true, 0.3)


func _lay_heap() -> void:
	var at := w(HEAP_AT.x, HEAP_AT.y)
	var a := scr(at.x, at.y)
	var H: Dictionary = data["heap"]["x"]
	heap_node = stand(H["still"][0][0], a, at.x + at.y + 1.0)
	cracks_node = stand(H["cracks"][0][0], a, at.x + at.y + 1.01)
	cracks_node.visible = false
	fire_node = stand(H["fire"][0][0], a, at.x + at.y + 1.02)
	fire_node.visible = false
	var S: Dictionary = data["slide"]["x"]
	var ap := w(FAN_APEX.x, FAN_APEX.y)
	scree_node = lie(S["scree"], a)
	scree_node.visible = false
	wave_node = stand(S["wave"][0], a, ap.x + ap.y + 2.0)
	wave_node.visible = false
	roll_node = stand(S["roll"][0], a, ap.x + ap.y + 2.0)
	roll_node.visible = false
	dust_node = stand(data["breach"]["x"]["puff"][0], scr(ap.x, ap.y), ap.x + ap.y + 2.5)
	dust_node.visible = false


## THE SETS: a post in the wall's bay (the wall's own picture), the cap across the drift from it, the far post against its far side.
func _lay_sets() -> void:
	for y in SETS1:
		_lay_set(w(DRIFT1.position.x, y + 0.5), true, y == SPLIT1, w(DRIFT1.end.x - 0.15, y + 0.5))
	for x in SETS2:
		_lay_set(w(x + 0.5, DRIFT2.position.y), false, false, w(x + 0.5, DRIFT2.end.y - 0.15))


func _lay_set(at: Vector2, along_x: bool, split: bool, far: Vector2) -> void:
	var S: Dictionary = data["sets"]["x" if along_x else "y"]
	var frames: Array = S["split" if split else "cap"]
	var per: Array = []
	for f in frames.size():
		var nodes := stand_strips(frames[f], at, along_x, 0.05)
		for n in nodes:
			n.visible = f == 0
		per.append(nodes)
	stand(S["postSplit" if split else "post"], scr(far.x, far.y), far.x + far.y)
	sets.append({"frames": per, "at": at, "along_x": along_x, "t": -99.0, "shown": 0})


func _lay_pieces() -> void:
	# THE GALLERY: the shaft and its windlass in the corner, the cart on the rails' end, the miners' strongbox by the west wall
	if not bare:
		_piece("shaft", SHAFT_AT, false)
	var sa := w(SHAFT_AT.x, SHAFT_AT.y)
	stone_node = stand(data["pieces"]["shaft stone"]["frames"][0], scr(sa.x, sa.y), sa.x + sa.y + 2.05)
	stone_node.visible = false
	if not bare:
		_piece("cart x", Vector2(-7.5, -11.5), true)
	box_node = _piece("strongbox y", Vector2(-19.45, -11.5), true)
	if bare:
		# (what stays of its own pictures, lifted into the lanterns' light)
		for n in [box_node, heap_node, cracks_node, stone_node]:
			n.modulate = Color(1.45, 1.36, 1.28)
		return
	# THE PASS-BY'S TOOLS: (its rack and its lantern are its wall's) sacks, the water barrel, a dropped helmet, a pick; the fallen set
	_piece("sacks", Vector2(6.7, -14.4), true)
	_piece("water barrel", Vector2(7.45, -12.7), true)
	_piece("helmet", Vector2(6.4, -11.4), true)
	_piece("pick", Vector2(3.8, -11.6), true)
	_piece("fallen set", Vector2(3.0, -15.0), false)
	# THE HOST ROOM: the rock spilled either side of the way (never on its three tiles), the chapel's candles on its floor
	_piece("rubble x", Vector2(2.9, 0.02), true)
	_piece("rubble x", Vector2(8.15, 0.02), true)
	if not on_floor:
		_piece("candles", Vector2(1.6, 1.8), true)
		_piece("candles", Vector2(9.4, 1.5), true)



## A piece, its anchor at the floor point `at` (tiles from the room's corner); `centre`: anchored at its middle (sorted there),
## else at its footprint's top vertex (sorted by its `d`).
func _piece(name: String, at: Vector2, centre: bool) -> Sprite2D:
	var p: Dictionary = data["pieces"][name]
	var ww := Vector2(o) + at
	var a := scr(ww.x, ww.y)
	var d: float = ww.x + ww.y + (0.05 if centre else float(p["d"]))
	var keys: Array = p["frames"]
	var s := stand(keys[0], a, d)
	if keys.size() > 1 and float(p["fps"]) > 0.0 and not name.begins_with("strongbox"):
		anims.append({"node": s, "keys": keys, "fps": float(p["fps"]), "phase": _hash(int(at.x), int(at.y), 6)})
	lights_of(keys[0], a, 0.1)
	return s


# =================================================================================================
# THE FIGURES, AS PUPPETS

class Puppet extends Node2D:
	var art
	var world := Vector2.ZERO
	var face := Vector2(1, 0)
	var list := "idle"
	var at := 0.0
	var once := false
	var spr := Sprite2D.new()
	var lights: Array = []
	var shadow := 10.0
	var what := ""
	var state := "stand"
	var way: Array = []
	var pace := 3.0
	var after := ""
	## (the golem: its life, its moves (move -> its list), how high off the floor it is drawn (a thing flying, picture px))
	var life := 0.0
	var max_life := 0.0
	var moves := {}
	var lift := 0.0
	var walk_pace := 0.0

	func _init(a, ww: Vector2, f: Vector2) -> void:
		art = a
		world = ww
		face = f
		spr.centered = false
		add_child(spr)

	func play(l: String, keep := false) -> void:
		if list == l and keep:
			return
		list = l
		at = 0.0
		once = not (l in LOOPS)

	func done() -> bool:
		return once and at >= art.length(list)

	func show_now() -> void:
		position = Iso.to_screen(world.x, world.y) - Vector2(0, lift)
		var n: int = art.count(0, list)
		if n == 0:
			return
		var i := int(at * art.fps(list))
		i = i % n if not once else mini(i, n - 1)
		var f: Dictionary = {}
		# (THE CULT ANEW, behind cult_anew.gd CULT_ANEW: the tide's knife men its own)
		if CultAnew.stands_in(art.name):
			var got := CultAnew.picture(art, int(get_instance_id() % 9973), face, list, at)
			if got.is_empty():
				return
			f = got["f"]
			spr.material = got["mat"]
			spr.texture = f["tex"]
		else:
			f = art.frame(face.x, face.y, list, i)
		Ink.wear(spr, f["tex"])
		spr.offset = f["offset"]
		spr.flip_h = f["flip"]
		spr.scale = Vector2.ONE * float(f["scale"])
		lights = f.get("lights", [])
		queue_redraw()

	func _draw() -> void:
		if shadow > 0.0:
			var pts := PackedVector2Array()
			for k in 20:
				var a := TAU * k / 20.0
				pts.append(Vector2(cos(a) * shadow * 2.0, sin(a) * shadow))
			draw_colored_polygon(pts, Color(0.02, 0.01, 0.04, 0.45))


func puppet(art, at: Vector2, face: Vector2, what := "") -> Puppet:
	var p := Puppet.new(art, Vector2(o) + at, face.normalized())
	p.what = what
	p.shadow = 12.0 if art == fm_art else (GOLEM_SHADOW if art == golem_art else 9.0)
	stands.add_child(p)
	puppets.append(p)
	p.show_now()
	return p


## The lesser fleshmancer, at the heap (tiles from the room's corner), turned to it.
func put_fm(at: Vector2) -> Puppet:
	fm = puppet(fm_art, at, Vector2(-0.3, -1.0), "fm")
	fm.play("atHeap")
	return fm


func clear_puppets() -> void:
	for p in puppets:
		if is_instance_valid(p):
			p.queue_free()
	puppets = []
	fm = null
	raised = []
	flying = []
	for b in bursts:
		if is_instance_valid(b["node"]):
			b["node"].queue_free()
	bursts = []


func _face_heap(p: Puppet) -> void:
	var to := w(FAN_APEX.x, FAN_APEX.y - 0.8) - p.world
	if to.length() > 0.01:
		p.face = to.normalized()


func _step_puppets(dt: float) -> void:
	var frozen := t < freeze_to
	for p in puppets:
		if not is_instance_valid(p):
			continue
		if not frozen:
			p.at += dt
		if rules:
			match p.state:
				"out":
					p.world += p.face * (0.9 * dt)
					if p.done():
						p.state = "path"
						p.play("walk")
				"rise":
					# (the golem's shadow growing as it comes up out of the heap)
					if p.art == golem_art:
						p.shadow = GOLEM_SHADOW * clampf((p.at - 0.35) / 0.9, 0.0, 1.0)
					if p.done():
						p.state = "come"
						if p.art == golem_art:
							p.shadow = GOLEM_SHADOW
						p.play("walk")
				"path":
					if p.way.is_empty():
						p.state = "stand"
						p.play("idle")
					else:
						var to: Vector2 = p.way[0] - p.world
						if to.length() < 0.15:
							p.way.pop_front()
						else:
							p.face = to.normalized()
							p.world += p.face * minf(to.length(), p.pace * dt)
				"come":
					var to2: Vector2 = hero.world - p.world
					if to2.length() > (1.6 if p.art == golem_art else 1.1):
						p.face = to2.normalized()
						p.play("walk", true)
						p.world += p.face * ((p.walk_pace if p.walk_pace > 0.0 else p.pace * 0.6) * dt)
					else:
						p.face = to2.normalized()
						p.play("idle", true)
				"fall":
					pass
				"blow":
					if p.done():
						p.state = "stand"
						p.play("idle")
		if p == fm and p.done() and p.list != "die":
			_face_heap(p)
			p.play("atHeap")
		p.show_now()


# =================================================================================================
# THE MOMENTS

func _soon(after: float, f: Callable) -> void:
	later.append([t + after, f])


## THE PULSE at the breach: up in 0.3 s, down over a second.
func pulse() -> void:
	if not gone_dark:
		pulse_t = t


func _pulse_k() -> float:
	var s := t - pulse_t
	if s < 0.0 or gone_dark:
		return 0.0
	if s < PULSE_UP:
		return s / PULSE_UP
	return clampf(1.0 - (s - PULSE_UP) / PULSE_DOWN, 0.0, 1.0)


## ONE OF THE TIDE stumbling out through the breach, then walking the way `path` (tiles from the room's corner).
func tide_out(path: Array) -> Puppet:
	var p := puppet(dead_art, Vector2(BREACH_TILES.position.x + 1.5, -0.95), Vector2(0, 1), "tide")
	p.play("out")
	p.state = "out"
	for q in path:
		p.way.append(Vector2(o) + Vector2(q))
	p.pace = TIDE_PACE
	return p


## HIS STAND AT THE HEAP, at work: kneading his fire, a drop of it let fall now and then, the heap answering with a slip of bones
## (scheduled from his clip's own moments as it plays: `_step_heap`).
func at_heap() -> void:
	if fm == null:
		return
	_face_heap(fm)
	fm.play("atHeap")


## THE RAISING FROM THE HEAP: his claws thrown at it, his fire poured down onto it 0.8 s in (the heap shaking with it), and ONE
## OSSUARY GOLEM hauled up out of its foot from then (its own clip, 2.0 s: its hand out at his shriek, 1.1 s, the breach pulsing
## with it); the heap's bones bound into it, the heap a step smaller; standing, it comes for the hero.
func raise_from_heap() -> void:
	if fm == null:
		return
	_face_heap(fm)
	fm.play("heapRaise")
	var R: Dictionary = {"throw": 0.8, "shriek": 1.1, "pourTo": 1.6}
	fire_from = t + float(R["throw"])
	fire_to = t + float(R["pourTo"]) + 0.3
	_soon(float(R["throw"]), func(): shake_t = t)
	_soon(float(R["shriek"]), func(): pulse())
	_soon(GOLEM_FROM, func():
		var to: Vector2 = hero.world - w(GOLEM_AT.x, GOLEM_AT.y)
		var p := puppet(golem_art, GOLEM_AT, Vector2(0.35 * signf(to.x - to.y), 1.0), "golem")
		p.play("heapRise")
		p.state = "rise"
		p.shadow = 0.0
		p.pace = float(GOLEM["pace"])
		p.walk_pace = float(GOLEM["pace"])
		p.life = float(GOLEM["life"])
		p.max_life = float(GOLEM["life"])
		p.moves = GOLEM["moves"]
		raised.append(p))
	# (its bones bound into the golem: the heap a step smaller, in the midst of a shake so that it never jumps)
	_soon(GOLEM_FROM + GOLEM_SHRINK - SHAKE_LONG * 0.5, func(): shake_t = t)
	_soon(GOLEM_FROM + GOLEM_SHRINK, func(): heap_sz = mini(heap_sz + 1, 2))


## THE GOLEM'S SWING (its club, wound and held, round in a flash): its clip played where it stands.
func golem_swing(p: Puppet) -> void:
	p.state = "blow"
	p.play(String(p.moves["swing"]))


## THE GOLEM'S HURL: it hauls a skeleton up out of the bones underfoot, heaves it back and hurls it at `at` (a floor point, world):
## the skeleton tumbling through the air on a low quick arc (art/action_f4_fx.ts hurlFly, hurlArc), bursting in a puff of bone dust
## where it lands, the screen kicked.
func golem_throw(p: Puppet, at: Vector2) -> void:
	p.state = "blow"
	var to: Vector2 = at - p.world
	if to.length() > 0.01:
		p.face = to.normalized()
	p.play(String(p.moves["throw"]))
	var face: Vector2 = p.face
	var from: Vector2 = p.world + face * 1.3
	_soon(float(GOLEM["hurlHit"]), func():
		var d := from.distance_to(at)
		var s := puppet(golem_art, from - Vector2(o), face, "hurled")
		s.play("hurled")
		s.shadow = 6.0
		flying.append({"p": s, "from": from, "to": at, "t0": t, "fly": 0.34 + 0.045 * d, "arc": 10.0 + 3.2 * d, "z0": 58.0, "z1": 16.0}))


## THE SLIDE (his own move): the wind-up, the fan marked, the strike, the scree.
func slide() -> void:
	if fm == null or heap_sz >= 2 and sl.get("spent", false):
		return
	_face_heap(fm)
	fm.play("slide")
	cracks_t = t
	sl = {"t0": t, "struck": false}
	_soon(0.96, _strike)


func _strike() -> void:
	sl["struck"] = true
	sl["t1"] = t
	freeze_to = t + SLIDE_FREEZE
	kick_t = t
	# (the game's camera kicked as a blow does it: hero.gd kick; a camera of the check's own takes `kick`)
	if hero.has_method("kick"):
		hero.kick(6.0)
	scree_t = t + 0.15
	cracks_t = -99.0
	# (whoever stands in it thrown back 1.2 tiles, away from the heap; on the floor, the game's harm and knock: _strike_floor)
	if on_floor:
		pass
	elif in_fan(hero.world):
		var from := w(FAN_APEX.x, FAN_APEX.y)
		var dir: Vector2 = (hero.world - from).normalized()
		sl["knock"] = {"from": hero.world, "to": hero.world + dir * SLIDE_KNOCK}
	_soon(0.2, func():
		heap_sz = mini(heap_sz + 1, 2)
		if heap_sz == 2:
			sl["spent"] = true)
	# (the wave shown in the strike's own frame: the mark goes and the bones come in one picture, never a frame of neither)
	_step_slide()


## Whether a floor point is in the slide's fan: 100 degrees, 5 tiles, from the heap's foot, out toward +y.
func in_fan(p: Vector2) -> bool:
	var d := p - w(FAN_APEX.x, FAN_APEX.y)
	if d.length() > float(data["fan"]["reach"]) or d.length() < 0.01:
		return false
	return absf(rad_to_deg(atan2(d.x, d.y))) <= float(data["fan"]["half"])


## THE FALL: his death; his dead fall where they stand; the heap stills, its fire dies; the breach goes dark with a puff of bone
## dust out of its mouth; the miners' strongbox opens.
func fall() -> void:
	if fm != null:
		fm.play("die")
		fm.state = "fall"
	for p in puppets:
		if is_instance_valid(p) and p.what in ["raised", "tide", "golem"]:
			p.state = "fall"
			p.play("die")
	heap_still = true
	fire_to = t
	_soon(0.5, func():
		gone_dark = true
		puff_t = t)
	_soon(1.2, func(): box_t = t)


## THE SHAFT'S STONE rattling down it.
func drop_stone() -> void:
	stone_t = t


# =================================================================================================
# EACH FRAME

## WHAT THE GOLEM HURLED, in the air: along its arc, its shadow growing under it; landing, it bursts in a puff of bone dust and
## the screen kicks.
func _step_flying() -> void:
	for f in flying.duplicate():
		var p: Puppet = f["p"]
		if not is_instance_valid(p):
			flying.erase(f)
			continue
		var k := clampf((t - float(f["t0"])) / float(f["fly"]), 0.0, 1.0)
		p.world = Vector2(f["from"]).lerp(Vector2(f["to"]), k)
		p.lift = lerpf(float(f["z0"]), float(f["z1"]), k) + 4.0 * float(f["arc"]) * k * (1.0 - k)
		p.shadow = 4.0 + 8.0 * k
		p.show_now()
		if k >= 1.0:
			flying.erase(f)
			puppets.erase(p)
			p.queue_free()
			var to: Vector2 = f["to"]
			# (the breach's puff of bone dust rolling out both ways from where it lands, at half its size)
			for side in ["x", "y"]:
				var b := stand(data["breach"][side]["puff"][0], scr(to.x, to.y), to.x + to.y + 0.5)
				b.scale = Vector2(0.55, 0.55)
				# (its lift off its depth kept whole: the picture's offset is scaled with it)
				b.set_meta("dy", float(b.get_meta("dy")) / 0.55)
				bursts.append({"node": b, "t0": t, "side": side})
			kick_t = t
			if hero.has_method("kick"):
				hero.kick(4.0)
	for b in bursts.duplicate():
		var P: Array = data["breach"][b["side"]]["puff"]
		var f := int((t - float(b["t0"])) * 24.0)
		if f >= P.size():
			b["node"].queue_free()
			bursts.erase(b)
		else:
			set_pic(b["node"], P[f])


func _step_breach() -> void:
	var f := int(t * 6.0) % 4
	var k := _pulse_k()
	for i in 4:
		for s in breach_dark[i]:
			s.visible = i == f
		for s in breach_lit[i]:
			s.visible = i == f and k > 0.01
			s.modulate.a = k
	var P: Array = data["breach"]["x"]["puff"]
	var pf := int((t - puff_t) * 18.0)
	puff_node.visible = pf >= 0 and pf < P.size()
	if puff_node.visible:
		set_pic(puff_node, P[pf])


func _step_heap() -> void:
	var H: Dictionary = data["heap"]["x"]
	var sf := 0
	var s := t - shake_t
	if s >= 0.0 and s < SHAKE_LONG and not heap_still:
		sf = 1 + mini(int(s / SHAKE_LONG * 6.0), 5)
	var q := t - slip_t
	if q >= 0.0 and q < 0.3 and sf == 0 and not heap_still:
		sf = 1 + mini(int(q / 0.1), 2)
	var key: String = H["still"][heap_sz][sf]
	if heap_node.get_meta("key") != key:
		set_pic(heap_node, key)
	# (his drops of fire let fall on it as he stands at it, and its answer)
	var at_heap: bool = fm != null and is_instance_valid(fm) and fm.list == "atHeap"
	var ph: float = fmod(fm.at, 3.0) if at_heap else 0.0
	if on_floor and _fm_up() and fm_m._list == "atHeap":
		at_heap = true
		ph = fmod(fm_m._anim_t, 3.0)
	if at_heap:
		for dr in [0.9, 2.35]:
			var when: float = dr + 0.4
			if _at_heap_last < when and ph >= when:
				slip_t = t
		_at_heap_last = ph
	# THE CRACKS, over the slide's wind-up
	var c := t - cracks_t
	cracks_node.visible = c >= 0.0 and c < 1.2 and not heap_still
	if cracks_node.visible:
		set_pic(cracks_node, H["cracks"][heap_sz][mini(int(c / SLIDE_MARK * 6.0), 5)])
	# HIS FIRE ON IT, poured down as he raises
	fire_node.visible = t >= fire_from and t < fire_to
	if fire_node.visible:
		set_pic(fire_node, H["fire"][heap_sz][int((t - fire_from) * 12.0) % 6])


func _step_slide() -> void:
	var S: Dictionary = data["slide"]["x"]
	var t1: float = sl.get("t1", -99.0)
	var s := t - t1
	wave_node.visible = sl.get("struck", false) and s >= 0.0 and s < 0.15
	if wave_node.visible:
		set_pic(wave_node, S["wave"][mini(int(s / 0.05), 2)])
	var R: Array = S["roll"]
	roll_node.visible = sl.get("struck", false) and s >= 0.05 and s < 0.05 + R.size() / 15.0 + 0.6
	if roll_node.visible:
		set_pic(roll_node, R[mini(int((s - 0.05) * 15.0), R.size() - 1)])
	var P: Array = data["breach"]["x"]["puff"]
	var df := int((s - 0.04) * 20.0)
	dust_node.visible = sl.get("struck", false) and df >= 0 and df < P.size()
	if dust_node.visible:
		set_pic(dust_node, P[df])
	var sc := t - scree_t
	scree_node.visible = sc >= 0.0 and sc < SCREE_LONG
	if scree_node.visible:
		scree_node.modulate.a = clampf((SCREE_LONG - sc) / SCREE_FADE, 0.0, 1.0)
		# (THE SCREE, on the floor: 30% slower to cross while he stands in it)
		if on_floor and in_fan(hero.world):
			hero.chill(0.15, SCREE_SLOW)
	# (the knock: thrown back over 0.15 s)
	if sl.has("knock"):
		var kk := clampf((t - t1 - SLIDE_FREEZE) / 0.15, 0.0, 1.0)
		var K: Dictionary = sl["knock"]
		hero.world = Vector2(K["from"]).lerp(K["to"], 1.0 - (1.0 - kk) * (1.0 - kk))
		if kk >= 1.0:
			sl.erase("knock")


## The screen's kick at the slide's blow: an offset for the camera, a quarter of a second.
func kick() -> Vector2:
	var s := t - kick_t
	if s < 0.0 or s > 0.25:
		return Vector2.ZERO
	var a := (1.0 - s / 0.25) * 9.0
	return Vector2(sin(s * 90.0) * a, cos(s * 70.0) * a * 0.7)


func _step_sets() -> void:
	for st in sets:
		var at: Vector2 = st["at"]
		var near: bool = absf(hero.world.y - at.y) < 0.7 if st["along_x"] else absf(hero.world.x - at.x) < 0.7
		var inside: bool = hero.world.x >= at.x - 0.2 and hero.world.x <= at.x + 3.2 if st["along_x"] else hero.world.y >= at.y - 0.2 and hero.world.y <= at.y + 3.2
		if near and inside and t - float(st["t"]) > 3.0:
			st["t"] = t
		var s: float = t - float(st["t"])
		var f := 0 if s < 0.0 or s >= 0.6 else 1 + mini(int(s / 0.15), 3)
		if f != int(st["shown"]):
			for i in st["frames"].size():
				for n in st["frames"][i]:
					n.visible = i == f
			st["shown"] = f


func _step_pieces() -> void:
	var SF: Array = data["pieces"]["shaft stone"]["frames"]
	var s := int((t - stone_t) * 15.0)
	stone_node.visible = s >= 0 and s < SF.size()
	if stone_node.visible:
		set_pic(stone_node, SF[s])
	var BF: Array = data["pieces"]["strongbox y"]["frames"]
	var b := clampi(int((t - box_t) * 15.0), 0, BF.size() - 1) if box_t > -90.0 else 0
	if box_node.get_meta("key") != BF[b]:
		set_pic(box_node, BF[b])


# =================================================================================================
# THE DARK

const DARK_SHADER := """
shader_type canvas_item;
uniform vec4 dark_col;
uniform int n = 0;
uniform vec4 pts[48];
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float cut = 0.0;
	for (int i = 0; i < n; i++) {
		vec2 d = (world - pts[i].xy) / vec2(pts[i].z, pts[i].z * 0.62);
		float k = 1.0 - smoothstep(0.25, 1.0, length(d));
		cut = max(cut, k * pts[i].w);
	}
	COLOR = vec4(dark_col.rgb, dark_col.a * (1.0 - cut));
}
"""
const GLOW_SHADER := """
shader_type canvas_item;
render_mode blend_add;
uniform int n = 0;
uniform vec4 pts[48];
uniform vec4 cols[48];
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec3 c = vec3(0.0);
	for (int i = 0; i < n; i++) {
		vec2 d = (world - pts[i].xy) / vec2(pts[i].z, pts[i].z * 0.8);
		float k = max(0.0, 1.0 - length(d));
		c += cols[i].rgb * k * k * pts[i].w;
	}
	COLOR = vec4(c, 1.0);
}
"""


func _lay_dark() -> void:
	var top := scr(o.x - 24, o.y - 24)
	var lo := scr(o.x - 24, o.y + 10)
	var hi := scr(o.x + 14, o.y - 24)
	var bot := scr(o.x + 14, o.y + 10)
	var r := Rect2(Vector2(lo.x - 600, top.y - 600), Vector2(hi.x - lo.x + 1200, bot.y - top.y + 1200))
	dark = ColorRect.new()
	dark.position = r.position
	dark.size = r.size
	dark.z_index = 50
	dark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sm := ShaderMaterial.new()
	sm.shader = Shader.new()
	sm.shader.code = DARK_SHADER
	sm.set_shader_parameter("dark_col", Color(DARK.r, DARK.g, DARK.b, DARK_A))
	dark.material = sm
	if on_floor:
		dark.visible = false
	M._place.add_child(dark)
	glow = ColorRect.new()
	glow.position = r.position
	glow.size = r.size
	glow.z_index = 51
	glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var gm := ShaderMaterial.new()
	gm.shader = Shader.new()
	gm.shader.code = GLOW_SHADER
	glow.material = gm
	M._place.add_child(glow)
	air = Node2D.new()
	air.z_index = 52
	air.draw.connect(_draw_air)
	M._place.add_child(air)


func _step_dark() -> void:
	var pts := PackedVector4Array()
	var cols := PackedVector4Array()
	var all: Array = lit.duplicate()
	if on_floor:
		all = lit.filter(func(l): return _seen_px(l[0]))
	else:
		all.push_front([scr(hero.world.x, hero.world.y) - Vector2(0, 24), 300.0, 0.78, Color(0, 0, 0), 0.0])
	# THE PULSE: the breach's rock lit from within, and the chapel's floor before it
	var k := _pulse_k()
	if k > 0.01:
		all.push_front([breach_mouth, 170.0, 0.9 * k, FLAME2.lerp(FLAME3, 0.35), 0.0])
		all.push_front([scr(breach_at.x, breach_at.y + 1.2), 210.0, 0.6 * k, FLAME2, 0.0])
	# HIS FIRE ON THE HEAP: the gallery lit from one place; brighter as it is poured
	var hp := w(HEAP_AT.x + 1.5, HEAP_AT.y + 1.2)
	if ((fm != null and is_instance_valid(fm)) or _fm_up()) and not heap_still and (not on_floor or _seen_px(scr(hp.x, hp.y))):
		var pour := 0.45 if t >= fire_from and t < fire_to else 0.0
		var crack := 0.3 if cracks_node.visible else 0.0
		all.push_front([scr(hp.x, hp.y) - Vector2(0, 30), 380.0, 0.5 + pour + crack + 0.05 * sin(t * 7.0), FLAME2.lerp(FLAME3, 0.25 + 0.2 * sin(t * 3.0)), 0.0])
	for p in puppets:
		if is_instance_valid(p) and p.visible:
			for l in p.lights:
				all.append([p.position + Vector2(float(l["dx"]), float(l["dy"])) * 2.0, float(l["r"]) * 2.0 * 2.2, float(l["a"]), Color(l["color"]), 0.0])
	var cam: Vector2 = hero.world
	all.sort_custom(func(a, b): return Iso.to_world(a[0]).distance_to(cam) < Iso.to_world(b[0]).distance_to(cam))
	for l in all:
		if pts.size() >= MOST_LIGHTS:
			break
		var fl: float = float(l[4])
		var r: float = float(l[1]) * (1.0 + fl * sin(t * 9.0 + l[0].x * 0.01))
		pts.append(Vector4(l[0].x, l[0].y, r * 1.5, minf(1.0, float(l[2]) * 1.6)))
		cols.append(Vector4(l[3].r, l[3].g, l[3].b, 1.0))
	# (on the floor: each light cut in the floor's own dark, as the moves' lights are: look.gd spot, in game pixels)
	if on_floor and M.look != null:
		for q in pts:
			M.look.spot(Vector2(q.x, q.y) * 0.5, q.z * 0.5, q.w)
	for i in range(pts.size(), MOST_LIGHTS):
		pts.append(Vector4.ZERO)
		cols.append(Vector4.ZERO)
	var sm: ShaderMaterial = dark.material
	sm.set_shader_parameter("n", mini(all.size(), MOST_LIGHTS))
	sm.set_shader_parameter("pts", pts)
	var gm: ShaderMaterial = glow.material
	gm.set_shader_parameter("n", mini(all.size(), MOST_LIGHTS))
	var gp := PackedVector4Array()
	for i in pts.size():
		gp.append(Vector4(pts[i].x, pts[i].y, pts[i].z * 0.7, pts[i].w * 0.32))
	gm.set_shader_parameter("pts", gp)
	gm.set_shader_parameter("cols", cols)


## THE SLIDE'S MARK, on the floor: the fan from the heap's foot, its edge and arc bright from the first frame (pink burning to gold),
## its inside filling outward over the wind-up, dim enough that the floor and whoever is in it stay seen.
func _draw_air() -> void:
	if sl.is_empty() or sl.get("struck", false):
		return
	var s: float = t - float(sl["t0"])
	if s < 0.0:
		return
	var k := clampf(s / SLIDE_MARK, 0.0, 1.0)
	var reach := float(data["fan"]["reach"])
	var half := deg_to_rad(float(data["fan"]["half"]))
	var ap := w(FAN_APEX.x, FAN_APEX.y)
	var pt := func(r: float, a: float) -> Vector2: return scr(ap.x + sin(a) * r, ap.y + cos(a) * r)
	var burn := FLAME2.lerp(FLAME3, 0.5 + 0.5 * sin(t * 9.0))
	# (the inside, filled from the heap outward: dim; its leading edge a little brighter)
	var fill := reach * (1.0 - (1.0 - k) * (1.0 - k))
	if fill > 0.05:
		var poly := PackedVector2Array([pt.call(0.0, 0.0)])
		for i in 25:
			poly.append(pt.call(fill, -half + 2.0 * half * i / 24.0))
		air.draw_colored_polygon(poly, Color(FLAME2, 0.1 + 0.06 * k))
		var lead := PackedVector2Array()
		for i in 25:
			lead.append(pt.call(fill, -half + 2.0 * half * i / 24.0))
		air.draw_polyline(lead, Color(burn, 0.35), 2.0)
	# (the edge and the arc: whole and bright from the first frame, a crisp line in two tones)
	var edge := PackedVector2Array([pt.call(0.0, 0.0)])
	for i in 41:
		edge.append(pt.call(reach, -half + 2.0 * half * i / 40.0))
	edge.append(pt.call(0.0, 0.0))
	air.draw_polyline(edge, Color(FLAME1, 0.9), 4.0)
	air.draw_polyline(edge, Color(burn, 0.95), 2.0)


func _process(dt: float) -> void:
	if hero == null:
		return
	t += dt
	var due: Array = []
	for e in later:
		if t >= float(e[0]):
			due.append(e)
	for e in due:
		later.erase(e)
		e[1].call()
	for a in anims:
		var keys: Array = a["keys"]
		var f := int((t + float(a["phase"])) * float(a["fps"])) % keys.size()
		if a["node"].get_meta("key") != keys[f]:
			set_pic(a["node"], keys[f])
	_step_puppets(dt)
	if on_floor:
		_step_floor(dt)
	_step_flying()
	_step_breach()
	_step_heap()
	_step_slide()
	_step_sets()
	_step_pieces()
	_step_dark()
	air.queue_redraw()


static func _hash(a: int, b: int, c: int) -> float:
	var h := (a * 374761393 + b * 668265263 + c * 2147483647) & 0x7fffffff
	h = (h ^ (h >> 13)) * 1274126177 & 0x7fffffff
	return float(h % 10000) / 10000.0


# =================================================================================================
# ON THE FLOOR ITSELF: floor 4 laid longer with the breach (main.gd LONGER 4; layout.json `breach`; src/game/diggers_breach_way.ts)

const FM := preload("res://scripts/fleshmancer.gd")
## (his place at the heap, and his four daggers' round him: the test room's, tiles from `o`)
const FM_AT := Vector2(-10.7, -16.5)
const DAGGERS_AT := [Vector2(-12.0, -14.6), Vector2(-9.6, -15.4), Vector2(-13.6, -13.8), Vector2(-10.4, -13.4)]
## (his leash, from the heap's foot; how near the heap he must be to raise from it or slide it; how near it the hero, for the slide)
const LEASH := 4.0
const AT_HEAP := 4.5
const SLIDE_NEAR := 6.0
const SLIDES := 3
var slides := 0


## Whether the breach is laid on floor 4 as the game lays it: floor 4's own switch (main.gd LONGER 4, `--longer=4`), or this one.
static func look_on(main) -> bool:
	return BREACH_LOOK or main.longer_on(4)


## Lay the breach on the floor (layout.json `breach`, `b`): its floors, walls, the breach, the cut, the heap, its sets and pieces, its
## glows; the look's pictures on its tiles hidden; each of its own drawn once its tile is seen; the lesser fleshmancer and his daggers
## at the heap; the miners' strongbox held shut; how far each tile is from its mouth by the floor's ways.
func lay_floor(main, b: Dictionary) -> void:
	M = main
	hero = M.hero
	map = M.map
	on_floor = true
	B = b
	o = Vector2i(int(b["o"][0]), int(b["o"][1]))
	if data.is_empty():
		load_art()
	var hr: Dictionary = map.room(int(b["host"]))
	for y in range(int(hr["y"]), int(hr["y"]) + int(hr["h"])):
		for x in range(int(hr["x"]), int(hr["x"]) + int(hr["w"])):
			host_at[Vector2i(x, y) - o] = true
	for r in [BREACH_TILES, DRIFT1, PASSBY, DRIFT2, GALLERY]:
		for y in range(r.position.y, r.end.y):
			for x in range(r.position.x, r.end.x):
				floor_at[Vector2i(x, y)] = true
	stands = M.look.stands if M.look != null else M._place
	floor_node = Node2D.new()
	floor_node.name = "BreachFloor"
	M._place.add_child(floor_node)
	if M.look != null:
		M._place.move_child(floor_node, M.look.floor_layer.get_index() + 1)
	# (THE CHAPEL OF BONES ANEW, chapel_anew.gd: the drift, its walls, timber and rails are the place's own there; here only what moves)
	bare = M.get("prison_anew") != null
	if not bare:
		_lay_floors()
		_lay_rails()
		_lay_walls()
	_lay_breach()
	if not bare:
		_lay_cut()
	_lay_heap()
	if not bare:
		_lay_sets()
	_lay_pieces()
	_lay_dark()
	_hide_look()
	# (once the floor's sight is made, after this)
	_fog.call_deferred()
	_take_monsters()
	_take_box()
	_mouth_ways()


## The floor's look's pictures on the breach's tiles and the walls round them (the host's wall but the tile west of the breach, which
## the breach paints as its jamb, kept), hidden for good.
func _hide_look() -> void:
	if M.look == null or not M.look.has_method("hide_tiles"):
		return
	var tiles := {}
	var W: int = map.w
	var jamb := Vector2i(BREACH_TILES.position.x - 1, BREACH_TILES.position.y)
	for k in floor_at:
		tiles[(o.y + k.y) * W + o.x + k.x] = true
		for dy in [-1, 0, 1]:
			for dx in [-1, 0, 1]:
				var n: Vector2i = k + Vector2i(dx, dy)
				if floor_at.has(n) or host_at.has(n) or (n.y >= BREACH_TILES.position.y and n != jamb):
					continue
				tiles[(o.y + n.y) * W + o.x + n.x] = true
	hidden_n = M.look.hide_tiles(tiles)


## WHAT IS SEEN WHEN: each of its pictures waits on the tile it stands on (as the look's own do: look.gd _fog_sprite1), unless seen.
func _fog() -> void:
	if M.look == null or not M.look._fogged or M.sight == null:
		return
	var W: int = map.w
	var put := func(s: CanvasItem, at: Vector2) -> void:
		var wp := Iso.to_world(at)
		var tx := floori(wp.x + 0.01)
		var ty := floori(wp.y + 0.01)
		if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h or M.sight.explored[ty * W + tx] == 1:
			return
		M.look._fog_sprite1(s, ty * W + tx)
	for c in floor_node.get_children():
		put.call(c, c.position)
	for c in stands.get_children():
		if c.has_meta("breach") and c.has_meta("anchor"):
			put.call(c, c.get_meta("anchor"))


## Whether a point of the screen (picture px) is over ground he has seen.
func _seen_px(px: Vector2) -> bool:
	return M.sight == null or M.sight.seen_at(Iso.to_world(px))


## The lesser fleshmancer (the floor's minifm drawn as `breachfm`) at his place at the heap, at work, by his rules at the breach; his
## four daggers round him.
func _take_monsters() -> void:
	if M._monsters == null:
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and m.art != null and (m.art.name == "breachfm" or m.has_meta("breach_keeper")):
			fm_m = m
	if fm_m == null:
		return
	fm_m.world = w(FM_AT.x, FM_AT.y)
	fm_m.face = to_heap(fm_m.world)
	if fm_m.art.has("atHeap"):
		fm_m.sleep_list = "atHeap"
		fm_m._set_list("atHeap", true)
	if fm_m.h2 != null and "breach" in fm_m.h2:
		fm_m.h2.breach = self
	var k := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and m != fm_m and m.pack_id == fm_m.pack_id and k < DAGGERS_AT.size():
			m.world = w(DAGGERS_AT[k].x, DAGGERS_AT[k].y)
			k += 1


## The miners' strongbox: the floor's chest at its tile, held shut (state 2: props.gd opens only a shut one, 0) until he falls.
func _take_box() -> void:
	for p in map.props:
		if p["kind"] == "chest" and int(p["tx"]) == int(B["box"][0]) and int(p["ty"]) == int(B["box"][1]):
			box_prop = p
			p["state"] = 2


## How far each tile is from the breach's mouth by the floor's ways (tiles, four ways round; -1: not reached).
func _mouth_ways() -> void:
	var W: int = map.w
	mouth_dist.resize(W * map.h)
	mouth_dist.fill(-1)
	var s := Vector2i(int(B["mouth"][0]) + 1, int(B["mouth"][1]) + 1)
	var q: Array[int] = [s.y * W + s.x]
	mouth_dist[q[0]] = 0
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		var x := c % W
		var y := c / W
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= map.h:
				continue
			var j := ny * W + nx
			if mouth_dist[j] < 0 and map.walkable(nx, ny):
				mouth_dist[j] = mouth_dist[c] + 1
				q.append(j)


## How far he is from the breach's mouth by the floor's ways (tiles; a long way where it does not reach him).
func ways_to_mouth(at: Vector2) -> int:
	var tx := floori(at.x)
	var ty := floori(at.y)
	if mouth_dist.is_empty() or tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
		return 9999
	var d: int = mouth_dist[ty * map.w + tx]
	return d if d >= 0 else 9999


func heap_foot() -> Vector2:
	return w(FAN_APEX.x, FAN_APEX.y)


## His way to the heap (as he turns back to it).
func to_heap(p: Vector2) -> Vector2:
	var to := w(FAN_APEX.x, FAN_APEX.y - 0.8) - p
	return to.normalized() if to.length() > 0.01 else Vector2(0, -1)


## HIS LEASH: whether he may go from `from` to `to` (within 4 tiles of the heap's foot, or nearer it than he was).
func leashed(from: Vector2, to: Vector2) -> bool:
	var d := to.distance_to(heap_foot())
	return d <= LEASH or d < from.distance_to(heap_foot()) - 0.001


func _fm_up() -> bool:
	return fm_m != null and is_instance_valid(fm_m) and not fm_m.dead


func golems_up() -> int:
	var n := 0
	for g in golems:
		if is_instance_valid(g) and not g.dead:
			n += 1
	return n


## Whether he may raise from the heap now: at it, and no golem of his standing or coming up.
func may_raise(m) -> bool:
	return not fell and golems_up() == 0 and m.world.distance_to(heap_foot()) <= AT_HEAP


## Whether he may slide the heap now: at it, the hero within 6 tiles of its foot, its slides not spent, no fan marked.
func may_slide(m) -> bool:
	return not fell and slides < SLIDES and m.world.distance_to(heap_foot()) <= AT_HEAP and hero.alive \
		and hero.world.distance_to(heap_foot()) <= SLIDE_NEAR and (sl.is_empty() or sl.get("struck", false))


## HIS RAISING FROM THE HEAP (minifm.gd heapRaise, as it begins): his fire poured down onto it 0.8 s in, the heap shaking, the breach
## pulsing at his shriek (1.1 s); ONE OSSUARY GOLEM hauled up out of its foot from 0.8 s; the heap a step smaller.
func heap_raise(_m) -> void:
	fire_from = t + 0.8
	fire_to = t + 1.9
	_soon(0.8, func(): shake_t = t)
	_soon(1.1, func(): pulse())
	_soon(GOLEM_FROM, func():
		if _fm_up() and not fell:
			_golem_up())
	_soon(GOLEM_FROM + GOLEM_SHRINK - SHAKE_LONG * 0.5, func(): shake_t = t)
	_soon(GOLEM_FROM + GOLEM_SHRINK, func(): heap_sz = mini(heap_sz + 1, 2))


## One of the floor's monsters of his pack, worth nothing, made as the Fleshmancer's raised dead are (fleshmancer.gd raise_dead): the
## game's `kind` grown with the floor, drawn as `figure`, coming up by its clip `list` (`secs`), turned `face`.
func _raise(kind: String, figure: String, at: Vector2, face: Vector2, list: String):
	var mgr = M._monsters
	if mgr == null or not mgr._defs.has(kind) or fm_m == null:
		return null
	var def: Dictionary = mgr._defs[kind]
	var deep := float(map.depth) - 1.0
	var life := roundf(float(def["life"]) * (1.0 + float(FM.DEPTH_SCALE["life"]) * deep))
	var blow: float = 1.0 + float(FM.DEPTH_SCALE["dmg"]) * deep
	if not mgr._figures.has(figure):
		# (the breach's own lists, where nobody of its figures was laid: another keeps the box, who_lives.gd)
		if not mgr._info.has(figure) and lists.has(figure):
			mgr._info[figure] = lists[figure]
		mgr._figures[figure] = BakedFigure.new(mgr._figures_dir, figure, mgr._info)
	var fig = mgr._figures[figure]
	var s = fm_m.get_script().new()
	s.mgr = mgr
	s.setup({"kind": kind, "name": str(def.get("name", kind)), "x": at.x, "y": at.y, "fx": face.x, "fy": face.y, "r": float(def["radius"]), "life": life,
		"maxLife": life, "dmgMin": float(def["dmgMin"]) * blow, "dmgMax": float(def["dmgMax"]) * blow, "speed": float(def["speed"]),
		"packId": fm_m.pack_id, "boss": false, "champion": false}, def, fig)
	s.xp = 0.0
	s.rise(fig.length(list), list)
	mgr.stands.add_child(s)
	mgr.list.append(s)
	return s


## THE GOLEM out of the heap's foot (the test room's place for it), its rise its own clip; drawn out of the heap onto the floor before
## it over the last of its rise (where it can walk: its body clear of the heap's tiles).
func _golem_up() -> void:
	var at := w(GOLEM_AT.x, GOLEM_AT.y)
	var to: Vector2 = hero.world - at
	var g = _raise("golem", "breachgolem", at, Vector2(0.35 * signf(to.x - to.y), 1.0).normalized(), "heapRise")
	if g == null:
		return
	g.set_meta("breach_rise", [at, w(GOLEM_AT.x, FAN_APEX.y + g.r + 0.08)])
	golems.append(g)


## ONE OF THE TIDE: out through the breach, a hand on its prop (its clip), stepping into the host room; then it comes for him.
func _tide_out() -> void:
	if fell or not _fm_up():
		return
	var d = _raise("skeleton", "breachdead", w(BREACH_TILES.position.x + 1.5, -0.95), Vector2(0, 1), "out")
	if d == null:
		return
	d.set_meta("tide", true)
	tide.append(d)


func tide_up() -> int:
	var n := 0
	for d in tide:
		if is_instance_valid(d) and not d.dead:
			n += 1
	return n


func _in_boss_hall() -> bool:
	for r in map.rooms:
		if str(r.get("kind", "")) == "boss" and FloorMap.in_room(r, hero.world):
			return true
	return false


## THE TIDE: begun at the breach's mouth's first sight (or he within 24 tiles of it by the floor's ways); one every 8 s while fewer
## than 3 stand, paused while he is more than 40 tiles from it by the floor's ways or in the boss's hall; till he falls.
func _step_tide(dt: float) -> void:
	if fell or not _fm_up() or not hero.alive:
		return
	var hd := ways_to_mouth(hero.world)
	if not tide_on:
		var mi: int = int(B["mouth"][1]) * map.w + int(B["mouth"][0]) + 1
		var seen: bool = M.sight != null and mi < M.sight.visible_now.size() and M.sight.visible_now[mi] == 1
		if hd <= int(TIDE["begin"]) or seen:
			tide_on = true
			tide_t = 0.0
			pulse()
		return
	if hd > int(TIDE["pause"]) or _in_boss_hall():
		return
	tide_t += dt
	if tide_t >= float(TIDE["every"]):
		tide_t -= float(TIDE["every"])
		if tide_up() < int(TIDE["most"]):
			pulse()
			_soon(float(TIDE["out"]), _tide_out)


## Every frame on the floor: the golem drawn out of the heap as it comes up; the tide stepping out through the breach; the tide; his
## fall.
func _step_floor(dt: float) -> void:
	for g in golems:
		if not is_instance_valid(g) or not g.has_meta("breach_rise"):
			continue
		var q: Array = g.get_meta("breach_rise")
		if g.state == "rise":
			var k := clampf(1.0 - g._t / 0.6, 0.0, 1.0)
			g.world = Vector2(q[0]).lerp(Vector2(q[1]), k * k * (3.0 - 2.0 * k))
		else:
			g.world = q[1]
			g.remove_meta("breach_rise")
	for d in tide:
		if is_instance_valid(d) and d.state == "rise":
			d.world.y += float(TIDE["pace"]) * dt
	_step_tide(dt)
	if fm_m != null and not fell and not _fm_up():
		fell = true
		_fall_floor()


## THE SLIDE'S WIND-UP (minifm.gd slide, as it begins): the heap's face cracking, the fan marked from its foot.
func slide_wind(_m) -> void:
	cracks_t = t
	sl = {"t0": t, "struck": false}


## THE SLIDE'S STRIKE: the wave, the dust, the screen kicked, the scree; whoever stands in the fan (the hero only) takes `dmg` and is
## thrown back 1.2 tiles, away from the heap.
func slide_strike(m, dmg: float) -> void:
	if sl.is_empty():
		slide_wind(m)
	_strike()
	slides += 1
	if hero.alive and in_fan(hero.world):
		m.harm_hero(hero, dmg)
		var away: Vector2 = hero.world - heap_foot()
		hero.knock(away.normalized() if away.length() > 0.01 else Vector2(0, 1), SLIDE_KNOCK)


## HIS FALL, on the floor: his golem falls with him (his dead and the tide fall by fleshmancer.gd fall_with, as he dies); the heap
## stills and its fire dies; the breach's puff and its glow gone; the strongbox opens.
func _fall_floor() -> void:
	heap_still = true
	fire_to = t
	cracks_t = -99.0
	if not sl.get("struck", true):
		sl = {}
	for g in golems:
		if not is_instance_valid(g) or g.dead:
			continue
		if g.state == "rise":
			g.dead = true
			FM.gone(g)
			continue
		g.dead = true
		g.state = "dead"
		g._bar = 0.0
		g._set_list("die", true)
		M._monsters.perils.drop(g)
		g.queue_redraw()
	_soon(0.5, func():
		gone_dark = true
		puff_t = t)
	_soon(1.2, func():
		box_t = t
		_open_box())


## THE MINERS' STRONGBOX opens: a vault's chest's gear and gold before it (props.gd, loot.gd from_chest).
func _open_box() -> void:
	if box_prop.is_empty() or int(box_prop["state"]) == 1:
		return
	box_prop["state"] = 1
	if M.sfx != null:
		M.sfx.play("chest", linear_to_db(0.9))
	if M.loot != null:
		M.loot.from_chest(Vector2(float(box_prop["x"]), float(box_prop["y"])), true)
