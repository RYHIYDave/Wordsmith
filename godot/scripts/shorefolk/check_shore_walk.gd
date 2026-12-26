## THE WHOLE WAY TO THE LAST MOORING, WALKED (`--only=shorewalk --chainedshore=1 --lastmooring=1 --hordes=1 --cls=warrior`): the middling hand of
## check_run_time.gd (he can be hurt, falls and rises, drinks, gets out of the way of every other blow) goes from where he is set down to the end
## of the Chained One. `--whole=1`: he looks into everything: all five chests, the boat, the boards, whoever sleeps within 22 steps. `--turn=2`: another luck. `--hand=careless`. Prints how long each room had him, what he met there, the chests, the falls
## (WALK lines, and RUNTIME's own). `--each=4`: a picture every so many seconds (needs a screen and --fixed-fps), `--bare=1` without the glass's words; `--from=x,y`: begun there.
extends "res://scripts/check_run_time.gd"

## The rooms by where they lie (src/art/shore_way.ts ROOMS).
const ROOMS := {"A her bow": Rect2(28, 106, 40, 44), "B the sandbank": Rect2(0, 84, 50, 22), "C the hold": Rect2(50, 74, 28, 20), "D the fires": Rect2(56, 28, 60, 46), "E his hall": Rect2(20, 26, 36, 30)}
var spent := {}
var here := ""
var _each := 0.0
var _next_pic := 0.0
var _n := 0
var _chests := {}
var _first_blow := {}
var _t := 0.0
var _harm := {}
var _whole_was := -1.0
var _seen := {}


func _room_at(p: Vector2) -> String:
	for k in ["E his hall", "C the hold", "A her bow", "B the sandbank", "D the fires"]:
		if (ROOMS[k] as Rect2).has_point(p):
			return k
	return "between"


func run(main, hero, d: String) -> void:
	_each = float(main._arg("each"))
	if DisplayServer.get_name() != "headless":
		# (needs --fixed-fps; only the frames kept are drawn)
		RenderingServer.render_loop_enabled = false
	await super(main, hero, d)
	for k in spent:
		print("WALK %s: %.0f s, %d met" % [k, spent[k]["s"], spent[k]["met"].size()])
	print("WALK harm, in lives: %s" % [_harm])
	print("WALK chests: %s" % [_chests])
	print("WALK DONE")
	RenderingServer.render_loop_enabled = true


func _mid(dt: float, t: float) -> bool:
	if _t == 0.0:
		var kinds := {}
		for m in M._monsters.list:
			kinds[str(m.kind)] = int(kinds.get(str(m.kind), 0)) + 1
		print("WALK who is there: %s" % [kinds])
		for c in M._monsters.horde.crowds if M._monsters.horde != null else []:
			print("WALK crowd %s %s, %d at once, %d in all, in %s at %s" % [c["kind"], c["shape"], c["most"], c["size"], _room_at(c["at"]), c["at"]])
	if _t == 0.0 and M._arg("from") != "":
		var p: PackedStringArray = M._arg("from").split(",")
		h.world = Vector2(float(p[0]), float(p[1]))
		h._place()
	_t = t
	var r := _room_at(h.world)
	if not spent.has(r):
		spent[r] = {"s": 0.0, "met": {}}
	if r != here:
		print("WALK   %.0f s: %s, life %.0f of 100" % [t, r, 100.0 * h.life / h.max_life])
		here = r
	spent[r]["s"] += dt
	# (what is taken off him, his barrier with it, in whole lives, by who struck)
	var whole: float = h.life + h.barrier
	if whole < _whole_was - 0.01:
		var who := r[0] + " " + _whose()
		_harm[who] = snappedf(float(_harm.get(who, 0.0)) + (_whole_was - whole) / maxf(1.0, h.max_life), 0.01)
	_whole_was = whole
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < AWAKE:
			spent[r]["met"][m.get_instance_id()] = str(m.kind)
	for p in M.map.props:
		if p["kind"] == "chest" and int(p["state"]) == 1 and not _chests.has(int(p["i"])):
			_chests[int(p["i"])] = snappedf(t, 0.1)
			print("WALK   %.0f s: the chest %d opened" % [t, int(p["i"])])
	_picture(t)
	if super(dt, t):
		return true
	# (the boat, the boards: struck at from where he can stand)
	for i in _seen:
		var q = _seen[i]
		if q.strike and not q.done.call() and h.world.distance_to(q.world) < 1.8 and h.held <= 0.0:
			h.auto_dir = Vector2.ZERO
			h._turn((q.world - h.world).normalized())
			h.auto_attack = true
			return true
	return false


func _far(m, dd: int) -> int:
	if M._arg("whole") == "1" and not m.boss and dd <= 22:
		return dd
	return super(m, dd)


## (THE WHOLE OF IT: what there is to open or break within sight of the way, once nobody is at him)
func _first(kept: Dictionary) -> Array:
	if M._arg("whole") != "1":
		return super(kept)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 8.0:
			return []
	var out: Array = []
	for p in M.map.props:
		var i := int(p["i"])
		var at := Vector2(float(p["x"]), float(p["y"]))
		if int(p["state"]) != 0 or not (p["kind"] == "chest" or i in [10, 11]) or at.distance_to(h.world) > 26.0:
			continue
		if not _seen.has(i):
			_seen[i] = Spot.new("prop %d" % i, at, func(): return int(p["state"]) != 0)
			_seen[i].strike = i in [10, 11]
		out.append(_seen[i])
	return out if not out.is_empty() else super(kept)


func _picture(t: float) -> void:
	if _each <= 0.0:
		return
	# (`--bare=1`: the place and who is in it alone, no words and no numbers over them)
	if M._arg("bare") == "1":
		for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
			c.visible = false
		h.bar_off = true
	RenderingServer.render_loop_enabled = t > _next_pic - 0.11
	if t >= _next_pic:
		_next_pic = t + _each
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		im.save_png(dir + "/walk_%05d.png" % int(t * 10.0))
		_n += 1
