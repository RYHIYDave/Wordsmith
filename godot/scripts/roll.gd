## THE PLAIN ROLL, EVERY CLASS'S, ON A SWIPE FROM LEVEL 1, AND WHAT A TALENT TURNS IT INTO (swipe_hold.gd, its switch; the design:
## docs/design/swipe_hold.md). The hero carries one (hero.gd `roll`), made the first time it is wanted with the switch on.
##   THE ROLL: along the floor the way swiped (with the keys or the stick, the way he goes, else where he faces), ROLL["range"] tiles in
##     ROLL["secs"], quick at first and slowing (its ease), stopping at the first wall; through monsters. Nothing touches him for its
##     first ROLL["safe"] seconds; ready again ROLL["cooldown"] after it began (faster with what makes his waits come round faster:
##     hero.gd cd_pace). One charge; no mana; no words. It breaks off an attack being made, as the swipe moves do (kit.gd roll_breaks),
##     and is not made in the air or in another dodge (kit.gd roll_busy). A swipe made in the last moment of its wait is kept that
##     moment (WANT_FOR) and made as soon as it can be.
##   ITS LOOK (pictures first: off with the switch): his own run played fast, low to the floor (a squash), three fading cyan after-
##     images behind him (a friend's glow is cyan), a scuff of dust where it begins. The Ranger rolls in his own roll's pictures.
##   TURNED BY A TALENT (talents.gd ROLL_TWIGS, a small stone on a twig in each tree):
##     THE WARRIOR, RUNNING THRUST (rollthrust): the roll becomes a lunge, blade first: 3.5 tiles, quicker, and the first enemy in
##       his way run through for 120% of his tap's hit (its words), where he stops. His tap's swing is played over it.
##     THE RANGER, TUMBLE SHOT (rolltumble): coming up out of the roll he looses an arrow (his tap's, its words) at the nearest enemy
##       awake within 8 tiles.
##     THE MAGE, BLINK (rollblink): no roll: she is gone and there, 3.5 tiles on, at once; a cyan ring where she left and where she
##       comes; nothing touches her for 0.25 s.
##     THE WARLOCK, SHADOW ROLL (rollshadow): every enemy he rolls through is Cursed (as his slow attack curses, 60%).
##     THE TINKERER, PARTING GIFT (rollbomb): a bomb left where the roll began, bursting 0.7 s later within 1.6 tiles for 100% of her
##       tap's hit (its words).
##     THE BRAWLER, SHOULDER ROLL (rollshoulder): every enemy he rolls through is struck for 40% of his tap's hit, thrown 1.2 tiles
##       aside and Staggered (a boss is struck only).
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const Words := preload("res://scripts/words.gd")

## THE ROLL IS FREE (free_roll.gd, which extends this): on with SWIPE_HOLD_ALL (aimed.gd), `--freeroll=0` off for a run, `=1` on; main.gd. Off, all of this stays as it is.
static var FREE: bool:
	get:
		return BigTalents.FreeWords.ON
	set(v):
		BigTalents.FreeWords.ON = v
		# (the tables read already: their words behind as they read with it; read later, words.gd data lays them)
		if not Words._data.is_empty():
			BigTalents.FreeWords.lay_words(Words._data["words"])


## The roll a hero carries (hero.gd, made the first time it is wanted).
static func of(hero):
	return (load("res://scripts/free_roll.gd") if FREE else load("res://scripts/roll.gd")).new(hero)


const ROLL := {"range": 3.0, "secs": 0.3, "safe": 0.22, "cooldown": 1.5}
const WANT_FOR := 0.15
const TURNED := {
	"rollthrust": {"range": 3.5, "secs": 0.22, "dmg": 1.2, "reach": 0.7},
	"rolltumble": {"dmg": 1.0, "reach": 8.0},
	"rollblink": {"range": 3.5, "safe": 0.25, "secs": 0.14},
	"rollshadow": {"reach": 0.9, "share": 0.6},
	"rollbomb": {"fuse": 0.7, "r": 1.6, "dmg": 1.0},
	"rollshoulder": {"reach": 0.85, "far": 1.2, "dmg": 0.4},
}
## (the after-images: one every GHOST_EVERY s, each fading over GHOST_LIFE)
## (A HERO'S OWN ROLL, his pictures' list called `roll` (baked_hero.gd named): it lasts the roll and UP seconds more, in which he comes up out of it; he may walk
## or strike out of those)
const UP := 0.12
const GHOST_EVERY := 0.045
const GHOST_LIFE := 0.22
const PUFF_LIFE := 0.3
const CYAN := Color("#7af8f0")

