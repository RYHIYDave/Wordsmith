## WHAT THE 210 MELDS DO (hero_melds.gd), by one reader of RULES. A rule (assets/words/hero_melds.json `rules`, made by tools/hero_melds/make.py):
##   on      when: `use` (a use begun), `hit` (on an enemy struck), `crit` (is this hit critical), `critc` (chance added), `more` (damage added), `all` (damage added to every attack of his), `kill`, `die`
##           (anyone's death), `blow` (an enemy has hit him), `back` (Vengeful's or Vengeance's damage given), `soul`, `cost` (life paid), `wave` (a Shockwave), `copy` (a copy or shard landed), `pool` (each
##           enemy in his pool, by `gap`), `inpool` (he himself), `enter`, `leave`, `end` (of a pool), `foes` (every enemy, 4 times a second), `dot` (a tick of Burn, Bleeding, Shock), `live` (the move's
##           own figures as it is made), `stat` (his own: haste, pace, less, unstop), `count` (a number of the shared rules)
##   if      all of: full, wait n, near n, one, alone, boss, hind, slowed, stunheld, frozen, staggered, hexed, poisoned, bleeding, still, bound, smoked, first, last, nth n, uses n (every n-th use), owed k, big k, hurtme, inpool
##   per     wait, near, streak, hindnear: `n` is `each` for each of them, `cap` at most (a whole number where `whole`)
##   every   use (once a use), foe (once a use to each enemy), beat (once in 0.4 s), or seconds to each enemy
##   do      what (act, below), with its own figures
## What they share is hero_words.gd's: the wait, who is near, who stands alone, who is slowed or held, the damage owed, the pools. A hit made here starts no rule again (`busy`).
extends RefCounted

const Words := preload("res://scripts/words.gd")
const HeroMelds := preload("res://scripts/hero_melds.gd")
const ClassWords := preload("res://scripts/class_words.gd")

var hw
var hero
var busy := 0
## (each move's rules now, {event: [rule, ..]}, and the resolved move they were read from)
var sets := [{}, {}, {}]
var _of := [null, null, null]
var _was := [{}, {}, {}]
var any := false
var evs := {}
var _every := {}
var _foes_t := 0.0
## (buffs by stat: {until, k}; the enemy struck again and again; kills' moments; who was near and till when; who was in which pool)
var buffs := {}
var streak := {"id": 0, "n": 0, "t": -99.0}
var killed_at := -99.0
var near_till := {}
var met := {}
var hurt_by := {}
## (told for the checks: [id, do] -> times)
var did := {}
## (the check's own eye on each thing done: called with the rule and the doing of it; null in play)
var watch = null
var _now := {}


func _init(w) -> void:
	hw = w
	hero = w.hero


func fresh_place() -> void:
	_every = {}
	buffs = {}
	streak = {"id": 0, "n": 0, "t": -99.0}
	near_till = {}
	met = {}
	hurt_by = {}


# --- his rules, read anew when a move is resolved anew ---

func read() -> void:
	any = false
	for i in 3:
		var r: Dictionary = hero.loadout.r(i)
		if not is_same(r, _of[i]):
			_of[i] = r
			_was[i] = {}
			var s := {}
			for side in [["melds", "f"], ["melds_behind", "b"]]:
				for id in r.get(side[0], []):
					if HeroMelds.is_meld(id):
						for q in HeroMelds.T()["rules"][id][side[1]]:
							var rule: Dictionary = q.duplicate()
							rule["id"] = id
							rule["side"] = side[1]
							if not s.has(rule["on"]):
								s[rule["on"]] = []
							s[rule["on"]].append(rule)
			sets[i] = s
		any = any or not (sets[i] as Dictionary).is_empty()
	evs = {}
	for i in 3:
		for e in sets[i]:
			evs[e] = true


func has_ev(e: String) -> bool:
	return any and evs.has(e)


## A number of the shared rules changed by a meld of move `i` (-1: of any): `d` where none says it.
func count(what: String, i: int, d: float) -> float:
	if not has_ev("count"):
		return d
	for k in ([i] if i >= 0 else [0, 1, 2]):
		for q in sets[k].get("count", []):
			if q["do"] == what:
				_did(q)
				return float(q["n"])
	return d


func _did(q: Dictionary) -> void:
	var k := "%s %s" % [q["id"], q["do"]]
	did[k] = int(did.get(k, 0)) + 1


# --- the shared questions ---

