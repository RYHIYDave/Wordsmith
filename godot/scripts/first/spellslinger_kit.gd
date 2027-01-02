## THE SPELLSLINGER AS HE IS DRAWN NEW (first.gd `on`, his own switch; with it off heroes/spellslinger.gd plays, untouched). One way of playing: six shots, and the reload is a blow of its own.
##   TAP, QUICKDRAW       reach 11, from one wand and then the other: five of 80% and the sixth, from both, of 200%: six of them together what six of 100% were. After the sixth he reloads by himself, walking, 1.5 s; the wands snap full
##                        and a ring goes out from him, 2.5 tiles, 90%.
##   HOLD, FAN            all that are left at once, 70% each; then he reloads.
##   BIG, THE DANCE       a channel, 3 s at most: he goes where the thumb leads at eight tenths of his run and dances: five beats a second, on each of them a step or a turn,
##                        both arms snapped out straight, crossed, opened, before and behind him, and both wands go off. Between two beats he turns so that a wand of his
##                        next pose looks at somebody within 6 tiles (`_faces`): ten shots a second of 36%, as much as the eight of 45% there were. A wand that looks at
##                        nobody leaves its shot to the other. Nothing grabs or pushes him, and no shot of it pushes anybody; he ends with all six.
##   THE ROLL TURNED      (ssload) he reloads as he rolls.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"shots": 6, "reload": 1.5, "novaR": 2.5, "nova": 0.9, "fan": 0.02, "beat": 0.1, "walk": 0.8, "reach": 6.0, "beats": 5.0}

var loaded: int = N["shots"]
var reload_t := 0.0
var _next_shot := 0.0
var _aimed: Array = []
var reloads := 0
var novas := 0
var danced := 0


## (worn: the chambers of the cylinder over his head, filling one by one as he reloads)
func worn() -> Dictionary:
	var n := loaded if reload_t <= 0.0 else floori((1.0 - reload_t / reload_secs()) * most())
	return {"k": n / float(most()), "n": n, "of": most()}


## HIS OWN UNIQUES (heroes/new_uniques.gd; off, there is none of them to wear): heroes/spellslinger_own.gd; null as long as he has worn none.
var own_u = null
func wears(id: String) -> bool:
	if h.uniques == null or h.uniques.worn.is_empty() or not h.uniques.wears(id):
		return false
	if own_u == null:
		own_u = preload("res://scripts/heroes/spellslinger_own.gd").new(self)
	return true


func most() -> int:
	return (1 if wears("sssingle") else int(N["shots"])) + (1 if h.has("ssseven") else 0)


func reload_secs() -> float:
	return 1.0 if h.has("ssfast") else float(N["reload"])


func _goes_on(dt: float) -> void:
	if own_u != null:
		own_u.step(dt)
	elif h.uniques != null and not h.uniques.worn.is_empty():
		for id in h.uniques.worn:
			if preload("res://scripts/heroes/new_uniques.gd").ALL.has(id):
				wears(id)
	# (how fast each near him goes, a little evened out)
	if h.monsters != null and dt > 0.0:
		var now := {}
		for m in h.monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 12.0:
				var had: Array = _seen_at.get(m, [m.world, Vector2.ZERO])
				var v: Vector2 = (m.world - had[0]) / dt
				now[m] = [m.world, (had[1] as Vector2).lerp(v if v.length() < 9.0 else Vector2.ZERO, minf(1.0, dt * 9.0))]
		_seen_at = now
	_hang(dt)
	_feels(dt)
	_shot_ago = 0.0 if not attack.is_empty() else _shot_ago + dt
	_stood = 0.0 if h.world.distance_to(_was) > 0.01 else _stood + dt
	if dt > 0.0:
		_pace = lerpf(_pace, h.world.distance_to(_was) / dt, minf(1.0, dt * 8.0))
	_was = h.world
	for m in hexed.keys():
		hexed[m][1] = float(hexed[m][1]) - dt
		if not is_instance_valid(m) or float(hexed[m][1]) <= 0.0:
			hexed.erase(m)
	if reload_t > 0.0:
		reload_t = maxf(0.0, reload_t - dt)
		if reload_t <= 0.0:
			_reloaded = true
			full_again()


## (between two shots on the run he goes on looking at his mark, and does not turn round to where he runs and back again)
var _shot_ago := 9.0
const LOOKS_ON := 0.27


func turns_to_walk() -> bool:
	return super() and _shot_ago > LOOKS_ON


