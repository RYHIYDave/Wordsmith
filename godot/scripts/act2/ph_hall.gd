## WHAT STANDS AND LIES IN THE PHYSICIAN'S HALL IN HIS NEW FIGHT (act2/ph_fight.gd; physician_fight.gd PHYSICIAN_FIGHT, off): four beds on wheels, three of
## them with somebody strapped in; the light of his lens and the bones in it; what is in his glass, on the boards; the boards themselves, cracked and
## broken; the leeches; the lamp on its chain and the dark round it; and his end. All of it its own (pictures: assets/fx/physician_fight_things, painted
## by src/art/physician_fight.ts), asking the hall for nothing but where one may stand: it stands in today's hall and in the new one alike.
## FOR THE NEW HALL (art/floor14-anew, house_anew.gd `_draw_bulb`): its glass bulb over the table becomes this lamp (Lamp below); there are no bulbs in this
## world. While this fight is on, its `_bulb_node` is to be hidden and `Lamp` hung in its place from the start (`Hall.lamp`), lit; at his end it goes out.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const BF := preload("res://scripts/baked_figure.gd")
const Fight := preload("res://scripts/physician_fight.gd")
const Boards := preload("res://scripts/act2/ph_boards.gd")
const Holes := preload("res://scripts/act2/ph_holes.gd")
const THINGS := "res://assets/fx/physician_fight_things"
const BED_TOP := 22.0
const CitySmall := preload("res://scripts/city_small.gd")
const SLEEPER := ["bed_lies", "bed_cut", "bed_flat"]

const LAMPLIT: Array[Color] = [Color("#602c1c"), Color("#b4702c"), Color("#ffd682"), Color("#fff8d6")]
const JUICE := {"": [Color("#4c8a50"), Color("#c4e486")], "red": [Color("#b01a22"), Color("#ff7c4a")], "green": [Color("#1c9a2c"), Color("#a4fa50")], "blue": [Color("#3426b4"), Color("#8a80ff")]}
const LIFE: Array[Color] = [Color("#10304c"), Color("#1ea0b4"), Color("#4cdce0"), Color("#f0ffff")]
const WOOD: Array[Color] = [Color("#0a050e"), Color("#341c26"), Color("#583032"), Color("#865242"), Color("#be8660")]
const BONE := Color("#f6fae8")
const EDGE := Color("#0e0a1e")
const EMBER: Array[Color] = [Color("#be2412"), Color("#f0541a"), Color("#ff9c36"), Color("#ffeeb0")]

## HIS SOUNDS, each by a name of its own; what is borrowed for it, how loud (dB), how high. What the game has not got is in the list handed in with
## the film (docs/audit/2026-12-23/physician-fight/sounds.json).
const SOUND := {
	"tap": ["ph_tap", 0.0, 1.0], "rap": ["ph_rap", 0.0, 1.0], "club": ["ph_redarm", 0.0, 1.0], "fill": ["ph_fills", 0.0, 1.0], "push": ["ph_pushed", 0.0, 1.0], "wrong": ["ph_wrong", -11.0, 0.8],
	"lens": ["ph_lens", 0.0, 1.0], "found": ["ph_found", -11.0, 0.8], "dart": ["ph_dart", 0.0, 1.0], "nip": ["ph_peck", 0.0, 1.0], "jar": ["ph_jar", -11.0, 0.8], "fling": ["swing", -5.0, 0.7],
	"wheels": ["ph_bedwheels", 0.0, 1.0], "run": ["ph_bedruns", 0.0, 1.0], "caught": ["stagger_hit", -5.0, 0.8], "bump": ["slam", -8.0, 0.8], "wall": ["ph_bedwall", 0.0, 1.0], "cut": ["ph_operation", 0.0, 1.0], "off": ["roll_tumble", -4.0, 1.0],
	"latch": ["ph_latch", -12.0, 1.0], "tread": ["ph_tread", -14.0, 1.3], "fed": ["ph_fed", -14.0, 0.7], "strap": ["ph_strap", -9.0, 0.9], "wake": ["ph_wake", -8.0, 1.0],
	"dark": ["ph_dark", -10.0, 0.8], "hiss": ["ph_hiss", -9.0, 0.8], "held": ["ph_held", -13.0, 0.7], "bedded": ["ph_fallsin", 0.0, 1.0], "sheet": ["ph_sheet", -13.0, 0.6], "out": ["ph_out", -11.0, 0.6]}
## (two takes, always in turn)
const TURNS := ["ph_dart", "ph_peck", "ph_redarm"]
## WHAT ELSE IS HEARD, WHILE HE FIGHTS: [the sound in its place, how much softer]; a name that ends in "_" is all that begin so (sfx.gd `other`).
const OTHERS := {"swing": ["swing", -2.0], "hit": ["hit", -2.0], "step_": ["", -4.0], "crit": ["ph_crit", -3.0], "patient_scream": ["ph_scream", -4.0], "hushed_death": ["ph_gone", -4.0]}
static var _turn := {}

static var _tex: Texture2D = null
static var _at := {}

var m = null
var rules = null
var home := Vector2.ZERO
var beds: Array = []
var needle_at := Vector2.INF
var carried := false
var dark := 0.0
var lamp = null
var _dark_to := 0.0
var _floor: Node2D
var _air: Node2D
var _boards = null
var _broke = null
var _dark_node: ColorRect
var _needle: Node2D
var _hero = null
var _copy: Sprite2D
var _cover: Sprite2D
var _carry_seen := 0.0
var _splinters: Array = []
var _feathers: Array = []
var _leeches: Array = []
var _latched := -9.0
var _runners: Array = []
var _puddles: Array = []
var _beam := {}
var _beam_a := 0.0
var _lens := false
var _alive_bed := -1
var _wake := -1.0
var _bones := 0.0
var _glow := ""
var _glow_a := 0.0
var _glow_at := Vector2.ZERO
var _hand_t := -1.0
var _dealt := 0
var _sfx = null
var theatre := false
## (his theatre painted anew, which has the page's light: house_anew.gd fight_light; null in today's hall)
var house = null
var _high := 186.0
var _bed_edge: ShaderMaterial
var _tracks: Array = []
var _puffs: Array = []
var _puffed := 0.0
var _zoom := 1.0
var _lean := Vector2.ZERO
var _trail: Array = []
var _end := -1.0
var _end_bed := {}
var _mourners: Array = []
var _t := 0.0


static func snd(of, name: String) -> void:
	var q: Array = SOUND[name]
	var log = of.mgr.sfx.get("log")
	var n: int = log.size() if log != null else 0
	var heard: String = q[0]
	if heard in TURNS:
		_turn[heard] = 1 - int(_turn.get(heard, 1))
		heard += "_a" if _turn[heard] == 0 else "_b"
	of.mgr.sfx.play(heard, q[1])
	# (a check's own list of sounds, sfx_log.gd: which of his it was)
	if log != null and log.size() > n:
		log[-1]["mine"] = name
	var p = of.mgr.sfx.get("last_player")
	if p != null and is_instance_valid(p):
		p.pitch_scale = float(p.pitch_scale) * float(q[2])


static func pic(k: String) -> Array:
	if _tex == null:
		_tex = load(THINGS + ".png")
		_at = JSON.parse_string(FileAccess.get_file_as_string(THINGS + ".json"))
	return _at.get(k, [])


static func side_of(f: Vector2) -> int:
	return BF.eight_side(f.x, f.y)


## A thing's picture `name` from the side it faces, on `s`, its floor point at `s`'s own place.
static func put(s: Sprite2D, name: String, f: Vector2) -> void:
	var q := pic("%s:%d" % [name, side_of(f)])
	if q.is_empty():
		s.visible = false
		return
	s.visible = true
	s.texture = _tex
	s.region_enabled = true
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.centered = false
	s.offset = Vector2(-float(q[4]), -float(q[5]))


