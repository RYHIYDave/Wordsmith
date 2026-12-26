## FLOOR 19'S BOSS: THE KING (the Throne Hall), as the game fights him (game/act1_rules/gking.ts; art/king.ts, king_moves.ts,
## king_fx.ts; render/act1_fx/gking.ts). His pick for how he moves, “Slow and heavy, huge reach (Recommended)”, and “Yes, that's the
## King (Recommended)”; his word of 31 Oct 2026 on the fight: the charge, “The crown's weight”, and of the Hush at his side, “Grab and
## drag (Recommended),Shields the King,Grey fog”. His doc: "the king is dying. The Hush sits on his chest wearing his crown, holding
## his sword, and the faces of everything he ever did look out at him from the bed curtains (as Death does in "The Nightingale"). His
## clockwork songbird lies broken on the floor."
##   HE WALKS a tile a second, slow and heavy, his sword dragged. Every blow but the charge is laid square to the way his picture faces.
##   THE CHARGE (his basic, 2.7 s, within 10): the lane he will run marked (to 0.8 s); he runs it at 12 tiles a second for 0.75 s, his
##     full 9 tiles (only a wall stops him): whoever he runs into struck, once. His blade cuts A LINE OF SPARKS 1.75 tiles behind him
##     the whole way; 0.6 s after he stops its sparks shoot off it, and as they pop (0.28 to 0.4 s on) whoever is within 2.6 tiles of
##     the line is struck, once (x0.7).
##   THE DECREE (every 15 s, the first after 8; the sword driven in at 1.33 s): three lines of his knights rise at the wall behind him
##     and march across the hall at 2.4 tiles a second, a knight every 1.25 tiles across it, two gaps in each line; a knight who walks
##     into him strikes him (x0.8, once a second at most).
##   THE CROWN'S WEIGHT (every 11 s, the first after 4; 5.6 s): his crown sent up at 1.1 s, flown out over him, following him at 3.2
##     tiles a second for 2.4 s, stopped and trembling (0.53 s), slammed down: whoever is within 1.7 of it struck, x1.4; it lies a
##     moment and flies home.
##   THE CURTAINS (every 13 s, the first after 11; from 3 tiles to 16): the faces of his deeds stream out of three hangings behind him
##     at where the hero stood as his hand was flung, 11 tiles a second; a face through him strikes him (x0.3, no oftener than 0.3 s,
##     four at most).
##   HIS LAST PHASE, at a third of his life: the Hush climbs off him (2.6 s; nothing hurts him the while), and stands at his side, with
##     three moves of its own, one at a time, a breath between: GRAB AND DRAG (its arms shoot out 8 tiles; caught, he is dragged back
##     before the King, x0.3), SHIELD (wrapped round the King: nothing hurts him, its six blows strike it off, six seconds at most),
##     GREY FOG (three patches on and either side of him: in one he goes at a little over half his pace; they lie seven seconds).
##     His waits are shorter each phase (x0.85, x0.7).
##   HIS DEATH: the Hush unwinds into nothing; the clockwork songbird before his throne winds itself up and sings.
## What his blows leave and send, and the Hush and the bird: act3/gk_marks.gd.
##   BY HIS PROFILE (boss_fear.gd "gking", docs/gameplay/bosses/gking_tuned.md; HIS OWN SWITCH, LIVE, while it is off all is as
##     above): each move's rate, after, cooldown, first, near, far and hit (act1.gd); his walk's `pace`. What his moves cover, each
##     warning drawn at that size in the enemy's pink and gold: how near his charge must pass to strike ("charge.r", its lane drawn
##     as wide and as long as it strikes), how near its line of sparks they pop ("sparks.r"), the ring his crown slams ("weight.r")
##     and how fast it follows ("weight.pace"), how near a face of the Curtains strikes ("curtains.r"), how near the Hush's arms
##     catch ("grab.r", their line drawn as wide). His Decree's knights a blow of his own, made harder as his others are (today
##     ground that hurts again, as it was). Each mark's blow is his move's (`fear_move`): "sparks", "decree", "weight",
##     "curtains", "grab".
extends "res://scripts/act3/hc.gd"

const Anew := preload("res://scripts/gking_anew.gd")
const TILE3 := 39.191835884530846
## (KING_TUNE.charge: its warning, how long he runs and how fast, how far; how near he must pass; the line of sparks: how far
## behind him, how long after he stops it bursts, when after that its pops strike and how near the line, its share of his blow)
const CHARGE := {"warn": 0.8, "run": 0.75, "pace": 12.0, "most": 9.0, "hit": 1.1, "tail": 1.75, "burst": 0.6, "pop": [0.28, 0.4], "line": 2.6, "sparks": 0.7, "long": 2.7, "fx_long": 1.0}
const DECREE := {"fwd": 0.55, "side": 0.85, "dmg": 0.8}
## (DECREE_FX: how many lines, how far apart, a knight every, their pace, rising, fading, where they rise and fade at most, the march)
const DECREE_FX := {"lines": 3, "apart": 3.2, "every": 1.25, "pace": 2.4, "rise": 0.5, "fade": 0.5, "from": -9.0, "to": 10.0, "frames": 12, "fps": 20.0, "half": 9.5}
const DECREE_GAPS := [[-5.0, 3.75], [-1.25, 6.25], [-7.5, 1.25]]
## (KG_WEIGHT; WEIGHT_FX, its moments from its sending)
const WEIGHT := {"send": 1.1, "long": 5.6, "pace": 3.2, "r": 1.7}
const WEIGHT_FX := {"fly": 0.45, "hold": 2.4, "drop": [2.933333333333333, 2.9999999999999996], "home": [3.4, 4.1], "long": 4.1}
## (KING_TUNE.faces; CURTAINS_FX)
const FACES := {"hit": 0.6, "dmg": 0.3, "gap": 0.3, "most": 4}
const CURTAINS_FX := {"every": 0.09, "long": 1.5, "pace": 11.0, "z": 28.0, "from": [[-8.0, -6.5], [-9.0, 0.0], [-8.0, 6.5]], "reach": 13.0}
const FACES_LONG := 1.5 + (13.0 * 1.6) / 11.0 + 0.3
const CLIMB_AT := 1.0 / 3.0
## (HE PAINTED ANEW: his knights as he falls: all down by, each so long from its light going out to the floor; they lie, and are gone)
const KNIGHTS_FALL := {"by": 1.5, "each": 0.42, "row": 1.7, "lie": 3.0, "go": 0.8}
const CD := [1.0, 0.85, 0.7]
## (KING_TUNE.hush: where it stands at his side, its lengths behind him and to his left; its moves)
const HUSH := {"fwd": -8.0 / 39.191835884530846, "left": 50.0 / 39.191835884530846, "breath": 1.5}
const GRAB := {"warn": 0.6, "reach": 8.0, "pace": 16.0, "catch": 0.9, "drag": 9.0, "dmg": 0.3, "back": 0.4, "cd": 7.0, "near": 3.5}
const SHIELD := {"wrap": 0.5, "most": 6.0, "hits": 6, "dazed": 1.5, "cd": 14.0}
const FOG := {"warn": 0.8, "apart": 2.5, "r": 1.7, "lies": 7.0, "slow": 0.45, "cd": 9.0}
## (HUSH_MOVE: the Hush's moves, as its mark has them, `b`)
const STAND := 0
const GRABS := 1
const SHIELDS := 2
const FOGS := 3
## (BIRD: winding itself up, then each round of its song)
const BIRD := {"wind": 1.8, "song": 1.2}

