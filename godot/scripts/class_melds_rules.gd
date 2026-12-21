## THE CLASS MELDS AT WORK (class_melds.gd; docs/design/class_melds.md, each one's own twist): Smoking's melds and Charging's, in
## his moves and on a monster that carries one. A melded word does the work of both its words already (words.gd resolve; Smoking's
## and Charging's own: class_words.gd); here is each one's TWIST, reached from Smoking's and Charging's own moments (class_words.gd:
## a hit that Smokes, a Smoke Cloud laid, the lunge, the Unstoppable gained, shrugged and ended, a blow that misses him in the smoke,
## a blow that Blinds him, a monster's lunge) and the game's (a kill, Surging's Shockwave, his dodge, a copy of Splitting's).
## Their numbers: class_melds.json `tune`, each read with the number it is made with (`n`). What is told is drawn by
## fx_class_melds.gd ({t: "cm", id, what, ...}); what is the enemy's is told with `foe`, drawn in his pink and gold.
## Made only with class_melds.gd on (class_words.gd makes this with it).
extends RefCounted

const CM := preload("res://scripts/class_melds.gd")
const Words := preload("res://scripts/words.gd")

var cw
var hero
var clock := 0.0
var _later: Array = []
var _once := {}
var _heard := {}
## (per move: how many it has Smoked this use, for Flue; and its uses for Breaker)
var _smoked_n: Array = [0, 0, 0]
## (the lunge's blow: {m, i, until, went, from, to, ids}; Gallop's last lunge; Ridedown's lunge ready; Ambuscade's sure blow)
var lunge_hit := {}
var _gallop_at := -99.0
var _ride := false
var _amb := {}
## (the Unstoppable now: the class melds behind the move that made it; ended: what it was)
var unstop_ids: Array = []
var _was_unstop := false
var _unstop_hit := {}
var _unstop_got := 0.0
var _track: Array = []
var _track_from := Vector2.INF
## (the clouds known, by their own key: {melds, i, seen, inside, held, ...}; the spirits seen and those made of smoke)
var _clouds := {}
var _spirit_seen := {}
var smoke_spirits := {}
## (his own on the hero from a monster's twist: Veilshot's mark, Thunderstride's shock; Smogbank's rings; the foe's grounds)
var foe_mark := {}
var foe_shock_t := 0.0
var foe_rings: Array = []
var foe_grounds: Array = []
## (for the checks: what each has done, "id:what" -> times)
var told := {}


func _init(c) -> void:
	cw = c
	hero = c.hero


func fresh() -> void:
	_later = []
	lunge_hit = {}
	_clouds = {}
	_spirit_seen = {}
	smoke_spirits = {}
	foe_rings = []
	foe_grounds = []
	foe_mark = {}
	_amb = {}


# --- who has what ---

static func n(id: String, key: String, d := 0.0) -> float:
	return float(CM.tune(id).get(key, d))


## His class melds in front of move `i` (`fs`) and behind (`bs`).
func fs(i: int) -> Array:
	if i < 0 or i > 2 or hero.loadout == null:
		return []
	return (hero.loadout.r(i).get("melds", []) as Array).filter(func(m): return CM.is_meld(m))


func bs(i: int) -> Array:
	if i < 0 or i > 2 or hero.loadout == null:
		return []
	return (hero.loadout.r(i).get("melds_behind", []) as Array).filter(func(m): return CM.is_meld(m))


func f_has(i: int, id: String) -> bool:
	return fs(i).has(id)


func b_has(i: int, id: String) -> bool:
	return bs(i).has(id)


## The first of his moves with `id` behind, or -1.
func any_b(id: String) -> int:
	for i in 3:
		if bs(i).has(id):
			return i
	return -1


func H():
	return hero.last.high


func once(key: String, gap: float) -> bool:
	if clock - float(_once.get(key, -99.0)) < gap:
		return false
	_once[key] = clock
	return true


func later(t: float, fn: Callable) -> void:
	_later.append({"t": clock + t, "fn": fn})


## A telling for the looks and the checks.
func tell(id: String, what: String, at: Vector2, more := {}) -> void:
	var k := "%s:%s" % [id, what]
	told[k] = int(told.get(k, 0)) + 1
	var e := {"t": "cm", "id": id, "what": what, "x": at.x, "y": at.y}
	e.merge(more)
	hero._tell(e)


## A sound already in the game, no oftener than `gap`.
func sound(name: String, db := -4.0, gap := 0.15) -> void:
	if clock - float(_heard.get(name, -99.0)) < gap:
		return
	_heard[name] = clock
	hero.sfx.play(name, db)


func ok(o) -> bool:
	return o != null and is_instance_valid(o) and not o.dead and o.state != "rise" and (hero.monsters == null or not hero.monsters.shut_in(o))


func near(at: Vector2, r: float, but: Array = []) -> Array:
	var out: Array = []
	if hero.monsters == null:
		return out
	for q in hero.monsters.list:
		if not ok(q) or but.has(q) or q.state == "sleep" or q.world.distance_to(at) > r + q.r * 0.5:
			continue
		out.append(q)
	out.sort_custom(func(a, b): return a.world.distance_to(at) < b.world.distance_to(at))
	return out


## A hit of the twist's own on `o`: `share` of move `i`'s hit, of `el` (its move's own if "").
func hit(o, i: int, share: float, el := "") -> void:
	if ok(o):
		H().hit(o, maxi(0, i), share, el)


# --- Smoke, as Smoking lays it ---

## `m` Smoked for `secs` by move `i` (as Smoking in front does), the twist `id` its looks'.
func smoke(m, secs: float, i: int, id := "") -> void:
	if not ok(m):
		return
	var S: Dictionary = cw.S()
	# (a boss, or one of Smoke's five named fights, misses half as often: class_words.gd SMOKE_BOSSES)
	var k: float = float(S["miss"]) * (float(S["boss"]) if cw.smoke_boss(m) else 1.0)
	var key: int = m.get_instance_id()
	var was = cw.smoked.get(key)
	if was != null:
		was["t"] = maxf(float(was["t"]), secs)
		return
	cw.smoked[key] = {"m": m, "t": secs, "k": k, "i": i, "born": clock}
	hero._tell({"t": "cwSmoke", "m": m, "x": m.world.x, "y": m.world.y, "fresh": true})
	if id != "":
		tell(id, "smoke", m.world)


## HAZE (its Shroud, its Witchsmoke): whether `o`, outside the cloud at `mid` (`R` round), is one it has hidden him from, searching
## for him: he in it, `o` near. Never a boss, nor one of Smoke's five named fights: they never lose him (class_words.gd SMOKE_BOSSES).
func hidden_from_out(o, hero_in: bool, mid: Vector2, R: float) -> bool:
	return hero_in and o.world.distance_to(mid) <= R + 3.2 and not cw.smoke_boss(o)


func smoked(m) -> bool:
	return ok(m) and cw.smoked.has(m.get_instance_id())


## Has `m` lost sight of him (Smoked, he beyond its sight; never a boss, nor one of Smoke's five: class_words.gd SMOKE_BOSSES)?
func lost(m) -> bool:
	return smoked(m) and not cw.smoke_boss(m) and m.world.distance_to(hero.world) > float(cw.S()["sight"])


func in_cloud(p: Vector2, c: Dictionary) -> bool:
	return p.distance_to(Vector2(c["x"], c["y"])) <= float(c["r"])


## His cloud he stands in now that carries `id` behind, or {}.
func his_cloud(id := "") -> Dictionary:
	for c in cw.clouds:
		if in_cloud(hero.world, c) and (id == "" or (_info(c).get("melds", []) as Array).has(id)):
			return c
	return {}


func _ckey(c: Dictionary) -> String:
	return "%d,%d" % [roundi(float(c["x"]) * 10.0), roundi(float(c["y"]) * 10.0)]


func _info(c: Dictionary) -> Dictionary:
	return _clouds.get(_ckey(c), {})


# =====================================================================================================================
# HIS MOVES

## (class_words.gd wake) A Smoke Cloud laid (or laid again) by move `i`.
func laid(i: int, c: Dictionary, fresh_cloud: bool) -> void:
	var ids := bs(i)
	var key := _ckey(c)
	_clouds[key] = {"melds": ids, "i": i, "seen": {}, "inside": {}, "lost": {}, "at": clock, "x": c["x"], "y": c["y"], "r": c["r"], "breathe": clock + n("downdraft", "breathe", 1.5) * 0.5}
	var r: Dictionary = hero.loadout.r(i)
	# HAZE: Lasting does not lengthen the cloud
	if ids.has("haze"):
		c["dur"] = float(r.get("smoke_cloud", c["dur"]))
	for id in ids:
		tell(id, "cloud", Vector2(c["x"], c["y"]), {"r": c["r"]})
	# PLUME: six shards of soot from its middle
	if ids.has("plume") and fresh_cloud:
		var mid := Vector2(c["x"], c["y"])
		var cnt := int(n("plume", "shards", 6))
		var hits: Array = []
		for k in cnt:
			var a := TAU * float(k) / float(cnt)
			var way := Vector2(cos(a), sin(a))
			for o in H().on_line(mid, way, n("plume", "shardLen", 3.0), 0.35, hits):
				hits.append(o)
				hit(o, i, n("plume", "shard", 0.25))
				smoke(o, float(cw.S()["secs"]), i)
				break
		tell("plume", "shards", mid, {"n": cnt, "len": n("plume", "shardLen", 3.0)})
		sound("smoke_puff", -3.0)
	# FLUE: smoke rising along the line, a moment after
	if ids.has("flue"):
		var a0: Vector2 = hero.world
		var a1 := Vector2(c["x"], c["y"])
		later(n("flue", "wait", 0.5), func() -> void:
			var d := a1 - a0
			if d.length() < 0.2:
				d = hero.face * 2.0
			var way := d.normalized()
			for o in H().on_line(a0, way, d.length() + 1.0, n("flue", "wide", 0.6)):
				smoke(o, float(cw.S()["secs"]), i)
			tell("flue", "line", a0, {"x1": a0.x + way.x * (d.length() + 1.0), "y1": a0.y + way.y * (d.length() + 1.0)})
			sound("smokestep", -4.0))


