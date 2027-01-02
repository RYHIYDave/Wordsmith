## WHAT THE HERO HAS SEEN (game.ts updateVision): ten times a second, 180 rays out from him to 11 tiles (TUNE.sightRadius), a
## step of 0.3 at a time; every tile a ray touches is in sight now and has been seen; a ray stops at a tile that is not open
## ground (a wall, a shut door: FloorMap.open_at; with SHOOT_OVER on, a gap is seen over: FloorMap.sight_at). What has been seen
## stays seen while he is on the floor.
##   - The place's look shows each of its things once the tile it waits on has been seen (look.gd `reveal`: the tile is the
##     renderer's own, read off it by tools/godot_record.mjs).
##   - A monster is drawn while its tile is in sight now (game.ts Monster.seen); a boss, from the moment his fight begins, always.
## The town is seen whole. `see_all()`: the whole floor seen (shot modes that picture a floor).
extends Node

const FloorMap := preload("res://scripts/floor_map.gd")

const RADIUS := 11.0
const RAYS := 180
const STEP := 0.3
const EVERY := 0.1

var map: FloorMap
var hero
var look
var monsters
## (the tiles in sight now, and those seen since he came in)
var visible_now := PackedByteArray()
var explored := PackedByteArray()
var all := false
var _list := PackedInt32Array()
var _in := 0.0


func _ready() -> void:
	visible_now.resize(map.w * map.h)
	explored.resize(map.w * map.h)
	if all:
		see_all()
	else:
		_look()


func see_all() -> void:
	all = true
	visible_now.fill(1)
	explored.fill(1)
	if look != null:
		look.reveal_all()


func _process(dt: float) -> void:
	if all or hero == null:
		_show_monsters()
		return
	_in -= dt
	if _in <= 0.0:
		_in = EVERY
		_look()
	_show_monsters()


## OPEN COUNTRY (the open dunes, desert.gd): nothing stops the eye but distance: a round of `open_to` tiles seen at once, and whoever
## walks within `far` of him; 0 on every other floor.
var open_to := 0
var far := 26.0


func _look_round() -> void:
	for i in _list:
		visible_now[i] = 0
	_list.clear()
	var hx := floori(hero.world.x)
	var hy := floori(hero.world.y)
	for ty in range(maxi(0, hy - open_to), mini(map.h - 1, hy + open_to) + 1):
		var half := int(sqrt(float(open_to * open_to - (ty - hy) * (ty - hy))))
		for tx in range(maxi(0, hx - half), mini(map.w - 1, hx + half) + 1):
			var i := ty * map.w + tx
			visible_now[i] = 1
			explored[i] = 1
			_list.append(i)


func _look() -> void:
	if open_to > 0:
		_look_round()
		return
	for i in _list:
		visible_now[i] = 0
	_list.clear()
	var fresh := PackedInt32Array()
	var h: Vector2 = hero.world
	for k in RAYS:
		var a := float(k) / RAYS * TAU
		var dx := cos(a)
		var dy := sin(a)
		var s := 0.0
		while s <= RADIUS:
			var tx := floori(h.x + dx * s)
			var ty := floori(h.y + dy * s)
			if tx < 0 or ty < 0 or tx >= map.w or ty >= map.h:
				break
			var idx := ty * map.w + tx
			if visible_now[idx] == 0:
				visible_now[idx] = 1
				_list.append(idx)
				if explored[idx] == 0:
					explored[idx] = 1
					fresh.append(idx)
			# (SHOTS OVER THE GAPS, floor_map.gd SHOOT_OVER: with it on, sight goes on over open water and the drop)
			# (a gate of bars holds a body and a shot, not the eye: act1/warden_gate.gd)
			if not map.sight_at(tx, ty) and not map.bars.has(idx):
				break
			s += STEP
	if look != null and not fresh.is_empty():
		look.reveal(fresh)


## A monster is drawn while the tile it stands on is in sight (a body that has fallen where he has been stays).
func _show_monsters() -> void:
	if monsters == null:
		return
	var mw := map.w
	var mh := map.h
	for m in monsters.list:
		if not is_instance_valid(m):
			continue
		var seen := all
		if not seen:
			var at: Vector2 = m.world
			var tx := floori(at.x)
			var ty := floori(at.y)
			if tx >= 0 and ty >= 0 and tx < mw and ty < mh:
				seen = visible_now[ty * mw + tx] == 1 or (m.dead and explored[ty * mw + tx] == 1)
			if open_to > 0:
				seen = hero == null or m.world.distance_squared_to(hero.world) < far * far
			# (A BOSS WHOSE FIGHT HAS BEGUN IS ALWAYS THERE, however far off he or the hero goes: the picture reaches farther than RADIUS, and he went out in the midst of
			# it at 11 tiles. 28 Dec 2026: “He disappears if you get too far away from him.” One with a rule of his own below keeps it)
			if m.boss and not m.waits and m.state != "sleep":
				seen = true
		# (one with rules of its own that say when it is seen: the Swamp Colossus and his tentacles, always: game.ts r1.seenBy)
		if m.h2 != null and m.h2.has_method("seen_by"):
			seen = m.h2.seen_by(m)
		# (THE CELL ROW: what is inside its block while he is outside it, under its roof, is not seen: cell_row.gd)
		if m.get_meta("row_hidden", false):
			seen = false
		# (BOSS INTROS: one whose entrance has him not there yet: nothing of him drawn, no shadow, no badge: boss_cines/amalgam.gd)
		if m.get_meta("cine_unseen", false):
			seen = false
		if m.seen != seen or m.visible != seen:
			m.seen = seen
			m.visible = seen


## Whether a place on the floor has been seen (what lies there is drawn).
func seen_at(p: Vector2) -> bool:
	var tx := floori(p.x)
	var ty := floori(p.y)
	return all or (tx >= 0 and ty >= 0 and tx < map.w and ty < map.h and explored[ty * map.w + tx] == 1)