const GAIT := {"pace": 1.0, "cycle": 18.0 / 10.0 / 2.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.6, "trueBack": true}
const ACTS := [
	{"id": "gking:charge", "clip": "attack", "long": 2.7, "hit": 0.8, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 10.0},
	{"id": "gking:decree", "clip": "decree", "long": 2.8, "hit": 1.3333333333333333, "dmg": 0.8, "cooldown": 15.0, "first": 8.0, "after": 0.5, "near": 0.0, "far": 30.0},
	{"id": "gking:weight", "clip": "weight", "long": 5.6, "hit": 1.1, "dmg": 1.4, "cooldown": 11.0, "first": 4.0, "after": 0.5, "near": 0.0, "far": 14.0},
	{"id": "gking:curtains", "clip": "curtains", "long": 2.5, "hit": 1.1, "dmg": 0.3, "cooldown": 13.0, "first": 11.0, "after": 0.5, "near": 3.0, "far": 16.0},
	{"id": "gking:climb", "clip": "climbOff", "long": 2.6, "hit": 2.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 999.0, "forced": true},
]
const CLIMB_I := 4


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func _id() -> String:
	return str(ACTS[act["i"]]["id"]) if act != null else ""


## His phase: 0 above two thirds of his life, 1 above a third, 2 below.
static func phase_of(m) -> int:
	var f: float = m.life / maxf(1.0, m.max_life)
	return 0 if f > 2.0 / 3.0 else (1 if f > 1.0 / 3.0 else 2)


## squareOf: the way the floor runs that his picture faces now (one of the four).
static func square_of(f: Vector2) -> Vector2:
	var back := f.x + f.y < -0.2
	var flip := f.x - f.y < 0.0
	if back:
		return Vector2(-1, 0) if flip else Vector2(0, -1)
	return Vector2(0, 1) if flip else Vector2(1, 0)