## (class_words.gd used) A use of move `i`; `got`: it made him Unstoppable.
func used(i: int, got: bool) -> void:
	_smoked_n[i] = 0
	var ids := bs(i)
	# LANCER behind: the nearest enemy within 6 tiles Marked
	if ids.has("lancer"):
		var c := near(hero.world, n("lancer", "reach", 6.0))
		if not c.is_empty():
			H().mark(c[0], "lancer")
			tell("lancer", "mark", c[0].world)
	if not got:
		return
	for id in ids:
		if not unstop_ids.has(id):
			unstop_ids.append(id)
	_unstop_got = clock
	for id in ids:
		tell(id, "unstoppable", hero.world)
	# BREAKER: a Surge round him
	if ids.has("breaker"):
		H().blast(i, hero.world, n("breaker", "surgeR", 2.0), n("breaker", "surge", 0.6), "nova")
		tell("breaker", "surge", hero.world, {"r": n("breaker", "surgeR", 2.0)})
		sound("surge_wave", -3.0)
	# HAUL: every enemy within 3 tiles pulled toward him
	if ids.has("haul"):
		for o in near(hero.world, n("haul", "reach", 3.0)):
			_pull(o, hero.world, n("haul", "draw", 1.2))
		tell("haul", "pull", hero.world, {"r": n("haul", "reach", 3.0)})
		sound("hook", -4.0)
	# (who is struck by his while it lasts: the first comer bound, the first weak one culled)
	_unstop_hit = {}


## `m` held where it stands for `secs` (an elite for half; never a boss): Binding's hold made longer where it holds already.
func _hold(m, secs: float) -> bool:
	if not ok(m) or m.boss:
		return false
	if m.bind_t > 0.0:
		var B: Dictionary = Words.data()["city"]["bind"]
		var t := secs * (float(B["elite"]) if (m.elite or m.champion) else 1.0)
		m.bind_t = maxf(m.bind_t, t)
		m.bind_again = maxf(m.bind_again, m.bind_t + float(B["again"]))
		return true
	return H().bind(m, secs) > 0.0


func _pull(o, to: Vector2, far: float) -> void:
	if not ok(o) or o.boss:
		return
	var d: Vector2 = to - o.world
	var go := minf(far, d.length() - 0.7)
	if go > 0.05:
		o.throw_from(o.world - d.normalized(), go, 0.2)


## (hero.gd hit_monster) How much harder a hit of move `i` on `m` is, of these.
func hit_k(m, i: int) -> float:
	var k := 1.0
	var F := fs(i)
	if F.is_empty() and lunge_hit.is_empty():
		return k
	# BLACKJACK: a Blindside on one already Smoked
	if F.has("blackjack") and smoked(m) and float(m.m52.get("cm_bj", -9.0)) <= clock:
		k *= 1.0 + n("blackjack", "more", 0.3)
		m.m52["cm_bj"] = clock + n("blackjack", "again", 2.0)
		m.m52["cm_bj_now"] = true
	# WITCHSMOKE: Hexed and lost
	if F.has("witchsmoke") and m.hex_t > 0.0 and lost(m):
		k *= 1.0 + n("witchsmoke", "more", 0.15)
	# BULLRUSH: the longer the lunge, the harder
	if F.has("bullrush") and _after_lunge(m, i):
		k *= 1.0 + n("bullrush", "perTile", 0.1) * float(lunge_hit["went"])
	return k


func _after_lunge(m, i: int) -> bool:
	return not lunge_hit.is_empty() and int(lunge_hit["i"]) == i and clock <= float(lunge_hit["until"]) and (m == null or lunge_hit["m"] == m)


## (hero.gd hit_monster) Whether a hit of move `i` on `m` is a certain critical, of these.
func sure(m, i: int) -> bool:
	var F := fs(i)
	# VEILSHOT: the first hit on one that has lost him
	if F.has("veilshot") and lost(m) and not bool(m.m52.get("cm_vs", false)):
		m.m52["cm_vs"] = true
		tell("veilshot", "crit", m.world)
		return true
	if b_has(i, "veilshot") and not his_cloud().is_empty():
		var c := his_cloud()
		if not in_cloud(m.world, c) and once("veilshot_b", n("veilshot", "again", 1.5)):
			tell("veilshot", "crit", m.world)
			return true
	# LANCER: the blow after a lunge of 2 tiles or more
	if F.has("lancer") and _after_lunge(m, i) and float(lunge_hit["went"]) >= float(cw.C()["min"]) - 0.001:
		tell("lancer", "crit", m.world)
		return true
	# AMBUSCADE: the lunge at one that had lost him
	if F.has("ambuscade") and not _amb.is_empty() and _amb["m"] == m and clock <= float(_amb["until"]):
		_amb = {}
		tell("ambuscade", "crit", m.world)
		return true
	return false


## (class_words.gd struck) A hit of move `i` landed on `m` (alive), Smoking's smoke laid; `was`: it was Smoked before it.
func struck(m, i: int, r: Dictionary, was: bool) -> void:
	var F := fs(i)
	var B := bs(i)
	if not ok(m):
		return
	var key: int = m.get_instance_id()
	var sm = cw.smoked.get(key)
	if sm != null and not sm.has("i"):
		sm["i"] = i
	# BLACKJACK: the Blindside's Stagger
	if bool(m.m52.get("cm_bj_now", false)):
		m.m52.erase("cm_bj_now")
		if not m.boss:
			m.stun_for(n("blackjack", "stagger", 0.4))
		tell("blackjack", "blindside", m.world)
		sound("haymaker", -6.0, 0.3)
	# CINDERHAZE: one already Smoked catches
	if F.has("cinderhaze") and was:
		cw.smoked.erase(key)
		for o in [m] + near(m.world, n("cinderhaze", "r", 1.0), [m]):
			hit(o, i, n("cinderhaze", "burst", 0.4), "fire")
		tell("cinderhaze", "ignite", m.world, {"r": n("cinderhaze", "r", 1.0)})
		sound("fire_pop", -4.0)
	# SLIPSTREAM: a Smoked one struck, a Speed Burst
	if F.has("slipstream") and was and once("slip", n("slipstream", "again", 2.0)):
		_burst(n("slipstream", "burst", 1.0))
		tell("slipstream", "burst", hero.world)
	# SMOKESTACK: Smoked ones thrown back
	if F.has("smokestack") and smoked(m) and not m.boss and float(m.m52.get("cm_ss", -9.0)) <= clock:
		m.m52["cm_ss"] = clock + 0.5
		H().throw(m, hero.world, n("smokestack", "throw", 1.0))
		tell("smokestack", "throw", m.world)
	# MIRAGE: the second strike of an attack Smokes round what it hits
	if F.has("mirage"):
		var last_at: float = float(m.m52.get("cm_mi_at", -9.0))
		if clock - last_at <= 0.35 and int(m.m52.get("cm_mi_i", -1)) == i:
			for o in near(m.world, n("mirage", "r", 1.0)):
				smoke(o, float(cw.S()["secs"]), i)
			tell("mirage", "second", m.world)
			m.m52["cm_mi_at"] = -9.0
		else:
			m.m52["cm_mi_at"] = clock
			m.m52["cm_mi_i"] = i
	# FLUE: each Smoked after the first, twice as long
	if F.has("flue") and float(r.get("smoke", 0.0)) > 0.0:
		_smoked_n[i] += 1
		if _smoked_n[i] > 1 and sm != null:
			sm["t"] = float(cw.S()["secs"]) * float(r.get("last", 1.0)) * n("flue", "longer", 2.0)
			tell("flue", "long", m.world)
	# FOGBOUND: held while it is Smoked
	if F.has("fogbound") and sm != null and float(r.get("bind", 0.0)) > 0.0:
		var secs := minf(float(sm["t"]), n("fogbound", "most", 3.0))
		if _hold(m, secs):
			tell("fogbound", "hold", m.world, {"secs": secs})
	# WITCHSMOKE: Hexed while it is Smoked
	if F.has("witchsmoke") and sm != null:
		H().curse(m, float(sm["t"]), n("witchsmoke", "hex", 0.2))
		tell("witchsmoke", "hex", m.world)
	# SMOGBANK: the smoke spreads to those by it
	if F.has("smogbank"):
		for o in near(m.world, n("smogbank", "r", 1.0), [m]):
			smoke(o, float(cw.S()["secs"]) * float(r.get("last", 1.0)), i)
		tell("smogbank", "spread", m.world, {"r": n("smogbank", "r", 1.0)})
	# GARROTE: culled lower, one that has lost him
	if F.has("garrote") and lost(m):
		if hero.last.cull_monster(m, n("garrote", "under", 0.25), i):
			tell("garrote", "cull", m.world)
			return
	# --- behind: what a hit does from his cloud, or while he is Unstoppable
	if B.has("blackjack") and not his_cloud("blackjack").is_empty() and float(r.get("might", 0.0)) > 0.0:
		var more: float = float(r["might"])
		hero.might = minf(hero.might + more, more * hero.most_might())
		hero.might_each = more
		hero.might_t = maxf(hero.might_t, 5.0 * float(r.get("last", 1.0)))
		tell("blackjack", "might", hero.world)
	if B.has("smogbank"):
		for c in cw.clouds:
			if in_cloud(m.world, c):
				for o in near(Vector2(c["x"], c["y"]), float(c["r"]), [m]):
					if in_cloud(o.world, c):
						hit(o, i, n("smogbank", "spill", 0.25))
				tell("smogbank", "spill", Vector2(c["x"], c["y"]), {"r": c["r"]})
				break
	if cw.unstop_t > 0.0:
		if unstop_ids.has("onward") and float(_unstop_hit.get("onward_add", 0.0)) < n("onward", "most", 2.0) and not _unstop_hit.has("o%d" % key):
			_unstop_hit["o%d" % key] = true
			var add := n("onward", "add", 0.25)
			_unstop_hit["onward_add"] = float(_unstop_hit.get("onward_add", 0.0)) + add
			cw.unstop_t += add
			tell("onward", "longer", hero.world)
		if unstop_ids.has("stampede"):
			var FR: Dictionary = Words.data()["frenzy"]
			# (one more on top of Frenzied's own for the blow: two in all)
			hero.frenzy = mini(int(FR["max"]), hero.frenzy + int(n("stampede", "frenzy", 2)) - 1)
			hero.frenzy_t = maxf(hero.frenzy_t, Words.FRENZY_SECS)
			tell("stampede", "frenzy", hero.world)
		if unstop_ids.has("broadside"):
			for o in near(m.world, n("broadside", "r", 2.0), [m]):
				hit(o, i, n("broadside", "spill", 0.15))
			tell("broadside", "spill", m.world, {"r": n("broadside", "r", 2.0)})
	# --- the blow after a lunge
	if _after_lunge(m, i) and not bool(lunge_hit.get("done", false)):
		lunge_hit["done"] = true
		var went: float = float(lunge_hit["went"])
		var long: bool = went >= float(cw.C()["min"]) - 0.001
		if F.has("trample") and long:
			if not m.boss:
				m.stun_for(float(r.get("stun", 0.0)) + n("trample", "stagger", 0.5))
			for o in near(m.world, n("trample", "r", 1.0), [m]):
				H().throw(o, m.world, n("trample", "aside", 0.8))
			tell("trample", "trample", m.world, {"r": n("trample", "r", 1.0)})
			sound("stagger_hit", -4.0)
		if F.has("tackle") and long:
			if _hold(m, float(r.get("bind", 1.4)) + n("tackle", "more", 1.0)):
				tell("tackle", "pin", m.world)
		if F.has("hamstring"):
			var L: Dictionary = Words.data()["last"]["bleed"]
			hero.last.bleed_monster(m, hero.avg_hit(i, float(r.get("bleed", 0.15))) * (1.0 + n("hamstring", "perTile", 0.25) * went), float(L.get("secs", 4.0)))
			tell("hamstring", "cut", m.world)
			sound("bleed_cut", -4.0)
		if F.has("headlong"):
			if hero.last.cull_monster(m, n("headlong", "under", 0.25), i):
				tell("headlong", "cull", m.world)
		if F.has("haul"):
			for o in near(hero.world, n("haul", "r", 2.0), [m]):
				_pull(o, hero.world, n("haul", "pull", 1.0))
			tell("haul", "pull", hero.world, {"r": n("haul", "r", 2.0)})
		if F.has("runthrough") and long:
			var way: Vector2 = (m.world - hero.world).normalized() if m.world.distance_to(hero.world) > 0.05 else hero.face
			var a: Vector2 = m.world
			for o in H().on_line(a, way, n("runthrough", "len", 2.0), n("runthrough", "wide", 0.6), [m]):
				hit(o, i, n("runthrough", "share", 0.4))
			tell("runthrough", "through", a, {"x1": a.x + way.x * n("runthrough", "len", 2.0), "y1": a.y + way.y * n("runthrough", "len", 2.0)})
			sound("pierce_shot", -4.0)
		if F.has("blitz"):
			var back: Vector2 = Vector2(lunge_hit["from"]) - hero.world
			later(n("blitz", "wait", 0.25), func() -> void: _step_to(back.normalized() if back.length() > 0.05 else -hero.face, minf(back.length(), n("blitz", "back", 1.5)), "blitz"))


