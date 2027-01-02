## THE CAMERA OF THE KING OF THE OPEN DUNES' FIGHT (act4/sandking.gd): he is the biggest thing there is, so the picture is drawn back and
## looks between the hero and him, a third of the way to him, so that all of him is in it, his tail at its height too, within 8 tiles.
##   The hero is never under the buttons nor the bars along the top (kept clear of both before all else), and never smaller than BACK of what
##   he is. It goes softly: how far it looks from the hero is eased, never where he is, so it neither lags behind him nor jolts as the
##   king goes under or comes up. Under the sand it looks less far, for his ripple goes round and round.
## It lets go when he lies buried, when the hero is far off or has fallen, and while an entrance has the picture (boss_cine.gd).
extends Node

const Iso := preload("res://scripts/iso.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const BACK := 0.8
const EASE := 2.2
const SOFT := 4.6
const QUICK := 6.6
## (picture pixels a second, at most: he may come up far from the hero)
const FASTEST := 520.0
const TOWARD := 0.34
const TOWARD_UNDER := 0.2
## (picture pixels: how far his pictures reach over, under and to either side of the ground he stands on: tail and sweep at their widest)
const TALL := {"": 335.0, "thrust": 350.0, "snap": 440.0, "tail": 490.0, "sweep": 520.0, "comeup": 535.0, "hurt": 470.0, "burrow": 370.0, "clap": 480.0, "volley": 480.0, "drum": 450.0, "over": 520.0}
const LOW := 235.0
const WIDE := 565.0
## (and on the screen: what the bars take at its top, the buttons at its foot; the hero's own height)
const TOP := 62.0
const FOOT := 84.0
const HERO := 92.0
const FAR := 22.0

var m
var hero
## (how far it looks from the hero now)
var look := Vector2.ZERO
var going := Vector2.ZERO
var held := false
## (how far the picture is drawn back now: its own count, for the stage writes the camera's too)
var now := 1.0
## (his entrance has the picture)
var staged := false
## (for the checks: how often his picture was cut by the edge while within 8 tiles, frames of how many)
static var cut := 0
static var seen := 0
static var cut_in := {}
static var least := 1.0
static var fastest := 0.0


func _ready() -> void:
	# (after the stage's own framing, boss_cine.gd, which lets go over its last moments)
	process_priority = 10


func _process(dt: float) -> void:
	if not is_instance_valid(m):
		# (taken off the floor, the hero fallen: the one laid again has an eye of his own)
		queue_free()
		return
	if not is_instance_valid(hero) or hero._cam == null:
		_let_go()
		return
	if Cine._on != null and is_instance_valid(Cine._on) and (not Cine._on._out or Cine._on.m != m):
		# (the entrance has the picture: only where it has it is kept)
		look = hero.lean
		now = hero._cam.zoom.x
		going = Vector2.ZERO
		held = false
		staged = Cine._on.m == m
		return
	if staged:
		# (his entrance over: the picture taken over as it stood, there and then, though the stage goes on drawing it back while its bars go)
		staged = false
		held = true
	var here: bool = hero.alive and m.state != "sleep" and not m.waits and m.h2.a1.get("grave") == null and hero.world.distance_to(m.world) < FAR
	if not here and not held:
		return
	if not held:
		now = hero._cam.zoom.x
	held = true
	var cam: Camera2D = hero._cam
	var z := now
	var want := BACK if here else 1.0
	z += (want - z) * (1.0 - exp(-dt * EASE))
	if absf(want - z) < 0.002:
		z = want
	now = z
	cam.zoom = Vector2(z, z)
	var to := _toward(get_viewport().get_visible_rect().size / 2.0 / z, z) if here else Vector2.ZERO
	# (as on a spring that does not swing back: it sets off softly as well as comes to rest softly)
	var w := QUICK if _rising() else SOFT
	var h := minf(dt, 0.05)
	going += ((to - look) * w * w - going * 2.0 * w) * h
	going = going.limit_length(FASTEST)
	look += going * h
	fastest = maxf(fastest, going.length())
	if not here and look.length() < 0.6 and z == 1.0:
		_let_go()
		return
	hero.lean = look
	if here:
		least = minf(least, z)
		_count(get_viewport().get_visible_rect().size / 2.0 / z, z)


## Where it should look, from the hero: `half` the picture's half size as it is drawn back.
func _toward(half: Vector2, z: float) -> Vector2:
	var b: Vector2 = m.position - hero.position
	var A: Dictionary = m.h2.a1
	var rising := _rising()
	var under: bool = A.get("under") != null and not rising
	if rising:
		b = Iso.to_screen(float(A["ux"]), float(A["uy"])) - Iso.to_screen(hero.world.x, hero.world.y)
	if under and str(A["under"]["mode"]) == "field":
		# (the still field: as much of the bowl as there is room for)
		b = Iso.to_screen(float(A["home_x"]), float(A["home_y"])) - Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 60)
	var tall: float = TALL["comeup"] if rising else float(TALL.get(m.h2._id(), TALL[""]))
	# (down on his feet again, he is no taller than he stands)
	if m.h2._id() == "comeup" and float(m.h2.act["t"]) > 0.8:
		tall = TALL[""]
	if m.dead:
		tall = 455.0
	var at := b * ((0.62 if str(A["under"]["mode"]) == "field" else TOWARD_UNDER) if under else TOWARD)
	if not under:
		# (all of him in it, his feet over the buttons where there is room for both, else his tail before his feet)
		var top := b.y - tall + half.y + 24.0
		at.y = minf(maxf(at.y, b.y + (320.0 if m.h2._id() == "over" else LOW) + 24.0 + FOOT * 0.8 / z - half.y), top)
		at.x = clampf(at.x, b.x + WIDE - half.x, b.x - WIDE + half.x)
	# (and the hero clear of the buttons and of the bars, whatever becomes of the king)
	at.y = clampf(at.y, 24.0 - half.y + FOOT / z + 12.0, 24.0 + half.y - TOP / z - HERO)
	at.x = clampf(at.x, -half.x + 150.0, half.x - 150.0)
	return at


