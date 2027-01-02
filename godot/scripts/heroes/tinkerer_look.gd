## THE TINKERER'S GOLEM AND HER EFFECTS AS THE GAME DRAWS THEM (render/render.ts drawTinkerers, the shadows; render/tinkerer_fx.ts,
## made of the art chat's own pieces; each painted once, kept here as pictures: assets/heroes/golem-0.png, tinkerer_fx-0.png,
## tools/godot_tinkerer.ts):
##   HER GOLEM stands among the figures, from in front or truly from behind by the way it faces, turned over as the game turns it:
##     standing; ITS RUN by the floor it covers (its fist and feet gripping); its uppercut, its pound (its combo's slam), its winding
##     down, by its own time; dropping in 40 game pixels as it is whistled out; ITS ROCKET JUMP frame by frame, lifted up its arc,
##     its stacks' fire and steam laid just behind it and just over it; its pool of cyan light behind it; its soft shadow under it,
##     growing as it drops in and shrinking as it flies.
##   vial           her vial lobbed high from her hand, tumbling, to where it comes down
##   vialBurst      glass flying, her brew splashed and fizzing, its vapour rising
##   golemArrive    a great burst of steam and a ring of dust as it drops in; its rocket jump landing: its crater on the floor,
##                  its dust and stone standing among the figures
##   bombsAway      its rocket jump blasting off: its scorch and glowing cracks on the floor, its flash, fire, dust, stone and its
##                  after-image standing there; its trail of smoke puffs hanging where it passed; the light of its stacks' fire
##                  on the floor under it while it crouches
##   golemPunch     cyan shards bursting where its fist meets
##   golemPound     the floor cracked in a star round its fist, its heart's cyan in the cracks, a ring of steam and dust racing
##                  out; steam bursting up
##   golemDown      sparks and gears as it winds down
##   golemShot      ITS SMALL SHOT: its cannon's flash, the shot streaking in the friend's cyan from its muzzle, its hit bursting
##   golemCharged   ITS BIG SHOT: the shell out of its mouth, its trail, and its blast where it lands (its scorch on the floor);
##                  the tesla coil's beam, the Golem skidding back as it pours (heroes/golem_paint.gd paints these as they come);
##                  while it braces and charges, the ring and grit round it and the steam and light at it, frame by frame
##   teslaZap       her tree's TESLA COIL: a jag of her cyan lightning from the coil on its back to the nearest, and on
##   HER TREE'S CONTRAPTION stands among the figures, loaded with her pick (bombs or energy), from in front or from behind by the way
##     it faces, turned over as the game turns it: thrown, tumbling through the air and bouncing; springing open; set up, a ring of
##     the friend's cyan round its foot (render.ts CON_SEEN); its mortar kicked by each shot; falling apart.
##   contraption       a thud of dust where it comes down; its lamp's ring as it is lit
##   vial (its own)    a puff of her brew's flash at its mouth; ITS LITTLE BOMB lobbed, tumbling, its fuse spitting, landed, a hop,
##                     sitting till it goes off
##   vialBurst (bomb)  her bomb going off where it sat, its scorch on the floor
##   contraptionBolt   ITS ENERGY BOLT from its ball to what it strikes, crackling there (golem_paint.gd, painted as it comes)
##   contraptionEnd    yellow sparks off its brass as it falls apart
##   blastJump      her bomb going off: its flash and fireball, chips flung, a scorch left glowing and cooling; puffs of its smoke
##                  along the way she flew
##   blastLand      a thud of dust where she comes down
extends Node2D

const Ink := preload("res://scripts/ink.gd")
const Anew := preload("res://scripts/heroes/tinkerer_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const RigsLook := preload("res://scripts/heroes/tinkerer_rigs_look.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const MageLook := preload("res://scripts/heroes/mage_look.gd")
const Paint := preload("res://scripts/heroes/golem_paint.gd")
const L := preload("res://scripts/fx_looks.gd")

var kit
var loot
## (HER TURRETS' NEW TALENTS, how they look: heroes/tinkerer_rigs_look.gd)
var rl = RigsLook.new(self)
var air: Node2D
var _t := 0.0
var _gsheets: Array = []
var _gsheet_name := "golem_wheel"
var _gpics := {}
## (its big shot: the art's frames and numbers; the painter of what runs any way)
var CH := {}
var paint
var GUN: Array = []
var _fsheet: Texture2D
var _fpics := {}
var _clips := {}
var _aura := {}
var _trail := {}
var RK := {}
var _stride := 1.0
var BREW: Array = []

var lobs: Array = []
var bursts: Array = []
var thuds: Array = []
var blasts: Array = []
var scorches: Array = []
var pounds: Array = []
var arrives: Array = []
var impacts: Array = []
var sparks: Array = []
var trails: Array = []
var launches: Array = []
var lands: Array = []
## (ITS SHOTS: the small shot's streak {x0, y0, x1, y1, t, flight, way} and flash {x, y, t, way}; the shell in flight and the beam,
## each {x, y, t, ..., kept: frames painted}; the shell's blasts {x, y, r, t}; the coil's zaps {x, y, t, frames}; what comes later
## [at, Callable])
var shots: Array = []
var flashes: Array = []
var flights: Array = []
var beams: Array = []
var big_blasts: Array = []
var zaps: Array = []
var _later: Array = []
## (HER TREE'S CONTRAPTION: its mouth's puffs {x, y, t}; its lamps {x, y, t}; its bolts, painted as they come; its sparks)
var puffs: Array = []
var lamps: Array = []
var con_bolts: Array = []
var con_sparks: Array = []
var CON := {}
var _con_nodes := {}
## (what runs any way is painted ahead off the screen's own thread, a frame at a time, as the game paints it: each shot's `done`
## frames under this lock; the tasks, waited for once done)
var _mx := Mutex.new()
var _tasks: Array = []
## (her tree's: The Big One's rings of her cyan; her puddles of tar ({x, y, r, t, life}), each painted once at its size)
var rings: Array = []


## The ring at a burst's edge; with the attack kit on none, the floor broken there and its chips thrown up instead.
func _ring_at(e: Dictionary) -> void:
	var fx = kit.h.fx
	if fx != null and fx.Kit.ON:
		var at := Vector2(e["x"], e["y"])
		var P = fx.kit.pile("stone")
		P.broken(at, float(e["r"]) * 0.8, float(e["r"]) > 1.4)
		P.slabs(at, 6, Vector2.ZERO, 170.0, 7.0)
		fx.spray(at.x, at.y, 12, PackedColorArray([Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]), 3.0, 70.0, 4.0)
		return
	rings.append({"x": e["x"], "y": e["y"], "t": 0.0, "r": float(e["r"])})
var tars: Array = []
var _tar_pics := {}

## How long each lasts (seconds: tinkerer_fx.ts LIFE).
const LIFE := {"burst": 18.0 / 30.0, "thud": 14.0 / 30.0, "blast": 24.0 / 30.0, "scorch": 40.0 / 30.0 * 2.0, "pound": 24.0 / 30.0, "arrive": 18.0 / 30.0, "impact": 10.0 / 30.0, "sparks": 16.0 / 30.0, "trail": 0.9}
const SCORCH_N := 40
## (render.ts) The Golem's shadow, tiles round; a figure's shadow's strength.
const GOLEM_SHADOW := 0.6
const SHADOW := 0.7
## (its run's frames to a round, the old look's; the wheel's own its json's `runN`)
var GRUN_ROUND := 16
## THE GOLEM THAT ONLY SHOOTS IN ITS NEW LOOK (tools/godot_golem_wheel.ts: one great wheel in place of its legs, its big gun at
## its side in place of its giant fist; his picks of 21 Nov 2026, “fist to a big gun, but id like him to have 1 wheel instead of
## legs” and “At its side”). ON: shown all its moves, in pictures and in the game, his “Yes, switch it on (Recommended)”, 21 Nov
## 2026. Off, the old look with legs and its cannon arm (assets/heroes/golem*).
const WHEEL_LOOK := true
## (a check's hand on the switch: the new look shown in a check's pictures, the switch left as it is)
static var wheel_look_now := false
## THE GOLEM ALIVE, AND FROM ALL EIGHT SIDES (his words, 29 Nov 2026, on his iPhone: “the golem for the tinkerer is very stiff” and
## “he doesnt have 8 sides drawn”; his Art Rulebook, Movement 6, “Alive when still”): standing, its loop (golem_wheel.json
## `stand`: it balances on its one wheel, rocking, the wheel rolling under it to catch it, its chassis heaving, its big gun a beat
## behind, its stacks coughing once a loop); coming to a halt from its roll, its stop (its weight carrying it on, rocking back and
## settling); seen truly from the one of its eight sides it faces as it stands, rolls, stops and shoots (its rocket jump and its
## winding down from the nearer of its first two, turned over as before); and turning, it swings round through the sides between
## at SWING degrees a second, never snapping round. ON at his yes to the film (29 Nov 2026, docs/mockups/golem_life/golem_life.mp4):
## “Yes, put it in (Recommended)”.
const LIVELY := true
static var lively_now := false
const SWING := 600.0
## (heroes/kit.gd FACING: the eighth it faces, round from down and to the right on the screen)
const EIGHT := ["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"]

## (each Golem's own node, standing among the figures; and those of its take-offs and landings that stand)
var _golem_nodes := {}
var _stands: Array = []


## (a film with nothing laid over it, film_hero.gd: no lamp over a turret, no ring round the one that goes next)
static var bare := false

class _Air extends Node2D:
	var look

	func _draw() -> void:
		# (the look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look.draw_air(self)


## A Golem standing among the figures: its picture drawn by the look, its pool of light behind it.
class _Golem extends Node2D:
	var look
	var g: Dictionary
	var aura: Sprite2D

	func _draw() -> void:
		# (her old look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look.draw_golem(self, g)


## A piece of a take-off or a landing that stands among the figures (tinkerer_fx.ts rocketStands).
class _Stand extends Node2D:
	var look
	var key := ""
	var flip := false
	var dy := 0.0
	var lift := 0.0

	func _draw() -> void:
		if key != "" and is_instance_valid(look):
			look.gpiece(self, key, 0.0, -dy - lift, flip)


## (THE ROLLER and her new turrets: heroes/tinkerer_roller_look.gd; null while they are not on, and then nothing here knows of them)
const Roller := preload("res://scripts/heroes/tinkerer_roller.gd")
var ro = null
var GT_DOWN := 0.0


func _ready() -> void:
	if Roller.now():
		ro = load("res://scripts/heroes/tinkerer_roller_look.gd").new(self)
		GT_DOWN = 1.6
	var look_name := "golem_wheel" if WHEEL_LOOK or wheel_look_now else "golem"
	var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(Anew.file(look_name + ".json")))
	GRUN_ROUND = int(d.get("runN", 16))
	_gpics = d["pics"]
	_clips = d["clips"]
	_aura = d["aura"]
	_trail = d["trail"]
	RK = d["rocket"]
	_stride = float(d["runStride"])
	var most := 0
	for k in _gpics:
		var q: Array = _gpics[k]
		if q.size() > 6:
			most = maxi(most, int(q[6]))
	# (each sheet loaded the first time a picture on it is wanted: from all eight sides its pictures fill six, the tesla coil's
	# on sheets of their own, so that a Golem without it never loads them)
	_gsheet_name = look_name
	for n in most + 1:
		_gsheets.append(null)
	CH = d["charge"]
	paint = Paint.new(CH)
	var f: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(Anew.file("tinkerer_fx.json")))
	_fpics = f["pics"]
	for c in f["brew"]:
		BREW.append(Color(c))
	for c in f["gunGlow"]:
		GUN.append(Color(c))
	CON = f["con"]
	paint.set_con(CON, BREW)
	_fsheet = load(Ink.path(Anew.file("tinkerer_fx-0.png")))
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)


