## THE CANNONEER DRAWN NEW (first.gd): what is his alone. His kegs, counted on his back; his two shots by the clock of the blow itself, each out of the one before; his power at the gun's mouth and the ring that
## rolls out of it, the ball one sees fly, where it strikes and the paving it breaks; the barrel out of his arms, and his boot; Broadside's recoil, his heels ploughing the floor. Pictures:
## assets/first/cannoneer, cannoneer_fx (tools/first/cannoneer_*). What he does, when, how hard and how far stays heroes/cannoneer.gd's, which tells this what happens (`told`).
## BARE, WHAT BURNS IS RAW CYAN LIGHT; a word on the shot (fire, frost ...) gives it that word's colours (`_row`).
extends "res://scripts/first/first.gd"

const Look := preload("res://scripts/heroes/six_look.gd")
## How long the broken paving lies there, seconds, how many of them at once; and how far apart what the ball leaves in the air is, tiles.
const LIES := 2.6
const MANY := 5
const APART := 0.36
## The pictures of a hold up to which the barrel is in his arms or at his knees (tools/first/cannoneer_lists.ts): from there the game draws it. HARD BOOT: till his boot is in it.
const ARMS := {"hold": 20, "hold_boot": 15}
## How many tiles wide each painted blast is (tools/first/cannoneer_fx_lists.ts).
const WIDE := {"blast": {1: 2.0, 2: 3.0, 3: 4.0, 4: 5.2}, "keg": {1: 2.5, 2: 3.5, 3: 5.0}}
## Of Broadside's recoil: the picture of the shot, and the last in which he still slides; of its end as the last step has it, where it goes on in it.
const SHOT := 3.0
const SLIDES := {"big_go": 13.0, "big_go_3": 18.0}

var fx_file: File
var things: Things
## (how much of his recoil goes by in a picture, and how far it had gone when the gun was his again)
var _flows := 1.0
var _since := 0.0
## (when the barrel was down)
var _down_at := 0.0
var _look := ""


func begun() -> void:
	fx_file = _file("cannoneer_fx")


# --- which of his lists ---

## (his gun's colours before the picture, so that none is shown in the last one's)
func pic(a, side: int, list: int, i: int) -> Dictionary:
	as_worn()
	return super(a, side, list, i)


func name_of(a, list: int) -> String:
	var what := super(a, list)
	match what:
		"tap1", "tap2", "tap3":
			return "tap1" if what == "tap1" else "tap2"
		"hold":
			if h.has("cnboot") and lists.has("hold_boot"):
				return "hold_boot"
		"big_go", "big_end":
			if int(h.kit.last_big.get("step", 1)) >= 3 and lists.has(what + "_3"):
				return what + "_3"
	# (rocked where he stands: `_rocked`)
	if h.painted != null and h.painted._struck != "" and lists.has(h.painted._struck) and not h.in_town and nearest(what) in ["stand", "stand2"]:
		return h.painted._struck
	return what


## A BLOW THAT ROCKS HIM where he stands (painted_moves.gd counts it for those who have pictures of that kind; him nobody had): anything else he does cuts it.
func _rocked(dt: float) -> void:
	var P = h.painted
	if P == null or P._struck == "":
		return
	P._struck_t += dt
	var L: Dictionary = lists.get(P._struck, {})
	if L.is_empty() or not str(now.get("name", "stand")) in ["stand", "stand2", "ready", "struck_f", "struck_b"] or P._struck_t * float(L["fps"]) >= int(L["n"]):
		P._struck = ""


# --- his moves, by their own clock ---

