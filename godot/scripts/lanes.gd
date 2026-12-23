## A PACK COMES ABREAST, NOT IN SINGLE FILE. Every monster of a floor walks down the same field toward the hero (monsters.gd flow_dir),
## so a pack that has far to come falls in one behind the other. Here each keeps a lane of its own beside the straight way to him, by its
## place in its pack, up to WIDE tiles to either side; the outer ones make for a little past him, so that they come round; and only over
## the last CLOSE tiles does each close in, from where it has got to. Where he is not in plain sight, or something stands in its lane, it
## goes by the field as ever.
##   For any floor's pack: PLACES says which places have it (main.gd sets monsters.gd `lanes` as a place is laid), and whoever asks its
##   way with `way(m, hero)` has it: monster.gd _go, act1.gd's gait, the dunes' own.
##   Cheap: a number each, given once; whether its lane is open looked at five times a second, not each frame; no search.
extends RefCounted

## (the places whose packs come so: the open dunes, themselves behind desert.gd's switch; no other floor yet)
const PLACES := {"dunes": true}
const WIDE := 3.0
const CLOSE := 2.0
const LOOK := 0.2


static func way(m, hero) -> Vector2:
	var mgr = m.mgr
	if not mgr.lanes or hero == null or m.boss:
		return mgr.flow_dir(m.world)
	var now: float = mgr.perils._clock
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	if d < 0.05:
		return Vector2.ZERO
	var f := to / d
	if m.lane == INF:
		m.lane = _place(m)
	var off: float = m.lane * clampf((d - CLOSE) / 1.6, 0.0, 1.0)
	var on := (to + Vector2(-f.y, f.x) * off + f * absf(off) * 0.6).normalized()
	if now >= m.lane_look:
		m.lane_look = now + LOOK * (0.8 + 0.4 * m.own_seed)
		var r := minf(m.r, 0.42)
		m.lane_open = d < 26.0 and mgr.clear(m.world.x + on.x * 0.9, m.world.y + on.y * 0.9, r) and mgr.sees(m.world, hero.world)
	return on if m.lane_open else mgr.flow_dir(m.world)


## Its lane: its place in its pack dealt out over the width, neighbours in the pack far apart in it.
static func _place(m) -> float:
	var i := 0
	for o in m.mgr.list:
		if o == m:
			break
		if is_instance_valid(o) and o.pack_id == m.pack_id:
			i += 1
	return (fmod(i * 0.618034 + 0.31, 1.0) * 2.0 - 1.0) * WIDE


## HOW FAR A PACK IS FROM A FILE, for the checks: of those of pack `id` more than 2.5 tiles from him, [how wide they stand across the
## way to him, how long along it (each the spread's mean, tiles)]; empty where fewer than six are.
static func shape(list: Array, id: int, hero) -> Array:
	var at: Array = []
	var mid := Vector2.ZERO
	for m in list:
		if is_instance_valid(m) and not m.dead and m.pack_id == id and not m.held_in:
			var v: Vector2 = m.world - hero.world
			if v.length() > 2.5 and v.length() < 20.0:
				at.append(v)
				mid += v
	if at.size() < 6:
		return []
	mid /= at.size()
	var f := mid.normalized()
	var across := 0.0
	var deep := 0.0
	for v in at:
		across += absf(f.orthogonal().dot(v - mid))
		deep += absf(f.dot(v - mid))
	return [across / at.size(), deep / at.size()]
