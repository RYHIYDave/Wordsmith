## FLOOR 2'S WALL CLIMBERS, as the game fights them (the Build lane's card draw-a-wall-climbing-cultist-for-floor-2). Art's figure:
## art/wall_cultist.ts CLIMBER, baked to assets/monsters/climber8.* from all eight sides, its moments in climber8.json `climber`, its
## lists assets/climber/lists.json, its landing's dust assets/climber/dust.*. Laid on the floor by climbers.gd (behind its switch,
## main.gd WALL_CLIMBERS); its marks on the floor drawn by climber_marks.gd. His words, 8 Dec 2026: “Can you write me a prompt to
## describe a new cultist mob that scales the walls of a castle and jumps down into the courtyard to fight you for wordsmith?”; the
## play he was given, “It clings to the castle walls around the courtyard and skitters along the top when you come in. A pink mark
## shows where it will land, then it drops down with a hard landing and a burst of dust. On the ground it's a quick, low fighter that
## lunges with its hooks. Hit, it throws scraps of robe. Killed, the robe crumples empty like the other cultists.”; then “K make it
## and put it in the game”, “Put it in level 2”, his yes to Art's films (“Yes, hand it to Build (Recommended)”) and “Go ahead and
## build them”. As Art's films play it (check_climber.gd), by the game's own rules:
##   IT WAITS on the night side of the castle's outer wall, behind a courtyard's far wall, unseen and out of reach, until the hero comes
##     into that courtyard (or anything else wakes it); then each of its pack in its turn (`STAGGER` apart, by its turn and its seed).
##   IT CLIMBS UP the outside of the wall hand over hand (its `climb`, slid up `rise` picture pixels a second, so that a hook that
##     holds stays put): what of it is still below the wall's top edge is not drawn, so that its hooks come over first, then its eyes.
##     Over onto the top (0.56 s) and to the courtyard's edge (0.5 s): there it PERCHES on all fours, looking down.
##   ON THE TOP, while the hero is in its courtyard: it SKITTERS along the top (2.4 tiles a second) to the place over him (as near as
##     its stretch of wall lets it; each of a pack a little aside of the others), turns to the drop (0.4 s), and coils on the edge:
##     THE PINK MARK, the game's warning ring, lies on the floor where it will land from the moment it turns until it lands. It
##     leaves the wall 0.4 s into its leap, falls 0.68 s from the wall's height in an arc to the mark, and lands hard: a hero within
##     the mark (0.9 tiles) as it strikes the ground is struck (x1) and the screen kicks; its dust bursts out round it.
##   ON THE GROUND (up into its crouch 0.75 s after it lands; from its landing on it can be struck): a quick, low cultist. It runs at
##     him (2.8 tiles a second, the pace its run is painted for), as near as 0.9 tiles; THE HOOK LUNGE (its blow, within 1.4 tiles;
##     list `attack`, 1.2 s): both hooks up behind its head, glinting (the warning, from 0.36 s), then raked down through what is
##     before it at 0.66 s: a hero within 0.95 tiles of 0.45 tiles before it is struck, x1. Struck, it reels and throws scraps of its
##     robe and a little blood (fx_looks.gd MATTER); killed, its robe crumples empty (its `die`).
##   Up on the wall, climbing or perched, nothing of the hero's reaches it, nor is it aimed at.
## Its numbers (life, blow, pay) are a plain floor-2 cultist's as the floor's file has them (climbers.gd).
extends "res://scripts/act1/act1.gd"

## (where it is: waiting behind the wall, climbing its face, on the top, leaping, falling, landing; 0 on the ground, fighting)
const WAIT := 1
const CLIMB := 2
const TOP := 3
const LEAP := 4
const FALL := 5
const LAND := 6