static func to(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


func begin(of, by, at: Vector2) -> void:
	m = of
	rules = by
	home = at
	_hero = m.mgr.hero
	_sfx = m.mgr.sfx
	_sfx.mix = OTHERS
	# (his theatre, floor 14 painted anew: the fight's middle is the open floor before the benches, his table at its edge)
	theatre = m.mgr.main != null and m.mgr.main.look != null and m.mgr.main.look.anew != null
	if theatre:
		# (over his head and over what he says)
		_high = 238.0
		home = MIDDLE
		house = m.mgr.main.look.anew if m.mgr.main.look.anew.has_method("fight_light") else null
		if house != null:
			house.make_way(true)
	name = "PhysicianHall"
	m.mgr.stands.get_parent().add_child(self)
	_floor = _Paint.new()
	_floor.draws = _draw_floor
	m.mgr.perils.add_child(_floor)
	_broke = Holes.new(self, house)
	m.mgr.perils.add_child(_broke)
	_boards = Boards.new(self, house)
	m.mgr.perils.add_child(_boards)
	_air = _Paint.new()
	_air.draws = _draw_air
	_air.z_index = 41
	add_child(_air)
	_dark_node = _make_dark()
	add_child(_dark_node)
	lamp = Lamp.new()
	lamp.up = _high
	lamp.z_index = 47
	add_child(lamp)
	lamp.position = to(home + Vector2(0.4, 0.4))
	lamp.drawn = 1.0 if theatre else 0.0
	lamp.throw_ = 230.0 if theatre else 330.0
	_copy = Sprite2D.new()
	_cover = Sprite2D.new()
	_place_beds()


class _Paint extends Node2D:
	var draws: Callable

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		if draws.is_valid():
			draws.call(self)


## HIS THEATRE PAINTED ANEW: the middle of the fight, on the open floor before his table; where the beds stand till they are used: three in the ward's row
## along its wall, their heads to it, the one on wheels along the wall across from them.
const MIDDLE := Vector2(47.8, 177.6)
const WARD: Array = [Vector2(37.5, 175.5), Vector2(37.5, 177.5), Vector2(37.5, 179.5), Vector2(56.2, 175.6)]


## THREE WITH SOMEBODY IN THEM AND ONE WITHOUT, on open ground round the middle of the hall, all the same way as in a ward.
func _place_beds() -> void:
	var way := Vector2(1, -1).normalized()
	var spots: Array = []
	# (his theatre, floor 14 painted anew: a second row before the beds along the wall; the one on wheels across from it)
	if theatre:
		way = Vector2(-1, 0)
		spots = WARD
	for r in [] if not spots.is_empty() else [5.0, 5.6, 4.4, 6.4]:
		for k in 16:
			var p: Vector2 = home + Vector2.from_angle(k * TAU / 16.0 + 0.3) * r
			var ok := true
			for q in [Vector2.ZERO, way * 0.9, -way * 0.9, Vector2(0.4, 0.4), Vector2(-0.4, -0.4)]:
				if not m.mgr.map.fits(p.x + q.x, p.y + q.y, 0.25):
					ok = false
			if ok and spots.all(func(o): return o.distance_to(p) > 4.2):
				spots.append(p)
	for i in 4:
		var at: Vector2 = spots[i] if i < spots.size() else home + Vector2.from_angle(i * TAU / 4.0) * 2.5
		var n := Node2D.new()
		var s := Sprite2D.new()
		n.add_child(s)
		n.scale = Vector2.ONE * (1.0 if theatre and i < 3 else Fight.BIG)
		var f0: Vector2 = way if i % 2 == 0 or way.y == 0.0 else -way
		if theatre and i == 3:
			f0 = Vector2(0, -1)
		m.mgr.stands.add_child(n)
		beds.append({"n": n, "s": s, "at": at, "f": f0, "who": i < 3, "pic": "bed_lies" if i < 3 else "bed_flat", "stuck": false})
		_bed_shown(beds[i])
	_bed_edge = ShaderMaterial.new()
	_bed_edge.shader = Shader.new()
	_bed_edge.shader.code = EDGED
	beds[3]["s"].material = _bed_edge


## The one on wheels has the cold edge he has, so that it is seen wherever he runs with it.
const EDGED := """shader_type canvas_item;
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 d = TEXTURE_PIXEL_SIZE;
	bool out_ = texture(TEXTURE, UV + vec2(-1.2, -0.6) * d).a < 0.5 || texture(TEXTURE, UV + vec2(0.0, -1.3) * d).a < 0.5;
	c.rgb = out_ ? mix(c.rgb, vec3(0.62, 0.84, 0.98), 0.8) : c.rgb;
	COLOR = c * COLOR;
}"""


func _bed_shown(b: Dictionary) -> void:
	b["n"].position = to(b["at"])
	put(b["s"], b["pic"], b["f"])


func free_bed() -> Dictionary:
	return beds[3]


func push_bed(at: Vector2, f: Vector2) -> void:
	var b: Dictionary = beds[3]
	if Vector2(b["at"]).distance_to(at) > 0.02 and rules.act != null and str(rules.act.get("ph", "")) in ["fetch", "back", "run", "carry"]:
		if _tracks.is_empty() or Vector2(_tracks[-1]["p"]).distance_to(at) > 0.28:
			_tracks.append({"p": at - f * 0.8, "f": f, "t": _t})
			if _tracks.size() > 60:
				_tracks.pop_front()
	b["at"] = at
	b["f"] = f
	b["pic"] = "bed_none" if carried else "bed_flat"
	_bed_shown(b)
	# (it leaps on its springs, and the dust goes up behind its wheels)
	var ph: String = str(rules.act.get("ph", "")) if rules.act != null else ""
	b["n"].rotation = 0.0
	if ph in ["fetch", "back", "aim", "run", "carry"]:
		var hard: float = 0.35 if ph == "aim" else 1.0
		b["s"].position.y = -absf(sin(_t * 31.0)) * 6.0 * hard
		b["n"].rotation = sin(_t * 27.0) * 0.045 * hard
		if ph != "aim" and _t - _puffed > 0.07:
			_puffed = _t
			var side := Vector2(f.y, -f.x)
			for k in [-0.36, 0.36]:
				_puffs.append({"p": at - f * 0.9 + side * k + Vector2(randf_range(-0.1, 0.1), randf_range(-0.1, 0.1)), "v": -f * randf_range(0.5, 1.6), "t": 0.0, "r": randf_range(9.0, 17.0), "s": randi() % 99})
	else:
		b["s"].position.y = 0.0
	# (at his work he is bent over it: it lies behind him, not before)
	if ph == "op":
		b["n"].position.y -= 10.0
		b["s"].position.y = 10.0
	_sling(b, ph in ["back", "aim", "run", "carry", "op", "miss"], ph == "op")
	if carried:
		_carry_seen = _t


## HIS NEEDLE HUNG ALONG THE BED'S RIGHT RAIL while both his hands are on it (his page: none on him then; on his back it hid his head): before the bed or behind it, as it
## is turned to us; `away`: on whichever rail is away from us, while he operates.
var _slung: Sprite2D = null

func _sling(b: Dictionary, on: bool, away := false) -> void:
	if _slung == null:
		_slung = Sprite2D.new()
		b["s"].add_child(_slung)
	_slung.visible = on
	if on:
		var f: Vector2 = b["f"]
		var back := f.x - f.y < 0.0
		_slung.show_behind_parent = back or away
		put(_slung, "slung2" if away and not back else "slung", f)


func rest_bed() -> void:
	if _slung != null:
		_slung.visible = false
	if carried:
		carry(_hero, false)


## The hero laid in the bed (his own picture, whatever he wears, his head on the pillow, the sheet and the straps over him), or up out of it.
func carry(hero, on: bool) -> void:
	carried = on
	_carry_seen = _t
	hero.visible = not on
	if on:
		hero.held = maxf(hero.held, 3.0)
		var n: Node2D = beds[3]["n"]
		for s in [_copy, _cover]:
			if s.get_parent() == null:
				n.add_child(s)
		_copy.visible = true
		_cover.visible = true
	else:
		_copy.visible = false
		_cover.visible = false
		hero.held = 0.0
		var at: Vector2 = beds[3]["at"]
		for k in 9:
			var p: Vector2 = at + (Vector2.ZERO if k == 0 else Vector2.from_angle(k * TAU / 8.0) * 0.7)
			if hero._clear(p.x, p.y):
				hero.world = p
				break
		hero._place()


func let_go() -> void:
	if carried:
		carry(_hero, false)
	_beam = {}
	_lens = false
	if needle_at != Vector2.INF:
		take_needle()


## Where he wheels the hero to: before his table, in the lamp's light.
func lamp_at() -> Vector2:
	# (his theatre: the open boards well before his table, nothing behind the bed but the floor; the lamp comes there after them)
	if theatre:
		return MIDDLE + Vector2(1.0, 0.4)
	var p := Iso.to_world(lamp.position) if _table_found else home
	for q in [Vector2(1.7, 1.7), Vector2(1.4, 1.4), Vector2(1.9, 0.6), Vector2(0.6, 1.9), Vector2.ZERO]:
		if m.mgr.map.fits(p.x + q.x, p.y + q.y, 0.3):
			return p + q
	return home


var _table_found := false

## (today's hall: its own table and lamp made ready by his entrance's script; the lamp is this one from the first, still and lit, and swings from half
## his life on. In a hall without them it hangs over the place he was set down at)
func _lamp_hung() -> void:
	var Cine = load("res://scripts/boss_cines/physician.gd")
	var look = m.mgr.main.look if m.mgr.main != null else null
	if not _table_found and look != null and is_instance_valid(look) and look.anew != null and not look.has_meta("physician_bed"):
		_table_found = true
		if _end < 0.0:
			lamp.position = Cine.TABLE * 2.0 + Vector2(0, 2)
	if not _table_found and look != null and is_instance_valid(look) and look.has_meta("physician_bed") and is_instance_valid(look.get_meta("physician_bed")):
		var b = look.get_meta("physician_bed")
		if b._table != null:
			_table_found = true
			b.taken = true
			if _end < 0.0:
				lamp.position = Cine.TABLE * 2.0 + Vector2(0, 2)
	var scene: bool = is_instance_valid(m) and Cine.scene_of(m) != null
	lamp.visible = not scene


## THE LAMP ON ITS RAIL, in his theatre: out of the picture till the ward goes dark; then it hangs near him and comes after him, slower than he goes; where he
## operates it swings over to him and stands: he works under his lamp.
func _lamp_goes(dt: float) -> void:
	if not theatre or _end >= 0.0 or not lamp.down:
		return
	var at: Vector2 = m.world.lerp(_hero.world, 0.35)
	var quick := 1.5
	var work := false
	if rules.act != null and str(rules.act.get("ph", "")) in ["carry", "op"]:
		work = str(rules.act["ph"]) == "op"
		at = beds[3]["at"]
		quick = 5.5
	lamp.works = work
	lamp.position = lamp.position.move_toward(to(at), dt * 60.0 * quick)
	# (however far below him on the screen the hero draws it: it hangs over what he says, never before it)
	lamp.up = move_toward(lamp.up, maxf(_high, lamp.position.y - m.position.y + 235.0), dt * 320.0)


func darken() -> void:
	_dark_to = 1.0
	lamp.lit = true
	lamp.swings = true
	lamp.down = true
	lamp.position = to(m.world.lerp(home, 0.5))
	snd(m, "dark")


# --- the boards ---

func crack(at: Vector2, f: Vector2) -> void:
	# (where the point itself has gone in, in this picture of him)
	var K := Fight.keys_of("rap", side_of(f), 20) if m.art.name == Fight.DRAWN else []
	if not K.is_empty():
		at = Iso.to_world(m.position + K[1] + Vector2(0, 5))
	_broke.open_at(at, "rap", randi() % 1000)
	_throw_wood(at, 9, 1.0)


func hole(at: Vector2) -> void:
	_broke.open_at(at, "arm", randi() % 1000)
	_throw_wood(at, 11, 1.4)


func stuck(at: Vector2) -> void:
	for i in 30:
		_feathers.append({"p": to(at) + Vector2(randf_range(-26, 26), -BED_TOP), "v": Vector2(randf_range(-95, 95), randf_range(-190, -40)), "t": 0.0, "a": randf() * TAU, "l": randf_range(4, 8)})


## THE PILLOW'S FEATHERS, WHIRLING UP under his lamp, round and round over the bed, wider and wider, as long as he cuts into it.
func whirl(at: Vector2, n: int) -> void:
	for i in n:
		_feathers.append({"c": to(at) + Vector2(randf_range(-12, 12), -BED_TOP), "w": randf() * TAU, "spin": randf_range(2.6, 4.4), "r": randf_range(30, 88), "up": randf_range(46, 124), "t": 0.0, "a": randf() * TAU, "l": randf_range(5, 9)})


## Where a blow of the hero's lands on him.
var _hits: Array = []

func struck() -> void:
	var d: Vector2 = to(_hero.world) - to(m.world)
	var at := Vector2(clampf(d.x, -13.0, 13.0), -34.0 + clampf(d.y * 0.3, -9.0, 9.0) + randf_range(-9, 9))
	if rules.dose == "green":
		at.y += 18.0
	_hits.append({"p": at, "t": _t, "a": d.angle(), "s": randi() % 99})
	if _hits.size() > 5:
		_hits.pop_front()


func _throw_wood(at: Vector2, n: int, k: float) -> void:
	for i in n:
		var a := randf_range(PI, TAU)
		_splinters.append({"p": to(at) + Vector2(cos(a) * 24 * k, sin(a) * 8), "v": Vector2(cos(a) * randf_range(40, 190), -randf_range(130, 300)) * k, "g": to(at).y + randf_range(-10, 16), "t": 0.0, "a": randf() * TAU, "w": randf_range(-9, 9), "l": randf_range(9, 20) * k})


# --- his lens ---

func lens_on() -> void:
	_lens = true
	var who: Array = range(3).filter(func(i): return beds[i]["who"])
	_alive_bed = who.pick_random() if not who.is_empty() and _wake < 0.0 else _alive_bed


func beam(at: Vector2, a: float, lit: bool) -> void:
	_beam = {"at": at, "a": a, "far": maxf(1.2, load("res://scripts/act2/physician.gd").beam_run(m.mgr.map, at, a)), "t": _t}
	if lit:
		_bones = minf(1.0, _bones + 0.2)


func lens_off(wake: float) -> void:
	_lens = false
	if _alive_bed >= 0 and beds[_alive_bed]["who"] and _wake < 0.0:
		_wake = wake


## The hero's blow at the bed of the one who lives: his straps are cut, and he runs for it.
var _uses := -1

func _cut_loose() -> void:
	var u := 0
	for q in _hero.uses:
		u += int(q)
	var struck := _uses >= 0 and u > _uses
	_uses = u
	if not struck or _alive_bed < 0 or (_wake < 0.0 and not _lens):
		return
	var b: Dictionary = beds[_alive_bed]
	var d: Vector2 = Vector2(b["at"]) - _hero.world
	if d.length() < 1.7 or (d.length() < 7.0 and d.normalized().dot(_hero.face) > 0.94):
		free_one(_alive_bed)


func free_one(i: int) -> void:
	var b: Dictionary = beds[i]
	b["who"] = false
	b["pic"] = "bed_cut"
	_bed_shown(b)
	_wake = -1.0
	_alive_bed = -1
	rules._freed += 1
	rules._count("freed")
	snd(m, "strap")
	var out := way_out(b, Vector2(b["at"]) - m.world)
	var q := _patient(out["lies"], "rise")
	q["f"] = out["f"]
	q["out"] = out
	_runners.append(q)
	_throw_sheet(b, out["f"])


func _woken() -> void:
	var b: Dictionary = beds[_alive_bed]
	var i := _alive_bed
	b["who"] = false
	b["pic"] = "bed_none"
	_bed_shown(b)
	_wake = -1.0
	_alive_bed = -1
	snd(m, "wake")
	var out := way_out(b, _hero.world - Vector2(b["at"]), true)
	var f: Vector2 = out["f"]
	var o = m.mgr.call_up("patient", out["lies"], m.pack_id, f, {"bed": 1, "bt": -1 - i, "bfx": f.x, "bfy": f.y, "lx": out["lies"].x, "ly": out["lies"].y,
		"tx": out["stands"].x, "ty": out["stands"].y, "rate": UP_RATE, "go": 1, "wait": 0.0})
	if o != null and o.h2 != null:
		o.h2.a1["called"] = m.id
		o.z_index = 1
		_risen.append(o)
		rules._count("woken")
	_throw_sheet(b, f)


## THE WAY OUT OF A BED (its iron holds whoever is in it: one set down in it never came off it): over its long side, onto the floor beside it, a place where a body
## fits and from where there is a way to the hero, so never the gap behind a row. {lies: where he lies, his floor point as he is painted (act2/patient.gd bedPlace: half a
## tile beside its middle); f: over which side; stands: where he stands}. `going`: which way he means to go: over that side first (over the other he had to come back round
## the bed); where it is all one, the side towards us, where all of it is seen; else the other; else its foot.
const LIES := 0.51
const UP_RATE := 2.3
## (those getting up as the Physician's: over the bed's iron, not behind it, till their feet are on the floor)
var _risen: Array = []

func way_out(b: Dictionary, going: Vector2, walks := false) -> Dictionary:
	var at: Vector2 = b["at"]
	var along: Vector2 = -Vector2(b["f"])
	var side: Vector2 = along.orthogonal()
	if side.x + side.y < 0.0:
		side = -side
	if side.dot(going) < -0.2 * going.length():
		side = -side
	var near := {}
	for s in [side, -side]:
		var found := false
		for down in [0.0, 0.3, 0.6, 0.9, -0.3]:
			for off in [0.87, 1.0, 1.15, 1.3, 1.5]:
				var p: Vector2 = at + s * off + along * down
				if found or not _free_floor(p):
					continue
				found = true
				var out := {"lies": at + s * LIES, "f": s, "stands": p}
				if not walks or _walks_off(p, at):
					return out
				if near.is_empty():
					near = out
	if not near.is_empty():
		return near
	for r in [1.5, 1.8, 2.2, 2.7, 3.3]:
		for k in 16:
			var p: Vector2 = at + along.rotated((k / 2 + k % 2) * (1.0 if k % 2 else -1.0) * TAU / 16.0) * r
			if _free_floor(p):
				return {"lies": at + side * LIES, "f": side, "stands": p}
	return {"lies": at + side * LIES, "f": side, "stands": m.world}


## His first three seconds on foot from `p` to the hero, as the floor's ways lead: do they take him off from his bed (`at`), and not back over it?
func _walks_off(p: Vector2, at: Vector2) -> bool:
	for i in 24:
		var to_: Vector2 = _hero.world - p
		if to_.length() < 1.4:
			return true
		p = m.mgr.map.slide(p, 0.3, (to_.normalized() if to_.length() < 2.5 else m.mgr.flow_dir(p)) * 0.1)
		if p.distance_to(at) < 0.75:
			return false
	return p.distance_to(at) > 2.2


## A body fits here, on a floor that is joined to where the hero is.
func _free_floor(p: Vector2) -> bool:
	return m.mgr.clear(p.x, p.y, 0.32) and (m.mgr.flow_dir(p) != Vector2.ZERO or p.distance_to(_hero.world) < 1.5)


## His sheet, thrown off: up over the bed's foot, turning, and down on the open boards before it, where it goes out.
var _sheets: Array = []

func _throw_sheet(b: Dictionary, f: Vector2) -> void:
	var s := Sprite2D.new()
	m.mgr.stands.add_child(s)
	put(s, "bed_cover", b["f"])
	s.scale = b["n"].scale
	_sheets.append({"s": s, "at": Vector2(b["at"]) - f * 0.02, "to": -Vector2(b["f"]) * 1.55 - f * 0.3, "t": 0.0, "k": s.scale.x, "a": randf_range(0.15, 0.35) * (-1.0 if to(b["f"]).x < 0.0 else 1.0)})
	for i in 4:
		_feathers.append({"p": to(b["at"]) + Vector2(randf_range(-20, 20), -BED_TOP), "v": Vector2(randf_range(-70, 70), randf_range(-150, -40)), "t": 0.0, "a": randf() * TAU, "l": randf_range(4, 7)})


func _step_sheet(q: Dictionary, dt: float) -> bool:
	q["t"] = float(q["t"]) + dt
	var u: float = clampf(float(q["t"]) / 0.55, 0.0, 1.0)
	var s: Sprite2D = q["s"]
	var over: Vector2 = Vector2(q["at"]) + Vector2(q["to"]) * u
	s.position = to(over) - Vector2(0, sin(u * PI) * 30.0 - u * 16.0)
	s.rotation = float(q["a"]) * u
	s.scale = Vector2(1.0 + 0.12 * sin(u * PI), 1.0 - 0.5 * u * u) * float(q["k"])
	s.modulate.a = clampf((1.9 - float(q["t"])) / 0.7, 0.0, 1.0)
	return float(q["t"]) < 1.9


## One of his patients as they are when nothing of his is on them: his own picture, no rules: he only walks.
func _patient(at: Vector2, doing: String, goal := Vector2.INF) -> Dictionary:
	# (painted anew, as those who wake are: city_small.gd)
	var key: String = ["city_patient", "city_patientw"][_dealt % 2]
	var old: bool = preload("res://scripts/hold_list.gd").held("patient")
	if old:
		key = "patient"
		if not m.mgr._figures.has(key):
			m.mgr._figures[key] = m.art.get_script().new(m.mgr._figures_dir, key, m.mgr._info)
	elif not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(CitySmall.DIR, key, CitySmall.info(), false, true)
		fig.name = "patient"
		fig.set_meta("city", key)
		m.mgr._figures[key] = fig
	var art = m.mgr._figures[key]
	var s := Sprite2D.new()
	s.centered = false
	if not old:
		s.material = _free_of_him("%s-c%d" % [key, (_dealt / 2) % 2])
	_dealt += 1
	var n := Node2D.new()
	n.add_child(s)
	m.mgr.stands.add_child(n)
	return {"n": n, "s": s, "at": at, "f": Vector2(1, 1).normalized(), "do": doing, "t": 0.0, "goal": goal, "art": art}


## Whoever is cut loose is nobody's enemy any more: his own colours without the pink edge of theirs.
static var _loose := {}

static func _free_of_him(key: String) -> ShaderMaterial:
	if not _loose.has(key):
		var M: ShaderMaterial = CitySmall.Ink.ink(CitySmall.DIR, key).duplicate()
		var i: Image = (M.get_shader_parameter("pal") as Texture2D).get_image()
		if i.is_compressed():
			i.decompress()
		i.convert(Image.FORMAT_RGBA8)
		for y in i.get_height():
			for x in i.get_width():
				var c := i.get_pixel(x, y)
				if c.r - c.g > 0.28 and c.b > 0.25:
					i.set_pixel(x, y, Color(0, 0, 0, 0) if c.a < 0.9 else Color("#2c2438"))
		M.set_shader_parameter("pal", ImageTexture.create_from_image(i))
		_loose[key] = M
	return _loose[key]


func _show_patient(q: Dictionary, dt: float) -> void:
	q["t"] = float(q["t"]) + dt
	var list := "idle"
	var fps := 10.0
	if q["do"] == "rise":
		# (out of his bed as those who wake are, in less than a second, and off)
		var out: Dictionary = q["out"]
		var u: float = float(q["t"]) * UP_RATE * 1.25
		q["at"] = Vector2(out["lies"]).lerp(out["stands"], clampf((u - 1.32) / 0.64, 0.0, 1.0))
		q["f"] = out["f"]
		q["n"].z_index = 1 if u < 1.5 else 0
		list = "rise"
		if u >= 2.1:
			q["do"] = "run"
			q["t"] = 0.0
	if q["do"] == "run":
		# (away from the Physician, for the nearest dark)
		var away: Vector2 = Vector2(q["at"]) - m.world
		var way: Vector2 = q.get("way", Vector2.ZERO)
		if way == Vector2.ZERO:
			var best := -1.0
			for k in 16:
				var w := Vector2.from_angle(k * TAU / 16.0)
				var d := 0.0
				while d < 9.0 and m.mgr.map.fits(q["at"].x + w.x * (d + 0.4), q["at"].y + w.y * (d + 0.4), 0.25):
					d += 0.4
				var good := d + 2.0 * w.dot(away.normalized())
				if good > best:
					best = good
					way = w
			q["way"] = way
		q["at"] = m.mgr.map.slide(q["at"], 0.25, way * 4.2 * dt)
		q["f"] = way
		list = "walk"
		fps = 15.0
		q["n"].modulate.a = clampf((2.6 - float(q["t"])) / 0.6, 0.0, 1.0)
	elif q["goal"] != Vector2.INF:
		var to_: Vector2 = Vector2(q["goal"]) - Vector2(q["at"])
		if to_.length() > 0.08:
			q["at"] = Vector2(q["at"]) + to_.normalized() * minf(to_.length(), float(q.get("pace", 3.2)) * dt)
			q["f"] = to_.normalized()
			list = "walk"
			fps = 13.0
		elif q.has("look"):
			q["f"] = (Vector2(q["look"]) - Vector2(q["at"])).normalized()
	var art = q["art"]
	if art == null:
		return
	if art.deferred or art.near or art.lazy:
		art.fetch()
		if not art.whole():
			return
	var n: int = maxi(1, art.count(0, list))
	var f: Dictionary = art.frame(q["f"].x, q["f"].y, list, int(float(q["t"]) * UP_RATE * 1.25 * art.fps("rise")) if list == "rise" else int(float(q["t"]) * fps) % n)
	preload("res://scripts/ink.gd").wear(q["s"], f["tex"])
	q["s"].offset = f["offset"]
	q["s"].flip_h = f["flip"]
	q["s"].scale = Vector2.ONE * float(f["scale"])
	q["n"].position = to(q["at"])


# --- what is in the glass ---

func glowing(juice: String, k: float) -> void:
	_glow = juice
	_glow_a = maxf(_glow_a, k)


func struck_hand() -> void:
	_hand_t = 0.0
	_glow = "blue"


func leave_needle(at: Vector2) -> void:
	needle_at = at
	_needle = Node2D.new()
	var s := Sprite2D.new()
	_needle.add_child(s)
	m.mgr.stands.add_child(_needle)
	put(s, "needle", Vector2(1, -1))
	_needle.position = to(at)


func take_needle() -> void:
	needle_at = Vector2.INF
	if _needle != null and is_instance_valid(_needle):
		_needle.queue_free()
	_needle = null


# --- the leeches ---

func throw_leeches(n: int, hero) -> void:
	# (near by they come down round the hero; at one who keeps his distance they are thrown where that one STANDS: whoever stays there has them on at once)
	var away: float = hero.world.distance_to(m.world)
	var far: bool = away > float(rules.FAR_OFF)
	var long := 0.55 if not far else clampf(0.55 + 0.05 * (away - 4.0), 0.6, 0.85)
	for i in n:
		var a := i * TAU / n + randf() * 0.7
		var land: Vector2 = hero.world + Vector2.from_angle(a) * (randf_range(1.1, 2.3) if not far else (0.0 if i == 0 else randf_range(0.5, 1.25)))
		if not m.mgr.map.fits(land.x, land.y, 0.2):
			land = hero.world
		var nd := Node2D.new()
		var s := Sprite2D.new()
		nd.add_child(s)
		m.mgr.stands.add_child(nd)
		_leeches.append({"n": nd, "s": s, "at": m.world + m.face * 0.7, "from": m.world + m.face * 0.7, "land": land, "t": -long - 0.05 * i, "long": long, "do": "fly", "f": m.face, "got": 0.0, "i": i})


func _step_leech(q: Dictionary, dt: float) -> bool:
	q["t"] = float(q["t"]) + dt
	var up := 0.0
	var pic_ := "leech"
	var h = _hero
	match str(q["do"]):
		"fly":
			var u := clampf(1.0 + float(q["t"]) / float(q["long"]), 0.0, 1.0)
			q["at"] = Vector2(q["from"]).lerp(q["land"], u)
			up = 62.0 * (1.0 - u) + 70.0 * u * (1.0 - u)
			q["s"].rotation = float(q["t"]) * 13.0
			if float(q["t"]) >= 0.0:
				q["do"] = "crawl"
				q["s"].rotation = 0.0
		"crawl":
			var d: Vector2 = h.world - Vector2(q["at"])
			if d.length() > 0.05:
				q["f"] = d.normalized()
			q["at"] = Vector2(q["at"]) + Vector2(q["f"]) * 2.7 * (0.5 + 0.8 * absf(sin(float(q["t"]) * 7.0))) * dt
			if d.length() < 0.42 and h.alive and h._invuln <= 0.0 and not carried:
				q["do"] = "drink"
				q["t"] = 0.0
				# (of one throw the first is heard)
				if _t - _latched > 3.0:
					snd(m, "latch")
				_latched = _t
				rules._count("leeches", true)
			elif float(q["t"]) > 6.5 or not h.alive:
				return false
		"drink":
			q["at"] = h.world + Vector2(0.02, 0.02)
			up = 22.0 + 7.0 * (int(q["i"]) % 3)
			var whole: float = h.max_life + h.max_barrier
			var by: float = float(rules.LEECH["share"]) * whole / 1.1 * dt
			if not h.untouched() and h.life > whole * 0.05:
				h.life -= by
				q["got"] = float(q["got"]) + by
			# (rolled off before it is full)
			if h._invuln > 0.0 or float(q["t"]) >= 1.1 or not h.alive:
				q["do"] = "home" if float(q["got"]) > whole * 0.012 else "crawl"
				q["way"] = [q["at"]]
				q["at"] = Vector2(q["at"]) + ((Vector2(q["at"]) - m.world).normalized().rotated(randf_range(-0.9, 0.9)) if Vector2(q["at"]).distance_to(m.world) > 0.1 else Vector2(1, 0)) * 1.5
				q["t"] = 0.0
		"home":
			pic_ = "full"
			var d2: Vector2 = m.world - Vector2(q["at"])
			if d2.length() > 0.05:
				q["f"] = d2.normalized()
			q["at"] = Vector2(q["at"]) + Vector2(q["f"]) * 1.25 * (0.4 + 0.9 * absf(sin(float(q["t"]) * 4.5))) * dt
			if q.has("way") and Vector2(q["way"][-1]).distance_to(q["at"]) > 0.3:
				q["way"].append(q["at"])
			# (a boot comes down on it: its own way back to him)
			if float(q["t"]) > 0.35 and h.alive and not carried and h.world.distance_to(q["at"]) < 0.55:
				h.life = minf(h.max_life, h.life + float(q["got"]))
				_puddles.append({"p": q["at"], "t": _t, "s": randi() % 99, "to": h})
				snd(m, "tread")
				rules._count("trodden")
				return false
			if m.dead:
				return false
			if d2.length() < 0.6:
				rules.fed(m)
				rules._count("fed")
				snd(m, "fed")
				return false
	put(q["s"], "%s%d" % [pic_, int(float(q["t"]) * (7.0 if pic_ == "leech" else 4.0)) & 1], q["f"])
	q["s"].position.y = -up
	q["n"].position = to(q["at"]) + (Vector2(0, 1) if q["do"] == "drink" else Vector2.ZERO)
	return true


# --- his end ---

func last(_of, freed: int) -> void:
	_end = 0.0
	# (his blows are over: the floor comes to rest, one break at most is left)
	_broke.close_all_but_one()
	_beam = {}
	_glow_a = 0.0
	for q in _leeches:
		q["n"].queue_free()
	_leeches = []
	_dark_to = 1.0
	lamp.lit = true
	# (his own bed, behind him, where the needle he hauls back points)
	var back: Vector2 = -m.face
	_end_bed = beds[3]
	var at: Vector2 = m.world + back * 1.15
	if not m.mgr.map.fits(at.x, at.y, 0.2):
		at = m.world
	# (an empty one that stands there already is the one; any other so near is out of the way)
	for b in beds:
		if not b["who"] and Vector2(b["at"]).distance_to(at) < Vector2(_end_bed["at"]).distance_to(at) and Vector2(b["at"]).distance_to(at) < 2.4:
			_end_bed = b
	for b in beds:
		if not is_same(b, _end_bed) and Vector2(b["at"]).distance_to(at) < 2.2:
			b["n"].create_tween().tween_property(b["n"], "modulate:a", 0.0, 0.4)
	_end_bed["goal"] = at
	_end_bed["f"] = back
	# (at least three stand there, whoever was cut loose)
	var n := maxi(3, mini(5, freed + 1))
	for i in n:
		var side := Vector2(back.y, -back.x)
		var goal: Vector2 = m.world + back * [1.25, 1.5, 2.1, 0.5, 2.6][i] + Vector2(-1, -1).normalized() * [0.55, 0.95, 0.35, 0.95, 0.8][i]
		var q := _patient(goal + back * 3.2 + side * (0.3 * i) + Vector2(-1, -1).normalized() * 1.0, "come", goal)
		q["pace"] = 5.4
		q["look"] = m.world
		q["n"].modulate.a = 0.0
		_mourners.append(q)


func _step_end(dt: float) -> void:
	var was := _end
	_end += dt
	lamp.down = true
	lamp.works = false
	# (the lamp comes along its rail to where he is, wherever that is: his end is seen)
	lamp.position = lamp.position.lerp(to(Vector2(_end_bed["goal"]) + m.face * 0.5), clampf(dt * 3.2, 0.0, 1.0))
	lamp.swings = false
	if _end < 8.4:
		for q in _mourners:
			q["n"].modulate.a = minf(1.0, q["n"].modulate.a + dt * 3.0)
	if was < 0.85 and _end >= 0.85:
		snd(m, "held")
	# (they bring it up behind him while he pulls)
	if _end < 2.4:
		var g: Vector2 = _end_bed["goal"]
		_end_bed["at"] = Vector2(_end_bed["at"]).lerp(g, clampf(dt * 5.0, 0.0, 1.0)) if _end > 0.9 else _end_bed["at"]
		_bed_shown(_end_bed)
	if was < 2.55 and _end >= 2.55:
		_end_bed["at"] = _end_bed["goal"]
		_end_bed["pic"] = "bed_beak"
		_bed_shown(_end_bed)
		snd(m, "bedded")
		preload("res://scripts/boss_voices.gd").cry(m, "death")
		if is_instance_valid(_hero):
			_hero.kick(3.0)
		for i in _mourners.size():
			var a: float = [-2.3, 2.6, -0.7, 0.9, 3.4][i]
			_mourners[i]["goal"] = Vector2(_end_bed["at"]) + Vector2.from_angle(a) * 1.35
			_mourners[i]["pace"] = 1.5
			_mourners[i]["look"] = _end_bed["at"]
	if was < 3.9 and _end >= 3.9:
		_end_bed["pic"] = "bed_hat"
		_bed_shown(_end_bed)
		snd(m, "sheet")
	if was < 4.5 and _end >= 4.5:
		lamp.lit = false
		_dark_to = 0.0
		snd(m, "out")
	if was < 7.4 and _end >= 7.4:
		for i in _mourners.size():
			var q: Dictionary = _mourners[i]
			q["goal"] = Vector2(q["at"]) + (Vector2(q["at"]) - Vector2(_end_bed["at"])).normalized() * 5.0 + Vector2(-1.5, 0.5)
			q["pace"] = 1.7
			q.erase("look")
	if _end > 8.4:
		for q in _mourners:
			q["n"].modulate.a = maxf(0.0, q["n"].modulate.a - dt * 1.4)


# --- every frame ---

func follow(_of) -> void:
	pass


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m) or _hero == null or not is_instance_valid(_hero):
		_all_gone()
		return
	_t += dt
	# (his entrance draws him at his own size over himself: a tenth taller only once it lets go of him)
	m.look = 1.0 if m.get("cine") != null else Fight.BIG
	_lamp_hung()
	# (what he says stands before his lamp, whatever way the two go: drawn on a slip of its own over it, not with his figure under it)
	if not m.dead and m.get("cine") == null and m._said_t > 0.0:
		m.say_over = true
		if m._say_node != null:
			m._say_node.z_index = 52
	dark = move_toward(dark, _dark_to, dt / (0.9 if _dark_to > dark else 0.6))
	_dark_seen()
	_lamp_goes(dt)
	if house != null:
		_lights(dt)
	if not _beam.is_empty() and _t - float(_beam["t"]) > 0.05:
		_beam_a = move_toward(_beam_a, 0.0, dt * 6.0)
		if _beam_a <= 0.0:
			_beam = {}
	elif not _beam.is_empty():
		_beam_a = move_toward(_beam_a, 1.0, dt * 7.0)
	var marked: bool = rules._double > 0.0 and not m.dead
	_bones = move_toward(_bones, 0.0, dt * 3.0) if not (marked and not _beam.is_empty()) else _bones
	# (what is in him glows on, less and less towards its end)
	var d: String = rules.dose
	if d != "" and not m.dead:
		_glow = d
		_glow_a = move_toward(_glow_a, 0.75, dt * 3.0)
	elif rules.act == null or int(rules.act["i"]) != 2:
		_glow_a = move_toward(_glow_a, 0.0, dt * 3.0)
	if _hand_t >= 0.0:
		_hand_t += dt
		if _hand_t > 0.5:
			_hand_t = -1.0
	if not m.dead:
		_cut_loose()
		if _wake > 0.0:
			_wake -= dt
			if _wake <= 0.0:
				_woken()
	_leeches = _leeches.filter(func(q):
		if _step_leech(q, dt):
			return true
		q["n"].queue_free()
		return false)
	for q in _runners:
		_show_patient(q, dt)
	_runners = _runners.filter(func(q):
		if float(q["t"]) < 2.6 or q["do"] == "rise":
			return true
		q["n"].queue_free()
		return false)
	_risen = _risen.filter(func(o):
		if not is_instance_valid(o):
			return false
		if o.h2 != null and int(o.h2.a1.get("bed", 0)) > 0 and (o.h2.act == null or float(o.h2.act["t"]) < 1.5) and not o.dead:
			return true
		o.z_index = 0
		return false)
	_sheets = _sheets.filter(func(q):
		if _step_sheet(q, dt):
			return true
		q["s"].queue_free()
		return false)
	for q in _mourners:
		_show_patient(q, dt)
	if _end >= 0.0:
		_step_end(dt)
	# (a hole in the boards holds nobody: it slows)
	for q in _broke.holes:
		if q["kind"] == "arm" and float(q["shut"]) < 0.0 and _hero.world.distance_to(q["p"]) < 0.62:
			_hero.chill(0.2, 0.4)
	for q in _puffs:
		q["t"] = float(q["t"]) + dt
		q["p"] = Vector2(q["p"]) + Vector2(q["v"]) * dt
	_puffs = _puffs.filter(func(q): return float(q["t"]) < 0.7)
	_broke.step(dt, [])
	_boards.step(dt, _signs_now())
	_camera(dt)
	_lamp_on_him()
	for list in [_splinters, _feathers]:
		for q in list:
			q["t"] = float(q["t"]) + dt
	_splinters = _splinters.filter(func(q): return float(q["t"]) < 0.9)
	_feathers = _feathers.filter(func(q): return float(q["t"]) < 2.4)
	_tracks = _tracks.filter(func(q): return _t - float(q["t"]) < 2.2)
	_puddles = _puddles.filter(func(q): return _t - float(q["t"]) < 3.0)
	_carry_shown()