static func smooth_in(a: float, b: float, t: float) -> float:
	var u := clampf((t - a) / (b - a), 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


## armsOut: how far out the Hush's arms are, `t` seconds into its grab.
static func arms_out(t: float) -> float:
	if t < float(GRAB["warn"]):
		return 0.0
	return minf(float(GRAB["reach"]), (t - float(GRAB["warn"])) * float(GRAB["pace"]))


## offLine: how far `p` is from the segment a to b (tiles).
static func off_line(a: Vector2, b: Vector2, p: Vector2) -> float:
	var d := b - a
	var L2 := d.length_squared()
	var u := clampf((p - a).dot(d) / L2, 0.0, 1.0) if L2 > 1e-9 else 0.0
	return (a + d * u).distance_to(p)


## openFor: how far the floor runs from `at` along `f` before a wall, at most `most`.
static func open_for(m, at: Vector2, f: Vector2, most: float) -> float:
	var d := 0.5
	while d < most:
		if not is_open(m, at + f * d):
			break
		d += 0.25
	return minf(most, d)


## stepOver: from `p` toward `to` by at most `step` over open floor: [where it got to, whether a wall stopped it]. `body` (BY HIS
## PROFILE, his switch on, his charge): over floor his body fits on (monsters.gd clear), not only the point under his middle (as
## today: run up to a wall, his body in it, he could walk no more; found by the fight run, docs/gameplay/bosses/gking_tuned.md).
static func step_over(m, p: Vector2, to: Vector2, step: float, body := 0.0) -> Array:
	var d := p.distance_to(to)
	if d < 1e-6 or step <= 0.0:
		return [p, false]
	var go := minf(step, d)
	var n := maxi(1, ceili(go / 0.1))
	var u := (to - p) / d
	var c := p
	for i in range(1, n + 1):
		var q := p + u * (go * i / n)
		if not is_open(m, q) or (body > 0.0 and not m.mgr.clear(q.x, q.y, body)):
			return [c, true]
		c = q
	return [c, false]


## decreeKnights: the knights of his Decree `t` seconds after his blow, each line rising at `from` and fading at `to` (tiles before
## him), `half` either side: where each is (tiles forward and to his left), how risen, how whole, its march's step.
static func decree_knights(t: float, from: float, to: float, half: float = DECREE_FX["half"]) -> Array:
	var out: Array = []
	var pace: float = DECREE_FX["pace"]
	var every: float = DECREE_FX["every"]
	for l in int(DECREE_FX["lines"]):
		var tt := t - l * (float(DECREE_FX["apart"]) / pace)
		if tt < 0.0:
			continue
		var x := from + pace * maxf(0.0, tt - float(DECREE_FX["rise"]) * 0.5)
		var long := (to - from) / pace
		if tt > long + float(DECREE_FX["fade"]):
			continue
		var up := smooth_in(0.0, DECREE_FX["rise"], tt)
		var whole := 1.0 - smooth_in(long, long + float(DECREE_FX["fade"]), tt)
		var y := -half
		while y <= half + 1e-6:
			var gap := false
			for g in DECREE_GAPS[l % DECREE_GAPS.size()]:
				if absf(y - float(g)) < every * 0.9:
					gap = true
			if not gap:
				out.append({"x": x, "y": y, "up": up, "whole": whole, "step": tt * float(DECREE_FX["fps"]) + fmod(y * 3.1, 1.0)})
			y += every
	return out


## How long the Decree's lines last (seconds from his blow).
static func decree_long(from: float, to: float) -> float:
	return (int(DECREE_FX["lines"]) - 1) * (float(DECREE_FX["apart"]) / float(DECREE_FX["pace"])) + (to - from) / float(DECREE_FX["pace"]) + float(DECREE_FX["fade"]) + 0.2


## curtainFaces: each face let go `t` seconds after his hand is flung at `at` (his own lengths' tiles: forward, to his left): where it
## is (his lengths), which face, how far through its flight.
static func curtain_faces(t: float, at: Vector2) -> Array:
	var out: Array = []
	var T := TILE3
	var pace: float = CURTAINS_FX["pace"]
	var z: float = CURTAINS_FX["z"]
	var si := 0
	for fr in CURTAINS_FX["from"]:
		var a := Vector3(float(fr[0]) * T, float(fr[1]) * T, z + 14.0)
		var b := Vector3(at.x * T, at.y * T, z)
		var dir := (b - a).normalized()
		var flight := (float(CURTAINS_FX["reach"]) * T + Vector2(b.x - a.x, b.y - a.y).length() * 0.6) / (pace * T)
		var side := Vector3(-dir.y, dir.x, 0.0)
		side = side.normalized() if side.length() > 1e-9 else Vector3(0, 1, 0)
		var i := 0
		while i * float(CURTAINS_FX["every"]) < float(CURTAINS_FX["long"]):
			var tt := t - i * float(CURTAINS_FX["every"]) - si * 0.04
			if tt >= 0.0 and tt <= flight:
				var d := pace * T * tt
				var weave := sin(tt * 9.0 + i * 1.3 + si) * 6.0
				var p := a + dir * d + side * weave + Vector3(0, 0, -minf(14.0, d * 0.12) + sin(tt * 7.0 + i) * 2.0)
				out.append({"p": p, "kind": (i * 3 + si) % 4, "k": tt / flight})
			i += 1
		si += 1
	return out


## The faces of the Curtains now, on the floor: where each is, its height (his lengths), which, how far through its flight.
static func faces_now(p: Dictionary) -> Array:
	var out: Array = []
	var at := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	for q in curtain_faces(p["t"], Vector2(p["a"], p["b"])):
		var v: Vector3 = q["p"]
		out.append({"w": beside(at, f, int(p["hand"]), v.x / TILE3, v.y / TILE3), "z": v.z, "kind": q["kind"], "k": q["k"]})
	return out


## Where the Hush stands at his side.
static func hush_spot(m) -> Vector2:
	# (HE PAINTED ANEW, off: truly turned to each side, never a mirror: his left is his left)
	return beside(m.world, m.face, 1 if Anew.GKING_ANEW else hand_of(true, m.face, m.art), HUSH["fwd"], HUSH["left"])


## His charge's line of sparks: from behind where he set off to behind where he is or stopped, along the way he ran.
static func sparks_line(p: Dictionary) -> Array:
	var f := Vector2(p["fx"], p["fy"])
	var t: float = CHARGE["tail"]
	return [Vector2(p["x"], p["y"]) - f * t, Vector2(p["a"], p["b"]) - f * t]


## He has stopped (or his charge is cut short): its sparks shoot off 0.6 s on, and the picture lies a second after.
static func stop_sparks(p: Dictionary) -> void:
	p["d"] = maxf(1e-3, float(p["t"]))
	p["dur"] = float(p["d"]) + float(CHARGE["burst"]) + float(CHARGE["fx_long"]) + 0.1


## One of his marks of this name (made by him), or an empty one.
static func mark_of(m, name: String) -> Dictionary:
	if m.mgr == null or m.mgr.perils == null:
		return {}
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) == name and p.get("src") == m:
			return p
	return {}


## Whether the Hush is wrapped round him now, shielding him (blows on him land on it).
func shielding(m) -> bool:
	var p := mark_of(m, "gking:hush")
	return not p.is_empty() and float(p["c"]) == 0.0 and int(p["b"]) == SHIELDS and float(p["d"]) >= float(SHIELD["wrap"])


# --- his rules ---

## (nothing hurts him while the Hush climbs off him: monster.gd "Invulnerable")
func invulnerable(_m) -> bool:
	return _id() == "gking:climb"


## (the Hush wrapped round him takes the blow: struck off at the sixth; monster.gd "Shielded")
func absorbs(m) -> bool:
	if not shielding(m):
		return false
	a1["hits"] = int(a1.get("hits", 0)) + 1
	return true


func forced(m) -> int:
	# (his last phase: the Hush climbs off him)
	if int(m.form) == 0 and m.life <= m.max_life * CLIMB_AT:
		return CLIMB_I
	# (ONE WHO STANDS OFF THREE SECONDS is charged, whatever else he would do: from_far.gd, off)
	if FromFar.ON and _off > 3.0 and m._cd <= 0.0 and m.mgr.hero.alive and m.sees_hero(m.mgr.hero) and _off_by <= float(CHARGE["most"]) + 1.0:
		_off = 0.0
		return 0
	return -1


const FromFar := preload("res://scripts/from_far.gd")
var _off := 0.0
var _off_by := 0.0
func tick(m, dt: float, _dist: float, hero) -> bool:
	_off_by = hero.world.distance_to(m.world)
	_off = _off + dt if _off_by > 4.0 and hero.alive else 0.0
	if Signs.ON and not m.dead:
		_signs(m, hero)
	# (the Hush at his side: where it stands, and its moves)
	var p := mark_of(m, "gking:hush")
	if not p.is_empty() and float(p["c"]) == 0.0:
		_hush_step(m, p, dt, hero)
	return false


