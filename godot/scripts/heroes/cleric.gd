## THE CLERIC (six.gd; the frame she shares, six_kit.gd). One way of playing: she stands where she stands, takes it on her ward, and gives it back.
##   TAP, FLAIL    three blows: the flail in a wide arc at 2.6 tiles, 110%; her shield shoved into them, 90% and slowed; the flail straight out to 3.4
##                        tiles, 170%. Slow to begin; nothing knocks her out of one.
##   HOLD, THE WARD       a pane before her (120 degrees) for as long as it is held, 4 s at most: what comes from there is stopped and stored. Let go:
##                        out over them, 3 tiles, 60% and half of what it stored. It breaks when it has taken a third of her life, and what is more than that comes through.
##   BIG, JUDGEMENT       a charge: the flail round over her head, 1.5, 2.5, 3.5 tiles, 25% four times a second to all under it. Let go: down along the
##                        aim, 3, 4.5, 6 tiles off, 200, 320, 500% within 1.8 tiles, and a wave of her element walks on 4 tiles, 60%.
##   THE ROLL TURNED      (clpush) behind her ward and through them: thrown aside, 60%.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"swings": [[1.1, 2.6, -0.2], [0.9, 2.6, 0.0], [1.7, 3.4, 0.93]], "answerWait": 1.0, "slow": 0.3, "slowSecs": 2.0,
	"width": 0.5, "store": 0.5, "holds": 0.3333, "walk": 0.5,
	"round": [1.5, 2.5, 3.5], "singe": 0.25, "every": 0.25, "far": [3.0, 4.5, 6.0], "dmg": [2.0, 3.2, 5.0], "r": 1.8, "wave": [4.0, 0.6, 9.0, 1.2],
	"heat": [0.04, 6.0], "push": [1.2, 0.6]}

## (0 to 1: the longer she fights, the brighter the ball glows as it strikes)
var heat := 0.0
var stored := 0.0
var taken := 0.0
var through := 0.0
var _singe_t := 0.0
## the waves walking: {x, y, dir, left, frac, had}
var waves: Array = []
## the flail coming down: {to, t, step, frac, way}
var falls: Array = []
var blocked := 0
var released: Array = []


func worn() -> Dictionary:
	return {"k": heat, "n": roundi(heat * 5.0), "of": 5, "el": str(h.loadout.r(0)["element"])}


## HER OWN UNIQUES (heroes/new_uniques.gd; off, there is none of them to wear): heroes/cleric_own.gd; null as long as she has worn none.
var own_u = null
func wears(id: String) -> bool:
	if h.uniques == null or h.uniques.worn.is_empty() or not h.uniques.wears(id):
		return false
	if own_u == null:
		own_u = preload("res://scripts/heroes/cleric_own.gd").new(self)
	return true


func warding() -> bool:
	return not channel.is_empty()


## (White Hot, Martyr, Shatter)
func more_to(m) -> float:
	var k := 1.0
	if h.has("clhot") and heat >= 0.95:
		k *= 1.2
	if h.has("clmartyr") and h.life < h.max_life * 0.35:
		k *= 1.3
	if h.has("clshatter") and (m.chill_t > 0.0 or m.still_t > 0.0 or m.frozen_t > 0.0):
		k *= 1.25
	return k


func on_kill(m) -> void:
	if h.has("clwarm") and m.burn_t > 0.0:
		heal(0.02)


func firm() -> bool:
	return not attack.is_empty() and int(attack["skill"]) == 0


func tap_k() -> float:
	return 0.9 * (1.12 if h.has("clquick") else 1.0) * (own_u.pace_k() if own_u != null else 1.0)


## (MANY HEADS: this blow is one of the balls more)
var light_ball := false


func on_hit(m, i: int, _dmg: float) -> void:
	if light_ball:
		return
	heat = minf(1.0, heat + float(N["heat"][0]))
	if i == 0:
		_hit_by = true
	if i == 0:
		if h.has("clember"):
			alight(m, 0.3)
		if _swung == 2 and h.has("clcold"):
			m.chill_by(0.3)


var _swung := -1
var _hit_by := false