## (its run: the pace its pictures are painted for, art/wall_cultist.ts CLIMB_PACE; its loop, 8 frames at 14 a second)
const GAIT := {"pace": 2.8, "cycle": 8.0 / 14.0, "setOff": 0.0, "halt": 0.0, "stopAt": 0.9, "slack": 0.4, "trueBack": true}
## (THE HOOK LUNGE: art/wall_cultist.ts LUNGE; its hooks land LUNGE_AT tiles before it, striking within LUNGE_R of there)
const ACTS := [
	{"id": "climber:lunge", "clip": "attack", "long": 1.2, "hit": 0.66, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 0.0, "far": 1.4},
]
const LUNGE_AT := 0.45
const LUNGE_R := 0.95
const LUNGE_WARN := 0.36

## (THE CLIMB, as Art's films play it: it starts 48 picture pixels under the wall's top and climbs 46 of them; over onto the top in
## OVER s, to the courtyard's edge in TO_EDGE s. Where it comes up: FOOT tiles behind the wall's far edge; where it comes over to:
## IN tiles in from it; where it perches: EDGE tiles before the middle of the wall's front tile)
const UNDER := 48.0
const CLIMBS := 46.0
const OVER := 0.56
const TO_EDGE := 0.5
const FOOT := 0.22
const IN := 0.35
const EDGE := 0.36
## (how long each of a pack waits after the one before it, and a little more by its seed; and how long at least it perches before
## it goes along the top)
const STAGGER := 0.9
const PERCH_MIN := 0.5
## (THE DROP: its turn to the drop, how long it falls, how far out from its wall's front tile it lands (from the middle of the tile,
## tiles: as near the hero as that lets it), how far aside of each other a pack comes down, and its arc's rise over the straight
## line, picture pixels)
const TURN := 0.4
const FALL_T := 0.68
const LAND_OUT := [2.0, 3.4]
const ASIDE := 0.9
const ARC := 14.0
## (THE HARD LANDING: a hero within LAND_R tiles of where it comes down is struck, LAND_DMG times its blow)
const LAND_R := 0.9
const LAND_DMG := 1.0

## (its moments: assets/monsters/climber8.json `climber`, read once)
static var _times := {}


static func times() -> Dictionary:
	if _times.is_empty():
		var d = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/climber8.json"))
		_times = d.get("climber", {}) if d is Dictionary else {}
		for k in ["hit", "warn", "leave", "leap", "land", "land_long", "rise", "pace", "skitter", "die"]:
			if not _times.has(k):
				_times[k] = {"hit": 0.66, "warn": 0.36, "leave": 0.4, "leap": 0.62, "land": 0.06, "land_long": 0.75, "rise": 22.2,
					"pace": 2.8, "skitter": 2.4, "die": 1.4}[k]
	return _times


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


# --- THE CASTLE MADE ANEW (yard_anew.gd, floor 2 under the open sky; `ov` {} on today's look, and then nothing here is so) ---
## Its walls bear battlements and its houses roofs, so it comes over them as they are: WAITING, it hangs behind the wall between two
## battlements, its hands and the top of its head over the edge; it climbs over there, crosses, and perches on the battlements of the
## yard's own side. Behind a house it hangs behind the ridge, comes over it on all fours, and slides down the roof, slates breaking
## off under it. When it does what, and where it comes down, is as before.
const DOTS := 39.2
const PEEK := 41.0
## (hanging there: a little less aside, so that the eye sees it between two battlements and not behind one; and sorted so much further
## back, half a tile and more each way, that every stone before it is drawn over it)
const BETWEEN := -0.44
const BACK := 0.7
const RIDGE_T := 0.95
var ov := {}
var _asked := false


## How its own stretch of wall is there: `P` its height each quarter of a tile back from its face, `off` how far aside it comes over,
## `far` how far back its last edge (or its ridge) is and `z` how high, `h` the height of the battlements it perches on.
func _way(m) -> Dictionary:
	if _asked or not a1.has("bx") or m.mgr == null:
		return ov
	var main = m.mgr.main
	var A = main.get("prison_anew") if main != null else null
	if A == null or not A.has_method("way_over") or A.head.is_empty():
		return ov
	_asked = true
	var P: Array = A.way_over(Vector2i(floori(float(a1["bx"])), floori(float(a1["by"]))), int(a1["ox"]))
	if P.size() < 3:
		return ov
	var off: float = P[0]
	P = P.slice(1)
	var top: float = P.max()
	var far := P.size() - 1
	while far > 0 and float(P[far]) < top - 0.06:
		far -= 1
	var h: float = float(P[1])
	ov = {"P": P, "off": off, "far": 0.25 * (far + 1), "z": top, "h": h + (0.5 if h > 2.4 else 0.3), "roof": top > h + 0.6}
	a1["top"] = float(ov["h"]) * DOTS
	return ov