## THE PICTURE A QUARTER NEARER while he fights: eased in as he wakes, out again once he is gone.
const NEAR := 1.25
## In his theatre as near as his page has it, as long as the two are near each other; whoever keeps his distance has them both in the picture all the same:
## it stands between them, and goes back as far as they are apart. It looks up a little, to his lamp.
const NEAR_ANEW := 1.5
const FAR_ANEW := 1.08
const UP_ANEW := 40.0

func _camera(dt: float) -> void:
	var cam: Camera2D = _hero._cam
	if cam == null or m.get("cine") != null:
		return
	var on: bool = _hero.alive and _hero.world.distance_to(m.world) < 14.0 and _end < 9.2
	var want: float = (NEAR_ANEW if theatre else NEAR) if on else 1.0
	var d: Vector2 = m.position - _hero.position
	if theatre and on:
		var half: Vector2 = cam.get_viewport_rect().size * 0.5
		want = clampf(minf(half.x * 0.86 / (absf(d.x) * 0.5 + 70.0), half.y * 0.86 / (absf(d.y) * 0.5 + 118.0)), FAR_ANEW, NEAR_ANEW)
	if _zoom == want and want == 1.0 and _lean == Vector2.ZERO:
		return
	_zoom += (want - _zoom) * (1.0 - exp(-dt * (2.2 if want >= _zoom else 4.0)))
	if absf(want - _zoom) < 0.002:
		_zoom = want
	cam.zoom = Vector2(_zoom, _zoom)
	# (and it leans to him when he is off from the hero, so that he is never out at its edge)
	var to_ := Vector2.ZERO
	if theatre and on:
		to_ = d * 0.5 + Vector2(0, -UP_ANEW - 30.0 * dark)
		if _end >= 0.0 and _end_bed.has("goal"):
			to_ = (to(_end_bed["goal"]) - _hero.position) * 0.7 + Vector2(0, -UP_ANEW - 30.0)
	elif on and d.length() > 130.0 and _end < 0.0:
		to_ = (d * 0.6 * clampf((d.length() - 130.0) / 130.0, 0.0, 1.0)).clamp(Vector2(-230, -105), Vector2(230, 70))
	_lean += (to_ - _lean) * (1.0 - exp(-dt * 3.4))
	if not on and _lean.length() < 0.6:
		_lean = Vector2.ZERO
	cam.offset += _lean.round()