func holds(q: Dictionary, i: int, c: Dictionary) -> bool:
	var m = c.get("m")
	var u: Dictionary = c.get("u", {})
	for f in q.get("if", []):
		var a: float = float(f[1]) if f.size() > 1 else 0.0
		var ok := false
		match str(f[0]):
			"full": ok = float(u.get("w", 0.0)) >= hw.steps(i) - 0.001
			"wait": ok = float(u.get("w", 0.0)) >= a - 0.001
			"near": ok = hw.near() >= int(a)
			"hindnear": ok = hw.hind_near(a) > 0
			"one": ok = hw.near() == 1
			"alone": ok = m != null and hw.alone(m)
			"notboss": ok = m != null and not m.boss
			"boss": ok = m != null and m.boss
			"hind": ok = m != null and hw.hind(m)
			"slowed": ok = m != null and (m.chill_t > 0.0 or m.still_t > 0.0 or m.time_of() < 0.999 or hw.like_slowed(m))
			"stunheld": ok = m != null and (m.stun_t > 0.0 or m.stagger_t > 0.0 or m.bind_t > 0.0 or m.frozen_t > 0.0 or (count("alone_held", -1, 0.0) > 0.0 and hw.alone(m)))
			"frozen": ok = m != null and bool(c.get("frozen", m.frozen_t > 0.0))
			"staggered": ok = m != null and (m.stun_t > 0.0 or m.stagger_t > 0.0)
			"hexed": ok = m != null and (m.hex_t > 0.0 or hero.wakes != null and hero.wakes.patch_at("hex", m.world) != null)
			"poisoned": ok = m != null and m.poison_t > 0.0
			"bleeding": ok = m != null and (m.bleed_t > 0.0 or m.has_meta("hm_bled"))
			"still": ok = m != null and (m.still_t > 0.0 or m.time_of() < 0.999)
			"bound": ok = m != null and m.bind_t > 0.0
			"smoked": ok = m != null and smoked(m)
			"first": ok = m != null and bool(c.get("first", false))
			# (the Brawler's own row says it blow by blow)
			"last": ok = last(i) if not u.has("last") or hero.cls == "brawler" and i < 2 else bool(u["last"])
			"nth": ok = int(c.get("nth", 0)) % maxi(1, int(a)) == 0 and int(c.get("nth", 0)) > 0
			"owed": ok = float(u.get("owed", 0.0)) >= a
			"uses": ok = int(hero.uses[i]) % maxi(1, int(a)) == 0
			"big": ok = float(u.get("big", 0.0)) >= a
			"hurtme": ok = m != null and (u.get("by", {}) as Dictionary).has(m.get_instance_id())
			"inpool": ok = m != null and hw.pool_of(m) != null
			"copy": ok = hero.city != null and hero.city.copying
			"el": ok = str(c.get("el", "")) == str(f[1])
		if not ok:
			return false
	return true


## How much a rule does: its `n`, or `each` for each of what it counts.
func amount(q: Dictionary, i: int, c: Dictionary) -> float:
	if not q.has("per"):
		return float(q.get("n", 1.0))
	var x := 0.0
	match str(q["per"]):
		"wait": x = float((c.get("u", {}) as Dictionary).get("w", 0.0))
		"near": x = hw.near()
		"streak":
			x = streak["n"] if hw.clock - float(streak["t"]) < 4.0 and (c.get("m") == null or c["m"].get_instance_id() == int(streak["id"])) else 0
		"hindnear": x = hw.hind_near(float(q.get("r", 8.0)))
	# (a second waited is a whole second; the same for what comes one at a time)
	if str(q["per"]) == "wait":
		x = floorf(x + 0.001)
	var v: float = minf(float(q["cap"]), x * float(q["each"]))
	return floorf(v + 0.001) if q.get("whole", false) else v


func last(i: int) -> bool:
	# (the Brawler's row is his own: heroes/brawler.gd)
	if hero.cls == "brawler" and hero.kit != null and hero.kit.has_method("_row_ends") and i < 2:
		return hero.kit._row_ends()
	if hero.cls == "brawler":
		return _big_n % 3 == 0
	return hero.cw != null and hero.cw._live(i)


## (the Brawler's swipe and hold, which his row does not count)
var _big_n := 0


func smoked(m) -> bool:
	return hero._cw != null and hero._cw.smoked.has(m.get_instance_id())


func _may(q: Dictionary, i: int, c: Dictionary) -> bool:
	var e = q.get("every")
	if e == null:
		return true
	var id: int = c["m"].get_instance_id() if c.get("m") != null else 0
	var key := "%s%s%d%s" % [q["id"], q["do"], i, q["on"]]
	if e is String and e != "beat":
		var u: Dictionary = c.get("u", {})
		if u.is_empty():
			return false
		if e == "foe":
			key += str(id)
		if (u["told"] as Dictionary).has(key):
			return false
		u["told"][key] = true
		return true
	var gap := 0.4 if e is String else float(e)
	if not e is String:
		key += str(id)
	if hw.clock < float(_every.get(key, -1.0)):
		return false
	_every[key] = hw.clock + gap
	return true