## WHERE IT WILL LAND, SAID BY HIS HALL (room_signs.gd, off).
const Signs := preload("res://scripts/room_signs.gd")
const Fx := preload("res://scripts/act3/gk_anew_fx.gd")
var Marks = load("res://scripts/act3/gk_anew_marks.gd")
func _signs(m, hero) -> void:
	var S = Signs.of(m.mgr.perils, "keep")
	if S == null:
		return
	var id: String = str(acts()[int(act["i"])]["id"]) if act != null and act.has("i") else ""
	var t: float = float(act["t"]) if act != null else 0.0
	# "MAKE WAY FOR THE KING": the floor does. Along all the way he will come the flags bow to both sides, one row after the other from him to beyond the hero, like courtiers
	# who step back and bend; between them the way lies open, its joints lit; the banners on the wall swing after it. He comes, and behind him they fall flat again
	if id == "gking:charge":
		if t < float(CHARGE["warn"]) and not act.has("from"):
			act["from"] = m.world
			act["face"] = m.face
			act["seen"] = {}
		if act.has("from") and t < 2.3:
			_make_way(S, m, t)
	# THE CROWN'S WEIGHT: its own shade on the flags under it, a ring of long points, wide and faint, then small and black; the flags begin to sink under its weight
	var crown := mark_of(m, "gking:weight")
	if not crown.is_empty():
		var down: float = float(crown["t"]) - float(WEIGHT_FX["drop"][1])
		if down < 0.0:
			_crown_shade(S, crown, m)
		elif down < 0.8:
			# (it is down: the flags round it jump, and settle)
			var cc := Vector2(crown["x"], crown["y"])
			S.stones("crown weighs", {"kind": Signs.DISC, "at": cc, "size": [float(crown.get("wr", WEIGHT["r"]))], "from": cc, "run": [0.0, 4.4]}, 0.74 * (1.0 - down / 0.8), {"sink": -1.0, "hop": 9.0, "tilt": 8.0, "open": 0.05, "beat": 17.0, "warm": 0.0, "dust": 160.0})
	# THE LINE HIS SWORD CUT: before it bursts its heat runs out from it to both sides, flag by flag: they shiver, and their joints glow
	var cut := mark_of(m, "gking:sparks")
	if not cut.is_empty() and float(cut["d"]) > 0.0 and float(cut["c"]) == 0.0:
		var soon: float = (float(cut["t"]) - float(cut["d"])) / (float(CHARGE["burst"]) + float(CHARGE["pop"][0]))
		if soon < 1.0:
			var L := sparks_line(cut)
			var w := Vector2(cut["fx"], cut["fy"])
			var lr := float(cut.get("lr", CHARGE["line"]))
			S.stones("hot line", {"kind": Signs.BOX, "at": L[0], "way": w, "size": [-lr, (L[1] - L[0]).dot(w) + lr, lr, lr], "from": L[0], "run": [-99.0, lr], "aside": 0.0}, minf(1.0, soon * 1.15), {"slab": true, "sink": 0.0, "hop": 4.0, "tilt": 3.5, "open": 0.055, "beat": 23.0, "warm": 1.0, "dust": 130.0})
	# THE CURTAINS: before the faces comes their wind: along each of the three streams the runner ripples and the dust of the hall runs
	var faces := mark_of(m, "gking:faces")
	var hit: float = acts()[3]["hit"]
	if id == "gking:curtains" and t > 0.12 and t < hit:
		_streams(S, m, m.world, m.face, from_figure(m.world, m.face, act["hand"], hero.world), (t - 0.12) / (hit - 0.12 + 0.75))
	elif not faces.is_empty() and float(faces["t"]) < float(CURTAINS_FX["long"]):
		_streams(S, m, Vector2(faces["x"], faces["y"]), Vector2(faces["fx"], faces["fy"]), Vector2(faces["a"], faces["b"]), clampf((hit - 0.12 + float(faces["t"])) / (hit - 0.12 + 0.75), 0.0, 1.0))
	# THE DECREE: the long shades of his knights fall along the lanes they will march, and the floor rattles in their step
	var march := mark_of(m, "gking:decree")
	var blow: float = acts()[1]["hit"]
	if id == "gking:decree" and t > 0.12 and t < blow:
		_lanes(S, m.world, m.face, int(act["hand"]), -maxf(2.0, open_for(m, m.world, -m.face, -float(DECREE_FX["from"])) - 0.5), maxf(3.0, open_for(m, m.world, m.face, DECREE_FX["to"]) - 0.5), t - blow, m)
	elif not march.is_empty() and not march.has("fell"):
		var since: float = march["t"]
		if since < 0.95:
			# (his sword goes into the stones: the flags round the blade jump, and settle)
			var blade := Vector2(march["x"], march["y"]) + Vector2(march["fx"], march["fy"]) * float(Marks.DRIVEN)
			S.stones("blade", {"kind": Signs.DISC, "at": blade, "size": [1.9 * smoothstep(-0.05, 0.12, since) + 0.3], "from": blade, "run": [0.0, 3.4]}, 1.0 - since / 0.95, {"sink": -2.0, "hop": 13.0, "tilt": 12.0, "open": 0.05, "beat": 17.0, "warm": 0.6, "dust": 240.0})
		_lanes(S, Vector2(march["x"], march["y"]), Vector2(march["fx"], march["fy"]), int(march["hand"]), march["a"], march["b"], march["t"], m)


func _make_way(S, m, t: float) -> void:
	var warn_: float = CHARGE["warn"]
	var o: Vector2 = act["from"]
	var f: Vector2 = act["face"]
	var half := size_of(m, "charge", "r", float(CHARGE["hit"]))
	var long := maxf(0.6, float(act["a"])) + half
	# (whole at six tenths of its warning)
	var front := lerpf(-0.6, long + 1.6, clampf(t / (warn_ * 0.6), 0.0, 1.0))
	var run := warn_ + float(CHARGE["run"])
	var back := -2.0 if t < warn_ else float(act["b"]) - 1.0 + maxf(0.0, t - run) * 14.0
	S.stones("make way", {"kind": Signs.BOX, "at": o, "way": f, "size": [0.0, long, half, half], "from": o, "run": [0.0, long], "aside": 0.9, "since": back, "till": front}, clampf(t / warn_, 0.0, 1.0),
		{"sink": 2.0, "hop": 2.0, "tilt": 9.0, "open": 0.08, "beat": 19.0, "warm": 1.25, "dust": 150.0 if back < long else 0.0, "bow": Vector4(half, front, back, 1.0)})
	# (each banner as the row beneath it bows)
	var hall = m.mgr.main.prison_anew if m.mgr.main != null else null
	var own: bool = hall != null and hall.has_method("sway") and hall.by_the_sea()
	var hung: Array = hall.HANGINGS if own else Signs.BANNERS
	for i in hung.size():
		var w := Vector2(float(hung[i][0]) + 4.0, float(hung[i][1]))
		if not act["seen"].has(i) and front >= clampf((w - o).dot(f), 0.0, long):
			act["seen"][i] = true
			var hard := 0.75 * clampf(1.25 - absf((w - o).cross(f)) / 26.0, 0.4, 1.0)
			if own:
				hall.sway(i, 1.0 if f.y > -0.1 else -1.0, hard)
			else:
				S.swing(i, 1.0 if f.y > -0.1 else -1.0, hard)