func _exit_tree() -> void:
	if is_instance_valid(_sfx) and is_same(_sfx.mix, OTHERS):
		_sfx.mix = {}
	if _zoom != 1.0 and is_instance_valid(_hero) and _hero._cam != null:
		_hero._cam.zoom = Vector2.ONE
	if house != null and is_instance_valid(house):
		house.fight_light({})
		house.make_way(false)


func _lamp_on_him() -> void:
	var M = m._sprite.material
	if M == null or m.art.name != Fight.DRAWN:
		return
	var d: Vector2 = lamp.foot() - m.position
	var way := Vector2(clampf(d.x / 60.0, -1.0, 1.0), -0.8).normalized()
	var near: float = clampf(1.5 - (d * Vector2(1, 2)).length() / 190.0, 0.0, 1.0)
	M.set_shader_parameter("way", way)
	# (at his work he stands beside its light, not in it: it takes his edges and what is turned to it, the coat stays dark)
	var beside: float = 0.45 if m._list == "op" else 1.0
	M.set_shader_parameter("lamp", (lamp.glow * dark * near * beside if house != null else lamp.glow) if lamp.visible else 0.0)
	M.set_shader_parameter("foot", m._sprite.global_position.y)
	M.set_shader_parameter("high", 40.0 if m._list in ["ratrun", "ratidle"] else (78.0 if m._list == "push" else (150.0 if m._list == "op" else 116.0)))
	# (and what is in his glass, from where it is in this picture of him)
	var J: Array = LIGHT[_glow if _glow_a > 0.05 else ""]
	M.set_shader_parameter("glass", Vector3(_glass_at.x, _glass_at.y, 128.0 if _glow_a > 0.05 else 84.0))
	M.set_shader_parameter("glass_hot", Vector3(J[1].r, J[1].g, J[1].b))
	M.set_shader_parameter("glass_k", _glass_k if m.get("cine") == null else 0.0)


## WHAT IS IN HIS GLASS LIGHTS HIM AND THE FLOOR (his page): [the deep of its light, the heart of it].
const LIGHT := {"": [Color("#4f9a30"), Color("#a6ee4a")], "red": [Color("#d0242a"), Color("#ff6a44")], "green": [Color("#2cb428"), Color("#86f03c")], "blue": [Color("#4a3ce0"), Color("#8478ff")]}
const GREY := Color(0.66, 0.68, 0.6)
var _glass_at := Vector2.ZERO
var _glass_foot := Vector2.ZERO
var _glass_k := 0.0
var _lens_k := 0.0
var _day := 0.0
var _work_k := 0.0
var _on := 0.0

## Where it is now: the middle of the glass in this very picture of him, and the boards under it.
func _glass_now(dt: float) -> void:
	var there := 0.0
	var K: Array = []
	if not m.dead or float(m._dead_for) < 1.9:
		var n: int = m.art.count(0, m._list) if m.art.name == Fight.DRAWN else 0
		if n > 0:
			K = Fight.keys_of(m._list, side_of(m.face), clampi(int(m._anim_t * m.art.fps(m._list)), 0, n - 1))
	if not K.is_empty() and K[0] != Vector2.ZERO:
		_glass_at = m.position + K[0]
		_glass_foot = m.position + Vector2(K[0].x, minf(6.0, K[0].y * 0.12 + 4.0))
		there = 0.62
	elif _slung != null and _slung.visible:
		_glass_at = beds[3]["n"].position + Vector2(0, -16)
		_glass_foot = beds[3]["n"].position
		there = 0.62
	elif not m.dead:
		# (no needle in his hands: it is in him)
		_glass_at = m.position + Vector2(0, -40 if rules.dose != "green" else -16)
		_glass_foot = m.position
	# (in his own colour, what he has taken, it is all round him)
	if _glow_a > 0.05 and not m.dead:
		there = lerpf(there, 1.05 if _glow != "green" else 0.9, _glow_a)
		if m._list != "needle" and m._list != "sleep":
			_glass_foot = m.position + to(m.face) * (0.9 if m._list == "clubhit" and m._anim_t > 0.7 else 0.0)
			_glass_at = m.position + Vector2(0, -34.0 if rules.dose != "green" else -8.0)
	_glass_k = move_toward(_glass_k, there, dt * 5.0)


## THE HALL'S LIGHT, moment by moment, as his page has it (house_anew.gd fight_light): by day the ward's own and a wide light where they fight; the lens
## on, or his own glass filling, the ward a third darker, so that one sees it; half his life, and only the lamp is left; his end, and light in every window.
func _lights(dt: float) -> void:
	_glass_now(dt)
	var scene: bool = m.get("cine") != null
	_on = 0.0 if scene else move_toward(_on, 0.0 if _end > 11.0 else 1.0, dt / (0.5 if _end < 0.0 else 2.0))
	_lens_k = move_toward(_lens_k, 1.0 if not _beam.is_empty() else 0.0, dt * 4.0)
	if _end >= 4.5:
		_day = move_toward(_day, 1.0, dt * 1.3)
	if _on <= 0.0:
		house.fight_light({})
		return
	var amb := Color(0.92, 0.91, 0.94).lerp(Color(0.58, 0.59, 0.79), dark)
	var juice: float = _glow_a if _glow != "" and not m.dead else 0.0
	amb = amb * lerpf(1.0, lerpf(0.75, 0.88, dark), maxf(_lens_k, juice))
	# (and while he operates all of it goes to the bed)
	_work_k = move_toward(_work_k, 1.0 if lamp.works and _end < 0.0 else 0.0, dt * 2.5)
	amb = amb * lerpf(1.0, 0.76, _work_k)
	amb = amb.lerp(Color(1.3, 1.17, 1.06), _day)
	var foot: Vector2 = lamp.foot() if dark > 0.0 or lamp.down else to(home)
	var strong: float = lerpf(0.3 * (1.0 - 0.8 * maxf(_lens_k, juice)), 0.98 * lamp.glow, dark)
	strong = lerpf(strong, 0.42, _day)
	var J: Array = LIGHT[_glow if _glow_a > 0.05 else ""]
	var wide: float = lerpf(104.0, 205.0 if _glow != "green" else 180.0, _glow_a) * (1.0 + 0.025 * sin(_t * 9.0))
	var cone := Vector4(0, 0, 0, 1)
	var cone2 := Vector2(0, 0.24)
	if not _beam.is_empty():
		var L: Vector2 = _beam["at"]
		cone = Vector4(L.x, L.y, _beam["a"], minf(float(_beam["far"]), 14.0))
		cone2 = Vector2(_beam_a, rules.LENS["half"])
	house.fight_light({"on": _on, "amb": amb, "pool": Vector4(foot.x, foot.y, lerpf(lerpf(330.0, 200.0, dark), 420.0, _day), strong),
		"glass": Vector4(_glass_foot.x, _glass_foot.y, wide, _glass_k * (1.0 - _day)), "deep": J[0], "hot": J[1], "cone": cone, "cone2": cone2,
		"shade": lerpf(0.42, 0.62, dark) * _on, "under": 1.0 if dark > 0.5 and lamp.glow > 0.3 else 0.0})
	# (and on all that is his own in it)
	for b in beds:
		var a: float = b["n"].modulate.a
		b["n"].modulate = Color(house.light_on(b["n"].position), a)
	for list in [_leeches, _runners, _mourners]:
		for q in list:
			if is_instance_valid(q["n"]):
				var a2: float = q["n"].modulate.a
				q["n"].modulate = Color(house.light_on(q["n"].position) * (GREY if q.has("do") and q.has("art") else Color.WHITE), a2)
	if _needle != null and is_instance_valid(_needle):
		_needle.modulate = house.light_on(_needle.position)


