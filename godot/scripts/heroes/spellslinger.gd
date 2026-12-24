## THE SPELLSLINGER (six.gd; the frame he shares, six_kit.gd). One way of playing: six shots, and the reload is a blow of its own.
##   TAP, SPELL-SHOT      100%, reach 11, from one wand and then the other. After the sixth he reloads by himself, walking, 1.5 s; the wands snap full
##                        and a ring goes out from him, 2.5 tiles, 90%.
##   HOLD, FAN            all that are left at once, 70% each; then he reloads.
##   BIG, THE DANCE       a channel, 3 s at most: he goes where the thumb leads at eight tenths of his run, eight shots a second at 45%, each at another
##                        enemy within 6 tiles; nothing grabs or pushes him; he ends with all six.
##   THE ROLL TURNED      (ssload) he reloads as he rolls.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"shots": 6, "reload": 1.5, "novaR": 2.5, "nova": 0.9, "fan": 0.02, "beat": 0.1, "up": 24.0, "walk": 0.8, "every": 0.125, "reach": 6.0}

var loaded: int = N["shots"]
var reload_t := 0.0
var _next_shot := 0.0
var _aimed: Array = []
var reloads := 0
var novas := 0
var danced := 0


## (worn: the lights in the band of his hat, coming on one by one as he reloads)
func worn() -> Dictionary:
	var n := loaded if reload_t <= 0.0 else floori((1.0 - reload_t / reload_secs()) * most())
	return {"k": n / float(most()), "n": n, "of": most()}


func most() -> int:
	return int(N["shots"]) + (1 if h.has("ssseven") else 0)


func reload_secs() -> float:
	return 1.0 if h.has("ssfast") else float(N["reload"])


func _goes_on(dt: float) -> void:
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
	_stood = 0.0 if h.world.distance_to(_was) > 0.01 else _stood + dt
	_was = h.world
	for m in hexed.keys():
		hexed[m][1] = float(hexed[m][1]) - dt
		if not is_instance_valid(m) or float(hexed[m][1]) <= 0.0:
			hexed.erase(m)
	if reload_t > 0.0:
		reload_t = maxf(0.0, reload_t - dt)
		if reload_t <= 0.0:
			full_again()


func full_again() -> void:
	reload_t = 0.0
	since_full = 0.0
	loaded = most()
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


func on_kill(_m) -> void:
	if h.has("sscold") and striking.get("last", false):
		reload_t = 0.0001


## (kit.gd) What a shot does besides, by which of the six it was.
func _shot_hit(p: Dictionary, m) -> void:
	if h.has("ssfar") and int(p["skill"]) == 0 and float(p["flown"]) > 6.0:
		p["dmg"] = float(p["dmg"]) * 1.4
	super(p, m)
	_say({"t": "ssHit", "x": m.world.x, "y": m.world.y, "dx": p["vx"], "dy": p["vy"], "el": p["element"], "pop": m.pop if is_instance_valid(m) else 0.0})
	if int(p["skill"]) == 2:
		_throw_up(m)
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
	loaded = 0
	reload_t = reload_secs()
	snd("ss_reload", "equip", linear_to_db(0.8))
	_say({"t": "ssReload", "x": h.world.x, "y": h.world.y})


func _use_basic(at: Vector2) -> void:
	if reload_t <= 0.0:
		super(at)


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
	var of := most() - loaded
	var last := loaded == 1
	if h.has("ssaim") and _stood >= 0.6:
		frac *= 1.6
	if last and h.has("sssixth"):
		frac *= 2.0
	shoot(0, from, way.rotated(0.12 * n), float(_def(0)["range"]), frac, [], n, false, {"of": of, "last": last, "bounce": h.has("sswall"),
		"leaps": (2 if h.has("sstwice") else 1) if h.has("ssjump") else 0, "pierce": last and h.has("ssheart") or bool(h.loadout.r(0)["pierce"])})
	if first and n == 0:
		loaded -= 1
		if loaded <= 0:
			_empty()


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

const Bodies := ["Bleached Wands", "Horn Wands", "Hunting Wands"]

## The Fan: drawn up, a beat of the drumming for each shot, and out of it. The reload: both wands snapped down as the ring goes out.
func own_picture(moving: bool) -> Array:
	if not attack.is_empty() and int(attack["skill"]) == 1:
		var t: float = float(attack["age"]) - float(attack["wind"])
		if t < 0.0:
			return named("hold", float(attack["age"]) / maxf(0.01, float(attack["wind"])) * _secs("hold"))
		var on: float = fan_n * float(N["beat"])
		return named("hold_on", t, true) if t < on else named("hold_end", t - on)
	var snap: float = float(h.art.lists.get("reload", {}).get("hit", 0.0)) if h.art.lists.has("reload") else -1.0
	if snap > 0.0 and attack.is_empty():
		if reload_t > 0.0 and reload_t <= snap:
			return named("reload", snap - reload_t)
		if reload_t <= 0.0 and since_full < _secs("reload") - snap and not moving:
			return named("reload", snap + since_full)
	return []


