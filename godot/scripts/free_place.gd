## NOBODY STUCK: where a foe is set down (out of a bed, a cell, the ground, a second one beside the first) A BODY FITS AND A WAY LEADS TO THE HERO. The one place this is asked
## (monsters.gd call_up_as, horde.gd, act2/ph_hall.gd, act1/warden_anew.gd, foe_meldshigh.gd and the others that set one down); proved by check_nobody_stuck.gd.
##   And the net under it (`loose`): one that stands in a solid all the same (a leap, a blink, a shove that looked only at the tile under its middle) and wants to walk, comes
##   out of it to the nearest free floor, at its own pace. In there every step it asked for was refused: it had stood there for good.
extends RefCounted

## (a body as walking goes by it: monster.gd _go)
const MOST_R := 0.42
## (as many tiles as make a floor to walk about on, where the hero is too far off for the ways to him to reach; a shut door is a way, it opens)
const OPEN := 70
## (so near, a place the ways to him do not reach is one he is not to be reached from)
const NEAR_HIM := 14.0


static func fits(mgr, p: Vector2, r := 0.3) -> bool:
	return mgr.clear(p.x, p.y, minf(r, MOST_R))


## The ways to the hero (monsters.gd _flow, four times a second) reach here.
static func reached(mgr, p: Vector2) -> bool:
	var map = mgr.map
	var x := floori(p.x)
	var y := floori(p.y)
	if x < 0 or y < 0 or x >= int(map.w) or y >= int(map.h):
		return false
	var f: PackedInt32Array = mgr._flow
	var i: int = y * int(map.w) + x
	return i < f.size() and f[i] >= 0


## A way leads from here to the hero; so far off that the ways to him end before it: it is a floor to walk about on, no pocket.
static func leads(mgr, p: Vector2) -> bool:
	if reached(mgr, p):
		return true
	if mgr.hero != null and is_instance_valid(mgr.hero) and mgr.hero.alive and mgr.hero.world.distance_to(p) < NEAR_HIM:
		return false
	return _wide(mgr, p)


static func _wide(mgr, p: Vector2) -> bool:
	return _room(mgr, p) >= OPEN


## How many tiles there are to walk on from here, counted as far as OPEN.
static func _room(mgr, p: Vector2) -> int:
	var map = mgr.map
	var w: int = map.w
	var h: int = map.h
	var x := floori(p.x)
	var y := floori(p.y)
	if x < 1 or y < 1 or x >= w - 1 or y >= h - 1:
		return 0
	var seen := {y * w + x: true}
	var open: Array[int] = [y * w + x]
	var at := 0
	while at < open.size() and open.size() < OPEN:
		var i := open[at]
		at += 1
		for j in [i - 1, i + 1, i - w, i + w]:
			if j >= 0 and j < w * h and not seen.has(j) and map.walk[j] != 0 and (map.nav.is_empty() or map.nav[j] != 0) and (map.step.is_empty() or map.may_overlap(i % w, i / w, j % w, j / w)):
				seen[j] = true
				open.append(j)
	return open.size()


static func good(mgr, p: Vector2, r := 0.3) -> bool:
	return fits(mgr, p, r) and leads(mgr, p)


## `at` itself if it is free; else the nearest free place within `reach`, of those as near the one that lies most `going`'s way; INF: none. `seen_from`: only what is in
## a clear line from there (never the other side of a wall).
static func near(mgr, at: Vector2, r := 0.3, reach := 2.5, going := Vector2.ZERO, seen_from := Vector2.INF) -> Vector2:
	if good(mgr, at, r) and (seen_from == Vector2.INF or mgr.sees(seen_from, at)):
		return at
	var a0 := going.angle() if going != Vector2.ZERO else 0.0
	var d := 0.2
	while d <= reach + 0.01:
		for k in 16:
			var p := at + Vector2.from_angle(a0 + (k / 2 + k % 2) * (1.0 if k % 2 else -1.0) * TAU / 16.0) * d
			if good(mgr, p, r) and (seen_from == Vector2.INF or mgr.sees(seen_from, p)):
				return p
		d += 0.2
	# (between the circles' points: the middle of every tile about, the nearest)
	var best := Vector2.INF
	for ty in range(floori(at.y - reach), floori(at.y + reach) + 1):
		for tx in range(floori(at.x - reach), floori(at.x + reach) + 1):
			var p := Vector2(tx + 0.5, ty + 0.5)
			if p.distance_to(at) <= reach + 0.5 and (best == Vector2.INF or p.distance_to(at) < best.distance_to(at)) and good(mgr, p, r) and (seen_from == Vector2.INF or mgr.sees(seen_from, p)):
				best = p
	return best