var h
## (its wait, and its whole length for the HUD; a swipe kept a moment: {at, t})
var cd := 0.0
var full: float = ROLL["cooldown"]
var want := {}
## (the roll going on: {kind, from, to, t, dur, safe, dir, hit: [], struck}; {} none)
var mv := {}
## (for the checks: how many rolls, and the kind of the last)
var rolls := 0
var last_kind := ""
var last_from := Vector2.ZERO
var last_to := Vector2.ZERO
## (what is drawn with him: after-images {world, tex, off, scale, age, flip}; rings {world, age}; bombs {world, t, fuse})
var ghosts: Array = []
var rings: Array = []
## (dust kicked up where the roll leaves the ground and where he comes up: {world, age}, a few motes spreading low and fading)
var puffs: Array = []
var bombs: Array = []
var _ghost_in := 0.0
var _up_t := -1.0
## (what a talent does on a roll only every so often, when last: big_talents.gd every)
var used := {}
const BigTalents := preload("res://scripts/big_talents.gd")
var fx: Node2D


func _init(hero) -> void:
	h = hero


## Whether he is rolling now.
func active() -> bool:
	return not mv.is_empty()


## (in it at all: free_roll.gd, the getting up with it)
func busy() -> bool:
	return active()


## (what a talent has turned it into: free_roll.gd)
func bigger() -> bool:
	return false


## (ROLL THROUGH A HIT, free_roll.gd)
func saves(_who) -> bool:
	return false


## What is on its way back, 0 to 1 each: a thin ring under his feet.
func ring_now() -> Array:
	return [readiness()] if readiness() < 1.0 and not no_rings() else []


## (THE SIX NEW HEROES, in their own pictures: no hoop under them; the roll's button by the big move's shows the same wait: hud.gd _roll_mark)
## (a film with nothing laid over it: film_hero.gd)
static var bare := false

func no_rings() -> bool:
	return bare or h.kit != null and h.kit.has_method("quiet") and h.kit.own()


## The talent that turns his roll, or "" for the plain one (only a stone of his own class's tree: talents.gd ROLL_TWIGS).
func turned() -> String:
	# (THE SIX NEW HEROES: their own stone, heroes/six_kit.gd roll_kind)
	if h.kit != null and h.kit.has_method("roll_kind"):
		return h.kit.roll_kind()
	for id in TURNED:
		if h.has(id):
			return id
	return ""


## (HIS TRY SWITCH turned, main.gd set_swipehold) All of it gone at once: no roll going, nothing of its look left, its wait over.
func stop() -> void:
	mv = {}
	want = {}
	_up_t = -1.0
	cd = 0.0
	ghosts = []
	rings = []
	puffs = []
	bombs = []
	_ghost_in = 0.0
	if fx != null:
		fx.queue_redraw()


## Whether he is seen in it: rolling, or coming up out of it.
func showing() -> bool:
	return active() or _up_t >= 0.0


## The file of his painted roll (painted_moves.gd); null none.
func painted():
	return h.painted.with("roll") if h.Painted.ON else null


## His own roll's list, by its name; -1 none.
func own_list() -> int:
	var p = painted()
	if p != null:
		return p.named("roll")
	var n: int = h.art.named("roll")
	return n if n >= 0 or not h.arts.has("dungeon") else h.arts["dungeon"].named("roll")


## Ready (0 to 1), for the HUD.
func readiness() -> float:
	return 1.0 - cd / maxf(0.01, full)


## A step of it (hero.gd _process, with the switch on, before his moves): its wait; a swipe asked for (`h.auto_roll`); the roll going
## on. True while he rolls, all he does.
func step(dt: float, way: Vector2, hooked: bool) -> bool:
	cd = maxf(0.0, cd - dt * h.cd_pace())
	_age(dt)
	if _up_t >= 0.0:
		_up_t += dt
		if _up_t >= UP and h.Painted.ON:
			h.painted.rolled()
		if _up_t >= UP or way != Vector2.ZERO or h._act != "" or (h.kit != null and not h.kit.attack.is_empty()):
			_up_t = -1.0
	if h.auto_roll != Vector2.INF:
		want = {"at": h.auto_roll, "t": WANT_FOR}
		h.auto_roll = Vector2.INF
	if not mv.is_empty():
		_advance(dt)
		return not mv.is_empty()
	if want.is_empty():
		return false
	want["t"] = float(want["t"]) - dt
	if float(want["t"]) < 0.0:
		want = {}
		return false
	if not h.alive or h.scene_pace > 0.0 or hooked or not _can():
		return false
	var at: Vector2 = want["at"]
	want = {}
	_begin(at, way)
	return not mv.is_empty()