const ON_IT := ["cull", "bleedmore", "bleedall", "slowlonger", "slowend", "frozenlonger", "again", "after", "bolts", "freeze", "stagger", "knock", "bind", "slow", "chill", "still", "hex", "burn", "dose", "smoke"]
func run(ev: String, i: int, c: Dictionary) -> void:
	if busy > 0 or not has_ev(ev):
		return
	var fallen: bool = ev == "hit" and c["m"].dead
	for k in ([i] if i >= 0 else [0, 1, 2]):
		for q in sets[k].get(ev, []):
			if fallen and ON_IT.has(q["do"]) and not q.has("to"):
				continue
			if holds(q, k, c) and _may(q, k, c):
				var n := amount(q, k, c)
				if n > 0.0 or q["do"] == "pool":
					_did(q)
					_do(q, k, c, n)


func _do(q: Dictionary, i: int, c: Dictionary, n: float) -> void:
	busy += 1
	_now = q
	if watch != null:
		watch.call(q, func() -> void: act(q, i, c, n))
	else:
		act(q, i, c, n)
	busy -= 1


## The sum of what the rules of `ev` add (damage, chance, a stat).
func sum(ev: String, what: String, i: int, c := {}) -> float:
	if not has_ev(ev):
		return 0.0
	var x := 0.0
	for k in ([i] if i >= 0 else [0, 1, 2]):
		for q in sets[k].get(ev, []):
			if q["do"] == what and holds(q, k, c):
				var n := amount(q, k, c)
				if n != 0.0:
					_did(q)
				x += n
	return x


func buff(what: String) -> float:
	var b = buffs.get(what)
	return float(b["k"]) if b != null and hw.clock < float(b["until"]) else 0.0


# --- what a rule does ---

func H():
	return hero.last.high


func foes(at: Vector2, r: float, most := 99, but: Array = []) -> Array:
	return H().near(at, r, most, but)


func slow(m, k: float, secs: float) -> void:
	if m.dead:
		return
	m.chill = maxf(m.chill if m.chill_t > 0.0 else 0.0, k)
	m.chill_t = maxf(m.chill_t, secs)


## A share of a hit of move `i` on `m`, its words with it, starting no rule.
func strike(m, i: int, share: float) -> void:
	if H().ok(m):
		busy += 1
		hw.quiet += 1
		hero.hit_monster(m, i, share, true)
		hw.quiet -= 1
		busy -= 1


func later(t: float, fn: Callable) -> void:
	var q := _now
	hero._after(t, func() -> void:
		busy += 1
		if watch != null:
			watch.call(q, fn)
		else:
			fn.call()
		busy -= 1)


## (`over`: FESTERING's, which may stand above the most doses there are, ten in all)
func dose(m, i: int, n: int, over := false) -> void:
	var r: Dictionary = hero.loadout.r(i)
	var share: float = float(r["poison"]) if float(r["poison"]) > 0.0 else 0.15
	for k in n:
		var was: int = m.poison_n if m.poison_t > 0.0 else 0
		m.dose(hero.avg_hit(i, share), -1.0)
		if over and m.poison_n == was and was < 10:
			m.poison_dps += m.poison_dps / was
			m.poison_n += 1


func burn(m, i: int, secs: float) -> void:
	if m.burn_t <= 0.0:
		m.set_alight(maxf(1.0, hero.avg_hit(i, 0.075)), secs)
	else:
		m.burn_t = maxf(m.burn_t, secs)


func shock(m, i: int) -> void:
	m.shock_by(maxf(1.0, roundf(hero.avg_hit(i, 0.3))), Words.shock_secs(), i)


func boom(at: Vector2, m, i: int, r: float, share: float, hurt := 0.0) -> Array:
	var el: String = hero.loadout.r(i)["element"]
	var dmg: float = hurt if hurt > 0.0 else hero.avg_hit(i, share)
	hero._tell({"t": "burst", "x": at.x, "y": at.y, "r": r, "el": el, "style": "blast", "words": ["volatile"]})
	hero.sfx.play_new_gap("explode", 0.1, -4.0)
	var out := foes(at, r, 99, [m] if m != null else [])
	for o in out:
		o.damage(maxf(1.0, roundf(dmg)), el, false, false, [], false, false, i)
	return out