func _tap(b: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool) -> void:
	var S: Array = N["swings"][b]
	var size: float = float(h.loadout.r(0)["size"])
	var before := {}
	if b == 1:
		for m in foes():
			before[m] = m.life
	_swung = b
	_hit_by = false
	# (RECKONING: what her ward has stopped, in the third blow)
	var more: float = own_u.reckons(b, first and n == 0) if own_u != null else 0.0
	swing(0, from, way, frac * (float(S[0]) + more), n, not first, float(S[1]) + (0.5 if h.has("clchain") else 0.0), float(S[2]))
	_swung = -1
	if own_u != null:
		if not own_u.heads.is_empty():
			own_u.strikes_again(from, way, frac * float(S[0]), n, float(S[1]) + (0.5 if h.has("clchain") else 0.0), float(S[2]))
		if first and n == 0:
			if _hit_by:
				own_u.hit_something()
			if b == 2:
				own_u.goes_out()
	if b == 2 and h.has("clstatic") and first and n == 0:
		bolts(from, 3, 5.0, 0.4, 0)
	if b == 1:
		for m in before:
			if is_instance_valid(m) and not m.dead and m.life < float(before[m]):
				slowed(m)
	_say({"t": "clSwing", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "n": b, "r": float(S[1]) * size})


func slowed(m) -> void:
	slow(m, 0.5 if h.has("clnumb") else float(N["slow"]), float(N["slowSecs"]))


# --- THE WARD (kit.gd's channel, her own way) ---

func _begin_channel(i: int, at: Vector2) -> void:
	h.uses[i] += 1
	h._time_word_sound(i)
	channel = {"skill": i, "t": 0.0, "next": 0.0, "bites": 1, "tx": at.x, "ty": at.y, "wake": 0.0}
	stored = 0.0
	taken = 0.0
	h._boons(i)
	snd("cl_ward_up", "nova", linear_to_db(0.5))
	h._cast(i, "sixward", h.world, h.face)
	let_go_t = -1.0
	_say({"t": "clWard", "what": "up"})


func _update_channel(dt: float) -> void:
	var ch := channel
	var def := _def(1)
	var r: Dictionary = h.loadout.r(1)
	var length: float = float(def["channel"]) * float(r["last"])
	var hold := _holding()
	if hold:
		var at := _aim(6.0, "", 1)
		if at.distance_to(h.world) > 0.05:
			_face(at)
	ch["t"] = float(ch["t"]) + dt
	if float(r["mana"]) > 0.0:
		h.mana = maxf(0.0, h.mana - h.mana_of(1) / length * dt)
	_hold_pose(1, def)
	if (not hold and float(ch["t"]) >= 0.2) or float(ch["t"]) >= length or (float(r["mana"]) > 0.0 and h.mana <= 0.0):
		_ward_goes()


## When the ward last caught a blow: she is driven back by it and leans in again (her `hold`, from its fourth picture on).
var _caught := -9.0


## A blow that reached her (hero.gd's `last_blow`, a new one each time): when, and which of her two lists it shows.
var _blow_seen = null
var _struck := -9.0
var _struck_list := "struck_f"


var _ward_was := Vector2.ZERO
var _ward_went := 0.0


