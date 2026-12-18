## THE SPELLSLINGER'S KIT (heroes/spellslinger_class.gd: his switch, his class, his moves and where each number came from). OFF
## until he has seen him; `--spellslinger=1 --cls=spellslinger` plays him. His words in his moves as for every hero (hero.gd's own:
## hit_monster, _blast, _wake, _landed_on, _boons, _cast), what he sends flying stepped as every hero's is (kit.gd _step_shots:
## stopped at a wall it still rings a bell and breaks a barrel or an urn there):
##   SPELL-SHOT (tap): a spell-bullet from one wand, then the other. Six, then the reload: 1.5 s with no shot, and as the wands snap
##     full, a nova bursts round him (2.2 tiles, 60% of the Spell-Shot, the Spell-Shot's words in it).
##   FAN THE HAMMER (hold): six spell-bullets in a fan before him, 0.16 radians apart, as far as 6 tiles, each striking on its own:
##     up close most of the six strike the one in front, further off they spread over everything before him.
##   QUICK-DRAW ROLL (swipe): the Ranger's roll, nothing reaching him; as he comes up, a spell-bullet at the nearest enemy.
## A STAND-IN: the Ranger's pictures, his clips, and his roll's (heroes/ranger.gd, extended for them: his volleys and traps are never
## made here); it never goes live.
extends "res://scripts/heroes/ranger.gd"

const SS := preload("res://scripts/heroes/spellslinger_class.gd")

## (the cylinder: shots left before the reload; which wand fires next, 0 his right, 1 his left; the reload's seconds left)
var loaded: int = SS.TUNE["shots"]
var wand := 0
var reload_t := 0.0
## (what the check counts: the reloads finished, the novas burst, the quick-draw shots fired)
var reloads := 0
var novas := 0
var draws := 0


func _init(hero) -> void:
	super(hero)
	# (the Ranger's clips for his stand-in pictures were loaded by the class name given to kit.gd; his own name after)
	cls = "spellslinger"


## While he reloads, his wands fire nothing.
func _use_basic(at: Vector2) -> void:
	if reload_t > 0.0:
		return
	super(at)


func _step_own(dt: float) -> void:
	super(dt)
	if reload_t > 0.0:
		reload_t = maxf(0.0, reload_t - dt)
		if reload_t <= 0.0:
			loaded = SS.TUNE["shots"]
			reloads += 1
			_nova()


## (the reload's end) The wands snap full and a nova bursts round him: the Spell-Shot's words in it, what it strikes struck as every
## burst strikes (hero.gd _blast: the props, the bells, the doors in it broken, rung, opened).
func _nova() -> void:
	if not h.alive:
		return
	var r: Dictionary = h.loadout.r(0)
	var rad: float = float(SS.TUNE["novaR"]) * float(r["size"])
	novas += 1
	h.sfx.play("nova", linear_to_db(0.7))
	_say({"t": "ssNova", "x": h.world.x, "y": h.world.y, "r": rad})
	h._blast(0, h.world, rad, float(SS.TUNE["novaDmg"]), "shock", true, -4.0)


## How far through the reload he is, 0 to 1; -1 while he is not reloading (his look's spinning pips).
func reload_k() -> float:
	return -1.0 if reload_t <= 0.0 else 1.0 - reload_t / float(SS.TUNE["reload"])


## One spell-bullet, from `at` the way `u`, of move `i`.
func _bullet(i: int, at: Vector2, u: Vector2, r: Dictionary, reach: float, dmg: float, hit: Array, k: int, volley: bool, words: Array) -> void:
	var def := _def(i)
	var sp: float = float(r["proj_speed"]) if float(r.get("proj_speed", 0.0)) > 0.0 else float(def["speed"])
	if sp <= 0.0:
		sp = float(Words.data()["skills"]["spellshot"]["speed"])
	shots.append({"x": at.x + u.x * 0.4, "y": at.y + u.y * 0.4, "vx": u.x * sp, "vy": u.y * sp,
		"r": minf(0.6, float(def["radius"]) * float(r["size"]) * (1.5 if float(r["splash"]) >= 1.5 else 1.0)), "dist": reach,
		"dmg": dmg, "element": Words.look_el(r["element"]), "pierce": bool(r["pierce"]), "hit": hit, "volley": volley, "skill": i, "trail": 0.0,
		"words": words, "age": 0.0, "n": k, "flown": 0.0, "look": "spell", "wand": wand})


