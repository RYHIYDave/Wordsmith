## THE UNFINISHED'S FIGHT, NEW (floor 6's boss), behind UNFINISHED_FIGHT, off; `--unfinishedfight=1` for a run, or `--newfights=unfinished` (anew.gd
## FIGHTS), which lays floor 6 anew with it. Off, nothing here is ever made and he is act1/unfinished.gd's, to the dot. Drawn first and passed by the
## owner: docs/audit/2026-12-24/unfinished/. His pictures: src/art/unfinished_anew.ts, unfinished_anew_moves.ts (tools/unfinished_fight_bake.ts), ONE
## BYTE A DOT; what lies, rolls and flies about him: unfinished_fight_fx.gd. His opening is his own as it was (unfinished.gd), in his new body.
## THE FIGHT FINISHES HIM. He comes out of the cliff raw, and what breaks off him stays off: four bodies (`body`): raw; the rock gone from back and breast; half
##   done; finished. A list of his pictures is a move's name and the body's letter (`_l`); WHEN each picture of it is shown is its own (`when`).
##   THE BACKHAND  every day, till he is finished: the fist down and back, then flat round before him, knuckles in the floor. Behind the hand nothing strikes.
##   THE BLOCK  "Catch." It lies where it fell, and is a shelter (fx.blocks).
##   BOTH HANDS  "The mountain falls with me." Two waves of quarry rock, full lines: only behind a block does none come. Never without one lying there.
##   THE SHOVE  he hides behind a block? His shoulder to it, across the floor; aside, and the cliff stops him, he sits there, and rock breaks off him.
##   THE WEDGES  (half done) his fingers' line glows; the slab beyond it tips. Near him, before the line, one is safe; it falls back on his own hands.
##   THE STOMP  (half done) every block on the floor hops and comes down elsewhere.
##   THE SKIMMING STONE  (half done, finished) for one who keeps off: three touches, and between them it flies over.
##   THE STRAIGHT HAND  (finished) his everyday blow then: three thrusts; the third one sticks.
##   HE TAKES YOUR SHELTER  (finished) up between finger and thumb, and down where the hero is. Near him is room.
##   HIS END  he turns away, walks back to the hole he came out of and stands in it: a statue. (fx `_ending`)
extends "res://scripts/act1/unfinished.gd"

static var UNFINISHED_FIGHT: bool = preload("res://scripts/late_flags.gd").of("act1/unfinished_fight", "UNFINISHED_FIGHT", false)

const Fx := preload("res://scripts/act1/unfinished_fight_fx.gd")
const DRAWN := "unfinished_fight"
const DIR := "res://assets/monsters/"
## (dots of his painter's own measure, src/art/unfinished_anew_moves.ts, to tiles)
const U := 1.247 / 45.255

## Shares of his roll, seconds, tiles. The times are his pictures' (unfinished_anew_moves.ts BACK, HURL, BOTH ...).
## (all of it times this: what one blow takes is a share of a whole hero of his floor, about a third of the numbers below: measured, check_unfinished_fight.gd)
const HARM := 3.4
const BACK_ := {"long": 1.45, "lock": 0.5, "t0": 0.72, "t1": 0.94, "from": -1.05, "to": 1.5, "far": 4.4, "near": 0.9, "half": 0.34, "dmg": 0.25}
const HURL_ := {"long": 2.05, "rip": 0.55, "lock": 1.3, "off": 1.44, "from": [96.0, 20.0, 196.0], "pit": [118.0, 30.0], "least": 2.3, "most": 11.0, "r": 1.35, "dmg": 0.27, "every": 9.0}
const BOTH_ := {"long": 2.45, "hit": 1.4, "at": [132.0, -6.0], "r": 2.55, "dmg": 0.27, "every": 19.0, "waves": [0.05, 1.0], "speed": 5.4, "apart": 0.95, "lines": 11, "rock": 0.24}
const SHOVE_ := {"every": 15.0, "stand": 146.0, "side": -18.0, "set": 0.62, "pace": 5.6, "turn": 0.55, "far": 18.0, "r": 1.15, "dmg": 0.3, "sit": 0.5, "up": 2.3, "long": 2.8, "share": 0.05}
const WEDGE_ := {"every": 16.0, "line": 104.0, "len": 184.0, "wide": 168.0, "dig": 0.42, "heave": 1.12, "top": 1.36, "drop": 1.86, "down": 1.98, "free": 2.7, "long": 3.2, "dmg": 0.28, "fall": 0.14}
const STOMP_ := {"every": 14.0, "hit": 0.92, "long": 1.75, "at": [68.0, -28.0], "r": 2.7, "dmg": 0.29, "land": 0.2, "air": 0.78}
const SKIM_ := {"every": 7.0, "grab": 0.36, "off": 1.04, "long": 1.65, "from": [104.0, 58.0], "speed": 13.5, "step": 2.7, "r": 1.15, "dmg": 0.22, "touches": 3}
const HAND_ := {"hits": [0.5, 1.12, 1.74], "at": 166.0, "free": 2.95, "long": 3.35, "r": 0.95, "dmg": 0.17, "back": 1.5, "on": 1.9}
const TAKE_ := {"every": 13.0, "grab": 0.42, "up": 1.0, "lock": 1.6, "down": 1.84, "long": 2.5, "at": [146.0, -32.0], "r": 1.3, "dmg": 0.3}
## Rock breaks off him at these shares of his life; how long each takes.
const MARKS := {"r": 0.82, "p": 0.6, "h": 0.3}
const NEXT := {"r": "p", "p": "h", "h": "d"}
const BREAKS := {"r": "breakP", "p": "breakH", "h": "breakD"}
const FALLS := {"breakP": [[0.42, 3], [0.54, 3], [0.66, 1]], "breakH": [[0.42, 2], [0.52, 4]], "breakD": [[0.42, 3], [0.52, 3], [0.64, 3], [0.74, 3]]}
const LETTER := {"r": "", "p": "P", "h": "H", "d": "D"}
## His walk: tiles a second, tiles a round of its pictures (unfinished_anew_moves.ts PACE, WALK); how near he likes to stand; seconds between two moves.
const PACE := {"r": 1.62, "p": 1.78, "h": 2.1, "d": 2.62}
const ROUND := {"r": 1.7, "p": 1.6, "h": 1.44, "d": 1.26}
const NEAR := {"r": 3.0, "p": 3.0, "h": 3.1, "d": 3.9}
const WAIT := {"r": 0.42, "p": 0.36, "h": 0.28, "d": 0.18}
const TURN := {"r": 3.0, "p": 3.2, "h": 4.2, "d": 6.0}
const AGAIN := 14.0
## HIS SOUNDS, EACH A NAMED MOMENT (`snd`): his own, `unfinished_<name>`, as soon as the game has it; till then [a file of the game's, or "" while there is none, decibels].
## What is one blow is one sound: the SILENT ones are not heard, nor told. And what comes often comes no more than every so many seconds (GAPS).
const SILENT := ["plough", "stuck", "caught", "struck", "take", "set"]
const GAPS := {"breaks": 2.0, "rock": 0.5, "pain": 6.0}
const SOUNDS := {"wake": ["", 0.0], "crack": ["", 0.0], "burst": ["explode", -4.0], "land": ["slam", -2.0], "roar": ["unfinished_roar", 0.0], "step": ["", 0.0],
	"back_up": ["", 0.0], "back": ["slam", -9.0], "plough": ["", 0.0], "rip": ["slam", -10.0], "throw": ["swing", -3.0], "block": ["slam", -4.0], "hands_up": ["", 0.0], "hands": ["explode", -3.0], "rocks": ["", 0.0],
	"rock": ["slam", -14.0], "set": ["", 0.0], "shove": ["", 0.0], "crash": ["explode", -2.0], "dazed": ["", 0.0], "breaks": ["shatter", -8.0], "dig": ["slam", -12.0], "heave": ["", 0.0], "slab": ["slam", -1.0], "caught": ["", 0.0],
	"knee": ["", 0.0], "stomp": ["explode", -3.0], "hop": ["slam", -8.0], "skim_up": ["", 0.0], "skim": ["swing", -4.0], "touch": ["slam", -10.0], "hand": ["slam", -10.0], "stuck": ["", 0.0], "free": ["", 0.0], "take": ["", 0.0], "lift": ["", 0.0],
	"set_down": ["slam", -2.0], "struck": ["", 0.0], "pain": ["unfinished_hurt", -4.0], "turns": ["", 0.0], "climb": ["", 0.0], "goes": ["", 0.0], "eyes_out": ["", 0.0], "end": ["unfinished_death", -2.0]}