## One set down at `at`: there, if it is free, else the nearest free place; where there is none, `at` as it was asked.
static func set_down(mgr, at: Vector2, r := 0.3, reach := 2.5) -> Vector2:
	var p := near(mgr, at, r, reach, mgr.hero.world - at if mgr.hero != null and is_instance_valid(mgr.hero) else Vector2.ZERO)
	return p if p != Vector2.INF else at


## A second one beside `one`, `off` from it. (One that stands where nobody walks, in the water, over the drop, has its like beside it as it is.)
static func beside(mgr, one, off: Vector2) -> Vector2:
	if not fits(mgr, one.world, 0.2):
		return one.world + off
	var p := near(mgr, one.world + off, one.r, 1.4, -off, one.world)
	return p if p != Vector2.INF else one.world


# --- out of a bed ---

## THE WAY OUT OF A BED (its iron holds whoever is in it): over its long side, onto the floor beside it. {lies: where he lies, his floor point as he is painted (act2/patient.gd
## bedPlace: half a tile beside its middle); f: over which side; stands: where he stands}. `at`: the bed's middle; `along`: from its head to its foot; `first`: the side tried
## first; over the other, if that way he had to come back round the bed (`going`: which way he means to go; `walks`: his first steps traced); else its foot, else round it.
## {}: nowhere.
const LIES := 0.51

static func out_of_bed(mgr, at: Vector2, along: Vector2, first: Vector2, going: Vector2, walks := false) -> Dictionary:
	var side := first
	if side.dot(going) < -0.2 * going.length():
		side = -side
	var kept := {}
	for s in [side, -side]:
		var found := false
		for down in [0.0, 0.3, 0.6, 0.9, -0.3]:
			for off in [0.87, 1.0, 1.15, 1.3, 1.5]:
				var p: Vector2 = at + s * off + along * down
				if found or not good(mgr, p, 0.32):
					continue
				found = true
				var out := {"lies": at + s * LIES, "f": s, "stands": p}
				if not walks or walks_off(mgr, p, at):
					return out
				if kept.is_empty():
					kept = out
	if not kept.is_empty():
		return kept
	for r in [1.5, 1.8, 2.2, 2.7, 3.3]:
		for k in 16:
			var p: Vector2 = at + along.rotated((k / 2 + k % 2) * (1.0 if k % 2 else -1.0) * TAU / 16.0) * r
			if good(mgr, p, 0.32):
				return {"lies": at + side * LIES, "f": side, "stands": p}
	return {}


## Its first three seconds on foot from `p` to the hero, as the floor's ways lead: do they take it off from its bed (`at`), and not back over it?
static func walks_off(mgr, p: Vector2, at: Vector2) -> bool:
	for i in 24:
		var to: Vector2 = mgr.hero.world - p
		if to.length() < 1.4:
			return true
		p = mgr.map.slide(p, 0.3, (to.normalized() if to.length() < 2.5 else mgr.flow_dir(p)) * 0.1)
		if p.distance_to(at) < 0.75:
			return false
	return p.distance_to(at) > 2.2


# --- the net ---

## (called where a step was asked for and refused, both ways) If it stands in a solid it comes out by as much as the step was long, to the nearest free floor. Its place now.
static func loose(m, step: float, r: float, fly := false) -> Vector2:
	var mgr = m.mgr
	if step <= 0.0 or fly or mgr.clear(m.world.x, m.world.y, r, fly):
		return m.world
	var to: Vector2 = m.get_meta("_loose", Vector2.INF)
	if to == Vector2.INF or to.distance_to(m.world) > 3.2 or to.distance_to(m.world) < 0.02:
		to = near(mgr, m.world, r, 3.0, mgr.hero.world - m.world if mgr.hero != null and is_instance_valid(mgr.hero) else Vector2.ZERO)
		if to == Vector2.INF:
			return m.world
		m.set_meta("_loose", to)
	var p: Vector2 = m.world.move_toward(to, step)
	if mgr.clear(p.x, p.y, r):
		m.remove_meta("_loose")
	return p