## `s` tiles back from the wall's face, `off` aside of its place.
## How high the wall's own edge is where it is now along it: its battlements, or the tower that stands on it there (it bounds up onto
## that, over it, and down again).
func _edge_high(m) -> float:
	var A = m.mgr.main.prison_anew
	var best := 0.0
	var al := float(a1["al"])
	for k in 5:
		var at := _base(al + (k - 2) * 0.25)
		var e: Array = A.way_over(Vector2i(floori(at.x), floori(at.y)), int(a1["ox"]), "edge ")
		var u := at.x if float(a1["oy"]) > 0.5 else at.y
		var h: float = maxf(float(ov["h"]), float(e[0 if fposmod(u, 1.0) < 0.5 else 1])) if e.size() == 2 else float(ov["h"])
		best += h / 5.0
	return best


func _over_at(s: float, off: float) -> Vector2:
	return _base(float(a1["al"])) + _out() * (0.5 - s) + _along_way() * off


func _hang() -> Vector2:
	return _over_at(float(ov["far"]) + 0.3, float(ov["off"]) + BETWEEN) - Vector2(BACK, BACK)


func _high(s: float) -> float:
	var P: Array = ov["P"]
	var q := clampf(s / 0.25 - 0.5, 0.0, P.size() - 1.0)
	return lerpf(P[floori(q)], P[mini(floori(q) + 1, P.size() - 1)], q - floorf(q))


## The climb's own clock `t` made into where it is, how high (picture pixels), and which of its pictures: over the wall, or the roof.
func _come_over(m, t: float) -> void:
	var climb: float = CLIMBS / float(times()["rise"])
	var whole := climb + OVER + TO_EDGE
	var far: float = ov["far"]
	var off: float = ov["off"]
	var up: float = RIDGE_T if ov["roof"] else climb
	m.face = _out()
	if t < up:
		# (behind its last edge, drawn behind its stones: hand over hand up over it)
		m.z_index = 0
		_play("climb")
		m.world = _hang()
		a1["lift"] = float(ov["z"]) * DOTS - PEEK * (1.0 - smoothstep(0.0, 1.0, t / up)) - 2.0 - BACK * 32.0
		return
	m.z_index = 1
	var s := 0.14
	if not ov["roof"]:
		var u := clamp01((t - up) / OVER)
		var v := clamp01((t - up - OVER) / TO_EDGE)
		_play("skitter" if v < 1.0 else "perch")
		s = lerpf(lerpf(far + 0.3, far - 0.45, u), 0.14, v)
		a1["lift"] = lerpf(float(ov["z"]) + 0.42 * sin(PI * u), _edge_high(m), smoothstep(0.35, 0.8, v)) * DOTS
		m.world = _over_at(s, (off + BETWEEN * (1.0 - u)) * (1.0 - smoothstep(0.0, 1.0, v)))
		return
	# (over the ridge on all fours, down the slates faster and faster, a spring up onto the battlements)
	var w := clamp01((t - up) / (whole - up))
	var edge := 1.5
	if w < 0.3:
		_play("skitter")
		s = lerpf(far + 0.3, far - 2.2, w / 0.3)
		a1["lift"] = _high(s) * DOTS + 6.0 * sin(PI * minf(1.0, w / 0.12))
	elif w < 0.84:
		_play("perch")
		var g := (w - 0.3) / 0.54
		s = lerpf(far - 2.2, edge, g * (0.45 + 0.55 * g))
		a1["lift"] = _high(s) * DOTS
		if _high(s) - _high(s - 0.3) > 0.08 and float(a1.get("slate", -1.0)) + 0.05 <= t:
			a1["slate"] = t
			var at := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, float(a1["lift"]))
			m.mgr.main.prison_anew.slates(at, _out())
	else:
		_play("skitter")
		var g := (w - 0.84) / 0.16
		s = lerpf(edge, 0.14, g)
		a1["lift"] = lerpf(_high(edge), _edge_high(m), g) * DOTS + 16.0 * sin(PI * g)
	m.world = _over_at(s, (off + BETWEEN * (1.0 - minf(1.0, w / 0.3))) * (1.0 - smoothstep(0.3, 0.95, w)))


