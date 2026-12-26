## THE SUNKEN FEN ANEW: floor 10 (src/art/fen_anew.ts made it, fen_deep.ts what lies drowned; solid_place.gd draws it: read its head). Behind
## places_anew.gd, off (`--placesanew=10`): off, nothing here is ever made. What only this place has:
##   THE LIGHT THAT SWIMS WITH HIM, under the water, gold: ahead of him along a walkway, round an island beside him, always where water is. On the
##     way's third walkway it stops under his feet, wider than an island: a round light still, one takes it for the moon. Before the gateway to its
##     hall it draws together to a slit, and opens: it is HIS eye, the one of his entrance and his fight (assets/eye_entrance/eye.png), at its own
##     size, gold; it finds him, the crimson comes up in it, it holds him, and sinks; the water goes dark for a breath. Then it is under his hall. On its own stone it is only the glow of its place: the rest is his fight's.
##   IT BLINKS, and the fen goes dark for a breath: never while anything is at him.
##   LAMPS in the cult's boats and baskets; midges over the water where the light is; rings where something rose.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const HERE := "res://assets/fen_anew/"
const LOOKS := "res://assets/looks/"
const Packed := preload("res://scripts/packed.gd")
const Fight := preload("res://scripts/act1/colossus_fight.gd")
const Gate := preload("res://scripts/act1/f10_gate.gd")
const Draw := preload("res://scripts/act1/colossus_draw.gd")
const Places := preload("res://scripts/places_anew.gd")
const Stone := preload("res://scripts/act1/eye_stone.gd")
## HIS EYE AT THE GATEWAY, seconds from when the light has come to its place: drawn together to a slit; the lids part; it looks past him, then finds
## him; the crimson in it, its pupil closing; the lids again, and down; dark; over.
const EYE := "res://assets/eye_entrance/eye"
const DRAWN := [0.0, 1.0]
const PARTS := [1.15, 1.75]
const FINDS := [2.0, 2.4]
const RED := [2.4, 2.95]
const SHUTS := [4.4, 4.75]
const DARK := [4.6, 6.3]
const EYE_SHADER := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D net : filter_linear, repeat_enable;
uniform float t = 0.0;
uniform float red = 0.0;
uniform float hot = 1.3;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = UV + vec2(floor(sin(at.y * 0.12 + t * 1.7) * 1.4) * TEXTURE_PIXEL_SIZE.x, 0.0);
	vec4 c = texture(TEXTURE, q);
	// (what is crimson in it is gold under the water, till it has found him)
	float k = smoothstep(0.10, 0.24, c.r - c.g) * smoothstep(-0.02, 0.06, c.b - c.g * 0.8);
	float l = max(c.r, max(c.g, c.b));
	vec3 gold = vec3(l * 1.02, l * 0.72 + c.g * 0.2, l * 0.2);
	c.rgb = mix(c.rgb, gold, k * (1.0 - red)) ;
	// (as his entrance has it: red the most, blue the least: boss_cines/eye.gd)
	c.rgb *= mix(vec3(mix(1.0, hot, k)), vec3(hot, mix(1.0, hot, 0.5), mix(1.0, hot, 0.25)), red);
	// (the water over it: a thread of light now and then)
	float n = texture(net, (floor(at) * vec2(1.0, 1.9) + vec2(t * 15.0, t * 7.0)) / 640.0).r;
	c.rgb += vec3(0.16, 0.11, 0.03) * step(0.84, n) * (1.0 - red);
	COLOR = vec4(c.rgb, step(0.5, c.a) * COLOR.a);
}
"""
## (how far its light reaches, in dots: along the way; under the third walkway; in its hall)
const REACH := 590.0
const REACH_UNDER := 680.0
const REACH_HALL := 760.0

## Where it is (tiles), how it goes; its own clock of blinking; what it is about: "with" him, "under" his feet, "looks", "ahead" (gone to its place), "home".
var at := Vector2.ZERO
var goes := Vector2.ZERO
var mode := "with"
var blink := 0.0
var _blink_at := 7.0
var _side := Vector2(4.5, 3.0)
var _side_in := 0.0
var _looked := 0.0
var _under_for := 0.0
var _was_under := false
var _third: Array = []
var _in_hall := false
var _dead := 0.0
var _his: Sprite2D
var _J := {}
var _today := {}
var _way: Node2D
var _awake := false
var _warp := -1.0
var _rings: Array = []   # [at (dots), born]
var _ring_in := 2.0
## (for a check or a film: held where it is told)
var hold_at = null
var _feast_was := Vector2.ZERO


static func here(on: Array, where: String, name: String) -> bool:
	return on.has(10) and where == "floor10" and made(HERE, name)


func look_data() -> Dictionary:
	traps_by_look = true
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for k in ["waypoint", "traps"]:
		if _today.has(k):
			d[k] = _today[k]
	_today = {"traps": _today.get("traps", {})}
	return d


## The traps' own pictures, cut out of today's sheet, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today.get("traps", {})
	if Things.THINGS_ANEW:
		return Things.small_pics(10, T)
	var keys: Array = T.get("holes", []) + T.get("spikes", []) + T.get("plate", [])
	var pics: Dictionary = JSON.parse_string(Packed.text(LOOKS + laying + "_pics.json"))
	var out := {}
	var wide := 2
	var high := 2
	for k in keys:
		wide += int(pics[k][2]) + 1
		high = maxi(high, int(pics[k][3]))
	var i := Image.create(wide, high, false, Image.FORMAT_RGBA8)
	if not keys.is_empty():
		var sheet: Image = Packed.pic(LOOKS + laying + ".png").get_image()
		if sheet.is_compressed():
			sheet.decompress()
		sheet.convert(Image.FORMAT_RGBA8)
		var x := 2
		for k in keys:
			var p: Array = pics[k]
			i.blit_rect(sheet, Rect2i(p[0], p[1], p[2], p[3]), Vector2i(x, 0))
			out[k] = {"rect": Rect2(x, 0, p[2], p[3]), "anchor": Vector2(p[4], p[5])}
			x += int(p[2]) + 1
	for k in (T.get("slot", {}) as Dictionary).values():
		out[k] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	return [ImageTexture.create_from_image(i), out]


func _exit_tree() -> void:
	Draw.C_STONE = Draw.STONE_TODAY
	Stone.clear()


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	Draw.C_STONE = [Color("#292742"), Color("#3d3b59"), Color("#555370"), Color("#77748c")]
	dir = HERE
	FALL = Vector2(1.55, -0.62)
	in_shade = Color(0.84, 0.86, 1.06)
	in_light = Color(1.08, 1.04, 1.08)
	wind = 1.0
	super(place, back, floor_layer)
	at = hero.world + Vector2(3.0, 3.0)
	if main.map.stone != null:
		# (his stone is no box: nobody stands where it has gone)
		var S := Vector2(float(main.map.stone["cx"]), float(main.map.stone["cy"]))
		Stone.lay(S)
		# (two places of its near side are barred in the floor's plan, and nothing stands there: behind the obelisk's foot, and in the corner by the last of the four posts)
		for q in [Vector2i(3, 3), Vector2i(5, 1)]:
			main.map.walk[(int(S.y) + q.y) * main.map.w + int(S.x) + q.x] = 1
		var old = main.map.fence
		main.map.fence = func(x: float, y: float, r: float) -> bool: return (old == null or old.call(x, y, r)) and Stone.stands(Fight.world_to_stone(S, x, y), r)
		for m in _seas:
			Stone.tell(m)
		_ground_mat.set_shader_parameter("mid", Iso.to_screen(S.x, S.y))
	if ResourceLoader.exists(EYE + ".png"):
		_J = JSON.parse_string(FileAccess.get_file_as_string(EYE + ".json"))
		_his = Sprite2D.new()
		_his.region_enabled = true
		_his.scale = Vector2.ONE * 2.0 / float(_J["sheets"]["eye"]["per"])
		_his.visible = false
		var sh := ShaderMaterial.new()
		sh.shader = Shader.new()
		sh.shader.code = EYE_SHADER
		sh.set_shader_parameter("net", sea["net"])
		_his.material = sh
		_flat.add_child(_his)
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	if not head["more"]["marks"].is_empty():
		_way.position = Iso.to_screen(head["more"]["marks"][0][0], head["more"]["marks"][0][1])
	if main.f10gate != null:
		# (the causeway and the gateway are the place's own here; its mist stays)
		main.f10gate.causeway.visible = false
		main.f10gate.gate.visible = false
	var W = main.map.walkways
	if W != null:
		# (what stood in the way of the walkways as they were remade is gone: act1/f10_walkways.gd)
		for i in W.smashed:
			_show("prop%d" % int(i), 9)
			var m = _movers.get("prop%d" % int(i))
			if m != null and m["shadow"] != null:
				m["shadow"].visible = false
		var least := INF
		var first := 0
		for k in W.walks.size():
			var d := _walk_mid(W.walks[k]).distance_to(main.map.start)
			if d < least:
				least = d
				first = k
		_third = [first]
		# (the third on the way: each the nearest that is further from where he came in)
		while _third.size() < 3:
			var from := _walk_mid(W.walks[_third[-1]])
			var best := -1
			var bd := INF
			for k in W.walks.size():
				var p := _walk_mid(W.walks[k])
				if not _third.has(k) and p.distance_to(from) < bd and p.distance_to(main.map.start) > from.distance_to(main.map.start):
					bd = p.distance_to(from)
					best = k
			if best < 0:
				break
			_third.append(best)


static func _walk_mid(w: Dictionary) -> Vector2:
	var P: PackedVector2Array = w["pts"]
	return P[P.size() / 2]


## (a stronghold's seal, "hold0": its mover is made by that very name)
func show_variant(name: String, k: float) -> void:
	super(name.trim_suffix("0") if _movers.has(name) else name, k)


func has_variant(name: String) -> bool:
	return _movers.has(name) or super(name)


func way_woken() -> void:
	_awake = true


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_warp = from


## On the stone, or its jetty.
func _home() -> bool:
	if main.map.stone == null:
		return false
	return Vector2(float(main.map.stone["cx"]), float(main.map.stone["cy"])).distance_to(hero.world) < 14.0


func _wet(p: Vector2) -> bool:
	var t := Vector2i(floori(p.x), floori(p.y))
	return t.x < 1 or t.y < 1 or t.x >= main.map.w - 1 or t.y >= main.map.h - 1 or not main.map.walkable(t.x, t.y)


## Whether anything awake is near him.
func _fighting() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_squared_to(hero.world) < 150.0:
				return true
	return false


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero) or _way == null:
		return
	# (in a stronghold's hall, a place of its own far off, nothing of the fen is drawn: act1/holds.gd)
	var H = main.holds
	var hall: bool = H != null and int(H.inside) >= 0
	if hall != _in_hall:
		_in_hall = hall
		rest(hall)
		_way.visible = not hall
	if hall:
		return
	_swim(dt)
	super(dt)
	if _warp >= 0.0:
		_warp += dt
		if _warp > 0.6:
			_warp = -1.0
	_way.visible = _way.position.distance_squared_to(_mid()) < 900000.0
	if _way.visible:
		_way.queue_redraw()


func _swim(dt: float) -> void:
	var to := at
	var reach := REACH
	var wide := 118.0
	var pupil := 0.0
	var power := 1.0
	var fast := 5.5
	var lids := 1.0
	var W = main.map.walkways
	var G = main.map.f10gate
	var fight := _fighting()
	if _home():
		# (his place: his glow in the water behind the stone; none of it while his entrance is played: that light is the scene's)
		mode = "home"
		var c := Vector2(float(main.map.stone["cx"]), float(main.map.stone["cy"]))
		at = Fight.stone_to_world(c, Fight.HIS_PLACE.x, -3.4)
		to = at
		reach = REACH_HALL
		wide = 0.0
		power = 0.0 if _scene() else 0.97
	elif G != null and G.along(hero.world) > -11.0 and hero.world.distance_to(G.gate) < 17.0 and (mode == "ahead" or mode == "looks" or hero.world.distance_to(G.gate) < 10.0):
		var great: bool = Places.EYE_AT_GATE == 1 or _his == null
		var ends: float = 3.4 if great else DARK[1]
		if _looked < ends and not fight:
			mode = "looks"
		var side: Vector2 = G.at(4.2, -7.0) if great else G.at(3.7, -4.9)
		if mode == "looks":
			to = side
			if at.distance_to(side) < (1.2 if great else 0.5) or _looked > 0.0:
				_looked += dt
			if great:
				reach = 640.0
				wide = 168.0
				if _looked > 0.0:
					pupil = 0.4 - 0.26 * smoothstep(0.5, 1.1, _looked)
			else:
				# (the light draws together to what it is: an eye, shut)
				var k := smoothstep(DRAWN[0], DRAWN[1], _looked)
				reach = lerpf(REACH, 520.0, k)
				wide = lerpf(118.0, 56.0, k)
				lids = 1.0 - 0.88 * smoothstep(0.35, DRAWN[1], _looked) if _looked < PARTS[0] else 0.0
				power = 1.0 - smoothstep(DARK[0], DARK[0] + 0.35, _looked)
			if _looked >= ends or fight:
				mode = "ahead"
				if not great and not fight:
					# (in the dark it has gone: now it is under his hall, past the mist)
					at = G.at(G.len + 4.0)
		else:
			if not great:
				# (no round light any more: he knows what it is. Only the glow of it, over there)
				to = G.at(G.len + 4.0 + maxf(0.0, G.along(hero.world)) * 0.5)
				wide = 0.0
				reach = 640.0
			else:
				to = G.at(clampf(G.along(hero.world) * 1.5 + 8.0, 5.0, G.len + 14.0), -2.0)
				reach = 540.0
	else:
		if mode == "home" or mode == "looks" or mode == "ahead":
			mode = "with"
		var k := -1
		if W != null:
			for q in W.walks.size():
				if W.on_walk(q, hero.world):
					k = q
		if k >= 0 and _third.size() == 3 and k == _third[2] and not fight and _under_for < 6.0:
			mode = "under"
			_under_for += dt
			to = hero.world if not _was_under else at
			_was_under = _was_under or at.distance_to(hero.world) < 0.5
			reach = REACH_UNDER
			wide = 205.0
			fast = 8.0
		else:
			mode = "with"
			if k >= 0:
				# (beside the boards, the near side of them to the eye, so that it is seen; from one side to the other now and then, under him)
				var P: PackedVector2Array = W.walks[k]["pts"]
				var n := 0
				while n < P.size() - 2 and P[n].distance_squared_to(hero.world) > 0.1:
					n += 1
				var along := (P[mini(n + 1, P.size() - 1)] - P[maxi(n - 1, 0)]).normalized()
				var off := Vector2(-along.y, along.x)
				if off.x + off.y < 0.0:
					off = -off
				to = hero.world + off * (4.3 if fposmod(_t, 26.0) < 19.0 else -4.6) + along * (1.2 * sin(_t * 0.6) + 1.4 * signf(along.dot(hero.face)))
			else:
				_side_in -= dt
				if _side_in <= 0.0:
					# (beside the island he is on, where the water is open, the near side of it to the eye before the far)
					_side_in = 1.2
					var best := INF
					for i in 24:
						var a := i * TAU / 24.0
						var p := Vector2.ZERO
						var r := 3.4
						while r < 9.5:
							p = Vector2(cos(a), sin(a)) * r
							if _wet(hero.world + p) and _wet(hero.world + p * 1.22):
								break
							r += 0.7
						var s: float = r * 1.5 - (p.x + p.y) * 0.22 + absf(p.x - p.y) * 0.3 + (hero.world + p).distance_to(at) * 0.35
						if s < best:
							best = s
							_side = p + p.normalized() * 2.6
				to = hero.world + _side + Vector2(cos(_t * 0.5), sin(_t * 0.8)) * 0.7
	if hold_at != null:
		to = hold_at
		at = to
	if not feast_light.is_empty():
		# (HE EATS THE FLOOR, act1/eye_feast.gd: the light under the water is he, and goes as he goes)
		mode = "home"
		_blink_at = _t + 9.0
		glow = Vector4(feast_light["at"].x, feast_light["at"].y, lerpf(glow.z, feast_light["reach"], minf(1.0, dt * 6.0)), lerpf(glow.w, float(feast_light["power"]) * 0.97, minf(1.0, dt * 8.0)))
		eye = Vector4(lerpf(eye.x, feast_light["wide"], minf(1.0, dt * 5.0)), feast_light.get("open", 1.0), feast_light.get("slit", 0.0), feast_light.get("look", 0.0))
		var go := Vector2(glow.x, glow.y) - _feast_was
		_feast_was = Vector2(glow.x, glow.y)
		if go.length() > 1.0:
			eye_way = eye_way.slerp((go * Vector2(1.0, 1.75)).normalized(), minf(1.0, dt * 4.0)).normalized() if eye_way.dot(go.normalized()) > -0.95 else eye_way.rotated(dt * 3.0)
		return
	var want := (to - at) * 1.6
	if want.length() > fast:
		want = want.normalized() * fast
	goes = goes.lerp(want, minf(1.0, dt * 2.6))
	if at.distance_to(hero.world) > 26.0:
		at = to
	elif mode != "home":
		at += goes * dt
	# IT BLINKS
	if fight or mode != "with":
		_blink_at = maxf(_blink_at, _t + 3.0)
	var b := _t - _blink_at
	blink = clampf(smoothstep(0.0, 0.16, b) - smoothstep(0.42, 0.95, b), 0.0, 1.0)
	if b > 1.0:
		_blink_at = _t + 9.0 + 6.0 * _rand(int(_t), 3)
	power *= 1.0 - 0.94 * blink
	# (its own light: when he is dead it goes out of the fen for good, slowly, and what is left is the evening)
	_dead = move_toward(_dead, 1.0 if _he_is_dead() else 0.0, dt / 5.0)
	power *= 1.0 - _dead
	var s := Iso.to_screen(at.x, at.y) + Vector2(0, 26.0 + 5.0 * sin(_t * 1.1))
	var k2 := minf(1.0, dt * 2.2)
	glow = Vector4(s.x, s.y, lerpf(glow.z, reach + 14.0 * sin(_t * 1.7), k2), lerpf(glow.w, power, minf(1.0, dt * (30.0 if blink > 0.0 else 5.0))))
	if goes.length() > 0.25:
		var v := Vector2(goes.x - goes.y, (goes.x + goes.y) * 0.5 * 1.75).normalized()
		eye_way = eye_way.slerp(v, minf(1.0, dt * 1.8)).normalized() if eye_way.dot(v) > -0.95 else eye_way.rotated(dt)
	_show_his()
	eye = Vector4(lerpf(eye.x, wide, k2), (1.0 - blink) * lids, pupil, clampf((Iso.to_screen(hero.world.x, hero.world.y).x - s.x) / 260.0, -1.0, 1.0))


## His eye at the gateway, by its clock: which of its pictures (eye.json: its lids, then its looks, then its pupil closing), how gold, how far down.
func _show_his() -> void:
	if _his == null:
		return
	var t := _looked
	# (its picture held only while it is wanted: his entrance has the same one, and lets it go as his fight begins)
	if mode == "looks" and _his.texture == null:
		_his.texture = load(EYE + ".png")
	elif mode != "looks" and _his.texture != null:
		_his.texture = null
	_his.visible = mode == "looks" and Places.EYE_AT_GATE != 1 and t >= PARTS[0] - 0.12 and t < SHUTS[1] + 0.35
	if not _his.visible:
		return
	var L: Array = _J["eye"]["lids"]
	var N: Array = _J["eye"]["looks"]
	var P: Array = _J["eye"]["pupils"]
	var o: float = smoothstep(PARTS[0], PARTS[1], t) - smoothstep(SHUTS[0], SHUTS[1], t)
	var i := 0
	if o < 0.97:
		for k in L.size():
			if absf(float(L[k]) - o) < absf(float(L[i]) - o):
				i = k
	elif t < RED[0]:
		# (too far to one side, over to the other past him, and back onto him: as in his entrance)
		var g := lerpf(-0.44, 0.5, smoothstep(FINDS[0], FINDS[0] + 0.12, t)) * (1.0 - smoothstep(FINDS[1] - 0.12, FINDS[1], t))
		var best := 0
		for k in N.size():
			if absf(float(N[k]) - g) < absf(float(N[best]) - g):
				best = k
		i = L.size() + best
	else:
		i = L.size() + N.size() + roundi(smoothstep(RED[0], RED[1], t) * (P.size() - 2))
	var f: Array = _J["sheets"]["eye"]["frames"][i]
	_his.region_rect = Rect2(f[0], f[1], f[2], f[3])
	var down := smoothstep(SHUTS[1] - 0.1, SHUTS[1] + 0.35, t)
	_his.position = Vector2(glow.x, glow.y + 10.0 * down).round()
	_his.modulate.a = 1.0 - down
	_his.material.set_shader_parameter("t", _t)
	_his.material.set_shader_parameter("red", smoothstep(RED[0], RED[1], t))
	_his.material.set_shader_parameter("hot", 1.35 + 0.5 * smoothstep(RED[0], RED[1], t))


## The Drowned Eye struck dead (his death lies on his stone; or he is not on the floor at all any more).
func _he_is_dead() -> bool:
	if monsters == null:
		return false
	for m in monsters.list:
		if is_instance_valid(m) and m.boss:
			return m.dead
	return monsters.list.size() > 0


## Whether a boss's entrance is being played.
func _scene() -> bool:
	return is_instance_valid(preload("res://scripts/boss_cine.gd")._on)


## How much of its light is on a place (dots), 0 to 1.
func near_light(p: Vector2) -> float:
	return clampf(glow.w - ((p - Vector2(glow.x, glow.y)) / Vector2(glow.z, glow.z * 0.54)).length(), 0.0, 1.0)


## (it is under him: gold from below, most of it when he is out on the boards)
func more_light(m) -> Color:
	var k := near_light(Iso.to_screen(m.world.x, m.world.y))
	return Color(0.26, 0.2, -0.1, 0.0) * k


func _draw_way() -> void:
	var b := (0.72 + 0.28 * sin(_t * 1.8)) if _awake else 0.3
	for i in 72:
		var a := i * TAU / 72.0
		for q in [[0.6, 0.95], [0.3, 0.75]]:
			if (i % 9 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round() - Vector2(1, 1), Vector2(2, 2)), Color(0.36, 0.95, 1.0, b * float(q[1])))
	if _awake:
		for i in 10:
			var u := fposmod(_t * 0.35 + _rand(i, 2), 1.0)
			var a := i * 2.4
			_way.draw_rect(Rect2(Vector2(cos(a) * 24.0, sin(a) * 12.0 - u * 46.0).round(), Vector2(2, 2)), Color(0.6, 1.0, 1.0, 0.8 * (1.0 - u)))
	if _warp >= 0.0:
		var k := 1.0 - absf(_warp / 0.3 - 1.0)
		for x in range(-26, 27, 4):
			var h := roundf((150.0 + 60.0 * _rand(x, int(_t * 20.0))) * k)
			_way.draw_rect(Rect2(x, -h + 10.0, 4, h), Color(0.5, 1.0, 1.0, 0.75 * k * (1.0 - absf(x) / 34.0)))


func _draw_air() -> void:
	super()
	var mid := _mid()
	# (the lamps: a glow round each, that breathes, and its light in the water under it)
	for g in head["more"]["glows"]:
		var p := Iso.to_screen(g[0], g[1]) - Vector2(0, float(g[2]) * ZPX)
		if absf(p.x - mid.x) > 700.0 or absf(p.y - mid.y) > 360.0:
			continue
		var b := 0.8 + 0.2 * sin(_t * 5.0 + p.x) * sin(_t * 3.1 + p.y)
		for q in [[13, 0.1], [8, 0.16], [4, 0.3]]:
			_air.draw_rect(Rect2((p - Vector2(q[0], q[0])).round(), Vector2(q[0] * 2, q[0] * 2 - 2)), Color(1.0, 0.62, 0.26, q[1] * b))
			_air.draw_rect(Rect2((p - Vector2(q[0] + 2, q[0] - 3)).round(), Vector2(q[0] * 2 + 4, q[0] * 2 - 8)), Color(1.0, 0.62, 0.26, q[1] * b))
	# (midges and seeds that float where the light comes up)
	for i in 46:
		var x := fposmod(_rand(i, 8) * 1400.0 + _t * (6.0 + 14.0 * _rand(i, 7)) - mid.x, 1400.0) - 700.0
		var y := fposmod(_rand(i, 9) * 760.0 - _t * (3.0 + 7.0 * _rand(i, 5)) - mid.y, 760.0) - 380.0
		var p := mid + Vector2(x + sin(_t * 1.3 + i) * 9.0, y + sin(_t * 1.9 + i * 2.0) * 6.0)
		var k := near_light(p + Vector2(0, 30))
		var a := (0.18 + 0.8 * k) * maxf(0.0, sin(_t * (0.8 + _rand(i, 4)) + i))
		_air.draw_rect(Rect2(p.round(), Vector2(2, 2) if i % 3 else Vector2(3, 2)), Color(1.0, 0.9, 0.55, a) if k > 0.05 else Color(0.66, 0.62, 0.82, a))
