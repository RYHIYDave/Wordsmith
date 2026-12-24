## THE SPELLSLINGER (six.gd; the frame he shares, six_kit.gd). One way of playing: six shots, and the reload is a blow of its own.
##   TAP, SPELL-SHOT      100%, reach 11, from one wand and then the other. After the sixth he reloads by himself, walking, 1.5 s; the wands snap full
##                        and a ring goes out from him, 2.2 tiles, 60%.
##   HOLD, FAN            all that are left at once, 70% each; then he reloads.
##   BIG, THE DANCE       a channel, 3 s at most: he goes where the thumb leads at eight tenths of his run, eight shots a second at 45%, each at another
##                        enemy within 6 tiles; nothing grabs or pushes him; he ends with all six.
##   THE ROLL TURNED      (ssload) he reloads as he rolls.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"shots": 6, "reload": 1.5, "novaR": 2.2, "nova": 0.6, "fan": 0.12, "side": 0.18, "walk": 0.8, "every": 0.125, "reach": 6.0}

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
	return int(N["shots"])


func reload_secs() -> float:
	return float(N["reload"])


func _goes_on(dt: float) -> void:
	if reload_t > 0.0:
		reload_t = maxf(0.0, reload_t - dt)
		if reload_t <= 0.0:
			full_again()


func full_again() -> void:
	reload_t = 0.0
	loaded = most()
	reloads += 1
	_nova()


func _nova() -> void:
	if not h.alive:
		return
	var rad: float = nova_r() * float(h.loadout.r(0)["size"])
	novas += 1
	h.sfx.play("nova", linear_to_db(0.7))
	_say({"t": "ssNova", "x": h.world.x, "y": h.world.y, "r": rad})
	h._blast(0, h.world, rad, float(N["nova"]), "shock", true, -4.0)


func nova_r() -> float:
	return float(N["novaR"])


func _empty() -> void:
	loaded = 0
	reload_t = reload_secs()
	h.sfx.play("equip", linear_to_db(0.8))
	_say({"t": "ssReload", "x": h.world.x, "y": h.world.y})


func _use_basic(at: Vector2) -> void:
	if reload_t <= 0.0:
		super(at)


func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and reload_t > 0.0:
		tell("Reloading")
		return
	super(i, at)


func _tap(b: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var side := Vector2(-way.y, way.x) * float(N["side"]) * (1.0 if b % 2 == 0 else -1.0)
	bullet(0, from + side, way.rotated(0.12 * n), float(_def(0)["range"]), frac, n, false)
	if first and n == 0:
		loaded -= 1
		if loaded <= 0:
			_empty()


func bullet(i: int, from: Vector2, u: Vector2, reach: float, frac: float, k: int, volley: bool) -> void:
	shoot(i, from, u, reach, frac, [], k, volley)


func _hold(from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var many: int = loaded if first and n == 0 else int(last_fan)
	if many <= 0:
		return
	last_fan = many
	for k in many:
		var side := Vector2(-way.y, way.x) * float(N["side"]) * (1.0 if k % 2 == 0 else -1.0)
		bullet(1, from + side, way.rotated((k - (many - 1) / 2.0) * float(N["fan"])), float(_def(1)["range"]), frac, 0, true)
	h.sfx.play("shot", linear_to_db(0.9))
	h.sfx.play("volley", linear_to_db(0.5))
	h.kick(0.4 * many)
	_say({"t": "ssFan", "x": from.x, "y": from.y, "way": way})
	if first and n == 0:
		_empty()


var last_fan := 0


# --- THE DANCE ---

func BIG() -> Dictionary:
	return {"kind": "channel", "steps": [], "longest": dance_secs(), "walk": float(N["walk"]), "turn": 30.0, "aim": "round"}


func dance_secs() -> float:
	return 3.0


func firm() -> bool:
	return holding()


func _big_begins() -> void:
	_next_shot = 0.0
	_aimed = []
	danced = 0
	reload_t = 0.0
	last_big = {"step": 1, "spot": h.world, "hits": 0}


func _pour(dt: float, way: Vector2) -> void:
	h.held = 0.0
	h.frozen_t = 0.0
	# (his other thumb's stick leads him, else the thumb that holds it; he turns the whole time)
	var go: Vector2 = way.normalized() if way != Vector2.ZERO else (big["dir"] as Vector2)
	if hand == "" and way == Vector2.ZERO:
		go = Vector2.ZERO
	h._slide(go * h.walk_pace() * float(N["walk"]) * dt)
	h.walked += h.walk_pace() * dt * float(N["walk"])
	h._turn(Vector2.from_angle(float(big["t"]) * TAU * 1.6))
	_next_shot -= dt
	var r: Dictionary = h.loadout.r(2)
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
			h.sfx.play("shot", linear_to_db(0.45))


func _poured() -> void:
	loaded = most()
	reload_t = 0.0
	h.sfx.play("equip", linear_to_db(0.8))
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
	reload_t = 0.0
	loaded = most()