## The crown as it throws its shade: how far it has turned (gk_anew_marks.gd: fifteen degrees a picture, six a second), its band, and of its eight points the four with crosses longer.
func _crown_shade(S, p: Dictionary, _m) -> void:
	var t: float = p["t"]
	var land: float = WEIGHT_FX["drop"][1]
	var c := Vector2(p["x"], p["y"])
	var r := float(p.get("wr", WEIGHT["r"]))
	var k := clampf((t - 0.1) / (land - 0.1), 0.0, 1.0)
	if k <= 0.0:
		return
	S.stones("crown weighs", {"kind": Signs.DISC, "at": c, "size": [r], "from": c, "run": [0.0, r]}, k * 0.62, {"sink": 6.0, "hop": 1.5, "tilt": 5.0, "open": 0.045, "beat": 15.0, "warm": 0.3, "dust": 190.0})
	var turn := deg_to_rad(15.0) * (1.0 + floorf(t * 6.0))
	var near := smoothstep(0.0, 1.0, k)
	var wide := r * lerpf(1.34, 1.0, near)
	for soft in [true, false]:
		var pieces: Array = []
		var R := wide * (lerpf(1.2, 1.06, near) if soft else 1.0)
		for i in 8:
			var a := turn + i * TAU / 8.0
			var tall := (0.62 if i % 2 == 0 else 0.4) * (1.12 if soft else 1.0)
			var P := func(b: float, q: float) -> Vector2: return c + Vector2.from_angle(a + b) * R * q
			# (a stretch of its band; the point that stands on it, thrown outward and with the light; and its cross)
			pieces.append([P.call(-0.40, 0.64), P.call(-0.2, 0.65), P.call(0.0, 0.64), P.call(0.2, 0.65), P.call(0.40, 0.64), P.call(0.40, 0.45), P.call(0.2, 0.46), P.call(0.0, 0.45), P.call(-0.2, 0.46), P.call(-0.40, 0.45)])
			var tip: Vector2 = P.call(0.0, 0.62 + 0.3 * tall) + THROWN * R * tall * 1.05
			var foot: Vector2 = P.call(0.0, 0.55)
			var side := (tip - foot).normalized().orthogonal() * R
			pieces.append([foot - side * 0.13, foot + side * 0.13, foot.lerp(tip, 0.5) + side * 0.055, tip, foot.lerp(tip, 0.5) - side * 0.055])
			if i % 2 == 0:
				var x := foot.lerp(tip, 0.6)
				var u := (tip - foot).normalized() * R * 0.055
				pieces.append([x - side * 0.17 - u, x + side * 0.17 - u * 0.6, x + side * 0.15 + u, x - side * 0.16 + u * 0.8])
		S.shade("crown soft" if soft else "crown", pieces, lerpf(0.34, 0.2, near) if soft else lerpf(0.12, 0.74, near))


## (which way his hall's light throws a shade: down from the throne's windows)
static var THROWN := Vector2(-0.31, 0.95)


func _streams(S, m, o: Vector2, f: Vector2, at: Vector2, on_: float) -> void:
	var k := minf(1.0, on_ * 1.3)
	var to := beside(o, f, 1, at.x, at.y)
	# (as near as a face strikes, and how far it weaves)
	var half := size_of(m, "curtains", "r", float(FACES["hit"])) + 0.15
	var i := 0
	for fr in CURTAINS_FX["from"]:
		var a := beside(o, f, 1, float(fr[0]), float(fr[1]))
		var way := (to - a).normalized()
		# (as far as the hall's floor goes, either way)
		var back := 0.0
		while back < a.distance_to(to) and m.mgr.map.fits(to.x - way.x * (back + 0.4), to.y - way.y * (back + 0.4), 0.1):
			back += 0.4
		var on := 0.0
		while on < float(CURTAINS_FX["reach"]) - 4.0 and m.mgr.map.fits(to.x + way.x * (on + 0.4), to.y + way.y * (on + 0.4), 0.1):
			on += 0.4
		var box := {"kind": Signs.BOX, "at": to - way * back, "way": way, "size": [0.0, back + on, half, half], "from": to - way * back, "run": [0.0, back + on]}
		S.stones("curtain floor %d" % i, box, k, {"sink": 0.0, "hop": 8.0, "tilt": 11.0, "open": 0.03, "wave": 1.7, "warm": 0.8, "dust": 90.0})
		S.wind("curtain %d" % i, box, k, {"dust": 170.0})
		i += 1


func _lanes(S, o: Vector2, f: Vector2, hand: int, from: float, to: float, t: float, m) -> void:
	var L: Array = Fx.KNIGHT[_quarter(f)]
	var tex: Texture2D = preload("res://scripts/act3/gk_anew_marks.gd")._pics()
	var every: float = DECREE_FX["every"]
	var pace: float = DECREE_FX["pace"]
	for l in int(DECREE_FX["lines"]):
		var tt := t - l * (float(DECREE_FX["apart"]) / pace)
		if tt < -1.25 or tt > (to - from) / pace:
			continue
		var x := from + pace * maxf(0.0, tt - float(DECREE_FX["rise"]) * 0.5)
		var k := clampf((tt + 1.25) / 1.25, 0.0, 1.0)
		var long := minf(5.4 * smoothstep(0.0, 0.72, k), to - x + 0.6)
		if long < 0.3:
			continue
		var y := -float(DECREE_FX["half"])
		var run: Array = []
		var n := 0
		while y <= float(DECREE_FX["half"]) + every + 1e-6:
			var there := y <= float(DECREE_FX["half"]) + 1e-6
			for g in DECREE_GAPS[l % DECREE_GAPS.size()]:
				if absf(y - float(g)) < every * 0.9:
					there = false
			var w := beside(o, f, hand, x, y)
			if there and not m.mgr.map.fits(w.x + f.x * 0.4, w.y + f.y * 0.4, 0.1):
				there = false
			if there:
				run.append(y)
				var pic: Array = L[posmod(floori(maxf(0.0, tt) * float(DECREE_FX["fps"]) * 0.75) + roundi(y * 2.0), L.size())]
				S.shade_of("knight %d %d" % [l, n], tex, Rect2(pic[0], pic[1], pic[2], pic[3]), Vector2(pic[4], pic[5]), w, f, long, 1.35, 0.62 + 0.33 * k)
			elif not run.is_empty():
				var mid: Vector2 = beside(o, f, hand, x, (float(run[0]) + float(run[-1])) * 0.5)
				var half := (float(run[-1]) - float(run[0])) * 0.5 + float(DECREE["side"])
				S.stones("march %d %d" % [l, n], {"kind": Signs.BOX, "at": mid, "way": f, "size": [-float(DECREE["fwd"]), long, half, half], "from": mid - f * 6.0, "run": [6.0, 6.0 + maxf(1.0, long)]}, minf(0.74, k * 1.25),
					{"sink": 0.0, "hop": 8.0, "tilt": 7.0, "open": 0.045, "beat": 15.7, "warm": 0.75, "dust": 130.0})
				run = []
			y += every
			n += 1


