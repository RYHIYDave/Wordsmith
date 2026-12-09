## FLOOR 2'S WALL CLIMBERS IN THE GAME, THE GAME'S OWN PICTURES OF THEM FOR HIS YES (climbers.gd lays them, climber.gd fights them,
## climber_marks.gd their marks; behind main.gd WALL_CLIMBERS, off: run with `--climbers=1`, or `--climbers=0` to see none are laid).
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=climbers --climbers=1 --shots=<dir> \
##     --phone=1266x585 --touch=1
## Floor 2 laid as he plays it, with them: how many and where; then, at the courtyard of Art's films (the west wall's elite yard),
## the hero (the Warrior) comes in and stands; the game plays them by its own rules, its own camera on him, the phone's screen: over
## the wall, along its top, the pink mark, the drop and the hard landing, the fight, until they are dead. (The floor's other monsters
## near that yard are taken away for it, so that the film is theirs; he is not hurt, but every blow on him is counted.)
## The film: <dir>/climbers_game/ (30 pictures a second), stills <dir>/climbers_*.jpg. A line a step; the last begins CLIMBERS:.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const C := preload("res://scripts/climber.gd")
const L := preload("res://scripts/fx_looks.gd")
const ROBE := [Color("#7e2434"), Color("#4e1222")]

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLIMBERS %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