## (class_words.gd begin) The lunge's reach for move `i` at `foe` (`d` Charging's own).
func lunge_far(i: int, foe, d: float) -> float:
	var F := fs(i)
	var far := d
	if F.has("floe"):
		far += n("floe", "farther", 1.0)
	if F.has("gallop") and clock - _gallop_at <= n("gallop", "within", 1.5):
		far = maxf(far, n("gallop", "far", 4.5))
	if F.has("stampede"):
		var low := 1.0 - clampf(hero.life / maxf(1.0, hero.max_life), 0.0, 1.0)
		far = maxf(far, d + (n("stampede", "far", 5.0) - d) * low)
	if F.has("hounding") and foe != null and foe.hex_t > 0.0:
		far = maxf(far, n("hounding", "far", 5.0))
	if F.has("ridedown") and _ride:
		far = maxf(far, n("ridedown", "far", 5.0))
	if F.has("ambuscade") and foe != null and lost(foe):
		far += n("ambuscade", "farther", 2.0)
	if F.has("blitz"):
		far = minf(far, n("blitz", "far", 2.0))
	return far


## How far the lunge of move `i` may seek a foe (Charging's own `seek`, farther where it reaches farther).
func lunge_seek(i: int, d: float) -> float:
	return maxf(d, lunge_far(i, null, float(cw.C()["far"])) + 1.0)


## (class_words.gd begin) The foe move `i` lunges at, of these (Headlong: the weakest in reach), or null for Charging's own.
func lunge_target(i: int):
	if f_has(i, "headlong"):
		var best = null
		var bk := 2.0
		for o in near(hero.world, float(cw.C()["far"]) + 1.0):
			var k: float = o.life / maxf(1.0, o.max_life)
			if k < bk:
				bk = k
				best = o
		return best
	return null


## (class_words.gd begin) Move `i` lunged at `foe` from `from` to `to`, `went` tiles; `lost_before`: it had lost him.
func lunged(i: int, foe, from: Vector2, to: Vector2, went: float, lost_before: bool) -> void:
	var F := fs(i)
	if F.is_empty():
		return
	lunge_hit = {"m": foe, "i": i, "until": clock + 0.9, "went": went, "from": from, "to": to}
	_ride = false
	var long: bool = went >= float(cw.C()["min"]) - 0.001
	var way: Vector2 = (to - from).normalized() if to.distance_to(from) > 0.05 else hero.face
	for id in F:
		tell(id, "lunge", to, {"x0": from.x, "y0": from.y, "x1": to.x, "y1": to.y, "far": went})
	if F.has("gallop"):
		_gallop_at = clock
	if F.has("ambuscade") and lost_before:
		_amb = {"m": foe, "until": clock + 0.9}
	# ONWARD: the harder blow kept 3 s
	if F.has("onward") and cw.charged.has(i):
		cw.charged[i]["until"] = clock + n("onward", "keep", 3.0)
		cw.charged[i]["clock"] = true
	# ADDER, BROADSIDE: those passed on the way
	if F.has("adder") or F.has("broadside"):
		var wide := maxf(n("adder", "wide", 0.6) if F.has("adder") else 0.0, n("broadside", "wide", 1.0) if F.has("broadside") else 0.0)
		for o in H().on_line(from, way, went, wide, [foe]):
			if F.has("adder") and o.world.distance_to(_closest(from, to, o.world)) <= n("adder", "wide", 0.6) + o.r:
				hit(o, i, n("adder", "dose", 0.2), "poison")
				tell("adder", "venom", o.world)
			if F.has("broadside"):
				hit(o, i, n("broadside", "share", 0.3))
				tell("broadside", "struck", o.world)
	# COMET: burning ground along the way
	if F.has("comet"):
		var steps := maxi(1, floori(went / 0.8))
		for k in steps + 1:
			var p: Vector2 = from.lerp(to, float(k) / float(steps))
			H().ground("burn", i, p, 0.6, n("comet", "secs", 2.0), hero.avg_hit(i, 0.2))
		sound("fire", -6.0, 0.3)
	# FLOE: Chilled as he arrives
	if F.has("floe") and ok(foe) and not foe.boss:
		foe.chill = maxf(foe.chill if foe.chill_t > 0.0 else 0.0, n("floe", "chill", 0.3))
		foe.chill_t = maxf(foe.chill_t, 2.5)
		tell("floe", "chill", foe.world)
		sound("frost", -6.0, 0.3)
	# OUTRIDER: three riders break off
	if F.has("outrider"):
		var c := near(from, n("outrider", "reach", 3.0), [foe])
		for k in mini(int(n("outrider", "riders", 3)), c.size()):
			var o = c[k]
			hit(o, i, n("outrider", "share", 0.4))
			tell("outrider", "rider", o.world, {"x0": from.x, "y0": from.y, "x1": o.world.x, "y1": o.world.y})
	# BLOODCHARGE, RAMPART, BULLRUSH: what the lunge gives him
	if F.has("bloodcharge") and long:
		_heal(hero.max_life * n("bloodcharge", "perTile", 0.015) * went)
		tell("bloodcharge", "heal", hero.world)
	if F.has("rampart") and ok(foe):
		_barrier(n("rampart", "lunge", 0.04))
		tell("rampart", "barrier", hero.world)
	if F.has("bullrush") and went >= n("bullrush", "mightAt", 2.9):
		var r: Dictionary = hero.loadout.r(i)
		var more: float = maxf(float(r.get("might", 0.0)), 6.0)
		hero.might = minf(hero.might + more, more * hero.most_might())
		hero.might_each = more
		hero.might_t = maxf(hero.might_t, 5.0)
		tell("bullrush", "might", hero.world)
	# THUNDERSTRIDE: lightning arcs from the one struck
	if F.has("thunderstride") and ok(foe):
		var c := near(foe.world, n("thunderstride", "reach", 3.0), [foe])
		for k in mini(int(n("thunderstride", "arcs", 3)), c.size()):
			hit(c[k], i, n("thunderstride", "arc", 0.3), "lightning")
			tell("thunderstride", "arc", foe.world, {"x1": c[k].world.x, "y1": c[k].world.y})
		sound("thunder", -8.0, 0.3)
	# INEXORABLE: time stalls where he lands
	if F.has("inexorable"):
		for o in near(to, n("inexorable", "r", 2.0)):
			H().still(o, n("inexorable", "secs", 1.0), n("inexorable", "k", 0.4))
		tell("inexorable", "stall", to, {"r": n("inexorable", "r", 2.0)})
	# HOUNDING: the Hex spread
	if F.has("hounding") and long and ok(foe) and foe.hex_t > 0.0:
		for o in near(foe.world, n("hounding", "r", 1.5), [foe]):
			H().curse(o, foe.hex_t, foe.hex_more)
		tell("hounding", "spread", foe.world, {"r": n("hounding", "r", 1.5)})
		sound("hex_on", -6.0, 0.3)
	# BREAKER: every third use, a second Shockwave from the one struck
	if F.has("breaker") and ok(foe) and hero.uses[i] > 0 and hero.uses[i] % int(Words.data()["last"]["surge"]["every"]) == 0:
		H().blast(i, foe.world, n("breaker", "r", 2.0), n("breaker", "wave", 0.6), "nova")
		tell("breaker", "wave", foe.world, {"r": n("breaker", "r", 2.0)})
		sound("surge_wave", -3.0)
	# PINCER: the second strike leaps on
	if F.has("pincer"):
		var fid: int = foe.get_instance_id() if ok(foe) else 0
		later(n("pincer", "wait", 0.3), func() -> void:
			var first = instance_from_id(fid) if fid != 0 and is_instance_id_valid(fid) else null
			var c := near(hero.world, n("pincer", "far", 2.5) + 0.6, [first] if first != null else [])
			if c.is_empty():
				return
			var o = c[0]
			var a: Vector2 = hero.world
			_step_to((o.world - a).normalized(), maxf(0.0, o.world.distance_to(a) - o.r - hero.RADIUS - 0.2), "")
			hit(o, i, n("pincer", "share", 0.55))
			tell("pincer", "second", hero.world, {"x0": a.x, "y0": a.y, "x1": hero.world.x, "y1": hero.world.y})
			hero.sfx.play_new("lunge_charge", -5.0, "dodge", -8.0))