## (the four square ways of his knights' pictures: gk_anew_marks.gd _side)
static func _quarter(f: Vector2) -> int:
	return 0 if f.x > 0.5 else 1 if f.y < -0.5 else 2 if f.y > 0.5 else 3


func start(m, a: Dictionary, _hero) -> void:
	var id := str(a["id"])
	if Anew.GKING_ANEW:
		act["hand"] = 1
	# (his blows square to the way his picture faces; his charge goes straight at the hero)
	if id != "gking:climb" and id != "gking:charge":
		m.face = square_of(m.face)
	if id == "gking:charge":
		# (the lane he will run: from him through where the hero stands, his full length on; only a wall stops him)
		act["a"] = maxf(0.5, minf(CHARGE["most"], open_for(m, m.world, m.face, float(CHARGE["most"]) + 0.5) - 0.4))
		act["b"] = 0.0
		a1["struck"] = 0
		a1["stopped"] = 0
		sound(m, "slam", 0.25)
		if Fear.has(str(m.kind)):
			# (BY HIS PROFILE, his switch on: the lane drawn as wide and as long as he strikes, "charge.r" round his way; else today's)
			var cr := size_of(m, "charge", "r", float(CHARGE["hit"]))
			warn(m, "gking:charge", 0.0, CHARGE["warn"], [[0.0, maxf(0.6, float(act["a"])) + cr, -cr, cr]], [])
		else:
			warn(m, "gking:charge", 0.0, CHARGE["warn"], [[0.4, maxf(0.6, float(act["a"])), -0.65, 0.65]], [])
	elif id == "gking:decree":
		sound(m, "slam", 0.25)


func end(m, a: Dictionary, _hero) -> void:
	var id := str(a["id"])
	if id == "gking:climb":
		# (his last phase: the King alone, the Hush standing at his side)
		m.form = 1
		var was = m.art
		m.mgr.look_to(m, Anew.figure_of("gking_1"))
		# (HE PAINTED ANEW, off: a form at a time in hand: what he was let go of)
		if Anew.GKING_ANEW and was != m.art:
			was.let_go()
		var hq := {"dur": 1e9, "b": STAND, "hfig": m.mgr.figure_of(Anew.figure_of("gking_2"))}
		if Fear.has(str(m.kind)):
			# (BY HIS PROFILE, his switch on: the line its arms will shoot along drawn as wide as they catch, "grab.r", `gr`; else today's)
			hq["gr"] = size_of(m, "grab", "r", float(GRAB["catch"]))
		peril(m, "gking:hush", hush_spot(m), hq)
		a1["hNext"] = 2.0
		return
	if id == "gking:charge":
		# (cut short: the line of sparks still bursts)
		var sp := _sparks_running(m)
		if not sp.is_empty():
			stop_sparks(sp)
	# (his waits shorter each phase)
	var i := ACTS.find(a)
	if float(a["cooldown"]) > 0.0 and i >= 0 and i < cds.size():
		cds[i] = float(cds[i]) * float(CD[phase_of(m)])


func _sparks_running(m) -> Dictionary:
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) == "gking:sparks" and p.get("src") == m and float(p["d"]) == 0.0:
			return p
	return {}