func _end() -> void:
	print("CLIMBERS: %d of %d as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])


func _climbers() -> Array:
	var out := []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "climber":
			out.append(m)
	return out


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/climbers_%s.jpg" % [dir, name], 0.92)
	print("  picture climbers_%s.jpg" % name)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	print("FLOOR 2'S WALL CLIMBERS IN THE GAME (climbers.gd, climber.gd, climber_marks.gd; the switch %s)" % ("on" if M.wall_climbers_on() else "off"))
	await M.go_to("floor2", "start")
	await M._wait(1.0)
	var all := _climbers()
	if not M.wall_climbers_on():
		_line(all.is_empty(), "the switch off: none laid on floor 2 (%d)" % all.size())
		_end()
		return
	# --- WHERE THEY ARE LAID
	var yards := {}
	for m in all:
		var key := "%d,%d" % [int(m.h2.a1["rx"]), int(m.h2.a1["ry"])]
		if not yards.has(key):
			yards[key] = []
		yards[key].append(m)
	var say := []
	var sizes_ok := true
	for k in yards:
		var room := {}
		for r in M.map.rooms:
			if "%d,%d" % [int(r["x"]), int(r["y"])] == k:
				room = r
		var want: int = 3 if str(room.get("kind", "")) == "elite" else 2
		sizes_ok = sizes_ok and (yards[k] as Array).size() == want
		var m0 = yards[k][0]
		say.append("room %s (%s, %d, its %s wall)" % [room.get("id", "?"), room.get("kind", "?"), (yards[k] as Array).size(), "north" if float(m0.h2.a1["oy"]) > 0.5 else "west"])
	_line(all.size() == 14 and yards.size() == 6 and sizes_ok, "laid on floor 2: %d climbers on %d courtyards' outer walls, two to a plain one and three to an elite: %s" % [all.size(), yards.size(), ", ".join(say)])
	var asleep := true
	var hidden := true
	var out_of_reach := true
	for m in all:
		asleep = asleep and m.state == "sleep"
		hidden = hidden and (not m._sprite.visible or m._sprite.texture == null)
		out_of_reach = out_of_reach and not M._monsters.friend_hurts(m)
	_line(asleep and hidden and out_of_reach, "before he comes into their courtyards: every one asleep (%s), behind its wall unseen (%s), out of his reach (%s)" % [asleep, hidden, out_of_reach])
	_line(L.MATTER.has("climber8") and L.MATTER["climber8"]["blood"], "struck, what flies off it is scraps of its crimson robe and a little blood (fx_looks.gd MATTER climber8)")
	# --- THE YARD OF ART'S FILMS: the west wall's elite courtyard
	var pack: Array = yards.get("20,49", [])
	_line(pack.size() == 3, "the yard of Art's films, room 10 (its west wall, x 19): %d of them" % pack.size())
	if pack.size() != 3:
		_end()
		return
	var stand := Vector2(23.0, 53.5)
	# (the floor's other monsters near it taken away, for the film)
	var gone := 0
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.kind != "climber" and m.world.distance_to(stand) < 20.0:
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)
			gone += 1
	print("  (the floor's other %d monsters within 20 tiles of the yard taken away, for the film)" % gone)
	# (outside the yard, by its door: none wakes)
	h.world = Vector2(36.5, 56.5) if M.map.walkable(36, 56) else stand + Vector2(14, 0)
	await M._wait(1.0)
	var woke_out := 0
	for m in pack:
		if m.state != "sleep":
			woke_out += 1
	_line(woke_out == 0, "him outside the yard (%.1f, %.1f): none of them wakes (%d)" % [h.world.x, h.world.y, woke_out])
	# --- HE COMES IN, AND STANDS; THE FILM
	h.world = stand
	h.face = Vector2(-1, 0).normalized()
	var film := "%s/climbers_game" % dir
	DirAccess.make_dir_recursive_absolute(film)
	var ev := {}
	for m in pack:
		ev[m] = {"woke": -1.0, "climb": -1.0, "top": -1.0, "mark": -1.0, "leap": -1.0, "fall": -1.0, "land": -1.0, "ground": -1.0,
			"dead": -1.0, "cut": false, "cut_seen": [], "top_lift": 0.0, "z_top": 0, "struck_land": "", "lunges": 0, "reel": false,
			"robe": 0, "act_obj": null, "landed_off": 0.0, "land_at": Vector2.INF, "mark_at": Vector2.INF, "mark_r": 0.0, "fall_t": 0.0, "near_land": INF}
	var blows := 0
	var last = h.last_blow
	var t := 0.0
	var shots := {}
	var frame := 0
	var swing_wait := 0.0
	while t < 45.0:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/%04d.jpg" % [film, frame], 0.9)
		frame += 1
		t += 1.0 / 30.0
		var struck_now: bool = not is_same(h.last_blow, last)
		last = h.last_blow
		if struck_now:
			blows += 1
		var marks := []
		for p in M._perils.list:
			if p.get("kind") == "a1" and str(p.get("a1", "")) == "climber:drop":
				marks.append(p)
		var all_dead := true
		for m in pack:
			if not is_instance_valid(m):
				continue
			var e: Dictionary = ev[m]
			var a: Dictionary = m.h2.a1
			var hid := int(a.get("hid", 0))
			if m.dead:
				if e["dead"] < 0.0:
					e["dead"] = t
				continue
			all_dead = false
			if e["woke"] < 0.0 and m.state != "sleep":
				e["woke"] = t
			if e["climb"] < 0.0 and hid == C.CLIMB:
				e["climb"] = t
			if hid == C.CLIMB and m._sprite.visible and m._sprite.region_enabled:
				e["cut"] = true
				(e["cut_seen"] as Array).append(m._sprite.region_rect.size.y)
			if e["top"] < 0.0 and hid == C.TOP:
				e["top"] = t
				e["top_lift"] = m._lift
				e["z_top"] = m.z_index
			if e["mark"] < 0.0 and int(a.get("mark", 0)) == 1:
				e["mark"] = t
				for p in marks:
					if p.get("src") == m:
						e["mark_at"] = Vector2(p["x"], p["y"])
						e["mark_r"] = float(p.get("r", 0.0))
			if e["leap"] < 0.0 and hid == C.LEAP:
				e["leap"] = t
			if e["fall"] < 0.0 and hid == C.FALL:
				e["fall"] = t
			if e["land"] < 0.0 and hid == C.LAND:
				e["land"] = t
			# (the moment it strikes the ground: where, how far from him, and was he struck)
			if hid == C.LAND and e["struck_land"] == "" and float(a["t"]) >= float(C.times()["land"]):
				e["struck_land"] = "yes" if struck_now else "no"
				e["land_at"] = Vector2(float(a["landx"]), float(a["landy"]))
				e["near_land"] = h.world.distance_to(e["land_at"])
			if hid == C.LAND and float(a["t"]) < 0.04:
				# (where it stands as it comes down: on its mark, unless he stands there, out of whom it is put, as anything is)
				e["landed_off"] = m.world.distance_to(Vector2(float(a["landx"]), float(a["landy"])))
			if e["ground"] < 0.0 and hid == 0 and e["land"] >= 0.0:
				e["ground"] = t
			if m.state == "act" and m.h2.act != null and not is_same(m.h2.act, e.get("act_obj")):
				e["lunges"] += 1
				e["act_obj"] = m.h2.act
			if m._list == "reel":
				e["reel"] = true
			# (the stills)
			if hid == C.CLIMB and not shots.has("over") and m._sprite.visible and m._sprite.region_enabled and (e["cut_seen"] as Array).size() > 20:
				shots["over"] = true
				await _snap("1_over_the_wall")
			if hid == C.TOP and str(a.get("ph", "")) == "skitter" and not shots.has("top"):
				shots["top"] = true
				await _snap("2_along_the_top")
			if hid == C.LEAP and not shots.has("mark"):
				shots["mark"] = true
				await _snap("3_the_pink_mark")
			if hid == C.FALL and float(a["t"]) > 0.3 and not shots.has("fall"):
				shots["fall"] = true
				await _snap("4_the_drop")
			if hid == C.LAND and float(a["t"]) > 0.12 and not shots.has("land"):
				shots["land"] = true
				await _snap("5_the_landing")
			if m.state == "act" and m.h2.act != null and float(m.h2.act["t"]) > 0.4 and not shots.has("lunge"):
				shots["lunge"] = true
				await _snap("6_the_lunge")
		# (scraps of its robe in the air)
		var robe := 0
		for i in h.fx.pn:
			if h.fx._pcol[i] in ROBE:
				robe += 1
		if robe > 0 and not shots.has("robe"):
			shots["robe"] = true
			await _snap("7_struck_robe_scraps")
		for m in pack:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 1.6:
				ev[m]["robe"] = maxi(int(ev[m]["robe"]), robe)
		# HE FIGHTS, once the first is down: a Strike at the nearest in reach, whenever he is free
		swing_wait -= 1.0 / 30.0
		var near = null
		var nd := 1.6
		for m in pack:
			if is_instance_valid(m) and not m.dead and M._monsters.friend_hurts(m) and m.world.distance_to(h.world) < nd:
				nd = m.world.distance_to(h.world)
				near = m
		if near != null and h._act == "" and swing_wait <= 0.0:
			h._turn((near.world - h.world).normalized())
			h._begin_strike()
			swing_wait = 0.35
		if all_dead:
			break
	for k in 45:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/%04d.jpg" % [film, frame], 0.9)
		frame += 1
		if k == 20:
			await _snap("8_dead")
	print("  film climbers_game: %d frames, %.1f s of the game" % [frame, frame / 30.0])
	# --- WHAT THE FILM SHOWED, MEASURED
	var order := pack.duplicate()
	order.sort_custom(func(a, b): return ev[a]["climb"] < ev[b]["climb"])
	var woke_all := true
	for m in pack:
		woke_all = woke_all and ev[m]["woke"] >= 0.0 and ev[m]["woke"] < 0.1
	_line(woke_all, "he comes into the yard: all three wake at once (%s s)" % ", ".join(pack.map(func(m): return "%.2f" % ev[m]["woke"])))
	var gaps := []
	for i in range(1, order.size()):
		gaps.append(ev[order[i]]["climb"] - ev[order[i - 1]]["climb"])
	var turns_ok := gaps.all(func(g): return g >= C.STAGGER - 0.35)
	_line(turns_ok, "each comes over in its turn: up the wall at %s s" % ", ".join(order.map(func(m): return "%.2f" % ev[m]["climb"])))
	for i in order.size():
		var m = order[i]
		var e: Dictionary = ev[m]
		var who := "climber %d" % (i + 1)
		var seen: Array = e["cut_seen"]
		var grows: bool = seen.size() > 4 and float(seen[seen.size() - 1]) > float(seen[0])
		_line(e["cut"] and grows, "%s: coming up the wall's outside, only what is over its top edge drawn, more and more of it (%s to %s rows)" % [who, str(seen[0]) if not seen.is_empty() else "-", str(seen[seen.size() - 1]) if not seen.is_empty() else "-"])
		var climb_t: float = e["top"] - e["climb"]
		var want_climb: float = C.CLIMBS / float(C.times()["rise"]) + C.OVER + C.TO_EDGE
		_line(absf(climb_t - want_climb) < 0.1 and absf(float(e["top_lift"]) - 148.0) < 0.5 and int(e["z_top"]) == 1, "%s: up and over onto the top in %.2f s (Art's films: %.2f), drawn %.0f picture pixels up (the walls' 148), over them" % [who, climb_t, want_climb, e["top_lift"]])
		var land_at: Vector2 = e["land_at"]
		var mark_at: Vector2 = e["mark_at"]
		var on_mark: bool = land_at != Vector2.INF and mark_at != Vector2.INF and land_at.distance_to(mark_at) < 0.01
		var walk: bool = land_at != Vector2.INF and M.map.walkable(floori(land_at.x), floori(land_at.y))
		_line(e["mark"] >= 0.0 and e["mark"] <= e["leap"] and on_mark and walk and absf(float(e["mark_r"]) - C.LAND_R) < 0.01 and absf(float(e["landed_off"])) < 0.6,
			"%s: the pink mark laid as it turns to the drop (%.2f s, %.2f s before it leaps), and it comes down on it, on the floor at (%.1f, %.1f) (put %.2f out of him)" % [who, e["mark"], e["leap"] - e["mark"], land_at.x, land_at.y, e["landed_off"]])
		var leave: float = e["fall"] - e["leap"]
		var fall: float = e["land"] - e["fall"]
		_line(absf(leave - float(C.times()["leave"])) < 0.07 and absf(fall - C.FALL_T) < 0.07, "%s: off the wall %.2f s into its leap (%.2f), down in %.2f s (%.2f)" % [who, leave, C.times()["leave"], fall, C.FALL_T])
		var should: String = "yes" if float(e["near_land"]) <= C.LAND_R else "no"
		_line(e["struck_land"] == should, "%s: the hard landing %.2f tiles from him: struck %s (within %.1f: %s)" % [who, e["near_land"], e["struck_land"], C.LAND_R, should])
		_line(e["ground"] >= 0.0 and absf(float(e["ground"]) - float(e["land"]) - float(C.times()["land_long"])) < 0.07, "%s: up into its crouch and fighting %.2f s after it lands (%.2f)" % [who, float(e["ground"]) - float(e["land"]), C.times()["land_long"]])
		_line(e["dead"] >= 0.0, "%s: struck by his Strikes (reeled: %s, lunged at him %d times), killed at %.1f s" % [who, e["reel"], e["lunges"], e["dead"]])
	var robe_seen := false
	for m in pack:
		robe_seen = robe_seen or int(ev[m]["robe"]) > 0
	_line(robe_seen, "struck, scraps of its crimson robe flew off it")
	var lunged := 0
	for m in pack:
		lunged += int(ev[m]["lunges"])
	_line(lunged > 0 and M._monsters.used.get("climber_lunge", 0) > 0, "the hook lunge made (%d times); blows on him counted: %d" % [lunged, blows])
	var dead_drawn := true
	for m in pack:
		dead_drawn = dead_drawn and is_instance_valid(m) and m.dead and m._list == "die" and m._lift == 0.0
	_line(dead_drawn, "killed, each lies on the courtyard's floor in its death (its robe crumpled empty)")
	var others_asleep := true
	for m in all:
		if is_instance_valid(m) and not pack.has(m):
			others_asleep = others_asleep and m.state == "sleep" and (not m._sprite.visible or m._sprite.texture == null)
	_line(others_asleep, "the other yards' climbers still asleep behind their walls, unseen")
	_end()
