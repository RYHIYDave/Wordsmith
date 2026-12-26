## THE LOBSTER AND THE CRANE (floor 13's double boss, "scraper" and "quill" in the game's tables): the switch, their pictures, their lists of colours. OFF till the owner's yes; `--pairanew=1` turns it
## on for a run, or `--newfights=pair` with their entrance (anew.gd, `apart`: --bossesanew=1 leaves it alone). Their painters and their moves: src/art/lobster.ts, crane.ts, lobster_moves.ts,
## crane_moves.ts (baked by tools/pair_bake.ts); their fight: act2/pair/ (duet.gd runs it); their entrance: boss_cines/scraper.gd.
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")

static var PAIR_ANEW := false

const FIGURES := {"scraper": "lobster", "quill": "crane"}
const LISTS := "res://assets/monsters/pair_lists.json"
const DIR := "res://assets/monsters/"
## The top of each as it stands, game pixels from the floor: over it go its bar, its runes. And so much higher in a move.
const TOP := {"lobster": 31.0, "crane": 70.0}
const HIGH := {"smash": 66.0, "smash3": 66.0, "hold": 48.0, "lift": 40.0, "tug": 44.0, "wild": 34.0, "crash": 26.0, "snap": 22.0, "stuck": 4.0, "wind": 18.0, "rise": 26.0, "climb": 30.0, "haul": 60.0, "cwild": 22.0, "strike": 24.0}
## How long their sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1300

static var _lists = null
static var _inks := {}


## Their rules with the switch on (monster.gd setup).
static func rules(kind: String):
	return load("res://scripts/act2/pair/%s.gd" % ("lobster" if kind == "scraper" else "crane")).new()


static func figure_of(figure: String) -> String:
	return FIGURES[figure] if PAIR_ANEW and FIGURES.has(figure) else figure


static func lists_of(name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))
	return _lists.get(name)


static func top(sprite: CanvasItem, name := "") -> float:
	return float(sprite.get_meta("top", TOP.get(name, 34.0)))


## STRUCK: it goes light where the blade lands and there alone (a ball of `flash_r` dots, less than a third of it), two pictures long; never all of it.
const FLASH_FOR := 2.0 / 30.0
const FLASH_R := {"lobster": 26.0, "crane": 18.0}
const INK := """
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 flash_at = vec2(0.0);
uniform float flash_r = 0.0;
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	vec2 d = floor(world - flash_at);
	float a = atan(d.y, d.x);
	if (flash_r > 0.0 && length(d) < flash_r * (0.78 + 0.22 * sin(a * 7.0))) c.rgb = mix(c.rgb, vec3(1.0, 0.96, 0.84), 0.72);
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""


static func ink(name: String) -> ShaderMaterial:
	if not _inks.has(name):
		_inks[name] = load("%s%s_ink.png" % [DIR, name])
	return All.ink(_inks[name], INK)


static func shows(m, list: String, _i: int) -> void:
	var s: Sprite2D = m._sprite
	var name: String = m.art.name if m.art != null else ""
	var mine: bool = TOP.has(name)
	if mine:
		s.set_meta("top", lerpf(top(s, name), float(TOP[name]) + float(HIGH.get(list, 0.0)), 0.18))
		if str(s.get_meta("ink_of", "")) != name:
			s.material = ink(name)
			s.set_meta("ink_of", name)
		_flashes(m, s, name)
	elif s.has_meta("ink_of"):
		s.material = null
		s.remove_meta("ink_of")


static func _flashes(m, s: Sprite2D, name: String) -> void:
	var on: bool = m.struck_t < FLASH_FOR and not m.dead and m.mgr != null and m.mgr.hero != null
	if on or s.get_meta("flashed", false):
		s.material.set_shader_parameter("flash_r", float(FLASH_R[name]) if on else 0.0)
		s.set_meta("flashed", on)
	if on:
		# (on the side of it he stands on, as high as his arm)
		var way: Vector2 = m.mgr.hero.world - m.world
		var at: Vector2 = Iso.to_screen(way.x, way.y).limit_length(30.0 if m.kind == "scraper" else 12.0)
		s.material.set_shader_parameter("flash_at", (m.to_global(at + Vector2(0.0, -24.0 if m.kind == "scraper" else -46.0))).round())


## Struck (monster.gd): the blow knocks on his shell, and rustles in her feathers. Neither cries out at a blow.
static func struck(m) -> void:
	m.set_meta("struck_n", int(m.get_meta("struck_n", 0)) + 1)
	var now := Time.get_ticks_msec() / 1000.0
	if now - float(m.get_meta("rang", -9.0)) < 0.7:
		return
	m.set_meta("rang", now)
	var sfx = m.mgr.sfx
	sfx.play("pair_shell" if m.kind == "scraper" and not sfx._takes_of("pair_shell").is_empty() else ("slam" if m.kind == "scraper" else "owl_ruffle"), -8.0 if m.kind == "scraper" else -11.0)


## (what is said on the screen: `anew` with the switch on)
static func words(old: String, anew: String) -> String:
	return anew if PAIR_ANEW else old


## What each may show next, held while he is near (monsters.gd): its stand from the side it is seen from and the two beside it; its scene's lists from the side it will play them; its death once it is low.
const NEXT := {
	"snap": [["snap"], []], "smash": [["smash"], []], "smash3": [["smash3"], []], "shot": [["coil", "fly", "crash", "back", "right"], []], "shot2": [["coil", "fly", "crash", "back", "right"], []],
	"stabs": [[], ["stabs", "stuck", "pop", "glide"]], "dive": [[], ["rise", "climb", "strike"]], "dive3": [[], ["rise", "climb", "strike", "stuck", "pop"]], "wind": [["creep", "grab"], ["wind", "glide"]],
	"claw": [["grab", "lift", "hold", "f_hold", "f_lift", "tug"], ["aim", "run", "tugged", "glide"]], "drop": [["paddle", "fall", "crater"], ["haul", "glide"]],
}


static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 == null or m.h2.get("duet") == null:
		return
	for l in ["idle", "walk"]:
		m.art.want(l, here)
	var D = m.h2.duet
	var i := 0 if m.kind == "scraper" else 1
	var u: Vector2 = D._u
	for l in (NEXT.get(D.at, [[], []]) as Array)[i]:
		m.art.want(l, here)
		for way: Vector2 in [u, -u]:
			m.art.want(l, m.art.side_of(way.x, way.y)[0])
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.14:
		m.art.want("die", here)
	if D.alone or D.sa != null and is_instance_valid(D.sa) and D.sa.life < D.sa.max_life * 0.14 or D.ql != null and is_instance_valid(D.ql) and D.ql.life < D.ql.max_life * 0.14:
		m.art.want("wild" if i == 0 else "cwild", here)


static func needle(_sfx, _db := 0.0, _pitch := 1.0) -> void:
	pass