func full_again() -> void:
	reload_t = 0.0
	since_full = 0.0
	loaded = most()
	if own_u != null:
		own_u.filled()
	reloads += 1
	_nova()


func _nova() -> void:
	if not h.alive:
		return
	var rad: float = nova_r() * float(h.loadout.r(0)["size"])
	novas += 1
	snd("ss_ring", "nova", linear_to_db(0.7))
	_say({"t": "ssNova", "x": h.world.x, "y": h.world.y, "r": rad})
	h._blast(0, h.world, rad, 1.6 if h.has("ssfull") else float(N["nova"]), "shock", true, -4.0)
	if h.has("ssstorm"):
		for k in 8:
			shoot(0, h.world, Vector2.from_angle(k * TAU / 8.0), 7.0, 0.6, [], 1, false)


func nova_r() -> float:
	return 3.2 if h.has("sswide") else float(N["novaR"])


## (Curse of Six: {enemy: [how many of his shots, seconds left]}; how long he has stood still; where he was)
var hexed := {}
var _stood := 0.0
var _was := Vector2.ZERO
func more_to(m) -> float:
	return 1.0 + 0.04 * int(hexed[m][0]) if h.has("sscurse") and hexed.has(m) else 1.0


func on_kill(m) -> void:
	if own_u != null and m.last_skill == 1:
		own_u.again()
	if h.has("sscold") and striking.get("last", false):
		reload_t = 0.0001


## (kit.gd) What a shot does besides, by which of the six it was.
func _shot_hit(p: Dictionary, m) -> void:
	if h.has("ssfar") and int(p["skill"]) == 0 and float(p["flown"]) > 6.0:
		p["dmg"] = float(p["dmg"]) * 1.4
	if int(p["skill"]) == 2 and not h.has("ssring"):
		# (a hit is a whole number: what is left over of a small one goes into the next at the same enemy, or many small ones would be worth less than a few great ones)
		var was: float = p["dmg"]
		var one: float = maxf(0.001, h.avg_hit(2, 1.0) * more_to(m))
		var owed: float = was * one + float(_left_over.get(m, 0.0))
		var gives := maxf(1.0, roundf(owed))
		_left_over[m] = clampf(owed - gives, -1.0, 1.0)
		p["dmg"] = gives / one
		super(p, m)
		p["dmg"] = was
	else:
		super(p, m)
	_say({"t": "ssHit", "big": int(p["skill"]) == 2, "x": m.world.x, "y": m.world.y, "dx": p["vx"], "dy": p["vy"], "el": p["element"], "pop": m.pop if is_instance_valid(m) else 0.0})
	if int(p["skill"]) != 0:
		return
	if h.has("sscurse"):
		hexed[m] = [mini(6, int(hexed.get(m, [0, 0])[0]) + 1), 4.0]
	match int(p.get("of", -1)) % 3 if p.has("of") else -1:
		0:
			if h.has("ssflame"):
				alight(m, 0.4)
		1:
			if h.has("ssfrost"):
				slow(m, 0.3)
		2:
			if h.has("ssbolt"):
				bolts(m.world, 2, 3.5, 0.3, 0, [m])
	var leaps: int = int(p.get("leaps", 0))
	if leaps > 0:
		var had: Array = (p.get("met", []) as Array) + [m]
		var o = near_to(m.world, 4.0, had)
		if o != null:
			var u: Vector2 = (o.world - m.world).normalized()
			shoot(0, m.world, u, 5.0, float(p["dmg"]) * 0.5, [m], 1, false, {"leaps": leaps - 1, "met": had})


func _empty() -> void:
	_reloaded = false
	loaded = 0
	reload_t = reload_secs()
	snd("ss_reload", "equip", linear_to_db(0.8))
	_say({"t": "ssReload", "x": h.world.x, "y": h.world.y})


func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and reload_t > 0.0:
		tell("Reloading")
		return
	super(i, at)


## He shoots where they are going, not where they are: the way to whom he aims at, led by the shot's flight.
var _seen_at := {}
func led(from: Vector2, way: Vector2, i: int) -> Vector2:
	var best = null
	var most := 0.94
	for m in foes():
		var to: Vector2 = m.world - from
		if to.length() > float(_def(i)["range"]) or to.length() < 0.6 or not h.monsters.friend_sees(from, m):
			continue
		var c := to.normalized().dot(way)
		if c > most:
			most = c
			best = m
	if best == null or not _seen_at.has(best):
		return way
	var goes: Vector2 = _seen_at[best][1]
	var sp: float = float(_def(i)["speed"])
	var there: Vector2 = best.world + goes * minf(0.5, from.distance_to(best.world) / sp)
	return (there - from).normalized() if there.distance_to(from) > 0.4 else way