## The point on the line from `a` to `b` nearest `p`.
static func _closest(a: Vector2, b: Vector2, p: Vector2) -> Vector2:
	var d := b - a
	var l := d.length_squared()
	if l < 0.0001:
		return a
	return a + d * clampf((p - a).dot(d) / l, 0.0, 1.0)


## He steps `far` the way `way`, only as far as he may stand (a spring back, a second lunge).
func _step_to(way: Vector2, far: float, id: String) -> void:
	if far < 0.1 or way.length() < 0.01:
		return
	var from: Vector2 = hero.world
	var went := 0.0
	while went + 0.1 <= far + 1e-6:
		var p: Vector2 = from + way * (went + 0.1)
		if not hero._clear(p.x, p.y):
			break
		went += 0.1
	if went < 0.1:
		return
	hero.world = from + way * went
	if id != "":
		tell(id, "spring", hero.world, {"x0": from.x, "y0": from.y, "x1": hero.world.x, "y1": hero.world.y})
		sound("dodge", -8.0)


func _heal(amount: float, whole := true) -> void:
	if amount <= 0.0 or hero.life <= 0.0:
		return
	hero.life = minf(hero.max_life, hero.life + (roundf(amount) if whole else amount))


func _burst(secs: float) -> void:
	hero.haste = maxf(hero.haste, 20.0)
	hero.haste_t = maxf(hero.haste_t, secs)


func _barrier(share: float) -> void:
	var add := roundf(hero.max_life * share)
	if hero.max_barrier > 0.0:
		hero.barrier = minf(hero.max_barrier, hero.barrier + add)
	else:
		var G: Dictionary = Words.data()["guard"]
		var most: float = roundf(hero.max_life * float(G["shield"]) * 2.0)
		hero.shield = minf(most, maxf(hero.shield, 0.0) + add)
		hero.shield_t = maxf(hero.shield_t, float(G["shieldTime"]))


## (last_words.gd killed) A kill of move `i`.
func killed(m, i: int) -> void:
	if not is_instance_valid(m):
		return
	var F := fs(i)
	var key: int = m.get_instance_id()
	var sm = cw.smoked.get(key)
	var at: Vector2 = m.world
	if sm != null:
		var si: int = int(sm.get("i", i))
		var SF := fs(si)
		# FLASHPOWDER: its blast Smokes all round
		if SF.has("flashpowder"):
			for o in near(at, n("flashpowder", "r", 1.8), [m]):
				smoke(o, float(cw.S()["secs"]), si)
			tell("flashpowder", "burst", at, {"r": n("flashpowder", "r", 1.8)})
			sound("explode", -8.0, 0.2)
		# HAZE: its Smoke passed on
		if SF.has("haze"):
			var c := near(at, n("haze", "r", 2.0), [m])
			if not c.is_empty():
				smoke(c[0], maxf(0.5, float(sm["t"])), si)
				tell("haze", "pass", at, {"x1": c[0].world.x, "y1": c[0].world.y})
		# CENSER: two seconds off his waits in place of one
		if SF.has("censer") and float(hero.loadout.r(si).get("reap", 0.0)) > 0.0:
			hero.cool_by(n("censer", "cool", 1.0))
			tell("censer", "soul", at)
	# SMOTHER: kills in his cloud drop a Life Orb
	for c in cw.clouds:
		var info := _info(c)
		if (info.get("melds", []) as Array).has("smother") and (in_cloud(at, c) or (in_cloud(hero.world, c) and at.distance_to(hero.world) <= n("smother", "r", 2.0))):
			if randf() < n("smother", "orb", 0.7):
				H().orb(at)
				tell("smother", "orb", at)
			break
	# GARROTE: a kill in his cloud goes unseen
	if not his_cloud("garrote").is_empty():
		for o in near(hero.world, n("garrote", "r", 4.0), [m]):
			smoke(o, n("garrote", "secs", 1.5), maxi(0, any_b("garrote")))
		tell("garrote", "unseen", hero.world, {"r": n("garrote", "r", 4.0)})
	# CANNONBALL, RIDEDOWN: a kill by the blow after a lunge
	if not lunge_hit.is_empty() and int(lunge_hit["i"]) == i and clock <= float(lunge_hit["until"]) + 0.2:
		if F.has("cannonball") and float(lunge_hit["went"]) >= float(cw.C()["min"]) - 0.001:
			var dmg: float = maxf(1.0, roundf(m.max_life * n("cannonball", "blast", 0.24)))
			for o in near(at, n("cannonball", "blastR", 1.8), [m]):
				o.damage(dmg, "phys", false, false, [], false, false, i)
			tell("cannonball", "blast", at, {"r": n("cannonball", "blastR", 1.8)})
			sound("explode", -3.0)
		if F.has("ridedown"):
			_ride = true
			tell("ridedown", "ready", hero.world)


## (last_words.gd cast) Surging's Shockwave of move `i`, round him.
func surged(i: int) -> void:
	if f_has(i, "billow"):
		for o in near(hero.world, n("billow", "r", 2.4)):
			smoke(o, float(cw.S()["secs"]), i)
		tell("billow", "ring", hero.world, {"r": n("billow", "r", 2.4)})
		sound("smoke_cloud", -5.0)


## (last_words.gd dodge_surge) His dodge, from `at`.
func dodged(at: Vector2) -> void:
	var i := any_b("billow")
	if i >= 0 and float(hero.loadout.r(i).get("dodge_surge", 0.0)) > 0.0:
		for o in near(at, n("billow", "puffR", 2.0)):
			smoke(o, n("billow", "puff", 1.5), i)
		tell("billow", "puff", at, {"r": n("billow", "puffR", 2.0)})
		sound("smoke_puff", -4.0)


## (city_words.gd _copy_hit) A copy of Splitting's of move `i` struck `o`.
func copy_hit(o, i: int, kind: String) -> void:
	if kind != "copy" or not f_has(i, "plume") or not smoked(o):
		return
	if not once("plume%d" % o.get_instance_id(), 0.3):
		return
	var c := near(o.world, n("plume", "reach", 3.0), [o])
	if c.is_empty():
		return
	hit(c[0], i, n("plume", "share", 0.25))
	smoke(c[0], float(cw.S()["secs"]), i)
	tell("plume", "split", o.world, {"x1": c[0].world.x, "y1": c[0].world.y})


## (class_words.gd shrug) Something shrugged off while he is Unstoppable.
func shrugged() -> void:
	if unstop_ids.has("floe"):
		for o in near(hero.world, n("floe", "r", 1.5)):
			if not o.boss:
				o.chill = maxf(o.chill if o.chill_t > 0.0 else 0.0, n("floe", "chill", 0.3))
				o.chill_t = maxf(o.chill_t, 2.5)
		tell("floe", "frost", hero.world, {"r": n("floe", "r", 1.5)})
		sound("frost", -6.0, 0.3)


## WISP's sharp first second for `src`: halved for a boss, and for one of Smoke's five named fights (class_words.gd SMOKE_BOSSES:
## Smoking's own missing, his “Yes” of 20 Dec 2026).
func wisp_sharp(src) -> float:
	return n("wisp", "sharp", 0.7) * (0.5 if cw.smoke_boss(src) else 1.0)


## (class_words.gd misses) How often a blow of `src`, Smoked (`s` its smoke), misses.
func miss_k(src, s: Dictionary) -> float:
	var k: float = float(s["k"])
	var i: int = int(s.get("i", -1))
	var F := fs(i)
	if F.has("wisp") and clock - float(s.get("born", -9.0)) <= n("wisp", "first", 1.0):
		k = maxf(k, wisp_sharp(src))
	if F.has("blackout"):
		k += n("blackout", "more", 0.2) * (1.0 - clampf(hero.life / maxf(1.0, hero.max_life), 0.0, 1.0))
	return minf(0.9, k)


## (class_words.gd misses) A blow of `src`, Smoked, missed him.
func missed(src, s: Dictionary) -> void:
	var F := fs(int(s.get("i", -1)))
	# (Blackout's and Wisp's misses, seen: their looks)
	if F.has("blackout") and is_instance_valid(src):
		tell("blackout", "miss", src.world)
	if F.has("wisp") and is_instance_valid(src) and clock - float(s.get("born", -9.0)) <= n("wisp", "first", 1.0):
		tell("wisp", "miss", src.world)
	if F.has("shroud") and (hero.barrier > 0.0 or hero.shield > 0.0):
		_barrier(n("shroud", "miss", 0.02))
		tell("shroud", "barrier", hero.world)
	if F.has("dusk") and is_instance_valid(src):
		H().still(src, n("dusk", "secs", 1.5), n("dusk", "k", 0.4))
		tell("dusk", "fumble", src.world)


## How much of a blow reaches him, of these (Blitz's harder Unstoppable).
func hurt_k() -> float:
	if cw.unstop_t > 0.0 and unstop_ids.has("blitz"):
		return (1.0 - n("blitz", "less", 0.35)) / (1.0 - float(cw.C()["less"]))
	return 1.0


## (hero.gd dodge_chance) Slipstream's dodge in his cloud.
func dodge_more() -> float:
	return n("slipstream", "dodge", 30.0) if not his_cloud("slipstream").is_empty() else 0.0


# =====================================================================================================================
# A BLOW ON HIM (hero.gd _hurt_by): his Unstoppable's twists; and a monster's that carries one of these

## How much harder its blow is (`k` each word's share of it, `src` the monster or null).
func foe_k(k: Callable, src) -> float:
	var mult := 1.0
	var blind: bool = cw.blind_t > 0.0
	if k.call("blackjack") > 0.0 and blind:
		mult *= n("blackjack", "foe", 1.3)
	if k.call("witchsmoke") > 0.0 and blind and hero.hex_t > 0.0:
		mult *= n("witchsmoke", "foe", 1.15)
	if k.call("veilshot") > 0.0 and ok(src) and float(foe_mark.get(src.get_instance_id(), -9.0)) >= clock:
		foe_mark.erase(src.get_instance_id())
		mult *= n("veilshot", "foe", 1.5)
		tell("veilshot", "foeMark", hero.world, {"foe": true})
	if ok(src) and float(src.m52.get("cm_lunged", -9.0)) + 1.2 >= clock and not bool(src.m52.get("cm_lunge_blow", false)):
		if k.call("bullrush") > 0.0:
			mult *= n("bullrush", "foe", 1.5)
		if k.call("lancer") > 0.0:
			mult *= n("lancer", "foe", 1.5)
	if foe_shock_t > 0.0:
		mult *= 1.0 + n("thunderstride", "foe", 0.2)
	return mult