func died(m) -> void:
	var hero = m.mgr.hero
	preload("res://scripts/boss_voices.gd").cry(m, "death")
	# (the Hush unwinds into nothing; nothing of it holds him now)
	var h := mark_of(m, "gking:hush")
	if not h.is_empty():
		h["c"] = 1.0
		h["t"] = 0.0
		h["dur"] = 3.2
		h["b"] = STAND
		if int(h["done"]) != 0 and hero != null:
			hero.held = 0.0
	# (his crown, if it hangs over the hero still, falls away harmless; the Hush's fog lifts)
	for p in m.mgr.perils.list:
		var n := str(p.get("a1", ""))
		if n == "gking:weight" or n == "gking:fog":
			p["dur"] = p["t"]
		# (painted anew, off: his faces fly no further, his sparks do not burst; his knights stop in their step, and fall in: gk_anew_marks.gd _fallen)
		elif Anew.GKING_ANEW and n == "gking:faces":
			p["dur"] = p["t"]
		elif Anew.GKING_ANEW and n == "gking:sparks":
			p["c"] = 1.0
		elif Anew.GKING_ANEW and n == "gking:decree":
			p["fell"] = p["t"]
			p["dur"] = float(p["t"]) + float(KNIGHTS_FALL["by"]) + float(KNIGHTS_FALL["lie"]) + float(KNIGHTS_FALL["go"])
	if hero != null:
		hero._slow_t = 0.0
	# (the clockwork songbird before his throne winds itself up and sings: the broken one gone from the floor)
	var main = m.mgr.main
	var land = main.map.land if main != null and main.map != null else null
	var keep = land.get("keep") if land != null else null
	if keep != null and keep.get("bird") != null:
		var b: Dictionary = keep["bird"]
		if main.look != null and main.look.data.get("variants", {}).has("bird"):
			main.look.show_variant("bird", 1.0)
		peril(m, "gking:bird", Vector2(b["x"], b["y"]), {"dur": 1e9, "fx": 1.0, "fy": 0.0})
		# (THE FLOORS' SCENE SOUNDS: its song, as it has wound itself up and begins to sing, running down)
		# (held by a weak hold: the King gone, and the floor with him, before it sings, nothing is asked of what is gone: the bug hunt's
		# third round found a script error so, leaving floor 19 as he fell)
		var mw: WeakRef = weakref(m.mgr)
		m.mgr.get_tree().create_timer(float(BIRD["wind"])).timeout.connect(func() -> void:
			var g = mw.get_ref()
			if g != null and is_instance_valid(g):
				g.sfx.play("songbird", 0.0))


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var id := str(a["id"])
	if id == "gking:charge":
		var r0: float = CHARGE["warn"]
		var r1: float = float(CHARGE["warn"]) + float(CHARGE["run"])
		if crossed(t0, t1, r0):
			# (he sets off: the line of sparks begins under him)
			sound(m, "swing", 0.9)
			# (its blow named for its own lever, "sparks"; BY HIS PROFILE, his switch on, its pops striking as near the line as his
			# entry's "sparks.r", `lr`, drawn at that size; else today's)
			var sq := {"dur": 99.0, "a": m.world.x, "b": m.world.y, "c": 0.0, "d": 0.0, "dmg": m._roll() * float(CHARGE["sparks"]), "fear_move": "sparks", "of": m, "roll_k": _roll_k(m)}
			var lr := size_of(m, "sparks", "r", float(CHARGE["line"]))
			if Fear.has(str(m.kind)):
				sq["lr"] = lr
			peril(m, "gking:sparks", m.world, sq)
		if t1 > r0 and t0 < r1 and float(act["b"]) < float(act["a"]):
			# (running: as far as his lane, at his pace; whoever he runs into is struck, once)
			var step := minf(float(act["a"]) - float(act["b"]), float(CHARGE["pace"]) * (minf(t1, r1) - maxf(t0, r0)))
			var was: Vector2 = m.world
			# (BY HIS PROFILE, his switch on: only where his body fits, his walk's own body (act1.gd slide); else today's)
			var q := step_over(m, m.world, m.world + m.face * step, step, minf(m.r, 0.42) if Fear.has(str(m.kind)) else 0.0)
			act["b"] = float(act["b"]) + (float(act["a"]) if q[1] else was.distance_to(q[0]))
			m.world = q[0]
			var sp := _sparks_running(m)
			if not sp.is_empty():
				sp["a"] = m.world.x
				sp["b"] = m.world.y
			# (checked along the way he came this step: he is fast)
			# (BY HIS PROFILE, his switch on: as near as his entry's "charge.r"; else today's)
			if int(a1.get("struck", 0)) == 0 and off_line(was, m.world, hero.world) <= size_of(m, "charge", "r", float(CHARGE["hit"])) and finds(hero):
				a1["struck"] = 1
				blow(m, hero, float(a["dmg"]))
		if int(a1.get("stopped", 0)) == 0 and (crossed(t0, t1, r1) or (t1 > r0 and float(act["b"]) >= float(act["a"]))):
			# (he stops: the line bursts a moment after)
			a1["stopped"] = 1
			var sp := _sparks_running(m)
			if not sp.is_empty():
				stop_sparks(sp)
		return
	if id == "gking:decree":
		if not crossed(t0, t1, a["hit"]):
			return
		sound(m, "slam", 0.9)
		preload("res://scripts/boss_voices.gd").cry(m, "roar")
		hero.kick(4.0)
		# (laid to the hall: they rise at the wall behind him and fade at the wall before him)
		var from := -maxf(2.0, open_for(m, m.world, -m.face, -float(DECREE_FX["from"])) - 0.5)
		var to := maxf(3.0, open_for(m, m.world, m.face, DECREE_FX["to"]) - 0.5)
		# (its blow named for its move; BY HIS PROFILE, his switch on, a blow of his own made harder as his others are, `hard`; else
		# ground that hurts again, as today)
		var dq := {"a": from, "b": to, "c": -9.0, "dmg": m._roll() * float(a["dmg"]), "dur": decree_long(from, to), "fear_move": "decree", "of": m, "roll_k": _roll_k(m)}
		if Fear.has(str(m.kind)):
			dq["hard"] = 1
		peril(m, "gking:decree", m.world, dq)
		return
	if id == "gking:weight":
		if not crossed(t0, t1, a["hit"]):
			return
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
		# (his crown goes up, and hangs over the hero: from his head, where he stood, out over him)
		sound(m, "echo", 0.6)
		# (BY HIS PROFILE, his switch on: its ring as wide as his entry's "weight.r", `wr`, drawn at that size; following him as fast as
		# "weight.pace", `wp`; else today's)
		var wq := {"dur": WEIGHT_FX["long"], "a": m.world.x, "b": m.world.y, "c": 0.0, "d": 0.0, "dmg": m._roll() * float(a["dmg"]), "fear_move": "weight", "of": m, "roll_k": _roll_k(m)}
		var wr := size_of(m, "weight", "r", float(WEIGHT["r"]))
		if Fear.has(str(m.kind)):
			wq["wr"] = wr
		var wp := size_of(m, "weight", "pace", float(WEIGHT["pace"]))
		if Fear.has(str(m.kind)):
			wq["wp"] = wp
		peril(m, "gking:weight", m.world, wq)
		return
	if id == "gking:curtains":
		if not crossed(t0, t1, a["hit"]):
			return
		sound(m, "echo", 0.7)
		# (at where the hero stands as the hand is flung: in his own lengths, before him and to his left)
		var r := from_figure(m.world, m.face, act["hand"], hero.world)
		# (BY HIS PROFILE, his switch on: a face striking as near as his entry's "curtains.r", `fr`; else today's)
		var fq := {"dur": FACES_LONG, "a": r.x, "b": r.y, "c": -9.0, "d": 0.0, "dmg": m._roll() * float(a["dmg"]), "fear_move": "curtains", "of": m, "roll_k": _roll_k(m)}
		var fr := size_of(m, "curtains", "r", float(FACES["hit"]))
		if Fear.has(str(m.kind)):
			fq["fr"] = fr
		peril(m, "gking:faces", m.world, fq)
		return
	if id == "gking:climb" and crossed(t0, t1, 0.4):
		sound(m, "echo", 0.5)