func moment(a, side: int, list: int, i: int, what: String, L: Dictionary) -> int:
	var kit = h.kit
	if what.begins_with("struck") and h.painted != null and h.alive:
		return mini(int(h.painted._struck_t * float(L["fps"])), int(L["n"]) - 1)
	if what.begins_with("big_go") and h.big != null:
		# (so long as the game carries him back he ploughs; what is left is how he comes to stand)
		var t: float = kit._clock - float(h.big._gone_at)
		var lands: float = h.big.lands()
		var go: float = maxf(lands + 0.05, float(h.big._go_for))
		if t < lands:
			return int(t / lands * SHOT + 0.001)
		var to: float = SLIDES[what]
		return int(SHOT + (t - lands) / (go - lands) * (to - SHOT) + 0.001) if t < go else int(to + (t - go) * float(L["fps"]) + 0.001)
	if what == "cannonball" and h.roll != null and not h.roll.mv.is_empty():
		# (THE BELLY FLOP: down in the picture the rules have him down in)
		var m: Dictionary = h.roll.mv
		var hit_: float = L["hit"]
		var t: float = m["t"]
		return int((t / float(m["dur"]) * hit_ if t < float(m["dur"]) else hit_ + (t - float(m["dur"])) / float(m["up"]) * (int(L["n"]) - hit_)) + 0.001)
	if what.begins_with("big_end"):
		return int(i / 30.0 * float(L["fps"]) + 0.001)
	if what.begins_with("hold") and kit != null:
		# (THE BARREL: its thump in the very moment the rules have it down; from there he goes by his own clock)
		var a_: Dictionary = kit.attack
		# (the rules begin the blow's age again as it lands: till then there is a wind-up)
		if not kit.windup.is_empty() and int(kit.windup["skill"]) == 1 and not a_.is_empty():
			_down_at = kit._clock - float(a_["age"]) + float(a_["wind"])
			return mini(int(float(a_["age"]) / float(a_["wind"]) * float(L["hit"]) + 0.001), int(L["hit"]) - 1)
		return int(float(L["hit"]) + (kit._clock - _down_at) * float(L["fps"]) + 0.001)
	if not L.has("hit") or kit == null or not what.begins_with("tap"):
		return super(a, side, list, i, what, L)
	var hit := float(L["hit"])
	var fps := float(L["fps"])
	var at: Dictionary = kit.attack
	if not at.is_empty() and int(at["skill"]) == 0 and float(at["age"]) < float(at["wind"]):
		return int(float(at["age"]) / float(at["wind"]) * hit + 0.001)
	var since := 0.0
	if not at.is_empty() and int(at["skill"]) == 0:
		since = float(at["age"]) - float(at["wind"])
	elif not kit._tail.is_empty():
		since = kit._clock - float(kit._tail["at"])
	else:
		return super(a, side, list, i, what, L)
	# (HIS RECOIL HAS ALL THE TIME THERE IS before the gun is his again: it ends as the next shot begins, with a slow gun and a quick one; then, if no next one comes, he goes home)
	var next := float(L["blow"].get("next", L["n"]))
	if kit.swing_t > 0.0:
		_flows = clampf((next - hit) / maxf(0.1, (since + kit.swing_t) * fps), 0.55, 1.8)
		_since = since
		var f := hit + since * fps * _flows
		return int((f if f < next else next + minf(3.0, (f - next) * 0.3)) + 0.001)
	return int(hit + _since * fps * _flows + (since - _since) * fps + 0.001)


## (heroes/cannoneer.gd) Where on the floor the barrel leaves his arms, as he is turned now.
func set_down() -> Vector2:
	var v: Array = lists["hold"]["room"]["keg"][0]
	return h.world + on_floor(Vector3(v[0], v[1], 0.0), h._side)


## HARD BOOT: how long after the thump his boot is in it, seconds.
func boots() -> float:
	return (float(lists["hold_boot"]["blow"]["boot"]) - float(lists["hold_boot"]["hit"])) / 30.0


## Whether the barrel he has set down is still in his own picture.
func in_arms() -> bool:
	return not now.is_empty() and ARMS.has(now["name"]) and int(now["i"]) < int(ARMS[now["name"]])


## The barrel on the floor, its fuse so long (seconds left).
func barrel(left: float) -> Dictionary:
	var L: Dictionary = fx_file.lists["barrel"]
	var n := int(L["n"])
	var p := fx_file.frame(int(L["at"][0][clampi(int((1.0 - left / 3.0) * n), 0, n - 1)]))
	return {"tex": p["tex"], "offset": p["offset"], "scale": 1.0}


## His gun is the one he wears: the same pictures, its own colours changed (the lists' `looks`).
func as_worn() -> void:
	var n: String = ["dockside", "drowned", "stormbell", "redmaw"][h.kit.weapon_look(h.kit.Bodies)]
	if n == _look:
		return
	_look = n
	var turn: Dictionary = file.d["more"]["looks"].get(n, {})
	file.dress(file.inks_as(turn) if not turn.is_empty() else null)


# --- his shadow as he flies ---