func _can() -> bool:
	if cd > 0.0 or h._riding:
		return false
	if h.kit != null:
		return not h.kit.roll_busy()
	return h._act != "lunge"


## Along the floor from `from` the way `dir`, `far` tiles at most, stopped by the first wall (as the Ranger's roll is: ranger.gd).
func _end_of(from: Vector2, dir: Vector2, far: float) -> Vector2:
	var end := from
	var go := 0.0
	while go + 0.15 <= far + 0.001:
		var n: Vector2 = end + dir * 0.15
		if not h._clear(n.x, n.y):
			break
		end = n
		go += 0.15
	return end


func _begin(at: Vector2, way: Vector2) -> void:
	var kind := turned()
	var dir: Vector2 = at - h.world
	if dir.length() < 0.05:
		dir = way if way != Vector2.ZERO else h.face
	dir = dir.normalized()
	_break_off()
	h._turn(dir)
	var T: Dictionary = TURNED.get(kind, {})
	var far: float = float(T.get("range", ROLL["range"]))
	var from: Vector2 = h.world
	var to := _end_of(from, dir, far)
	cd = float(ROLL["cooldown"]) * BigTalents.roll_wait(h)
	full = cd
	rolls += 1
	last_kind = kind
	last_from = from
	last_to = to
	mv = {"kind": kind, "from": from, "to": to, "t": 0.0, "dur": float(T.get("secs", ROLL["secs"])), "safe": float(T.get("safe", ROLL["safe"])),
		"dir": dir, "hit": [], "struck": false}
	BigTalents.rolled(self, from, dir)
	_ghost_in = 0.0
	h._tell({"t": "roll", "x": from.x, "y": from.y, "dx": dir.x, "dy": dir.y, "kind": kind})
	_sounds_and_leaves(kind, from, to, T)
	if h.kit != null and h.kit.has_method("roll_begins"):
		h.kit.roll_begins(mv)
		last_to = mv["to"]
	_safe()
	_dust(from)


## What is heard as it begins, and what it leaves there.
func _sounds_and_leaves(kind: String, from: Vector2, to: Vector2, T: Dictionary) -> void:
	match kind:
		"rollblink":
			h.sfx.play("warp", -6.0)
			rings.append({"world": from, "age": 0.0})
			h.world = to
			rings.append({"world": to, "age": 0.0})
		"rollthrust":
			h.sfx.play("dodge", -4.0)
			h.sfx.play("swing", -6.0)
		"rollbomb":
			h.sfx.play_new("roll_tumble", -2.0, "dodge", -4.0)
			# (THE TINKERER A TURRET HERO, heroes/tinkerer_turrets.gd, on: a turret there)
			if h.kit != null and h.kit.get("TK") != null and h.kit.TK.TINK_TURRETS:
				h.kit.drop_turret(from)
			else:
				bombs.append({"world": from, "t": 0.0, "fuse": float(T["fuse"])})
		_:
			# (the dodge's whoosh till the new sound batch, sfx.gd NEW_SOUNDS: a body tumbling over the floor)
			var own_: String = h.kit.rolls_with() if h.kit != null and h.kit.has_method("rolls_with") else ""
			if own_ != "":
				h.sfx.play(own_, 0.0)
			else:
				h.sfx.play_new("roll_tumble", -2.0, "dodge", -4.0)


## What a roll breaks off: the attack he is making (as his swipe move breaks it off: hero.gd _begin_lunge, kit.gd _pay_evasive).
func _break_off() -> void:
	if h.kit != null:
		h.kit.roll_breaks()
		return
	if h._act == "strike" and not h._landed:
		h._last_swing = -10.0
	if h._act == "whirl" and not h._landed and h._spun >= 0.0:
		h._end_channel(true)
	h._end_act()
	h._combo_next = false


