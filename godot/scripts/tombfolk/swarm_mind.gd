## WHAT A SWARM DOES IN THE GAME (its beetles: swarm.gd; its monsters: scarab.gd, each six beetles of it): it runs at him round what stands there; a tile and
## three quarters off it heaps itself up (0.6 s: the warning); it goes over where he stood. On him it holds on for a while and he is a little
## slower; any blow of his flings it off; so does his evade.
extends RefCounted

const Swarm := preload("res://scripts/tombfolk/swarm.gd")
const Tomb := preload("res://scripts/tombfolk/tomb.gd")
const Lanes := preload("res://scripts/lanes.gd")
const SIX := 6
const HOLDS := 1.7
var S: Swarm
var M: Array = []
var mgr
var walls: Array = []
var hidden := false
var _cd := 0.6
var _on := -1.0
var _over := -1.0
var _was := {}
var _said := 0.0


func _init(of, L: Array, at: Vector2, pillars: Array, under := false) -> void:
	mgr = of
	M = L
	walls = pillars
	hidden = under
	S = Swarm.new(mgr.stands, "res://assets/tombfolk", at, Vector2(1, 0).rotated(randf() * TAU), randi(), mini(Swarm.N, L.size() * SIX))
	S.free = func(p: Vector2) -> bool: return mgr.map.passable(floori(p.x), floori(p.y))
	S.speed = 0.0
	# (each of them six that lie together)
	var by: Array = range(S.B.size())
	by.sort_custom(func(a, b): return S.B[a]["slot"].y < S.B[b]["slot"].y)
	var half := ceili(L.size() / 2.0)
	var parts := [by.slice(0, half * SIX), by.slice(half * SIX)]
	for h in 2:
		parts[h].sort_custom(func(a, b): return S.B[a]["slot"].x < S.B[b]["slot"].x)
		for i in parts[h].size():
			S.B[parts[h][i]]["who"] = mini(L.size() - 1, h * half + i / SIX)
	for i in L.size():
		L[i].h2.mind = self
		L[i].h2.a1["who"] = i
	if hidden:
		for b in S.B:
			b["late"] = 1e9
			b["s"].visible = false
	_places()


## Up out of the floor's cracks, by ones and twos, over half a second.
func rise() -> void:
	hidden = false
	for b in S.B:
		b["late"] = randf_range(0.0, 0.55)
		b["p"] = Vector2(b["p"]) + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5))
	_cd = 0.9


## Still under the floor, it lies somewhere else.
func put(p: Vector2) -> void:
	S.lead = p
	for b in S.B:
		b["p"] = p + S._turn(b["slot"])


func living() -> Array:
	return M.filter(func(m): return is_instance_valid(m) and not m.dead)


func on_him() -> bool:
	return _on >= 0.0


## Each monster is where its six are.
func _places() -> void:
	var at := {}
	for b in S.B:
		if b["m"] in [Swarm.RUN, Swarm.HEAP, Swarm.CREST, Swarm.ON]:
			var w: int = b["who"]
			if not at.has(w):
				at[w] = [Vector2.ZERO, 0]
			at[w][0] += b["p"]
			at[w][1] += 1
	for i in M.size():
		if is_instance_valid(M[i]) and not M[i].dead:
			M[i].world = at[i][0] / at[i][1] if at.has(i) else S.lead
			if not mgr.clear(M[i].world.x, M[i].world.y, M[i].r):
				M[i].world = S.lead


func fell(m) -> void:
	S.lose(int(m.h2.a1["who"]), mgr.hero.world if mgr.hero != null else m.world)


## False: it is over, and gone.
func step(dt: float) -> bool:
	var L := living()
	var hero = mgr.hero
	if L.is_empty():
		if _over < 0.0:
			_over = 0.0
			S.scatter()
		_over += dt
		S.step(dt)
		if _over > 7.0:
			S.free_all()
			return false
		return true
	if hidden:
		return true
	var held: bool = L.all(func(m): return m.held_in or m.state == "sleep")
	var h: Vector2 = hero.world
	var d := h.distance_to(S.lead)
	if held:
		# (it seethes where it lies)
		S.speed = 0.0
		if d < 17.0:
			S.step(dt)
		return true
	_cd -= dt
	_said -= dt
	var lead = L[0]
	S.walls = walls.filter(func(w): return w[0].distance_squared_to(S.lead) < 16.0)
	var struck := false
	for m in L:
		if m.struck_t < float(_was.get(m, 0.0)) and m.struck_t < 0.2:
			struck = true
		_was[m] = m.struck_t
	match S.state:
		Swarm.RUN:
			_run(lead, hero, d, dt)
			if struck and d < 2.0:
				S.fling(h)
		Swarm.HEAP:
			pass
		Swarm.ON:
			if _on < 0.0:
				_on = 0.0
				Tomb.sound(lead, "atkRat", 0.9)
				if hero.alive and h.distance_to(S.prey) < 0.85 and lead.h2.strikes(lead, hero, lead.h2.ACTS[0], S.way, 0.3, 3.0):
					pass
				if h.distance_to(S.prey) >= 0.85:
					_leave(1.3)
					return true
			_on += dt
			S.prey = h
			if struck or _on > HOLDS or not hero.alive or hero._act == "lunge":
				_leave(1.7 if struck else 1.2)
	S.step(dt)
	_places()
	return true


func _leave(wait: float) -> void:
	_on = -1.0
	S.off()
	_cd = wait
	S.way = -S.way


func _run(lead, hero, d: float, dt: float) -> void:
	if not hero.alive:
		S.speed = 0.0
		return
	lead.world = S.lead
	var los: bool = lead.sees_hero(hero)
	if d < 1.75 and los and _cd <= 0.0 and Tomb.book(lead, Swarm.WARN + Swarm.LEAP):
		S.strike(hero.world)
		Tomb.sound(lead, "bug_aggro", 0.7)
		return
	var way: Vector2 = (hero.world - S.lead) / maxf(0.01, d) if los and d < 2.5 else Lanes.way(lead, hero)
	if d < 1.5 or (_cd > 0.5 and d < 3.0):
		# (round him, till it may again)
		way = Vector2(-(hero.world - S.lead).y, (hero.world - S.lead).x).normalized() + (S.lead - hero.world).normalized() * (0.7 if d < 1.9 else -0.2)
	S.speed = (lead.speed if way != Vector2.ZERO else 0.0) * lead.slow() * lead.rage()
	if way != Vector2.ZERO:
		S.way = S.way.lerp(way.normalized(), minf(1.0, dt * 6.0)).normalized()
	var to: Vector2 = S.lead + S.way * S.speed * dt
	if not mgr.clear(to.x, to.y, 0.25):
		# (along the wall)
		var x: bool = mgr.clear(to.x, S.lead.y, 0.25)
		var y: bool = mgr.clear(S.lead.x, to.y, 0.25)
		S.way = Vector2(signf(S.way.x), 0) if x and not y else (Vector2(0, signf(S.way.y)) if y and not x else -S.way)
		if not x and not y:
			S.lead = S.lead.lerp(mgr.main._free_near(S.lead), 0.5)
	if _said <= 0.0 and d < 9.0:
		_said = 0.9 + randf() * 0.5
		Tomb.sound(lead, "bug_hurt", 0.22)


func free_all() -> void:
	S.free_all()