static var _lists = null
static var _when = null

var fx = null
var body := "r"
var begun_here := false
var last := {}
var backs := 0
var next_in := 1
var far_t := 0.0
var hidden_t := 0.0
var walked := 0.0
var walking := false
var great := ""
var heard: Array = []      # [picture, name, the file that stands in for it, or ""] of every moment of his (for the checks: sounds.json)
var _last_snd := {}
var _now: float:
	get: return fx.clock if fx != null else Time.get_ticks_msec() / 1000.0
var used := {}
var landed := {}
var _v := Vector2.ZERO     # how the hero runs
var _was := Vector2.INF
var _rolled := 0.0
var _breaking := ""
var _bed := Vector2.INF
var _hid := false
var _pain := 4


static func on() -> bool:
	return UNFINISHED_FIGHT


static func lists_of() -> Dictionary:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + DRAWN + "_lists.json"))
	return _lists[DRAWN]


static func when_of(list: String) -> Array:
	if _when == null:
		_when = JSON.parse_string(FileAccess.get_file_as_string(DIR + DRAWN + "_when.json"))
	return _when.get(list, [0.0, 1.0])


## The picture of a list that is shown `t` seconds into it.
static func at_time(list: String, t: float) -> int:
	var W := when_of(list)
	var i := W.size() - 2
	while i > 0 and float(W[i]) > t + 0.0005:
		i -= 1
	return i


func _l(name: String) -> String:
	return name + str(LETTER[body])


func snd(m, name: String, more := 0.0) -> void:
	if name in SILENT:
		return
	if GAPS.has(name):
		if _now - float(_last_snd.get(name, -1e9)) < float(GAPS[name]):
			return
		_last_snd[name] = _now
	if m.mgr != null and m.mgr.sfx != null and not m.mgr.sfx._takes_of("unfinished_" + name).is_empty():
		heard.append([Engine.get_process_frames(), name, "unfinished_" + name])
		m.mgr.sfx.play("unfinished_" + name, more)
		return
	heard.append([Engine.get_process_frames(), name, "" if SOUNDS.get(name, [""])[0] == "" else SOUNDS[name][0]])
	var s: Array = SOUNDS.get(name, ["", 0.0])
	if s[0] != "" and m.mgr != null and m.mgr.sfx != null:
		m.mgr.sfx.play(s[0], float(s[1]) + more)


# --- what monster.gd asks -----------------------------------------------------------------------------------------------------------------------------

func spawned(m) -> void:
	super.spawned(m)
	_bed = m.world
	a1["bed"] = _bed