func _carry_shown() -> void:
	if not carried:
		return
	# (his rules let go of him without a word: he is up)
	if _t - _carry_seen > 0.3 or m.dead or not _hero.alive:
		carry(_hero, false)
		return
	_hero.held = maxf(_hero.held, 0.2)
	_hero.world = beds[3]["at"]
	_hero._place()
	_hero.visible = false
	var f: Vector2 = beds[3]["f"]
	var along := to(f)
	_copy.texture = _hero._sprite.texture
	_copy.material = _hero._sprite.material
	_copy.centered = true
	_copy.rotation = along.angle() + PI / 2.0
	_copy.scale = Vector2.ONE * 0.94
	_copy.position = along.normalized() * 9.0 + Vector2(0, -BED_TOP - 5.0)
	_copy.flip_h = along.x < 0.0
	put(_cover, "bed_cover", f)
	var low: float = beds[3]["s"].position.y if rules.act != null and str(rules.act.get("ph", "")) == "op" else 0.0
	_copy.position.y += low
	_cover.position.y = low


func _all_gone() -> void:
	if carried and _hero != null and is_instance_valid(_hero):
		_hero.visible = true
		_hero.held = 0.0
	for b in beds:
		if is_instance_valid(b["n"]):
			b["n"].queue_free()
	for list in [_leeches, _runners, _mourners]:
		for q in list:
			if is_instance_valid(q["n"]):
				q["n"].queue_free()
	for q in _sheets:
		if is_instance_valid(q["s"]):
			q["s"].queue_free()
	if _needle != null and is_instance_valid(_needle):
		_needle.queue_free()
	if _floor != null and is_instance_valid(_floor):
		_floor.queue_free()
	for n in [_boards, _broke]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	queue_free()


# --- the dark, and the lamp in it ---

## The ward's dark over all but the lamp's pool, the hero, the Physician and what is in his glass: one rectangle over the screen, multiplied.
const DARK := """shader_type canvas_item;
render_mode unshaded, blend_mul;
uniform float a = 0.0; uniform float cool = 0.0;
uniform vec2 lamp; uniform float lit = 1.0; uniform vec2 hero; uniform vec2 him; uniform vec4 glass : source_color = vec4(0.0); uniform vec2 glass_at;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float pool(vec2 c, vec2 r) { return clamp(1.25 - length((w - c) / r), 0.0, 1.0); }
void fragment() {
	vec2 g = floor(w / 4.0);
	float n = fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453) * 0.12;
	float l = pool(lamp, vec2(330.0, 178.0)) * lit * 1.1;
	float p = max(pool(hero - vec2(0.0, 30.0), vec2(120.0, 96.0)), pool(him - vec2(0.0, 48.0), vec2(200.0, 160.0)));
	float k = clamp(floor((max(l, p) + n) * 6.0) / 6.0, 0.0, 1.0);
	vec3 c = mix(vec3(0.22, 0.24, 0.42), mix(vec3(1.0), vec3(1.12, 1.02, 0.86), step(p, l) * lit), k);
	c += glass.rgb * glass.a * pool(glass_at, vec2(190.0, 110.0)) * 0.5;
	// (the boards under the lamp a little cooler than he is, so that he stands out from them)
	float off = clamp(l - p * 1.6, 0.0, 1.0);
	c = mix(vec3(1.0), c, a) * mix(vec3(1.0), vec3(0.74, 0.86, 0.98), cool * floor(off * 5.0 + 0.5) / 5.0);
	COLOR = vec4(c, 1.0);
}"""


func _make_dark() -> ColorRect:
	var r := ColorRect.new()
	r.size = Vector2(3200, 2000)
	r.z_index = 45
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var s := Shader.new()
	s.code = DARK
	r.material = ShaderMaterial.new()
	r.material.shader = s
	r.visible = false
	return r


func _dark_seen() -> void:
	lamp.dark = dark
	var box: Rect2 = lamp.shade()
	lamp.behind = false
	for q in [[m, 128.0 if m.h2 != null and rules.dose != "green" else 60.0], [_hero, 78.0]]:
		if is_instance_valid(q[0]) and box.intersects(Rect2(q[0].position - Vector2(26, q[1]), Vector2(52, q[1]))):
			lamp.behind = true
	if theatre and m.get("cine") != null:
		# (in the dark of his entrance they are only guessed at)
		for i in 4:
			beds[i]["s"].modulate = Color(0.2, 0.2, 0.32)
	elif beds[0]["s"].modulate.r < 0.5:
		for i in 4:
			beds[i]["s"].modulate = Color.WHITE
	# (the house painted anew has the page's light: `_lights`)
	if house != null:
		_dark_node.visible = false
		return
	_dark_node.visible = lamp.visible
	if not _dark_node.visible:
		return
	_dark_node.position = _hero.position - _dark_node.size / 2.0
	var s: ShaderMaterial = _dark_node.material
	s.set_shader_parameter("a", dark)
	s.set_shader_parameter("cool", lamp.glow)
	s.set_shader_parameter("lamp", lamp.foot())
	s.set_shader_parameter("lit", lamp.glow)
	s.set_shader_parameter("hero", _hero.position)
	s.set_shader_parameter("him", m.position if _end < 2.5 else to(_end_bed["at"]))
	var g: Color = JUICE[_glow][1]
	s.set_shader_parameter("glass", Color(g, _glow_a))
	s.set_shader_parameter("glass_at", m.position)


## THE OIL LAMP OF HIS ENTRANCE on its chain: a dented tin shade with a brass rim, its light straight down out of its mouth; it swings, slowly.
class Lamp extends Node2D:
	## (how high its mouth hangs over its place on the floor)
	var up := 186.0
	## (it thins as soon as somebody is behind it: nothing hides a blow)
	var behind := false
	var _thin := 1.0
	const TIN: Array[Color] = [Color("#16282c"), Color("#24423e"), Color("#3e6450"), Color("#6e9468"), Color("#b0c88c")]
	const RIM: Array[Color] = [Color("#784a2c"), Color("#b07634"), Color("#e2aa50"), Color("#fad682")]
	var lit := true
	var glow := 0.0
	var dark := 0.0
	var _t := 0.0
	var _sw := 0.0
	var swings := false
	var _amp := 0.0
	## (his theatre: drawn up to the roof, 1, or let down on its chain; and still over his work)
	var drawn := 0.0
	var down := false
	var works := false
	## (how far its light swings along the floor)
	var throw_ := 330.0

	func _process(dt: float) -> void:
		_t += dt
		_thin = move_toward(_thin, 0.3 if behind else 1.0, dt / 0.2)
		self_modulate.a = _thin
		glow = move_toward(glow, 1.0 if lit else 0.0, dt * (1.6 if lit else 7.0))
		_amp = move_toward(_amp, (0.07 if works else 0.34) if swings else 0.012, dt * (0.9 if works else 0.3))
		# (let down it falls, catches on its chain and jumps once)
		if down and drawn > 0.0:
			drawn = maxf(0.0, drawn - dt / 0.7)
		_sw = _amp * sin(_t * 1.45) if lit else lerpf(_sw, -0.12, minf(1.0, dt * 1.5))
		queue_redraw()

	## (the box of its shade, on the screen of the place)
	func shade() -> Rect2:
		return Rect2(position + Vector2(sin(_sw) * 190.0 - 54.0, -up - 40.0 - _up_by()), Vector2(108, 78))

	func _up_by() -> float:
		return 420.0 * drawn * drawn - (14.0 * sin(clampf((0.25 - drawn) / 0.25, 0.0, 1.0) * PI) if down else 0.0)

	## (where its light falls on the floor: it goes further than the lamp does)
	func foot() -> Vector2:
		return position + Vector2(sin(_sw) * throw_, sin(_sw * 0.5) * 26.0)

	func _draw() -> void:
		if drawn > 0.95:
			return
		var lift := _up_by()
		var top := Vector2(0, -up - 260.0 - lift)
		var at := Vector2(sin(_sw) * 190.0, -up - lift + 26.0 * (1.0 - cos(_sw * 2.0)))
		var c := cos(-_sw * 0.8)
		var s := sin(-_sw * 0.8)
		var P := func(u: float, v: float) -> Vector2: return at + Vector2(u * c - v * s, u * s + v * c)
		if glow > 0.02 and dark > 0.02:
			air(self, P, foot() - position, 205.0, 40.0, dark * glow)
		chain(self, top, P.call(0.0, -34.0), 1.0)
		tin(self, P, glow, _t)

	## (its light in the air, from its mouth to `f` on the floor, `wide` there and `deep`: blades, dark between them)
	static func air(on: CanvasItem, P: Callable, f: Vector2, wide: float, deep: float, k: float) -> void:
		for i in 9:
			var u0 := -1.0 + i * 2.0 / 9.0
			var u1 := u0 + 2.0 / 9.0 * (0.62 + 0.3 * sin(i * 2.4))
			var a := (0.03 + 0.03 * absf(sin(i * 1.7))) * k
			on.draw_colored_polygon(PackedVector2Array([P.call(u0 * 36.0, 22.0), P.call(u1 * 36.0, 22.0), f + Vector2(u1 * wide, deep * (1.0 - u1 * u1)), f + Vector2(u0 * wide, deep * (1.0 - u0 * u0))]), Color(1.0, 0.8, 0.46, a))

	## (its chain, link by link, one flat and one on edge; `k`: how large)
	static func chain(on: CanvasItem, top: Vector2, l: Vector2, k: float) -> void:
		if l.distance_to(top) < 1.0:
			return
		var way := (l - top).normalized()
		var side := way.orthogonal()
		var n := maxi(1, int(l.distance_to(top) / (9.0 * k)))
		var link := func(z: Vector2, w: float, h: float, col: Color) -> void:
			var a := side * w * k
			var b := way * h * k
			on.draw_colored_polygon(PackedVector2Array([z - a - b * 0.6, z - a * 0.5 - b, z + a * 0.5 - b, z + a - b * 0.6, z + a + b * 0.6, z + a * 0.5 + b, z - a * 0.5 + b, z - a + b * 0.6]), col)
		# (the rings that show their face; then those between, on edge, each through two of them)
		for i in range(0, n + 1, 2):
			var z := top.lerp(l, float(i) / n)
			link.call(z, 4.9, 7.6, Color("#0a0818"))
			link.call(z, 3.8, 6.4, Color("#6c687c"))
			link.call(z + side * 0.9 * k, 2.9, 5.6, Color("#4a465c"))
			link.call(z, 1.6, 4.0, Color("#0a0818"))
		for i in range(1, n + 1, 2):
			var z := top.lerp(l, float(i) / n)
			link.call(z, 2.3, 6.6, Color("#0a0818"))
			link.call(z, 1.2, 5.6, Color("#96929f"))

	## THE LAMP ITSELF: green enamel, a brass collar and a brass lip, the light orange in it. `P`: from its own places (its mouth's middle at 0, 22; the collar's top at 0, -36)
	## to those of `on`. In his entrance too (boss_cines/physician.gd): it is the same lamp.
	static func tin(on: CanvasItem, P: Callable, glow: float, t: float) -> void:
		var poly := func(pts: Array, col: Color) -> void:
			var q := PackedVector2Array()
			for z in pts:
				q.append(P.call(z[0], z[1]))
			on.draw_colored_polygon(q, col)
		poly.call([[-11, -36], [11, -36], [13, -24], [51, 17], [52, 26], [-52, 26], [-51, 17], [-13, -24]], Color("#0a0818"))
		for q in [[-10, -6, -49, -34, 2], [-6, -1, -34, -12, 4], [-1, 4, -12, 14, 3], [4, 8, 14, 36, 1], [8, 10, 36, 49, 0]]:
			poly.call([[q[0], -24], [q[1], -24], [q[3], 18], [q[2], 18]], TIN[q[4]])
		poly.call([[16, -8], [24, -4], [22, 6], [13, 2]], TIN[0])
		for q in [[-49, -12, 3], [-12, 14, 2], [14, 49, 1]]:
			poly.call([[q[0], 17], [q[1], 17], [q[1], 22], [q[0], 22]], RIM[q[2]])
		poly.call([[-9, -35], [9, -35], [11, -24], [-11, -24]], RIM[1])
		var e: Array = []
		for i in 20:
			e.append([cos(i * TAU / 20.0) * 45.0, 22.0 + sin(i * TAU / 20.0) * 9.0])
		poly.call(e, Color("#100c1c").lerp(Color("#d67830"), glow))
		if glow > 0.3:
			poly.call(e.map(func(q): return [q[0] * 0.8, 22.0 + (q[1] - 22.0) * 0.8]), Color("#ffc868"))
			var fl := 2.0 * sin(t * 17.0)
			poly.call([[-14, 23], [-6, 19], [1, 20], [9, 18], [14, 23], [7, 33 + fl], [0, 36 - fl], [-8, 32]], Color("#ffe296"))
			poly.call([[-6, 23], [0, 21], [6, 23], [2, 31], [-2, 30]], Color("#fffce4"))
		else:
			poly.call([[-6, 22], [6, 22], [5, 32], [-5, 32]], Color("#4a5460"))


# --- drawn on the floor ---

static func _h(i: int, j: int, k: int) -> float:
	return fposmod(sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453, 1.0)


## A flat piece: right whichever way round it lies, and nothing where it has no width.
static func _pg(c: CanvasItem, p: PackedVector2Array, col: Color) -> void:
	var k := PackedColorArray([col, col, col])
	if p.size() <= 4:
		c.draw_primitive(PackedVector2Array([p[0], p[1], p[2]]), k, PackedVector2Array())
		if p.size() == 4:
			c.draw_primitive(PackedVector2Array([p[0], p[2], p[3]]), k, PackedVector2Array())
		return
	var t := Geometry2D.triangulate_polygon(p)
	for i in range(0, t.size(), 3):
		c.draw_primitive(PackedVector2Array([p[t[i]], p[t[i + 1]], p[t[i + 2]]]), k, PackedVector2Array())


func _draw_floor(c: CanvasItem) -> void:
	if m == null or not is_instance_valid(m) or _hero == null or not is_instance_valid(_hero):
		return
	# (the wheels' two lines in the dust)
	for k in [-1, 1]:
		var line0 := PackedVector2Array()
		var dark0 := PackedColorArray()
		for i in _tracks.size() + 1:
			var q = _tracks[i] if i < _tracks.size() else null
			# (unbroken as long as it rolled; a new line where it was set down anew)
			if q == null or (i > 0 and Vector2(_tracks[i - 1]["p"]).distance_to(q["p"]) > 1.2):
				if line0.size() > 1:
					c.draw_polyline_colors(line0, dark0, 4.0)
				line0 = PackedVector2Array()
				dark0 = PackedColorArray()
			if q != null:
				var f: Vector2 = q["f"]
				line0.append(to(Vector2(q["p"]) + Vector2(f.y, -f.x) * 0.3 * k))
				dark0.append(Color(WOOD[1], 0.5 * clampf((2.2 - (_t - float(q["t"]))) / 1.4, 0.0, 1.0)))
	for q in _puddles:
		_smear(c, q)
	_leech_ways(c)
	if house == null:
		_glass_light(c)
	_draw_beam(c)
	_drips(c)


