## THE LAST OF THE FLESHMANCER: HIS GREAT HAND (flesh_onearm.gd ONE_ARM, off; the rest of his end: flesh_onearm_end.gd). His arm bursts, and the hand comes down on its five fingers where it is, and stands, the
## fire of his staff in its stitches. The fire sputters and goes out: the stitches are black, the fingers give way under it, the flesh slides off it in a few large pieces, and its bones come down in a heap on
## the spot; one knuckle rolls a little way, and lies still. The staff falls last.
## It knows of nobody, strikes nobody, and nothing waits for it.
## Its pictures: tools/flesh_last_hand.ts (src/art/fleshmancer_last_hand.ts), a small sheet of its own: asked for as his end draws near (`fetch`), let go with his fight (`drop`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const SHEET := "res://assets/fx/lasthand"
## (how long its bare bones stand)
const BARE := 0.08
## (after the fire is out: when the knuckle rolls, and how long; when the staff goes over)
const ROLLS := [1.02, 0.6]
const STAFF := 1.02

static var _data = null
static var _tex: Texture2D = null
static var _asked := false

var end
var ai
var fx
## Where it stands.
var p := Vector2.ZERO
var _did := {}


static func fetch() -> void:
	if _tex == null and not _asked:
		_asked = true
		ResourceLoader.load_threaded_request(SHEET + ".png")


static func drop() -> void:
	if _asked and _tex == null:
		ResourceLoader.load_threaded_get(SHEET + ".png")
	_asked = false
	_tex = null
	_data = null


func _init(e) -> void:
	end = e
	ai = e.ai
	fx = e.fx
	if _data == null:
		_data = JSON.parse_string(FileAccess.get_file_as_string(SHEET + ".json"))
	if _tex == null:
		_tex = ResourceLoader.load_threaded_get(SHEET + ".png") if _asked else load(SHEET + ".png")
	var h: Array = e.M["hand"][e.M["times"].size() / 3]
	p = e._on(float(h[0]) - 0.35, float(h[1]))


## (which picture of a film is there `s` seconds after it began; -1: none yet)
func _which(film: String, s: float) -> int:
	var T: Array = _data["times"][film]
	var i := -1
	while i + 1 < T.size() and s >= float(T[i + 1]):
		i += 1
	return i


func _lays(film: String, i: int, at: Vector2, high := 0.0, key := "hand") -> void:
	var f: Array = _data["films"][film]
	var q: Array = _data["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	var s = fx._all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = _tex
		s.material = Anew.ink(SHEET + "_ink.png")
		fx.stands.add_child(s)
		fx._all[key] = s
	fx._seen[key] = true
	s.visible = true
	var o := Iso.to_screen(at.x, at.y)
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = o
	s.offset = Vector2(float(q[4]), float(q[5]) - high)


func _once(id: String, when: bool) -> bool:
	if not when or _did.has(id):
		return false
	_did[id] = true
	return true


## Whether one who lies there would lie under it.
func near(e: Vector2) -> bool:
	return e.distance_to(p + Vector2(0.3, 0.3)) < 1.5


## `t`: on the clock of his end; `lit`: how strongly the staff still burns, 0 to 1.
func go(t: float, lit: float, hero) -> void:
	var from: float = end.E["seams"][2]
	if t < from:
		return
	var u := t - float(end.E["out"])
	var there: float = ai.smooth((t - from) / 0.25)
	fx.under.append([p + Vector2(0.25, 0.25), 1.05, 0.75 * there])
	if _once("down", t > from + 0.1):
		fx.press(p, 50.0, 0.8, 1.2)
		fx.burst(p, 90.0, 38.0, 0.8, -0.5)
	if u < 0.0:
		_lays("drop" if t < from + 0.18 else "stand", _which("drop", t - from) if t < from + 0.18 else int(fposmod(t * 5.0, 4.0)), p)
		var c := Iso.to_screen(p.x, p.y)
		fx.lamp(c, 200.0, 0.45 * there * lit, Color8(244, 92, 104))
		fx.lamp(c, 108.0, 0.75 * there * lit, Color8(255, 128, 74))
		return
	# (its fingers go, and it comes down between them)
	var g: float = _data["gives"]
	var s: float = _data["slides"]
	if _once("sinks", u > 0.22):
		fx.press(p, 46.0, 0.6, 1.1)
		fx.burst(p, 74.0, 31.0, 0.7, -0.5)
		fx.bits(p, 6, 40.0, 14.0, 0.2)
		if hero != null:
			hero.kick(3.0)
	if u < g:
		_lays("gives", _which("gives", u), p)
	elif u < g + s:
		_lays("slide", _which("slide", u - g), p)
		if _once("slides", true) and is_instance_valid(end.m):
			ai.snd("slides")
	else:
		var i := _which("fall", u - g - s - BARE)
		_lays("bare" if i < 0 else "fall", i, p)
		if _once("bones", u > g + s) and is_instance_valid(end.m):
			ai.snd("bones_fall")
		if _once("heap", u > g + s + BARE + 0.2):
			fx.burst(p, 70.0, 30.0, 0.7, -0.5)
			fx.press(p, 42.0, 0.6, 0.8)
			if hero != null:
				hero.kick(2.0)
	var r := (u - float(ROLLS[0])) / float(ROLLS[1])
	if r > 0.0:
		if _once("knuckle", true) and is_instance_valid(end.m):
			ai.snd("knuckle")
		var on := 1.05 * (1.0 - pow(1.0 - minf(r, 1.0), 2.2))
		_lays("knuckle", posmod(int(on / 0.88 * 8.0), 8), p + Vector2(0.75, 0.35) + Vector2(0.98, 0.2) * on, 6.0 * absf(sin(minf(r, 1.0) * 10.0)) * pow(1.0 - minf(r, 1.0), 1.5), "knuckle")