## The enemies a rule is for: `to` round (within `r` of the blow), me (within `r` of him), next (`n` nearest others within `r`), or the one struck.
func whom(q: Dictionary, c: Dictionary) -> Array:
	var m = c.get("m")
	var at: Vector2 = c["at"] if c.has("at") else (m.world if m != null else hero.world)
	match str(q.get("to", "")):
		"round": return foes(at, float(q["r"]))
		"others": return foes(at, float(q["r"]), 99, [m])
		"me": return foes(hero.world, float(q["r"]))
	return [m] if m != null and is_instance_valid(m) and not m.dead else []


func act(q: Dictionary, i: int, c: Dictionary, n: float) -> void:
	var r: Dictionary = hero.loadout.r(i)
	var m = c.get("m")
	var at: Vector2 = c["at"] if c.has("at") else (m.world if m != null and is_instance_valid(m) else hero.world)
	var secs: float = float(q.get("secs", 0.0))
	match str(q["do"]):
		# (his own)
		"heal": hero.heal_flat(roundf(hero.max_life * n))
		"barrier": H().shield(n, str(q["id"]))
		"frenzy": H().frenzy_up(i, int(n), str(q["id"]))
		"buff":
			var b = buffs.get(q["what"], {"k": 0.0, "until": -1.0})
			buffs[q["what"]] = {"k": minf(float(q.get("cap", n)), (float(b["k"]) if hw.clock < float(b["until"]) and q.has("cap") else 0.0) + n), "until": hw.clock + secs}
		"wave": hero.last.high.surge.cast(i, at if q.get("here", false) else hero.world, float(q.get("share", _wave_share(i))))
		"cloud": _cloud(at, secs)
		"cool":
			if i == 0:
				hw.sooner(n)
			cool(i, n)
		"owe":
			hw.owed[i] = float(hw.owed[i]) + n * (hero.max_life if str(q.get("of", "life")) == "life" else float(c.get("dmg", 0.0)))
		"healof": hero.heal_flat(maxf(1.0, roundf(float(c["dmg"]) * n)))
		"barrierof": H().shield(float(c["dmg"]) * n / maxf(1.0, hero.max_life), str(q["id"]))
		"refund":
			if float((c["u"] as Dictionary).get("paid", 0.0)) > 0.0:
				hero.life = minf(hero.max_life, hero.life + float(c["u"]["paid"]))
				c["u"]["paid"] = 0.0
		"souls":
			for k in int(n):
				for j in [1, 2]:
					cool(j, float(r["reap"]) if float(r["reap"]) > 0.0 else 0.75)
				hero._tell({"t": "reapSoul", "x": at.x, "y": at.y})
				soul()
		"spirits":
			for k in int(n):
				H().raise_at(at + Vector2.from_angle(TAU * k / n) * 0.5, i, float(r["spirit"]) if float(r["spirit"]) > 0.0 else 0.375)
				soul()
		"pool": hw.lay_pool(i, at, float(q.get("r", 1.6)), maxf(n, float(r.get("pool", 0.0))), m)
		"venge": hw.avenge(m, float(hw._any("vengeance")) * n, hw._of_vengeance())
		# (on enemies)
		"knock":
			for o in whom(q, c):
				H().throw(o, at if q.get("out", false) else hero.world, n)
		"stagger":
			for o in whom(q, c):
				if not o.boss:
					o.stagger_t = maxf(o.stagger_t, n * (0.5 if o.elite else 1.0))
					hero._tell({"t": "stagger", "id": o.id, "x": o.world.x, "y": o.world.y})
		"bind":
			for o in whom(q, c):
				if o.boss:
					if q.has("bossSlow"):
						slow(o, float(q["bossSlow"]), n)
				else:
					# (held longer where a blow of the move holds it already)
					o.bind_t = maxf(o.bind_t, n * (0.5 if o.elite or o.champion else 1.0))
					hero._tell({"t": "bind", "id": o.id, "m": o, "secs": o.bind_t})
		"freeze":
			for o in whom(q, c):
				if not o.boss:
					o.freeze_now()
					hero._tell({"t": "freeze", "x": o.world.x, "y": o.world.y})
		"frozenlonger":
			if m.frozen_t > 0.0:
				m.frozen_t = minf(3.0, m.frozen_t + n)
		"chill", "slow":
			for o in whom(q, c):
				slow(o, n, secs)
		"still":
			for o in whom(q, c):
				var was: bool = o.still_t > 0.5
				o.still_k = maxf(o.still_k if o.still_t > 0.0 else 0.0, n * (0.5 if o.boss else 1.0))
				o.still_t = maxf(o.still_t, secs)
				if not was:
					hero._tell({"t": "stillOn", "id": o.id, "m": o, "x": o.world.x, "y": o.world.y, "secs": secs})
		"hex":
			if q.get("one", false):
				for o in hero.monsters.list:
					if o != m and is_instance_valid(o) and o.hex_t > 0.0:
						o.hex_t = 0.0
			for o in whom(q, c):
				var was: bool = o.hex_t > 0.5
				H().curse(o, secs, n)
				if not was:
					hero._tell({"t": "hexOn", "id": o.id, "m": o, "x": o.world.x, "y": o.world.y, "secs": secs})
		"burn":
			for o in whom(q, c):
				burn(o, i, n)
		"dose":
			for o in whom(q, c):
				dose(o, i, int(n) - (1 if q.get("total", false) and float(r["poison"]) > 0.0 else 0), q.get("over", false))
		"shock":
			for o in (foes(at, float(q["r"]), int(n), [m]) if q.has("r") else whom(q, c)):
				shock(o, i)
		"smoke":
			for o in whom(q, c):
				if hero.cw != null:
					hero.cw.smoked[o.get_instance_id()] = {"m": o, "t": maxf(secs, float((hero.cw.smoked.get(o.get_instance_id(), {}) as Dictionary).get("t", 0.0))), "k": n, "i": i, "born": hero.cw.clock}
		"bleedmore":
			if m.bleed_t > 0.0:
				m.bleed_dps *= 1.0 + n
			else:
				hero.last.bleed_monster(m, hero.avg_hit(i, 0.11) * (1.0 + n), 4.0)
		"bleedall":
			if m.bleed_t > 0.0:
				var all: float = m.bleed_dps * m.bleed_t
				m.bleed_t = 0.0
				m.damage(maxf(1.0, roundf(all)), "phys", false, false, [], false, true, i)
		"bleedof": hero.last.bleed_monster(m, float(c["dmg"]) * n / secs, secs)
		"slowlonger":
			if m.chill_t > 0.0:
				m.chill_t = minf(8.0, m.chill_t + n)
			if m.still_t > 0.0:
				m.still_t = minf(8.0, m.still_t + n)
		"slowend":
			m.chill_t = 0.0
			m.still_t = 0.0
		"pull":
			for o in whom(q, c):
				if o != m and not o.boss:
					var to: Vector2 = hero.world if q.get("tome", false) else at
					var d: float = o.world.distance_to(to)
					if d > 0.8:
						hero.melds._slide(o, (to - o.world) / d * minf(n, d - 0.7), 6)
			hero._tell({"t": "pull", "x": at.x, "y": at.y, "r": float(q.get("r", 1.5))})
		"pullalone":
			for o in foes(hero.world, float(q["r"])):
				if hw.alone(o) and not o.boss:
					var d: float = o.world.distance_to(hero.world)
					if d > 1.2:
						hero.melds._slide(o, (hero.world - o.world) / d * (d - 1.1), 6)
					break
		"pullhurt":
			for o in _hurters(c):
				var d: float = o.world.distance_to(hero.world)
				if d > 1.0 and not o.boss:
					hero.melds._slide(o, (hero.world - o.world) / d * minf(n, d - 0.9), 6)
		# (to the middle of the pool it stands in)
		"pullto":
			var d: float = m.world.distance_to(at)
			if d > 0.3 and not m.boss:
				hero.melds._slide(m, (at - m.world) / d * minf(n, d), 10)
		"cull": hero.last.cull_monster(m, n, i)
		# (damage)
		"again":
			for k in int(n):
				later(0.1 * (k + 1), func() -> void: strike(m, i, float(c.get("frac", 1.0)) * float(q.get("share", 1.0))))
		"after":
			for k in int(n):
				later(1.0 * (k + 1), func() -> void: strike(m, i, float(c.get("frac", 1.0)) * float(q["share"])))
		"splash":
			for o in foes(at, float(q["r"]), 99, [m]):
				strike(o, i, float(c.get("frac", 1.0)) * n)
			hero._tell({"t": "vastSplash", "x": at.x, "y": at.y, "r": float(q["r"]), "ids": [], "el": r["element"]})
		"line", "beyond":
			var way: Vector2 = (at - hero.world).normalized() if at.distance_to(hero.world) > 0.2 else hero.face
			var from: float = 3.0 if q["do"] == "beyond" else 0.0
			var len: float = from + n if q["do"] == "beyond" else float(q["len"])
			for o in H().on_line(at, way, len, 0.6, [m]):
				if (o.world - at).dot(way) > from:
					strike(o, i, float(c.get("frac", 1.0)) * float(q["share"]))
			hero._tell({"t": "pierceLine", "x0": at.x, "y0": at.y, "x1": at.x + way.x * len, "y1": at.y + way.y * len})
		"bolts":
			for k in int(n):
				later(1.0 * (k + 1), func() -> void: _bolt(m, i, float(q["share"])))
		"boltnext":
			for o in [m] + foes(at, float(q["r"]), int(n) - 1, [m]):
				_bolt(o, i, float(q["share"]))
		"copies":
			var to: Array = _hurters(c) if q.get("hurters", false) else ([m] if q.get("same", false) else foes(at, 6.0, int(n), [m]))
			for k in int(n):
				if not to.is_empty():
					var o = to[k % to.size()]
					later(0.08 * (k + 1), func() -> void:
						if H().ok(o):
							hero.city._copy_hit(o, i, float(c.get("frac", 1.0)) * float(q["share"]), "copy"))
			hero._tell({"t": "split", "x": at.x, "y": at.y, "dx": 0.0, "dy": 1.0, "to": to.map(func(o): return {"x": o.world.x, "y": o.world.y, "secs": 0.15}), "fly": false})
		"blast": boom(at, null, i, float(q["r"]), n)
		"boom":
			# (Volatile's own explosion is this one: melds.gd explode asks boom_r; else one of its own)
			# (PROFANE: whoever dies in the pool, by whatever; his own kill by this attack has burst already)
			if float(r["volatile"]) <= 0.0 or not m.has_meta("hm_boomed"):
				m.set_meta("hm_boomed", true)
				boomed(boom(at, m, i, n, 0.0, maxf(1.0, m.max_life * 0.09)), i)
		"give":
			for o in (foes(at, float(q["r"]), 99, [m]) if not q.has("len") else H().on_line(at, (at - hero.world).normalized(), float(q["len"]), 0.6, [m])):
				o.damage(maxf(1.0, roundf(float(c["dmg"]) * n)), "phys", false, false, [], false, false, i)
		"giveagain":
			var d: float = float(c["dmg"])
			later(float(q.get("after", 0.15)), func() -> void:
				if H().ok(m):
					m.damage(maxf(1.0, roundf(d * n)), "phys", false, false, [], false, false, i))