## The sand on them, trodden violet: what is broken is this floor.
const SAND: Array[Color] = [Color("#4b3f62"), Color("#6a5b7c"), Color("#8c7a95")]

## The hall's light on what is drawn on its floor at `at` (dots); and a colour in it.
func _light(at: Vector2) -> Color:
	return house.light_on(at) if house != null else Color.WHITE


static func _by(col: Color, l: Color, a: float) -> Color:
	return Color(minf(1.0, col.r * l.r), minf(1.0, col.g * l.g), minf(1.0, col.b * l.b), col.a * a)


# --- where he will strike ---

const RIM := Color("#ff4f8a")
const GOLD := Color("#ffdf8e")

## WHERE A BLOW WILL LAND, SAID BY THE ROOM (ph_boards.gd): each sign is what his thing does to these old boards before it falls, and runs from him to where
## that is. There is nothing drawn round it. {id, box, env, lift, k, deep, hot, ...}: which boards are at it, how far up or down they go, what comes up there.
func _signs_now() -> Array:
	var out: Array = []
	if rules == null or m.dead or m.get("cine") != null:
		return out
	var at: Vector2 = m.world
	var f: Vector2 = m.face
	var J: Array = LIGHT[rules.dose if rules.dose != "" else ""]
	if rules.act == null:
		if rules.dose == "green":
			_dart_sign(out, J)
		return out
	var t: float = rules.act["t"]
	match str(rules.ACTS[rules.act["i"]]["id"]):
		"physician:rap":
			# (THE RAP: the boards bend up where it will come down, from his foot outwards; each tap makes them jump)
			var hit: float = rules.RAP["hit"]
			if t < hit:
				var k := clampf((t - 0.04) / (hit - 0.04), 0.0, 1.0)
				var jump := 0.0
				for z in rules.RAP["taps"]:
					if t >= float(z):
						jump += exp(-(t - float(z)) * 9.0)
				var side := f.orthogonal()
				var mid: float = (float(rules.RAP["at"]) + float(rules.RAP["to"]) + float(rules.RAP["over"])) / 3.0
				var env := func(p: Vector2) -> float:
					var v := p - at
					var fwd := v.dot(f)
					var d := Vector2(fwd - mid, v.dot(side)).length() / 1.06
					return clampf((1.2 - d) / 0.62, 0.0, 1.0) * clampf((t - 0.03 - 0.07 * fwd) / 0.16, 0.0, 1.0)
				out.append({"id": "rap", "box": Rect2(at + f * mid, Vector2.ZERO).grow(1.35), "env": env, "lift": 4.0 + 17.0 * k * k + 6.0 * jump, "k": k, "wash": 0.14 + 0.1 * dark, "sheets": 0.8, "deep": J[0], "hot": J[1], "nails": true, "sand": true})
		"physician:club":
			# (THE RED ARM: its great shade falls on them and grows darker; under it they give, and the joints burn)
			var hit2: float = rules.CLUB["hit"]
			if t < hit2:
				var o: Vector2 = rules.beside(at, f, 1, float(rules.CLUB["at"]), -0.15)
				var r: float = rules.CLUB["r"]
				var k2 := clampf(t / hit2, 0.0, 1.0)
				var on := clampf(t / 0.12, 0.0, 1.0)
				var way := (o - at).normalized()
				# (a fist, its knuckles outward, and the arm it hangs on)
				var fist := func(p: Vector2) -> float:
					var v := p - o
					var w := v.angle() - way.angle()
					return v.length() / (r * (1.0 + 0.07 * cos(w * 4.0) + 0.04 * cos(w)))
				var arm := func(p: Vector2) -> float:
					var v := p - at
					var s := v.dot(way)
					return 1.0 if s > -1.1 and s < 1.4 and absf(v.dot(way.orthogonal())) < 0.34 + 0.1 * s else 0.0
				var env2 := func(p: Vector2) -> float:
					return maxf(clampf((1.2 - float(fist.call(p))) / 0.7, 0.0, 1.0), 0.07 * float(arm.call(p))) * on
				var shade := func(p: Vector2) -> float:
					var d: float = fist.call(p)
					return maxf(clampf((1.16 - d) / 0.16, 0.0, 1.0) * (1.0 if d < 0.8 else 0.8), 0.7 * float(arm.call(p))) * on * (0.4 + 0.6 * k2)
				out.append({"id": "club", "box": Rect2(at, Vector2.ZERO).expand(o).grow(1.95), "env": env2, "lift": -1.5 - 10.0 * pow(k2, 1.5), "k": k2, "deep": J[0], "hot": J[1], "shade": shade, "sheets": 0.3 * k2, "sand": true})
		"physician:bed":
			_bed_sign(out, at, f)
	return out


## ON ALL FOURS: the green runs ahead of him along the joints, board after board and ever faster, to where he will end; and is put out behind him.
func _dart_sign(out: Array, J: Array) -> void:
	var goes: bool = not rules._dart.is_empty()
	if not goes and (rules._dart_show or rules.dose_t >= float(rules.MODE_FOR["green"])):
		return
	var crouch: float = rules.DART["crouch"]
	var q: float = 1.0 if goes else clampf(float(rules._still) / crouch, 0.0, 1.0)
	var way: Vector2 = rules._dart["way"] if goes else rules.dart_way(m, _hero)
	var at: Vector2 = m.world
	var far: float = (float(rules._dart["far"]) - float(rules._dart["gone"]) if goes else rules.dart_far(m, _hero)) + 0.45
	var half: float = rules.DART["r"]
	var side := way.orthogonal()
	# (how long since it came by there: below 0, not yet)
	var front := func(p: Vector2) -> float:
		var s := (p - at).dot(way)
		if goes:
			return 1.0 if s > 0.1 else -1.0
		return (q - 0.82 * pow(clampf(s / far, 0.0, 1.0), 0.55)) * crouch
	var env := func(p: Vector2) -> float:
		var v := p - at
		var s := v.dot(way)
		if s < -0.1 or s > far:
			return 0.0
		var by: float = front.call(p)
		if by < 0.0:
			return 0.0
		return clampf((half + 0.17 - absf(v.dot(side))) / 0.26, 0.0, 1.0) * (0.42 + 0.58 * exp(-by * 9.0))
	out.append({"id": "dart", "box": Rect2(at, Vector2.ZERO).expand(at + way * far).grow(half + 0.2), "env": env, "front": front, "lift": 10.0, "k": q, "wash": 0.34 + 0.22 * dark, "thick": 1.35, "deep": J[0], "hot": J[1], "scraps": true, "sand": true, "sheets": 0.75})


## THE BED: its two wheels draw their tracks ahead of it, two grooves of light in the wood, splinters standing up along them; its own shade leans into the lane, and
## the boards between them rattle. Down the ward with it; and on it, under the lamp, the boards it stands on burn till the knife comes down.
func _bed_sign(out: Array, at: Vector2, f: Vector2) -> void:
	var ph: String = rules.act["ph"]
	var pt: float = rules.act["pt"]
	if ph == "aim" or ph == "run":
		var k := clampf(pt / float(rules.BED["aim"]), 0.0, 1.0) if ph == "aim" else 1.0
		var from: Vector2 = at + f * float(rules.BED["off"])
		var far: float = float(rules.BED["far"]) - (float(rules.act.get("run", 0.0)) if ph == "run" else 0.0)
		var n := 0.9
		while n < far and m.mgr.map.fits(from.x + f.x * n, from.y + f.y * n, 0.2):
			n += 0.3
		n = maxf(1.2, n)
		var half: float = rules.BED["half"]
		var side := f.orthogonal()
		var tip: float = 0.6 + (n - 0.6) * pow(minf(1.0, k / 0.85), 1.7)
		var front := func(p: Vector2) -> float:
			var s := (p - from).dot(f)
			return (k - 0.85 * pow(clampf((s - 0.6) / maxf(0.1, n - 0.6), 0.0, 1.0), 0.59)) * 0.8 if k < 1.0 else 1.0
		var env := func(p: Vector2) -> float:
			var v := p - from
			var s := v.dot(f)
			if s < 0.4 or s > n:
				return 0.0
			var by: float = front.call(p)
			return 0.0 if by < 0.0 else clampf((half + 0.17 - absf(v.dot(side))) / 0.3, 0.0, 1.0) * (0.45 + 0.55 * exp(-by * 8.0))
		var shade := func(p: Vector2) -> float:
			var v := p - from
			return clampf(1.25 - (v.dot(f) - 0.4) / 3.8, 0.0, 1.0) * (1.0 if absf(v.dot(side)) < half + 0.05 else 0.0) * minf(1.0, k * 2.5)
		out.append({"id": "bed", "box": Rect2(from, Vector2.ZERO).expand(from + f * n).grow(half + 0.2), "env": env, "front": front, "lift": 6.0, "k": k, "deep": LAMPLIT[1], "hot": LAMPLIT[2], "shade": shade, "sheets": 0.12, "wash": 0.0,
			"over_all": _grooves.bind(from, f, tip)})
	elif ph == "op" and not rules.act.has("cut") and carried:
		var b: Vector2 = beds[3]["at"]
		var k4 := clampf((float(rules.BED["op_from"]) + pt) / float(rules.BED["op_hit"]), 0.0, 1.0)
		var env4 := func(p: Vector2) -> float:
			return clampf((1.25 - (p - b).length() / 1.05) / 0.6, 0.0, 1.0)
		out.append({"id": "op", "box": Rect2(b, Vector2.ZERO).grow(1.4), "env": env4, "lift": 2.0 + 6.0 * k4 * k4, "k": k4, "deep": LAMPLIT[1], "hot": LAMPLIT[2], "nails": true})


