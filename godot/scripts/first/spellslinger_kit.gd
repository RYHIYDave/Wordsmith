## THE SPELLSLINGER'S RULES WHILE HE IS DRAWN NEW (first.gd `on`; main.gd takes this in place of heroes/spellslinger.gd, and is that in everything not said here):
##   BIG, THE DANCE       a channel, 3 s at most: he goes where the thumb leads at eight tenths of his run and dances: five beats a second, on each of them a step or a turn,
##                        both arms snapped out straight, crossed, opened, before and behind him, and both wands go off. Between two beats he turns so that a wand of his
##                        next pose looks at somebody within 6 tiles (`_faces`): ten shots a second of 36% (first/texts.gd SKILLS), as much as the eight of 45% there were. A wand that
##                        looks at nobody leaves its shot to the other. Nothing grabs or pushes him, and no shot of it pushes anybody; he ends with all six.
##   FINISHER on his tap  is his sixth shot (`combo_ends`); each of his six is a picture of its own (`shot_no`).
extends "res://scripts/heroes/spellslinger.gd"

## beats a second of the Dance
const BEATS := 5.0


## (THE HEROES FIRST: the mouths of his wands as he is drawn now; the hand that shoots: second and fourth shot the left)
func _first_tip(key: String) -> Vector2:
	var p = h.first.room(key) if h.first != null and h.first.shows() else null
	return h.first.on_screen(p, int(h.first.now["side"])) if p != null else Vector2.INF


func tip() -> Vector2:
	var name_ := str(h.first.now.get("name", "")) if h.first != null else ""
	var p := _first_tip("tip2" if name_ in ["tap2", "tap4"] else "tip")
	return p if p != Vector2.INF else super()


func tip2() -> Vector2:
	var p := _first_tip("tip2")
	return p if p != Vector2.INF else super()


## Which of his six this shot is (1 to 6, first/spellslinger.gd shows it): the last before he reloads is always the sixth, both wands together; with a seventh, one more between.
var shot_no := 1


## (class_words.gd, FINISHER) Whether this shot is the last of the six.
func combo_ends() -> bool:
	return loaded <= 1


## Which of his six it is, before it goes.
func _use_basic(at: Vector2) -> void:
	if reload_t <= 0.0:
		var of := most() - loaded
		shot_no = 6 if loaded <= 1 else 2 if of >= 5 else of + 1
	super(at)


## WHERE HIS WANDS LOOK ON EACH BEAT, his right and his left: degrees to his left of the way he faces (src/art/first/gunslinger_moves.ts BEATS, and his pictures' own `beats`).
const LOOKS := [[0, 180], [-90, 90], [45, -45], [0, 0], [-180, 0], [-45, 135], [45, -45], [-90, 90]]
## six pictures from one beat to the next, and how he goes round where nobody is near (eighths)
const BEAT := 6.0
const ROUND := [3, 2, 1, 3, 4, 1, 2, 3]
## the way he turns to
var _goes_to := 0.0
## how far the dance is on, in pictures, from its first beat on (less than 0: not there yet), and the beat made last
var dance_f := -1.0
var beat := -1
## when each enemy was shot at last
var _last_at := {}


func begins_big() -> void:
	_next_shot = 0.0
	danced = 0
	beat = -1
	dance_f = -1.0
	whirling = roundf(h.face.angle() / (PI / 4.0)) * PI / 4.0
	_goes_to = whirling
	_left_over = {}
	_last_at = {}
	reload_t = 0.0
	bigs += 1


## Whom a wand can find now: awake, seen, near enough.
func _round_him() -> Array:
	return foes().filter(func(m): return m.state != "sleep" and h.monsters.friend_hurts(m) and m.world.distance_to(h.world) - m.r <= float(N["reach"]) and h.monsters.friend_sees(h.world, m))


## Whom a wand that looks the way `a` shoots at: the one it has waited for longest, as near its line as his eight sides let it be; null nobody.
func _seen_by(a: float, near: Array, but = null):
	var best = null
	var most_ := -1.0
	for m in near:
		if m == but and near.size() > 1:
			continue
		var off := absf(wrapf((m.world - h.world).angle() - a, -PI, PI))
		if off > deg_to_rad(23.0):
			continue
		var s: float = minf(3.0, _clock - float(_last_at.get(m, -9.0))) + 1.0 - off
		if s > most_:
			most_ = s
			best = m
	return best


