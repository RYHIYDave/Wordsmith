## THE DEMON'S BIG MOVE: HELLGATE, a charge (aimed_move.gd; his words, 13 Dec 2026: “I'd rather the demon sink into the ground and pop up in the explosion.  That's more
## sinister”). A burning sigil lies where the thumb puts it, up to 7 tiles off, and grows by the step, 1.5, 2.5 and 3.5 tiles across; who stands on it is slowed. Let go, he
## sinks into the floor where he stands and rises out of the gate as it bursts: 180%, 280%, 450% of his tap (100% before the first step), thrown up and set burning. At full it
## stays open 2 s, a pool of fire. 18 s till the next.
##   The Warlock has the same gate and does not sink: big/warlock.gd.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "HELLGATE", "verb": "OPEN THE HELLGATE", "icon": "damning", "hit": 4.5,
	"text": "Swipe and hold: a burning sigil lies where you aim, up to 7m away, and grows to 1.5m, 2.5m and 3.5m across. Enemies on the sigil are slowed by 45%. Let go: sink into the ground and burst out of the sigil for 180%, 280% or 450% of your TAP's damage. Applies Burn and knocks back. At full size, the sigil stays open for 2 seconds.",
	"kind": "charge", "mark": "ring", "place": true, "reach": 7.0, "near": 1.5, "first": 0.55, "r": [0.55, 0.75, 1.25, 1.75],
	"go": 0.52, "still": 0.2, "safe": true, "cooldown": 18.0, "mana": 16.0, "cast": "smoke",
	"pics": {"big_in": {"list": 20, "from": 0, "to": 12}, "big_1": {"list": 20, "from": 9, "to": 14, "fps": 12.0}, "big_go": {"list": 56, "from": 24, "to": 60}, "big_end": {"list": 45}},
	"sound_in": ["hex_on", -8.0], "sound_step": ["fire", -10.0], "sound_go": ["furnace_out", -4.0],
}
## (`sink`: by when he is under the floor, `burst`: when the gate goes off, shares of "go")
## (his painted moves: painted_moves.gd, demon/BAKED.md: he is painted IN the floor, nothing cuts him off besides)
const PAINTED := {"pics": {}}
const N := {"dmg": [1.0, 1.8, 2.8, 4.5], "sink": 0.42, "burst": 0.5, "throw": 1.6, "slow": 0.45, "pool": 2.0, "pool_dps": 0.6, "maw_r": 3.0, "maw": 1.6}

var _to := Vector2.ZERO
var _burst := false
var _lit := 0.0
var _hold := 0.0
var _gate := {}


func forget() -> void:
	_gate = {}
	_opened = []
	_pools_go()