## A monster's blow landed on him (`k` each word's share of it, `src` the monster or null, `dmg` as it reaches him), after Smoking's
## own Blind.
func on_blow(k: Callable, src, dmg: float, blinded_now: bool) -> void:
	# --- his Unstoppable's twists
	if cw.unstop_t > 0.0 and ok(src):
		if unstop_ids.has("bullrush"):
			var r_might: float = 6.0
			hero.might = minf(hero.might + r_might, r_might * hero.most_might())
			hero.might_each = r_might
			hero.might_t = maxf(hero.might_t, 5.0)
			tell("bullrush", "might", hero.world)
		if unstop_ids.has("bloodcharge"):
			_heal(dmg * n("bloodcharge", "back", 0.25))
			tell("bloodcharge", "drink", hero.world)
		if unstop_ids.has("rampart"):
			_barrier(n("rampart", "blow", 0.02))
			tell("rampart", "barrier", hero.world)
		if unstop_ids.has("trample") and float(src.m52.get("cm_tr", -9.0)) <= clock and not src.boss:
			src.m52["cm_tr"] = clock + n("trample", "again", 1.5)
			src.stun_for(n("trample", "back", 0.3))
			tell("trample", "stagger", src.world)
		if unstop_ids.has("hounding"):
			H().curse(src, n("hounding", "secs", 4.0), float(Words.data()["city"]["hex"]["more"]) if Words.data().has("city") else 0.2)
			tell("hounding", "hex", src.world)
		if unstop_ids.has("runthrough") and once("rt", n("runthrough", "again", 0.5)):
			var way: Vector2 = (src.world - hero.world).normalized() if src.world.distance_to(hero.world) > 0.05 else hero.face
			var i := maxi(0, any_b("runthrough"))
			for o in H().on_line(hero.world, way, n("runthrough", "lanceLen", 3.0), 0.45):
				hit(o, i, n("runthrough", "lance", 0.4))
			tell("runthrough", "lance", hero.world, {"x1": hero.world.x + way.x * n("runthrough", "lanceLen", 3.0), "y1": hero.world.y + way.y * n("runthrough", "lanceLen", 3.0)})
			sound("pierce_lance", -5.0, 0.3)
	# --- a monster's twist
	if not blinded_now and k.call("smoking") <= 0.0 and k.call("charging") <= 0.0:
		return
	var blind: bool = cw.blind_t > 0.0
	var base_blind: float = float(cw.S()["blind"])
	var far: float = src.world.distance_to(hero.world) if ok(src) else 0.0
	var by: Vector2 = src.world if ok(src) else hero.world
	if k.call("chokedamp") > 0.0 and blind:
		later(0.02, func() -> void:
			if hero.poison_t > 0.0:
				hero.poison_t *= n("chokedamp", "foe", 2.0)
				tell("chokedamp", "foe", hero.world, {"foe": true}))
	if k.call("rimefog") > 0.0 and blind and not hero._shrugs():
		hero.chill_k = maxf(hero.chill_k if hero.chill_t > 0.0 else 0.0, n("rimefog", "foeSlow", 0.3))
		hero.chill_t = maxf(hero.chill_t, n("rimefog", "foeSecs", 1.5))
		tell("rimefog", "foe", hero.world, {"foe": true})
	if k.call("cinderhaze") > 0.0 and blind:
		later(0.02, func() -> void:
			if hero.burn_t > 0.0:
				hero.burn_dps *= n("cinderhaze", "foe", 2.0)
				tell("cinderhaze", "foe", hero.world, {"foe": true}))
	if k.call("thunderhead") > 0.0:
		var at: Vector2 = hero.world
		var hurt: float = dmg * n("thunderhead", "foe", 0.5)
		tell("thunderhead", "warn", at, {"foe": true, "r": n("thunderhead", "foeR", 0.9), "secs": n("thunderhead", "foeWait", 0.6)})
		later(n("thunderhead", "foeWait", 0.6), func() -> void:
			tell("thunderhead", "bolt", at, {"foe": true})
			sound("thunder", -8.0, 0.3)
			if hero.alive and hero.world.distance_to(at) <= n("thunderhead", "foeR", 0.9):
				hero.hurt_by(hurt, "lightning", [], {}, null, at))
	if k.call("slipstream") > 0.0 and ok(src) and not src.boss and blinded_now:
		src.throw_from(hero.world, n("slipstream", "foeBack", 1.5), 0.25)
		tell("slipstream", "foe", src.world, {"foe": true})
	if k.call("smokestack") > 0.0 and blind and k.call("heavy") > 0.0 and not hero._shrugs():
		var d: Vector2 = hero.world - by
		if d.length() > 0.01:
			hero.knock(d.normalized(), float(Words.data()["heavy"]["knock"]) * (n("smokestack", "foe", 2.0) - 1.0))
			tell("smokestack", "foe", hero.world, {"foe": true})
	if k.call("mirage") > 0.0 and blind and ok(src):
		var ghost: float = dmg * n("mirage", "foe", 0.5)
		var sid: int = src.get_instance_id()
		tell("mirage", "ghost", hero.world, {"foe": true, "x1": by.x, "y1": by.y})
		later(n("mirage", "foeWait", 0.3), func() -> void:
			var s = instance_from_id(sid) if is_instance_id_valid(sid) else null
			if hero.alive and s != null and not s.dead:
				hero.hurt_by(ghost, "phys", [], {}, null, s.world))
	if k.call("smother") > 0.0 and blind and ok(src):
		src.life = minf(src.max_life, src.life + dmg * (n("smother", "foe", 2.0) - 1.0))
		tell("smother", "foe", src.world, {"foe": true})
	if k.call("veilshot") > 0.0 and blinded_now and ok(src):
		foe_mark[src.get_instance_id()] = clock + n("veilshot", "foeMark", 4.0)
		tell("veilshot", "marked", hero.world, {"foe": true})
	if k.call("blackout") > 0.0 and ok(src):
		cw.blind_t = maxf(cw.blind_t, base_blind * (1.0 + (1.0 - clampf(src.life / maxf(1.0, src.max_life), 0.0, 1.0))))
	if k.call("shroud") > 0.0 and ok(src) and src.shield > 0.0:
		cw.blind_t = maxf(cw.blind_t, base_blind * n("shroud", "foe", 2.0))
	if k.call("haze") > 0.0:
		cw.blind_t = maxf(cw.blind_t, n("haze", "foeBlind", 3.0))
	if k.call("wisp") > 0.0:
		cw.blind_t = n("wisp", "foeBlind", 0.8)
		cw._blind_again = 0.0
	if k.call("smogbank") > 0.0:
		foe_rings.append({"x": hero.world.x, "y": hero.world.y, "r": n("smogbank", "foeR", 1.4), "t": 0.0, "dur": n("smogbank", "foeSecs", 2.0)})
		tell("smogbank", "ring", hero.world, {"foe": true})
	if k.call("witchsmoke") > 0.0 and blind and hero.hex_t > 0.0:
		tell("witchsmoke", "foe", hero.world, {"foe": true})
	if k.call("dusk") > 0.0 and blind:
		hero.still_k = minf(0.8, maxf(hero.still_k if hero.still_t > 0.0 else 0.0, 0.0) + n("dusk", "foe", 0.4))
		hero.still_t = maxf(hero.still_t, cw.blind_t)
		tell("dusk", "foe", hero.world, {"foe": true})
	if k.call("fogbound") > 0.0 and hero.root_t > 0.0:
		cw.blind_t = maxf(cw.blind_t, hero.root_t)
		tell("fogbound", "foe", hero.world, {"foe": true})
	if k.call("censer") > 0.0 and ok(src) and src.risen:
		cw.blind_t = maxf(cw.blind_t, base_blind * n("censer", "foe", 2.0))
	if k.call("flue") > 0.0 and far > n("flue", "far", 3.0):
		cw.blind_t = maxf(cw.blind_t, base_blind * n("flue", "foe", 2.0))
	if k.call("rasp") > 0.0 and blind:
		later(0.02, func() -> void:
			if hero.bleed_t > 0.0:
				hero.bleed_dps *= n("rasp", "foe", 2.0)
				tell("rasp", "foe", hero.world, {"foe": true}))
	if k.call("garrote") > 0.0 and hero.life < hero.max_life * float(Words.data()["last"]["cull"]["low"]):
		cw.blind_t = maxf(cw.blind_t, base_blind * n("garrote", "foe", 2.0))
	if k.call("billow") > 0.0 and src == null:
		cw.blind_t = maxf(cw.blind_t, base_blind * 2.0)
		tell("billow", "foe", hero.world, {"foe": true})
	if k.call("downdraft") > 0.0 and blind and ok(src) and k.call("pulling") > 0.0 and not hero._shrugs():
		var d: Vector2 = src.world - hero.world
		var C: Dictionary = Words.data().get("city", {})
		if d.length() > 0.9 and not C.is_empty():
			hero.knock(d.normalized(), minf(float(C["pull"]["monster"]) * (n("downdraft", "foe", 2.0) - 1.0), d.length() - 0.8))
			tell("downdraft", "foe", hero.world, {"foe": true})
	# --- after its lunge: the blow at its end
	if ok(src) and float(src.m52.get("cm_lunged", -9.0)) + 1.2 >= clock and not bool(src.m52.get("cm_lunge_blow", false)):
		src.m52["cm_lunge_blow"] = true
		if k.call("ambuscade") > 0.0:
			cw.blind_t = maxf(cw.blind_t, base_blind * n("ambuscade", "foe", 2.0))
			tell("ambuscade", "foe", hero.world, {"foe": true})
		if k.call("bloodcharge") > 0.0:
			src.life = minf(src.max_life, src.life + dmg * (n("bloodcharge", "foe", 2.0) - 1.0))
			tell("bloodcharge", "foe", src.world, {"foe": true})
		if k.call("blitz") > 0.0 and not src.boss:
			var sid2: int = src.get_instance_id()
			later(0.15, func() -> void:
				var s2 = instance_from_id(sid2) if is_instance_id_valid(sid2) else null
				if s2 != null and not s2.dead:
					s2.throw_from(hero.world, n("blitz", "foe", 1.5), 0.2)
					tell("blitz", "foe", s2.world, {"foe": true}))
		if k.call("hounding") > 0.0 and hero.hex_t > 0.0:
			hero.hex_t *= n("hounding", "foe", 2.0)
			tell("hounding", "foe", hero.world, {"foe": true})
		if k.call("bullrush") > 0.0 or k.call("lancer") > 0.0:
			tell("bullrush" if k.call("bullrush") > 0.0 else "lancer", "foe", hero.world, {"foe": true})
	if k.call("onward") > 0.0 and ok(src):
		src.cw_again = maxf(0.0, src.cw_again - n("onward", "foe", 1.0))


