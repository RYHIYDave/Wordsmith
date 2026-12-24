## THE RAT KING'S ENTRANCE (floor 12, the King's Cistern), for boss_cine.gd: HE IS MADE BEFORE YOUR EYES (drawn first: docs/audit/2026-12-24/ratking/rat_king_pile.jpg).
## With his new fight only (act2/ratking_fight.gd): `--ratkingfight=1 --ratkingintro=1`, off.
## NOBODY IS THERE as you come (`wait`): rats pour from the four pipes of the far wall, as ever, and are gone into the wall's foot. No gate: it begins as the hero comes
## into his ground, and he walks on to a mark. THEY COME OUT INTO THE HALL, some with a lit jar; they crowd, they climb, a heap of loose rats. ONE JERK: every tail is in
## one knot. Last of all the little king, up over the front of it with the crown, and on the knot: "Hear ye! Hear ye! ...Squeak!" So he stands as the fight has him.
## All that is seen is his fight's own heap (act2/ratking_heap.gd waits_in_the_wall, comes): nothing is changed for another as the fight begins. It touches nobody.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Heap := preload("res://scripts/act2/ratking_heap.gd")
const Fight := preload("res://scripts/act2/ratking_fight.gd")
const LINE := "Hear ye! Hear ye! ...Squeak!"

static var RATKING_INTRO := false
## (only with the fight it leads into)
static var PLAYS: bool:
	get:
		return RATKING_INTRO and Fight.RATKING_FIGHT

## (where he heaps himself up; where the hero stands for it)
const HERE := Vector2(115.5, 83.5)
const MARK := Vector2(-4.6, 4.2)
const SAYS := 6.35
const OVER := 8.3
const OUT := 0.7

const ENTRANCE := {
	"switch": "PLAYS",
	"wait": {"at": "gone", "clip": "idle"},
	"at_once": true,
	"walk": {"to": "mark", "until": 3.2},
	"cam": "cam",
	"long": OVER,
	"breath": 1.0,
	"no_ring": true, "no_shadow": true,
	"ease": 9.0,
	"open": [[0.0, OVER]],
	"flips": 2,
	"line_gap": 160,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "low", "name": "rat_aggro", "db": -12.0, "pitch": 0.9},
		{"t": 0.35, "do": "sound", "name": "f1_rats", "db": -5.0},
		{"t": 2.2, "do": "own", "fn": "low", "name": "f1_rats", "db": -7.0, "pitch": 0.8},
		{"t": 3.7, "do": "own", "fn": "low", "name": "ledge_crumble", "db": -14.0, "pitch": 0.7},
		{"t": Heap.TIED, "do": "own", "fn": "low", "name": "slam", "db": -4.0, "pitch": 0.8},
		{"t": Heap.TIED, "do": "sound", "name": "chain_snap", "db": -10.0},
		{"t": Heap.TIED, "do": "kick", "n": 6.0},
		{"t": Heap.TIED + 0.02, "do": "hold", "secs": 0.07},
		{"t": SAYS, "do": "own", "fn": "his_line", "secs": 1.6, "says": true},
		{"t": SAYS + 0.1, "do": "name", "secs": 1.9, "at": 0.8},
	],
}


static func low(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


## His line, once, over the crown.
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": 0.0, "y": -121.0, "tail": true}}
	if c.m.has_meta("heap"):
		c.m.get_meta("heap").king_do = "shout"


static func mark(_c) -> Vector2:
	return HERE + MARK


## NOBODY THERE YET: he is in the wall. (Only in the hall as his floor is laid with these pipes: another, and he opens as he does without.)
static func gone(m) -> Dictionary:
	if not PLAYS or m.mgr == null or m.mgr.map == null or m.h2 == null or not m.h2.has_method("comes_out"):
		return {}
	var map = m.mgr.map
	for p in Heap.PIPES:
		if map.walkable(floori(p.x), 72) or not map.walkable(floori(p.x), 74):
			return {}
	m.world = HERE
	m.h2.comes_out(m)
	var w := Watch.new()
	w.m = m
	m.mgr.add_child(w)
	return {"at": HERE, "face": MARK.normalized()}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: at the pipes; down with them to where they crowd; in on the knot as it is tied, up with the little king; and out to where the fight is seen from.
static func cam(c, V: Vector2) -> Dictionary:
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var pipes := Iso.to_screen(114.0, 75.0) - Vector2(0, 30)
	var heap := Iso.to_screen(HERE.x, HERE.y)
	var at: Vector2 = pipes.lerp(heap + Vector2(-30, -40), _e(1.3, 3.1, t))
	var z := lerpf(1.55, 1.45, _e(1.0, 3.0, t))
	var b := _e(Heap.TIED - 0.12, Heap.TIED + 0.16, t)
	at = at.lerp(heap + Vector2(0, -66), b)
	z = lerpf(z, 2.0, b)
	b = _e(Heap.TIED + 0.5, Heap.KING_UP, t)
	at = at.lerp(heap + Vector2(0, -114), b)
	z = lerpf(z, 1.75, b)
	b = _e(OVER - OUT, OVER, t)
	at = at.lerp(c.hero.position + Vector2(0, -24), b)
	z = lerpf(z * k, float(Heap.VIEW["zoom"]), b)
	return {"at": at, "zoom": z}


## The heap told the scene's clock; and the scene's end, on time or cut short.
class Watch extends Node:
	var m
	var _began := false

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or not m.has_meta("heap") or not is_instance_valid(m.get_meta("heap")):
			queue_free()
			return
		var heap = m.get_meta("heap")
		var c = m.cine
		if c != null and is_instance_valid(c) and not m.dead:
			if c.waiting:
				return
			_began = true
			heap.comes(c.t)
			return
		if _began or m.dead or not m.waits:
			heap.king_do = "sit"
			heap.zoom = float(heap.VIEW["zoom"]) if _began else heap.zoom
			heap.came()
			queue_free()