## THE BELLY FLOP: his shadow stays on the floor under him, as long as he lies on the air; smaller and fainter the higher he is, whole and dark as he comes down on it.
const HIGH := 96.0
func shades() -> Array:
	var on = room("trunk") if now.get("name", "") == "cannonball" else null
	if on == null:
		return super()
	var feet: Array = room("feet")
	var side: int = now["side"]
	var k := clampf((on[0].z - 34.0) / (HIGH - 34.0), 0.0, 1.0)
	var flat := clampf(1.0 - (on[1].z - on[0].z) / 26.0, 0.0, 1.0)
	var out := [[on_floor(on[0], side), lerpf(0.34 * (1.0 + taller / WAS) + 0.1, 0.42, k), lerpf(0.62, 0.42, k)]]
	for p in [on[1], (feet[0] + feet[1]) / 2.0]:
		out.append([on_floor((on[0] as Vector3).lerp(p, lerpf(1.0, 0.62, k)), side), lerpf(0.4, 0.28, k), lerpf(0.45, 0.3, k) * flat])
	return out


# --- his heels in the floor ---

var _plough: Array = []
var _dust := 0.0


## BROADSIDE: as long as he slides, two furrows behind his boots and the dust off them.
func _ploughs(dt: float) -> void:
	var on: bool = not now.is_empty() and SLIDES.has(now["name"]) and int(now["i"]) > int(SHOT) and int(now["i"]) < int(SLIDES[now["name"]])
	if not on:
		_plough.clear()
		return
	var feet = room("feet")
	var T := _things()
	if feet == null or T == null:
		return
	_dust -= dt
	for k in 2:
		var p: Vector2 = h.world + on_floor(feet[k], int(now["side"]))
		if _plough.size() <= k:
			_plough.append({"line": PackedVector2Array([_at(p)]), "t": 0.0})
			T.furrows.append(_plough[k])
		if feet[k].z > 7.0:
			continue
		var line: PackedVector2Array = _plough[k]["line"]
		if line[line.size() - 1].distance_to(_at(p)) > 3.0:
			line.append(_at(p))
			_plough[k]["line"] = line
			T.queue_redraw()
	if _dust <= 0.0:
		_dust = 0.07
		var k := 1 if feet[0].z > 5.0 else randi() % 2
		play("heel", _at(h.world + on_floor(feet[k], int(now["side"]))), int(now["side"]), int(now["side"]) in [0, 2, 3, 4, 7], 0.0, null, 1.0)


# --- the kegs on his back ---

var _kegs: Array = []


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	_rocked(dt)
	_ploughs(dt)
	while _kegs.size() < 3:
		var s := Sprite2D.new()
		s.name = "FirstKeg%d" % _kegs.size()
		s.centered = false
		h.add_child(s)
		h.move_child(s, h._sprite.get_index() + 1 + _kegs.size())
		_kegs.append(s)
	# (one is in his hands from the third picture of a hold, before the game has counted it)
	var n: int = clampi(int(h.kit.charges[1]) - (1 if not h.kit.windup.is_empty() and int(h.kit.windup["skill"]) == 1 and int(now.get("i", 0)) >= 3 else 0), 0, 3) if h.kit != null and h.kit.charges.size() > 1 else 3
	for i in 3:
		var s: Sprite2D = _kegs[i]
		var key: String = "%s+%d" % [now.get("name", ""), i + 1]
		s.visible = f.has("first") and i < n and h._sprite.visible and lists.has(key)
		if not s.visible:
			continue
		var p := file.frame(int(lists[key]["at"][side][int(now["i"])]))
		Ink.wear(s, p["tex"])
		s.offset = p["offset"]
		s.position = h._sprite.position
		s.scale = h._sprite.scale
		s.modulate = h._sprite.modulate
		s.self_modulate = h._sprite.self_modulate


func held() -> float:
	return super() + (fx_file.held() if fx_file != null else 0.0)


func gone() -> void:
	super()
	for s in _kegs:
		if is_instance_valid(s):
			s.queue_free()
	_kegs.clear()
	if things != null and is_instance_valid(things):
		things.queue_free()
	things = null


# --- what he sends ---