## What he may show next, held while he is near (monsters.gd): only the body he has now, never more than a few moves from the side he is seen from.
func hold(m) -> void:
	if fx == null and not m.dead and m.is_inside_tree():
		_lay(m)
	m.art.keep_ms = 4000
	m.art._trimmed = 0
	var here: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	if in_wall():
		m.art.want("tear" if a1.get("called", false) else "sleep", 3)
		if a1.get("called", false):
			m.art.want("idle", 3)
		return
	m.art.want(_l("idle"), here)
	if m.dead:
		m.art.want("walkD", here)
		m.art.want("nicheD", 3)
		return
	if _breaking != "" or m.life < m.max_life * (float(MARKS.get(body, 0.0)) + 0.07):
		if body != "d":
			m.art.want(_l(BREAKS[body]), here)
	if act != null:
		# (what he does now, from the sides he may turn to in it)
		var now: String = {"goto": "walk", "set": "shoveSet"}.get(act["id"], act["id"])
		for turn in [0.0, deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var g: Vector2 = m.face.rotated(turn)
			var sd: int = m.art.side_of(g.x, g.y, true)[0]
			m.art.want(_l(now), sd)
			m.art.want(_l("idle"), sd)
		for l in {"goto": ["shoveSet"], "set": ["shove"], "shove": ["crash"]}.get(act["id"], []):
			m.art.want(_l(l), here)
		return
	m.art.want(_l("walk"), here)
	m.art.want(_l("hand" if body == "d" else "back"), here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want(_l("idle"), m.art.side_of(f.x, f.y, true)[0])
		m.art.want(_l("walk"), m.art.side_of(f.x, f.y, true)[0])
		m.art.want(_l("hand" if body == "d" else "back"), m.art.side_of(f.x, f.y, true)[0])
	for q in {"hurl": ["hurl"], "both": ["both"], "shove": ["shoveSet"], "wedge": ["wedge"], "stomp": ["stomp"], "skim": ["skim"], "take": ["take"]}.get(great, []):
		m.art.want(_l(q), here)


# --- his stone in the sun, and in his hall's shade ---

## His colours are kept three times (tools/unfinished_fight_bake.ts, the ink's three rows): as the wall he sleeps in; in the sun, honey and rose with a far side in the
## quarry's blue shade and the floor's warmth on it; and in the shade, a clear cold light from the sky on what looks up. Every course and fold is drawn in all three.
const LOOK := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform sampler2D ink2 : filter_nearest, repeat_disable;
uniform float sun = 1.0;
uniform vec4 face = vec4(0.0); // (his end: where his face is, how much of the rest of him has gone into the shade)
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	ivec2 q = ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0);
	vec4 c = mix(texelFetch(ink2, q, 0), texelFetch(ink, q, 0), sun) * tint;
	if (face.w > 0.0) {
		// (one slant of sun through the broken wall, over his face)
		vec2 d = floor(world - face.xy);
		if (abs(d.x * 0.86 + d.y * 0.5) > face.z || abs(d.y) > face.z * 1.5) {
			c.rgb *= mix(vec3(1.0), vec3(0.72, 0.71, 0.76), face.w);
		} else {
			c.rgb = mix(c.rgb, texelFetch(ink, q, 0).rgb * vec3(1.16, 1.08, 0.94), face.w);
		}
	}
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
## (his face as he stands in his hole again, dots from where he stands)
const FACE := Vector2(-26.0, -206.0)
static var _look: ShaderMaterial = null
static var _as_wall: Texture2D = null
static var _in_sun: Texture2D = null
var _sunny := -1.0
var _lit_now := false


## (what the hall's own light takes of a colour, given beforehand: quarry_anew.gd in_shade, in_light)
static func _before(c: Color, k: Vector3) -> Color:
	return Color(minf(1.0, c.r / k.x), minf(1.0, c.g / k.y), minf(1.0, c.b / k.z), c.a)


static func look() -> ShaderMaterial:
	if _look == null:
		var img: Image = (load(DIR + DRAWN + "_ink.png") as Texture2D).get_image()
		if img.is_compressed():
			img.decompress()
		img.convert(Image.FORMAT_RGBA8)
		var row := func(y: int, k: Vector3) -> ImageTexture:
			var o := Image.create(img.get_width(), 1, false, Image.FORMAT_RGBA8)
			for x in img.get_width():
				o.set_pixel(x, 0, _before(img.get_pixel(x, y), k))
			return ImageTexture.create_from_image(o)
		_as_wall = row.call(0, Vector3.ONE)
		_in_sun = row.call(1, Vector3(1.1, 1.06, 0.97))
		_look = preload("res://scripts/anew.gd").ink(_as_wall, LOOK)
		_look.set_shader_parameter("ink2", row.call(2, Vector3(0.8, 0.86, 1.02)))
	return _look


func home() -> bool:
	return fx != null and fx.ending.get("how", "") in ["in", "turned"]


## (monster.gd _show) The look-up put on what shows him, by how much of the sun is on him now.
func dress(m, sprite: CanvasItem) -> void:
	sprite.material = look()
	var k: float = fx._sun(m.world) if fx != null else 0.0
	# (asleep in the wall he is the wall: its own colours, no light of his. He has his own from the moment he is out)
	if in_wall() and (act == null or act["t"] < 2.42):
		k = 1.0
	# (home in his hole he is in its shade, wherever he was struck last)
	if home():
		k = 0.0
	# (one light or the other, never half of both: that is mud)
	_lit_now = k > (0.4 if _lit_now else 0.6)
	k = 1.0 if _lit_now else 0.0
	_sunny = k if _sunny < 0.0 else move_toward(_sunny, k, m.get_process_delta_time() * 3.0)
	_look.set_shader_parameter("sun", _sunny)
	# (once he is beaten his hall no longer lights him, solid_place.gd: its light goes with his own colours, from here)
	if fx != null and not fx.ending.is_empty():
		var hall := Color(0.8, 0.86, 1.02).lerp(Color(1.14, 1.08, 0.96), _sunny)
		sprite.modulate = Color(hall.r, hall.g, hall.b, sprite.modulate.a)
	_look.set_shader_parameter("ink", _as_wall if in_wall() and not home() else _in_sun)
	var still := Vector4.ZERO
	if fx != null and fx.ending.get("how", "") == "turned":
		var at: Vector2 = m.position + FACE
		still = Vector4(at.x, at.y, 19.0, smoothstep(0.9, 2.4, float(fx.ending["t"])))
	_look.set_shader_parameter("face", still)


func shown(m) -> Dictionary:
	if m.art == null or m.art.name != DRAWN:
		return super.shown(m)
	if fx != null and not fx.ending.is_empty():
		return fx.ending_shows(m)
	if in_wall():
		if act != null:
			return {"list": "tear", "i": at_time("tear", act["t"])}
		return {"list": "sleep", "i": at_time("sleep", fmod(m._anim_t, 3.0))}
	if act != null:
		var l: String = {"set": "shoveSet", "goto": "walk"}.get(act["id"], act["id"])
		if l in ["walk", "shove"]:
			return _round(l)
		return {"list": _l(l), "i": at_time(_l(l), act["t"])}
	if walking:
		return _round("walk")
	return {"list": _l("idle"), "i": at_time(_l("idle"), fmod(_clock, 2.6))}


func _round(l: String) -> Dictionary:
	var n: int = when_of(_l(l)).size() - 1
	return {"list": _l(l), "i": int(fposmod(walked, 1.0) * n) % n}


func flash_k(_m) -> float:
	return 0.0


func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	# (stone rings where it is struck; he cries out as a quarter of his life goes, no more)
	var q := ceili(4.0 * m.life / maxf(1.0, m.max_life))
	if q < _pain:
		_pain = q
		snd(m, "pain")
	else:
		snd(m, "struck")


func open_k() -> float:
	return 1.4 if act != null and (act["id"] == "crash" or (act["id"] == "wedge" and act["t"] > WEDGE_["down"]) or (act["id"] == "hand" and act["t"] > float(HAND_["hits"][2]) + 0.1)) else 1.0


## What he says stands over his crown.
func line_lift(m) -> float:
	return top(m) + 14.0


## (one blow never takes him past a mark with the rock still on him)
func life_floor(m) -> float:
	return m.max_life * (float(MARKS[body]) - 0.02) if body != "d" and not in_wall() else 0.0


## (hero.gd) No blow of his takes more than this of a whole hero.
func most_k() -> float:
	return 0.25


## What he drops waits till he stands in his hole again.
func death_secs() -> float:
	return fx.ends_in() if fx != null else 3.0


## (shadows.gd) While he is the wall, and once he stands in it again, he throws no shade of his own on the floor before it, and has no ring there.
func shadowless(_m) -> bool:
	return in_wall() or (fx != null and fx.ending.get("how", "") in ["in", "turned"])


## (sight.gd) A giant is seen from wherever one stands in his hall: the wall one walks up to is he.
func seen_by(m) -> bool:
	return m.mgr.hero != null and m.mgr.hero.world.distance_to(m.world) < 30.0


func quiet() -> float:
	return death_secs() + 0.4


func top(_m) -> float:
	return {"r": 118.0, "p": 122.0, "h": 128.0, "d": 134.0}[body]


# --- his opening, in his new body ----------------------------------------------------------------------------------------------------------------------

func _tearing(m, _a: Dictionary, t0: float, t1: float, hero) -> void:
	hero.held = maxf(hero.held, 0.25)
	for q in [[0.55, 1.0, "wake"], [0.95, 2.0, "crack"], [1.3, 2.0, "crack"], [1.6, 3.0, "crack"], [1.95, 4.0, "crack"], [2.2, 5.0, ""], [2.42, 10.0, "burst"], [3.2, 4.0, "step"], [3.86, 13.0, "land"], [4.7, 8.0, "roar"]]:
		if crossed(t0, t1, q[0]):
			hero.kick(q[1])
			if q[2] != "":
				snd(m, q[2])
			if fx != null:
				fx.tearing(m, q[0])
			if q[0] == 2.42:
				a1["hole"] = true
	if crossed(t0, t1, 1.2):
		var lines: Array = preload("res://scripts/doors.gd").LINES.get("unfinished", [])
		if not lines.is_empty():
			m.call_line(lines.pick_random(), 1.9)
			m.say_over = true
			m._said_lift = maxf(m.SAY_LIFT, 168.0)
	if crossed(t0, t1, 3.86) and hero.world.distance_to(m.world) <= 3.6:
		knock(hero, m.world, 1.4)
	if crossed(t0, t1, 3.85):
		CINE.name_card(m, 4.0)


func _torn_out(m, hero) -> void:
	a1["form"] = 1
	a1["hole"] = true
	a1.erase("called")
	m.say_over = false
	act = null
	_begin(m)
	# (what he broke off the cliff lies there: two blocks)
	if fx != null:
		var f: Vector2 = m.face
		var side := Vector2(-f.y, f.x)
		for s in [[2.6, -3.0], [3.4, 2.6]]:
			var to: Vector2 = m.world + f * float(s[0]) + side * float(s[1])
			if _walk_at(m, to):
				fx.lay_block(to)
	m._cd = 0.8
	m.state = "chase"
	CINE.finish(m, hero)


# --- his fight -------------------------------------------------------------------------------------------------------------------------------------------

func _lay(m) -> void:
	fx = Fx.new()
	fx.name = "UnfinishedFight"
	fx.boss = m
	fx.h2 = self
	m.mgr.perils.add_child(fx)
	fx.lay()


func _begin(m) -> void:
	if begun_here:
		return
	begun_here = true
	if fx == null:
		_lay(m)
	for k in ["hurl", "both", "shove", "wedge", "stomp", "skim", "take"]:
		last[k] = -1000.0
	next_in = 1


func step(m, dt: float, hero) -> void:
	if in_wall():
		super.step(m, dt, hero)
		return
	_begin(m)
	_clock += dt
	if _was != Vector2.INF and dt > 0.0:
		_v = _v.lerp(((hero.world - _was) / dt).limit_length(6.0), minf(1.0, dt * 9.0))
	_was = hero.world
	_look_on(m, hero)
	if act != null and m.state != "act":
		_let_go(m)
	if act == null:
		walking = false
	# (a mark reached: whatever he does, he rears up, and rock breaks off him)
	if _breaking == "" and body != "d" and m.life <= m.max_life * float(MARKS[body]) and not (act != null and (act["id"] in ["set", "shove"] or act["id"] == "crash" and act["t"] < 1.2)):
		_break(m, hero)
	if act != null:
		var t0: float = act["t"]
		act["t"] = t0 + dt * (m.wind_chill() if act["id"] in ["back", "hurl", "both"] and t0 < 0.7 else 1.0)
		var t: float = act["t"]
		var was = act
		call("_on_" + str(act["id"]), m, dt, t0, t, hero)
		if act == null or m.dead or not is_same(act, was):
			return
		return
	m.state = "chase"
	m._cd -= dt * m.rage()
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	# (he looks over his own blocks: one between them does not hide the hero from him)
	var los: bool = hero.alive and dist < 18.0 and (m.sees_hero(hero) or _over_a_block(m, hero))
	far_t = far_t + dt if dist > 5.2 else 0.0
	hidden_t = hidden_t + dt if fx.shelter(hero.world, m.world) != null else maxf(0.0, hidden_t - dt * 0.5)
	great = _great(m, hero, dist)
	if hero.alive and m._cd <= 0.0 and los:
		if great != "" and _start_great(m, great, hero):
			return
		if dist <= (5.6 if body == "d" else 3.75):
			_do(m, "hand" if body == "d" else "back", hero)
			backs += 1
			return
	# (he goes: straight and calm, his pictures by the ground he covers)
	_turn(m, to, dt)
	var near: float = NEAR[body]
	if hero.alive and (dist > near + 0.35 or (_rolled > 0.0 and dist > near) or (not los and dist > 1.2)):
		var way: Vector2 = to / maxf(dist, 0.01) if los and dist < 4.0 else m.mgr.flow_dir(m.world)
		if way != Vector2.ZERO:
			_go(m, way, float(PACE[body]) * m.slow() * m.rage(), dt)
			_rolled = 0.2
			_get_on(m, dt)
			return
	_rolled = 0.0
	_still = 0.0
	_stood = m.world


## A second and a half on the way and no further: whatever block is in his way he treads down.
var _still := 0.0
var _stood := Vector2.INF
func _get_on(m, dt: float) -> void:
	if _stood == Vector2.INF or m.world.distance_to(_stood) > 0.5:
		_stood = m.world
		_still = 0.0
		return
	_still += dt
	if _still > 1.4:
		_still = 0.0
		var b = fx.block_near(m.world, 4.5)
		if b != null:
			fx.crumble(b)
		else:
			# (nor any block: he is put back on the floor)
			m.world = _floor_near(m, m.world)


func _over_a_block(m, hero) -> bool:
	for b in fx.lying():
		if Geometry2D.get_closest_point_to_segment(b["at"], m.world, hero.world).distance_to(b["at"]) < 1.3:
			return true
	return false


func _turn(m, to: Vector2, dt: float, k := 1.0) -> void:
	if to.length() < 0.02:
		return
	var a: float = m.face.angle()
	m.face = Vector2.from_angle(a + clampf(wrapf(to.angle() - a, -PI, PI), -float(TURN[body]) * k * dt, float(TURN[body]) * k * dt))


## Over the floor `sp` tiles a second; his picture's round by it; his steps heard and felt.
func _go(m, way: Vector2, sp: float, dt: float, round_ := 0.0) -> void:
	walking = true
	if act == null:
		_turn(m, way, dt)
	var from: Vector2 = m.world
	slide(m, way * sp * dt)
	var one: float = round_ if round_ > 0.0 else float(PACE[body]) * float(ROUND[body])
	var w0 := walked
	walked += maxf(from.distance_to(m.world), sp * dt * 0.4) / one
	for k in [0.02, 0.52]:
		if floorf(w0 - k) != floorf(walked - k):
			snd(m, "step")
			fx.step(m, k > 0.5)


## Which great move he means to make next ("" none).
const FromFar := preload("res://scripts/from_far.gd")
func _great(m, hero, dist: float) -> String:
	var off := far_t > 0.55
	if backs < next_in and not off and not hidden_t > 0.9:
		return ""
	var blocks: int = fx.lying().size()
	var best := ""
	var oldest := INF
	for q in {"r": ["hurl", "both", "shove"], "p": ["hurl", "both", "shove"], "h": ["wedge", "stomp", "skim", "hurl", "both"], "d": ["take", "skim", "hurl"]}[body]:
		var every: float = {"hurl": HURL_, "both": BOTH_, "shove": SHOVE_, "wedge": WEDGE_, "stomp": STOMP_, "skim": SKIM_, "take": TAKE_}[q]["every"]
		if q != "skim" and q != "hurl":
			every = maxf(every, AGAIN)
		# (ONE WHO KEEPS OFF gets another block sooner, though three lie: the oldest falls to dust as he rips it out)
		var again: bool = FromFar.ON and q == "hurl" and off and far_t > 1.6 and dist < 11.0
		if again:
			every = 5.0
		if _clock - float(last[q]) < every:
			continue
		var can := false
		match q:
			"hurl": can = dist > 1.0 and dist < 11.0 and (blocks < 3 or again)
			"both": can = blocks > 0 and dist < 12.0
			"shove": can = _shovable(m, hero) != null
			"wedge": can = dist < 7.6
			"stomp": can = dist < 4.6 and (blocks > 0 or _clock - float(last["stomp"]) > 30.0)
			"skim": can = dist > 4.4 and off
			"take":
				var tb = fx.block_near(hero.world, 3.4)
				can = tb != null and tb["at"].distance_to(m.world) < 8.0 and _free_way(m, _by(tb["at"], (tb["at"] - m.world).normalized()))
		if not can:
			continue
		# (the one longest unused; the block before all while there is none; what answers him who keeps off, or hides, first)
		var at: float = float(last[q])
		if q == "hurl" and blocks == 0 or q == "skim" or (q == "shove" and hidden_t > 0.5):
			at -= 5000.0
		if at < oldest:
			oldest = at
			best = q
	return best


func _start_great(m, id: String, hero) -> bool:
	match id:
		"shove":
			var b = _shovable(m, hero)
			if b == null:
				return false
			var way := _way_for(m, hero, b)
			_do(m, "goto", hero, {"then": "shove", "block": b, "way": way, "to": _behind(b["at"], way)})
		"take":
			var b = fx.block_near(hero.world, 3.4)
			var d: Vector2 = (b["at"] - m.world).normalized()
			_do(m, "goto", hero, {"then": "take", "block": b, "to": _by(b["at"], d)})
		_:
			if FromFar.ON and id == "hurl" and fx.lying().size() >= 3:
				fx.crumble(fx.lying()[0])
			_do(m, id, hero)
	last[id] = _clock
	backs = 0
	next_in = 1 + (randi() % 2)
	great = ""
	return true


func _do(m, id: String, hero, more := {}) -> void:
	act = {"i": 0, "id": id, "t": 0.0, "hand": 1, "hit": {}, "x": hero.world.x, "y": hero.world.y}
	act.merge(more, true)
	m.state = "act"
	walking = false
	if id != "goto":
		used[id] = used.get(id, 0) + 1
		m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	var line: String = {"hurl": "Catch.", "both": "The mountain falls with me.", "stomp": "Be still. Be stone."}.get(id, "")
	if line != "" and _clock - _last_call >= 9.0:
		_last_call = _clock
		m.call_line(line, SAY_FOR)


func _stand(m, more := 0.0) -> void:
	act = null
	m.state = "chase"
	m._cd = float(WAIT[body]) * randf_range(0.8, 1.2) + more


## A move broken off (stunned, the hero fallen): what he held is put down.
func _let_go(m) -> void:
	if act.has("block") and act["block"] is Dictionary and act["block"].get("held", false):
		act["block"]["held"] = false
		fx.settle(act["block"], _floor_near(m, act["block"]["at"]))
	fx.drop_slab()
	fx.hot = []
	act = null
	walking = false


## A share of his roll done to the hero, once a move under this name. Whether it reached him.
func _strike(m, hero, id: String, mult: float, from: Vector2, far := 0.7, once := "") -> bool:
	var key := id + once
	if act != null and act["hit"].has(key):
		return false
	if act != null:
		act["hit"][key] = true
	return strike_from(m, hero, id, mult, from, far)


func strike_from(m, hero, id: String, mult: float, from: Vector2, far := 0.7) -> bool:
	if not hero.alive or hero._invuln > 0.0 or hero._act == "lunge":
		if hero.alive:
			hero.rolled_through(m)
		return false
	m.fear_move = id
	m.harm_hero(hero, m._roll() * mult * HARM)
	m.fear_move = ""
	m.twice_act(hero, mult)
	knock(hero, from, far / HEAVY_KNOCK)
	landed[id] = landed.get(id, 0) + 1
	return true


## Where a point of his picture is: `fwd` before him, `left` to his left, in his painter's dots.
func _p(m, fwd: float, left := 0.0) -> Vector2:
	return beside(m.world, m.face, 1, fwd * U, left * U)


func _heavy(m, hero, kick: float, hold := 0.07) -> void:
	hero.kick(kick)
	if m.mgr.fx != null and m.mgr.fx.has_method("hold_for") and hero.world.distance_to(m.world) < 9.0:
		m.mgr.fx.hold_for(hold)


func _walkable(m, p: Vector2) -> bool:
	return is_open(m, p)


func _floor_near(m, at: Vector2) -> Vector2:
	for r in 18:
		for a in 12:
			var q := at + Vector2.from_angle(a * TAU / 12.0) * r * 0.3
			if m.mgr.clear(q.x, q.y, 0.42):
				return q
	return m.world


# --- the backhand ---

func _on_back(m, dt: float, t0: float, t: float, hero) -> void:
	var B: Dictionary = BACK_
	if t < float(B["lock"]):
		_turn(m, hero.world + _v * 0.3 - m.world, dt, 1.6)
	if crossed(t0, t, 0.02):
		snd(m, "back_up")
	if crossed(t0, t, float(B["t0"]) - 0.02):
		snd(m, "back")
		fx.plough(m, B)
	if crossed(t0, t, float(B["t0"]) + 0.08):
		snd(m, "plough")
		hero.kick(5.0)
	if t >= float(B["t0"]) and t <= float(B["t1"]) + 0.03:
		var k := clampf((t - float(B["t0"])) / (float(B["t1"]) - float(B["t0"])), 0.0, 1.0)
		var a := lerpf(float(B["from"]), float(B["to"]), k)
		var r := rel(m, hero)
		if r.length() <= float(B["far"]) and r.length() >= float(B["near"]) and absf(wrapf(atan2(r.y, r.x) - a, -PI, PI)) < float(B["half"]) + dt * 5.0:
			_strike(m, hero, "back", B["dmg"], beside(hero.world, m.face, 1, 0.0, -1.0), 1.3)
	if t >= float(B["long"]):
		_stand(m)


# --- the block ---

func _on_hurl(m, dt: float, t0: float, t: float, hero) -> void:
	var H: Dictionary = HURL_
	if t < float(H["lock"]):
		_turn(m, hero.world + _v * 0.35 - m.world, dt, 1.3)
	if crossed(t0, t, 0.36):
		snd(m, "rip")
		fx.burst(_p(m, H["pit"][0], -H["pit"][1]), 5, 0.6)
	if crossed(t0, t, H["rip"]):
		hero.kick(4.0)
		fx.pit(_p(m, H["pit"][0], -H["pit"][1]))
	if Fx.Signs.ON and t > 0.3 and t < float(H["off"]):
		# (its shade goes from his feet to where it will come down)
		var to: Vector2 = _hurls_to(m, hero)[0]
		var k := (t - 0.3) / (float(H["off"]) - 0.3)
		fx.block_shade("hurl", to, 0.72 * k, H["r"])
	if crossed(t0, t, H["off"]):
		snd(m, "throw")
		var from := _p(m, H["from"][0], -H["from"][1])
		var at := _hurls_to(m, hero)
		fx.throw_block(from, float(H["from"][2]) * 1.247, at[0], at[1])
	if t >= float(H["long"]):
		_stand(m)


## Where his block will come down, thrown now, and how long it flies.
func _hurls_to(m, hero) -> Array:
	var H: Dictionary = HURL_
	var d: float = clampf(hero.world.distance_to(m.world), H["least"], H["most"])
	var fly := 0.34 + 0.035 * d
	var aim: Vector2 = hero.world + (_v * (fly * 0.75)).limit_length(1.8)
	var way: Vector2 = aim - m.world
	way = way.normalized() * clampf(way.length(), H["least"], H["most"]) if way.length() > 0.1 else m.face * 3.0
	var to: Vector2 = m.world + way
	while to.distance_to(m.world) > 2.0 and not m.mgr.clear(to.x, to.y, 0.4):
		to = m.world + (to - m.world) * 0.92
	return [to, fly]


## (fx) The block has come down.
func block_down(m, hero, at: Vector2, id: String, r: float, dmg: float) -> void:
	snd(m, {"hurl": "block", "stomp": "hop", "take": "set_down"}.get(id, "block"))
	if hero.world.distance_to(at) <= r:
		strike_from(m, hero, "hop" if id == "stomp" else id, dmg, at, 1.1)
	_heavy(m, hero, 6.0 if id != "stomp" else 2.0, 0.05)


# --- both hands ---

func _on_both(m, dt: float, t0: float, t: float, hero) -> void:
	var B: Dictionary = BOTH_
	if t < 1.1:
		_turn(m, hero.world - m.world, dt)
	if crossed(t0, t, 0.3):
		snd(m, "hands_up")
	if t < float(B["hit"]):
		fx.warn_round(_p(m, B["at"][0], -float(B["at"][1])), B["r"], clampf((t - 0.45) / 0.9, 0.0, 1.0))
	if crossed(t0, t, B["hit"]):
		var at := _p(m, B["at"][0], -float(B["at"][1]))
		snd(m, "hands")
		if hero.world.distance_to(at) <= float(B["r"]):
			_strike(m, hero, "both", B["dmg"], at, 1.6)
		_heavy(m, hero, 15.0, 0.11)
		fx.crater(at, 1.0)
		fx.lines(m, hero, B)
		_off_the_cliff(m, hero, 2)
	if t >= float(B["long"]):
		_stand(m, 0.25)


## A few rocks shaken off the cliff, only where he stands near one.
func _off_the_cliff(m, hero, n: int) -> void:
	if fx.cliff_by(m.world, 5.5):
		fx.shake_off(hero, n)


# --- the shove ---

## The block he can put his shoulder to: near the hero, floor behind it for him to stand on, and somewhere to push it.
func _shovable(m, hero):
	var best = null
	var least := 3.6
	for b in fx.lying():
		var d: float = b["at"].distance_to(hero.world)
		if d <= least and d > 0.5 and _way_for(m, hero, b) != Vector2.ZERO:
			least = d
			best = b
	return best


## Which way he pushes `b` at the hero: straight at him, or as little aslant as leaves him floor to stand on; none: there is no such way.
func _way_for(m, hero, b: Dictionary) -> Vector2:
	var straight: Vector2 = (hero.world - b["at"]).normalized()
	for turn in [0.0, 0.2, -0.2, 0.4, -0.4, 0.62, -0.62]:
		var way := straight.rotated(turn)
		var st := _behind(b["at"], way)
		if st.distance_to(m.world) < 8.5 and _walkable(m, b["at"] + way * 1.6) and _free_way(m, st):
			return way
	return Vector2.ZERO


## Whether he can go straight from where he is to `to`: no rock in the way.
func _free_way(m, to: Vector2) -> bool:
	var d: Vector2 = to - m.world
	for i in range(1, ceili(d.length() / 0.4) + 1):
		var p: Vector2 = m.world + d * minf(1.0, i * 0.4 / maxf(0.01, d.length()))
		# (his own blocks are no hindrance: he treads them down as he comes)
		if not m.mgr.clear(p.x, p.y, 0.36) and fx.block_near(p, 1.4) == null:
			return false
	return true


func _behind(at: Vector2, way: Vector2) -> Vector2:
	return at - way * (float(SHOVE_["stand"]) * U) - Vector2(way.y, -way.x) * (-float(SHOVE_["side"]) * U)


func _by(at: Vector2, d: Vector2) -> Vector2:
	return at - d * (float(TAKE_["at"][0]) * U) - Vector2(d.y, -d.x) * (float(TAKE_["at"][1]) * U)


## Long steps to where the next thing begins.
func _on_goto(m, dt: float, _t0: float, t: float, hero) -> void:
	var b: Dictionary = act["block"]
	if b.get("gone", false) or b.get("held", false):
		_stand(m)
		return
	if act["then"] == "shove" and hero.world.distance_to(b["at"]) < 4.0 and t < 0.9:
		var w := _way_for(m, hero, b)
		if w != Vector2.ZERO:
			act["way"] = w
			act["to"] = _behind(b["at"], w)
	var d: Vector2 = act["to"] - m.world
	if d.length() < 0.35 or t > 2.4:
		if d.length() > 1.3:
			_stand(m)
			return
		m.world = act["to"] if m.mgr.clear(act["to"].x, act["to"].y, 0.3) else m.world
		var bl: Dictionary = b
		var then: String = act["then"]
		var way: Vector2 = act.get("way", Vector2.ZERO)
		if then == "shove":
			_do(m, "set", hero, {"block": bl, "way": way})
			used.erase("set")
			m.face = way
			snd(m, "set")
		else:
			_do(m, "take", hero, {"block": bl})
			m.face = (bl["at"] - m.world).normalized().rotated(-atan2(float(TAKE_["at"][1]), float(TAKE_["at"][0])))
		return
	_turn(m, d, dt, 2.0)
	var from: Vector2 = m.world
	_go(m, d.normalized(), maxf(3.6, float(PACE[body]) * 1.5), dt)
	# (something has come in his way: he lets it be)
	act["held"] = float(act.get("held", 0.0)) + dt if m.world.distance_to(from) < dt else 0.0
	if act["held"] > 0.12:
		var o = null
		for x in fx.lying():
			if not is_same(x, b) and x["at"].distance_to(m.world) < 2.2 and (o == null or x["at"].distance_to(m.world) < o["at"].distance_to(m.world)):
				o = x
		if o != null:
			fx.crumble(o)
			act["held"] = 0.0
		elif act["held"] > 0.3:
			_stand(m)


func _on_set(m, dt: float, _t0: float, t: float, hero) -> void:
	if t < 0.45:
		var w: Vector2 = (hero.world - act["block"]["at"]).normalized()
		if absf(wrapf(w.angle() - m.face.angle(), -PI, PI)) < 0.8:
			_turn(m, w, dt, 0.35)
			var st := _behind(act["block"]["at"], m.face)
			m.world = m.world.move_toward(st, 1.6 * dt)
	fx.warn_way(act["block"]["at"], m.face, clampf(t / 0.5, 0.0, 1.0))
	if t >= float(SHOVE_["set"]):
		var b: Dictionary = act["block"]
		if b.get("gone", false):
			_stand(m)
			return
		_do(m, "shove", hero, {"block": b, "went": 0.0})
		b["held"] = true
		fx.lift_tile(b)
		snd(m, "shove")
		fx.furrow_from(b["at"])


func _on_shove(m, dt: float, _t0: float, _t: float, hero) -> void:
	var S: Dictionary = SHOVE_
	var b: Dictionary = act["block"]
	# (he comes round after the hero, but slowly)
	var want: Vector2 = hero.world - b["at"]
	if want.length() > 0.8 and want.dot(m.face) > 0.0:
		var a: float = m.face.angle()
		m.face = Vector2.from_angle(a + clampf(wrapf(want.angle() - a, -PI, PI), -float(S["turn"]) * dt, float(S["turn"]) * dt))
	var ahead: float = float(S["pace"]) * smoothstep(0.0, 0.22, act["t"] + 0.05) * dt
	var p: Vector2 = m.world + m.face * ahead
	var at := beside(p, m.face, 1, float(S["stand"]) * U, -float(S["side"]) * U)
	act["went"] = float(act["went"]) + ahead
	walked += ahead / 2.2
	if hero.world.distance_to(at + m.face * 0.35) < float(S["r"]):
		if _strike(m, hero, "shove", S["dmg"], at - m.face, 2.2):
			_heavy(m, hero, 9.0, 0.08)
	var front: Vector2 = at + m.face * 0.75
	if not _walkable(m, front) or not _walkable(m, front + Vector2(-m.face.y, m.face.x) * 0.45) or not _walkable(m, front + Vector2(m.face.y, -m.face.x) * 0.45):
		_crash(m, hero, at)
		return
	m.world = p
	b["at"] = at
	fx.pushed(b, m.face)
	if int(act["went"] / 0.9) != int((float(act["went"]) - ahead) / 0.9):
		hero.kick(2.0)
	if float(act["went"]) > float(S["far"]):
		b["held"] = false
		fx.settle(b, at)
		_stand(m, 0.5)


func _crash(m, hero, at: Vector2) -> void:
	var b: Dictionary = act["block"]
	b["held"] = false
	fx.shatter(b, at, m.face)
	snd(m, "crash")
	snd(m, "dazed")
	_heavy(m, hero, 14.0, 0.12)
	fx.shake_off(hero, 2)
	_do(m, "crash", hero)
	# (it costs him: rock breaks off along its line; near his next mark, it is that)
	m.damage(maxf(1.0, m.max_life * float(SHOVE_["share"])), "phys", false, true)
	fx.pieces(m, 3)
	if not m.dead and body != "d" and m.life < m.max_life * (float(MARKS[body]) + 0.08):
		act["next"] = true


func _on_crash(m, _dt: float, t0: float, t: float, hero) -> void:
	if t < 0.26:
		slide(m, -m.face * 2.6 * _dt)
	if crossed(t0, t, float(SHOVE_["sit"])):
		hero.kick(6.0)
		fx.burst(m.world, 8, 1.2)
	if act.has("next") and t >= 1.9:
		m.life = minf(m.life, m.max_life * float(MARKS[body]))
		_break(m, hero)
		return
	if t >= float(SHOVE_["long"]):
		_stand(m)


# --- rock breaks off him ---

func _break(m, hero) -> void:
	if act != null:
		_let_go(m)
	_breaking = BREAKS[body]
	act = {"i": 0, "id": _breaking, "t": 0.0, "hand": 1, "hit": {}, "x": hero.world.x, "y": hero.world.y}
	m.state = "act"
	walking = false
	used[_breaking] = 1
	m.art.want(_l(_breaking), m.art.side_of(m.face.x, m.face.y, true)[0])


func _on_breakP(m, dt: float, t0: float, t: float, hero) -> void: _breaks(m, dt, t0, t, hero)
func _on_breakH(m, dt: float, t0: float, t: float, hero) -> void: _breaks(m, dt, t0, t, hero)
func _on_breakD(m, dt: float, t0: float, t: float, hero) -> void: _breaks(m, dt, t0, t, hero)


func _breaks(m, _dt: float, t0: float, t: float, hero) -> void:
	for q in FALLS[_breaking]:
		if crossed(t0, t, q[0]):
			snd(m, "breaks")
			hero.kick(6.0)
			fx.pieces(m, q[1])
	if crossed(t0, t, 0.42):
		snd(m, "roar", -4.0)
		# (what stands close is thrown off him; it does no harm)
		if hero.world.distance_to(m.world) < 2.4 and hero.alive:
			knock(hero, m.world, 2.4)
	if t >= 1.6:
		body = NEXT[body]
		_breaking = ""
		backs = 0
		next_in = 0
		fx.changed()
		_stand(m, 0.1)


# --- the wedges ---

func _on_wedge(m, dt: float, t0: float, t: float, hero) -> void:
	var W: Dictionary = WEDGE_
	if t < float(W["dig"]):
		_turn(m, hero.world + _v * 0.4 - m.world, dt, 1.8)
		# (one who stands at his feet: he goes back from him as he goes down, or the slab would tip behind him)
		var d: float = hero.world.distance_to(m.world)
		if d < float(W["line"]) * U + 0.7 and t < 0.38:
			slide(m, -m.face * 4.4 * smoothstep(0.0, 0.1, t) * dt)
			if int(t * 14.0) != int(t0 * 14.0):
				fx.step(m, int(t * 14.0) % 2 == 0)
	if crossed(t0, t, W["dig"]):
		snd(m, "dig")
		hero.kick(4.0)
		act["face"] = m.face
		fx.wedge_line(m, W)
	if act.has("face"):
		m.face = act["face"]
	var on := func(grow: float) -> bool:
		var r := rel(m, hero)
		return r.x > float(W["line"]) * U - 0.05 - grow and r.x < (float(W["line"]) + float(W["len"])) * U + grow and absf(r.y) < float(W["wide"]) * 0.5 * U + grow
	if Fx.Signs.ON and t > 0.15 and t < float(W["heave"]):
		# (the slab he will tip: its paving lifts and splits from his fingers' line outward)
		var l := float(W["line"]) * U
		fx.heaves("wedge", {"kind": Fx.Signs.BOX, "at": m.world, "way": m.face, "size": [l, l + float(W["len"]) * U, float(W["wide"]) * 0.5 * U], "from": m.world, "run": [l, l + float(W["len"]) * U]}, clampf((t - 0.15) / (float(W["heave"]) - 0.15), 0.0, 1.0), {"tilt": 9.0, "open": 0.06})
	if crossed(t0, t, W["heave"]):
		snd(m, "heave")
		_heavy(m, hero, 10.0, 0.06)
		fx.wedge_up(m, W)
	if t >= float(W["heave"]) and t < float(W["heave"]) + 0.16 and on.call(0.0):
		if _strike(m, hero, "wedge", W["dmg"], m.world, 3.2):
			fx.burst(hero.world, 5, 0.6)
	fx.wedge_tilt(t)
	# (up, it is a wall: nobody walks into it)
	if t > float(W["heave"]) + 0.16 and t < float(W["down"]) and on.call(0.0):
		var r := rel(m, hero)
		var out: float = r.x - float(W["line"]) * U
		hero._slide(m.face * (-out - 0.1 if out < 1.0 else 6.0 * dt))
	if crossed(t0, t, W["down"]):
		snd(m, "slab")
		snd(m, "caught")
		_heavy(m, hero, 13.0, 0.09)
		fx.wedge_down()
		if on.call(0.35):
			_strike(m, hero, "wedge", W["fall"], m.world, 1.4, "fall")
	if crossed(t0, t, W["free"]):
		snd(m, "free")
	if t >= float(W["long"]):
		fx.drop_slab()
		_stand(m)


# --- the stomp ---

func _on_stomp(m, dt: float, t0: float, t: float, hero) -> void:
	var S: Dictionary = STOMP_
	if t < 0.6:
		_turn(m, hero.world + _v * 0.2 - m.world, dt, 1.4)
	if crossed(t0, t, 0.1):
		snd(m, "knee")
	var at := _p(m, S["at"][0], S["at"][1])
	if t < float(S["hit"]):
		fx.warn_round(at, S["r"], clampf((t - 0.2) / 0.65, 0.0, 1.0))
	if crossed(t0, t, S["hit"]):
		snd(m, "stomp")
		if hero.world.distance_to(at) <= float(S["r"]):
			_strike(m, hero, "stomp", S["dmg"], at, 1.5)
		_heavy(m, hero, 16.0, 0.1)
		fx.crater(at, 0.8)
		fx.jump(m, at)
		_off_the_cliff(m, hero, 2)
	if t >= float(S["long"]):
		_stand(m)


# --- the skimming stone ---

func _on_skim(m, dt: float, t0: float, t: float, hero) -> void:
	var S: Dictionary = SKIM_
	if t < 0.96:
		_turn(m, hero.world + _v * 0.45 - m.world, dt, 1.5)
	if crossed(t0, t, S["grab"]):
		snd(m, "skim_up")
		fx.burst(_p(m, 90.0, 48.0), 3, 0.4)
	if Fx.Signs.ON and t > 0.25 and t < float(S["off"]):
		# (WHERE IT WILL TOUCH, the first touch first; and from when he turns no more it is these three places, as they are seen)
		if t < 0.96 or not act.has("plan"):
			act["plan"] = _skims(m, hero)
		var P: Array = act["plan"]
		for n in 3:
			var far: float = float(P[2]) + n * float(S["step"])
			fx._touch(n, (P[0] as Vector2) + (P[1] as Vector2) * far, clampf((t - 0.25) / (float(S["off"]) - 0.25) * (1.0 - far / float(S["speed"]) + 0.09 * n), 0.0, 1.0))
	if crossed(t0, t, S["off"]):
		snd(m, "skim")
		var P: Array = act["plan"] if act.has("plan") else _skims(m, hero)
		fx.skim(P[0], P[1], P[2])
	if t >= float(S["long"]):
		_stand(m)


## His skimming stone, thrown now: whence, which way, how far off its first touch.
func _skims(m, hero) -> Array:
	var S: Dictionary = SKIM_
	var from := _p(m, S["from"][0], S["from"][1])
	var d: float = hero.world.distance_to(from)
	var aim: Vector2 = hero.world + (_v * (d / float(S["speed"]) + 0.1)).limit_length(2.6)
	var way: Vector2 = (aim - from).normalized()
	# (one of its three touches falls where he will be)
	var far: float = aim.distance_to(from)
	var first: float = fposmod(far, float(S["step"]))
	if first < 1.0:
		first += float(S["step"])
	var n0 := roundi((far - first) / float(S["step"]))
	if n0 > 2:
		first += float(S["step"]) * (n0 - 2)
	return [from, way, first]


# --- the straight hand ---

func _on_hand(m, dt: float, t0: float, t: float, hero) -> void:
	var H: Dictionary = HAND_
	var hits: Array = H["hits"]
	for i in 3:
		var T: float = hits[i]
		var from: float = 0.0 if i == 0 else float(hits[i - 1]) + 0.16
		if t >= from and t < T - 0.13:
			# (measured again before each)
			var aim: Vector2 = hero.world + _v * 0.26
			_turn(m, aim - m.world, dt, 1.6)
			act["aim"] = aim
			act["step"] = clampf((aim - m.world).length() - float(H["at"]) * U, -float(H["back"]), float(H["on"]))
		if t >= T - 0.13 and t < T and act.has("step"):
			slide(m, m.face * (float(act["step"]) / 0.13) * dt)
		if crossed(t0, t, T):
			var tip := _p(m, H["at"])
			snd(m, "hand")
			if hero.world.distance_to(tip) <= float(H["r"]):
				_strike(m, hero, "hand", H["dmg"], m.world, 0.9, str(i))
			_heavy(m, hero, 5.0 if i < 2 else 9.0, 0.04 if i < 2 else 0.08)
			fx.hole(tip, i == 2)
			if i == 2:
				snd(m, "stuck")
	if crossed(t0, t, H["free"]):
		snd(m, "free")
		fx.burst(_p(m, 132.0), 6, 0.6)
	if t >= float(H["long"]):
		_stand(m)


# --- he takes your shelter ---

func _on_take(m, dt: float, t0: float, t: float, hero) -> void:
	var T: Dictionary = TAKE_
	var b: Dictionary = act["block"]
	if crossed(t0, t, 0.05):
		snd(m, "take")
	if b.get("gone", false) and t < float(T["grab"]):
		_stand(m)
		return
	if crossed(t0, t, float(T["grab"]) + 0.04):
		b["held"] = true
		fx.lift_tile(b)
		fx.carried(b)
		snd(m, "lift")
	if t > float(T["up"]) - 0.2 and t < float(T["lock"]):
		var off := atan2(float(T["at"][1]), float(T["at"][0]))
		var aim: Vector2 = hero.world + _v * 0.3
		_turn(m, (aim - m.world).rotated(off), dt, 1.3)
		var want := clampf((aim - m.world).length() - float(T["at"][0]) * U, -1.2, 1.6)
		slide(m, m.face * clampf(want, -1.0, 1.0) * 2.4 * dt)
		fx.warn_square(_p(m, T["at"][0], T["at"][1]), clampf((t - float(T["up"]) + 0.2) / (float(T["down"]) - float(T["up"]) + 0.2 if Fx.Signs.ON else 0.6), 0.0, 1.0))
	elif t >= float(T["lock"]) and t < float(T["down"]):
		fx.warn_square(_p(m, T["at"][0], T["at"][1]), clampf((t - float(T["up"]) + 0.2) / (float(T["down"]) - float(T["up"]) + 0.2), 0.0, 1.0) if Fx.Signs.ON else 1.0)
	if crossed(t0, t, T["down"]):
		var at := _p(m, T["at"][0], T["at"][1])
		b["held"] = false
		fx.settle(b, at)
		fx.crater(at, 0.45)
		block_down(m, hero, at, "take", T["r"], T["dmg"])
	if t >= float(T["long"]):
		_stand(m)


# --- the picture is held between them, and his head in it ---

func _look_on(m, hero) -> void:
	if hero.scene_on or not hero.alive or not hero.is_inside_tree() or (CINE._on != null and is_instance_valid(CINE._on)):
		return
	var see: Vector2 = hero.get_viewport_rect().size
	var d: Vector2 = Iso.to_screen(m.world.x, m.world.y) - hero.position
	if d.length() > 760.0:
		return
	var c := Vector2(d.x * 0.42, d.y * 0.4 - 74.0)
	# (his crown stays in the picture, the hero off its lower edge)
	c.y = minf(c.y, d.y - 268.0 + see.y * 0.5 - 14.0)
	c.x = clampf(c.x, -see.x * 0.5 + 170.0, see.x * 0.5 - 170.0)
	c.y = clampf(c.y, -see.y * 0.5 + 96.0, see.y * 0.5 - 120.0)
	hero.look_want = c + Vector2(0, 24)


func died(m) -> void:
	if act != null and fx != null:
		_let_go(m)
	act = null
	if fx != null:
		snd(m, "end")
		fx.over(m)