## Move `i` ready `secs` sooner (a hero with a kit keeps his waits there: heroes/kit.gd cd).
func cool(i: int, secs: float) -> void:
	if hero.kit == null:
		H().cool_move(i, secs)
	elif float(hero.kit.cd[i]) > 0.0:
		hero.kit.cd[i] = maxf(0.01, float(hero.kit.cd[i]) - secs)


func _bolt(m, i: int, share: float) -> void:
	if H().ok(m):
		hero._tell({"t": "arc", "x0": m.world.x, "y0": m.world.y, "x1": m.world.x, "y1": m.world.y, "sky": true})
		H().hit(m, i, share, "lightning")


func _hurters(c: Dictionary) -> Array:
	var out: Array = []
	for id in (c.get("u", {}) as Dictionary).get("by", {}):
		var o = instance_from_id(id)
		if o != null and is_instance_valid(o) and not o.dead:
			out.append(o)
	return out


func _wave_share(i: int) -> float:
	var s: float = float(hero.loadout.r(i)["surge"])
	return s if s > 0.0 else 0.6


func _cloud(at: Vector2, secs: float) -> void:
	if hero.cw == null:
		return
	var R: float = float(ClassWords.T()["smoke"]["cloudR"]) if ClassWords.T().has("smoke") else 1.6
	# (one of his own lying there lasts so long instead)
	for o in hero.cw.clouds:
		if Vector2(o["x"], o["y"]).distance_to(at) < 1.0:
			o["dur"] = maxf(float(o["dur"]), float(o["t"]) + secs)
			return
	hero.cw.clouds.append({"x": at.x, "y": at.y, "r": R, "t": 0.0, "dur": secs})
	hero._tell({"t": "cwCloud", "x": at.x, "y": at.y, "r": R})