# --- where it is on its wall (all from what climbers.gd laid it with: a1) ---

func _out() -> Vector2:
	return Vector2(float(a1["ox"]), float(a1["oy"]))


func _along_way() -> Vector2:
	return Vector2(float(a1["lx"]), float(a1["ly"]))


## The middle of its wall's front tile, `al` tiles along the wall from its own.
func _base(al: float) -> Vector2:
	return Vector2(float(a1["bx"]), float(a1["by"])) + _along_way() * al


## The wall's far edge, on the night side, `al` along.
func _back(al: float) -> Vector2:
	return _base(al) - _out() * (float(a1["deep"]) - 1.0) - _out() * 0.5


func _foot(al: float) -> Vector2:
	return _back(al) - _out() * FOOT


func _edge(al: float) -> Vector2:
	return _base(al) + _out() * EDGE


## Whether the hero is in its courtyard (`grow` tiles more round it).
func _in_yard(hero, grow := 0.0) -> bool:
	if hero == null or not hero.alive:
		return false
	var h: Vector2 = hero.world
	return h.x >= float(a1["rx"]) - grow and h.y >= float(a1["ry"]) - grow and h.x <= float(a1["rx"]) + float(a1["rw"]) + grow \
		and h.y <= float(a1["ry"]) + float(a1["rh"]) + grow


# --- as the game lays it ---

## (a1, kept: `hid` where it is (WAIT ... LAND, 0 on the ground); `t` the clock of where it is; `al` how far along its wall it is from
## its own place; `to` where along it goes; `ph` what it does on the top (perch, skitter, turn); `lx0`.. the drop's ends; `mark` 1
## while its pink mark lies; `run` the clock its pictures go by now, `list` which)
func spawned(m) -> void:
	var laid: Dictionary = m.a1_in
	a1 = laid.duplicate()
	if not a1.has("ox"):
		# (laid without a wall, as no climber is: it fights on the ground as it stands)
		a1["hid"] = 0
		return
	a1["hid"] = WAIT
	a1["t"] = 0.0
	a1["al"] = 0.0
	a1["to"] = 0.0
	a1["ph"] = "perch"
	a1["mark"] = 0
	a1["run"] = 0.0
	a1["list"] = "climb"
	a1["wait"] = STAGGER * float(a1.get("n", 0)) + 0.35 * fmod(m.own_seed * 7.31, 1.0)
	m.world = _foot(0.0)
	m.face = _out()


## (THE COURTYARD COME INTO: monster.gd, as it sleeps) Whether it wakes now: the hero in its courtyard.
func wakes(_m, hero) -> bool:
	return int(a1.get("hid", 0)) != 0 and _in_yard(hero)


func reachable(_m) -> bool:
	var hid := int(a1.get("hid", 0))
	return hid == 0 or hid == LAND


## (on the wall it is out of the way of what stands on the ground: act1.gd away)
func aloft(_m) -> bool:
	var hid := int(a1.get("hid", 0))
	return hid != 0 and hid != LAND


## (scene_safe.gd: on its way over the wall now, not to be stopped there)
func midway(_m) -> bool:
	var hid := int(a1.get("hid", 0))
	return hid != 0 and hid != WAIT


## (no shadow on the floor under it while it is on the wall or behind it: shadows.gd)
func shadowless(m) -> bool:
	var hid := int(a1.get("hid", 0))
	return hid == WAIT or hid == CLIMB or hid == TOP or hid == LEAP or (m.dead and a1.get("gone", false))


