## THE PAIR PAINTED ANEW (floor 13's double boss, the Scraper and the Quill): the switch, their pictures, their lists of colours. OFF till the owner's
## yes; `--pairanew=1` turns it on for a run (anew.gd, `apart`: --bossesanew=1 leaves it alone). Their painters and their moves: src/art/scraper_anew.ts,
## quill_anew.ts, pair_anew_moves.ts (baked by tools/pair_anew_bake.ts); what they send out: act2/pair_anew_marks.gd. Their rules, their times, reaches
## and numbers are act2/scraper.gd's and act2/quill.gd's, switch on or off. ONE THING IS OTHERWISE: to write over the Scraper the Quill came down beside it;
## now it comes down ON ITS BACK and sews its plates shut (WRITE_AHEAD, PERCH), and hops off again as it is done or struck (`step`).
extends RefCounted

const All := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")

static var PAIR_ANEW := false

const FIGURES := {"scraper": "scraper_anew", "quill": "quill_anew"}
const LISTS := "res://assets/monsters/pair_anew_lists.json"
const DIR := "res://assets/monsters/"
## The top of each as it stands, game pixels from the floor: over it go its bar, its runes, its line. And so much higher in a move.
const TOP := {"scraper_anew": 34.0, "quill_anew": 62.0}
const HIGH := {"scour": 26.0, "strip": 30.0, "attack": 12.0, "lines": 16.0, "takeoff": 34.0, "fly": 50.0, "land": 26.0, "write": 24.0, "swoop": 18.0}
## How long their sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1100
## On its back: how far from the Scraper's middle the Quill stands, tiles; how high its back is, game pixels; how long it takes to hop off, and how far.
const WRITE_AHEAD := 0.45
const PERCH := 15.0
## (while it is sewn, its bar and its runes stand over the Quill's, not across the Quill)
const SEWN := 78.0
const HOP := 0.4
const OFF := 1.85

static var _lists = null
static var _inks := {}


## Their rules with the switch on: the fight as it was drawn (monster.gd setup).
static func rules(kind: String):
	return load("res://scripts/act2/pair/%s.gd" % ("snipper" if kind == "scraper" else "sewer")).new()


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
const FLASH_R := {"scraper_anew": 24.0, "quill_anew": 17.0}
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
## How fast they walk, tiles a second (2.2 as painted today); and how much farther a step takes them (src/art/pair_anew_moves.ts STRIDE).
const WALK := 3.0
const WALKED := 2.2
const STRIDE := {"scraper": 2.0, "quill": 1.5}


static func gait(kind: String, old: Dictionary) -> Dictionary:
	if not PAIR_ANEW:
		return old
	if not _gaits.has(kind):
		_gaits[kind] = old.duplicate()
		_gaits[kind]["pace"] = float(old["pace"]) * float(STRIDE[kind])
	return _gaits[kind]


static var _gaits := {}