# --- the moments (hero_words.gd hands them on) ---

## A move not being made has its figures as they stand now (`live`): its area, its Burn, its copies; once it begins they stay till it ends.
func step(dt: float) -> void:
	read()
	if not any:
		return
	for i in 3:
		if sets[i].has("live") and not hw.making(i):
			live(i, {"w": minf(float(hw.wait[i]), hw.steps(i)), "owed": float(hw.owed[i]) / maxf(1.0, hero.max_life), "last": false})
	_foes_t -= dt
	if _foes_t <= 0.0:
		_foes_t = 0.25
		if has_ev("foes"):
			for m in hero.monsters.list.duplicate():
				if hw._there(m):
					run("foes", -1, {"m": m, "at": m.world})
	if has_ev("pool") or has_ev("enter") or has_ev("leave"):
		_step_pools()
	if has_ev("inpool"):
		for p in hw.pools:
			if hero.world.distance_to(Vector2(p["x"], p["y"])) <= float(p["r"]) + 0.3:
				run("inpool", int(p["i"]), {"at": hero.world})
				break


const PLAIN := {"size": ["size"], "burn_t": ["burn_t"], "burn_k": ["burn_k"], "bleed": ["bleed", "thorns"], "split_more": ["split_more"], "shards_more": ["shards_more"]}
func live(i: int, u: Dictionary) -> void:
	var r: Dictionary = hero.loadout.r(i)
	var w: Dictionary = _was[i]
	for q in sets[i].get("live", []):
		for k in (PLAIN.get(q["do"], ["zone"]) as Array):
			if not w.has(k):
				var v = r.get(k, {"burn_t": 1.0, "burn_k": 1.0}.get(k, 0.0))
				w[k] = v.duplicate() if v is Dictionary else v
	for k in w:
		r[k] = w[k].duplicate() if w[k] is Dictionary else w[k]
	for q in sets[i].get("live", []):
		if not holds(q, i, {"u": u}):
			continue
		var n := amount(q, i, {"u": u})
		if n <= 0.0:
			continue
		_did(q)
		match str(q["do"]):
			"size", "burn_k", "bleed":
				for k in PLAIN[q["do"]]:
					r[k] = float(r[k]) * (1.0 + n)
			# (seconds: Burn lasts 3 s times this)
			"burn_t": r["burn_t"] = float(r["burn_t"]) + n / (3.0 * float(r["last"]))
			"split_more", "shards_more": r[q["do"]] = float(r[q["do"]]) + n
			"zone_dur", "zone_dps":
				if r["zone"] is Dictionary:
					r["zone"][str(q["do"]).trim_prefix("zone_")] = float(r["zone"]["dur"]) + n if q["do"] == "zone_dur" else float(r["zone"]["dps"]) * (1.0 + n)