## (sight.gd: a monster is drawn while the tile it stands on is in his sight) Behind the wall, never; on the wall's face, on its top
## and leaving it, while the wall's tile before it is in his sight (its own tile, the night behind the wall or the wall's top, his
## sight never reaches); once it is coming down, and on the ground, as anything is.
func seen_by(m) -> bool:
	var hid := int(a1.get("hid", 0))
	if hid == WAIT and not m.dead:
		if _way(m).is_empty():
			return false
		m.world = _hang()
	var main = m.mgr.main if m.mgr != null else null
	var s = main.get("sight") if main != null else null
	if s == null:
		return true
	if s.all:
		return true
	var p: Vector2 = _base(float(a1.get("al", 0.0))) if (hid == CLIMB or hid == TOP or hid == LEAP or hid == WAIT) and a1.has("bx") else m.world
	var tx := floori(p.x)
	var ty := floori(p.y)
	var map = m.mgr.map
	if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
		return false
	var i: int = ty * map.w + tx
	return s.visible_now[i] == 1 or (m.dead and s.explored[i] == 1)


## How high it is drawn, game pixels: up the wall's face, on its top, in its fall.
func lift(_m) -> float:
	return _lift_px() / 2.0


func _lift_px() -> float:
	var top := float(a1.get("top", 148.0))
	match int(a1.get("hid", 0)):
		WAIT when not ov.is_empty():
			# (it hangs there, and shifts its hold now and then)
			var u := fmod(Engine.get_process_frames() / 60.0 * 0.4 + float(a1.get("n", 0)) * 0.37, 1.0)
			return float(ov["z"]) * DOTS - PEEK - 2.0 - BACK * 32.0 + 3.0 * sin(PI * clamp01(u * 4.0))
		CLIMB when not ov.is_empty():
			return float(a1.get("lift", top))
		TOP when not ov.is_empty() and a1["ph"] == "skitter":
			# (from battlement to battlement)
			return top + 5.0 * absf(sin(PI * (float(a1["al"]) + 0.5)))
		CLIMB:
			var rise := float(times()["rise"])
			var climb := CLIMBS / rise
			var t := float(a1["t"])
			return top - UNDER + rise * minf(t, climb) if t < climb else top
		TOP, LEAP:
			return top
		FALL:
			var u := clamp01(float(a1["t"]) / FALL_T)
			return top * (1.0 - u * u) + ARC * sin(PI * u) * (1.0 - u)
	return 0.0


## Waiting behind the wall, not seen; coming up its face, what of it is still below the wall's top edge not drawn (`cut`: how far
## down from where it stands that edge is on the screen, picture pixels).
func shown(m) -> Dictionary:
	var hid := int(a1.get("hid", 0))
	if m.dead and a1.get("gone", false):
		return {"hide": true}
	if not ov.is_empty():
		# (hanging: what is well below the wall's head not drawn at all, or its feet would show on the wall's other face)
		if hid == WAIT or (hid == CLIMB and float(a1["t"]) < (RIDGE_T if ov["roof"] else CLIMBS / float(times()["rise"]))):
			var e := _over_at(float(ov["far"]), float(ov["off"]))
			return {"cut": Iso.to_screen(e.x, e.y).y - float(ov["z"]) * DOTS + 12.0 - Iso.to_screen(m.world.x, m.world.y).y}
		return {}
	if hid == WAIT:
		return {"hide": true}
	if hid == CLIMB and float(a1["t"]) < CLIMBS / float(times()["rise"]):
		var al := float(a1["al"])
		var back := _back(al)
		var foot := _foot(al)
		return {"cut": (Iso.to_screen(back.x, back.y).y - Iso.to_screen(foot.x, foot.y).y) - float(a1.get("top", 148.0))}
	return {}


## Its picture by its own clock while it is on the wall or coming down from it; on the ground, as its gait and acts give it.
func _show(m) -> void:
	if int(a1.get("hid", 0)) == 0:
		super._show(m)
		return
	var list: String = a1["list"]
	m._set_list(list)
	var t := float(a1["run"])
	# (its loops go round: the game plays only its stand and walk round of itself)
	if list in ["climb", "perch", "skitter", "fall"] and m.art.has(list):
		var L: float = m.art.length(list)
		if L > 0.0:
			t = fmod(t, L)
	m._anim_t = t