func _safe() -> void:
	var left: float = float(mv["safe"]) - float(mv["t"])
	if left > 0.0 and h.move_safe():
		h._invuln = maxf(h._invuln, left)


func _advance(dt: float) -> void:
	mv["t"] = float(mv["t"]) + dt
	var k := clampf(float(mv["t"]) / float(mv["dur"]), 0.0, 1.0)
	var kind: String = mv["kind"]
	if kind != "rollblink":
		# (quick at first, slowing to its end)
		var e := 1.0 - (1.0 - k) * (1.0 - k)
		h.world = (mv["from"] as Vector2).lerp(mv["to"], e)
	_safe()
	_ghost_in -= dt
	if _ghost_in <= 0.0 and kind != "rollblink":
		_ghost_in = GHOST_EVERY
		_keep_ghost()
	BigTalents.rolling(self)
	match kind:
		"rollthrust":
			_thrust()
		"rollshadow":
			_through(func(m) -> void: _curse(m))
		"rollshoulder":
			_through(func(m) -> void: _shoulder(m))
	if h.kit != null and h.kit.has_method("roll_goes"):
		h.kit.roll_goes(mv, dt)
	if k >= 1.0 or mv.is_empty():
		_land()


func _land() -> void:
	if mv.is_empty():
		return
	var kind: String = mv["kind"]
	var done := mv
	BigTalents.came_up(self, mv["from"], h.world)
	mv = {}
	if own_list() >= 0 and kind in ["", "rolltumble", "rollshadow", "rollbomb", "rollshoulder"]:
		_up_t = 0.0
	if h.kit != null:
		h.kit._anim_t = 0.0
		if h.kit.has_method("roll_ends"):
			h.kit.rolled()
			h.kit.roll_ends(done)
	_dust(h.world)
	if kind == "rolltumble":
		_tumble_shot()


# --- what a talent turns it into ---

func _foes() -> Array:
	return h.monsters.list if h.monsters != null else []


func _hittable(m) -> bool:
	return h.monsters != null and is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and not h.monsters.shut_in(m)


## Each enemy he passes within its reach, once (Shadow Roll, Shoulder Roll).
func _through(fn: Callable) -> void:
	var reach: float = float(TURNED[mv["kind"]]["reach"])
	for m in _foes():
		if not _hittable(m) or (mv["hit"] as Array).has(m):
			continue
		if m.world.distance_to(h.world) <= reach + m.r:
			(mv["hit"] as Array).append(m)
			fn.call(m)


## RUNNING THRUST: the first enemy before him within its reach run through, and he stops there.
func _thrust() -> void:
	if mv["struck"]:
		return
	var T: Dictionary = TURNED["rollthrust"]
	var dir: Vector2 = mv["dir"]
	var best = null
	var bd := INF
	for m in _foes():
		if not _hittable(m):
			continue
		var to: Vector2 = m.world - h.world
		if to.length() > float(T["reach"]) + m.r + 0.3 or to.dot(dir) < -0.1:
			continue
		if to.length() < bd:
			bd = to.length()
			best = m
	if best == null:
		return
	mv["struck"] = true
	var way: Vector2 = dir
	h._tell({"t": "swing", "x": h.world.x, "y": h.world.y, "dx": way.x, "dy": way.y, "reach": float(T["reach"]) + 0.6, "el": h.loadout.r(0)["element"], "words": h.loadout.wfronts(0), "n": 0, "echo": false})
	h.hit_monster(best, 0, _thrust_dmg(), false)
	h._landed_on(0)
	h.sfx.play("hit", -2.0)
	h._shake = maxf(h._shake, 0.1)
	# (he stops at it)
	mv["to"] = h.world
	mv["from"] = h.world
	mv["t"] = maxf(float(mv["t"]), float(mv["dur"]) * 0.85)


func _thrust_dmg() -> float:
	return float(TURNED["rollthrust"]["dmg"])


func _curse(m) -> void:
	var T: Dictionary = TURNED["rollshadow"]
	if h.kit != null and h.kit.has_method("_curse_one"):
		h.kit._curse_one(m, h.avg_hit(1, float(T["share"])))