## A use begun (hero_words.gd cast), `u` its record.
func cast(i: int, u: Dictionary) -> void:
	u["told"] = {}
	if i == 2:
		_big_n += 1
	u["last"] = last(i)
	u["by"] = hurt_by.get(i, {})
	hurt_by[i] = {}
	if sets[i].has("live"):
		live(i, u)
	run("use", i, {"u": u, "at": hero.world})


## A hit of move `i` about to land: what it adds to the hit.
func more(m, i: int, u: Dictionary) -> float:
	var c := {"m": m, "u": u, "first": not m.has_meta("hm_met")}
	if busy > 0 or not has_ev("more"):
		return 0.0
	# (BLUDGEONING: so much in all on a Staggered one, Ruthless's own part taken off)
	var to: float = sum("more", "moreto", i, c)
	return sum("more", "more", i, c) + (maxf(0.0, to - float(hero.loadout.r(i).get("ruthless", 0.0)) - (hw.ruth_k if hw.ruth_t > 0.0 else 0.0)) if to > 0.0 else 0.0)


func more_all(m) -> float:
	return sum("all", "more", -1, {"m": m})


func sure(m, i: int, u: Dictionary) -> bool:
	if busy > 0 or not has_ev("crit") and not has_ev("critc"):
		return false
	var c := {"m": m, "u": u, "first": not m.has_meta("hm_met"), "nth": (int(m.get_meta("hm_row", 0)) if hw.clock - float(m.get_meta("hm_row_t", -9.0)) < 1.0 else 0) + 1}
	for q in sets[i].get("crit", []):
		if holds(q, i, c) and _may(q, i, c):
			_did(q)
			return true
	return randf() < sum("critc", "crit", i, c)


## It has landed (alive or dead).
func struck(m, i: int, dmg: float, frac: float, quiet: bool, was_frozen: bool) -> void:
	if not any or i < 0 or i > 2 or busy > 0:
		return
	var id: int = m.get_instance_id()
	if int(streak["id"]) != id or hw.clock - float(streak["t"]) > 4.0:
		streak = {"id": id, "n": 0, "t": hw.clock}
	streak["n"] = int(streak["n"]) + 1
	streak["t"] = hw.clock
	var u: Dictionary = hw._use(i)
	# (MATCHED: how many blows have followed one on the other)
	m.set_meta("hm_row", (int(m.get_meta("hm_row", 0)) if hw.clock - float(m.get_meta("hm_row_t", -9.0)) < 1.0 else 0) + 1)
	m.set_meta("hm_row_t", hw.clock)
	var first: bool = not m.has_meta("hm_met")
	m.set_meta("hm_met", true)
	var nth: int = int(m.get_meta("hm_n", 0)) + 1
	m.set_meta("hm_n", nth)
	# (a killing blow too does what is for him, for the floor and for the others; what is for the one struck finds him dead: ON_IT, `whom`, `strike`)
	if true:
		run("hit", i, {"m": m, "u": u, "at": m.world, "dmg": dmg, "frac": frac, "first": first, "nth": nth, "frozen": was_frozen, "quiet": quiet})


