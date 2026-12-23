## THE FROZEN ARMY'S COMMON SOLDIER, and its officer (kinds "snow_spear", "snow_officer"): behind battle.gd SNOW, off.
## Painted by src/art/snow_soldier.ts, baked by tools/godot_bake_snow.ts (godot/assets/snowfolk/), run on act1.gd's rules.
##   FROZEN he is scenery: asleep (monster.gd "sleep"), costing next to nothing, but he can be struck. battle.gd says when he thaws and when
##     he freezes: he keeps the picture he froze in, and what he has lost of his life stays lost.
##   HE THAWS: he shivers in his ice (SHIVER), it bursts off him, and he comes, his colours coming back as he runs.
##   ANGRY: struck in his ice, he and those by him come wherever the thaw is; CALM seconds with the hero past REACH tiles and he is ice again.
##   THE THRUST (frames 0 to 38): drawn back and held; home at frame 20: whoever stands before his point. The officer cuts.
##   A CHARGE (a shout broken): off down his line, straight, over whoever is in the way.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/snowfolk"
const FIGURES := ["snow_a", "snow_b", "snow_c", "snow_d", "snow_o"]
const SHIVER := 0.42
const CALM := 3.0
const REACH := 13.0
## (how long a dead man lies as he fell; how long till he is under the snow)
const COLD := 1.8
const GONE := 5.2
const GAIT := {"pace": 3.5, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.7, "slack": 0.3, "trueBack": true}
const THRUST := [{"id": "snow_spear:thrust", "clip": "attack", "long": 38.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.45, "near": 0.0, "far": 2.1}]
const CUT := [{"id": "snow_officer:cut", "clip": "attack", "long": 38.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.6, "near": 0.0, "far": 1.7}]
const CHARGE_PACE := 7.0
const CHARGE_LONG := 1.5

var frozen := true
var ice := 1.0
## (seconds left shivering before his ice bursts; less than 0: not thawing)
var shiver := -1.0
var angry := false
var calm := 0.0
## (stopped by HALT: seconds it still holds him, whatever is warm)
var halted := 0.0
var charge := {}
## (on the Drummer's field he goes where drummer_fight.gd says; and once the Drummer has fallen he is snow for good)
var led = null
var for_good := false
var pose := "p0"
var _froze := ["", 0]
var _shown_ice := -1
var _dressed := false
var _coat := 0


static func is_one(figure: String) -> bool:
	return figure in FIGURES


static var _info = null
static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return CUT if _officer else THRUST


var _officer := false
func spawned(m) -> void:
	_officer = m.kind == "snow_officer"
	pose = "p0" if _officer else "p%d" % (int(m.own_seed * 997.0) % 6)
	_froze = [pose, 0]
	_coat = int(m.own_seed * 7919.0) % COATS.size()


## Struck in his ice he wakes alone: battle.gd wakes those by him.
func wakes_alone() -> bool:
	return true


## (monster.gd step, asleep: nothing to do and nothing to draw anew but while the ice comes over him)
func iced(m, dt: float) -> bool:
	if ice < 1.0:
		ice = minf(1.0, ice + dt * 2.2)
		_wear(m)
	halted = maxf(0.0, halted - dt)
	# (off his screen he is not drawn)
	if not near(m):
		_undress(m)
		return true
	# (drawn anew too while a blow still whitens him)
	return _dressed and m._sprite.texture != null and m.struck_t > 0.4 and m.thrown.is_empty()


static func near(m) -> bool:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h):
		return false
	var d: Vector2 = Iso.to_screen(m.world.x - h.world.x, m.world.y - h.world.y)
	return absf(d.x) < 860.0 and absf(d.y) < 480.0


func thaw(m, by_blow := false) -> void:
	if not frozen or m.dead or for_good:
		return
	angry = angry or by_blow
	calm = 0.0
	frozen = false
	halted = 0.0
	shiver = SHIVER * (0.35 if by_blow else 0.8 + 0.5 * m.own_seed)
	m.state = "chase"
	m._cd = randf_range(0.0, 0.35)


func freeze(m, for_secs := 0.0) -> void:
	if frozen or m.dead:
		return
	if act != null:
		broken(m, acts()[int(act["i"])], null)
		act = null
	# (the picture he is in, held)
	var n: int = m.art.count(0, m._list)
	var i := int(m._anim_t * m.art.fps(m._list))
	_froze = [m._list, i % n if m._list in ["idle", "walk"] else mini(i, n - 1)] if shiver < 0.0 else _froze
	frozen = true
	angry = false
	shiver = -1.0
	charge = {}
	halted = for_secs
	ice = maxf(ice, 0.05)
	m.state = "sleep"


## Off down the line (`way`, a unit) as a shout sends him.
func run_off(m, way: Vector2) -> void:
	thaw(m, true)
	angry = false
	shiver = 0.12 + 0.25 * m.own_seed
	# (each a little his own way, and some further than others: a rank let go, not one block)
	charge = {"way": way.rotated((fmod(m.own_seed * 53.0, 1.0) - 0.5) * 0.42), "t": 0.0, "struck": {}, "long": CHARGE_LONG * (0.55 + 0.75 * fmod(m.own_seed * 17.0, 1.0))}