## The needle, where the nib scratched: steel on stone, high and short.
static func needle(sfx, db := 0.0, pitch := 1.0) -> void:
	sfx.play("atkShield", db - 7.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = 2.1 * pitch


static func ink(name: String) -> ShaderMaterial:
	if not _inks.has(name):
		_inks[name] = load("%s%s_ink.png" % [DIR, name])
	return All.ink(_inks[name], INK)


static func shows(m, list: String, _i: int) -> void:
	var s: Sprite2D = m._sprite
	var name: String = m.art.name if m.art != null else ""
	var mine: bool = TOP.has(name)
	if mine:
		s.set_meta("top", lerpf(top(s, name), float(TOP[name]) + float(HIGH.get(list, 0.0)) + (SEWN if m.kind == "scraper" and m.h2 != null and int(m.h2.a1.get("written", 0)) == 1 else 0.0), 0.18))
	if mine and str(s.get_meta("ink_of", "")) != name:
		s.material = ink(name)
		s.set_meta("ink_of", name)
	if mine:
		_meets(m, s)
		_flashes(m, s, name)
	if m.kind == "quill":
		_cast(m, s, mine)
	if not mine and s.has_meta("ink_of"):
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
		var at: Vector2 = Iso.to_screen(way.x, way.y).limit_length(26.0 if m.kind == "scraper" else 12.0)
		s.material.set_shader_parameter("flash_at", (m.to_global(at + Vector2(0.0, -17.0 if m.kind == "scraper" else -34.0))).round())


## THE BLOW GOES WHERE ITS MARK LIES. Each is painted from eight sides and strikes any way: seen between two of them, its shears shut up to a tile and
## a third beside the place that counts, and tore the ground there apart from themselves. So as it strikes it is thrown over by so much, all of it: a lunge
## at him, not past him. [tiles before it, tiles to its left; seconds of the act: from, there, till, back]
const MEETS := {"scraper:snipl": [3.0, 0.3, 0.3, 0.43, 0.6, 0.8], "scraper:snipr": [3.0, -0.3, 0.3, 0.43, 0.6, 0.8], "scraper:snap": [3.4, -0.3, 0.36, 0.5, 0.68, 0.95], "scraper:strip": [3.7, 0.0, 0.88, 1.0, 1.9, 2.4], "quill:stab": [2.4, 0.0, 0.46, 0.6, 0.82, 1.2],
	"quill:swoop": [1.84, 0.0, 0.5, 0.75, 1.62, 1.85]}


static func _meets(m, s: Sprite2D) -> void:
	var id := _doing(m)
	if m.dead or not MEETS.has(id):
		return
	var Q: Array = MEETS[id]
	var t: float = m.h2.act["t"]
	var k := _sm((t - float(Q[2])) / (float(Q[3]) - float(Q[2]))) * (1.0 - _sm((t - float(Q[4])) / (float(Q[5]) - float(Q[4]))))
	if k <= 0.0:
		return
	var way := func(d: Vector2) -> Vector2: return d * float(Q[0]) + Vector2(d.y, -d.x) * float(Q[1])
	var off: Vector2 = way.call(m.face.normalized()) - way.call(Facings.axis(m.art, m.face).normalized())
	var by: Vector2 = (Iso.to_screen(off.x, off.y) * k).round()
	s.offset += by / s.scale.x
	if not (m._lit_f.get("lights", []) as Array).is_empty():
		# (and the light on its edges with it)
		var L: Array = []
		for l in m._lit_f["lights"]:
			var q: Dictionary = l.duplicate()
			q["dx"] = float(l["dx"]) + by.x / 2.0
			q["dy"] = float(l["dy"]) + by.y / 2.0
			L.append(q)
		m._lit_f = m._lit_f.duplicate()
		m._lit_f["lights"] = L


# --- ITS VOICE IS RARE, AND OF WHAT IT IS MADE OF ---

## Struck (monster.gd): the blow rings on the Scraper's shell, and rustles in the Quill's linen. The Scraper cries out three times in a fight, as each
## quarter of its life goes; the Quill, that makes no sound at all, never.
static func struck(m) -> void:
	m.set_meta("struck_n", int(m.get_meta("struck_n", 0)) + 1)
	var sfx = m.mgr.sfx
	if m.kind == "scraper":
		var quarter := clampi(ceili(4.0 * m.life / m.max_life), 1, 4)
		if quarter < int(m.get_meta("quarter", 4)):
			m.set_meta("quarter", quarter)
			if m.h2.get("duet") != null:
				m.h2.duet._cry("scraper_hurt", -2.0)
			else:
				sfx.play("scraper_hurt", -2.0)
			return
	var now := Time.get_ticks_msec() / 1000.0
	if now - float(m.get_meta("rang", -9.0)) < 0.7:
		return
	m.set_meta("rang", now)
	if m.h2.get("duet") != null:
		if m.kind == "scraper":
			m.h2.duet._sound("pair_shell")
		return
	# (dull: a blow on a thick wet shell, no ringing)
	sfx.play("slam" if m.kind == "scraper" else "owl_ruffle", -17.0 if m.kind == "scraper" else -11.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = 1.6 if m.kind == "scraper" else 1.2


## (what is said on the screen: of cloth, with the switch on)
static func words(old: String, anew: String) -> String:
	return anew if PAIR_ANEW else old


## THE HERON'S OWN SHADOW, long over the floor from the light at the upper left, that it is not lost beside the Scraper. (A place made solid throws every
## figure's itself: solid_place.gd; there none is added.)
static func _cast(m, s: Sprite2D, mine: bool) -> void:
	var c = m.get_meta("cast") if m.has_meta("cast") else null
	var look = m.mgr.main.look if m.mgr != null and m.mgr.main != null else null
	if not mine or (look != null and look.has_method("at_floor")):
		if c != null:
			c.visible = false
		return
	if c == null:
		c = Sprite2D.new()
		c.centered = false
		m.add_child(c)
		m.move_child(c, 0)
		m.set_meta("cast", c)
	c.visible = s.visible and not perched(m) and not m.h2._in_air(m) and not m.dead
	c.texture = s.texture
	c.offset = s.offset
	c.material = All.flat(s)
	c.self_modulate = Color(0.04, 0.03, 0.12, 0.5)
	# (a dot so high falls so far to the right and down)
	c.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.62, -0.3), Vector2.ZERO)