func _play(list: String) -> void:
	if a1["list"] != list:
		a1["list"] = list
		a1["run"] = 0.0


func _go(hid: int) -> void:
	a1["hid"] = hid
	a1["t"] = 0.0


# --- what it does, awake ---

func tick(m, dt: float, _dist: float, hero) -> bool:
	var hid := int(a1.get("hid", 0))
	if hid == 0:
		m.z_index = 0
		return false
	a1["t"] = float(a1["t"]) + dt
	a1["run"] = float(a1["run"]) + dt
	var T := times()
	var t := float(a1["t"])
	match hid:
		WAIT:
			# (each of a pack in its turn)
			a1["wait"] = float(a1["wait"]) - dt
			if float(a1["wait"]) <= 0.0:
				_go(CLIMB)
				_play("climb")
				m.world = _foot(float(a1["al"]))
				m.face = _out()
				m.z_index = 1
				if not _way(m).is_empty():
					_come_over(m, 0.0)
				sound(m, "swing", 0.25)
		CLIMB when not ov.is_empty() and t < CLIMBS / float(T["rise"]) + OVER + TO_EDGE:
			_come_over(m, t)
		CLIMB:
			var al := float(a1["al"])
			var climb: float = CLIMBS / float(T["rise"])
			m.face = _out()
			m.z_index = 1
			if t < climb:
				_play("climb")
				m.world = _foot(al)
			elif t < climb + OVER:
				# (over onto the top)
				_play("skitter")
				m.world = _foot(al).lerp(_back(al) + _out() * IN, (t - climb) / OVER)
			elif t < climb + OVER + TO_EDGE:
				# (to the courtyard's edge)
				_play("perch")
				m.world = (_back(al) + _out() * IN).lerp(_edge(al), (t - climb - OVER) / TO_EDGE)
			else:
				m.world = _edge(al)
				_go(TOP)
				a1["ph"] = "perch"
				_play("perch")
		TOP:
			_on_top(m, dt, hero)
		LEAP:
			m.z_index = 1
			m.world = _edge(float(a1["al"]))
			m.face = _out()
			_play("leap")
			if t >= float(T["leave"]):
				# (its feet leave the wall: it falls from here on, its leap's pictures played out before its fall's)
				var was := float(a1["run"])
				_go(FALL)
				a1["run"] = was
				m.z_index = 2
				sound(m, "swing", 0.5)
		FALL:
			m.z_index = 2
			var u := clamp01(t / FALL_T)
			var from := _edge(float(a1["al"]))
			var land := Vector2(float(a1["landx"]), float(a1["landy"]))
			m.world = from.lerp(land, u)
			if a1["list"] == "leap" and float(a1["run"]) >= float(T["leap"]):
				_play("fall")
			if u >= 1.0:
				m.world = land
				_go(LAND)
				_play("land")
				m.z_index = 0
		LAND:
			m.z_index = 0
			if crossed(t - dt, t, float(T["land"])):
				_landed(m, hero)
			if t >= float(T["land_long"]):
				_go(0)
				a1["hid"] = 0
				_to("stand")
				m._cd = 0.25
				m._set_list("idle", true)
				return false
	return true