func step(m, dt: float, hero) -> void:
	# (woken by a blow, not by battle.gd: his ice breaks at once, and theirs beside him)
	if frozen:
		m.state = "sleep"
		if for_good:
			return
		var B = m.mgr.main.snow if m.mgr.main != null else null
		if B != null:
			B.struck_ice(m)
		else:
			thaw(m, true)
	if shiver >= 0.0:
		shiver -= dt
		if shiver >= 0.0:
			m.state = "chase"
			return
		ice = 0.75
		if m.mgr.main != null and m.mgr.main.snow != null:
			m.mgr.main.snow.bursts(m.world)
	if ice > 0.0:
		ice = maxf(0.0, ice - dt * 1.6)
		_wear(m)
	if led != null and is_instance_valid(led) and led.lead(self, m, dt):
		return
	if not charge.is_empty():
		_charging(m, dt, hero)
		return
	super.step(m, dt, hero)


## HE COMES ABREAST of the others, not behind them: a lane of his own beside the straight way, closing over the last two tiles.
func tick(m, dt: float, dist: float, hero) -> bool:
	if act != null or not hero.alive or dist < 2.05 or dist > 13.0 or _struck < 0.2 or not m.sees_hero(hero):
		return false
	var f: Vector2 = (hero.world - m.world) / dist
	var lane := (fmod(m.own_seed * 71.0, 1.0) * 2.0 - 1.0) * 2.8
	var w: Vector2 = (f * dist + Vector2(-f.y, f.x) * lane * clampf((dist - 1.8) / 1.6, 0.0, 1.0) + f * absf(lane) * 0.5).normalized()
	var sp: float = m.speed * m.slow() * m.rage()
	var was: Vector2 = m.world
	slide(m, w * sp * dt)
	if m.world.distance_to(was) < sp * dt * 0.3:
		m.world = was
		return false
	m.face = w
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * sp / float(GAIT["pace"])
	return true


func _charging(m, dt: float, hero) -> void:
	charge["t"] = float(charge["t"]) + dt
	var w: Vector2 = charge["way"]
	m.face = w
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * CHARGE_PACE / float(GAIT["pace"]) * 0.7
	var was: Vector2 = m.world
	slide(m, w * CHARGE_PACE * dt)
	_show(m)
	if hero != null and hero.alive and not charge["struck"].has(0) and rel(m, hero).x > -0.3 and m.world.distance_to(hero.world) < 0.95:
		charge["struck"][0] = true
		if open_to(hero):
			blow(m, hero, 0.8, false)
			hero.knock((w + (hero.world - m.world).normalized() * 0.5).normalized(), 1.6)
			hero.kick(4.0)
			sound(m, "stagger_hit", 0.8)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and not charge["struck"].has(o.get_instance_id()) and o.world.distance_squared_to(m.world) < 0.7 and not (is_one(str(o.art.name)) and not o.h2.charge.is_empty()):
			charge["struck"][o.get_instance_id()] = true
			o.hurt(40.0)
			if not o.dead:
				o.throw_from(m.world - w * 0.6, 1.5, 0.25)
	if float(charge["t"]) > float(charge["long"]) or m.world.distance_to(was) < CHARGE_PACE * dt * 0.2:
		charge = {}


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if t0 * 30.0 < 13.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.01:
			m.face = m.face.slerp(to.normalized(), 0.2).normalized()
	if crossed(t0, t1, 18.0 / 30.0):
		sound(m, "swing", 0.55)
	if crossed(t0, t1, float(a["hit"])):
		var r := rel(m, hero)
		var far := 2.0 if _officer else 2.65
		if open_to(hero) and r.x > -0.1 and r.x < far and absf(r.y) < (1.0 if _officer else 0.5) and (led == null or led.may_strike(m)):
			sound(m, "atkSpear", 0.6)
			blow(m, hero, float(a["dmg"]))
			hero.knock(m.face, 0.45)
			hero.kick(3.6)


# --- his colours ---