## The way he turns for beat `n`: the one from which his two wands find the most, and who has waited longest; of two as good the nearer.
func _faces(n: int) -> float:
	var near := _round_him()
	if near.is_empty():
		return whirling + ROUND[n % ROUND.size()] * PI / 4.0
	var L_: Array = LOOKS[n % LOOKS.size()]
	var best := whirling
	var most_ := -INF
	for k in 8:
		var a := whirling + (k - 3) * PI / 4.0
		var s := -0.02 * absf(k - 3)
		var first = null
		for w in 2:
			var m = _seen_by(a - deg_to_rad(float(L_[w])), near, first)
			if m != null:
				s += 1.0 + 0.5 * minf(3.0, _clock - float(_last_at.get(m, -9.0)))
				first = m
		if s > most_:
			most_ = s
			best = a
	return best


## Each moment of it: `way` his other thumb's stick, `lead` the one that holds it.
func dances(dt: float, way: Vector2, lead: Vector2) -> void:
	# (his other thumb's stick leads him, else the thumb that holds it; he turns the whole time)
	var go: Vector2 = way.normalized() if way != Vector2.ZERO else lead
	if h.aim_hold.src in ["own", "test"] and way == Vector2.ZERO:
		go = Vector2.ZERO
	h._slide(go * h.walk_pace() * float(N["walk"]) * dt)
	h.walked += h.walk_pace() * dt * float(N["walk"])
	var into: float = _secs("big_in") if own() else 0.0
	if float(h.big.t) < into:
		return
	var was := dance_f
	dance_f = maxf(0.0, dance_f) + (dt * 30.0 * BEATS / 5.0 * h_pace() if was >= 0.0 else 0.0)
	# (half way from one beat to the next he knows where he goes, and turns there an eighth a picture)
	var nxt := int(dance_f / BEAT) + 1
	if was < 0.0:
		_goes_to = _faces(0)
		whirling = _goes_to
	elif int((was + BEAT / 2.0) / BEAT) < int((dance_f + BEAT / 2.0) / BEAT):
		_goes_to = _faces(nxt)
	var left := _goes_to - whirling
	var on := fposmod(dance_f, BEAT)
	if absf(left) > 0.01 and on >= BEAT / 2.0:
		whirling = _goes_to if on >= BEAT - 0.5 else whirling + signf(left) * minf(absf(left), ceilf(absf(left) / (PI / 4.0) / maxf(1.0, BEAT - on)) * PI / 4.0)
	h._turn(Vector2.from_angle(whirling))
	if int(dance_f / BEAT) <= beat:
		return
	beat = int(dance_f / BEAT)
	whirling = _goes_to
	h._turn(Vector2.from_angle(whirling))
	_beats(beat)


## ON THE BEAT both wands go off.
func _beats(n: int) -> void:
	var r: Dictionary = h.loadout.r(2)
	snd("ss_dance_shot", "shot", linear_to_db(0.55))
	_say({"t": "ssBeat", "x": h.world.x, "y": h.world.y})
	if h.has("ssring"):
		# (Dance of Rings: two rings of eight a second, as many beats as he makes)
		_next_shot -= 1.0 / BEATS
		if _next_shot <= 0.001:
			_next_shot += 0.5
			for k in 8:
				bullet(2, h.world, Vector2.from_angle(k * TAU / 8.0 + whirling), float(N["reach"]), 0.6 / float(_def(2)["dmg"]) * float(r["count_dmg"]) * int(r["count"]), 1, false)
				danced += 1
		return
	var near := _round_him()
	var L_: Array = LOOKS[n % LOOKS.size()]
	var a := [whirling - deg_to_rad(float(L_[0])), whirling - deg_to_rad(float(L_[1]))]
	var who := [_seen_by(a[0], near), null]
	who[1] = _seen_by(a[1], near, who[0])
	var sp: float = float(r["proj_speed"]) if float(r.get("proj_speed", 0.0)) > 0.0 else float(_def(2)["speed"])
	for arm in 2:
		var m = who[arm]
		if m == null:
			# (nobody there: a shot into the air, and its worth is the other's)
			_sends(a[arm], 0.0 if who[1 - arm] != null else float(r["count_dmg"]), 1, arm)
			continue
		_last_at[m] = _clock
		_sends((_lead(m, h.world.distance_to(m.world) / maxf(1.0, sp * 2.6)) - h.world).angle(), float(r["count_dmg"]) * (2.0 if who[1 - arm] == null else 1.0), int(r["count"]), arm)


## (`arm`: 0 his right wand, 1 his left: from whose light it is seen to go)
func _sends(to: float, frac: float, count: int, arm := 0) -> void:
	if frac <= 0.0:
		_say({"t": "ssAir", "x": h.world.x, "y": h.world.y, "a": to, "arm": arm})
		return
	for k in count:
		bullet(2, h.world, Vector2.from_angle(to + 0.12 * k), float(N["reach"]) + 1.5, frac, k, false)
		if not shots.is_empty():
			shots[-1]["arm"] = arm
	danced += 1