## THE FIRE, THE BALL, THE STRIKE: a child of this place's fx.gd, as the answers are; `over` is drawn above everybody.
class Things extends Node2D:
	var of
	var over: Node2D
	## {s: its sprite, L: its list, side, t, at (screen), times: null or when each picture begins, stays: seconds it lies there, fading (0: played once)}
	var plays: Array = []
	## one of his balls in flight -> {s, shade, left: how far it had gone when it last left smoke, n}
	var balls := {}
	## what his heels have ploughed: {line: places on the screen, t}
	var furrows: Array = []

	## TWO FURROWS TORN BY HIS HEELS, in dots as fine as his own: a dark trench, its near wall lit, earth heaved up along both lips and clods flung off it. Each bit is laid as he comes to it
	## (the deeper over the higher, so that no bit covers the trench of the last); the picture of it is made once and only fades.
	const FURROW := Vector2i(240, 140)
	const EARTH := [Color(0, 0, 0, 0), Color("3b2f3f"), Color("a58e7c"), Color("d3bfa2"), Color("6b5050"), Color("2b1f2e"), Color("17101d")]

	func _dot(f: Dictionary, c: Vector2, half: Vector2, deep: int, rag := 0.0) -> void:
		for y in range(floori(c.y - half.y), ceili(c.y + half.y) + 1):
			for x in range(floori(c.x - half.x), ceili(c.x + half.x) + 1):
				if x < 0 or y < 0 or x >= FURROW.x or y >= FURROW.y:
					continue
				var d := Vector2((x - c.x) / half.x, (y - c.y) / half.y).length_squared()
				if d > 1.0 - rag * fposmod(sin(x * 12.99 + y * 78.23) * 43758.5, 1.0):
					continue
				var k: int = y * FURROW.x + x
				if int(f["deep"][k]) < deep:
					f["deep"][k] = deep
					f["img"].set_pixel(x, y, EARTH[deep])

	func _tear(f: Dictionary) -> void:
		var line: PackedVector2Array = f["line"]
		if not f.has("img"):
			f["img"] = Image.create_empty(FURROW.x, FURROW.y, false, Image.FORMAT_RGBA8)
			f["deep"] = PackedByteArray()
			f["deep"].resize(FURROW.x * FURROW.y)
			f["org"] = line[0].round() - Vector2(FURROW) / 2.0
			f["far"] = 0.0
			f["to"] = 1
		while int(f["to"]) < line.size():
			var a: Vector2 = (line[int(f["to"]) - 1] - f["org"])
			var b: Vector2 = (line[int(f["to"])] - f["org"])
			var n := maxi(1, ceili(a.distance_to(b)))
			var out := (b - a).orthogonal().normalized()
			for i in n:
				var c := a.lerp(b, float(i) / n)
				f["far"] = float(f["far"]) + 1.0
				# (he digs in, and from there it is as wide as his heel)
				var w: float = lerpf(1.6, 3.9, clampf(float(f["far"]) / 5.0, 0.0, 1.0))
				var r := randf()
				_dot(f, c + Vector2(0, 1.0), Vector2(w + 1.5, w * 0.6 + 1.2), 1, 0.5)
				_dot(f, c, Vector2(w + 1.2 + r, w * 0.6 + 0.9 + r * 0.6), 2, 0.6)
				_dot(f, c + Vector2(-0.4, -0.5), Vector2(w + 0.8, w * 0.6 + 0.7), 3, 0.7)
				_dot(f, c, Vector2(w, w * 0.6), 4)
				_dot(f, c + Vector2(0, -0.5), Vector2(w - 0.6, w * 0.6 - 0.6), 5)
				_dot(f, c + Vector2(0, -0.8), Vector2(maxf(w - 1.6, 0.8), maxf(w * 0.6 - 1.2, 0.6)), 6)
				if r < 0.2:
					var q := c + out * (w + randf_range(2.0, 6.0)) * (1.0 if randf() < 0.5 else -1.0)
					var big := randf_range(0.7, 1.5)
					_dot(f, q + Vector2(0.3, 0.8), Vector2(big + 0.3, big * 0.8 + 0.2), 1)
					_dot(f, q, Vector2(big, big * 0.8), 2)
					_dot(f, q + Vector2(-0.3, -0.4), Vector2(big * 0.6, big * 0.5), 3)
			f["to"] = int(f["to"]) + 1
		if f.has("tex"):
			f["tex"].update(f["img"])
		else:
			f["tex"] = ImageTexture.create_from_image(f["img"])

	func _draw() -> void:
		for f in furrows:
			if f["line"].size() < 2:
				continue
			if int(f.get("to", 1)) < f["line"].size():
				_tear(f)
			var a: float = ceilf(clampf((LIES - float(f["t"])) / 0.6, 0.0, 1.0) * 4.0) / 4.0
			draw_texture_rect(f["tex"], Rect2(f["org"], Vector2(FURROW)), false, Color(1, 1, 1, a))

	func _ready() -> void:
		name = "CannonThings"
		over = Node2D.new()
		over.z_index = 40
		add_child(over)

	func _process(dt: float) -> void:
		for q in plays:
			q["t"] = float(q["t"]) + dt
			_show(q)
		plays = plays.filter(func(q): return is_instance_valid(q["s"]) and not (q["s"] as Node).is_queued_for_deletion())
		if not furrows.is_empty():
			for f in furrows:
				f["t"] = float(f["t"]) + dt
			furrows = furrows.filter(func(f): return float(f["t"]) < LIES)
			queue_redraw()
		of.fly(dt)

	func _show(q: Dictionary) -> void:
		var L: Dictionary = q["L"]
		var t: float = q["t"]
		var i := int(t * float(L["fps"]) + 0.001)
		if q["times"] != null:
			var left := t
			i = 0
			for d in q["times"]:
				left -= float(d)
				if left < 0.0:
					break
				i += 1
		if float(q["stays"]) > 0.0:
			# (it goes in four steps, never as a haze)
			i = 0
			var k := t / float(q["stays"])
			if k >= 1.0:
				q["s"].queue_free()
				return
			q["s"].self_modulate.a = 1.0 if k < 0.62 else [0.72, 0.46, 0.22][mini(2, int((k - 0.62) / 0.127))]
		elif i >= int(L["n"]):
			q["s"].queue_free()
			return
		of.wear(q["s"], L, q["side"], i, int(q["row"]))

	func _exit_tree() -> void:
		balls.clear()