## (coat, trim, felt, fur, hide: the red, the gold, the wine and the dun, each with its own caps)
const COATS := [
	{}, {"coat": "trim", "trim": "wine"}, {"coat": "wine"}, {"felt": ["#141430", "#24264c", "#3c406e", "#626894", "#9498bc"]},
	{"coat": "trim", "trim": "wine", "felt": ["#1c1424", "#3a2a34", "#5e463e", "#8a6a52", "#bc9a74"]}, {"coat": "wine", "felt": ["#141430", "#24264c", "#3c406e", "#626894", "#9498bc"], "fur": ["#2a2436", "#4a4458", "#726a7e", "#a49cac", "#d8d0da"]},
	{"coat": ["#2a1424", "#54283a", "#8a4240", "#bc6c4c", "#e6a270"], "fur": ["#2a2436", "#4a4458", "#726a7e", "#a49cac", "#d8d0da"]},
]
const SKINS := [["#6c4048", "#a26a5c", "#cc9478", "#e8b896", "#fcdcbc"], ["#5c363e", "#8c5a4e", "#b88066", "#d8a480", "#f0c8a4"], ["#4c2c36", "#744840", "#9c6a54", "#c08e70", "#dcb494"]]
const INK := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform float ice = 0.0;
uniform float coat = 0.0;
uniform float edge = 1.0;
uniform float seed = 0.0;
varying vec4 own;
const vec3 LYING[5] = vec3[5](vec3(0.329, 0.298, 0.58), vec3(0.498, 0.439, 0.698), vec3(0.706, 0.58, 0.769), vec3(0.918, 0.722, 0.706), vec3(1.0, 0.894, 0.808));
const vec3 ICE[5] = vec3[5](vec3(0.251, 0.227, 0.486), vec3(0.431, 0.408, 0.714), vec3(0.643, 0.612, 0.863), vec3(0.855, 0.804, 0.949), vec3(1.0, 0.949, 0.918));
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void vertex() { own = COLOR; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (d == 0) discard;
	if (d == 3) { COLOR = vec4(1.0, 0.31, 0.541, 0.43 * edge * (1.0 - min(1.0, ice * 2.0))); }
	else if (d == 1) { COLOR = vec4(vec3(0.055, 0.047, 0.141) * own.rgb, own.a); }
	else {
		vec3 c = texelFetch(pal, ivec2(d, int(coat + 0.5)), 0).rgb;
		if (ice > 0.0) {
			int tone = ((d - 10) % 10) / 2;
			bool up = d % 2 == 1;
			vec2 p = floor(UV / TEXTURE_PIXEL_SIZE) + seed * 97.0;
			float n = vn(p / 6.0) * 0.7 + vn(p / 2.6) * 0.3;
			if (n + (up ? 0.42 : 0.0) > 1.14 - 0.5 * ice) c = up ? LYING[min(4, tone + (n > 0.6 ? 1 : 0))] : ICE[tone];
			else c = mix(c, ICE[min(4, tone + 1)], ice * 0.3);
		}
		COLOR = vec4(c * own.rgb, own.a);
	}
}
"""
## (one material to a coat and a tenth of ice, shared by all who are so: no number of a man's own is asked of the shader)
static var _mats := {}
static var _mat: ShaderMaterial = null


static func ink(coat: int, tenth: int) -> ShaderMaterial:
	var key := coat * 16 + tenth
	if not _mats.has(key):
		var m: ShaderMaterial = _first().duplicate()
		m.set_shader_parameter("coat", float(coat))
		m.set_shader_parameter("seed", float(coat) * 0.37)
		m.set_shader_parameter("ice", 0.0 if tenth > 10 else tenth / 10.0)
		m.set_shader_parameter("edge", 0.0 if tenth > 10 else 1.0)
		_mats[key] = m
	return _mats[key]


static func _first() -> ShaderMaterial:
	if _mat == null:
		_mat = ShaderMaterial.new()
		_mat.shader = Shader.new()
		_mat.shader.code = INK
		var S: Dictionary = info()["slots"]
		var names := S.keys()
		var img := Image.create(256, COATS.size() * 3, false, Image.FORMAT_RGBA8)
		for v in COATS.size() * 3:
			var C: Dictionary = COATS[v % COATS.size()]
			for s in names.size():
				var ramp = C.get(names[s], S[names[s]])
				if ramp is String:
					ramp = S[ramp]
				if names[s] == "skin":
					ramp = SKINS[v / COATS.size()]
				for t in 5:
					for u in 2:
						img.set_pixel(10 + s * 10 + t * 2 + u, v, Color(str(ramp[t])))
		_mat.set_shader_parameter("pal", ImageTexture.create_from_image(img))
	return _mat


func _wear(m) -> void:
	if m._sprite == null or not near(m):
		return
	_dressed = true
	var k := 11 if m.dead else ceili(ice * 10.0)
	# (the cold takes the dead: ice over him, and then the snow)
	if m.dead and m._dead_for > COLD:
		k = clampi(ceili((m._dead_for - COLD) * 7.0), 1, 10)
	if k != _shown_ice:
		_shown_ice = k
		m._sprite.material = ink(_coat + COATS.size() * (int(m.own_seed * 331.0) % 3), k)


func _undress(m) -> void:
	if _dressed:
		_dressed = false
		_shown_ice = -1
		m._sprite.material = null
		m._sprite.texture = null


func shown(m) -> Dictionary:
	if not near(m) or (m.dead and m._dead_for > GONE):
		_undress(m)
		return {"hide": true}
	_wear(m)
	if m.dead and m._dead_for > GONE - 1.0:
		m._sprite.modulate.a = snappedf(GONE - m._dead_for, 0.2)
	if m.dead:
		return {}
	if frozen:
		return {"list": _froze[0], "i": _froze[1]}
	if shiver >= 0.0:
		# (his ice cracking: he shakes in it)
		m._sprite.position.x += 1.0 if fmod(shiver * 34.0, 2.0) < 1.0 else -1.0
		return {"list": _froze[0], "i": _froze[1]}
	return {}