## (hero.gd killed) One falls, by whatever: what it had is over once it lies, and GRISLY asks a moment later.
func falls(m) -> void:
	killed_at = hw.clock
	if m.bleed_t > 0.0:
		m.set_meta("hm_bled", true)


func killed(m, i: int) -> void:
	if i >= 0 and i <= 2:
		run("kill", i, {"m": m, "u": hw._use(i), "at": m.world})


func died(m) -> void:
	if hw.near_stay > 0.0 and m.world.distance_to(hero.world) <= hw.near_r():
		near_till[m.get_instance_id()] = hw.clock + hw.near_stay
	run("die", -1, {"m": m, "at": m.world})


## How wide what Volatile kills explodes, and whom it struck.
func boom_r(m, i: int, r: float) -> float:
	if (has_ev("kill") or has_ev("die")) and i >= 0 and i <= 2:
		m.set_meta("hm_boomed", true)
		for q in sets[i].get("kill", []) + sets[i].get("die", []):
			if q["do"] == "boom" and holds(q, i, {"m": m, "u": hw._use(i)}):
				r = maxf(r, float(q["n"]))
				_did(q)
				did["%s boom grown" % q["id"]] = 1
	return r


func boomed(who: Array, i: int) -> void:
	for o in who:
		if is_instance_valid(o) and not o.dead:
			for q in sets[i].get("boomed", []):
				_did(q)
				_do(q, i, {"m": o, "at": o.world}, float(q["n"]))


func blow(src, dmg: float) -> void:
	if src == null or not is_instance_valid(src) or not src.has_method("damage"):
		return
	for i in 3:
		if not hurt_by.has(i):
			hurt_by[i] = {}
		hurt_by[i][src.get_instance_id()] = true
	if not src.dead:
		run("blow", -1, {"m": src, "at": src.world, "dmg": dmg})


func gave(m, i: int, dmg: float) -> void:
	run("back", i, {"m": m, "u": hw._use(i), "at": m.world, "dmg": dmg})


func soul() -> void:
	if has_ev("soul"):
		var b := busy
		busy = 0
		run("soul", -1, {"at": hero.world})
		busy = b


func paid(i: int, n: float, u: Dictionary) -> void:
	u["paid"] = n
	run("cost", i, {"u": u, "dmg": n, "at": hero.world})


## (class_words.gd surged, dodged) A Shockwave or a Surge round `at`.
func waved(i: int, at: Vector2) -> void:
	if has_ev("wave"):
		for m in foes(at, 3.0):
			run("wave", i, {"m": m, "at": m.world})


## Whom the copies fly at first: the slowed and held (Preying), those that hit him last (Payback).
func split_to(i: int, near: Array) -> Array:
	if not has_ev("count"):
		return near
	var hind: bool = count("copies_hind", i, 0.0) > 0.0
	var back: bool = count("copies_hurt", i, 0.0) > 0.0
	if not hind and not back:
		return near
	var by: Dictionary = (hw._use(i) as Dictionary).get("by", {})
	var first := near.filter(func(o): return hw.hind(o) if hind else by.has(o.get_instance_id()))
	return first + near.filter(func(o): return not first.has(o))


func copied(m, i: int) -> void:
	run("copy", i, {"m": m, "at": m.world})


## Who steps into a pool and out of it, and what it does to those in it.
func _step_pools() -> void:
	for p in hw.pools:
		if not p.has("who"):
			p["who"] = {}
		var c0 := Vector2(p["x"], p["y"])
		for m in hero.monsters.list.duplicate():
			if not hw._there(m):
				continue
			var id: int = m.get_instance_id()
			var inside: bool = m.world.distance_to(c0) <= float(p["r"]) + float(m.r) * 0.5
			var c := {"m": m, "at": c0, "pool": p}
			if inside and not p["who"].has(id):
				p["who"][id] = true
				if not (p.get("first", false) and sets[int(p["i"])].get("enter", []).any(func(q): return q.get("once", false))):
					run("enter", int(p["i"]), c)
				p["first"] = true
			elif not inside and p["who"].get(id, false):
				p["who"][id] = false
				run("leave", int(p["i"]), c)
			if inside:
				run("pool", int(p["i"]), c)


func pool_ends(p: Dictionary) -> void:
	run("end", int(p["i"]), {"at": Vector2(p["x"], p["y"])})


## (monster.gd _take) More of what burns, bleeds or is shocked on it.
func dot_k(m, el: String, dot: bool) -> float:
	if not dot or not has_ev("dot"):
		return 1.0
	return 1.0 + sum("dot", "dotmore", -1, {"m": m, "el": el})