## (game.ts deliver, his own) The Spell-Shot leaves a wand; the hammer is fanned.
func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var way := to - from
	way = way / way.length() if way.length() >= 0.01 else h.face
	var each: float = frac * float(r["count_dmg"])
	var words: Array = h.loadout.wfronts(i)
	var echo := not primary
	h._cast(i, str(def["kind"]), from, way, echo)
	if primary:
		h._time_word_sound(i)
	var base := atan2(way.y, way.x)
	var side := Vector2(-way.y, way.x) * float(SS.TUNE["wandSide"]) * (1.0 if wand == 0 else -1.0)
	if def["kind"] == "projectile":
		# (from the wand whose turn it is; Twin, a pair from it, a little fanned, as the Ranger's)
		var n: int = r["count"]
		var hit: Array = []
		for k in n:
			var a := base + (0.0 if n == 1 else (k - (n - 1) / 2.0) * 0.16)
			_bullet(i, from + side, Vector2(cos(a), sin(a)), r, float(def["range"]), each, hit, k, n > 1, words)
		h.sfx.play("shot", linear_to_db(0.7))
		if primary and i == 0:
			wand = 1 - wand
			loaded -= 1
			if loaded <= 0:
				loaded = 0
				reload_t = float(SS.TUNE["reload"])
				swing_t = maxf(swing_t, reload_t)
				h.sfx.play("equip", linear_to_db(0.8))
				_say({"t": "ssReload", "x": h.world.x, "y": h.world.y})
	elif def["kind"] == "fan":
		# (FAN THE HAMMER: six from the wands in a fan before him, each striking on its own: up close most of them strike the one in
		# front, further off they spread over all that is before him)
		var n: int = int(SS.TUNE["fanN"]) * int(r["count"])
		var stp: float = float(SS.TUNE["fanStep"]) / float(r["count"])
		for k in n:
			var hit: Array = []
			var a := base + (k - (n - 1) / 2.0) * stp
			wand = k % 2
			var sd := Vector2(-way.y, way.x) * float(SS.TUNE["wandSide"]) * (1.0 if wand == 0 else -1.0)
			_bullet(i, from + sd, Vector2(cos(a), sin(a)), r, float(def["range"]), each, hit, 0, true, words)
		h.sfx.play("shot", linear_to_db(0.9))
		h.sfx.play("volley", linear_to_db(0.5))
		_say({"t": "ssFan", "x": from.x, "y": from.y, "way": way})
	# ("of Echoes": the move made again a moment later, weaker, from where it was made)
	if primary and float(r["echo"]) > 0.0:
		var again := func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false)
		h._echo_of(i, str(def["kind"]), from, way, again)
	# (its boons and the last words': kit.gd _used)
	if primary:
		_used(i, from, way, frac)


## THE QUICK-DRAW ROLL (the Ranger's roll, heroes/ranger.gd _use_evasive, without his trap): along the floor, nothing reaching him; as
## he comes up, a spell-bullet at the nearest enemy.
func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	if not _pay_evasive():
		return
	_face(at)
	h.sfx.play("dodge", -4.0)
	var x0: Vector2 = h.world
	var dir: Vector2 = (at - h.world).normalized()
	h._cast(2, "roll", x0, dir)
	if Talents.DEFENCE_TALENTS and h.has("evasive"):
		h.evasive_t = float(Talents.def("evasive")["secs"])
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	var end := x0
	var go := 0.0
	while go < float(def["range"]):
		var n: Vector2 = end + dir * 0.15
		if not h._clear(n.x, n.y):
			break
		end = n
		go += 0.15
	var short := end
	end = across(x0, end, dir, float(def["range"]), 0.15)
	move = {"from": x0, "to": end, "t": 0.0, "dur": 0.24 if end == short else 0.3}
	h._act = "lunge"
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.06)
	var r: Dictionary = h.loadout.r(2)
	var dur: float = float(move["dur"])
	_after(dur, func() -> void: _quick_draw(float(r["count_dmg"])))
	if float(r["echo"]) > 0.0:
		var again := func() -> void: _quick_draw(float(h.loadout.r(2)["count_dmg"]) * float(h.loadout.r(2)["echo"]))
		h._echo_of(2, "roll", x0, dir, again)


## (the roll's end) One spell-bullet of the roll's (its words), at the nearest enemy as far as the Spell-Shot reaches, else the way he
## faces.
func _quick_draw(frac: float) -> void:
	if not h.alive:
		return
	var r: Dictionary = h.loadout.r(2)
	var reach: float = float(Words.data()["skills"]["spellshot"]["range"])
	var to: Vector2 = h.world + h.face
	if h.monsters != null:
		var m = h.monsters.nearest(h.world, reach)
		if m != null:
			to = m.world
	var way: Vector2 = to - h.world
	way = way.normalized() if way.length() > 0.01 else h.face
	_face(h.world + way)
	draws += 1
	_bullet(2, h.world, way, r, reach, frac, [], 0, false, h.loadout.wfronts(2))
	wand = 1 - wand
	h.sfx.play("shot", linear_to_db(0.8))
	_say({"t": "ssDraw", "x": h.world.x, "y": h.world.y})


func _clear_own() -> void:
	super()
	reload_t = 0.0
	loaded = SS.TUNE["shots"]