func _exit_tree() -> void:
	if reach_rings != null and is_instance_valid(reach_rings):
		reach_rings.queue_free()
	for n in _con_nodes.values():
		if is_instance_valid(n):
			n.queue_free()
	_con_nodes.clear()
	for id in _tasks:
		preload("res://scripts/wait_beside.gd").done(id)
	_tasks.clear()
	for n in _golem_nodes.values():
		if is_instance_valid(n):
			n.queue_free()
	_golem_nodes.clear()
	for n in _stands:
		if is_instance_valid(n):
			n.queue_free()
	_stands.clear()


## What a move of hers is made of, by the kit (attack_kit.gd): her vial then trails it, and what goes off is its.
func _made_of(i: int) -> String:
	return kit.h.fx.kit.of_slot(i) if kit != null and kit.h.fx != null and is_instance_valid(kit.h.fx) else ""


## The tail behind something of hers in the air (`l`: lobs), at `p` (game pixels), `u` of its way, `up` over the floor. (Her turrets' own shots come through "vial" too.)
func _tail(l: Dictionary, p: Vector2, u: float, up: float) -> void:
	if kit == null or kit.h.fx == null or not is_instance_valid(kit.h.fx):
		return
	var x := float(l["x1"]) - float(l["x0"])
	var y := float(l["y1"]) - float(l["y0"])
	var on := Vector2((x - y) * 16.0, (x + y) * 8.0 - (0.0 if l.get("little", false) else 120.0 * (1.0 - 2.0 * u))).normalized()
	kit.h.fx.kit.pile(l["made"]).shot(p * 2.0, on, 0.65 if l.get("little", false) else 1.1, 0.5 + u * 4.0, up * 2.0, int(absf(float(l["x1"]) * 7.0)) % 97, true)


## Whether what a word is made of went off there just now: then her own blast is left out.
func _went(b: Dictionary) -> bool:
	if not b.has("made") and float(b["t"]) < 0.2 and kit != null and kit.h.fx != null and is_instance_valid(kit.h.fx) and kit.h.fx.kit.went_off(b["x"], b["y"]):
		b["made"] = true
	return b.has("made")