func own_picture(moving: bool) -> Array:
	if not own():
		return super(moving)
	if not is_same(h.last_blow, _blow_seen):
		_blow_seen = h.last_blow
		if h.last_blow is Dictionary and float(h.last_blow.get("dmg", 0.0)) >= h.max_life * 0.04 and _clock - _struck > 0.8:
			_struck = _clock
			_struck_list = "struck_f"
			# (from where: the one nearest her; behind her, she is thrown forward)
			var near = null
			for m in foes():
				if (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
					near = m
			if near != null and near.world.distance_to(h.world) < 3.0 and (near.world - h.world).dot(h.face) < 0.0:
				_struck_list = "struck_b"
	# (behind her ward and on her way: step by step, once it stands; until 26 December she slid along in the picture she stands in)
	if warding() and moving and float(channel["t"]) > 0.3 and h.art.lists.has("hold_walk"):
		var L: Dictionary = h.art.lists["hold_walk"]
		# (she looks where her ward stands: going back from it, her steps go backward)
		var went: Vector2 = h.world - _ward_was
		if went.length() < 1.0:
			_ward_went += went.length() * (-1.0 if went.dot(h.face) < -0.01 * went.length() else 1.0)
		_ward_was = h.world
		_shown = ["hold_walk", posmod(roundi(_ward_went / float(L["stride"]) * int(L["n"])), int(L["n"]))]
		return [Art.number("hold_walk"), _shown[1]]
	if warding() and not moving and _clock - _caught < 5.0 / 30.0 and float(channel["t"]) > 0.3:
		return named("hold", 4.0 / 30.0 + _clock - _caught)
	# (struck as she stands with nothing in hand: she rocks with it. It holds nothing up: whatever she does next is seen at once)
	if attack.is_empty() and channel.is_empty() and not moving and _tail.is_empty() and _clock - _struck < _secs(_struck_list) and h.art.lists.has(_struck_list):
		return named(_struck_list, _clock - _struck)
	return super(moving)


func holds_most() -> float:
	return h.max_life * (0.5 if h.has("clthick") else float(N["holds"]))


## (hero.gd _hurt_by) What comes from before her while the pane stands: stopped and stored.
func catches(by: Vector2, raw: float) -> bool:
	if channel.is_empty() or (by - h.world).normalized().dot(h.face) < 0.5:
		return false
	blocked += 1
	# (it holds what it holds: the blow that breaks it comes through with the rest. His words, 26 Dec 2026, of a Cleric nothing could hurt behind it: “I should not be able to do this”)
	var room := maxf(0.0, holds_most() - taken)
	through = maxf(0.0, raw - room)
	raw = minf(raw, room)
	stored += raw
	taken += raw
	if own_u != null:
		own_u.stopped(raw)
	if h.has("clanswer"):
		_answer()
	_caught = _clock
	_say({"t": "clWard", "what": "hit", "k": clampf(taken / holds_most(), 0.0, 1.0)})
	if taken >= holds_most():
		_after(0.0, func() -> void:
			if not channel.is_empty():
				_ward_goes(true))
	return true


## (Answer From Above) Lightning on the one who struck her, as hard as her best swing, the third; then not again for `answerWait`
## seconds, so that a crowd at her ward does not set it off without end.
var _answer_at := -9.0


func _answer() -> void:
	var m = caught_by
	if m == null or not is_instance_valid(m) or not m.has_method("slow") or m.dead or _clock - _answer_at < float(N["answerWait"]):
		return
	_answer_at = _clock
	_say({"t": "clAnswer", "x": m.world.x, "y": m.world.y})
	h.hit_monster(m, 0, float(N["swings"][2][0]), true)


func _ward_goes(broken := false) -> void:
	channel = {}
	if broken and wears("clbrittle"):
		own_u.shards(taken)
	var r: Dictionary = h.loadout.r(1)
	charges[1] = maxi(0, charges[1] - 1)
	cd[1] = float(r["cooldown"])
	full[1] = maxf(0.01, cd[1])
	attack["t"] = float(_def(1)["follow"])
	let_go_t = 0.0
	# (with her own pictures: the whole of her behind it, seen out to its end)
	if own() and h.art.lists.has("hold_end"):
		_tail = {"n": "hold_end", "at": _clock}
	var pay := func(frac: float, echo: bool) -> void: _release_ward(h.world, h.face, frac, echo)
	pay.call(float(r["count_dmg"]), false)
	for k in range(1, int(r["count"])):
		_after(0.16 * k, func() -> void: pay.call(float(r["count_dmg"]), false))
	if float(r["echo"]) > 0.0:
		h._echo_of(1, "sixward", h.world, h.face, func() -> void: pay.call(float(h.loadout.r(1)["echo"]), true))
	_used(1, h.world, h.face, 1.0, false)
	_say({"t": "clWard", "what": "broken" if broken else "go", "x": h.world.x, "y": h.world.y, "dx": h.face.x, "dy": h.face.y})


func _hold(from: Vector2, way: Vector2, _to: Vector2, frac: float, _n: int, first: bool) -> void:
	_release_ward(from, way, frac, not first)


func _release_ward(from: Vector2, way: Vector2, frac: float, _echo: bool) -> void:
	var reach: float = float(_def(1)["radius"]) * float(h.loadout.r(1)["size"])
	var add: float = back_share() * stored / maxf(1.0, h.avg_hit(1, 1.0))
	var hits := 0
	for m in foes():
		var to: Vector2 = m.world - from
		if to.length() > reach + m.r or (to.length() > 0.6 + m.r and to.normalized().dot(way) < 0.5):
			continue
		h.hit_monster(m, 1, frac * (1.0 + add), hits >= 3)
		if not m.dead and h.has("clblaze"):
			alight(m, 0.6)
		if h.has("cldeep"):
			m.freeze_now()
		hits += 1
	h._break_props(1, from + way * reach * 0.6, reach * 0.5)
	if hits > 0:
		h._landed_on(1)
		snd("cl_ward_go", "power", linear_to_db(0.7))
	h._wake(1, from + way * reach * 0.6, 1.2, frac)
	h.kick(1.5)
	released.append({"hits": hits, "stored": stored, "add": add})


func back_share() -> float:
	return float(N["store"])


func walk_slow() -> float:
	return (1.0 if h.has("clwalk") else float(N["walk"])) if warding() else super()


# --- JUDGEMENT ---

func _goes_on(dt: float) -> void:
	if own_u != null:
		own_u.step(dt)
	elif h.uniques != null and not h.uniques.worn.is_empty():
		for id in h.uniques.worn:
			if preload("res://scripts/heroes/new_uniques.gd").ALL.has(id):
				wears(id)
	heat = maxf(0.0, heat - dt / float(N["heat"][1]) * (0.25 if near_to(h.world, 6.0) != null else 1.0))
	_ashes_go(dt)
	for k in range(falls.size() - 1, -1, -1):
		var f: Dictionary = falls[k]
		f["t"] = float(f["t"]) - dt
		if float(f["t"]) <= 0.0:
			falls.remove_at(k)
			_comes_down(f)
	for k in range(waves.size() - 1, -1, -1):
		var w: Dictionary = waves[k]
		var at := Vector2(w["x"], w["y"])
		var go: float = float(N["wave"][2]) * dt
		var n: Vector2 = at + (w["dir"] as Vector2) * go
		w["left"] = float(w["left"]) - go
		if float(w["left"]) <= 0.0 or not h.shot_clear(n.x, n.y):
			waves.remove_at(k)
			continue
		sweep(2, at, n, float(N["wave"][3]), float(w["frac"]), w["had"])
		w["x"] = n.x
		w["y"] = n.y


func round_r() -> float:
	var s := int(big.get("step", 0))
	return float(N["round"][maxi(0, s - 1)]) * float(h.loadout.r(2)["size"])


func begins_big() -> void:
	_singe_t = 0.0


## (held: it goes round over all who stand under it)
func singes(dt: float) -> void:
	_singe_t += dt
	if _singe_t < float(N["every"]):
		return
	_singe_t -= float(N["every"])
	var hits := 0
	for m in foes():
		if m.world.distance_to(h.world) <= round_r() + m.r:
			h.hit_monster(m, 2, (0.4 if h.has("clcircle") else float(N["singe"])) * float(h.loadout.r(2)["count_dmg"]), true)
			hits += 1
	if hits > 0:
		snd("cl_round_hit", "hit", linear_to_db(0.3))


## (heard as she swings it up, not as it is down)
func big_let_go() -> void:
	snd("cl_judge_go", "whirl", linear_to_db(0.8))


func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, _first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	var many := 3 if h.has("clthree") else 1
	for q in many:
		var far: float = float(N["far"][i]) * (q + 1) / many
		falls.append({"to": _reach_point(from + way * far, far, from), "t": (0.0 if h.big.lands() > 0.0 else 0.16) + 0.2 * q, "step": step, "frac": frac * float(N["dmg"][i]) * (0.5 if many > 1 else 1.0), "way": way, "base": frac, "last": q == many - 1})


func _comes_down(f: Dictionary) -> void:
	var at: Vector2 = f["to"]
	var rad: float = float(N["r"]) * float(h.loadout.r(2)["size"])
	snd("cl_judge_down", "slam", 0.0)
	h.kick(3.0 + int(f["step"]))
	_say({"t": "clDown", "x": at.x, "y": at.y, "r": rad, "n": f["step"]})
	last_big["hits"] = int(last_big.get("hits", 0)) + h._blast(2, at, rad, float(f["frac"]), "slam", true, -2.0)
	if h.has("clashes"):
		ashes.append({"at": at, "t": 4.0, "next": 0.0})
	if not bool(f["last"]):
		return
	for u in wave_ways(f["way"]):
		waves.append({"x": at.x, "y": at.y, "dir": u, "left": float(N["wave"][0]), "frac": float(f["base"]) * float(N["wave"][1]), "had": []})


func wave_ways(way: Vector2) -> Array:
	return [way, way.rotated(0.6), way.rotated(-0.6)] if h.has("clwaves") else [way]


## Burning Ground: {at, t: seconds left, next}: 40% a second within 1.8 tiles.
var ashes: Array = []
func _ashes_go(dt: float) -> void:
	for g in ashes:
		g["t"] = float(g["t"]) - dt
		g["next"] = float(g["next"]) - dt
		if float(g["next"]) <= 0.0:
			g["next"] = float(g["next"]) + 0.5
			for m in foes():
				if m.world.distance_to(g["at"]) <= 1.8 + m.r:
					m.damage(maxf(1.0, roundf(of_attack(0.2))), "fire", false, false, [], false, true, 2)
	ashes = ashes.filter(func(g): return float(g["t"]) > 0.0)


# --- the roll turned ---

func roll_kind() -> String:
	return "clpush" if h.has("clpush") else ""


## PUSH THROUGH: her ward up and before her, low behind it all the way, as when she lets it go; then she draws herself up.
func roll_look(mv: Dictionary, t: float) -> Array:
	if mv["kind"] != "clpush":
		return []
	var f := int(t * 30.0 + 0.01)
	if t < float(mv["dur"]):
		return pic_of("hold", 4 + f) if f < 2 else pic_of("hold_end", 0)
	return pic_of("hold_end", [1, 6, 10, 13, 15, 17][clampi(int((t - float(mv["dur"])) * 30.0 + 0.01), 0, 5)])


func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] != "clpush":
		return
	for m in foes():
		if (mv["hit"] as Array).has(m) or m.world.distance_to(h.world) > 0.9 + m.r:
			continue
		(mv["hit"] as Array).append(m)
		h.hit_monster(m, 1, float(N["push"][1]) / float(_def(1)["dmg"]), true)
		if not m.dead and not m.boss:
			var side := Vector2(-mv["dir"].y, mv["dir"].x)
			m.throw_from(m.world - (side if (m.world - h.world).dot(side) >= 0.0 else -side), float(N["push"][0]))