# --- a monster's lunge (class_words.gd monster_lunge) ---

## How far a monster `m` carrying one of these lunges (`d` Charging's own), and from how far it starts (`seek`), how soon again.
func foe_far(m, d: float) -> float:
	var far := d
	if m.word_share("stampede") > 0.0:
		far = d + (n("stampede", "foeFar", 6.0) - d) * (1.0 - clampf(m.life / maxf(1.0, m.max_life), 0.0, 1.0))
	if m.word_share("runthrough") > 0.0:
		far += n("runthrough", "foe", 1.0) + 0.6
	if m.word_share("ambuscade") > 0.0 or m.word_share("headlong") > 0.0:
		far = maxf(far, 5.0)
	return far


func foe_seek(m, d: float) -> float:
	var s := d
	if m.word_share("ambuscade") > 0.0:
		s = maxf(s, n("ambuscade", "foeSeek", 6.0))
	if m.word_share("headlong") > 0.0 and hero.life < hero.max_life * float(Words.data()["last"]["cull"]["low"]):
		s = maxf(s, n("headlong", "foeSeek", 6.0))
	if m.word_share("stampede") > 0.0:
		s = maxf(s, foe_far(m, float(cw.C()["monsterFar"])) + 1.5)
	if bool(m.m52.get("cm_force", false)):
		s = maxf(s, 8.0)
	return s


func foe_again(m, d: float) -> float:
	if m.word_share("gallop") > 0.0:
		return minf(d, n("gallop", "foeAgain", 1.5))
	if m.word_share("pincer") > 0.0 and not bool(m.m52.get("cm_pin2", false)):
		m.m52["cm_pin2"] = true
		return n("pincer", "foeWait", 0.5)
	m.m52.erase("cm_pin2")
	return d


## A monster's lunge begun, from `a` to `b`.
func foe_lunge(m, a: Vector2, b: Vector2) -> void:
	m.m52["cm_lunged"] = clock
	m.m52["cm_lunge_blow"] = false
	m.m52.erase("cm_force")
	m.m52["cm_from"] = a
	if m.word_share("cannonball") > 0.0:
		tell("cannonball", "spark", a, {"foe": true, "secs": n("cannonball", "foeWait", 1.0), "r": n("cannonball", "foeR", 1.0)})
		var hurt: float = (m.dmg_min + m.dmg_max) / 2.0 * n("cannonball", "foe", 0.8)
		later(n("cannonball", "foeWait", 1.0), func() -> void:
			tell("cannonball", "foeBurst", a, {"foe": true, "r": n("cannonball", "foeR", 1.0)})
			sound("explode", -8.0, 0.2)
			if hero.alive and hero.world.distance_to(a) <= n("cannonball", "foeR", 1.0):
				hero.hurt_by(hurt, "phys", [], {}, null, a))
	if m.word_share("adder") > 0.0:
		foe_grounds.append({"kind": "venom", "id": "adder", "x0": a.x, "y0": a.y, "x1": b.x, "y1": b.y, "t": 0.0, "dur": n("adder", "foeSecs", 3.0), "dps": (m.dmg_min + m.dmg_max) / 2.0 * 0.15})
	if m.word_share("comet") > 0.0:
		foe_grounds.append({"kind": "fire", "id": "comet", "x0": a.x, "y0": a.y, "x1": b.x, "y1": b.y, "t": 0.0, "dur": n("comet", "foeSecs", 2.0), "dps": (m.dmg_min + m.dmg_max) / 2.0 * 0.2})
	for id in ["adder", "comet"]:
		if m.word_share(id) > 0.0:
			tell(id, "foeLine", a, {"foe": true, "x1": b.x, "y1": b.y})


## A monster's lunge ended at `at` (from `a`).
func foe_lunge_end(m, at: Vector2) -> void:
	var a: Vector2 = m.m52.get("cm_from", at)
	var d: float = hero.world.distance_to(at)
	var close: bool = d <= 1.0 + m.r
	var passed: float = hero.world.distance_to(_closest(a, at, hero.world))
	var shrug: bool = hero.unstoppable()
	if m.word_share("floe") > 0.0 and close and not hero._shrugs():
		hero.chill_k = maxf(hero.chill_k if hero.chill_t > 0.0 else 0.0, n("floe", "foeSlow", 0.3))
		hero.chill_t = maxf(hero.chill_t, n("floe", "foeSecs", 2.0))
		tell("floe", "foe", hero.world, {"foe": true})
	if m.word_share("thunderstride") > 0.0 and close:
		foe_shock_t = n("thunderstride", "foeSecs", 3.0)
		tell("thunderstride", "foe", hero.world, {"foe": true})
		sound("shock_beat", -6.0, 0.3)
	if m.word_share("trample") > 0.0 and close and not hero._shrugs():
		var w: Vector2 = (hero.world - at).normalized() if d > 0.05 else (hero.world - a).normalized()
		hero.knock(w, n("trample", "foe", 1.2))
		tell("trample", "foe", hero.world, {"foe": true})
	if m.word_share("rampart") > 0.0 and m.shield > 0.0 and d <= 1.5 + m.r and not hero._shrugs():
		var w2: Vector2 = (hero.world - at).normalized() if d > 0.05 else (hero.world - a).normalized()
		hero.knock(w2, n("rampart", "foe", 0.8))
		tell("rampart", "foe", hero.world, {"foe": true})
	if m.word_share("broadside") > 0.0 and passed <= n("broadside", "foeR", 1.0) + 0.3 and once("bs%d" % m.get_instance_id(), 0.5):
		hero.hurt_by((m.dmg_min + m.dmg_max) / 2.0 * n("broadside", "foe", 0.6), m.element(), [], {}, m, at)
		tell("broadside", "foe", hero.world, {"foe": true})
	if m.word_share("inexorable") > 0.0 and close:
		hero.still_k = maxf(hero.still_k if hero.still_t > 0.0 else 0.0, n("inexorable", "foe", 0.4))
		hero.still_t = maxf(hero.still_t, n("inexorable", "foeSecs", 6.0))
		tell("inexorable", "foe", hero.world, {"foe": true})
	if m.word_share("tackle") > 0.0 and close:
		if hero.root_by_meld(n("tackle", "foe", 0.8)):
			tell("tackle", "foe", hero.world, {"foe": true})
	if m.word_share("hamstring") > 0.0 and passed <= n("hamstring", "foeR", 1.0) + 0.3:
		var LW: Dictionary = Words.data()["last"]
		var dps: float = hero.max_life * float(LW["bleed"].get("heroDps", 0.012))
		hero.bleed_dps = maxf(hero.bleed_dps if hero.bleed_t > 0.0 else 0.0, dps)
		hero.bleed_t = maxf(hero.bleed_t, float(LW["bleed"].get("heroSecs", 3.0)))
		tell("hamstring", "foe", hero.world, {"foe": true})
	if m.word_share("haul") > 0.0 and close and not hero._shrugs():
		var w3: Vector2 = a - hero.world
		if w3.length() > 0.05:
			hero.knock(w3.normalized(), n("haul", "foe", 1.0))
			tell("haul", "foe", hero.world, {"foe": true})
	if m.word_share("runthrough") > 0.0 and passed <= 0.9 and not hero._shrugs():
		var way: Vector2 = (at - a).normalized() if at.distance_to(a) > 0.05 else Vector2.RIGHT
		hero.knock(Vector2(-way.y, way.x), 0.6)
		tell("runthrough", "foe", hero.world, {"foe": true})
	if m.word_share("breaker") > 0.0:
		var hurt: float = (m.dmg_min + m.dmg_max) / 2.0
		var R: float = float(Words.data()["last"]["surge"]["monsterRadius"])
		tell("breaker", "warn", at, {"foe": true, "r": R, "secs": n("breaker", "foeWait", 0.8)})
		later(n("breaker", "foeWait", 0.8), func() -> void:
			tell("breaker", "foeWave", at, {"foe": true, "r": R})
			sound("surge_foe", -6.0, 0.3)
			if hero.alive and hero.world.distance_to(at) <= R:
				hero.hurt_by(hurt, "phys", [], {}, null, at))
	if shrug:
		pass


## A monster carrying one of these has died (monster.gd die), at `at`.
func foe_died(m) -> void:
	var at: Vector2 = m.world
	if m.word_share("flashpowder") > 0.0:
		later(0.7, func() -> void:
			if hero.alive and hero.world.distance_to(at) <= n("flashpowder", "foeR", 1.8):
				cw.blind_t = maxf(cw.blind_t, n("flashpowder", "foeBlind", 3.0))
				tell("flashpowder", "foe", hero.world, {"foe": true})
				hero.sfx.play_new("blinded", -4.0))
	if m.word_share("plume") > 0.0 and hero.world.distance_to(at) <= n("plume", "foeR", 2.0):
		cw.blind_t = maxf(cw.blind_t, float(cw.S()["blind"]))
		tell("plume", "foe", at, {"foe": true})
		hero.sfx.play_new("blinded", -4.0)
	if m.word_share("outrider") > 0.0:
		var mid: int = m.get_instance_id()
		later(0.1, func() -> void:
			if hero.monsters == null:
				return
			for o in hero.monsters.list:
				if is_instance_valid(o) and not o.dead and o.get_instance_id() != mid and bool(o.get("split")) and o.words.is_empty() and o.world.distance_to(at) <= 1.6:
					o.words = ["charging"]
					o.cw_again = 0.0
					o.m52["cm_force"] = true
					tell("outrider", "foe", o.world, {"foe": true}))


## A monster risen (monster.gd _rise_again) that carried `was`: Censer's and Ridedown's go with it.
static func foe_rose(was: Array, o) -> void:
	if not CM.on() or o == null:
		return
	if was.has("censer"):
		o.words = ["censer", "smoking"]
	if was.has("ridedown"):
		o.words = ["ridedown", "charging"]
		o.cw_again = 0.0
		o.m52["cm_force"] = true