func _shoulder(m) -> void:
	var T: Dictionary = TURNED["rollshoulder"]
	h.hit_monster(m, 0, float(T["dmg"]), false)
	if not m.dead and not m.boss:
		# (aside: away from his line, to the side it stands on)
		var dir: Vector2 = mv["dir"]
		var side := Vector2(-dir.y, dir.x)
		if (m.world - h.world).dot(side) < 0.0:
			side = -side
		m.throw_from(m.world - side, float(T["far"]))
		m.stagger_from(h.world)
	h.sfx.play("hit", -4.0)


## TUMBLE SHOT: his tap's arrow at the nearest enemy awake within reach and in sight.
func _tumble_shot() -> void:
	var T: Dictionary = TURNED["rolltumble"]
	var best = null
	var bd: float = float(T["reach"])
	for m in _foes():
		if not _hittable(m) or not h.monsters.friend_hurts(m):
			continue
		var d: float = m.world.distance_to(h.world)
		if d <= bd and h.monsters.friend_sees(h.world, m):
			bd = d
			best = m
	if best == null or h.kit == null:
		return
	h._turn((best.world - h.world).normalized())
	h.kit._deliver(0, h.world, best.world, float(T["dmg"]), true)


func _bomb_burst(at: Vector2) -> void:
	var T: Dictionary = TURNED["rollbomb"]
	h.sfx.play("explode", -4.0)
	h._blast(0, at, float(T["r"]), float(T["dmg"]), "land", false, -4.0)


# --- its look ---

func _age(dt: float) -> void:
	for g in ghosts:
		g["age"] = float(g["age"]) + dt
	ghosts = ghosts.filter(func(g): return float(g["age"]) < GHOST_LIFE)
	for r in rings:
		r["age"] = float(r["age"]) + dt
	rings = rings.filter(func(r): return float(r["age"]) < 0.35)
	for p in puffs:
		p["age"] = float(p["age"]) + dt
	puffs = puffs.filter(func(p): return float(p["age"]) < PUFF_LIFE)
	for b in bombs:
		b["t"] = float(b["t"]) + dt
		if float(b["t"]) >= float(b["fuse"]) and not b.has("gone"):
			b["gone"] = true
			_bomb_burst(b["world"])
	bombs = bombs.filter(func(b): return not b.has("gone"))
	if fx != null:
		fx.queue_redraw()


func _keep_ghost() -> void:
	var s: Sprite2D = h._sprite
	if s == null or s.texture == null:
		return
	ghosts.append({"world": h.world, "lift": h._lift, "tex": s.texture, "off": s.offset, "scale": s.scale, "age": 0.0})
	if not h.layer.is_empty():
		ghosts.append(ghosts[-1].merged({"tex": h.layer["tex"], "off": h.layer["offset"]}, true))


func _dust(at: Vector2) -> void:
	puffs.append({"world": at, "age": 0.0})


## [list, frame, squash x, squash y, alpha] he is seen in while he rolls (hero.gd _show), or [] for his own.
func look(side: int) -> Array:
	var own := own_list()
	if mv.is_empty() and (_up_t < 0.0 or own < 0):
		return []
	var on: float = float(mv.get("dur", ROLL["secs"]))
	var k := clampf(float(mv["t"]) / on, 0.0, 1.0) if not mv.is_empty() else 1.0
	var kind: String = mv.get("kind", "")
	if kind == "rollblink":
		# (gone and there: she comes in out of nothing)
		return [0, 0, 1.0, 1.0, clampf(k * 1.4, 0.15, 1.0)]
	if kind == "rollthrust":
		var n: int = h.art.count(side, 14)
		if n > 0:
			return [14, mini(n - 1, int(k * minf(n - 1, 16))), 1.0, 1.0, 1.0]
	var p = painted()
	if p != null:
		var np: int = p.count(h._side, own)
		return [own, mini(np - 1, int((k * on + maxf(0.0, _up_t)) / (on + UP) * np)), 1.0, 1.0, 1.0, true]
	if own >= 0:
		var no: int = h._town_moves(side, own).count(side, own)
		return [own, mini(no - 1, int((k * on + maxf(0.0, _up_t)) / (on + UP) * no)), 1.0, 1.0, 1.0]
	# (the Ranger in his own roll's pictures; anyone else his run played fast, low to the floor)
	if h.cls == "ranger" and h.art.count(side, 40) > 0:
		var nr: int = h.art.count(side, 40)
		return [40, mini(nr - 1, int(k * nr)), 1.0, 1.0, 1.0]
	var nw: int = h.art.count(side, 2)
	var sq := sin(k * PI)
	return [2, int(float(mv["t"]) * 30.0 * 2.5) % maxi(1, nw), 1.0 + 0.08 * sq, 1.0 - 0.16 * sq, 1.0]