func _things() -> Things:
	if h.fx == null or not is_instance_valid(h.fx):
		return null
	if things == null or not is_instance_valid(things) or things.get_parent() != h.fx:
		things = Things.new()
		things.of = self
		h.fx.add_child(things)
	return things


## Picture `i` of a list of what he sends, on sprite `s`.
func wear(s: Sprite2D, L: Dictionary, side: int, i: int, row := 0) -> void:
	var p := fx_file.frame(int(L["at"][side][i]))
	if row > 0:
		s.texture = p["tex"]
		s.material = _worded_ink(row)
	else:
		Ink.wear(s, p["tex"])
	s.offset = p["offset"]


## A WORD ON THE SHOT: his power in that word's colours (swipe_true.gd TONES), smoke, stone and iron as they are. Which row: of his tap (0) or of Broadside (2).
var _inked := {}
func _row(i: int) -> int:
	var sw = swipe()
	if sw == null or h.loadout == null:
		return 0
	var row := 0
	var el := str(h.loadout.r(i)["element"])
	if el in ["fire", "frost", "lightning", "poison"]:
		row = sw.NAMES.find(el)
	elif i == 0 and h.has("cnhot"):
		row = sw.NAMES.find("fire")
	else:
		for pair in [["power", "power"], ["leech", "leech"], ["volatile", "volatile"]]:
			if row == 0 and h.loadout.wfronts(i).has(pair[0]):
				row = sw.NAMES.find(pair[1])
	return maxi(0, row)


## THE BLASTS OF HIS BARRELS AND OF BROADSIDE as they are painted today (cannoneer_anew-things), their fire his own power as everything else of his: cyan, or the colours of the word on the barrel.
const FLAMES := ["#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#e84a14", "#96221a"]
const MORE_FLAMES := {"#ffe2a4": 1, "#d8481a": 4, "#fffce0": 0}


func powder(T) -> void:
	var row := _row(1)
	var key := "powder %d" % row
	if T._key_now == key:
		return
	var tones: Array = swipe().TONES[swipe().NAMES[row]] if row > 0 else fx_file.d["more"]["power"]
	var turn := {}
	for i in T._cols.size() / 4:
		var c := Color8(T._cols[i * 4], T._cols[i * 4 + 1], T._cols[i * 4 + 2]).to_html(false)
		var k: int = FLAMES.find("#" + c)
		k = int(MORE_FLAMES.get("#" + c, k))
		if k >= 0 and T._cols[i * 4 + 3] > 0:
			turn[i] = str(tones[mini(k, tones.size() - 1)]).substr(0, 7) + "%02x" % T._cols[i * 4 + 3]
	T.relit(key, turn)