## What each may show next, held while he is near (monsters.gd): its stand and walk from the side it is seen from and the two beside it; its moves from
## the side it is seen from, those with a wait on them only as the wait runs out; its death once it is low.
static func hold(m) -> void:
	if not m.has_meta("walks"):
		m.set_meta("walks", true)
		m.speed *= WALK / WALKED
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 == null:
		return
	if m.h2.act != null:
		m.art.want("idle", here)
		var after: String = {"quill:takeoff": "fly", "quill:fly": "land", "quill:land": "write" if int(m.h2.a1.get("what", 0)) == 2 else "swoop"}.get(str(m.h2.acts()[m.h2.act["i"]]["id"]), "")
		if after != "":
			m.art.want(after, here)
		return
	if m.h2.get("duet") != null:
		_hold_new(m, here)
		return
	for l in ["idle", "attack"]:
		m.art.want(l, here)
	var soon := func(i: int) -> bool: return m.h2.cds.size() <= i or float(m.h2.cds[i]) < 1.2
	if m.kind == "scraper":
		if soon.call(1):
			# (it turns its tail on him to go)
			m.art.want("rush", m.art.side_of(-m.face.x, -m.face.y)[0])
		if soon.call(2):
			m.art.want("scour", here)
		if int(m.h2.a1.get("plan", 0)) != 0:
			m.art.want("strip", m.art.side_of(float(m.h2.a1["ux"]), float(m.h2.a1["uy"]))[0])
	elif soon.call(1):
		m.art.want("lines", here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


## (the fight as it was drawn, act2/pair/: his snips always; what they are about to do together, as they set out for it)
static func _hold_new(m, here: int) -> void:
	m.art.want("idle", here)
	var D = m.h2.duet
	if m.kind == "scraper":
		for l in ["snipl", "snipr"]:
			m.art.want(l, here)
		if D.at == "to_line":
			m.art.want("cut", here)
	elif D.at == "falls" and m.world.distance_to(D._target) < 2.4:
		m.art.want("blind", here)
	if D.alone:
		for l in (["nidle", "jab", "lance", "nstuck"] if m.kind == "scraper" else ["sidle", "swing"]):
			m.art.want(l, here)
		return
	if m.kind == "scraper" and D.at == "to_rip":
		m.art.want("rip", m.art.side_of(D._net["u"].x, D._net["u"].y)[0])
	elif m.kind == "quill":
		m.art.want("attack", here)
		if D.hem.has("u"):
			m.art.want("haul", m.art.side_of(-D.hem["u"].x, -D.hem["u"].y)[0])
		elif float(D.again["hem"]) <= 0.5:
			m.art.want("hem", here)
	if D.at in ["to_net", "net"]:
		var u: Vector2 = D._net["u"]
		m.art.want("net" if D.at == "to_net" else "tied", m.art.side_of(u.x, u.y)[0])
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


# --- ON ITS BACK (act2/quill.gd asks) ---

static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


static func _doing(q) -> String:
	return str(q.h2.acts()[q.h2.act["i"]]["id"]) if q.h2 != null and q.h2.act != null else ""


## Up there, coming down on it, or hopping off: it is not jostled (monsters.gd _part, by act1.gd `away`).
static func perched(q) -> bool:
	return PAIR_ANEW and q.h2 != null and (float(q.h2.a1.get("perch", 0.0)) > 0.0 or q.h2.a1.has("hop") or _doing(q) == "quill:write")


## How high it stands, game pixels.
static func lift(q) -> float:
	if not PAIR_ANEW:
		return 0.0
	var k: Dictionary = q.h2.a1
	if q.dead:
		# (felled up there: it comes down as it comes undone)
		return PERCH * float(k.get("perch", 0.0)) * (1.0 - _sm(float(q._dead_for) / 0.5))
	var id := _doing(q)
	if id == "quill:land" and int(k["what"]) == 2:
		k["perch"] = maxf(0.01, _sm(float(q.h2.act["t"]) / 0.45))
	elif id == "quill:write":
		k["perch"] = 1.0
	if k.has("hop"):
		var u: float = float(k["hop"]["t"]) / HOP
		return PERCH * float(k.get("perch", 0.0)) * (1.0 - u * u) + (16.0 if float(k.get("perch", 0.0)) > 0.0 else 30.0) * sin(PI * clampf(u, 0.0, 1.0))
	return PERCH * float(k.get("perch", 0.0))


## Drawn over the Scraper while it is up there: so much later in depth, tiles (monster.gd `over`).
static func over(q, s) -> float:
	if s == null or not perched(q) or float(q.h2.a1.get("perch", 0.0)) <= 0.0:
		return 0.0
	return maxf(0.0, (s.world.x + s.world.y) - (q.world.x + q.world.y) + 0.6)


## It hops off, wings out, to beside it: true while it does (nothing else of it is stepped).
static func step(q, dt: float) -> bool:
	var k: Dictionary = q.h2.a1
	if not PAIR_ANEW:
		return false
	if float(k.get("perch", 0.0)) <= 0.0 and not k.has("hop"):
		_stands_clear(q, k, dt)
		if not k.has("hop"):
			return false
	if not k.has("hop"):
		var to: Vector2 = q.world
		var s = q.h2._partner(q)
		if s != null:
			to = _far_side(q, s, 99.0)
		k["hop"] = {"t": 0.0, "from": q.world, "to": to}
	var H: Dictionary = k["hop"]
	H["t"] = float(H["t"]) + dt
	q.world = (H["from"] as Vector2).lerp(H["to"], clampf(float(H["t"]) / HOP, 0.0, 1.0))
	q.state = "chase"
	if float(H["t"]) >= HOP:
		k.erase("hop")
		k["perch"] = 0.0
	return true


## THE FAR SIDE of the Scraper from us, clear of it, and within `reach` of the hero: where the heron stands over the Scraper's back and covers neither its
## shears nor its face. Where it is now, if there is no such place.
static func _far_side(q, s, reach: float) -> Vector2:
	var hero = q.mgr.hero
	var a0: float = Vector2(-1, -1).angle()
	for da in [0.0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]:
		var p: Vector2 = s.world + Vector2.from_angle(a0 + (da if q.world.x - q.world.y < s.world.x - s.world.y else -da)) * OFF
		if q.mgr.clear(p.x, p.y, 0.35) and (hero == null or hero.world.distance_to(p) <= reach):
			return p
	return q.world


## Between two moves, standing before the Scraper or on one spot with it, it hops over to the far side, once in five seconds at most.
static func _stands_clear(q, k: Dictionary, dt: float) -> void:
	k["clear"] = float(k.get("clear", 1.0)) - dt
	var s = q.h2._partner(q)
	if float(k["clear"]) > 0.0 or s == null or int(k["mode"]) != 0 or s.state == "sleep" or q.waits or q.frozen_t > 0.0 or q.stun_t > 0.0:
		return
	if s.world.distance_to(q.world) > 2.7 or (q.world.x + q.world.y) < (s.world.x + s.world.y) - 0.5:
		return
	var to := _far_side(q, s, 3.4)
	if to.distance_to(q.world) < 0.8:
		return
	k["clear"] = 5.0
	k["hop"] = {"t": 0.0, "from": q.world, "to": to}
	if q.mgr.hero != null:
		q.face = (q.mgr.hero.world - to).normalized()
	q.mgr.sfx.play("quill_swoop", -10.0)


## What it shows as it hops: the end of its landing.
static func shown(q) -> Dictionary:
	if PAIR_ANEW and q.h2.a1.has("hop") and not q.dead:
		return {"list": "land", "i": int(7.0 + 15.0 * float(q.h2.a1["hop"]["t"]) / HOP)}
	return {}