## The node that draws what goes with it, under his picture (hero.gd: made once, the first time).
func make_fx() -> Node2D:
	if fx == null:
		fx = _Fx.new()
		fx.r = self
		h.add_child(fx)
		h.move_child(fx, 0)
	return fx


class _Fx extends Node2D:
	var r

	func _draw() -> void:
		var h = r.h
		var here: Vector2 = h.position
		for g in r.ghosts:
			var a := 0.42 * (1.0 - float(g["age"]) / GHOST_LIFE)
			var at: Vector2 = Iso.to_screen(g["world"].x, g["world"].y) - here + Vector2(0, -float(g["lift"]))
			draw_set_transform(at, 0.0, g["scale"])
			Ink.among(self, g["tex"], &"roll")
			draw_texture(g["tex"], g["off"], Color(CYAN.r, CYAN.g, CYAN.b, a))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		# (ITS WAIT: a thin cyan ring under his feet filling round as the roll comes back, gone once it is ready; nothing on the HUD)
		var back: Array = r.ring_now()
		# (a bare film shows no waits: bare_film.gd)
		if not back.is_empty() and not preload("res://scripts/bare_film.gd").ON and r.mv.is_empty() and h.alive:
			draw_set_transform(Vector2(0, -float(h._lift)), 0.0, Vector2(1.0, 0.5))
			for i in back.size():
				var rad := 22.0 + 6.0 * i
				draw_arc(Vector2.ZERO, rad, 0.0, TAU, 48, Color(0.04, 0.04, 0.1, 0.45), 4.0)
				draw_arc(Vector2.ZERO, rad, -PI / 2.0, -PI / 2.0 + TAU * float(back[i]), 48, Color(CYAN.r, CYAN.g, CYAN.b, 0.8), 2.0)
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		# (the dust: eight motes of the floor's own grey-brown, spreading low round the spot and fading)
		for p in r.puffs:
			var k: float = float(p["age"]) / PUFF_LIFE
			var at: Vector2 = Iso.to_screen(p["world"].x, p["world"].y) - here
			for i in 8:
				var ang := TAU * float(i) / 8.0 + 0.4
				var d := 6.0 + 16.0 * k
				var q := at + Vector2(cos(ang) * d, sin(ang) * d * 0.5 - 3.0 * k * (1.0 + float(i % 3)))
				var sz := 3.0 - 1.5 * k
				draw_rect(Rect2(q - Vector2(sz, sz) * 0.5, Vector2(sz, sz)), Color(0.62, 0.58, 0.52, 0.7 * (1.0 - k)))
		for q in r.rings:
			var k: float = float(q["age"]) / 0.35
			var at: Vector2 = Iso.to_screen(q["world"].x, q["world"].y) - here
			var rad := 10.0 + 34.0 * k
			draw_set_transform(at, 0.0, Vector2(1.0, 0.5))
			draw_arc(Vector2.ZERO, rad, 0.0, TAU, 40, Color(CYAN.r, CYAN.g, CYAN.b, 0.9 * (1.0 - k)), 4.0)
			draw_arc(Vector2.ZERO, rad * 0.6, 0.0, TAU, 32, Color(1, 1, 1, 0.6 * (1.0 - k)), 2.0)
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		for b in r.bombs:
			var at: Vector2 = Iso.to_screen(b["world"].x, b["world"].y) - here
			var k: float = float(b["t"]) / float(b["fuse"])
			draw_set_transform(at, 0.0, Vector2(1.0, 0.5))
			draw_circle(Vector2(0, 6), 12.0, Color(0, 0, 0, 0.35))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			draw_circle(at + Vector2(0, -8), 9.0, Color("#1c1a24"))
			draw_circle(at + Vector2(-3, -11), 3.0, Color("#4a4658"))
			draw_rect(Rect2(at + Vector2(-1, -22), Vector2(2, 6)), Color("#8a6a3a"))
			var blink: bool = int(k * (6.0 + 14.0 * k)) % 2 == 0
			# (its spark a friend's cyan: what glows on a friend is cyan)
			draw_circle(at + Vector2(0, -23), 3.0 if blink else 2.0, Color.WHITE if blink else CYAN)