## On the top: perched at its edge, looking down; while the hero is in its courtyard, along the top to over him, turned to the drop,
## its mark laid, and its leap.
func _on_top(m, dt: float, hero) -> void:
	m.z_index = 1
	if not ov.is_empty():
		a1["top"] = _edge_high(m) * DOTS
	var T := times()
	var al := float(a1["al"])
	match str(a1["ph"]):
		"perch":
			_play("perch")
			m.world = _edge(al)
			m.face = _out()
			if float(a1["t"]) < PERCH_MIN + 0.3 * fmod(m.own_seed * 3.7, 1.0) or not _in_yard(hero, 1.0):
				return
			# (where along the top it goes: over the hero, a little aside for each of its pack, as far as its stretch of wall goes)
			var rel: Vector2 = hero.world - _base(0.0)
			var want: float = rel.dot(_along_way()) + ASIDE * (float(a1.get("n", 0)) - (float(a1.get("of", 1)) - 1.0) / 2.0)
			a1["to"] = clampf(want, float(a1.get("lo", 0.0)), float(a1.get("hi", 0.0)))
			a1["ph"] = "skitter" if absf(float(a1["to"]) - al) > 0.15 else "turn"
			a1["t"] = 0.0
			if a1["ph"] == "turn":
				_lay_mark(m, hero)
		"skitter":
			_play("skitter")
			var to := float(a1["to"])
			var way := signf(to - al)
			var step: float = float(T["skitter"]) * dt
			al = to if absf(to - al) <= step else al + way * step
			a1["al"] = al
			m.world = _edge(al)
			m.face = _along_way() * way if way != 0.0 else _out()
			if al == to:
				a1["ph"] = "turn"
				a1["t"] = 0.0
				a1["tx"] = m.face.x
				a1["ty"] = m.face.y
				_lay_mark(m, hero)
		"turn":
			# (turned to the drop, the mark on the floor where it will land)
			_play("perch")
			var from := Vector2(float(a1.get("tx", a1["ox"])), float(a1.get("ty", a1["oy"])))
			var u := clamp01(float(a1["t"]) / TURN)
			var f := from.lerp(_out(), u)
			m.face = f.normalized() if f.length() > 0.01 else _out()
			m.world = _edge(al)
			if float(a1["t"]) >= TURN:
				m.face = _out()
				_go(LEAP)
				_play("leap")
				sound(m, "swing", 0.3)


## Where it will land, as it turns to the drop: before its place on the wall, as near the hero as LAND_OUT lets it; where that is
## no floor to stand on, nearer the wall; and the pink mark laid there (climber_marks.gd "climber:drop").
func _lay_mark(m, hero) -> void:
	var al := float(a1["al"])
	var out: float = clampf((hero.world - _base(al)).dot(_out()), float(LAND_OUT[0]), float(LAND_OUT[1]))
	var land := _base(al) + _out() * out
	var d := out
	while d >= 1.2 and not (is_open(m, land) and m.mgr.clear(land.x, land.y, 0.3)):
		d -= 0.2
		land = _base(al) + _out() * d
	a1["landx"] = land.x
	a1["landy"] = land.y
	a1["mark"] = 1
	var T := times()
	peril(m, "climber:drop", land, {"dur": 1e9, "hit": TURN + float(T["leave"]) + FALL_T, "r": LAND_R})


## It strikes the ground: the hero within its mark struck, the screen kicked, the dust bursting out round it.
func _landed(m, hero) -> void:
	a1["mark"] = 0
	var at := Vector2(float(a1["landx"]), float(a1["landy"]))
	peril(m, "climber:dust", at, {"dur": 1.0})
	sound(m, "slam", 0.55)
	if hero != null:
		hero.kick(3.0)
		if hero.world.distance_to(at) <= LAND_R and open_to(hero):
			blow(m, hero, LAND_DMG)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	match a["id"]:
		"climber:lunge":
			if crossed(t0, t1, LUNGE_WARN):
				sound(m, "swing", 0.35)
			if crossed(t0, t1, a["hit"]):
				var p: Vector2 = m.world + m.face * LUNGE_AT
				if hero.world.distance_to(p) <= LUNGE_R and open_to(hero):
					blow(m, hero, a["dmg"])
				hero.kick(1.0)


## Killed (by what reaches it): falling, it lies where it was coming down to; behind the wall or coming up it, it is never seen again.
func died(m) -> void:
	var hid := int(a1.get("hid", 0))
	a1["mark"] = 0
	if hid == WAIT or hid == CLIMB:
		a1["gone"] = true
	elif hid == FALL:
		m.world = Vector2(float(a1["landx"]), float(a1["landy"]))
		a1["hid"] = 0
		m.z_index = 0