func _tap(_b: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	way = led(from, way, 0)
	var of := maxi(0, most() - loaded)
	if own_u != null:
		if wears("ssbank"):
			way = own_u.best_way(from, way)
		if first and n == 0:
			_hot_now = own_u.hot_k()
		frac *= _hot_now
	if first and n == 0:
		_last_now = loaded == 1
	var last := _last_now
	frac *= share_of(last)
	if h.has("ssaim") and _stood >= 0.6:
		frac *= 1.6
	# (300% in place of 200%: a round with the talent is worth 700%, what it was while the last was doubled from 100%)
	if last and h.has("sssixth"):
		frac *= 1.5
	var q_ := shoot(0, from, way.rotated(0.12 * n), float(_def(0)["range"]), frac, [], n, false, {"of": of, "last": last, "bounce": h.has("sswall") or own_u != null and own_u.banks() > 0, "banks": own_u.banks() if own_u != null else 0,
		"leaps": (2 if h.has("sstwice") else 1) if h.has("ssjump") else 0, "pierce": last and h.has("ssheart") or bool(h.loadout.r(0)["pierce"])})
	if n == 0 and own_u != null and not own_u.plan.is_empty():
		var tr := {"p": q_, "pts": [from + way * 0.4], "t": 0.0, "end": from}
		q_.merge({"plan": own_u.plan, "for": own_u.aimed_at, "trace": tr})
		own_u.traces.append(tr)
	if first and n == 0:
		loaded -= 1
		if loaded <= 0:
			_empty()


## (ON THE BEAT: how much harder this shot is, its twin and its echo too)
var _hot_now := 1.0


func bullet(i: int, from: Vector2, u: Vector2, reach: float, frac: float, k: int, volley: bool) -> void:
	var p := shoot(i, from, u, reach, frac, [], k, volley)
	# (the Dance's are long streaks, gone as they are seen)
	if i == 2:
		p["vx"] = float(p["vx"]) * 2.6
		p["vy"] = float(p["vy"]) * 2.6


func _hold(from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var many: int = loaded if first and n == 0 else int(last_fan)
	if many <= 0:
		return
	last_fan = many
	if h.has("ssboth"):
		many += 2
	# (his own uniques make another thing of it: heroes/spellslinger_own.gd)
	if own_u != null:
		frac *= own_u.hot_k(many)
		if own_u.scatters(from, way, frac, many, first and n == 0):
			fan_n = 2
			_say({"t": "ssFan", "x": from.x, "y": from.y, "way": way})
			if first and n == 0:
				_empty()
			return
	# (a shot on every beat: one wand drums on the other)
	for k in many:
		var u := way.rotated((k - (many - 1) / 2.0) * float(N["fan"]))
		_after(float(N["beat"]) * k + 0.0001, func() -> void:
			if h.alive:
				bullet(1, h.world, led(h.world, u, 1), float(_def(1)["range"]), frac, 0, true)
				snd("ss_fan_shot", "shot", linear_to_db(0.8))
				h.kick(0.5))
	fan_n = many
	if first and n == 0 and not attack.is_empty():
		attack["t"] = maxf(float(attack["t"]), float(N["beat"]) * many + 0.2)
	snd("ss_fan", "volley", linear_to_db(0.5))
	_say({"t": "ssFan", "x": from.x, "y": from.y, "way": way})
	if first and n == 0:
		_empty()


var last_fan := 0
var fan_n := 0


# --- his own pictures ---

## (THE HEROES FIRST: the mouths of his wands as he is drawn now; the hand that shoots: second and fourth shot the left)
func _first_tip(key: String) -> Vector2:
	var p = h.first.room(key) if h.first != null and h.first.shows() else null
	return h.first.on_screen(p, int(h.first.now["side"])) if p != null else Vector2.INF


func tip() -> Vector2:
	var name_ := str(h.first.now.get("name", "")) if h.first != null else ""
	var p := _first_tip("tip2" if name_.trim_suffix("_run") in ["tap2", "tap4"] else "tip")
	return p if p != Vector2.INF else super()


func tip2() -> Vector2:
	var p := _first_tip("tip2")
	return p if p != Vector2.INF else super()


const Bodies := ["Bleached Wand", "Horn Wand", "Hunting Wand"]

## The Fan: drawn up, a beat of the drumming for each shot, and out of it. The reload, whole: it begins as the sixth shot's kick is spent and snaps shut as the ring goes out
## (played as much quicker as the time there is asks for); on the run his legs run under it (reload_run). Slowed he glides; standing he begins his round anew each time he comes to rest.
func own_picture(moving: bool) -> Array:
	var L: Dictionary = h.art.lists
	if _rocked >= 0.0:
		if moving or not attack.is_empty() or reload_t > 0.0 or _rocked > _secs(_rocks) or h.big.active():
			_rocked = -1.0
		else:
			_tail = {}
			_stands = -1.0
			return named(_rocks, _rocked)
	if not attack.is_empty() and int(attack["skill"]) == 1:
		var t: float = float(attack["age"]) - float(attack["wind"])
		if t < 0.0:
			return named("hold", float(attack["age"]) / maxf(0.01, float(attack["wind"])) * _secs("hold"))
		var on: float = fan_n * float(N["beat"])
		return named("hold_on", t, true) if t < on else named("hold_end", t - on)
	if not attack.is_empty():
		_stands = -1.0
		return []
	var snap: float = float(L["reload"]["hit"]) if L.has("reload") else -1.0
	if snap > 0.0:
		var over: float = _secs("reload") - snap
		var what := "reload_run" if moving and L.has("reload_run") else "reload"
		if reload_t > 0.0:
			_tail = {}
			_stands = -1.0
			var whole := maxf(0.1, reload_secs() - KICK)
			return named(what, snap * clampf(1.0 - reload_t / whole, 0.0, 1.0))
		if since_full < over and _reloaded and (not moving or since_full < _secs("reload_run") - snap):
			_tail = {}
			_stands = -1.0
			return named(what, snap + since_full)
	if moving:
		_stands = -1.0
		if L.has("glide") and _pace < GLIDES:
			var g: Dictionary = L["glide"]
			_shown = ["glide", posmod(floori(h.walked / float(g["stride"]) * int(g["n"])), int(g["n"]))]
			return [Art.number("glide"), _shown[1]]
		return []
	if not _tail.is_empty() and L.has(_tail["n"]) and _clock - float(_tail["at"]) + float(L[_tail["n"]]["hit"]) < _secs(_tail["n"]):
		_stands = -1.0
		return []
	if _stands < 0.0:
		_stands = _clock
		_crosses = CROSS_AFTER + randf() * CROSS_AFTER
	# (now and then, left alone a good while: he crosses his arms, whirls one wand and blows it off, and lets them hang again; begun and ended on a whole round of his rest, so that nothing jumps)
	var long: float = _clock - _stands
	var round_ := _secs("stand")
	if L.has("stand2") and long >= _crosses:
		var from := ceilf(_crosses / round_) * round_
		if long >= from:
			if long - from < _secs("stand2") and (long - from > 0.1 or near_to(h.world, 9.0, [], false) == null):
				return named("stand2", long - from)
			_stands = _clock
			_crosses = CROSS_AFTER + randf() * CROSS_AFTER
			return named("stand", 0.0, true)
	return named("stand", long, true)


## (how long he stands left alone before he crosses his arms, seconds, and as much again at the most; when he does next)
const CROSS_AFTER := 14.0
var _crosses := 0.0


## STRUCK while he stands: he is rocked, forward or back by where it came from; any step or move cuts it.
var _rocked := -1.0
var _rocks := "struck_f"
var _life_was := -1.0
func rocked(behind: bool) -> void:
	_rocks = "struck_b" if behind else "struck_f"
	_rocked = 0.0


func _feels(dt: float) -> void:
	if _rocked >= 0.0:
		_rocked += dt
	var now: float = h.life
	if _life_was >= 0.0 and now < _life_was - 0.5 and h.alive and attack.is_empty() and _way_of() < 0 and reload_t <= 0.0:
		var m = near_to(h.world, 4.0, [], false)
		rocked(m != null and (m.world - h.world).dot(h.face) < 0.0)
	_life_was = now


## (how much of the sixth shot's kick is seen before the reload; under how many tiles a second he glides; how fast he goes, evened out; since when he stands; whether the ring that went
## out last was a reload's)
const KICK := 0.27
const GLIDES := 2.2
var _pace := 4.6
var _stands := -1.0
var _reloaded := false
var _row := 0
## Which of his six this shot is (1 to 6, first/spellslinger.gd shows it): the last before he reloads is always the sixth, both wands together; with a seventh, one more between.
var shot_no := 1


## (class_words.gd, FINISHER) Whether this shot is the last of the six.
func combo_ends() -> bool:
	return loaded <= 1


## What each of his shots is worth of the 100% one was: the last twice as much, the others so much less that a whole round stays what it was (five of 80% and one of 200%).
func share_of(last: bool) -> float:
	if wears("sssingle"):
		return float(own_u.N["single"])
	return 2.0 if last else (most() - 2.0) / (most() - 1.0)


## (whether the shot being made is the last before he reloads: settled once for all of it, its twin and its echo too)
var _last_now := false


## (main.gd) His look is his own too.
func look_path() -> String:
	return "res://scripts/first/spellslinger_look.gd"


## His left wand and then his right: tap1 out of his rest, tap2 and tap3 in turn after it.
func _use_basic(at: Vector2) -> void:
	if reload_t > 0.0:
		return
	_row = 0 if blow < 0 else _row + 1
	var of := most() - loaded
	shot_no = 6 if loaded <= 1 or wears("sssingle") else 2 if of >= 5 else of + 1 if of >= 0 else 2 - posmod(loaded, 2)
	super(at)
	if not attack.is_empty() and int(attack["skill"]) == 0:
		attack["blow"] = 0 if _row == 0 else 2 - _row % 2


## His wands in the colours of the pair he carries.
func colours() -> void:
	var w := weapon_look(Bodies)
	var key := str(w)
	if key == h.art._key_now:
		return
	var turn := {}
	var W: Dictionary = h.art.more.get("wands", {})
	if not W.is_empty():
		var look_: Dictionary = W["looks"][mini(w, (W["looks"] as Array).size() - 1)]
		for q in ["bone", "light"]:
			for i in (W[q] as Array).size():
				turn[int(W[q][i])] = look_[q][i]
	h.art.relit(key, turn)


func _hang(dt: float) -> void:
	since_full += dt


var since_full := 99.0


# --- THE DANCE ---

func firm() -> bool:
	return holding()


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


## (baked_hero.gd SIDES: how many eighths of the floor's round each looks from the front's)
const SIDE_WAY := [0, 6, 1, 2, 3, 4, 5, 7]
## WHERE HIS WANDS LOOK ON EACH BEAT, his right and his left: degrees to his left of the way he faces (src/art/first/gunslinger_moves.ts BEATS, and his pictures' own `beats`).
const LOOKS := [[0, 180], [-90, 90], [45, -45], [0, 0], [-180, 0], [-45, 135], [45, -45], [-90, 90]]
## six pictures from one beat to the next, and how he goes round where nobody is near (eighths)
const BEAT := 6.0
const ROUND := [3, 2, 1, 3, 4, 1, 2, 3]
var _left_over := {}
## the way he faces in the dance now (kept as it ends), and the way he turns to
var whirling := 0.0
var _goes_to := 0.0
## how far the dance is on, in pictures, from its first beat on (less than 0: not there yet), and the beat made last
var dance_f := -1.0
var beat := -1
## when each enemy was shot at last
var _last_at := {}


## Whom a wand can find now: awake, seen, near enough.
func _round_him() -> Array:
	return foes().filter(func(m): return m.state != "sleep" and h.monsters.friend_hurts(m) and m.world.distance_to(h.world) - m.r <= float(N["reach"]) and h.monsters.friend_sees(h.world, m))


func h_pace() -> float:
	return maxf(0.5, h.play_pace(2))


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
	dance_f = maxf(0.0, dance_f) + (dt * 30.0 * float(N["beats"]) / 5.0 * h_pace() if was >= 0.0 else 0.0)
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
		_next_shot -= 1.0 / float(N["beats"])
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


func danced_out() -> void:
	_reloaded = false
	loaded = most()
	reload_t = 0.0
	snd("ss_dance_out", "equip", linear_to_db(0.8))
	last_big["shots"] = danced
	_say({"t": "ssStop", "x": h.world.x, "y": h.world.y})


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	if i == 2:
		return
	super(i, from, to, frac, primary)


# --- the roll turned ---

func roll_kind() -> String:
	return "ssload" if h.has("ssload") else ""


func roll_ends(mv: Dictionary) -> void:
	if mv["kind"] == "ssload" and loaded < most():
		full_again()


func _gone() -> void:
	if own_u != null:
		own_u.clear()
	hexed.clear()
	reload_t = 0.0
	loaded = most()