## THE TWO FURROWS its wheels tear, ahead of it as far as `tip`: long bare stretches, the sand and the skin of the boards scraped off, pale wood under it, deep at one
## edge, some light down in them; a few slivers, no two as long, all leaning the way it runs; here and there the end of a board sprung up.
func _grooves(n, S: Dictionary, over: float, from: Vector2, f: Vector2, tip: float) -> void:
	var side := f.orthogonal()
	var k: float = S["k"]
	var last := smoothstep(0.72, 0.84, k)
	var hot: Color = LAMPLIT[2].lerp(LAMPLIT[3], last)
	var rim := RIM.lerp(GOLD, last)
	var base := from.dot(f)
	for w in [-1, 1]:
		# (cut at places of the floor, not of the bed: they stay where they are as it comes on)
		var i := int(floorf((base + 0.5) / 2.1)) - 1
		while (i - 1) * 2.1 - base < tip:
			var a0: float = i * 2.1 + 0.9 * (_h(i, w, 61) - 0.5) - base
			var a1: float = (i + 1) * 2.1 + 0.9 * (_h(i + 1, w, 61) - 0.5) - base - 0.12 - 0.3 * _h(i, w, 62)
			var id := i
			i += 1
			var s0 := maxf(a0, 0.5)
			var s1 := minf(a1, tip)
			if s1 - s0 < 0.12:
				continue
			var off: float = 0.37 * w + 0.07 * (_h(id, w, 63) - 0.5)
			var steps := maxi(2, ceili((s1 - s0) / 0.17))
			var far: Array = []
			var near: Array = []
			for j in steps + 1:
				var s := lerpf(s0, s1, float(j) / steps)
				# (it bites in, runs broad, and comes out torn; its edges torn)
				var u := clampf((s - a0) / (a1 - a0), 0.0, 1.0)
				var g := id * 97 + int(roundf((s - a0) / 0.17))
				var wide: float = 0.125 * (minf(1.0, 0.5 + u * 9.0) * minf(1.0, (1.0 - u) * 8.0 + 0.3)) * (0.8 + 0.4 * _h(id, w, 64)) * (0.86 + 0.28 * _h(g, w, 77))
				var mid := off + 0.025 * sin(s * 1.7 + id)
				far.append(to(from + f * s + side * (mid - wide * (0.85 + 0.5 * _h(g, w, 65)))))
				near.append(to(from + f * s + side * (mid + wide * (0.85 + 0.5 * _h(g, w, 66)))))
			# (before it and after it the same scratches, single, thin: the wheel scrapes before it bites)
			for j in 5:
				var q := off + 0.2 * (_h(id * 5 + j, w, 78) - 0.5)
				var b0: float = a0 - 0.32 * _h(id * 5 + j, w, 79) if j < 2 else a1 - 0.08
				var b1: float = a0 + 0.1 if j < 2 else a1 + 0.1 + 0.42 * _h(id * 5 + j, w, 79)
				if b0 > 0.5 and b1 < tip:
					var o := to(from + f * b0 + side * q)
					n._stroke(o, to(from + f * b1 + side * (q + 0.02)), 1.5, Color(_by(Color("#c79a72"), _light(o), 0.85 * over)), 0.7, Color(_by(Color("#c79a72"), _light(o), 0.4 * over)))
			for j in steps:
				var P := [far[j], far[j + 1], near[j + 1], near[j]]
				# (which of its edges lies further from us: there it is deep)
				if (P[0] as Vector2).y > (P[3] as Vector2).y:
					P = [near[j], near[j + 1], far[j + 1], far[j]]
				var g := id * 97 + j
				var l := _light((P[0] + P[2]) / 2.0)
				var pale: Color = Color("#b98d68").lerp(Color("#dcb890"), _h(g, w, 67))
				n._flat(P[0], P[1], P[2], P[3], Color(_by(pale, l, over)))
				n._flat(P[0], P[1], P[1].lerp(P[2], 0.24), P[0].lerp(P[3], 0.24), Color(_by(n.RAW[0], l, over)))
				# (scratches along it)
				for y in [0.5, 0.74]:
					if _h(g, w, 68 + int(y * 4.0)) > 0.3:
						n._stroke(P[0].lerp(P[3], y), P[1].lerp(P[2], y), 0.9, Color(_by(n.RAW[1], l, 0.75 * over)))
				n._stroke(P[3], P[2], 1.0, Color(_by(SAND[2], l, 0.7 * over)))
				# (and down at its deep edge the light: strong in the middle of a stretch, gone at its ends)
				var u0 := sin(clampf((lerpf(s0, s1, float(j) / steps) - a0) / (a1 - a0), 0.0, 1.0) * PI)
				var u1 := sin(clampf((lerpf(s0, s1, float(j + 1) / steps) - a0) / (a1 - a0), 0.0, 1.0) * PI)
				var head := exp(-(tip - s1) * 1.6) * (1.0 - last)
				var q0: Vector2 = P[0].lerp(P[3], 0.2)
				var q1: Vector2 = P[1].lerp(P[2], 0.2)
				var c0 := (0.8 + 1.0 * k + 0.3 * last) * u0 + 2.0 * head
				var c1 := (0.8 + 1.0 * k + 0.3 * last) * u1 + 2.0 * head
				n._stroke(q0, q1, c0 + 0.8, Color(rim, 0.9 * over * minf(1.0, u0 + head)), c1 + 0.8, Color(rim, 0.9 * over * minf(1.0, u1 + head)))
				n._stroke(q0, q1, c0 * 0.45, Color(hot, over * minf(1.0, u0 + head)), c1 * 0.45, Color(hot, over * minf(1.0, u1 + head)))
			# (its slivers: three, two, one or none to a stretch, thin, long and short, laid over the way it runs)
			for j in 3:
				var r := _h(id * 3 + j, w, 70)
				if r < 0.42 + 0.2 * j:
					continue
				var s := lerpf(a0 + 0.1, a1 - 0.15, _h(id * 3 + j, w, 71))
				if s < 0.55 or s > tip:
					continue
				var d := 1.0 if _h(id * 3 + j, w, 72) > 0.5 else -1.0
				var long: float = [0.62, 0.26, 0.12][(id + j + (1 if w > 0 else 0)) % 3 if id >= 0 else j] * (0.75 + 0.6 * _h(id * 3 + j, w, 73))
				var o := to(from + f * s + side * (off + 0.07 * d))
				var e := to(from + f * (s + long) + side * (off + d * (0.09 + 0.16 * long))) - Vector2(0, 2.0 + 6.0 * long)
				var thick := 2.2 + 3.0 * long
				var l := _light(o)
				n._stroke(o + Vector2(0, 1.6), e + Vector2(1.0, 4.0 + 5.0 * long), thick, Color(n.DARK, 0.35 * over), 0.6, Color(n.DARK, 0.1 * over))
				n._stroke(o, e, thick + 1.4, Color(n.DARK, 0.7 * over), 1.0)
				n._stroke(o, e, thick, Color(_by(n.RAW[1], l, over)), 0.5)
				n._stroke(o - Vector2(0, 0.7), e, thick * 0.45, Color(_by(n.RAW[2], l, over)), 0.4)
			# (the end of a board beside it, sprung: every second stretch or so)
			if _h(id, w, 74) > 0.5:
				var s := lerpf(a0, a1, 0.3 + 0.4 * _h(id, w, 75))
				if s > 0.8 and s < tip:
					var c: Vector2 = from + f * s + side * (off + 0.2 * w)
					var y: float = floorf(c.y / 0.25) * 0.25
					var x0: float = c.x - 0.5
					var x1: float = c.x + 0.2
					var l := _light(to(c))
					var z := 3.5 + 3.0 * _h(id, w, 76)
					var P := [to(Vector2(x0, y)), to(Vector2(x1, y)) - Vector2(0, z), to(Vector2(x1, y + 0.25)) - Vector2(0, z), to(Vector2(x0, y + 0.25))]
					n._flat(P[3], P[2], to(Vector2(x1, y + 0.25)), P[3], Color(Holes.DEEP[0], 0.8 * over))
					n._flat(P[1], P[2], to(Vector2(x1, y + 0.25)), to(Vector2(x1, y)), Color(Holes.DEEP[1], 0.8 * over))
					# (its picture the hall's own: its end torn, the pale wood in it)
					_broke._skin([Vector2(x0, y), Vector2(x1, y), Vector2(x1, y + 0.25), Vector2(x0, y + 0.25)], P, Color(1.1, 1.1, 1.1, over), n)
					var e2 := to(Vector2(0.12, 0.0))
					n._quad(P[1], P[1] + e2, P[1].lerp(P[2], 0.45) + e2 * 0.2, P[1].lerp(P[2], 0.45), Color(_by(n.RAW[2], l, over)), Color(_by(n.RAW[2], l, over)), Color(_by(n.RAW[1], l, over)), Color(_by(n.RAW[2], l, over)))
					n._quad(P[1].lerp(P[2], 0.45), P[1].lerp(P[2], 0.45) + e2 * 0.2, P[2] + e2 * 0.7, P[2], Color(_by(n.RAW[2], l, over)), Color(_by(n.RAW[1], l, over)), Color(_by(n.RAW[2], l, over)), Color(_by(n.RAW[2], l, over)))
					n._flat(P[3], P[2], P[2] + Vector2(0, 2.2), P[3] + Vector2(0, 0.6), Color(_by(n.RAW[1], l, over)))
					

## WHERE A LEECH WILL COME DOWN: what drips from it is there before it: drop after drop out of the jar bursts on the boards, dark and wet, the enemy's pink in
## them, gold at the last; and its own small shade, that grows.
func _drips(c: CanvasItem) -> void:
	for q in _leeches:
		if q["do"] != "fly":
			continue
		var o := to(q["land"])
		var u := clampf(1.0 + float(q["t"]) / float(q["long"]), 0.0, 1.0)
		var last := smoothstep(0.72, 0.84, u)
		var id := int(o.x * 3.0) + int(o.y)
		for i in 9:
			var on := 0.07 * i
			var d := Vector2.from_angle(_h(id, i, 71) * TAU) * (5.0 + 19.0 * _h(id, i, 72)) * Vector2(1.0, 0.5)
			var v := (u - on) / 0.16
			if v < 0.0:
				continue
			if v < 1.0:
				_pg(c, PackedVector2Array([o + d + Vector2(-0.9, -46.0 * (1.0 - v) - 7.0), o + d + Vector2(0.9, -46.0 * (1.0 - v) - 7.0), o + d + Vector2(0.0, -46.0 * (1.0 - v))]), Color(LIFE[2], 0.9))
				continue
			var big := (2.6 + 3.6 * _h(id, i, 73)) * minf(1.0, 0.5 + (v - 1.0) * 0.5)
			var e := PackedVector2Array()
			for z in 9:
				var w := Vector2.from_angle(z * TAU / 9.0) * big * (0.7 + 0.6 * _h(id + i, z, 74))
				e.append(o + d + Vector2(w.x * 1.35, w.y * 0.62))
			_pg(c, e, Color("#150a1e", 0.88))
			c.draw_line(e[1], e[2], Color(RIM.lerp(GOLD, last), 0.95), 1.6)
			c.draw_line(e[2], e[3], Color(RIM.lerp(GOLD, last), 0.95), 1.6)
			c.draw_line(e[6], e[7], Color(LIFE[2], 0.7), 1.0)
		var body := PackedVector2Array()
		for z in 10:
			var w := Vector2.from_angle(z * TAU / 10.0) * (0.85 + 0.3 * _h(id, z, 75)) * (0.35 + 0.65 * u)
			body.append(o + Vector2(w.x * 11.0, w.y * 4.6))
		_pg(c, body, Color("#0d0616", 0.3 + 0.45 * u))


## THE WAY EACH FULL ONE HAS CRAWLED, from where it let go of the hero: a wet thread of his light on the boards; it shows whose life that is, and where it goes.
func _leech_ways(c: CanvasItem) -> void:
	for q in _leeches:
		if q["do"] != "home" or not q.has("way") or q["way"].size() < 2:
			continue
		var line := PackedVector2Array()
		for p in q["way"]:
			line.append(to(p))
		line.append(to(q["at"]))
		c.draw_polyline(line, Color("#0c1e36", 0.85), 7.0)
		c.draw_polyline(line, Color(LIFE[1], 0.95), 3.0)
		c.draw_polyline(line, Color(LIFE[3], 0.7), 1.0)


## A LEECH TRODDEN FLAT: a dark smear, wet; gone after 3 s.
func _smear(c: CanvasItem, q: Dictionary) -> void:
	var a := clampf((3.0 - (_t - float(q["t"]))) / 1.0, 0.0, 1.0)
	if a <= 0.0:
		return
	var o := to(q["p"])
	var s: int = q["s"]
	var w := Vector2.from_angle(-0.5 + _h(1, s, 1))
	for z in [[1.0, Color("#0d0a18")], [0.74, Color("#1e1830")]]:
		var e := PackedVector2Array()
		for i in 14:
			var u := Vector2(cos(i * TAU / 14.0) * 23.0, sin(i * TAU / 14.0) * 7.5) * float(z[0]) * (0.94 + 0.12 * _h(i, s, 6))
			e.append(o + Vector2(u.x * w.x - u.y * w.y, (u.x * w.y + u.y * w.x) * 0.8))
		_pg(c, e, Color(z[1], 0.9 * a))
	c.draw_line(o + Vector2(-9, -2), o + Vector2(3, -3), Color(LIFE[2], 0.75 * a), 2.0)
	c.draw_line(o + Vector2(8, 0), o + Vector2(12, 0), Color(LIFE[3], 0.6 * a), 2.0)


## WHAT IS IN HIS GLASS on the boards: between the bars of its cage, along the boards, dying away; no rim.
func _glass_light(c: CanvasItem) -> void:
	if _glow_a <= 0.02 or _glow == "" or m.dead:
		return
	var at: Vector2 = m.position
	var K := Fight.keys_of(m._list, side_of(m.face), clampi(int(m._anim_t * m.art.fps(m._list)), 0, maxi(0, m.art.count(0, m._list) - 1))) if m.art.name == Fight.DRAWN else []
	if not K.is_empty():
		at += Vector2(K[0].x, 0)
	var col: Color = JUICE[_glow][0]
	var pale: Color = JUICE[_glow][1]
	var beat := 0.9 + 0.1 * sin(_t * 9.0)
	# (one uneven patch, brighter towards him; no spokes and no rim)
	for z in [[1.0, col, 0.1], [0.8, col, 0.1], [0.6, col, 0.13], [0.38, pale, 0.14]]:
		var e := PackedVector2Array()
		for i in 26:
			var w := i * TAU / 26.0
			var far := 128.0 * float(z[0]) * beat * (0.92 + 0.1 * sin(w * 3.0 + 1.0) + 0.07 * sin(w * 7.0) + 0.05 * _h(i, 9, 3))
			e.append(at + Vector2(cos(w) * far, sin(w) * far * 0.5))
		_pg(c, e, Color(z[1], float(z[2]) * _glow_a))


func _draw_beam(c: CanvasItem) -> void:
	if _beam.is_empty() or _beam_a <= 0.0:
		return
	var L: Vector2 = _beam["at"]
	var a: float = _beam["a"]
	var far: float = minf(float(_beam["far"]), 13.0)
	var hf: float = rules.LENS["half"]
	# (out of the glass itself, held before his beak, down on to the boards)
	var eye := to(L) + Vector2(0, -50)
	var K := Fight.keys_of("lens", side_of(m.face), clampi(int(m._anim_t * 12.0), 0, 21))
	if m._list == "lens" and not K.is_empty() and K[2] != Vector2.ZERO:
		eye = m.position + K[2]
	if house != null:
		# (from the glass straight down to the boards, in blades, as wide there as it lights them)
		var run_ := minf(far, 9.0)
		var side := (to(L + Vector2.from_angle(a) * run_) - eye).orthogonal().normalized()
		if side.dot(to(L + Vector2.from_angle(a + hf) * run_) - eye) < 0.0:
			side = -side
		for i in 5:
			var u0 := -1.0 + i * 0.4
			var u1 := u0 + 0.4 * (0.55 + 0.35 * _h(i, 5, 5))
			_pg(c, PackedVector2Array([eye + side * u0 * 7.0, eye + side * u1 * 7.0, to(L + Vector2.from_angle(a + hf * u1) * run_), to(L + Vector2.from_angle(a + hf * u0) * run_)]), Color(1.0, 0.86, 0.72, 0.17 * _beam_a))
		return
	# (one pale cone, its middle a tone paler, each with a hard edge)
	var Old = load("res://scripts/act2/physician.gd")
	for z in [[1.0, 0.27], [0.56, 0.3]]:
		var cone := PackedVector2Array([eye])
		for i in 13:
			# (each of its rays as far as the wall lets it)
			var w := a + (-1.0 + i / 6.0) * hf * float(z[0])
			cone.append(to(L + Vector2.from_angle(w) * clampf(Old.beam_run(m.mgr.map, L, w), 1.2, far + 1.5)))
		_pg(c, cone, Color(0.99, 0.95, 0.8, float(z[1]) * _beam_a))


# --- drawn over everybody ---