# =====================================================================================================================
# EACH FRAME

func step(dt: float) -> void:
	clock += dt
	for k in range(_later.size() - 1, -1, -1):
		if clock >= float(_later[k]["t"]):
			var fn: Callable = _later[k]["fn"]
			_later.remove_at(k)
			fn.call()
	foe_shock_t = maxf(0.0, foe_shock_t - dt)
	_step_smoked(dt)
	_step_clouds(dt)
	_step_unstop(dt)
	_step_foe(dt)


func _step_smoked(dt: float) -> void:
	var heal_n := 0
	var by_heal := -1
	for key in cw.smoked:
		var s: Dictionary = cw.smoked[key]
		var m = s["m"]
		if not ok(m):
			continue
		var i: int = int(s.get("i", -1))
		var F := fs(i)
		if F.is_empty():
			continue
		if F.has("chokedamp") and clock >= float(s.get("cough", 0.0)):
			s["cough"] = clock + n("chokedamp", "every", 1.0)
			for o in near(m.world, n("chokedamp", "r", 1.2), [m]):
				hit(o, i, n("chokedamp", "cough", 0.15), "poison")
			tell("chokedamp", "cough", m.world, {"r": n("chokedamp", "r", 1.2)})
		if F.has("rimefog") and not m.boss:
			m.chill = maxf(m.chill if m.chill_t > 0.0 else 0.0, n("rimefog", "chill", 0.3))
			m.chill_t = maxf(m.chill_t, 0.3)
			if not s.has("rime"):
				s["rime"] = true
				tell("rimefog", "chill", m.world)
		if F.has("thunderhead") and clock >= float(s.get("arc", 0.0)):
			s["arc"] = clock + n("thunderhead", "every", 1.0)
			var best = null
			var bd := n("thunderhead", "reach", 4.0)
			for k2 in cw.smoked:
				var o = cw.smoked[k2]["m"]
				if o != m and ok(o) and o.world.distance_to(m.world) <= bd:
					bd = o.world.distance_to(m.world)
					best = o
			if best != null:
				hit(best, i, n("thunderhead", "arc", 0.25), "lightning")
				tell("thunderhead", "arc", m.world, {"x1": best.world.x, "y1": best.world.y})
				sound("shock_beat", -10.0, 0.25)
		if F.has("smother"):
			heal_n += 1
			by_heal = i
		if F.has("rasp") and lost(m) and m.bleed_t > 0.0 and m.bleed_dps > 0.0:
			# (they count as moving: their Bleed as hard again, as it is while they walk)
			if clock >= float(s.get("rasp", 0.0)):
				s["rasp"] = clock + 0.5
				m.damage(maxf(1.0, roundf(m.bleed_dps * 0.5)), "phys", false, false, [], false, true, i)
				tell("rasp", "bleed", m.world)
		if F.has("downdraft") and clock >= float(s.get("huddle", 0.0)):
			s["huddle"] = clock + n("downdraft", "every", 1.0)
			var best2 = null
			var bd2 := 6.0
			for k3 in cw.smoked:
				var o = cw.smoked[k3]["m"]
				if o != m and ok(o) and o.world.distance_to(m.world) < bd2:
					bd2 = o.world.distance_to(m.world)
					best2 = o
			if best2 != null and not m.boss and bd2 > 1.0:
				m.throw_from(m.world - (best2.world - m.world).normalized(), minf(n("downdraft", "huddle", 0.5), bd2 - 0.8), 0.25)
				tell("downdraft", "huddle", m.world, {"x1": best2.world.x, "y1": best2.world.y})
	if heal_n > 0 and hero.life > 0.0 and hero.life < hero.max_life:
		_heal(hero.max_life * n("smother", "heal", 0.005) * float(mini(heal_n, int(n("smother", "most", 5)))) * dt, false)
		if once("smother_look", 1.0):
			tell("smother", "drink", hero.world, {"n": mini(heal_n, int(n("smother", "most", 5)))})


func _step_clouds(dt: float) -> void:
	var now := {}
	for c in cw.clouds:
		var key := _ckey(c)
		now[key] = true
		var info: Dictionary = _clouds.get(key, {})
		if info.is_empty():
			continue
		info["dur"] = c["dur"]
		info["t"] = c["t"]
		var ids: Array = info["melds"]
		if ids.is_empty():
			continue
		var i: int = int(info["i"])
		var mid := Vector2(c["x"], c["y"])
		var R: float = float(c["r"])
		var hero_in := in_cloud(hero.world, c)
		var all := near(mid, R + 3.2)
		for o in all:
			var oid: int = o.get_instance_id()
			var inside := in_cloud(o.world, c)
			var was_in: bool = (info["inside"] as Dictionary).has(oid)
			if inside and not was_in:
				info["inside"][oid] = clock
				# FLASHPOWDER: the first step in sets off a flash
				if ids.has("flashpowder") and not (info["seen"] as Dictionary).has("f%d" % oid):
					info["seen"]["f%d" % oid] = true
					for q in [o] + near(o.world, n("flashpowder", "flashR", 1.0), [o]):
						hit(q, i, n("flashpowder", "flash", 0.4))
					tell("flashpowder", "flash", o.world, {"r": n("flashpowder", "flashR", 1.0)})
					sound("fire_pop", -6.0, 0.2)
				# FOGBOUND: the first to step in is Bound
				if ids.has("fogbound") and not (info["seen"] as Dictionary).has("bound"):
					info["seen"]["bound"] = true
					H().bind(o, n("fogbound", "bind", 1.8))
					smoke(o, float(cw.S()["secs"]), i)
					tell("fogbound", "snare", o.world)
					sound("chain_snap", -6.0, 0.2)
			elif not inside and was_in:
				info["inside"].erase(oid)
				# HAZE: it carries the smoke out on it
				if ids.has("haze"):
					smoke(o, n("haze", "out", 3.0), i, "haze")
			if inside:
				if ids.has("chokedamp"):
					if not (info["seen"] as Dictionary).has("c%d" % oid):
						info["seen"]["c%d" % oid] = true
						tell("chokedamp", "choke", o.world)
					smoke(o, 0.3, i)
				if ids.has("rimefog") and not o.boss:
					o.chill = maxf(o.chill if o.chill_t > 0.0 else 0.0, n("rimefog", "chill", 0.3))
					o.chill_t = maxf(o.chill_t, 0.3)
					if clock - float(info["inside"][oid]) >= n("rimefog", "freezeAfter", 1.5) and not (info["seen"] as Dictionary).has("z%d" % oid):
						info["seen"]["z%d" % oid] = true
						o.freeze_now()
						tell("rimefog", "freeze", o.world)
				if ids.has("smokestack") and not o.boss:
					o.chill = maxf(o.chill if o.chill_t > 0.0 else 0.0, n("smokestack", "slow", 0.4))
					o.chill_t = maxf(o.chill_t, 0.3)
					if not (info["seen"] as Dictionary).has("s%d" % oid):
						info["seen"]["s%d" % oid] = true
						tell("smokestack", "slow", o.world)
				if ids.has("rasp") and clock >= float(info.get("rasp%d" % oid, 0.0)):
					info["rasp%d" % oid] = clock + 0.5
					var L: Dictionary = Words.data()["last"]["bleed"]
					hero.last.bleed_monster(o, hero.avg_hit(i, float(L.get("dps", 0.15))), 0.8)
					if not (info["seen"] as Dictionary).has("r%d" % oid):
						info["seen"]["r%d" % oid] = true
						tell("rasp", "bleed", o.world)
			else:
				# (searching for him outside it: those it has hidden him from)
				if hidden_from_out(o, hero_in, mid, R):
					if not (info["lost"] as Dictionary).has(oid) and o.state != "sleep":
						info["lost"][oid] = true
						if ids.has("shroud"):
							_barrier(n("shroud", "lost", 0.03))
							tell("shroud", "barrier", hero.world)
						if ids.has("witchsmoke"):
							H().curse(o, n("witchsmoke", "secs", 4.0), n("witchsmoke", "hex", 0.2))
							tell("witchsmoke", "hex", o.world)
				if ids.has("dusk") and o.world.distance_to(mid) <= R + n("dusk", "edge", 1.5):
					H().still(o, 0.3, n("dusk", "k", 0.4))
					if once("dusk%d" % oid, 1.0):
						tell("dusk", "still", o.world)
		# THUNDERHEAD: a bolt from the cloud every second
		if ids.has("thunderhead") and clock >= float(info.get("bolt", 0.0)):
			info["bolt"] = clock + n("thunderhead", "every", 1.0)
			var c2 := near(mid, n("thunderhead", "boltR", 3.0))
			if not c2.is_empty():
				hit(c2[0], i, n("thunderhead", "bolt", 0.3), "lightning")
				if c2[0].has_method("shock_mark"):
					c2[0].shock_mark(3.0, true)
				tell("thunderhead", "bolt", c2[0].world, {"x1": mid.x, "y1": mid.y})
				sound("thunder", -10.0, 0.4)
		# SLIPSTREAM: out of it, a Speed Burst
		if ids.has("slipstream"):
			if hero_in:
				info["hero_in"] = true
			elif bool(info.get("hero_in", false)):
				info["hero_in"] = false
				_burst(n("slipstream", "out", 1.5))
				tell("slipstream", "out", hero.world)
		# MIRAGE: a shape of smoke lunging out
		if ids.has("mirage") and hero_in and clock >= float(info.get("shape", 0.0)):
			var c3 := near(hero.world, n("mirage", "reach", 3.0))
			if not c3.is_empty():
				info["shape"] = clock + n("mirage", "every", 1.5)
				hit(c3[0], i, n("mirage", "share", 0.4))
				tell("mirage", "shape", c3[0].world, {"x0": hero.world.x, "y0": hero.world.y, "x1": c3[0].world.x, "y1": c3[0].world.y})
				sound("smokestep", -6.0, 0.3)
		# BLACKOUT: his Frenzy kept
		if ids.has("blackout") and hero_in and hero.frenzy > 0:
			hero.frenzy_t = maxf(hero.frenzy_t, 0.5)
			if once("blackout_b", 1.0):
				tell("blackout", "frenzy", hero.world)
		# DOWNDRAFT: the cloud breathes in
		if ids.has("downdraft") and clock >= float(info.get("breathe", 0.0)):
			info["breathe"] = clock + n("downdraft", "breathe", 1.5)
			for o in near(mid, R + n("downdraft", "reach", 3.0)):
				if not in_cloud(o.world, c) and not o.boss:
					var d: Vector2 = mid - o.world
					var go := minf(n("downdraft", "draw", 0.8), d.length() - R - 0.15)
					if go > 0.05:
						o.throw_from(o.world - d.normalized(), go, 0.3)
			tell("downdraft", "breathe", mid, {"r": R + n("downdraft", "reach", 3.0)})
		# CENSER: spirits risen in it are smoke
		if ids.has("censer") and hero_in:
			for sp in hero.last.spirits:
				if not _spirit_seen.has(sp["id"]):
					smoke_spirits[sp["id"]] = i
	for sp in hero.last.spirits:
		_spirit_seen[sp["id"]] = true
	# THE SPIRITS OF SMOKE
	for sp in hero.last.spirits:
		if smoke_spirits.has(sp["id"]) and clock >= float(sp.get("cm_smoke", 0.0)):
			sp["cm_smoke"] = clock + 1.0
			var at := Vector2(sp["x"], sp["y"])
			for o in near(at, n("censer", "r", 1.0)):
				smoke(o, float(cw.S()["secs"]), int(smoke_spirits[sp["id"]]))
			tell("censer", "spirit", at)
	# (the clouds ended: what each does as it goes)
	for key in _clouds.keys():
		if now.has(key):
			continue
		var info: Dictionary = _clouds[key]
		_clouds.erase(key)
		var ids: Array = info["melds"]
		if float(info.get("t", 0.0)) < float(info.get("dur", 0.0)) - 0.2:
			continue
		var mid := Vector2(info["x"], info["y"])
		var R: float = float(info["r"])
		var i: int = int(info["i"])
		if ids.has("cinderhaze"):
			for o in near(mid, R):
				hit(o, i, n("cinderhaze", "end", 0.6), "fire")
			H().ground("burn", i, mid, R, n("cinderhaze", "ground", 2.0), hero.avg_hit(i, 0.2))
			tell("cinderhaze", "catch", mid, {"r": R})
			sound("fire", -3.0, 0.2)
		if ids.has("wisp") and hero.world.distance_to(mid) <= R:
			for o in near(hero.world, n("wisp", "puffR", 3.0)):
				smoke(o, n("wisp", "puff", 1.5), i)
			tell("wisp", "puff", hero.world, {"r": n("wisp", "puffR", 3.0)})
			sound("smoke_puff", -3.0)


