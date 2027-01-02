## WHAT EVERY BIG MOVE SHARES (swipe and hold: aimed.gd; how to write one: docs/audit/2026-12-24/swipe-hold/HOW.md). A hero's own is
## heroes/big/<key>.gd: a table MOVE of what differs from DEF below, and the few functions under HIS OWN that it needs. This does the rest: the hold, the three
## steps, the aim and its one cyan line or ring on the floor, his turning and his walk, his pictures, a stun that breaks it, its wait and its cost.
##   A CHARGE:  "hold" (big_in, then big_1, 2, 3 by the step) -> let go -> "go" (big_go, over MOVE.go seconds) -> "end" (big_end; MOVE.still seconds of it he
##              stands, the rest he may walk off). It is spent as it is let go.
##   A CHANNEL: "hold" (big_in, then big_on round and round; pour() each frame) -> lifted, or MOVE.longest over -> "end" (big_end). Its wait begins as it ends.
extends RefCounted

const Aimed := preload("res://scripts/aimed.gd")
const Iso := preload("res://scripts/iso.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Ink := preload("res://scripts/ink.gd")
const BigKit := preload("res://scripts/big_kit.gd")

## Every entry, and what it is when MOVE says nothing. [a, b, c, d]: before the first step, and at the first, the second, the third; a number: all the same.
const DEF := {
	"name": "", "verb": "", "icon": "",
	"text": "", "hit": 1.0,  # its card, and its hardest hit as a share of his tap (what the bag says a hit of it does: aimed.gd install)
	"kind": "charge",  # or "channel"
	"least": 0.0,  # (a channel: let go sooner than this, it still goes on till then: the Bull Rush, never spent for nothing)
	"steps": Aimed.STEPS, "longest": Aimed.LONGEST,
	"mark": "line",  # the ONE thing on the floor: "line" (from his feet as far as it reaches), "ring" (where it comes down), "" none
	"reach": 6.0,  # tiles
	"r": 1.5,  # the ring's radius, tiles
	"place": false,  # true: the thumb says how far off too, from `near` to `reach`; false: always at `reach`
	"near": 1.0, "first": 0.6,  # (nearest it can be put; where it lies till the thumb has said, a share of the reach)
	"walls": true,  # the line or the ring stops at the first wall
	"walk": 0.0,  # how fast he walks while he holds it, a share of his pace; 0: he stands
	"walk_go": 0.0,  # the same while it goes
	"turn": 9.0,  # how fast he turns to the thumb, radians a second
	"braced": false,  # nothing knocks him back while he holds it
	"go": 0.0, "still": 0.0, "safe": false,  # seconds of the blow, seconds he stands after it; whether nothing touches him in the blow
	"end_walks": false,  # true: big_end is seen to its end even while he walks
	"cooldown": 15.0,
	"mana": 14.0, "mana_sec": 0.0,  # (only while mana is what limits the moves, hero.gd by_mana: it is not today); a channel's own is a second
	"onehand": 2,  # ONE HAND, the thumb already lifted: a charge goes by itself at this step
	"group": "",  # a file of pictures of its own: assets/heroes/<group>.json
	"pics": {},  # stand-ins: {"big_in": {"list": 42, "from": 0, "to": -1, "fps": 30, "own": true}}, see list_of
	"stride": 2.0,  # big_walk: how many tiles one round of it goes
	"cast": "melee",  # what his words are told it is (hero.gd _cast)
	"sound_in": ["", 0.0], "sound_step": ["hit", -12.0], "sound_go": ["", 0.0],
	"leaves": [],  # (THE ROLL IS FREE) a move with no blow of its own on the floor: where what the words behind it leave is left ("him", "ahead", "spot"), and its share of a tap
}
const GHOST_EVERY := 0.035
const GHOST_LIFE := 0.26

var h
var key := ""
var D := {}
## ("" nothing, "hold", "go", "end"; how long in it; the charge's step; his aim, and how far off it lies)
var st := ""
var t := 0.0
var steps := 0
var dir := Vector2(1, 0)
var far := 0.0
## (big_end's pictures, how long since they began; -1 none)
var end_t := -1.0
var _flash := 9.0
var _go_for := 0.0
var _art := {}
## (his walk in it: how far he has gone, backwards less; where he stood; how long since he went)
var walked := 0.0
var _was := Vector2.INF
var _still := 99.0
var fx: Node2D
## (what it throws and leaves, out of the attack kit: big_kit.gd)
var parts := BigKit.new()
## (after-images of him, in a friend's cyan: ghost())
var ghosts: Array = []
var _ghost_t := 0.0
## (for the checks: how many, the last's step)
var made := 0
var last_step := -1
var paid := 0.0


func _init(hero) -> void:
	h = hero
	_fresh()
	setup()


func _fresh() -> void:
	D = DEF.duplicate()
	D.merge(Aimed.table(get_script()), true)
	# (THE PAINTED MOVES on and his among them: what his file says for them)
	if h != null and h.Painted.ON and h.painted.with("big_in") != null:
		var own := {}
		var sc: Script = get_script()
		while sc != null:
			for w in ["PAINTED_OWN", "PAINTED"]:
				if sc.get_script_constant_map().has(w):
					own.merge(sc.get_script_constant_map()[w])
			sc = sc.get_base_script()
		D.merge(own, true)


# =====================================================================================================================
# HIS OWN: what a hero's file writes over; every one may be left out

## Once, as it is made.
func setup() -> void:
	pass


## The hold begun.
func began() -> void:
	pass


## A charge's step reached (1 to 3), its flash and its tick already made.
func stepped(_n: int) -> void:
	pass


## Each frame it is held, a charge or a channel.
func holding(_dt: float) -> void:
	pass


## A channel, each frame it pours.
func pour(_dt: float) -> void:
	pass


## Let go at step `n` (0: before the first). `at`: the spot aimed at. With "go" 0 this is all of it.
func go(_n: int, _at: Vector2) -> void:
	pass


## A charge let go of, asked before it goes: true, and he has to stop and plant himself first (`st` "plant", his file's own doing); then planted() each frame till it is true.
func plants() -> bool:
	return false


func planted(_dt: float) -> bool:
	return true


## Each frame of the blow, `k` 0 to 1.
func going(_dt: float, _k: float) -> void:
	pass


## The blow over.
func landed(_n: int) -> void:
	pass


## A channel over (lifted, its time up, no mana), or anything broken off by a stun.
func ended(_broken: bool) -> void:
	pass


## A talent that changes D (asked each time it begins, D being the table's own again).
func turned() -> void:
	pass


## Each frame, whatever he does: what it has left lying or flying.
func age(_dt: float) -> void:
	pass


## Drawn on the floor under him, over the mark; `here`: his own place on the screen (Iso.to_screen of a spot, less this).
func draw_more(_c: CanvasItem, _here: Vector2) -> void:
	pass


## The same, over the figures and over the dark: what flies.
func draw_over(_c: CanvasItem, _here: Vector2) -> void:
	pass


## The place left, he fallen, the switch turned: what it has left lying or flying is gone.
func forget() -> void:
	pass


# =====================================================================================================================
# WHAT THE GAME ASKS

## Whether it holds him now.
func active() -> bool:
	return st != ""


func held() -> bool:
	return st == "hold"


## Whether nothing knocks him back now (hero.gd knock).
func braced() -> bool:
	return st == "go" or (st == "hold" and bool(D["braced"]))


## How fast he may walk now, a share of his pace; 0: he stands, it is all he does.
func walk() -> float:
	return float(D["walk"]) if st == "hold" else (float(D["walk_go"]) if st == "go" else 0.0)


## A number of D by the step.
func by(what: String, n: int = steps) -> float:
	var v = D[what]
	return float(v[clampi(n, 0, v.size() - 1)]) if v is Array else float(v)


func stop() -> void:
	st = ""
	end_t = -1.0
	ghosts = []
	parts.clear()
	forget()
	if fx != null:
		fx.queue_redraw()


## Held, and called off (hero.gd hands_off): as if never begun; one that pours (a channel) ends as if let go.
func call_off() -> void:
	if st == "hold" and str(D["kind"]) == "channel":
		_close()
	elif st == "hold" or st == "plant":
		st = ""
		ended(true)


## A frame of it (hero.gd _process, before his own moves). True while it is all he does.
func step(dt: float, hooked: bool, way: Vector2) -> bool:
	_flash += dt
	_ghost_t -= dt
	for g in ghosts:
		g["age"] = float(g["age"]) + dt
	ghosts = ghosts.filter(func(g): return float(g["age"]) < GHOST_LIFE)
	age(dt)
	parts.tick(dt)
	if fx != null:
		fx.queue_redraw()
	var hold = h.aim_hold
	if end_t >= 0.0:
		end_t += dt
		if st == "" and ((way != Vector2.ZERO and not bool(D["end_walks"])) or _busy()):
			end_t = -1.0
	if st == "" and hold.began:
		hold.began = false
		if _can(hooked):
			_begin(hold)
	match st:
		"hold":
			t += dt
			_gone()
			if hooked or not h.alive or h.frozen_t > 0.0:
				# (a stun breaks it, and spends it)
				_spend()
				st = ""
				ended(true)
				return false
			_aim(hold, dt)
			if str(D["kind"]) == "channel":
				_channel(dt)
				if st != "hold":
					return st != ""
			else:
				var n: int = Aimed.step_of(t, D["steps"])
				if n > steps:
					steps = n
					_flash = 0.0
					_sound("sound_step", 2.0 * n)
					h._tell({"t": "aimed", "what": "step", "n": n})
					stepped(n)
				if hold.src == "onehand" and steps >= int(D["onehand"]):
					hold.let_go()
			holding(dt)
			if (not hold.held and t >= float(D["least"])) or t >= float(D["longest"]):
				if str(D["kind"]) == "channel":
					_close()
				elif not plants():
					_let_go()
				return st != ""
			return float(D["walk"]) <= 0.0
		"plant":
			# (let go of as he walked: he stops, turns to his aim and plants himself; then as ever)
			t += dt
			if hooked or not h.alive or h.frozen_t > 0.0:
				_spend()
				st = ""
				ended(true)
				return false
			if planted(dt):
				_let_go()
			return st != ""
		"go":
			t += dt
			if bool(D["safe"]) and h.move_safe():
				h._invuln = maxf(h._invuln, 0.05)
			var k := clampf(t / maxf(0.001, _go_for), 0.0, 1.0)
			going(dt, k)
			if k >= 1.0 and st == "go":
				landed(last_step)
				_to_end()
			return st != "" and walk() <= 0.0
		"end":
			t += dt
			if t >= float(D["still"]) or not h.alive:
				st = ""
				return false
			return true
	return false


func _busy() -> bool:
	return h._act != "" if h.kit == null else (not h.kit.attack.is_empty() or h.kit.roll_busy())


func _can(hooked: bool) -> bool:
	if not h.alive or h.scene_pace > 0.0 or hooked or h._riding or not h.move_open(2):
		return false
	if h.kit == null:
		if h._act == "lunge" or h._lunge_cd > 0.0:
			return false
	elif h.kit.charges[2] < 1 or h.kit.roll_busy():
		return false
	if h.by_mana() and h.mana < _cost():
		h.no_mana()
		return false
	return true


func _cost() -> float:
	return float(D["mana_sec"]) if float(D["mana_sec"]) > 0.0 else float(D["mana"])


func _pay(n: float) -> void:
	paid += n
	if h.by_mana():
		h.mana = maxf(0.0, h.mana - n)


## Its wait begun: from when it is let go, or ends.
func _wait(secs: float) -> void:
	if h.kit == null:
		h._lunge_cd = secs
		h._lunge_full = float(D["cooldown"])
	else:
		h.kit.charges[2] = 0
		h.kit.cd[2] = secs
		h.kit.full[2] = float(D["cooldown"])


## (THE ROLL IS FREE: Spark behind, a third sooner, as his old swipe was: mh_surge.gd)
func _sooner() -> float:
	return h.last.high.surge.dodge_cd_k() if Aimed.FreeWords.on() else 1.0


func _spend() -> void:
	if float(D["mana_sec"]) <= 0.0:
		_pay(float(D["mana"]))
	_wait(float(D["cooldown"]) * _sooner())


func _begin(hold) -> void:
	# (what it breaks off: the attack he is making, as his swipe move always has: hero.gd _begin_lunge, kit.gd _pay_evasive)
	if h.kit != null:
		h.kit.roll_breaks()
	else:
		if h._act == "strike" and not h._landed:
			h._last_swing = -10.0
		if h._act == "whirl" and not h._landed and h._spun >= 0.0:
			h._end_channel(true)
		h._end_act()
		h._combo_next = false
		h._landing = false
	_fresh()
	turned()
	st = "hold"
	t = 0.0
	steps = 0
	end_t = -1.0
	paid = 0.0
	walked = 0.0
	_was = h.world
	_still = 99.0
	dir = hold.dir if hold.dir.length() > 0.001 else h.face
	h._turn(dir)
	far = _far_wanted(hold)
	_sound("sound_in")
	h._tell({"t": "aimed", "what": "begin", "key": key, "x": h.world.x, "y": h.world.y, "dx": dir.x, "dy": dir.y})
	if str(D["kind"]) == "channel":
		# (poured from the first: its use counted, its words told; not ready again till it has ended)
		_pay(_cost())
		_wait(9999.0)
		_used()
	began()


## What a use of the swipe's slot has always told and given (hero.gd _begin_lunge): counted, its words' look, what they give him.
func _used() -> void:
	made += 1
	h.uses[2] += 1
	h._cast(2, str(D["cast"]), h.world, dir)
	h._boons(2)
	h._time_word_sound(2)
	# (THE ROLL IS FREE: Surging behind, “On swipe and hold, release a Surge”, as his old swipe did where it began)
	if Aimed.FreeWords.on():
		h.last.dodge_surge(h.world)


func _let_go() -> void:
	var n := steps
	var at := spot()
	last_step = n
	_spend()
	h._turn(dir)
	_go_for = by("go", n)
	st = "go"
	t = 0.0
	_sound("sound_go", float(n))
	_used()
	h._tell({"t": "aimed", "what": "go", "key": key, "n": n, "x": h.world.x, "y": h.world.y, "tx": at.x, "ty": at.y})
	go(n, at)
	if _go_for <= 0.0 and st == "go":
		landed(n)
		_to_end()


func _to_end() -> void:
	if Aimed.FreeWords.on():
		h.last.high.surge.landed(h.world)
		if not (D["leaves"] as Array).is_empty():
			h._wake(2, ends_at(), 1.2, by_("leaves") * Aimed.of_tap(h))
	st = "end" if float(D["still"]) > 0.0 else ""
	t = 0.0
	end_t = 0.0


## (THE ROLL IS FREE) Where a move ends that has no blow of its own on the floor (D["leaves"]): there what the words behind it leave is left, once.
func ends_at() -> Vector2:
	match str(D["leaves"][0]):
		"spot":
			return spot()
		"ahead":
			return h.world + h.face * 0.8
	return h.world


func by_(what: String) -> float:
	var v = D[what][1]
	return float(v[clampi(last_step, 0, v.size() - 1)]) if v is Array else float(v)


func _channel(dt: float) -> void:
	if t > 1.0 and float(D["mana_sec"]) > 0.0:
		_pay(float(D["mana_sec"]) * dt)
		if h.by_mana() and h.mana <= 0.0:
			_close()
			return
	pour(dt)


func _close() -> void:
	last_step = steps
	_wait(float(D["cooldown"]) * _sooner())
	_to_end()
	h._tell({"t": "aimed", "what": "over", "key": key, "x": h.world.x, "y": h.world.y})
	ended(false)


## (for a move that ends itself: a charge into a wall)
func over() -> void:
	if st == "hold" and str(D["kind"]) == "channel":
		_close()


func _sound(what: String, more := 0.0) -> void:
	var s: Array = D[what]
	if str(s[0]) != "":
		h.sfx.play(str(s[0]), float(s[1]) + more)


# =====================================================================================================================
# THE AIM

func _aim(hold, dt: float) -> void:
	if hold.src != "":
		dir = hold.dir
	turn_to(dir, dt)
	far = lerpf(far, _far_wanted(hold), 1.0 - exp(-14.0 * dt))


func turn_to(want: Vector2, dt: float) -> void:
	var a: float = h.face.angle()
	var most: float = float(D["turn"]) * dt
	h._turn(Vector2.from_angle(a + clampf(wrapf(want.angle() - a, -PI, PI), -most, most)))


func _far_wanted(hold) -> float:
	var most := by("reach")
	if not bool(D["place"]):
		return most
	if hold.tiles >= 0.0:
		return clampf(hold.tiles, float(D["near"]), most)
	return lerpf(float(D["near"]), most, hold.share if hold.share >= 0.0 else float(D["first"]))


## Where it goes, let go now: along his aim, as far as it reaches or was put.
func spot() -> Vector2:
	return end_of(h.world, dir, _far_wanted(h.aim_hold))


## Along the floor from `from` the way `d`, `most` tiles, stopped by the first wall (if walls stop it).
func end_of(from: Vector2, d: Vector2, most: float) -> Vector2:
	if not bool(D["walls"]):
		return from + d * most
	var end := from
	var gone := 0.0
	while gone + 0.15 <= most + 0.001:
		var n: Vector2 = end + d * 0.15
		if not h._clear(n.x, n.y):
			break
		end = n
		gone += 0.15
	return end


# =====================================================================================================================
# WHAT IT STRIKES

func hittable(m) -> bool:
	return is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and not h.monsters.shut_in(m)


func foes() -> Array:
	return h.monsters.list.filter(hittable) if h.monsters != null else []


## One enemy struck for `k` of his tap's hit, with the words of the swipe's slot.
func strike(m, k: float, quiet := false) -> void:
	h.hit_monster(m, 2, k * float(h.loadout.r(2)["count_dmg"]) * Aimed.of_tap(h), quiet)


## Everything within `r` of `at` struck; whom.
func strike_round(at: Vector2, r: float, k: float, but: Array = []) -> Array:
	var out: Array = []
	for m in foes():
		if not but.has(m) and m.world.distance_to(at) <= r + m.r:
			strike(m, k, out.size() >= 3)
			out.append(m)
	if not out.is_empty():
		h._landed_on(2)
	return out


## Everything within `wide` of the stretch from `a` to `b` that `hit` does not hold yet; `hit` holds it after.
func along(a: Vector2, b: Vector2, wide: float, hit: Array) -> Array:
	var out: Array = []
	for m in foes():
		if not hit.has(m) and m.world.distance_to(Geometry2D.get_closest_point_to_segment(m.world, a, b)) <= wide + m.r:
			hit.append(m)
			out.append(m)
	return out


## The ring's radius at step `n`, with what his words make of an area.
func radius(n: int = steps) -> float:
	return by("r", n) * float(h.loadout.r(2)["size"])


## A BLOW ON THE FLOOR at `at`, `r` tiles round, `k` of his tap to everyone in it: struck, the things that stand there broken, his words' ground left; seen in the kit's own
## material (`el`; "": his words'), the floor torn along `on`. `big` 0 to 4: how much of it is seen. Whom it struck.
func blast(at: Vector2, r: float, k: float, on: Vector2, big: int, el := "") -> Array:
	var out := strike_round(at, r, k)
	h.city.pull_in(2, at, r, false)
	h._break_props(2, at, r)
	h._wake(2, at, r, k * Aimed.of_tap(h))
	var P = pile(el)
	if P.name == "hell" and el == "" and not h.cls in ["demon", "warlock"]:
		shatter_floor(at, r, on, big)
	elif big >= 3:
		P.erupt(at.x, at.y, r, big >= 4)
	else:
		P.blast(at.x, at.y, r, big >= 1)
		if big >= 1:
			shatter_floor(at, r, on, big - 1)
	return out


## A pile of the kit's (attack_pile.gd), of a material or a kind of damage; "": what the words of his swipe's slot make it.
func pile(el := ""):
	# (the attack kit on: of what his swipe's words or their meld are made of; nothing of theirs, his own cyan)
	if el == "" and h.fx != null and h.fx.kit.ON:
		var made: String = h.fx.kit.of_slot(2)
		return parts.pile(h.fx, made if made != "own" and not made.begins_with("page_") else "")
	return parts.pile(h.fx, el if el != "" else str(h.loadout.r(2)["element"]))


## The floor torn open and thrown up at `at`, `r` tiles round, along `on`: `big` 0 a crack, 1 to 4 more of it.
func shatter_floor(at: Vector2, r: float, on: Vector2, big: int) -> void:
	var P = pile()
	# (the attack kit on, a blow without a word: one plate of the floor's own stone broken, its slabs tipped, no cyan lines that read as lightning)
	if h.fx != null and h.fx.kit.ON and P.name == "hell" and not h.cls in ["demon", "warlock"]:
		P = parts.pile(h.fx, "stone")
		P.broken(at, r, big >= 2)
		if big > 1:
			P.slabs(at, 3 * big, on * 0.5, 120.0 + 50.0 * big, 6.0 + 1.5 * big)
		return
	P.crack(at - on * r * 0.8, at + on * r, 3.0 + 1.5 * big, 0.5 + 0.35 * big)
	if big >= 2:
		var side := on.orthogonal()
		P.crack(at - side * r * 0.9, at + side * r * 0.9, 2.0 + 1.2 * big, 0.5 + 0.35 * big)
	if big > 0:
		P.slabs(at, 3 + 4 * big, on * 0.5, 120.0 + 50.0 * big, 6.0 + 2.0 * big)


func stones(at: Vector2, many: int, way: Vector2, up: float, size: float) -> void:
	(parts.pile(h.fx, "stone") if h.fx != null and h.fx.kit.ON and pile().name == "hell" else pile()).slabs(at, many, way, up, size)


## His fire standing round a ring on the floor (asked every tenth of a second): a few flames at a time, each somewhere on it.
func burning_ring(at: Vector2, r: float) -> void:
	var P = pile("hell")
	for i in maxi(1, roundi(r * 2.4)):
		P.stand(at + Vector2.from_angle(randf() * TAU) * r * randf_range(0.93, 1.02), randf_range(0.26, 0.42), randf_range(0.3, 0.5))


## One of the kit's shots in flight, told each frame: `at` and `way` on the screen, `up` how high it is.
func flying(el: String, at: Vector2, way: Vector2, size: float, flown: float, up: float, id: int) -> void:
	pile(el).shot(at, way, size, flown, up, id)


## Slowed by a share `k` for as long as it is told so.
func slowed(m, k: float) -> void:
	if not m.boss:
		m.still_k = maxf(m.still_k, k) if m.still_t > 0.0 else k
		m.still_t = maxf(m.still_t, 0.2)


## How far he is down in the floor, 0 to 1 (hero.gd _show_big).
func sunk() -> float:
	return 0.0


# =====================================================================================================================
# HIS PICTURES

## THE LIST OF THAT NAME: {art, list, from, n, fps} or {}. First his own pictures, where they have it by name (the file's `names`: {"big_in": 44}); then the
## file `group`; then the stand-in `pics` says: `list` of `group` (or, `own`, of his own pictures), its pictures `from` to `to` (-1: the last), at `fps`.
func list_of(what: String) -> Dictionary:
	var fps: float = float((D["pics"].get(what, {}) as Dictionary).get("fps", 30.0))
	# (THE PAINTED MOVES: painted_moves.gd)
	var pa = h.painted.with(what) if h.Painted.ON else null
	if pa != null:
		return {"art": pa, "list": pa.named(what), "from": 0, "n": pa.count(h._side, pa.named(what)), "fps": h.painted.fps(pa, what)}
	var own: Array = [h.art] + ([h.arts["dungeon"]] if h.arts.has("dungeon") else [])
	for a in own + [group_art()]:
		if a != null and a.named(what) >= 0:
			var s := side_in(a)
			var n: int = a.count(s, a.named(what))
			if n > 0:
				return {"art": a, "list": a.named(what), "from": 0, "n": n, "fps": fps}
	var p: Dictionary = D["pics"].get(what, {})
	if p.is_empty():
		return {}
	for a in (own if bool(p.get("own", str(D["group"]) == "")) else [group_art()]):
		if a == null:
			continue
		var n: int = a.count(side_in(a), int(p["list"]))
		var from: int = mini(int(p.get("from", 0)), n - 1)
		var to: int = mini(int(p.get("to", -1)), n - 1) if int(p.get("to", -1)) >= 0 else n - 1
		if n > 0:
			return {"art": a, "list": int(p["list"]), "from": from, "n": to - from + 1, "fps": fps}
	return {}


func group_art() -> BakedHero:
	var g: String = str(D["group"])
	if g == "":
		return null
	# (painted anew as he is: tools/godot_bake_aimed.ts --anew)
	if {"warrior": BakedHero.Anew.ON or BakedHero.Moves.ON, "ranger": h.RANGER_ANEW, "mage": BakedHero.MAGE_ANEW}.get(h.cls, false) and preload("res://scripts/ink.gd").words_here("res://assets/heroes/%s-anew.json" % g):
		g += "-anew"
	if not _art.has(g):
		_art[g] = BakedHero.new("res://assets/heroes", g, "dungeon") if preload("res://scripts/ink.gd").words_here("res://assets/heroes/%s.json" % g) else null
	return _art[g]


## Which of a file's sides he is seen from: one of eight, or, in a file of two, his front or his back (turned over when he faces left).
func side_in(a) -> int:
	return h._side if a.sides() > 2 else (1 if h.face.x + h.face.y < -0.2 else 0)


## [list, picture, file] at `secs` into the list `what`: "once", held on its last; "loop"; "stretch", all of it over the share `k`. [] where there is none.
func pic(what: String, secs: float, how := "loop", k := 0.0) -> Array:
	var l := list_of(what)
	if l.is_empty():
		return []
	var n: int = l["n"]
	var i := int(secs * float(l["fps"]) + 0.001)
	match how:
		"loop":
			i = i % n
		"once":
			i = mini(i, n - 1)
		"stretch":
			i = mini(int(k * n), n - 1)
	return [l["list"], int(l["from"]) + i, l["art"]]


## Picture `i` of the list `what`.
func _at(what: String, i: int) -> Array:
	var l := list_of(what)
	return [] if l.is_empty() else [l["list"], int(l["from"]) + clampi(i, 0, int(l["n"]) - 1), l["art"]]


## The list `what` as he comes out of it: once, then over.
func _ending(what: String) -> Array:
	if end_t < 0.0:
		return []
	var l := list_of(what)
	if l.is_empty() or end_t * float(l["fps"]) >= int(l["n"]):
		end_t = -1.0
		return []
	return pic(what, end_t, "once")


func _first(names: Array, secs: float, how := "loop", k := 0.0) -> Array:
	for w in names:
		var p := pic(w, secs, how, k)
		if not p.is_empty():
			return p
	return []


## Whether he is going now (a moment's grace, so that a frame with no step does not stand him up).
func walking() -> bool:
	return st != "" and walk() > 0.0 and _still < 0.1


## The picture he is seen in (hero.gd _show): [list, picture, file], [] for his own.
func picture(_side: int) -> Array:
	var chan: bool = str(D["kind"]) == "channel"
	match st:
		"hold":
			if walking():
				var w := list_of("big_walk")
				if not w.is_empty():
					return [w["list"], int(w["from"]) + int(fposmod(walked / float(D["stride"]), 1.0) * int(w["n"])) % int(w["n"]), w["art"]]
			var li := list_of("big_in")
			var long: float = float(li["n"]) / float(li["fps"]) if not li.is_empty() else 0.0
			if t < long:
				return pic("big_in", t, "once")
			var s := maxi(1, steps)
			var p := _first(["big_on", "big_1"] if chan else ["big_%d" % s, "big_%d" % mini(2, s), "big_1", "big_on"], t - long)
			return p if not p.is_empty() else pic("big_in", 99.0, "once")
		"go":
			return _first(["big_go", "big_end"], t, "stretch", clampf(t / maxf(0.001, _go_for), 0.0, 0.999))
	if end_t >= 0.0:
		var le := list_of("big_end")
		if le.is_empty() or end_t * float(le["fps"]) >= int(le["n"]):
			end_t = -1.0
			return []
		return pic("big_end", end_t, "once")
	return []


## How brightly he glows as he gathers (0 to 1): a flash at each step, and a little more after each (hero.gd _show_glow).
func glow() -> float:
	if st != "hold" or str(D["kind"]) == "channel":
		return 0.0
	return clampf(0.08 * steps * (0.8 + 0.2 * sin(t * (10.0 + 6.0 * steps))) + 0.75 * maxf(0.0, 1.0 - _flash / 0.16), 0.0, 1.0)


func _gone() -> void:
	var d: Vector2 = h.world - (_was if _was != Vector2.INF else h.world)
	_was = h.world
	if d.length() < 0.004 or d.length() > 1.0:
		_still += h.get_process_delta_time()
		return
	_still = 0.0
	walked += d.length() * (-1.0 if d.dot(h.face) < -0.3 * d.length() else 1.0)


# =====================================================================================================================
# ON THE FLOOR: ONE thin cyan line or ring, exactly where it will go; a shade under it, so that it is seen on a pale floor too

func make_fx() -> void:
	if fx == null:
		fx = _Fx.new()
		fx.m = self
		h.add_child(fx)
		h.move_child(fx, 0)
		# (the mark once more over the dark, faint: far from his light it was only a dim blue)
		var over_dark := _Mark.new()
		over_dark.m = self
		over_dark.z_index = 53
		fx.add_child(over_dark)


func free_fx() -> void:
	if fx != null and is_instance_valid(fx):
		fx.queue_free()
	fx = null


static func ring_points(at: Vector2, r: float, here: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in 49:
		var a := TAU * i / 48.0
		out.append(Iso.to_screen(at.x + cos(a) * r, at.y + sin(a) * r) - here)
	return out


## Whether the mark on the floor is shown now.
func marked() -> bool:
	return true


func draw_mark(c: CanvasItem, here: Vector2, shade := true) -> void:
	if st != "hold" or str(D["mark"]) == "" or not marked():
		return
	var end := end_of(h.world, dir if str(D["kind"]) == "charge" else h.face, far)
	var pts := PackedVector2Array()
	if str(D["mark"]) == "ring":
		pts = ring_points(end, by("r"), here)
	else:
		pts = PackedVector2Array([Iso.to_screen(h.world.x, h.world.y) - here, Iso.to_screen(end.x, end.y) - here])
	var lit := maxf(0.0, 1.0 - _flash / 0.16)
	if shade:
		c.draw_polyline(pts, Color(0.02, 0.05, 0.09, 0.55), 6.0)
	c.draw_polyline(pts, Color(Aimed.CYAN.lerp(Color.WHITE, 0.7 * lit), 1.0 if shade else 0.5), 2.0 + 2.0 * lit)


## An after-image of him left where he is, one every GHOST_EVERY s at most (asked each frame of a dash); ghost_at: one there, at once.
func ghost() -> void:
	if _ghost_t <= 0.0:
		_ghost_t = GHOST_EVERY
		ghost_at(h.world)


func ghost_at(at: Vector2) -> void:
	var s: Sprite2D = h._sprite
	if s != null and s.texture != null:
		ghosts.append({"world": at, "tex": s.texture, "off": s.offset, "scale": s.scale, "age": 0.0})
		if not h.layer.is_empty():
			ghosts.append(ghosts[-1].merged({"tex": h.layer["tex"], "off": h.layer["offset"]}, true))


func _draw_ghosts(c: CanvasItem, here: Vector2) -> void:
	for g in ghosts:
		c.draw_set_transform(Iso.to_screen(g["world"].x, g["world"].y) - here, 0.0, g["scale"])
		Ink.among(c, g["tex"], &"roll")
		c.draw_texture(g["tex"], g["off"], Color(Aimed.CYAN, 0.5 * (1.0 - float(g["age"]) / GHOST_LIFE)))
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


class _Fx extends Node2D:
	var m

	func _draw() -> void:
		var here: Vector2 = m.h.position
		m._draw_ghosts(self, here)
		if not preload("res://scripts/bare_film.gd").ON:
			m.draw_mark(self, here)
		m.draw_more(self, here)
		get_child(0).queue_redraw()


class _Mark extends Node2D:
	var m

	func _draw() -> void:
		if not preload("res://scripts/bare_film.gd").ON:
			m.draw_mark(self, m.h.position, false)
		m.draw_over(self, m.h.position)