func _draw_air(c: CanvasItem) -> void:
	if m == null or not is_instance_valid(m) or _hero == null or not is_instance_valid(_hero):
		return
	_sweep(c)
	# (the dust behind his wheels: low torn rags of it along the boards, two tones, thinning from its tail; never a ball)
	for q in _puffs:
		var tq: float = float(q["t"]) / 0.7
		var rp: float = float(q["r"]) * (0.7 + 1.0 * tq)
		var op := to(q["p"]) + Vector2(0, -3.0 - 9.0 * tq)
		var lp := _light(op)
		for z in [[1.0, Color("#5c4a60"), 0.0], [0.62, Color("#94808c"), 2.0]]:
			var ep := PackedVector2Array()
			for i in 15:
				var w8 := i * TAU / 15.0
				var ragged := 0.62 + 0.55 * _h(i, q["s"], 2) + (0.25 if i % 4 == 0 else 0.0)
				ep.append(op + Vector2(cos(w8) * 1.75 + 0.25 * (_h(i, q["s"], 4) - 0.5), sin(w8) * 0.46) * rp * float(z[0]) * ragged - Vector2(0, float(z[2])))
			_pg(c, ep, _by(z[1], lp, 0.72 * (1.0 - tq) * (1.0 - tq)))
	for q in _hits:
		var th := _t - float(q["t"])
		if th > 0.16 or m.dead:
			continue
		var o: Vector2 = m.position + Vector2(q["p"])
		for i in 7:
			var w0 := Vector2.from_angle(float(q["a"]) + (i - 3) * 0.42 + 0.3 * _h(i, q["s"], 1))
			var r0 := 4.0 + 90.0 * th * (0.5 + _h(i, q["s"], 2))
			_pg(c, PackedVector2Array([o + w0 * r0, o + w0.orthogonal() * 2.0 + w0 * (r0 + 3.0), o + w0 * (r0 + 11.0 * (1.0 - th * 5.0)), o - w0.orthogonal() * 2.0 + w0 * (r0 + 3.0)]), Color("#fff4d0") if i % 2 else Color("#bce8b8"))
	for q in _splinters:
		var t: float = q["t"]
		var p: Vector2 = Vector2(q["p"]) + Vector2(q["v"]) * t + Vector2(0, 430.0 * t * t)
		if p.y > float(q["g"]) and t > 0.2:
			p.y = q["g"]
		var w := Vector2.from_angle(float(q["a"]) + float(q["w"]) * minf(t, 0.6)) * float(q["l"]) / 2.0
		var n := w.orthogonal().normalized() * 2.5
		var a := clampf((0.9 - t) / 0.25, 0.0, 1.0)
		# (one end sawn square, the other torn to a point; sand on its upper side, raw wood where it broke)
		var lw := _light(Vector2(p.x, float(q["g"])))
		_pg(c, PackedVector2Array([p - w - n * 1.3, p + w * 0.5 - n * 1.1, p + w * 1.35, p + w * 0.75 + n * 0.4, p + w * 0.35 + n, p - w + n * 1.3]), _by(WOOD[2], lw, a))
		_pg(c, PackedVector2Array([p - w - n * 1.3, p + w * 0.5 - n * 1.1, p + w * 0.4, p - w]), _by(SAND[1] if int(float(q["a"]) * 7.0) % 3 else WOOD[3], lw, a))
		c.draw_line(p + w * 0.5 - n * 1.1, p + w * 1.35, _by(WOOD[4], lw, a), 1.4)
	for q in _feathers:
		var t2: float = q["t"]
		var p4 := Vector2.ZERO
		if q.has("c"):
			var out := 1.0 - exp(-2.2 * t2)
			var w4: float = float(q["w"]) + float(q["spin"]) * t2
			p4 = Vector2(q["c"]) + Vector2(cos(w4) * float(q["r"]) * out, sin(w4) * float(q["r"]) * out * 0.42 - float(q["up"]) * out + 16.0 * t2 * t2)
		else:
			p4 = Vector2(q["p"]) + Vector2(q["v"]) * (1.0 - exp(-3.0 * t2)) / 3.0 * 2.2 + Vector2(9.0 * sin(t2 * 4.0 + float(q["a"])), 34.0 * t2)
		var w3 := Vector2.from_angle(float(q["a"]) + 1.3 * sin(t2 * 3.0)) * float(q["l"])
		var n2 := w3.orthogonal() * 0.32
		var a4 := clampf((2.4 - t2) / 0.6, 0.0, 1.0)
		# (its one half in the light, its other in its own shade; the quill)
		_pg(c, PackedVector2Array([p4 - w3 * 1.15, p4 + n2 * 1.5, p4 + w3 * 1.15, p4 - n2 * 1.5]), Color(0.16, 0.12, 0.28, a4 * 0.75))
		_pg(c, PackedVector2Array([p4 - w3, p4 + n2, p4 + w3]), Color(0.72, 0.72, 0.8, a4))
		_pg(c, PackedVector2Array([p4 - w3, p4 - n2, p4 + w3]), Color(1.0, 0.98, 0.92, a4))
	# (the light in the glass itself)
	if not _beam.is_empty() and _beam_a > 0.05 and m._list == "lens":
		var K0 := Fight.keys_of("lens", side_of(m.face), clampi(int(m._anim_t * 12.0), 0, 21))
		if not K0.is_empty() and K0[2] != Vector2.ZERO:
			var e0: Vector2 = m.position + K0[2]
			c.draw_circle(e0, 8.0, Color(1.0, 0.95, 0.76, 0.75 * _beam_a))
	# (in the light of the lens)
	if not _beam.is_empty() and _beam_a > 0.2:
		for i in 3:
			var b: Dictionary = beds[i]
			if b["who"] and _in_beam(b["at"]):
				_bones_in(c, b, i == _alive_bed)
	elif _wake > 0.0 and _alive_bed >= 0:
		_coal(c, _ribs_of(beds[_alive_bed]), 0.55 + 0.3 * sin(_t * 6.0))
	if _bones > 0.05 and _hero.alive and not carried:
		_bones_hero(c)
	# (his hand, while the glass fills: a glint on it says where to strike)
	if rules.act != null and int(rules.act["i"]) == 2 and rules.juice != "blue" and not m.dead:
		var at: float = rules.act["t"]
		if at > float(rules.NEEDLE["from"]) and at < float(rules.NEEDLE["to"]):
			var K := Fight.keys_of("needle", side_of(m.face), clampi(int(at * 12.0), 0, 25))
			if not K.is_empty():
				var p5: Vector2 = m.position + K[1]
				var r2 := 7.0 + 3.0 * sin(_t * 20.0)
				for w4 in [Vector2(1, 0), Vector2(0, 1)]:
					_pg(c, PackedVector2Array([p5 - w4 * r2, p5 + w4.orthogonal() * 2.0, p5 + w4 * r2, p5 - w4.orthogonal() * 2.0]), Color("#fff8e0"))
	if _hand_t >= 0.0:
		for i in 14:
			var w5 := i * TAU / 14.0 + _h(i, 3, 3)
			var p6: Vector2 = m.position + Vector2(20.0 * signf(m.face.x - m.face.y), -44) + Vector2.from_angle(w5) * (20.0 + 90.0 * _hand_t * (0.5 + _h(i, 1, 2))) + Vector2(0, 160.0 * _hand_t * _hand_t)
			c.draw_rect(Rect2(p6, Vector2(4, 4)), Color(JUICE["blue"][1], 1.0 - 2.0 * _hand_t))


func _in_beam(p: Vector2) -> bool:
	var d: Vector2 = p - Vector2(_beam["at"])
	return d.length() < float(_beam["far"]) + 0.8 and absf(wrapf(atan2(d.y, d.x) - float(_beam["a"]), -PI, PI)) < float(rules.LENS["half"]) + 0.6 / maxf(1.0, d.length())


func _bone(c: CanvasItem, a: Vector2, b: Vector2, w: float, col := BONE) -> void:
	c.draw_line(a, b, Color(EDGE, col.a), w + 3.0)
	c.draw_line(a, b, col, w)
	for p in [a, b]:
		c.draw_circle(p, w * 0.75, col)


func _skull(c: CanvasItem, p: Vector2, r: float, way: float, col := BONE) -> void:
	c.draw_circle(p, r + 1.5, Color(EDGE, col.a))
	c.draw_circle(p, r, col)
	c.draw_rect(Rect2(p + Vector2(-r * 0.5 + way * r * 0.25, r * 0.3), Vector2(r, r * 0.9)), col)
	for e in [-0.15, 0.6]:
		c.draw_circle(p + Vector2(way * r * float(e), r * 0.05), r * 0.27, Color(EDGE, col.a))


func _cage(c: CanvasItem, a: Vector2, b: Vector2, w: float, col := BONE) -> void:
	var u := (b - a).normalized()
	var n := u.orthogonal()
	for z in [[3.0, Color(EDGE, col.a)], [0.0, col]]:
		c.draw_line(a, b, z[1], 2.0 + float(z[0]))
		for i in 5:
			var p := a.lerp(b, 0.12 + 0.17 * i)
			var r := w * (0.72 + 0.5 * sin(0.4 + i * 0.5))
			for s in [-1.0, 1.0]:
				c.draw_polyline(PackedVector2Array([p, p + n * s * r * 0.7 - u * 2.0, p + n * s * r + u * 3.0]), z[1], 2.0 + float(z[0]))


func _on_bed(b: Dictionary, along: float, up: float, across := 0.0) -> Vector2:
	var f: Vector2 = b["f"]
	return to(Vector2(b["at"])) + to(f) .normalized() * along * (0.62 + 0.38 * absf(to(f).normalized().x)) + Vector2(0, -BED_TOP - up) + to(Vector2(f.y, -f.x)).normalized() * across


func _ribs_of(b: Dictionary) -> Vector2:
	return _on_bed(b, 7.0, 6.0)


func _bones_in(c: CanvasItem, b: Dictionary, alive: bool) -> void:
	var col := Color("#ffce8c") if alive else Color("#f0ecd2")
	col.a = _beam_a
	var way := signf(to(b["f"]).x) if absf(to(b["f"]).x) > 0.1 else 1.0
	_bone(c, _on_bed(b, -8, 5), _on_bed(b, -19, 7), 2.6, col)
	_bone(c, _on_bed(b, -19, 7), _on_bed(b, -31, 5), 2.6, col)
	_cage(c, _on_bed(b, 18, 6), _on_bed(b, -8, 5), 8.0, Color("#ff9642", _beam_a) if alive else col)
	_skull(c, _on_bed(b, 27, 9), 6.5, -way, col)
	if alive:
		_coal(c, _ribs_of(b), _beam_a)


## A COAL BETWEEN HIS RIBS, that beats: no outline; it lights the sheet from inside.
func _coal(c: CanvasItem, p: Vector2, a: float) -> void:
	var beat := 0.86 + 0.2 * pow(absf(sin(_t * 3.4)), 3.0)
	for q in [[30.0, 0.1], [22.0, 0.14], [15.0, 0.2]]:
		var pts := PackedVector2Array()
		for i in 12:
			pts.append(p + Vector2.from_angle(i * TAU / 12.0) * float(q[0]) * beat * (0.8 + 0.35 * _h(i, int(q[0]), int(_t * 7.0))) * Vector2(1.25, 0.8))
		_pg(c, pts, Color(EMBER[1], float(q[1]) * a))
	for k in 4:
		var pts2 := PackedVector2Array()
		var r := [9.0, 7.4, 5.4, 3.2][k] as float
		for i in 9:
			pts2.append(p + Vector2.from_angle(i * TAU / 9.0) * r * beat * (0.78 + 0.35 * _h(i, k, 8)))
		_pg(c, pts2, Color(EMBER[k], a))
	for u in [-5.0, 0.5, 6.0]:
		c.draw_polyline(PackedVector2Array([p + Vector2(u + 2, -9), p + Vector2(u, -3), p + Vector2(u, 3), p + Vector2(u + 2, 9)]), Color(0.36, 0.05, 0.07, a), 1.6)


## THE HERO IN THE LIGHT OF THE LENS: every bone of him, whoever he is.
func _bones_hero(c: CanvasItem) -> void:
	var o: Vector2 = _hero.position + Vector2(0, -float(_hero._lift))
	var way := signf(_hero.face.x - _hero.face.y) if absf(_hero.face.x - _hero.face.y) > 0.05 else 1.0
	var col := Color(0.89, 1.0, 0.98, _bones)
	var w := sin(_t * 11.0) * (5.0 if _hv() > 0.5 else 0.0)
	_pg(c, PackedVector2Array([o + Vector2(-13, -44), o + Vector2(13, -44), o + Vector2(15, -20), o + Vector2(10, 0), o + Vector2(-10, 0), o + Vector2(-15, -20)]), Color(0.03, 0.1, 0.2, 0.62 * _bones))
	for s in [-1.0, 1.0]:
		var hip := o + Vector2(4.0 * s, -25)
		var knee := o + Vector2(8.0 * s + w * s + 2.0 * way, -13)
		_bone(c, hip, knee, 3.0, col)
		_bone(c, knee, o + Vector2(9.0 * s + w * s * 1.6, -1), 3.0, col)
		var sh := o + Vector2(9.0 * s, -43)
		var el := o + Vector2(14.0 * s - w * s * 0.4, -33)
		_bone(c, sh, el, 2.6, col)
		_bone(c, el, o + Vector2(8.0 * s + 6.0 * way, -26), 2.6, col)
	_bone(c, o + Vector2(-5, -25), o + Vector2(5, -25), 3.6, col)
	_cage(c, o + Vector2(0, -46), o + Vector2(0, -27), 9.0, col)
	_skull(c, o + Vector2(2.0 * way, -55), 7.5, way, col)


func _hv() -> float:
	return rules._hv.length()


## THE SHEET THE GLASS ITSELF SWEEPS as it comes down (and the fist): from where it was to where it is, picture by picture.
func _sweep(c: CanvasItem) -> void:
	var list: String = m._list
	if m.dead or rules.act == null or not (list == "rap" or list == "clubhit") or m.art.name != Fight.DRAWN:
		_trail = []
		return
	var i := int(m._anim_t * 20.0)
	var hit := 20 if list == "rap" else 15
	if i < hit - 4 or i > hit + 4:
		_trail = []
		return
	var s := side_of(m.face)
	var pts: Array = []
	for k in range(hit - 3, mini(i, hit) + 1):
		var K := Fight.keys_of(list, s, k)
		if K.is_empty() or (list == "clubhit"):
			continue
		pts.append([K[0], K[1]])
	if pts.size() < 2:
		return
	var fade := clampf(1.0 - (float(m._anim_t) - hit / 20.0) / 0.2, 0.0, 1.0)
	var o: Vector2 = m.position
	var piv := Vector2(0, -52)
	var last_n := (pts.size() - 1) * 7
	for z in [[0.0, 1.0, 0.34], [0.35, 1.0, 0.42], [0.7, 1.0, 0.6]]:
		var a := PackedVector2Array()
		var b := PackedVector2Array()
		for n in last_n + 1:
			var g := n / 7.0
			var q0: Array = pts[mini(int(g), pts.size() - 2)]
			var q1: Array = pts[mini(int(g) + 1, pts.size() - 1)]
			var u := g - minf(int(g), pts.size() - 2)
			var tip := _round(piv, q0[1], q1[1], u)
			var mid := _round(piv, q0[0], q1[0], u)
			var thin := pow(float(n) / last_n, 0.8)
			a.append(o + tip)
			b.append(o + tip.lerp(mid, (1.0 - float(z[0])) * thin * (0.85 + 0.3 * _h(n, 4, 2))))
		for n in last_n:
			_pg(c, PackedVector2Array([a[n], a[n + 1], b[n + 1] + Vector2(0.1, 0.1), b[n]]), Color(JUICE[""][1] if float(z[0]) > 0.5 else JUICE[""][0], float(z[2]) * fade * (0.3 + 0.7 * n / last_n)))


## (from `a` to `b` round `o`, as an arm goes)
static func _round(o: Vector2, a: Vector2, b: Vector2, u: float) -> Vector2:
	var p := a - o
	var q := b - o
	return o + Vector2.from_angle(p.angle() + wrapf(q.angle() - p.angle(), -PI, PI) * u) * lerpf(p.length(), q.length(), u)