func _gone() -> void:
	if own_u != null:
		own_u.clear()
	waves.clear()
	falls.clear()
	ashes.clear()
	stored = 0.0
	heat = 0.0


# --- her own pictures ---

const Bodies := ["Iron Flail", "Steel Flail", "War Flail"]
const FIRES := {"fire": "ember", "frost": "frost", "lightning": "storm"}
## The ball glows as it strikes, in the colour of her word's element; at her hottest (more_to: White Hot) nearly white. Her pane is always cyan.
func colours() -> void:
	var what: String = ["", "star", "flanges", "bones"][weapon_look(Bodies)]
	h.art.hold_weapon(what)
	# (her walk under the flying iron is in a file beside hers, big/cleric.gd: made once, with her first picture on a floor, its sheets only as she goes in it)
	if not h.in_town and not h.arts.has("swold") and Art.is_here("cleric") and h.art.group_of() == "cleric_anew" and preload("res://scripts/ink.gd").words_here("%s/cleric_anew_swold.json" % Art.dir_of("cleric")):
		h.arts["swold"] = Art.new(Art.dir_of("cleric"), "cleric_anew_swold")
	if h.art.more.has("inks_of"):
		var el := fire_of()
		var i := 1 if heat >= 0.95 else 0
		var key := "%s %d" % [el, i]
		# (each flail's file has her colours in an order of its own: each is told its own list, not the plain one's)
		var other = h.art.over
		h.art.over = null
		h.art.relit(key, h.art.more["inks_of"][el][i])
		h.art.over = other
		if other != null and other.more.has("inks_of"):
			other.relit(key, other.more["inks_of"][el][i])
		# (the plain flail's pictures are let go of, in town and out of it, while another is in her hand)
		for a in h.arts.values():
			if a != null and a.has_method("down"):
				a.hold_weapon(what)
				a.down(a.over != null)
		var walks = h.arts.get("swold")
		if walks != null:
			var hers = walks.over
			walks.over = null
			walks.relit(key, walks.more["inks_of"][el][i])
			walks.over = hers
			if hers != null:
				hers.relit(key, hers.more["inks_of"][el][i])


func art_shown():
	return h.arts["swold"] if str(_shown[0]).begins_with("big_walk") and h.arts.has("swold") else h.art


func fire_of() -> String:
	return str(FIRES.get(str(h.loadout.r(0)["element"]), "light"))