## The ground marked where he will come up: it looks there already, high enough for him.
func _rising() -> bool:
	var A: Dictionary = m.h2.a1
	return A.get("rise") != null or (A.get("under") != null and float(A.get("up_at", -1.0)) >= 0.0 and float(A["up_at"]) < 1.2)


func _count(half: Vector2, _z: float) -> void:
	var s: Sprite2D = m._sprite
	if m.h2.a1.get("under") != null or not s.visible or s.texture == null or hero.world.distance_to(m.world) > 8.0:
		return
	seen += 1
	var r := Rect2(m.position + s.position + s.offset * s.scale, s.texture.get_size() * s.scale)
	var eye: Vector2 = hero.position + Vector2(0, -24) + look
	if r.position.y < eye.y - half.y - 4.0 or r.end.y > eye.y + half.y + 4.0 or r.position.x < eye.x - half.x - 4.0 or r.end.x > eye.x + half.x + 4.0:
		cut += 1
		var what: String = "%s%s" % [m.h2._id() if m.h2.act != null else m.h2.mode, " top" if r.position.y < eye.y - half.y - 4.0 else (" foot" if r.end.y > eye.y + half.y + 4.0 else " side")]
		cut_in[what] = int(cut_in.get(what, 0)) + 1


func _let_go() -> void:
	look = Vector2.ZERO
	going = Vector2.ZERO
	# (the place left in the middle of his entrance too: the stage goes with it, and no one else sets the picture right)
	if (held or staged) and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		if hero._cam != null:
			hero._cam.zoom = Vector2.ONE
	held = false
	staged = false


func _exit_tree() -> void:
	_let_go()