# --- the Hush at his side ---

## A step of the Hush at his side: where it stands, and its three moves.
func _hush_step(m, p: Dictionary, dt: float, hero) -> void:
	for w in ["cdGrab", "cdShield", "cdFog", "hNext", "dazed"]:
		a1[w] = maxf(0.0, float(a1.get(w, 0.0)) - dt)
	var home := hush_spot(m)
	p["fx"] = m.face.x
	p["fy"] = m.face.y
	var b := int(p["b"])
	if b == STAND:
		p["x"] = home.x
		p["y"] = home.y
		if float(a1["hNext"]) > 0.0 or float(a1["dazed"]) > 0.0 or _id() == "gking:climb":
			return
		var d: float = hero.world.distance_to(m.world)
		var pick := STAND
		if float(a1["cdShield"]) <= 0.0 and m.life < m.max_life:
			pick = SHIELDS
		elif float(a1["cdGrab"]) <= 0.0 and d >= float(GRAB["near"]) and d <= float(GRAB["reach"]) + 1.0:
			pick = GRABS
		elif float(a1["cdFog"]) <= 0.0:
			pick = FOGS
		if pick == STAND:
			return
		p["b"] = pick
		p["d"] = 0.0
		p["done"] = 0
		a1["hits"] = 0
		if pick == GRABS:
			# (its arms rear back at where the hero stands now: that is the line they shoot along)
			p["a"] = atan2(hero.world.y - float(p["y"]), hero.world.x - float(p["x"]))
			sound(m, "gust", 0.4)
		elif pick == FOGS:
			# (where its three patches will fall, marked as it breathes in: on the hero, and either side of him; each lies from the
			# moment it breathes out, its clock below 0 until then)
			p["a"] = atan2(hero.world.y - float(p["y"]), hero.world.x - float(p["x"]))
			var across := Vector2(cos(float(p["a"]) + PI / 2.0), sin(float(p["a"]) + PI / 2.0))
			for s in [0, -1, 1]:
				var at: Vector2 = hero.world + across * float(FOG["apart"]) * s
				if not is_open(m, at):
					continue
				peril(m, "gking:fog", at, {"dur": FOG["lies"], "t": -float(FOG["warn"])})
			sound(m, "gust", 0.3)
		return
	var was: float = p["d"]
	p["d"] = was + dt
	var now: float = p["d"]
	if b == GRABS:
		p["x"] = home.x
		p["y"] = home.y
		var way := Vector2(cos(float(p["a"])), sin(float(p["a"])))
		if int(p["done"]) == 0:
			var out := arms_out(now)
			var at := Vector2(p["x"], p["y"])
			# (BY HIS PROFILE, his switch on: as near as his entry's "grab.r"; else today's)
			if now >= float(GRAB["warn"]) and off_line(at, at + way * out, hero.world) <= size_of(m, "grab", "r", float(GRAB["catch"])) and hero._act != "lunge" and hero.alive:
				# (caught: held, and dragged back to stand before him)
				p["done"] = 1
				a1["caughtAt"] = now
				# (its blow named for its move, "grab": his entry's own multiplier for it, his switch on; the checks name it so)
				m.fear_move = "grab"
				blow(m, hero, GRAB["dmg"])
				m.fear_move = ""
				sound(m, "hit", 0.6)
			elif out >= float(GRAB["reach"]) and now >= float(GRAB["warn"]) + float(GRAB["reach"]) / float(GRAB["pace"]) + float(GRAB["back"]):
				_hush_done(p, "cdGrab", GRAB["cd"])
			return
		# (dragging him: before the King, a tile and a half out)
		var to: Vector2 = m.world + m.face * 1.6
		var q := step_over(m, hero.world, to, float(GRAB["drag"]) * dt)
		hero.world = q[0]
		hero.held = maxf(hero.held, 0.1)
		if to.distance_to(hero.world) < 0.15 or q[1] or now - float(a1.get("caughtAt", 0.0)) > 2.0:
			hero.held = 0.0
			_hush_done(p, "cdGrab", GRAB["cd"])
		return
	if b == SHIELDS:
		# (it goes to him, and wraps itself round him)
		var u := clampf(now / float(SHIELD["wrap"]), 0.0, 1.0)
		p["x"] = home.x + (m.world.x - home.x) * u
		p["y"] = home.y + (m.world.y - home.y) * u
		if crossed(was, now, SHIELD["wrap"]):
			sound(m, "gust", 0.5)
		if int(a1.get("hits", 0)) >= int(SHIELD["hits"]):
			# (struck off: back to his side, dazed)
			m._tell({"t": "text", "x": m.world.x, "y": m.world.y, "text": "Struck off", "color": "#ffd27a"})
			sound(m, "hit", 0.8)
			a1["dazed"] = SHIELD["dazed"]
			_hush_done(p, "cdShield", SHIELD["cd"])
			return
		if now >= float(SHIELD["wrap"]) + float(SHIELD["most"]):
			_hush_done(p, "cdShield", SHIELD["cd"])
		return
	if b == FOGS:
		p["x"] = home.x
		p["y"] = home.y
		if crossed(was, now, FOG["warn"]):
			# (it breathes out: its three patches lie)
			sound(m, "gust", 0.6)
			_hush_done(p, "cdFog", FOG["cd"])


func _hush_done(p: Dictionary, cd: String, wait: float) -> void:
	p["b"] = STAND
	p["d"] = 0.0
	p["done"] = 0
	a1[cd] = wait
	a1["hNext"] = HUSH["breath"]


## (BY HIS PROFILE, his switch on: what a move of his covers, `<move>.<key>` in his entry ("charge.r", "sparks.r", "weight.r",
## "weight.pace", "curtains.r", "grab.r"); else `dflt`, today's)
func size_of(m, move: String, key: String, dflt: float) -> float:
	if m == null or not Fear.has(str(m.kind)):
		return dflt
	return float(Fear.move(str(m.kind), move, key, dflt))


## (for the checks that weigh his blows at the top of their roll, rule 3c: how much harder a mark of his, rolled as it is sent out,
## would have been at the top of its roll; hero.gd blow_log, perils.gd `of`. Nothing in the fight reads it)
static func _roll_k(m) -> float:
	return float(m.dmg_max) / float(m.last_roll) if float(m.last_roll) > 0.0 else 1.0