## THE GATE AS HIS PAGE SHOWS IT (demon_moves_things: demon/BAKED.md): the floor gone soft under him, the pool where he will rise, the same broken open. Painted moves only.
## One byte a dot (tools/page_light_bake.py): [its places, its sheet, what colours it].
static var _things: Array = []
const COLOURS := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D colours : filter_nearest, repeat_disable;
varying float seen;
void vertex() { seen = COLOR.a; }
void fragment() {
	COLOR = texture(colours, vec2((floor(texture(TEXTURE, UV).r * 25.5 + 0.5) + 0.5) / 32.0, 0.5));
	COLOR.a *= seen;
}"""


static func _read() -> void:
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/attacks/demon_gate.json"))
	var img := Image.create(32, 1, false, Image.FORMAT_RGBA8)
	for i in d["colours"].size():
		img.set_pixel(i, 0, Color(str(d["colours"][i])))
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = COLOURS
	mat.set_shader_parameter("colours", ImageTexture.create_from_image(img))
	_things = [d["pics"], load("res://assets/attacks/demon_gate.png"), mat]


var _pools := {}


func _pool(key: String, what: String, at: Vector2, i: int, size := 1.0, seen := 1.0) -> void:
	if not h.Painted.ON or h.fx == null or not is_instance_valid(h.fx):
		return
	if _things.is_empty():
		_read()
	var sp = _pools.get(key)
	if sp == null or not is_instance_valid(sp):
		sp = Sprite2D.new()
		sp.centered = false
		sp.texture = _things[1]
		sp.material = _things[2]
		sp.region_enabled = true
		sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		h.fx.add_child(sp)
		h.fx.move_child(sp, 0)
		_pools[key] = sp
	var f: Array = _things[0][what][i]
	sp.region_rect = Rect2(f[0], f[1], f[2], f[3])
	sp.offset = -Vector2(f[4], f[5])
	sp.scale = Vector2.ONE * float(f[6]) * size
	sp.position = Iso.to_screen(at.x, at.y)
	sp.modulate.a = seen
	sp.visible = true
	sp.set_meta(&"told", Engine.get_process_frames())


func _pools_go() -> void:
	for k in _pools.keys():
		if not is_instance_valid(_pools[k]):
			_pools.erase(k)
		elif Engine.get_process_frames() - int(_pools[k].get_meta(&"told", 0)) > 2:
			_pools[k].queue_free()
			_pools.erase(k)


func _gate_seen(at: Vector2, n: int, open: bool, since: float) -> void:
	var k := clampi(n, 1, 3)
	var size: float = clampf(radius(n) / [0.75, 1.25, 1.75][k - 1], 0.3, 1.4)
	_pool("gate", ("open_%d" if open else "gate_%d") % k, at, int(since * 9.0) % 6, size * minf(1.0, since / 0.12 + 0.4))


## Whether he goes down into it himself.
func sinks() -> bool:
	return true


func holding(dt: float) -> void:
	var at := spot()
	_gate_seen(at, steps, false, t)
	if sinks() and t > 0.36:
		var i := int((t - 0.36) * 30.0)
		_pool("soft", "soft_in" if i < 8 else "soft", h.world, i if i < 8 else int(t * 8.0) % 6)
	_lit -= dt
	if _lit <= 0.0:
		_lit = 0.09
		burning_ring(at, radius())
	for m in foes():
		# (THE MAW, bigmaw: dragged to its middle)
		if h.has("bigmaw") and not m.boss and m.world.distance_to(at) <= float(N["maw_r"]) + m.r and m.world.distance_to(at) > 0.35:
			m.world = h.map.slide(m.world, minf(0.3, m.r), (at - m.world).normalized() * float(N["maw"]) * dt)
		if m.world.distance_to(at) <= radius() + m.r:
			slowed(m, float(N["slow"]))


func go(n: int, at: Vector2) -> void:
	_to = at
	_burst = false
	if not sinks():
		return
	shatter_floor(h.world, 0.6, dir, 0)
	h.sfx.play("smokestep", -6.0)
	if n >= 2:
		h.kick(1.5)


func going(_dt: float, k: float) -> void:
	if not _burst:
		_gate_seen(_to, last_step, false, 1.0 + t)
	if k >= float(N["burst"]) and not _burst:
		_burst = true
		if sinks():
			h.world = end_of(h.world, (_to - h.world).normalized(), h.world.distance_to(_to)) if h.world.distance_to(_to) > 0.05 else h.world
		gate_opens(last_step)


func gate_opens(n: int) -> void:
	var at := _to
	var r := radius(n)
	for m in blast(at, r, float(N["dmg"][n]), dir, n + 1):
		if m.dead:
			continue
		alight(m)
		m.throw_from(at, float(N["throw"]))
		m.stagger_from(at)
	h.kick(3.0 + n)
	h.sfx.play("explode", -4.0 + n)
	_opened = [at, n, 0.0]
	if n >= 3:
		_gate = {"at": at, "r": r, "t": 0.0, "next": 0.5}


## Set burning, with his own fire.
func alight(m) -> void:
	if h.kit.has_method("_light"):
		h.kit._light(m, 0.0, -1.0, 0.0, 2)


## (the gate broken open, as long as it stays: [where, which, since])
var _opened: Array = []


func age(dt: float) -> void:
	if not _opened.is_empty():
		_opened[2] = float(_opened[2]) + dt
		var long: float = float(N["pool"]) if int(_opened[1]) >= 3 else 0.9
		if float(_opened[2]) > long:
			_opened = []
		else:
			_gate_seen(_opened[0], _opened[1], true, float(_opened[2]) + 0.2)
			if _pools.has("gate"):
				_pools["gate"].modulate.a = clampf((long - float(_opened[2])) / 0.3, 0.0, 1.0)
	_pools_go()
	if _gate.is_empty():
		return
	_gate["t"] = float(_gate["t"]) + dt
	_hold -= dt
	if _hold <= 0.0:
		_hold = 0.1
		burning_ring(_gate["at"], float(_gate["r"]) * randf_range(0.3, 0.95))
	# (who stands in the open gate burns, and is struck twice a second)
	if float(_gate["t"]) >= float(_gate["next"]):
		_gate["next"] = float(_gate["next"]) + 0.5
		for m in strike_round(_gate["at"], float(_gate["r"]), float(N["pool_dps"]) * 0.5):
			if not m.dead:
				alight(m)
	if float(_gate["t"]) >= float(N["pool"]):
		_gate = {}


## How far he is down in the floor (0 to 1): sinking where he stood, rising in the gate.
## (painted: let go before the third step, he drops the rest of the way first)
func picture(side: int) -> Array:
	if st == "go" and h.Painted.ON and last_step < 3 and h.painted.with("big_drop_1") != null:
		var i := int(clampf(t / maxf(0.001, _go_for), 0.0, 0.999) * 16.0)
		if i < 3:
			return _at("big_drop_%d" % (2 if last_step >= 2 else 1), i)
	return super(side)


func sunk() -> float:
	if st != "go" or not sinks() or (h.Painted.ON and h.painted.with("big_go") != null):
		return 0.0
	var k := clampf(t / maxf(0.001, _go_for), 0.0, 1.0)
	if k < float(N["burst"]):
		return clampf(k / float(N["sink"]), 0.0, 1.0)
	return 1.0 - clampf((k - float(N["burst"])) / 0.22, 0.0, 1.0)