func _step_unstop(dt: float) -> void:
	var on: bool = cw.unstop_t > 0.0
	if not on:
		if _was_unstop:
			_was_unstop = false
			_unstop_end()
		return
	_was_unstop = true
	var i := 0
	for k in 3:
		if not bs(k).filter(func(x): return unstop_ids.has(x)).is_empty():
			i = k
			break
	if unstop_ids.has("adder") and once("adder_b", 1.0):
		for o in near(hero.world, n("adder", "r", 1.2)):
			hit(o, i, n("adder", "dps", 0.2), "poison")
		tell("adder", "cloud", hero.world, {"r": n("adder", "r", 1.2)})
	if unstop_ids.has("comet") and once("comet_b", n("comet", "every", 0.5)):
		for o in near(hero.world, n("comet", "r", 1.0)):
			hit(o, i, n("comet", "dmg", 0.1), "fire")
		tell("comet", "burn", hero.world, {"r": n("comet", "r", 1.0)})
	if unstop_ids.has("thunderstride") and once("ts_b", n("thunderstride", "every", 0.5)):
		var c := near(hero.world, n("thunderstride", "boltR", 2.5))
		if not c.is_empty():
			hit(c[0], i, n("thunderstride", "bolt", 0.2), "lightning")
			if c[0].has_method("shock_mark"):
				c[0].shock_mark(3.0, true)
			tell("thunderstride", "bolt", c[0].world, {"x1": hero.world.x, "y1": hero.world.y})
			sound("shock_beat", -10.0, 0.4)
	if unstop_ids.has("gallop") and hero.haste_t > 0.0:
		for o in near(hero.world, 0.75):
			if not o.boss and float(o.m52.get("cm_gl", -9.0)) <= clock:
				o.m52["cm_gl"] = clock + 0.6
				var side: Vector2 = o.world - hero.world
				H().throw(o, hero.world, n("gallop", "shove", 0.8))
				tell("gallop", "shove", o.world)
	if unstop_ids.has("outrider"):
		var cnt := int(n("outrider", "shards", 6))
		for k in cnt:
			var a := TAU * float(k) / float(cnt) + clock * 4.0
			var p: Vector2 = hero.world + Vector2(cos(a), sin(a)) * n("outrider", "ring", 1.3)
			for o in near(p, 0.35):
				if float(o.m52.get("cm_or", -9.0)) <= clock:
					o.m52["cm_or"] = clock + 1.0
					hit(o, i, n("outrider", "shard", 0.25))
					tell("outrider", "shard", o.world)
	if unstop_ids.has("inexorable"):
		for o in near(hero.world, n("inexorable", "bubble", 1.5)):
			H().still(o, 0.3, n("inexorable", "slow", 0.6))
	if unstop_ids.has("tackle") and not _unstop_hit.has("tackle"):
		var c2 := near(hero.world, n("tackle", "r", 1.0))
		if not c2.is_empty():
			_unstop_hit["tackle"] = true
			H().bind(c2[0], n("tackle", "bind", 1.8))
			tell("tackle", "snare", c2[0].world)
			sound("chain_snap", -6.0, 0.2)
	if unstop_ids.has("headlong") and not _unstop_hit.has("headlong"):
		for o in near(hero.world, n("headlong", "r", 1.5)):
			if hero.last.cull_monster(o, n("headlong", "mark", 0.3), i, true):
				_unstop_hit["headlong"] = true
				tell("headlong", "reap", o.world)
				break
	if unstop_ids.has("ridedown") and once("ride_b", n("ridedown", "every", 1.0)):
		for sp in hero.last.spirits:
			var at := Vector2(sp["x"], sp["y"])
			var c3 := near(at, n("ridedown", "reach", 3.0))
			if c3.is_empty():
				continue
			var o = c3[0]
			var to: Vector2 = o.world + (at - o.world).normalized() * 0.5
			sp["x"] = to.x
			sp["y"] = to.y
			hit(o, int(sp.get("skill", i)), n("ridedown", "share", 0.4))
			tell("ridedown", "spirit", to, {"x0": at.x, "y0": at.y, "x1": to.x, "y1": to.y})
	if unstop_ids.has("hamstring"):
		if _track_from == Vector2.INF:
			_track_from = hero.world
		elif hero.world.distance_to(_track_from) >= n("hamstring", "step", 1.0):
			var L: Dictionary = Words.data()["last"]["bleed"]
			H().thorns(i, hero.world, n("hamstring", "r", 0.8), hero.avg_hit(i, float(L.get("dps", 0.15))), n("hamstring", "secs", 2.0))
			_track_from = hero.world
			tell("hamstring", "thorns", hero.world)
	if unstop_ids.has("ambuscade"):
		for o in near(hero.world, n("ambuscade", "r", 1.2)):
			if not smoked(o):
				smoke(o, float(cw.S()["secs"]), i, "ambuscade")


func _unstop_end() -> void:
	var ids := unstop_ids
	unstop_ids = []
	_track_from = Vector2.INF
	var i := 0
	for k in 3:
		if not bs(k).filter(func(x): return ids.has(x)).is_empty():
			i = k
			break
	if ids.has("cannonball"):
		for o in near(hero.world, n("cannonball", "r", 1.5)):
			hit(o, i, n("cannonball", "burst", 0.6))
			H().throw(o, hero.world, n("cannonball", "throw", 1.0))
		tell("cannonball", "burst", hero.world, {"r": n("cannonball", "r", 1.5)})
		sound("explode", -3.0)
	if ids.has("blitz"):
		_burst(n("blitz", "burst", 1.0))
		tell("blitz", "burst", hero.world)
	if ids.has("pincer") and not bool(_unstop_hit.get("echo", false)):
		later(n("pincer", "echo", 0.8), func() -> void:
			if cw.unstop_t > 0.0:
				return
			cw.unstop_t = n("pincer", "echoSecs", 1.0)
			unstop_ids = ids.filter(func(x): return x != "pincer")
			_unstop_hit = {"echo": true}
			hero._tell({"t": "cwUnstoppable", "x": hero.world.x, "y": hero.world.y, "secs": cw.unstop_t})
			tell("pincer", "echo", hero.world)
			hero.sfx.play_new_gap("momentum_on", 0.6, -7.0))


func _step_foe(dt: float) -> void:
	for k in range(foe_rings.size() - 1, -1, -1):
		var r: Dictionary = foe_rings[k]
		r["t"] = float(r["t"]) + dt
		if float(r["t"]) >= float(r["dur"]):
			foe_rings.remove_at(k)
			continue
		if hero.world.distance_to(Vector2(r["x"], r["y"])) <= float(r["r"]):
			cw.blind_t = maxf(cw.blind_t, 0.3)
	for k in range(foe_grounds.size() - 1, -1, -1):
		var g: Dictionary = foe_grounds[k]
		g["t"] = float(g["t"]) + dt
		if float(g["t"]) >= float(g["dur"]):
			foe_grounds.remove_at(k)
			continue
		var a := Vector2(g["x0"], g["y0"])
		var b := Vector2(g["x1"], g["y1"])
		if hero.alive and hero.world.distance_to(_closest(a, b, hero.world)) <= 0.5:
			if str(g["kind"]) == "venom":
				hero.poison_dps = maxf(hero.poison_dps if hero.poison_t > 0.0 else 0.0, float(g["dps"]))
				hero.poison_t = maxf(hero.poison_t, 1.0)
			else:
				hero.burn_dps = maxf(hero.burn_dps if hero.burn_t > 0.0 else 0.0, float(g["dps"]))
				hero.burn_t = maxf(hero.burn_t, 1.0)
			if once("fg_" + str(g["id"]), 1.0):
				tell(str(g["id"]), "foeGround", hero.world, {"foe": true})


## Whether anything of these is at work now (their looks drawn only then).
func busy() -> bool:
	return not (foe_rings.is_empty() and foe_grounds.is_empty() and smoke_spirits.is_empty()) or (cw.unstop_t > 0.0 and not unstop_ids.is_empty()) or not _clouds.is_empty()