## The lights on his hat, one for each shot; his wands in the colours of the pair he carries.
func colours() -> void:
	if not h.art.more.has("lamps"):
		return
	var L: Dictionary = h.art.more["lamps"]
	var lit := mini((L["inks"] as Array).size(), int(worn()["n"]))
	var w := weapon_look(Bodies)
	var key := "%d %d" % [lit, w]
	if key == h.art._key_now:
		return
	var turn := {}
	for i in (L["inks"] as Array).size():
		for q in 4:
			turn[int(L["inks"][i][q])] = L["on" if i < lit else "out"][q]
	var W: Dictionary = h.art.more.get("wands", {})
	if not W.is_empty():
		var look_: Dictionary = W["looks"][mini(w, (W["looks"] as Array).size() - 1)]
		for q in ["bone", "light"]:
			for i in (W[q] as Array).size():
				turn[int(W[q][i])] = look_[q][i]
	h.art.relit(key, turn)


# --- whom the Dance hits hangs in the air till it is over ---

## {monster: how long since it was thrown up, or, let go, less than 0: how long till it is down}
var hung := {}
var down := false
func _throw_up(m) -> void:
	if not is_instance_valid(m) or m.dead or m.boss or not h.big.held():
		return
	if not hung.has(m):
		hung[m] = 0.0
		m.break_off()
	m.stun_t = maxf(m.stun_t, 0.4)


const DROP := 0.13
func _hang(dt: float) -> void:
	since_full += dt
	if hung.is_empty():
		return
	var over: bool = h.big == null or not h.big.held()
	for m in hung.keys():
		if not is_instance_valid(m):
			hung.erase(m)
			continue
		if m.dead:
			m.pop = 0.0
			hung.erase(m)
			continue
		var t: float = hung[m]
		if over and t >= 0.0:
			# (picture 2 of his stop: his arms cross, and they all come down)
			t = -DROP
		t += dt
		if t < 0.0:
			m.pop = roundf(float(N["up"]) * clampf(-t / 0.066, 0.0, 1.0))
			m.stun_t = maxf(m.stun_t, 0.3)
		elif over:
			m.pop = 0.0
			hung.erase(m)
			_say({"t": "ssDown", "x": m.world.x, "y": m.world.y})
			down = true
			continue
		else:
			m.pop = roundf(float(N["up"]) * (1.0 - pow(1.0 - minf(1.0, t / 0.18), 2.0)) + 2.0 * sin(t * 7.0))
			m.stun_t = maxf(m.stun_t, 0.2)
		hung[m] = t
	if down:
		down = false
		snd("ss_all_down", "slam", linear_to_db(0.7))
		h.kick(3.0)


var since_full := 99.0


# --- THE DANCE ---

func firm() -> bool:
	return holding()


func begins_big() -> void:
	_next_shot = _secs("big_in") if own() else 0.0
	_aimed = []
	danced = 0
	reload_t = 0.0
	bigs += 1


## Each moment of it: `way` his other thumb's stick, `lead` the one that holds it.
func dances(dt: float, way: Vector2, lead: Vector2) -> void:
	# (his other thumb's stick leads him, else the thumb that holds it; he turns the whole time)
	var go: Vector2 = way.normalized() if way != Vector2.ZERO else lead
	if h.aim_hold.src in ["own", "test"] and way == Vector2.ZERO:
		go = Vector2.ZERO
	h._slide(go * h.walk_pace() * float(N["walk"]) * dt)
	h.walked += h.walk_pace() * dt * float(N["walk"])
	_next_shot -= dt
	var r: Dictionary = h.loadout.r(2)
	if h.has("ssring"):
		if _next_shot <= 0.0:
			_next_shot += 0.5 / maxf(0.5, h.play_pace(2))
			for k in 8:
				bullet(2, h.world, Vector2.from_angle(k * TAU / 8.0 + float(h.big.t)), float(N["reach"]), 0.6 / float(_def(2)["dmg"]) * float(r["count_dmg"]) * int(r["count"]), 1, false)
				danced += 1
			snd("ss_dance_shot", "shot", linear_to_db(0.7))
		return
	while _next_shot <= 0.0:
		_next_shot += float(N["every"]) / maxf(0.5, h.play_pace(2))
		var m = near_to(h.world, float(N["reach"]), _aimed)
		if m == null:
			_aimed = []
			m = near_to(h.world, float(N["reach"]))
		if m == null:
			continue
		_aimed.append(m)
		var sp: float = float(r["proj_speed"]) if float(r.get("proj_speed", 0.0)) > 0.0 else float(_def(2)["speed"])
		var u: Vector2 = (_lead(m, h.world.distance_to(m.world) / maxf(1.0, sp)) - h.world).normalized()
		for k in int(r["count"]):
			bullet(2, h.world, u.rotated(0.12 * k), float(N["reach"]) + 1.5, float(r["count_dmg"]), k, false)
		danced += 1
		if danced % 2 == 1:
			snd("ss_dance_shot", "shot", linear_to_db(0.45))


func danced_out() -> void:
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
	for m in hung:
		if is_instance_valid(m):
			m.pop = 0.0
	hung.clear()
	hexed.clear()
	reload_t = 0.0
	loaded = most()