## The light his power throws over the floor: cyan, or of the word's own stuff.
func _lit_floor(p: Vector2, r: float, dur: float, row: int) -> void:
	if not h.fx.Kit.ON:
		return
	var of_: String = str(swipe().NAMES[row]) if row > 0 else "hell"
	var P = h.fx.kit.pile(of_ if of_ in ["hell", "fire", "frost", "lightning", "poison"] else "fire")
	var had: int = P.glows.size()
	P.glow_on(p, r, dur)
	if P.glows.size() > had:
		P.glows[-1]["fierce"] = true


func _worded_ink(row: int) -> ShaderMaterial:
	if not _inked.has(row):
		var tones: Array = swipe().TONES[swipe().NAMES[row]]
		var power: Array = fx_file.d["more"]["power"]
		var turn := {}
		for i in power.size():
			turn.get_or_add(str(power[i]), tones[mini(i, tones.size() - 1)])
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = Ink.PLAIN
		m.set_shader_parameter(&"ink_list", fx_file.inks_as(turn))
		m.set_meta(&"looks_up", true)
		_inked[row] = m
	return _inked[row]


func _sprite(over: bool, at: Vector2, big := 1.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.position = at.round()
	s.scale = Vector2.ONE * big
	(things.over if over else things).add_child(s)
	return s


## List `n` played once at a place on the screen (from the floor's own middle), or lying there (`stays`).
func play(n: String, at: Vector2, side: int, over: bool, stays := 0.0, times = null, big := 1.0, row := 0) -> void:
	var T := _things()
	if T == null or not fx_file.lists.has(n):
		return
	var q := {"s": _sprite(over, at, big), "L": fx_file.lists[n], "side": side, "t": 0.0, "times": times, "stays": stays, "n": n, "row": row}
	T.plays.append(q)
	T._show(q)
	if stays > 0.0:
		T.move_child(q["s"], 0)
		var lying: Array = T.plays.filter(func(p): return float(p["stays"]) > 0.0)
		if lying.size() > MANY:
			lying[0]["t"] = maxf(float(lying[0]["t"]), float(lying[0]["stays"]) * 0.8)


## A place on the floor, `z` dots up, on the screen.
func _at(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, z + (h.map.lift_at(p.x, p.y) if h.map != null and not h.map.height.is_empty() else 0.0))


## Which of his two shots this is; and where the mouth of his gun is as one goes off: dots of his own room (2: Broadside).
func _nth(e: Dictionary) -> int:
	return clampi(int(e.get("n", 0)), 0, 1)


func _mouth(nth: int) -> Vector3:
	var L: Dictionary = lists[["tap1", "tap2", "big_go"][nth]]
	var v: Array = L["room"]["tip"][int(SHOT) if nth == 2 else int(L["hit"])]
	return Vector3(v[0], v[1], v[2])


## (heroes/cannoneer_look.gd told) What happened: true if it is shown here.
func told(e: Dictionary, look) -> bool:
	if fx_file == null or not lists.has("tap1"):
		return false
	match str(e["t"]):
		"cnShot":
			if _things() == null:
				return false
			var big: bool = e.get("big", false)
			var n := 2 if big else _nth(e)
			var side: int = h._side
			var m := _mouth(n)
			var way := Vector2(e["dx"], e["dy"])
			var at := _at(h.world) + on_screen(m, side)
			# (the fire is before him where the gun points toward the eye, behind him where it points away)
			var before: bool = side in [0, 2, 3, 4, 7]
			play("flash%d" % (n + 1), at, side, before, 0.0, null, 1.0, _row(2 if big else 0))
			_lit_floor(h.world + on_floor(m, side) + way * 0.7, [1.5, 2.0, 2.6][n], 0.18, _row(2 if big else 0))
			if big:
				return true
			var L: Dictionary = lists["tap%d" % (n + 1)]
			var feet: Array = L["room"]["feet"][int(L["hit"])]
			for k in 2 if n == 1 else 1:
				var f: Array = feet[k]
				play("heel", _at(h.world) + on_screen(Vector3(f[0], f[1], 0.0), side), side, before, 0.0, null, [0.9, 1.0][n])
			if n == 1:
				var a = Answers.of(h)
				if a != null:
					a.kick(way, 3.0)
			return true
		"cnBig", "cnBoom":
			# (BROADSIDE'S BLAST, HIS BARRELS' AND HIS HEAVY LANDING, painted for each width, none blown up: their smoke is burnt, never black)
			if _things() == null:
				return false
			var keg: bool = e.get("keg", false)
			if keg and look.rings != null and is_instance_valid(look.rings):
				look.rings.went(Vector2(e["x"], e["y"]))
			var row := _row(1 if str(e["t"]) == "cnBoom" else 2)
			var n := 1
			var of_: Dictionary = WIDE["keg" if keg else "blast"]
			for k in of_:
				if absf(log(of_[k] / float(e["r"]))) < absf(log(of_[n] / float(e["r"]))):
					n = k
			var p := Vector2(e["x"], e["y"])
			_lit_floor(p, float(e["r"]) * 0.75, 0.6, row)
			play(("keg%d" if keg else "blast%d") % n, _at(p), 0, _at(p).y > _at(h.world).y - 10.0, 0.0, fx_file.d["more"]["blast"], 1.0, row)
			if whole_floor(p):
				play("broken2" if paved(p) else "burnt2", _at(p), 0, false, LIES)
			return true
		"cnBall":
			if _things() == null:
				return false
			var n := _nth(e)
			var p := Vector2(e["x"], e["y"])
			var small: float = 0.6 if e.get("small", false) else 1.0
			_lit_floor(p, 1.5 * small, 0.36, _row(0))
			# (what goes up behind him does so behind him)
			play("strike%d" % (n + 1), _at(p), 0, _at(p).y > _at(h.world).y - 10.0, 0.0, fx_file.d["more"]["strike"], small, _row(0))
			if whole_floor(p):
				play(("broken%d" if paved(p) else "burnt%d") % (n + 1), _at(p), 0, false, LIES, null, small)
			return true
	return false


## Whether the floor there is paving, which breaks: asked of what says how a step sounds there (hero.gd step_sound). On grass, planks, carpet, gravel there is only soot.
func paved(p: Vector2) -> bool:
	var s := ""
	if h.step_of.is_valid():
		s = str(h.step_of.call(p))
	elif h.map.steps_by.is_valid():
		s = str(h.map.steps_by.call(p))
	return (s if s != "" else str(h.step_sound())) == "step_stone"


## Whether there is floor there on every side, no drop, no wall and no water, for what lies flat on it.
func whole_floor(p: Vector2) -> bool:
	if h.map == null or not h._clear(p.x, p.y):
		return false
	for d in [Vector2(0.7, 0), Vector2(-0.7, 0), Vector2(0, 0.7), Vector2(0, -0.7)]:
		if not h.map.open_at(floori(p.x + d.x), floori(p.y + d.y)):
			return false
	return true


## (each frame) HIS BALLS IN FLIGHT: out of the mouth, high, a little lower as they go, turning over; smoke left behind them.
func fly(dt: float) -> void:
	var T := things
	var here := {}
	for p in h.kit.shots if h.kit != null else []:
		if not p.get("cannon", false) or not p.has("nth"):
			continue
		var v := Vector2(p["vx"], p["vy"])
		if v.length() < 0.01:
			continue
		var u := v.normalized()
		var key: int = p.get_or_add("first_id", randi())
		here[key] = true
		if not T.balls.has(key):
			var side: int = Look.side_of(u)
			var m := on_floor(_mouth(clampi(int(p["nth"]), 0, 1)), side)
			T.balls[key] = {"s": _sprite(true, Vector2.ZERO), "shade": _sprite(false, Vector2.ZERO), "side": side, "from": Vector2(p["x"], p["y"]) - u * 0.4, "mouth": m, "high": _mouth(clampi(int(p["nth"]), 0, 1)).z, "left": 0.0, "t": 0.0, "k": randi() % 3}
		var b: Dictionary = T.balls[key]
		b["t"] = float(b["t"]) + dt
		var at := Vector2(p["x"], p["y"])
		var gone_: float = (at - (b["from"] as Vector2)).dot(u)
		var first_: float = (b["mouth"] as Vector2).dot(u)
		var out: bool = gone_ >= first_ - 0.15
		var s: Sprite2D = b["s"]
		var small: float = 0.6 if p.get("volley", false) else 1.0
		s.visible = out
		b["shade"].visible = out
		if not out:
			continue
		# (from the mouth's own line over to the line it is told on, within a tile and a half)
		var k := clampf((gone_ - first_) / 1.5, 0.0, 1.0)
		var beside: Vector2 = (b["mouth"] as Vector2) - u * first_
		var on := at + beside * (1.0 - k)
		var z: float = lerpf(float(b["high"]), 25.0, smoothstep(0.0, 1.0, clampf((gone_ - first_) / 3.0, 0.0, 1.0)))
		var hot: bool = gone_ - first_ < 1.6
		var nth_row := _row(0)
		var L: Dictionary = fx_file.lists["ball_hot" if hot else "ball"]
		wear(s, L, b["side"], mini(3, int((gone_ - first_) / 0.4)) if hot else int(float(b["t"]) * float(L["fps"])) % int(L["n"]), nth_row if hot else 0)
		s.position = _at(on, z).round()
		s.scale = Vector2.ONE * small
		var sh: Sprite2D = b["shade"]
		wear(sh, fx_file.lists["ball"], b["side"], 0)
		sh.self_modulate = Color(0.03, 0.02, 0.09, 0.42)
		sh.scale = Vector2(1.0, 0.45) * small
		sh.position = _at(on).round()
		while gone_ - float(b["left"]) > APART:
			b["left"] = maxf(float(b["left"]) + APART, first_ - 0.2)
			b["k"] = (int(b["k"]) + 1) % 3
			play("wake%d" % b["k"], _at(on - u * (gone_ - float(b["left"]) + 0.25), z), b["side"], true, 0.0, null, small)
	# (BROADSIDE'S: out of the mouth, up, and down on its ring, heavy and turning over)
	for p in h.kit.balls if h.kit != null else []:
		if float(p["t"]) < 0.0:
			continue
		var key: int = p.get_or_add("first_id", randi())
		here[key] = true
		var u: Vector2 = ((p["to"] as Vector2) - (p["from"] as Vector2)).normalized()
		if not T.balls.has(key):
			var side: int = Look.side_of(u)
			T.balls[key] = {"s": _sprite(true, Vector2.ZERO), "shade": _sprite(false, Vector2.ZERO), "side": side, "from": (p["from"] as Vector2) + on_floor(_mouth(2), side), "high": _mouth(2).z, "left": 0.0, "k": 0}
		var b: Dictionary = T.balls[key]
		var q := clampf(float(p["t"]) / float(p["dur"]), 0.0, 1.0)
		var on := (b["from"] as Vector2).lerp(p["to"], q)
		var z: float = lerpf(float(b["high"]), 0.0, q) + sin(q * PI) * 120.0
		var L: Dictionary = fx_file.lists["ball_big"]
		wear(b["s"], L, b["side"], int(float(p["t"]) * float(L["fps"])) % int(L["n"]))
		b["s"].position = _at(on, z).round()
		wear(b["shade"], L, b["side"], 0)
		b["shade"].self_modulate = Color(0.03, 0.02, 0.09, 0.42)
		b["shade"].scale = Vector2(1.0, 0.45)
		b["shade"].position = _at(on).round()
		if q - float(b["left"]) > 0.07:
			b["left"] = q
			b["k"] = (int(b["k"]) + 1) % 3
			play("wake%d" % b["k"], _at(on, z), b["side"], true, 0.0, null, 1.3)
	for key in T.balls.keys():
		if not here.has(key):
			for w in ["s", "shade"]:
				if is_instance_valid(T.balls[key][w]):
					T.balls[key][w].queue_free()
			T.balls.erase(key)


# --- whom it meets ---

## (answers.gd) NOBODY IS MOVED BY A HIT: chips of what he is made of fly the way the ball flew, the picture holds with the greater only (so each lands when it did). Out of a blast they fly from its middle.
func how_met(m, _i: int, quiet: bool) -> Dictionary:
	var kit = h.kit
	var p: Dictionary = kit._burst_of if kit != null and "_burst_of" in kit else {}
	if h.burst_from.size() == 3:
		var by: Vector2 = m.world - (h.burst_from[0] as Vector2)
		return {"way": by.normalized() if by.length() > 0.1 else h.face, "hold": 0, "shove": 0.0, "chips": 0.9, "throw": 1.5, "high": 34.0, "cut": false, "quiet": quiet}
	var great: bool = int(p.get("nth", 0)) == 1
	var out: Vector2 = Vector2(p["vx"], p["vy"]).normalized() if not p.is_empty() else (m.world - h.world).normalized()
	return {"way": out, "hold": 0 if quiet else (2 if great else 0), "shove": 0.0, "chips": 1.5 if great else 1.1, "throw": 0.0, "high": 0.0, "cut": false, "quiet": quiet}