func on_event(e: Dictionary, _fx) -> void:
	if ro != null and ro.on_event(e):
		return
	match str(e.get("t", "")):
		"vial":
			var lob := {"x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0, "flight": e["flight"], "hand": int(e.get("id", -1)) < 0,
				"little": e.get("little", false), "big": e.get("big", false), "made": _made_of(1 if int(e.get("id", -1)) >= 0 else 0)}
			# (her tree's CONTRAPTION, its pick BOMBS: a little bomb, going off a moment after it lands)
			if e.has("bomb"):
				lob["fuse"] = float(e["bomb"])
			# (HER TURRETS: out of its mouth, however high it stands)
			var own = _con_of(int(e.get("id", -1))) if TK.TINK_TURRETS else null
			if own != null:
				var mo: Vector2 = rl.mouth(own)
				lob["z"] = -mo.y / 2.0
				lob["sx"] = mo.x / 2.0
			lobs.append(lob)
			# (out of a Contraption's mortar: a little puff of her brew's flash at its mouth)
			if int(e.get("id", -1)) >= 0:
				puffs.append({"x": e["x0"], "y": e["y0"], "t": 0.0, "z": lob.get("z", 12.0), "sx": lob.get("sx", 0.0)})
		# (HER TURRETS: iron on iron: one bolted on, one come down a storey, one settling on its legs: sparks, and dust off the floor)
		"rigClang":
			var up := 0.0
			var sat = _con_of(int(e.get("on", -1)))
			if sat != null:
				up = -rl.off(sat).y / 2.0
			impacts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": float(e["k"]) * 1.5, "z": up})
			if up == 0.0:
				thuds.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": e["k"]})
		"contraption":
			var cx: float = e["x"]
			var cy: float = e["y"]
			_later.append([_t + 12.0 / 30.0, func() -> void: thuds.append({"x": cx, "y": cy, "t": 0.0, "k": 1.6 if TK.TINK_TURRETS else 1.0})])
			_later.append([_t + (float(kit._C()["set"]) if TK.TINK_TURRETS else 38.0 / 30.0), func() -> void: lamps.append({"x": cx, "y": cy, "t": 0.0})])
		# (HER TURRETS: the oldest blows up: her bomb's blast, bigger, its ring racing out, dust, and its brass flying)
		"turretBlow":
			big_blasts.append({"x": e["x"], "y": e["y"], "t": 0.0, "r": "", "kind": "bomb", "k": float(e["k"])})
			_ring_at(e)
			if int(e.get("n", 0)) == 0:
				thuds.append({"x": e["x"], "y": e["y"], "t": 0.0})
				con_sparks.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"contraptionEnd":
			con_sparks.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"contraptionBolt":
			# (with the switch on, her Contraption's bolt is Lightning's own, as every bolt from one to the next is, whatever its
			# source: fx_looks.gd same; her machine keeps her cyan)
			var fxo = kit.h.fx if kit != null else null
			if L.same() and fxo != null and is_instance_valid(fxo):
				var bc = _con_of(int(e["id"])) if TK.TINK_TURRETS else null
				fxo.ground_bolt(float(e["x0"]), float(e["y0"]), float(e["x1"]), float(e["y1"]), null, rl.mouth(bc) if bc != null else Vector2.ZERO)
				return
			var bdx := float(e["x1"]) - float(e["x0"])
			var bdy := float(e["y1"]) - float(e["y0"])
			var bf := _facing(bdx, bdy)
			var cb := {"x": e["x0"], "y": e["y0"], "t": 0.0, "view": bf[0], "flip": bf[1], "dx": bdx, "dy": bdy, "kept": {}, "done": {}}
			cb["n"] = paint.con_bolt_long(cb["view"], cb["flip"], bdx, bdy)
			var pt = paint
			_ahead(cb, int(cb["n"]), func(k: int) -> Dictionary: return pt.con_bolt(cb["view"], cb["flip"], cb["dx"], cb["dy"], k))
			con_bolts.append(cb)
		"vialBurst":
			# (her tree's CONTRAPTION, its pick BOMBS: her bomb going off, as her blast jump's does)
			if e.get("bomb", false):
				big_blasts.append({"x": e["x"], "y": e["y"], "t": 0.0, "r": "", "kind": "bomb", "k": float(e.get("k", 1.0))})
				# (THE TINKERER'S BUILDS: a bomb with Mad Mixture's brew in it, its colours over the blast)
				if str(e.get("brew", "")) != "":
					bursts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": float(e.get("k", 1.0)), "brew": str(e["brew"])})
				return
			# (her tree's: little ones small; The Big One's twice the size, a ring of her cyan racing out and a thud of dust; Mad
			# Mixture's in its brew's colours)
			bursts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": 0.6 if e.get("little", false) else (2.0 if e.get("big", false) else 1.0), "brew": str(e.get("brew", ""))})
			if e.get("big", false):
				_ring_at(e)
				thuds.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"tar":
			tars.append({"x": e["x"], "y": e["y"], "t": 0.0, "r": float(e["r"]), "life": float(e["secs"]), "on": e.get("on")})
		"decoyStruck":
			# (an enemy's blow on the Golem, a lightning rod: shards off its iron)
			# (HER TURRETS: a blow on one: a clang and sparks off its brass, and it stands)
			if e.get("turret", false):
				impacts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": 0.9})
				con_sparks.append({"x": e["x"], "y": e["y"], "t": 0.0})
				kit._sfx("anvil", 0.3)
			if e.get("golem", false):
				impacts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": 0.8})
		"shrapnel":
			impacts.append({"x": e["x"], "y": e["y"], "t": 0.0, "k": 2.2})
			thuds.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"bombsAway":
			var r = e.get("rocket")
			if r != null:
				launches.append({"x": e["x"], "y": e["y"], "back": float(r["fx"]) + float(r["fy"]) < -0.2, "flip": float(r["fx"]) - float(r["fy"]) < 0.0,
					"dx": float(r["x1"]) - float(r["x0"]), "dy": float(r["y1"]) - float(r["y0"]), "flight": float(r["flight"]), "t": 0.0,
					"gun": "tesla:" if str(r.get("gun", "cannon")) == "tesla" else ""})
			else:
				blasts.append({"x": e["x"], "y": e["y"], "t": 0.0})
				scorches.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"golemArrive":
			var r = e.get("rocket")
			if r != null:
				lands.append({"x": e["x"], "y": e["y"], "back": float(r["fx"]) + float(r["fy"]) < -0.2, "flip": float(r["fx"]) - float(r["fy"]) < 0.0, "t": 0.0})
			else:
				arrives.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"golemPunch":
			impacts.append({"x": e["x"], "y": e["y"], "t": 0.0})
		# (her tree's GROWTH SERUM: steam and dust as it grows, its picture grown: tinkerer_fx.ts, render.ts drawTinkerers)
		"golemGrow":
			arrives.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"golemPound":
			pounds.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"golemDown":
			sparks.append({"x": e["x"], "y": e["y"], "t": 0.0})
		# (ITS SMALL SHOT: its cannon's flash, the shot streaking, its hit bursting as it lands)
		"golemShot":
			var way := 1 if (float(e["x1"]) - float(e["y1"])) - (float(e["x0"]) - float(e["y0"])) >= 0.0 else -1
			shots.append({"x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0, "flight": maxf(0.05, float(e["flight"])), "way": way})
			flashes.append({"x": e["x0"], "y": e["y0"], "t": 0.0, "way": way})
			var hx: float = e["x1"]
			var hy: float = e["y1"]
			_later.append([_t + float(e["flight"]), func() -> void: impacts.append({"x": hx, "y": hy, "t": 0.0, "k": 1.4})])
		# (ITS BIG SHOT: the shell out of its mouth and its trail, its blast where it lands as it lands; or the beam from the coil's
		# ball, laid with the Golem as it is pushed back while it pours)
		"golemCharged":
			var dx := float(e["x1"]) - float(e["x0"])
			var dy := float(e["y1"]) - float(e["y0"])
			var face := _facing(dx, dy)
			# (LIVELY: fired from the one of its eight sides it faces, none turned over)
			if lively():
				face = [side_to(dx, dy), false]
			if str(e["kind"]) == "shell":
				var fl := {"x": e["x0"], "y": e["y0"], "t": 0.0, "view": face[0], "flip": face[1], "dx": dx, "dy": dy, "n": Paint.shell_n(float(e["flight"])), "kept": {}, "done": {}}
				var pt = paint
				_ahead(fl, int(fl["n"]) + 4, func(k: int) -> Dictionary: return pt.shell_flight(fl["view"], fl["flip"], fl["dx"], fl["dy"], k, fl["n"]))
				flights.append(fl)
				var bx: float = e["x1"]
				var by: float = e["y1"]
				var key := _radius_key(float(e["r"]))
				_later.append([_t + float(e["flight"]), func() -> void: big_blasts.append({"x": bx, "y": by, "t": 0.0, "r": key})])
			else:
				var len := Vector2(dx, dy).length()
				if len == 0.0:
					len = 1.0
				var bm := {"x": e["x0"], "y": e["y0"], "t": 0.0, "view": face[0], "flip": face[1], "dx": dx, "dy": dy, "ux": dx / len, "uy": dy / len, "kept": {}, "done": {}}
				var pt = paint
				_ahead(bm, int(CH["beamFrames"]), func(k: int) -> Dictionary: return pt.beam(bm["view"], bm["flip"], bm["dx"], bm["dy"], k))
				beams.append(bm)
		# (her tree's TESLA COIL: its zap, painted as it comes, laid at the Golem's foot)
		"teslaZap":
			# (with the switch on, the coil's zap leaping from one to the next is Lightning's own: fx_looks.gd same)
			var fxz = kit.h.fx if kit != null else null
			if L.same() and fxz != null and is_instance_valid(fxz):
				var from := Vector2(float(e["x"]), float(e["y"]))
				# (without a word of lightning on the Golem they are his own, in his cyan, from his coil to the body)
				if not "lightning" in kit.h.loadout.wfronts(1) and not "lightning" in kit.h.loadout.wbehinds(1):
					var a_: Vector2 = Iso.to_screen(from.x, from.y) + Vector2(0.0, -52.0)
					for o in e["to"]:
						var b_: Vector2 = Iso.to_screen(float(o["x"]), float(o["y"])) + Vector2(0.0, -26.0)
						fxz.kit.pile("hell").bolt(a_, b_, 1.0, 0.2)
						a_ = b_
					return
				for o in e["to"]:
					fxz.ground_bolt(from.x, from.y, float(o["x"]), float(o["y"]))
					from = Vector2(float(o["x"]), float(o["y"]))
				return
			var zp := {"x": e["x"], "y": e["y"], "t": 0.0, "kept": {}, "done": {}}
			var zx: float = e["x"]
			var zy: float = e["y"]
			var up: float = Paint.COIL_UP * (2.0 if e.get("grown", false) else 1.0)
			var to: Array = e["to"]
			_ahead(zp, 1, func(_k: int) -> Dictionary: return {"all": Paint.zap(zx, zy, up, to)})
			zaps.append(zp)
		"blastJump":
			# (the free roll's Rocket Jump: what goes off is one of her clockwork dragons, drawn by its own look: free_roll.gd _goes_up)
			if not e.get("dragon", false):
				blasts.append({"x": e["x0"], "y": e["y0"], "t": 0.0})
			scorches.append({"x": e["x0"], "y": e["y0"], "t": 0.0})
			trails.append({"x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0})
		"blastLand":
			thuds.append({"x": e["x"], "y": e["y"], "t": 0.0})


## (how far each of her turrets shoots, on the ground: range_rings.gd; not one on her Golem, nor one bolted on another: the lowest shoots for its tower)
const RangeRings := preload("res://scripts/range_rings.gd")
var reach_rings = null


func _reach() -> void:
	if kit == null or not is_instance_valid(kit.h) or not TK.TINK_TURRETS:
		return
	if reach_rings == null or not is_instance_valid(reach_rings):
		reach_rings = RangeRings.lay(self, kit)
	var up: Array = []
	for c in kit.contraptions:
		if float(c["broke"]) < 0.0 and float(c["t"]) >= 14.0 / 30.0 and rl.Rigs.grounded(c):
			up.append([c["id"], Vector2(c["x"], c["y"]), kit.turret_reach(c), float(c["t"]) - 14.0 / 30.0])
	reach_rings.turrets(up)


func _process(dt: float) -> void:
	_t += dt
	_reach()
	if ro != null:
		ro.step(dt)
	if kit != null and lively():
		_swing_golems(dt)
	for i in range(tars.size() - 1, -1, -1):
		tars[i]["t"] = float(tars[i]["t"]) + dt
		if float(tars[i]["t"]) >= float(tars[i]["life"]):
			tars.remove_at(i)
	for pair in [[bursts, LIFE["burst"]], [thuds, LIFE["thud"]], [blasts, LIFE["blast"]], [scorches, LIFE["scorch"]], [pounds, LIFE["pound"]],
			[arrives, LIFE["arrive"]], [impacts, LIFE["impact"]], [sparks, LIFE["sparks"]], [trails, LIFE["trail"]], [rings, 0.3]]:
		var list: Array = pair[0]
		for i in range(list.size() - 1, -1, -1):
			list[i]["t"] = float(list[i]["t"]) + dt
			if float(list[i]["t"]) >= float(pair[1]):
				list.remove_at(i)
	for i in range(lobs.size() - 1, -1, -1):
		lobs[i]["t"] = float(lobs[i]["t"]) + dt
		if float(lobs[i]["t"]) >= float(lobs[i]["flight"]) + float(lobs[i].get("fuse", 0.0)):
			lobs.remove_at(i)
	for pair in [[puffs, 6.0 / 30.0], [lamps, 5.0 / 30.0], [con_sparks, 16.0 / 30.0]]:
		var list: Array = pair[0]
		for i in range(list.size() - 1, -1, -1):
			list[i]["t"] = float(list[i]["t"]) + dt
			if float(list[i]["t"]) >= float(pair[1]):
				list.remove_at(i)
	for i in range(con_bolts.size() - 1, -1, -1):
		con_bolts[i]["t"] = float(con_bolts[i]["t"]) + dt
		if floori(float(con_bolts[i]["t"]) * 30.0) >= int(con_bolts[i]["n"]):
			con_bolts.remove_at(i)
	var launch_life := maxi(int(RK["launchN"]), ceili(float(RK["flight"])) + int(RK["puffLife"]) + 1)
	for i in range(launches.size() - 1, -1, -1):
		launches[i]["t"] = float(launches[i]["t"]) + dt
		if floori(float(launches[i]["t"]) * 30.0) >= launch_life:
			launches.remove_at(i)
	for i in range(lands.size() - 1, -1, -1):
		lands[i]["t"] = float(lands[i]["t"]) + dt
		if floori(float(lands[i]["t"]) * 30.0) >= int(RK["landN"]):
			lands.remove_at(i)
	# (ITS SHOTS: the small shot's streak while it flies; its flash; the shell in flight and the beam by their frames; the blasts; the
	# zaps; what was to come, as it comes)
	for i in range(shots.size() - 1, -1, -1):
		shots[i]["t"] = float(shots[i]["t"]) + dt
		if float(shots[i]["t"]) >= float(shots[i]["flight"]):
			shots.remove_at(i)
	for pair in [[flashes, 6.0 / 30.0], [zaps, Paint.ZAP_N / 30.0]]:
		var list: Array = pair[0]
		for i in range(list.size() - 1, -1, -1):
			list[i]["t"] = float(list[i]["t"]) + dt
			if float(list[i]["t"]) >= float(pair[1]):
				list.remove_at(i)
	for i in range(flights.size() - 1, -1, -1):
		flights[i]["t"] = float(flights[i]["t"]) + dt
		if floori(float(flights[i]["t"]) * 30.0) >= int(flights[i]["n"]) + 4:
			flights.remove_at(i)
	for i in range(beams.size() - 1, -1, -1):
		beams[i]["t"] = float(beams[i]["t"]) + dt
		if floori(float(beams[i]["t"]) * 30.0) >= int(CH["beamFrames"]):
			beams.remove_at(i)
	for i in range(big_blasts.size() - 1, -1, -1):
		big_blasts[i]["t"] = float(big_blasts[i]["t"]) + dt
		var long: int = int(CON["BOMB_FX"]["long"]) if big_blasts[i].get("kind", "") == "bomb" else int(CH["shellFx"]["long"])
		if floori(float(big_blasts[i]["t"]) * 30.0) >= long:
			big_blasts.remove_at(i)
	for id in _tasks.duplicate():
		if WorkerThreadPool.is_task_completed(id):
			WorkerThreadPool.wait_for_task_completion(id)
			_tasks.erase(id)
	var due := _later.filter(func(q): return _t >= float(q[0]))
	_later = _later.filter(func(q): return _t < float(q[0]))
	for q in due:
		q[1].call()
	if kit != null and kit.h != null and not kit.h.alive:
		kit.fallen(dt)
	_place()
	queue_redraw()
	air.queue_redraw()


func _gx(x: float, y: float) -> float:
	var fx = kit.h.fx if kit != null else null
	return fx.gx(x, y) if fx != null and is_instance_valid(fx) else (x - y) * 16.0


func _gy(x: float, y: float) -> float:
	var fx = kit.h.fx if kit != null else null
	return fx.gy(x, y) if fx != null and is_instance_valid(fx) else (x + y) * 8.0


func _lift(x: float, y: float) -> float:
	return kit.h.map.lift_at(x, y) if kit != null and kit.h.map != null else 0.0


## One of her effects' pieces, its anchor at (x, y) game pixels of the screen, on `c`, `a` faint, `k` times its size.
func _piece(c: CanvasItem, key: String, x: float, y: float, a := 1.0, k := 1.0) -> void:
	var p = _fpics.get(key)
	if p == null or (p as Array).is_empty():
		return
	var X := roundf(x) * 2.0
	var Y := roundf(y) * 2.0
	Ink.among(c, _fsheet, &"golem")
	c.draw_texture_rect_region(_fsheet, Rect2(X - float(p[4]) * k, Y - float(p[5]) * k, float(p[2]) * k, float(p[3]) * k), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, a))


## HER LARGER BOMBS (her own from her hand; the big one an old turret hands on, The Big One's), `k` times the little one's size, painted dot by dot at that size, as her rockets are
## (big/tinkerer.gd rocket_pic): the little one's picture drawn larger had dots as large, and its rim was a broken frame. A round black iron ball lit from above and from the left, a brass
## collar, a wick, its spark. `fr` 0 to 7 as it tumbles (an eighth of a turn each), 8 and 9 as it sits and spits. Each is painted once.
static var _bombs := {}
static func bomb_pic(k: float, fr: int) -> ImageTexture:
	var key := roundi(k * 10.0) * 16 + fr
	if _bombs.has(key):
		return _bombs[key]
	var r := 3.7 * k
	var half := ceili(r * 2.1) + 3
	var a: float = TAU * fr / 8.0 if fr < 8 else -0.95
	var on := Vector2.from_angle(a)
	var by_ := on.orthogonal()
	var img := Image.create(half * 2 + 1, half * 2 + 1, false, Image.FORMAT_RGBA8)
	var body := {}
	for y in range(-half, half + 1):
		for x in range(-half, half + 1):
			var p := Vector2(x, y)
			var u := p.dot(on)
			var v := p.dot(by_)
			var c := ""
			# (the wick: out of the collar, bent over to one side)
			var w := (u - r * 1.25) / (r * 0.6)
			if w >= 0.0 and w <= 1.0 and absf(v - w * w * r * 0.4) <= 0.75:
				c = "a8804c" if v < w * w * r * 0.4 else "6e4a28"
			if u >= r * 0.8 and u <= r * 1.28 and absf(v) <= r * 0.4:
				c = "f0dca0" if p.dot(by_ * (1.0 if by_.y < 0.0 else -1.0)) > r * 0.14 else ("c8b484" if u < r * 1.1 else "8a7040")
			if p.length() <= r:
				# (how far each dot of the ball looks up into the light)
				var n := Vector3(p.x / r, p.y / r, sqrt(maxf(0.0, 1.0 - p.length_squared() / (r * r))))
				var l := n.dot(Vector3(-0.5, -0.68, 0.54))
				c = "c4c2dc" if l > 0.975 else ("6e6c90" if l > 0.86 else ("4a4866" if l > 0.6 else ("343248" if l > 0.24 else ("23212f" if l > -0.2 else "15131e"))))
			if c != "":
				body[Vector2i(x, y)] = Color(c)
	const NEXT := [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
	var o := Vector2i(half, half)
	for q in body:
		for n in NEXT:
			var e: Vector2i = q + n + o
			if not body.has(q + n) and e.x >= 0 and e.y >= 0 and e.x <= half * 2 and e.y <= half * 2:
				img.set_pixelv(e, Color("0a0910"))
	for q in body:
		img.set_pixelv(q + o, body[q])
	# (its spark: a small star, large and small by turns)
	var tip := on * r * 1.9 + by_ * r * 0.42
	var big := fr % 2 == 0
	for y in range(-2, 3):
		for x in range(-2, 3):
			var far := absi(x) + absi(y)
			if far > (2 if big else 1) or (far == 2 and x != 0 and y != 0):
				continue
			var e := Vector2i(roundi(tip.x) + x, roundi(tip.y) + y) + o
			if e.x >= 0 and e.y >= 0 and e.x <= half * 2 and e.y <= half * 2:
				img.set_pixelv(e, Color("fffbe6") if far == 0 else (Color("ffc23a") if far == 1 else Color("e84a14")))
	_bombs[key] = ImageTexture.create_from_image(img)
	return _bombs[key]


## One of the Golem's pieces, its anchor at (x, y) picture pixels on `c`, turned over about its anchor (flipSprite).
func gpiece(c: CanvasItem, key: String, x: float, y: float, flip := false, a := 1.0) -> void:
	var p = _gpics.get(key)
	if p == null or (p as Array).is_empty():
		return
	var src := Rect2(p[0], p[1], p[2], p[3])
	var sn: int = int(p[6]) if (p as Array).size() > 6 else 0
	if _gsheets[sn] == null:
		_gsheets[sn] = load(Ink.path(Anew.file("%s-%d.png" % [_gsheet_name, sn])))
	var sheet: Texture2D = _gsheets[sn]
	Ink.among(c, sheet, &"golem")
	if flip:
		# (mirrored about its anchor, as flipSprite turns a picture over)
		c.draw_set_transform(Vector2(x, y), 0.0, Vector2(-1, 1))
		c.draw_texture_rect_region(sheet, Rect2(-float(p[4]), -float(p[5]), p[2], p[3]), src, Color(1, 1, 1, a))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	else:
		c.draw_texture_rect_region(sheet, Rect2(x - float(p[4]), y - float(p[5]), p[2], p[3]), src, Color(1, 1, 1, a))


func _at(n: int, k: float) -> int:
	return clampi(floori(k * n), 0, n - 1)


## (art/golem_rocket_fx.ts rocketUp) How high it is `k` frames after it leaves the floor (game pixels): up fast, down like a stone.
func rocket_up(k: float) -> float:
	var u := k / float(RK["flight"])
	if u <= 0.0 or u >= 1.0:
		return 0.0
	var top: float = RK["top"]
	var high: float = RK["high"]
	if u < top:
		return high * (1.0 - pow(1.0 - u / top, 3.0))
	return high * (1.0 - pow((u - top) / (1.0 - top), 2.0))


func _rf(g: Dictionary) -> int:
	return clampi(floori(float(g["act_t"]) * 30.0 + 1e-6), 0, int(RK["end"]))


## (render.ts drawTinkerers) The frame of a clip of its `t` seconds in.
func lively() -> bool:
	return LIVELY or lively_now


## LIVELY: each Golem's way as shown (degrees on the floor, as atan2(fy, fx)) swung toward the way it faces, SWING a second; and
## when it began to stand, and whether it came to it from its roll (its stop).
func _swing_golems(dt: float) -> void:
	for g in kit.golems:
		var want := rad_to_deg(atan2(float(g["fy"]), float(g["fx"])))
		if not g.has("show_a"):
			g["show_a"] = want
		else:
			var d := wrapf(want - float(g["show_a"]), -180.0, 180.0)
			var step := SWING * dt
			g["show_a"] = want if absf(d) <= step else float(g["show_a"]) + signf(d) * step
		var act: String = g["act"]
		if act != str(g.get("seen_act", "")):
			if act == "stand":
				g["stand_from"] = _t
				g["stopping"] = str(g.get("seen_act", "")) == "walk"
			g["seen_act"] = act


## LIVELY: the one of its eight sides it is seen from now (by its way as shown).
func _side8(g: Dictionary) -> String:
	var a: float = g.get("show_a", rad_to_deg(atan2(float(g["fy"]), float(g["fx"]))))
	return EIGHT[posmod(roundi(a / 45.0), 8)]


## LIVELY: of its first two sides (what its rocket jump and its winding down have), the one nearer its way as shown, and whether
## it is turned over.
func _side2(g: Dictionary) -> Array:
	var a := deg_to_rad(float(g.get("show_a", rad_to_deg(atan2(float(g["fy"]), float(g["fx"]))))))
	var fx := cos(a)
	var fy := sin(a)
	return ["back" if fx + fy < -0.2 else "front", fx - fy < 0.0]


## LIVELY: the side a shot from it to (dx, dy) is fired from.
static func side_to(dx: float, dy: float) -> String:
	return EIGHT[posmod(roundi(rad_to_deg(atan2(dy, dx)) / 45.0), 8)]


func _clip_frame(name: String, t: float) -> int:
	var c: Dictionary = _clips[name]
	return clampi(floori(t * float(c["fps"]) + 1e-6), 0, int(c["n"]) - 1)


## Each Golem's node among the figures, and those of its take-offs and landings that stand (render.ts drawTinkerers, rocketStands).
func _place() -> void:
	if kit == null:
		return
	var holder = kit.h.get_parent()
	if holder == null:
		return
	var seen := {}
	for g in kit.golems:
		var id: int = g["id"]
		seen[id] = true
		var n = _golem_nodes.get(id)
		if n == null or not is_instance_valid(n):
			n = _Golem.new()
			n.look = self
			n.g = g
			var au := Sprite2D.new()
			au.texture = Glow.tex()
			au.material = Glow.added()
			au.show_behind_parent = true
			n.add_child(au)
			n.aura = au
			holder.add_child(n)
			_golem_nodes[id] = n
		n.g = g
		var x: float = g["x"]
		var y: float = g["y"]
		# (a hair nearer than a figure on its spot: render.ts, its depth x + y + 0.02; her tree's GROWTH SERUM, drawn grown)
		n.position = Iso.to_screen(x, y) + Vector2(0, 0.32)
		n.scale = Vector2.ONE * kit.golem_grow(g)
		if TK.TINK_TURRETS:
			# (one of her turrets blown up on him: he staggers and shakes himself)
			n.rotation = rl.lean(g)
			n.position.x += rl.shake(g).x
		var drop := _drop(g)
		var flip: bool = float(g["fx"]) - float(g["fy"]) < 0.0
		n.aura.visible = not _aura.is_empty()
		if n.aura.visible:
			n.aura.position = Vector2(float(_aura["x"]) * 2.0 * (-1.0 if flip else 1.0), float(_aura["y"]) * 2.0 - drop * 2.0 - _lift(x, y))
			n.aura.scale = Vector2.ONE * float(_aura["r"]) * 4.0 / 64.0
			n.aura.modulate = Glow.tint(_aura)
		n.queue_redraw()
	for id in _golem_nodes.keys():
		if not seen.has(id):
			if is_instance_valid(_golem_nodes[id]):
				_golem_nodes[id].queue_free()
			_golem_nodes.erase(id)
	_place_cons(holder)
	# (its take-offs' flash, fire, dust and stone and its after-image, a hair behind the Golem there from in front and a hair before it
	# from behind; its landings' dust and stone a hair before it)
	var want: Array = []
	for l in launches:
		var k := floori(float(l["t"]) * 30.0)
		if k < int(RK["launchN"]):
			want.append([l, "%s%s:launchAir:%d" % [l.get("gun", ""), "back" if l["back"] else "front", k], 0.02 + (0.005 if l["back"] else -0.005)])
	for l in lands:
		var k := floori(float(l["t"]) * 30.0)
		if k < int(RK["landN"]):
			want.append([l, "%s:landAir:%d" % ["back" if l["back"] else "front", k], 0.025])
	_stands = _stands.filter(func(q): return is_instance_valid(q))
	while _stands.size() < want.size():
		var s := _Stand.new()
		s.look = self
		holder.add_child(s)
		_stands.append(s)
	for i in _stands.size():
		var s = _stands[i]
		if s.get_parent() != holder:
			s.get_parent().remove_child(s)
			holder.add_child(s)
		if i < want.size():
			var l: Dictionary = want[i][0]
			s.key = want[i][1]
			s.flip = l["flip"]
			s.dy = float(want[i][2]) * 16.0
			s.position = Iso.to_screen(float(l["x"]), float(l["y"])) + Vector2(0, s.dy)
			s.lift = _lift(float(l["x"]), float(l["y"]))
			s.visible = true
		else:
			s.key = ""
			s.visible = false
		s.queue_redraw()


## How far over the floor it is drawn (game pixels): dropping in as it is whistled out; up its rocket jump's arc.
func _drop(g: Dictionary) -> float:
	if g["act"] == "arrive":
		if ro != null:
			return ro.drop(g) * 0.5
		if TK.TINK_TURRETS:
			var fk := minf(1.0, float(g["act_t"]) / float(TK.PLANT["fall"]))
			return (1.0 - fk * fk) * float(TK.PLANT["high"])
		return maxf(0.0, 1.0 - float(g["act_t"]) / 0.25) * 40.0
	if g["act"] == "jump":
		return rocket_up(_rf(g) - float(RK["blast"]))
	return 0.0


## (render.ts drawTinkerers) The Golem's picture for what it is doing, with what is at it in its rocket jump.
func draw_golem(c: CanvasItem, g: Dictionary) -> void:
	if ro != null:
		ro.draw_golem(c, g)
		return
	var view := "back" if float(g["fx"]) + float(g["fy"]) < -0.2 else "front"
	var flip: bool = float(g["fx"]) - float(g["fy"]) < 0.0
	var act: String = g["act"]
	var t: float = g["act_t"]
	# (her tree's GUN ARM: the Golem with the tesla coil in its cannon's place)
	var gun: String = kit.arm_of()
	var tag := "tesla:" if gun == "tesla" else ""
	var key := "%s%s:idle:0" % [tag, view]
	var rocket := act == "jump"
	var rf := _rf(g)
	if lively() and act in ["stand", "walk", "cannon", "charge"]:
		# (LIVELY: from the one of its eight sides it faces, none turned over; standing, its loop or its stop)
		var side := _side8(g)
		if act == "stand":
			var since := _t - float(g.get("stand_from", _t - t))
			var stop_long := float(_clips["stop"]["n"]) / float(_clips["stop"]["fps"])
			if g.get("stopping", false) and since < stop_long:
				key = "%s%s:stop:%d" % [tag, side, _clip_frame("stop", since)]
			else:
				var idle_t := since - (stop_long if g.get("stopping", false) else 0.0)
				key = "%s%s:stand:%d" % [tag, side, floori(idle_t * float(_clips["stand"]["fps"])) % int(_clips["stand"]["n"])]
		elif act == "walk":
			key = "%s%s:run:%d" % [tag, side, floori(float(g["walked"]) / _stride * GRUN_ROUND) % GRUN_ROUND]
		elif act == "cannon":
			key = "%s:shot:%d" % [side, _clip_frame("shot", t)]
		else:
			key = "%s:%s:charge:%d" % [gun, side, mini(charge_at(g), int(CH["frames"][gun]) - 1)]
		gpiece(c, key, 0.0, -_drop(g) * 2.0 - _lift(float(g["x"]), float(g["y"])) - 0.32, false)
		return
	if lively():
		# (its rocket jump and its winding down: from the nearer of its first two sides)
		var s2 := _side2(g)
		view = s2[0]
		flip = s2[1]
		key = "%s%s:idle:0" % [tag, view]
	if act == "walk":
		# (ITS RUN, the art chat's gallop, by the floor it covers: RUN_STRIDE tiles a round, so that its fist and feet grip)
		key = "%s%s:run:%d" % [tag, view, floori(float(g["walked"]) / _stride * GRUN_ROUND) % GRUN_ROUND]
	elif rocket:
		key = "%s%s:rocket:%d" % [tag, view, rf]
	elif act == "cannon":
		# (ITS SMALL SHOT: its cannon brought down and fired)
		key = "%s:shot:%d" % [view, _clip_frame("shot", t)]
	elif act == "charge":
		# (ITS BIG SHOT: the wind-up, the loop round and round while she holds, then on from the shot)
		key = "%s:%s:charge:%d" % [gun, view, mini(charge_at(g), int(CH["frames"][gun]) - 1)]
	elif act == "down":
		key = "%s%s:down:%d" % [tag, view, _clip_frame("down", t)]
	var y := -_drop(g) * 2.0 - _lift(float(g["x"]), float(g["y"])) - 0.32
	if rocket:
		gpiece(c, "%s:atBehind:%d" % [view, rf], 0.0, y, flip)
	gpiece(c, key, 0.0, y, flip)
	if rocket:
		gpiece(c, "%s:atOver:%d" % [view, rf], 0.0, y, flip)


## What lies on the floor (tinkerer_fx.ts drawGround), and the Golem's shadow (render.ts, the shadows).
func _draw() -> void:
	if kit == null:
		return
	# (its soft shadow, growing as it drops in, shrinking and fading as it flies twice as high)
	for g in kit.golems:
		var x: float = g["x"]
		var y: float = g["y"]
		var rk := {"r": 1.0, "a": 1.0}
		if g["act"] == "arrive":
			var come := minf(1.0, float(g["act_t"]) / 0.25)
			rk = {"r": 0.6 + 0.4 * come, "a": come}
		elif g["act"] == "jump":
			var come := 1.0 - 0.6 * (rocket_up(_rf(g) - float(RK["blast"])) / float(RK["high"]))
			rk = {"r": 0.6 + 0.4 * come, "a": come}
		var r: float = GOLEM_SHADOW * float(rk["r"]) * kit.golem_grow(g)
		var w := r * 22.6 * 1.5 * 2.0
		var hh := r * 11.3 * 1.5 * 2.0
		var cx := _gx(x, y) * 2.0
		var cy := _gy(x, y) * 2.0
		draw_texture_rect(MageLook.blot(), Rect2(cx - w, cy - hh, w * 2.0, hh * 2.0), false, Color(1, 1, 1, clampf(minf(1.0, SHADOW * 1.2) * float(rk["a"]), 0.0, 1.0)))
	# (her tree's TAR: its puddles, coming in a moment and drying up over the last half second)
	for p in tars:
		var ta := clampf(minf(float(p["t"]) / 0.12, (float(p["life"]) - float(p["t"])) / 0.5), 0.0, 1.0) * 0.92
		# (a drop of it stuck to one: under it, wherever it goes)
		var on = p.get("on")
		if on != null and is_instance_valid(on) and not on.dead:
			p["x"] = on.world.x
			p["y"] = on.world.y
		var tex: Texture2D = _tar_pic(float(p["r"]))
		var sz := tex.get_size()
		draw_texture(tex, Vector2(roundf(_gx(p["x"], p["y"])) * 2.0 - floorf(sz.x / 2.0), roundf(_gy(p["x"], p["y"])) * 2.0 - floorf(sz.y / 2.0)), Color(1, 1, 1, ta))
	# (THE BIG ONE: a ring of her cyan racing out to its burst's edge)
	for p in rings:
		if _went(p):
			continue
		var k := float(p["t"]) / 0.3
		var u := 1.0 - pow(1.0 - k, 2.0)
		var col := Color(BREW[2] if k < 0.4 else BREW[1]) if BREW.size() > 2 else Color("#7af4ff")
		col.a = maxf(0.0, 1.0 - k)
		var cx := roundf(_gx(p["x"], p["y"])) * 2.0
		var cy := roundf(_gy(p["x"], p["y"])) * 2.0
		var pts := PackedVector2Array()
		for j in 49:
			var a := j / 48.0 * TAU
			pts.append(Vector2(cx + cos(a) * maxf(1.0, float(p["r"]) * 22.6 * u) * 2.0, cy + sin(a) * maxf(1.0, float(p["r"]) * 11.3 * u) * 2.0))
		draw_polyline(pts, col, 4.0)
	if ro != null:
		ro.draw_floor(self)
	for s in scorches:
		var a := maxf(0.0, minf(1.0, 1.5 - (float(s["t"]) / LIFE["scorch"]) * 1.5))
		_piece(self, "scorch:%d" % _at(8, minf(0.99, float(s["t"]) / (SCORCH_N / 30.0))), _gx(s["x"], s["y"]), _gy(s["x"], s["y"]), a)
	for p in pounds:
		_piece(self, "poundF:%d" % _at(24, float(p["t"]) / LIFE["pound"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	for p in thuds:
		_piece(self, "thud:%d" % _at(14, float(p["t"]) / LIFE["thud"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]), 1.0, float(p.get("k", 1.0)))
	# (the ring and grit round a charging Golem; the shell's scorch and cracks where it burst)
	for g in kit.golems:
		if g["act"] != "charge":
			continue
		var f := charge_at(g)
		var gun: String = kit.arm_of()
		if f >= 0 and f <= int(CH["fxLast"][gun]):
			var view := "back" if float(g["fx"]) + float(g["fy"]) < -0.2 else "front"
			var flipped: bool = float(g["fx"]) - float(g["fy"]) < 0.0
			if lively():
				view = _side8(g)
				flipped = false
			gpiece(self, "%s:%s:chFloor:%d" % [gun, view, f], roundf(_gx(g["x"], g["y"])) * 2.0, roundf(_gy(g["x"], g["y"])) * 2.0, flipped)
	for b in big_blasts:
		if b.get("kind", "") == "bomb" and _went(b):
			continue
		_piece(self, "%sF:%d" % [_blast_key(b), floori(float(b["t"]) * 30.0)], _gx(b["x"], b["y"]), _gy(b["x"], b["y"]), 1.0, float(b.get("k", 1.0)))
	# (her tree's CONTRAPTION: a ring of the friend's cyan round each set up: render.ts CON_SEEN; its lamp's ring as it is lit)
	if kit != null:
		var goes_next = kit.next_to_blow()
		for c in kit.contraptions:
			var ring_at := 14.0 / 30.0 if TK.TINK_TURRETS else 22.0 / 30.0
			if float(c["broke"]) >= 0.0 or float(c["t"]) < ring_at:
				continue
			# (one on the Golem, or bolted on another: the ring under it is theirs)
			if TK.TINK_TURRETS and not rl.Rigs.grounded(c):
				if c == goes_next:
					_draw_next(c)
				continue
			var k := minf(1.0, (float(c["t"]) - ring_at) / 0.2)
			if c == goes_next:
				_draw_next(c)
			var cx := roundf(_gx(c["x"], c["y"]))
			var cy := roundf(_gy(c["x"], c["y"]))
			draw_set_transform(Vector2(cx, cy) * 2.0, 0.0, Vector2(0.5 * 22.6, 0.5 * 11.3) * 2.0)
			draw_circle(Vector2.ZERO, 1.0, Color(0.133, 0.816, 0.878, 0.14 * k))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			var n := maxi(16, roundi(0.46 * 44.0))
			for j in n:
				var a := float(j) / n * TAU
				draw_rect(Rect2(roundf(cx + (cos(a) - sin(a)) * 16.0 * 0.46) * 2.0, roundf(cy + (cos(a) + sin(a)) * 8.0 * 0.46) * 2.0, 2.0, 2.0), Color(0.478, 0.957, 1.0, k))
	# (where its rocket jumps took off, scorched and cracked, glowing; where they came down, cracked open; under a Golem crouched to
	# take off, the light of its stacks' fire and grit hopping)
	for l in launches:
		var k := floori(float(l["t"]) * 30.0)
		if k < int(RK["launchN"]):
			gpiece(self, "%s%s:launchFloor:%d" % [l.get("gun", ""), "back" if l["back"] else "front", k], roundf(_gx(l["x"], l["y"])) * 2.0, roundf(_gy(l["x"], l["y"])) * 2.0, l["flip"])
	for l in lands:
		var k := floori(float(l["t"]) * 30.0)
		if k < int(RK["landN"]):
			gpiece(self, "%s:landFloor:%d" % ["back" if l["back"] else "front", k], roundf(_gx(l["x"], l["y"])) * 2.0, roundf(_gy(l["x"], l["y"])) * 2.0, l["flip"])
	for g in kit.golems:
		if g["act"] != "jump":
			continue
		var view := "back" if float(g["fx"]) + float(g["fy"]) < -0.2 else "front"
		gpiece(self, "%s:atFloor:%d" % [view, _rf(g)], roundf(_gx(g["x"], g["y"])) * 2.0, roundf(_gy(g["x"], g["y"])) * 2.0, float(g["fx"]) - float(g["fy"]) < 0.0)


## (HER TURRETS) Which goes next: the ring of its blast on the floor round the oldest of three, dashes of her cyan going round,
## beating.
func _draw_next(c: Dictionary) -> void:
	if bare:
		return
	var r: float = float(TK.BLOW["r"]) * float(kit.h.loadout.r(int(c["skill"]))["size"])
	# (nobody by it: it will only fold up; its ring faint)
	var beat := (0.5 + 0.5 * sin(_t * 9.0)) if kit._foes_by(Vector2(c["x"], c["y"])) else -0.7
	var cx := roundf(_gx(c["x"], c["y"])) * 2.0
	var cy := roundf(_gy(c["x"], c["y"])) * 2.0
	draw_set_transform(Vector2(cx, cy), 0.0, Vector2(r * 45.2, r * 22.6))
	draw_circle(Vector2.ZERO, 1.0, Color(0.133, 0.816, 0.878, 0.06 + 0.07 * beat))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var col := Color(0.478, 0.957, 1.0, 0.55 + 0.45 * beat)
	for j in 12:
		var a0 := (j + _t * 0.8) / 12.0 * TAU
		var pts := PackedVector2Array()
		for q in 5:
			var a := a0 + q / 4.0 * TAU / 12.0 * 0.6
			pts.append(Vector2(cx + cos(a) * r * 45.2, cy + sin(a) * r * 22.6))
		draw_polyline(pts, col, 4.0)


## Her turret of that number, or null.
func _con_of(id: int):
	if kit != null and id >= 0:
		for c in kit.contraptions:
			if int(c["id"]) == id:
				return c
	return null


## (HER TURRETS) How far a turret's barrel stands up on its tripod: rising as it springs open, falling as it breaks.
func _tall_of(c: Dictionary) -> float:
	if float(c["broke"]) >= 0.0:
		return float(TK.TALL) * maxf(0.0, 1.0 - float(c["broke"]) / 0.15)
	var set_t: float = kit._C()["set"]
	var u := clampf((float(c["t"]) - (set_t - 0.12)) / 0.12, 0.0, 1.0)
	return roundf(float(TK.TALL) * (1.0 - (1.0 - u) * (1.0 - u)))


## (HER TURRETS) A turret's picture on its long legs: its legs (from LEGS over its foot down) drawn that much longer, its barrel and
## works over them; its top kept, to be drawn again over the crowd (_draw_lamps).
func _tall(node: CanvasItem, c: Dictionary, key: String, y: float) -> void:
	var up := _tall_of(c)
	var flip := float(c["fx"]) - float(c["fy"]) < 0.0
	c["top"] = [key, y, up, flip]
	if up <= 0.0:
		fpiece(node, key, 0.0, y, flip)
		return
	_part(node, key, 0.0, y, 1.0, up, flip, true)
	_part(node, key, 0.0, y, 1.0, up, flip, false)


## (its legs, `low`, or its top; `k` how big)
func _part(c: CanvasItem, key: String, x: float, y: float, k: float, up: float, flip: bool, low: bool) -> void:
	var p = _fpics.get(key)
	if p == null or (p as Array).is_empty():
		return
	Ink.among(c, _fsheet, &"golem")
	var cut := clampf(float(p[5]) - float(TK.LEGS), 1.0, float(p[3]) - 1.0)
	c.draw_set_transform(Vector2(x, y), 0.0, Vector2(-k if flip else k, k))
	if low:
		c.draw_texture_rect_region(_fsheet, Rect2(-float(p[4]), cut - float(p[5]) - up, p[2], float(p[3]) - cut + up), Rect2(p[0], float(p[1]) + cut, p[2], float(p[3]) - cut))
	else:
		c.draw_texture_rect_region(_fsheet, Rect2(-float(p[4]), -float(p[5]) - up, p[2], cut), Rect2(p[0], p[1], p[2], cut))
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## (HER TURRETS) Over each turret standing, over whatever stands before it, a little lamp of her cyan, so that they are counted in the
## thick of a crowd; the oldest of three, its fuse instead.
func _draw_lamps(c: CanvasItem) -> void:
	if bare:
		return
	var goes_next = kit.next_to_blow()
	for q in kit.contraptions:
		if float(q["broke"]) >= 0.0 or float(q["t"]) < float(kit._C()["set"]):
			continue
		var x := roundf(_gx(q["x"], q["y"])) * 2.0
		# (its barrel over the enemies who stand before it; never over her or her Golem)
		var S: float = TK.SEEN
		if ro != null:
			# (their own heights; a turret behind a crowd is told by its lamp alone)
			if q.has("tw") and q != goes_next and int(q["lvl"]) < kit.rigs.on_top(q):
				continue
			var ry: float = roundf(_gy(q["x"], q["y"])) * 2.0 - ro.lamp_high(q)
			x += roundf(ro.off(q).x)
			if q == goes_next:
				_draw_fuse(c, x, ry + 4.0)
			else:
				for w in [[7.0, Color("#0a2a38")], [4.0, Color("#22d0e0")], [1.0, Color.WHITE]]:
					var d: float = w[0]
					c.draw_colored_polygon(PackedVector2Array([Vector2(x, ry - d), Vector2(x + d, ry), Vector2(x, ry + d), Vector2(x - d, ry)]), w[1])
			continue
		if q.has("top") and _foe_before(q):
			var T: Array = q["top"]
			_part(c, T[0], x + (float(T[4]) * S if T.size() > 4 else 0.0), roundf(_gy(q["x"], q["y"])) * 2.0 + float(T[1]) * S, S, T[2], T[3], false)
		var o: Vector2 = rl.off(q)
		x += roundf(o.x)
		var y := roundf(_gy(q["x"], q["y"])) * 2.0 - (32.0 + (float(TK.TALL) if rl.Rigs.grounded(q) else 0.0)) * S + roundf(o.y)
		if q == goes_next:
			_draw_fuse(c, x, y)
			continue
		# (a totem's one lamp is its top's)
		if q.has("tw") and int(q["lvl"]) < kit.rigs.on_top(q):
			continue
		y -= 6.0
		for w in [[10.0, Color("#0a2a38")], [6.0, Color("#22d0e0")], [2.0, Color.WHITE]]:
			var d: float = w[0]
			c.draw_colored_polygon(PackedVector2Array([Vector2(x, y - d), Vector2(x + d, y), Vector2(x, y + d), Vector2(x - d, y)]), w[1])


## (HER TURRETS) Whether an enemy stands before turret `q`, near enough to hide it, and she does not.
func _foe_before(q: Dictionary) -> bool:
	var at := Vector2(q["x"], q["y"])
	var deep := at.x + at.y
	var w: Vector2 = kit.h.world
	if w.x + w.y > deep - 0.1 and w.distance_to(at) < 2.0:
		return false
	if kit.h.monsters == null:
		return false
	for m in kit.h.monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.x + m.world.y > deep - 0.1 and m.world.distance_to(at) < 2.0:
			return true
	return false


## (HER TURRETS) Its fuse lit, spitting white and cyan over its top.
func _draw_fuse(c: CanvasItem, x: float, y: float) -> void:
	var step := floori(_t * 20.0)
	for j in 7:
		var a := float((step * 37 + j * 97) % 360) / 360.0 * TAU
		var d := 4.0 + float((step * 13 + j * 29) % 13)
		var z := 4.0 if j < 3 else 2.0
		c.draw_rect(Rect2(roundf((x + cos(a) * d) / 2.0) * 2.0, roundf((y + sin(a) * d * 0.8 - 3.0) / 2.0) * 2.0, z, z), Color.WHITE if j % 2 == 0 else Color("#7af4ff"))
	c.draw_rect(Rect2(x - 4.0, y - 4.0, 8.0, 8.0), Color("#7af4ff"))
	c.draw_rect(Rect2(x - 2.0, y - 2.0, 4.0, 4.0), Color.WHITE)


## What is over everything (tinkerer_fx.ts drawAir): its rocket trail, her bomb's smoke along the way she flew, her bomb going off,
## her vials in the air and bursting, the pound's steam, its dropping in, its fist landing, its sparks and gears.
## (THE TINKERER'S BUILDS, Coin Toss) Her coins in flight: little gold discs turning over as they go.
func _draw_coins(c: CanvasItem) -> void:
	if kit == null:
		return
	for s in kit.shots:
		if s.get("look", "") != "coin":
			continue
		var x := roundf(_gx(s["x"], s["y"]))
		var y := roundf(_gy(s["x"], s["y"])) - 12.0
		var turn := absf(sin(float(s["age"]) * 22.0 + float(s.get("n", 0))))
		var w := maxf(1.0, 4.0 * turn)
		c.draw_rect(Rect2((x - w) * 2.0, (y - 4.0) * 2.0, w * 4.0, 16.0), Color("#8a5a12"))
		c.draw_rect(Rect2((x - w + 1.0) * 2.0, (y - 3.0) * 2.0, maxf(2.0, w * 4.0 - 4.0), 12.0), Color("#ffd448"))
		if turn > 0.5:
			c.draw_rect(Rect2((x - 1.0) * 2.0, (y - 3.0) * 2.0, 4.0, 4.0), Color("#fff6c0"))


func draw_air(c: CanvasItem) -> void:
	_draw_coins(c)
	if TK.TINK_TURRETS and kit != null:
		_draw_lamps(c)
		if ro != null:
			ro.draw_air(c)
		else:
			rl.draw_air(c)
	# (its rocket trail, its puffs born out of its stacks' fire where it passed, hanging there)
	for l in launches:
		var k := floori(float(l["t"]) * 30.0)
		var flight: float = l["flight"]
		var births: Array = _trail["%s:%d" % ["back" if l["back"] else "front", 1 if l["flip"] else 0]]
		for b in range(1, mini(k, int(flight)) + 1):
			var age := k - b
			if age >= int(RK["puffLife"]):
				continue
			var u := clampf(b / flight, 0.0, 1.0)
			for p in births[b]:
				var x := float(l["x"]) + float(l["dx"]) * u + float(p[0])
				var y := float(l["y"]) + float(l["dy"]) * u + float(p[1])
				gpiece(c, "puff%d:%d" % [int(p[3]), age], roundf(_gx(x, y)) * 2.0, roundf(_gy(x, y) - float(p[2])) * 2.0)
	# (the puffs of her bomb's smoke along the way she flew, thinning)
	for p in trails:
		var k := float(p["t"]) / LIFE["trail"]
		var len := Vector2(float(p["x1"]) - float(p["x0"]), float(p["y1"]) - float(p["y0"])).length()
		var n := maxi(2, roundi(len * 1.6))
		var a := maxf(0.0, 1.0 - k)
		for i in n + 1:
			var u := float(i) / n
			# (only where she has been: the trail grows behind her as she flies)
			if u > minf(1.0, float(p["t"]) / 0.6):
				break
			var lift := sin(PI * u) * 34.0 + 8.0 + k * 10.0
			var x := float(p["x0"]) + (float(p["x1"]) - float(p["x0"])) * u
			var y := float(p["y0"]) + (float(p["y1"]) - float(p["y0"])) * u
			_piece(c, "puff:%d" % ((i + floori(_t * 8.0)) % 6), _gx(x, y), _gy(x, y) - lift, a)
	for p in blasts:
		_piece(c, "blast:%d" % _at(24, float(p["t"]) / LIFE["blast"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	# (her vials, lobbed high, tumbling)
	for l in lobs:
		if l.has("fuse"):
			# (a little bomb: lobbed, then landed, a hop, and sitting till it goes off, its fuse spitting)
			var bu := minf(1.0, float(l["t"]) / float(l["flight"]))
			var bx := float(l["x0"]) + (float(l["x1"]) - float(l["x0"])) * bu
			var by := float(l["y0"]) + (float(l["y1"]) - float(l["y0"])) * bu
			var after := float(l["t"]) - float(l["flight"])
			var hop_t := float(CON["BOMB_FX"]["hop"]) / 30.0
			var bup := float(l.get("z", 10.0)) * (1.0 - bu) + 4.0 * 30.0 * bu * (1.0 - bu) if after < 0.0 else (6.0 * sin(after / hop_t * PI) if after < hop_t else 0.0)
			var fr := floori(float(l["t"]) * 18.0) % 8 if after < 0.0 else floori(float(l["t"]) * 10.0) % 2
			# (THE TINKERER'S BUILDS: her own bomb, from her hand, bigger than her Contraption's little ones; The Big One's bigger still)
			var bk := 1.0 if not l["hand"] else (0.9 if l.get("little", false) else (2.6 if l.get("big", false) else 1.7))
			if str(l.get("made", "")) != "" and after < 0.0:
				_tail(l, Vector2(_gx(bx, by) + float(l.get("sx", 0.0)) * (1.0 - bu), _gy(bx, by) - bup), bu, bup)
			if bk > 1.0:
				# (larger than its picture: painted at its own size, bomb_pic)
				var pic := bomb_pic(bk, fr if after < 0.0 else 8 + fr)
				c.draw_texture(pic, Vector2(roundf(_gx(bx, by) + float(l.get("sx", 0.0)) * (1.0 - bu)), roundf(_gy(bx, by) - bup)) * 2.0 - ((pic.get_size() - Vector2.ONE) * 0.5))
				continue
			_piece(c, "bomb:%d" % fr, _gx(bx, by) + float(l.get("sx", 0.0)) * (1.0 - bu), _gy(bx, by) - bup, 1.0, bk)
			continue
		var u := float(l["t"]) / float(l["flight"])
		var x := float(l["x0"]) + (float(l["x1"]) - float(l["x0"])) * u
		var y := float(l["y0"]) + (float(l["y1"]) - float(l["y0"])) * u
		var little: bool = l.get("little", false)
		var up := (4.0 + 4.0 * 14.0 * u * (1.0 - u)) if little else (30.0 if l["hand"] else 10.0) * (1.0 - u) + 4.0 * 30.0 * u * (1.0 - u)
		if str(l.get("made", "")) != "":
			_tail(l, Vector2(_gx(x, y), _gy(x, y) - up), u, up)
		_piece(c, "vial:%d" % (floori(float(l["t"]) * 18.0) % 8), _gx(x, y), _gy(x, y) - up, 1.0, 0.6 if little else (1.8 if l.get("big", false) else 1.0))
	for p in bursts:
		# (what the word is made of went off there: attack_kit.gd)
		if _went(p):
			continue
		var bk: String = "burst-%s" % p["brew"] if str(p.get("brew", "")) != "" else "burst"
		_piece(c, "%s:%d" % [bk, _at(18, float(p["t"]) / LIFE["burst"])], _gx(p["x"], p["y"]), _gy(p["x"], p["y"]), 1.0, float(p.get("k", 1.0)))
	for p in pounds:
		_piece(c, "poundA:%d" % _at(24, float(p["t"]) / LIFE["pound"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	for p in arrives:
		_piece(c, "arrive:%d" % _at(18, float(p["t"]) / LIFE["arrive"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	for p in impacts:
		_piece(c, "impact:%d" % _at(10, float(p["t"]) / LIFE["impact"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]) - 12.0 - float(p.get("z", 0.0)), 1.0, float(p.get("k", 1.0)))
	for p in sparks:
		_piece(c, "sparks:%d" % _at(16, float(p["t"]) / LIFE["sparks"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	for p in con_sparks:
		_piece(c, "sparks0:%d" % _at(16, float(p["t"]) / LIFE["sparks"]), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]))
	for p in lamps:
		_piece(c, "lamp:%d" % _at(5, float(p["t"]) / (5.0 / 30.0)), _gx(p["x"], p["y"]), _gy(p["x"], p["y"]) - 8.0)
	# (a Contraption's mouth: a little puff of her brew's flash)
	for p in puffs:
		var k := float(p["t"]) / (6.0 / 30.0)
		var col: Color = BREW[3 if k < 0.4 else 1]
		col.a = 1.0 - k
		var px := roundf(_gx(p["x"], p["y"]) + float(p.get("sx", 0.0)))
		var py := roundf(_gy(p["x"], p["y"]) - float(p.get("z", 12.0)))
		c.draw_rect(Rect2((px - 1.0) * 2.0, (py - 1.0 - roundf(k * 4.0)) * 2.0, 6.0, 6.0), col)
	_draw_shots(c)


## (render/tinkerer_fx.ts tarPuddle) A puddle of her tar `r` tiles across its middle, painted once: black and glossy, its edge uneven
## as a splash runs, its rim a little lighter, its gloss a thin crescent of light toward the top left (picture pixels).
const TAR := ["#08060a", "#120d18", "#1e1626", "#3a3448"]


func _tar_pic(r: float) -> Texture2D:
	var key := roundi(r * 10.0)
	if _tar_pics.has(key):
		return _tar_pics[key]
	var rr := key / 10.0
	var rx := rr * 45.0
	var ry := rr * 22.6
	var w := ceili(rx * 2.4) + 6
	var hh := ceili(ry * 2.4) + 6
	var img := Image.create(w, hh, false, Image.FORMAT_RGBA8)
	for yy in range(-ceili(ry * 1.2), ceili(ry * 1.2) + 1):
		for xx in range(-ceili(rx * 1.2), ceili(rx * 1.2) + 1):
			var a := atan2(yy / ry, xx / rx)
			var d := Vector2(xx / rx, yy / ry).length() / (1.0 + 0.1 * sin(a * 3.0 + rr * 7.0) + 0.07 * sin(a * 5.0 + 1.3))
			if d > 1.0:
				continue
			var sheen := Vector2(xx / rx + 0.28, yy / ry + 0.32).length()
			var k := 3 if sheen > 0.42 and sheen < 0.5 and xx < 0 and yy < 0 else (2 if d > 0.9 else (1 if d > 0.6 else 0))
			var px := roundi(w / 2.0 + xx)
			var py := roundi(hh / 2.0 + yy)
			if px >= 0 and py >= 0 and px < w and py < hh:
				img.set_pixel(px, py, Color(TAR[k]))
	var tex := ImageTexture.create_from_image(img)
	_tar_pics[key] = tex
	return tex


# =====================================================================================================================
# ITS SHOTS (render/tinkerer_fx.ts drawAir, its gun's; render.ts chargeAt)

## (render/tinkerer_fx.ts facing) Which way a shot runs on the picture: from behind or in front, and whether turned over.
func _facing(dx: float, dy: float) -> Array:
	var len := Vector2(dx, dy).length()
	if len == 0.0:
		len = 1.0
	return ["back" if (dx + dy) / len < -0.2 else "front", (dx - dy) / len < 0.0]


## (art/golem_shots_fx.ts radiusOf) The shell's blast as it is painted: to the half tile, as approved at the most; its pictures' name.
func _radius_key(r: float) -> String:
	var rr := maxf(0.5, minf(float(CH["shellFx"]["blast"]), floorf(r * 2.0 + 0.5) / 2.0))
	var best: float = CH["shellRadii"][0]
	for q in CH["shellRadii"]:
		if absf(float(q) - rr) < absf(best - rr):
			best = float(q)
	return ("%d" % int(best)) if best == floorf(best) else ("%.1f" % best)


## (dev/golem_moves.ts chargeFrame, render.ts chargeAt) The frame of its big shot a Golem shows: the wind-up, the loop round and
## round while she holds, then on from the shot.
func charge_at(g: Dictionary) -> int:
	var C: Dictionary = CH["C"]
	var held := 1e9 if float(g["held"]) < 0.0 else maxf(float(kit.GT["charge"]["build"]), float(g["held"])) * 30.0
	var t := floori(float(g["act_t"]) * 30.0)
	var hh := maxf(float(C["loop"]), roundf(held))
	if t < int(C["loop"]):
		return t
	if t < hh:
		return int(C["loop"]) + (t - int(C["loop"])) % int(C["round"])
	return int(C["fire"]) + int(t - hh)


## A piece painted as it came ({tex, ax, ay}), its anchor at (x, y) game pixels of the screen.
func _painted(c: CanvasItem, q: Dictionary, x: float, y: float) -> void:
	if q.is_empty():
		return
	c.draw_texture(q["tex"], Vector2(roundf(x) * 2.0 - roundf(float(q["ax"])), roundf(y) * 2.0 - roundf(float(q["ay"]))))


## A shot's `n` frames painted ahead, in order, off the screen's own thread, by `make` (frame -> {img, ax, ay} or {}).
func _ahead(s: Dictionary, n: int, make: Callable) -> void:
	var mx := _mx
	var done: Dictionary = s["done"]
	_tasks.append(WorkerThreadPool.add_task(func() -> void:
		for k in n:
			var p: Dictionary = make.call(k)
			mx.lock()
			done[k] = p
			mx.unlock()))


## Frame `k` of a shot running any way as it is drawn: painted ahead (heroes/golem_paint.gd), made a picture the first time it is
## drawn and kept; not yet painted, the last one that is (or none).
func _frame(s: Dictionary, k: int) -> Dictionary:
	var kept: Dictionary = s["kept"]
	if kept.has(k):
		return kept[k]
	_mx.lock()
	var p = s["done"].get(k)
	_mx.unlock()
	if p == null:
		for j in range(k - 1, -1, -1):
			if kept.has(j):
				return kept[j]
		return {}
	kept[k] = {} if (p as Dictionary).is_empty() else {"tex": ImageTexture.create_from_image(p["img"]), "ax": p["ax"], "ay": p["ay"]}
	return kept[k]


## Its small shots streaking from its muzzle up by its shoulder, their flashes; the coil's zaps; then, laid as the art chat's film
## lays them, the shell's first two frames, everything at a Golem charging, the shell in flight, the beam, the blasts.
func _draw_shots(c: CanvasItem) -> void:
	for s in shots:
		var u := float(s["t"]) / float(s["flight"])
		var x0 := _gx(s["x0"], s["y0"]) + float(s["way"]) * 8.0
		var y0 := _gy(s["x0"], s["y0"]) - 34.0
		var x1 := _gx(s["x1"], s["y1"])
		var y1 := _gy(s["x1"], s["y1"]) - 12.0
		var hx := roundf(x0 + (x1 - x0) * u)
		var hy := roundf(y0 + (y1 - y0) * u)
		var tx := roundf(x0 + (x1 - x0) * maxf(0.0, u - 0.25))
		var ty := roundf(y0 + (y1 - y0) * maxf(0.0, u - 0.25))
		c.draw_line(Vector2(tx, ty) * 2.0, Vector2(hx, hy) * 2.0, GUN[1], 4.0)
		c.draw_rect(Rect2((hx - 1.0) * 2.0, (hy - 1.0) * 2.0, 6.0, 6.0), GUN[3])
	for f in flashes:
		_piece(c, "flash%d:%d" % [int(f["way"]), _at(6, float(f["t"]) / (6.0 / 30.0))], _gx(f["x"], f["y"]), _gy(f["x"], f["y"]) - 34.0)
	for z in zaps:
		# (its four frames painted together, ahead)
		var kept: Dictionary = z["kept"]
		if kept.is_empty():
			_mx.lock()
			var all = z["done"].get(0)
			_mx.unlock()
			if all == null:
				continue
			for j in (all["all"] as Array).size():
				var q: Dictionary = all["all"][j]
				kept[j] = {"tex": ImageTexture.create_from_image(q["img"]), "ax": q["ax"], "ay": q["ay"]}
		_painted(c, kept[_at(Paint.ZAP_N, float(z["t"]) / (Paint.ZAP_N / 30.0))], _gx(z["x"], z["y"]), _gy(z["x"], z["y"]))
	for f in flights:
		var k := floori(float(f["t"]) * 30.0)
		if k < 2:
			_painted(c, _frame(f, k), _gx(f["x"], f["y"]), _gy(f["x"], f["y"]))
	for g in kit.golems:
		if g["act"] != "charge":
			continue
		var fr := charge_at(g)
		var gun: String = kit.arm_of()
		if fr >= 0 and fr <= int(CH["fxLast"][gun]):
			var view := "back" if float(g["fx"]) + float(g["fy"]) < -0.2 else "front"
			var flipped: bool = float(g["fx"]) - float(g["fy"]) < 0.0
			if lively():
				view = _side8(g)
				flipped = false
			gpiece(c, "%s:%s:chAir:%d" % [gun, view, fr], roundf(_gx(g["x"], g["y"])) * 2.0, roundf(_gy(g["x"], g["y"])) * 2.0, flipped)
	for f in flights:
		var k := floori(float(f["t"]) * 30.0)
		if k >= 2:
			_painted(c, _frame(f, k), _gx(f["x"], f["y"]), _gy(f["x"], f["y"]))
	for b in beams:
		var k := floori(float(b["t"]) * 30.0)
		var back: float = paint.skid("beam", mini(k, int(CH["beamFrames"])))
		var bx := float(b["x"]) - float(b["ux"]) * back
		var by := float(b["y"]) - float(b["uy"]) * back
		_painted(c, _frame(b, k), _gx(bx, by), _gy(bx, by))
	for b in big_blasts:
		if b.get("kind", "") == "bomb" and _went(b):
			continue
		_piece(c, "%sA:%d" % [_blast_key(b), floori(float(b["t"]) * 30.0)], _gx(b["x"], b["y"]), _gy(b["x"], b["y"]), 1.0, float(b.get("k", 1.0)))
	# (her Contraption's bolts of energy, painted as they come)
	for b in con_bolts:
		_painted(c, _frame(b, floori(float(b["t"]) * 30.0)), _gx(b["x"], b["y"]), _gy(b["x"], b["y"]))


# =====================================================================================================================
# HER TREE'S CONTRAPTION (render.ts drawTinkerers)

## A Contraption standing among the figures: its picture drawn by the look.
class _Con extends Node2D:
	var look
	var c: Dictionary

	func _draw() -> void:
		if is_instance_valid(look):
			look.draw_con(self, c)


## (art/golem_shots_fx.ts radiusOf) Which of the big blasts' pictures: the shell's at its radius, or her bomb's.
func _blast_key(b: Dictionary) -> String:
	return "bomb" if b.get("kind", "") == "bomb" else "shell%s" % b["r"]


func _place_cons(holder) -> void:
	var seen := {}
	for c in kit.contraptions:
		var id: int = c["id"]
		seen[id] = true
		var n = _con_nodes.get(id)
		if n == null or not is_instance_valid(n):
			n = _Con.new()
			n.look = self
			holder.add_child(n)
			_con_nodes[id] = n
		n.c = c
		var at := _con_at(c)
		# (a hair nearer than a figure on its spot: render.ts, its depth x + y + 0.01)
		n.position = Iso.to_screen(at.x, at.y) + Vector2(0, 0.16 + 0.02 * int(c.get("lvl", 0)) + (0.2 if c.has("ride") else 0.0))
		n.scale = Vector2.ONE * (float(TK.SEEN) if TK.TINK_TURRETS and ro == null else 1.0)
		n.queue_redraw()
	for id in _con_nodes.keys():
		if not seen.has(id):
			if is_instance_valid(_con_nodes[id]):
				_con_nodes[id].queue_free()
			_con_nodes.erase(id)


## Where it is on the floor: flying from her hand to where it comes down, as it is thrown.
func _con_at(c: Dictionary) -> Vector2:
	var t: float = c["t"]
	if float(c["broke"]) < 0.0 and t < 12.0 / 30.0:
		var u := t / (12.0 / 30.0)
		return Vector2(float(c["x0"]) + (float(c["x"]) - float(c["x0"])) * u, float(c["y0"]) + (float(c["y"]) - float(c["y0"])) * u)
	return Vector2(c["x"], c["y"])


## (render.ts drawTinkerers) A Contraption's picture for what it is doing: broken, falling apart; thrown, tumbling high and coming
## down, a bounce; shut; springing open; its mortar kicked by a shot; set up.
func draw_con(node: CanvasItem, c: Dictionary) -> void:
	if ro != null:
		ro.draw_con(node, c)
		return
	var view := "back" if float(c["fx"]) + float(c["fy"]) < -0.2 else "front"
	# (Flames: out of the bombs' wide mouth; painted anew, a machine of its own)
	var pre := "con:%s:%s:" % ["bombs" if kit.ammo() == "flames" and not Anew.ON else kit.ammo(), view]
	var clips: Dictionary = CON["clips"]
	var t: float = c["t"]
	var lift := 0.0
	var key := ""
	var LAND := 12.0 / 30.0
	var SETTLE := 22.0 / 30.0
	var OPEN0 := 24.0 / 30.0
	var quick := 1.0
	if TK.TINK_TURRETS:
		# (HER TURRETS: down, one short bounce, and it springs open: set up by its `set`)
		SETTLE = 16.0 / 30.0
		OPEN0 = SETTLE
		quick = (float(clips["open"]["n"]) / float(clips["open"]["fps"])) / (float(kit._C()["set"]) - OPEN0)
	var tumble: int = clips["tumble"]["n"]
	var clip := func(name: String, s: float) -> String:
		var cl: Dictionary = clips[name]
		return "%s%s:%d" % [pre, name, clampi(floori(s * float(cl["fps"]) + 1e-6), 0, int(cl["n"]) - 1)]
	if float(c["broke"]) >= 0.0:
		key = clip.call("broke", float(c["broke"]))
	elif t < LAND:
		var u := t / LAND
		lift = 14.0 + 26.0 * 4.0 * u * (1.0 - u) - 14.0 * u
		key = "%stumble:%d" % [pre, floori(t * 24.0) % tumble]
	elif t < SETTLE:
		var u := (t - LAND) / (SETTLE - LAND)
		lift = 9.0 * 4.0 * u * (1.0 - u)
		key = "%stumble:%d" % [pre, (floori(t * 18.0) % 2) * 4]
	elif t < OPEN0:
		key = "%stumble:0" % pre
	elif t < float(kit._C()["set"]):
		key = clip.call("open", (t - OPEN0) * quick)
	elif float(c["shot_age"]) < float(clips["shot"]["n"]) / float(clips["shot"]["fps"]):
		key = clip.call("shot", float(c["shot_age"]))
	else:
		key = "%sstand:0" % pre
	var at := _con_at(c)
	if TK.TINK_TURRETS:
		var foot: float = -lift * 2.0 - _lift(at.x, at.y) / node.scale.y - 0.16
		if not rl.draw(node, c, key, foot):
			_tall(node, c, key, foot)
		return
	fpiece(node, key, 0.0, -lift * 2.0 - _lift(at.x, at.y) / node.scale.y - 0.16, float(c["fx"]) - float(c["fy"]) < 0.0)


## One of her effects' pieces, its anchor at (x, y) picture pixels on `c`, turned over about its anchor (flipSprite).
func fpiece(c: CanvasItem, key: String, x: float, y: float, flip := false) -> void:
	var p = _fpics.get(key)
	if p == null or (p as Array).is_empty():
		return
	var src := Rect2(p[0], p[1], p[2], p[3])
	if flip:
		c.draw_set_transform(Vector2(x, y), 0.0, Vector2(-1, 1))
		Ink.among(c, _fsheet, &"golem")
		c.draw_texture_rect_region(_fsheet, Rect2(-float(p[4]), -float(p[5]), p[2], p[3]), src)
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	else:
		Ink.among(c, _fsheet, &"golem")
		c.draw_texture_rect_region(_fsheet, Rect2(x - float(p[4]), y - float(p[5]), p[2], p[3]), src)
