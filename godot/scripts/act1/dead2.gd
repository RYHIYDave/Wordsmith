## THE PRISON'S DEAD ANEW: the skeleton and the bone archer painted again from the bones up (src/art/dead_*.ts, baked by
## tools/godot_bake_dead.ts into assets/dead/). DEAD_ANEW, OFF till the yes; `--deadanew=1` for a run. With it off nothing here is reached.
##   What they ARE is untouched: their life, their pace, their reach, their blows' moments. Only their pictures are new, and which of them
##   is shown: three looks each; two blows for the skeleton; the big three (the champion, the boneward, the marksman) a sixth taller in their own iron; struck, he is seen struck; held, he goes down on a knee or on his back; two
##   deaths; the first steps at him run; the risen come up out of the floor, or out of the wall where they are raised beside one.
##   THEIR SHEETS ARE NUMBERS, one byte a dot; a shader gives the colours back (assets/dead/pal.png).
extends RefCounted

static var DEAD_ANEW := false
const DIR := "res://assets/dead"
const KINDS := ["skeleton", "archer", "champion", "boneward", "marksman", "shade", "golem", "bat"]
## (the champion, the boneward and the marksman: a sixth taller, each one look, and not so easily moved)
const BIG := ["champion", "boneward", "marksman", "golem"]
## How many looks each has (one, if it is not here): the shade tall, noosed, crawling (src/art/dead_shade.ts); the golem with one arm heavy or the
## other (dead_golem.ts). The bat (dead_bat.ts) has its own moves frame for frame and only a new skin.
const LOOKS := {"skeleton": 3, "archer": 3, "shade": 3, "golem": 2}
const FPS := 30.0
const COLOURS := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec4 tint = vec4(0.0);
uniform int n = 0;
uniform vec2 pts[48];
varying vec2 world;
varying vec4 own;
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 u = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - u;
		vec2 q = p - u;
		if (e.x * q.y - e.y * q.x < 0.0) return false;
	}
	return true;
}
void vertex() { own = COLOR; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	for (int b = 0; b < n; b++) if (inside(world, b)) discard;
	vec4 c = texelFetch(pal, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0);
	COLOR = vec4(mix(c.rgb, tint.rgb, tint.a), c.a) * own;
}
"""
static var _ink: ShaderMaterial = null
static var _others := {}
static var _info = null
static var _pal: Image = null


## (`pal` "pal_robe": the teal of its rag the violet of a robe, for the Fleshmancer's own three: boss_cines/fleshmancer.gd)
static func ink(pal := "pal") -> ShaderMaterial:
	if pal != "pal":
		if not _others.has(pal):
			var other: ShaderMaterial = ink().duplicate()
			other.set_shader_parameter("pal", load("%s/%s.png" % [DIR, pal]))
			other.set_meta("dead2", true)
			_others[pal] = other
		return _others[pal]
	if _ink == null:
		var sh := Shader.new()
		sh.code = COLOURS
		_ink = ShaderMaterial.new()
		_ink.shader = sh
		_ink.set_shader_parameter("pal", load(DIR + "/pal.png"))
		_ink.set_meta("dead2", true)
	return _ink


## The colours a sprite of theirs is shown in, its own where it has some (its meta "pal").
static func own_ink(c: CanvasItem) -> ShaderMaterial:
	return ink(c.get_meta("pal", "pal"))


static func inked(c: CanvasItem) -> bool:
	return c.material != null and c.material.has_meta("dead2")


## The pictures of the kind `name` in its look `n`, kept by the floor's monsters.
static func figure(mgr, baked: Script, name: String, n: int, who := ""):
	var key := "dead_%s_%d" % [who if who != "" else name, n]
	if not mgr._figures.has(key):
		if _info == null:
			_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
		var fig = baked.new(DIR, key, _info, false, true)
		fig.name = name
		fig.set_meta("dead2", key)
		mgr._figures[key] = fig
	return mgr._figures[key]


## One just made (monster.gd setup): its pictures the new ones, one of three looks by its number. The figure keeps the old one's NAME, so
## that whatever asks a monster's figure by name (its size, its moves' pictures) has the answer it always had.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("dead2"):
		return
	# (the bat's figure is bat4 since it was redrawn: act1/bat2.gd)
	var who := "bat" if str(m.art.name) == "bat4" else str(m.art.name)
	if not who in KINDS or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)):
		return
	m.art = figure(m.mgr, m.art.get_script(), m.art.name, absi(hash(m.id)) % int(LOOKS.get(who, 1)), who)
	m.dead2 = {"n": absi(hash(m.id * 7 + 3)), "die": "die" if absi(hash(m.id * 13 + 5)) % 5 < 3 or m.kind in BIG else "die2", "was": -1.0, "blow": 0, "held": 0.0, "left": 0.0, "down": "", "slept": true, "run": 0.0, "at": 0.0}


## What is shown of it now, in place of the list the game's rules set: {} for that list as it is.
static func shown(m) -> Dictionary:
	# (one given another figure since it was made, as an entrance may (fleshmancer.gd raised_already): that figure as it is, in its own colours)
	if not m.art.has_meta("dead2"):
		if inked(m._sprite):
			m._sprite.material = null
		return {}
	if not inked(m._sprite):
		m._sprite.material = own_ink(m._sprite)
	var d: Dictionary = m.dead2
	var list: String = m._list
	var t: float = m._anim_t
	# (the bat: the game's own lists, as they are)
	if m.kind == "bat":
		return {}
	if m.dead and m.kind == "shade":
		return {"list": d["die"], "i": int(t * FPS)}
	if m.dead:
		# (once the light in the skull has gone, the bones go dull: what lies is never taken for what stands)
		m._sprite.modulate = Color.WHITE.lerp(Color(0.62, 0.62, 0.7), clampf((t - 1.7) / 0.8, 0.0, 1.0))
		return {"list": d["die"], "i": int(t * FPS)}
	if m.frozen_t > 0.0:
		return {}
	if m.state == "rise":
		if d.has("niche") and list == "crawl":
			return {"list": "niche", "i": int(t * m.art.fps("niche"))}
		return {}
	# HELD (staggered, stunned): down on a knee, or on his back if it is for long or he was thrown; up again just as he is let go
	var left := maxf(m.stun_t, m.stagger_t)
	if left > 0.0:
		if float(d["held"]) <= 0.0:
			d["down"] = "back" if (left >= 0.75 or not m.thrown.is_empty()) and m.art.has("back") else ("downBare" if m.bare and m.art.has("downBare") else "down")
		d["held"] = float(d["held"]) + (maxf(0.0, float(d["left"]) - left) if float(d["held"]) > 0.0 else 0.001)
		d["left"] = left
		var n: int = m.art.count(0, d["down"])
		var up := 13 if d["down"] == "back" else 7
		return {"list": d["down"], "i": n - 1 - int(left * FPS) if left * FPS < up else mini(int(float(d["held"]) * FPS), n - 1 - up)}
	d["held"] = 0.0
	if m.kind == "champion" and m.art.has("lift"):
		var two := _two_holds(m, d, list, t)
		if not two.is_empty() or d.get("high", false):
			return two
	if m.state == "recover" and not m.kind in BIG and m.struck_t * FPS < m.art.count(0, "reel"):
		return {"list": "reel", "i": int(m.struck_t * FPS)}
	# TWO BLOWS, now one, now the other, begun by its own number: two of them side by side do not move as one
	if list == "attack":
		if m.state == "windup" and t < float(d["was"]):
			d["blow"] = int(d["blow"]) + 1
		d["was"] = t
		if m.kind in ["skeleton", "shade"] and (int(d["n"]) + int(d["blow"])) % 2 == 1:
			return {"list": "sweep", "i": int(t * FPS)}
		return {}
	d["was"] = 1e9
	# STRUCK: the skull half round, the ribs flung open. What it is doing it goes on doing, as ever
	if m.state == "chase" and m._list != "glance" and m.struck_t * FPS < m.art.count(0, "reel"):
		return {"list": "reelBare" if m.bare and m.art.has("reelBare") else "reel", "i": int(m.struck_t * FPS)}
	# THE FIRST STEPS AT HIM, a run, till it is near
	if d["slept"] and m.state != "sleep":
		d["slept"] = false
		d["run"] = 1.0
	if list == "walk" and m.art.has("run") and float(d["run"]) > 0.0:
		if m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) < 3.2:
			d["run"] = 0.0
		else:
			return {"list": "run", "i": int(t * FPS) % m.art.count(0, "run")}
	return {}


## THE CHAMPION HOLDS HIS SWORD TWO WAYS, planted before him as he stands, on his shoulder as he marches (src/art/champion_picked.ts): `lift` as he sets out,
## `set` as he comes to stand, `cleave` for a blow begun from the shoulder. `high`: it is on his shoulder.
static func _two_holds(m, d: Dictionary, list: String, t: float) -> Dictionary:
	if d.get("hold_on", "") != list or t < float(d.get("hold_t", 0.0)) - 0.05:
		# (one move ends and the next begins)
		d["hold_as"] = ""
		if list == "walk" and not d.get("high", false):
			d["hold_as"] = "lift" if t < 0.2 else ""
			d["high"] = true
		elif list == "attack" and d.get("high", false):
			d["hold_as"] = "cleave"
			d["high"] = false
		elif list == "idle" and d.get("high", false):
			d["hold_as"] = "set"
			d["high"] = false
			d["set_at"] = t
		elif list != "walk":
			d["high"] = false
	d["hold_on"] = list
	d["hold_t"] = t if list != "walk" and list != "idle" else 0.0
	var as_: String = d["hold_as"]
	if as_ == "":
		return {}
	var i := int((t - (float(d["set_at"]) if as_ == "set" else 0.0)) * m.art.fps(as_))
	if i < 0 or i >= m.art.count(0, as_):
		d["hold_as"] = ""
		return {}
	return {"list": as_, "i": i}


## Called up (monster.gd rise): beside a wall it stands with its back to, it comes out of that; anywhere else out of the floor.
static func rising(m, list: String) -> void:
	# (one raised is among them already: it walks)
	m.dead2["slept"] = false
	if list != "crawl" or m.mgr == null or m.mgr.map == null:
		return
	var tx := floori(m.world.x)
	var ty := floori(m.world.y)
	if absf(m.world.x - tx - 0.5) > 0.1 or absf(m.world.y - ty - 0.5) > 0.1:
		return
	for k in 2:
		var bx := tx - (1 if k == 0 else 0)
		var by := ty - (1 if k == 1 else 0)
		if not _wall(m.mgr.map, bx, by):
			continue
		m.face = Vector2(1, 0) if k == 0 else Vector2(0, 1)
		# (the shade breaks no wall: it runs out of its foot, along the floor)
		if not m.art.has("niche"):
			return
		m.dead2["niche"] = k
		# (laid once it stands in the world: _ready)
		return


static func _wall(map, x: int, y: int) -> bool:
	if x < 0 or y < 0 or x >= map.w or y >= map.h:
		return false
	return int(map.tiles[y * map.w + x]) == WALL


const WALL := 2


## The niche it broke out of, open in the wall behind it while it is there, and gone a while after.
static func lay(m) -> void:
	if not m.dead2.has("niche"):
		return
	var k: int = m.dead2["niche"]
	var at: Array = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/niche.json"))[k]
	var S := Sprite2D.new()
	S.centered = false
	S.texture = load("%s/niche_%d.png" % [DIR, k])
	# (behind him, before the wall)
	S.position = m.position + Vector2(0, -2)
	S.offset = Vector2(at[0], at[1] + 2 - m._lift)
	# (the stone of whatever wall it is, near enough: greyed)
	S.modulate = Color(0.74, 0.78, 0.8, 0.0)
	m.get_parent().add_child(S)
	var T: Tween = S.create_tween()
	T.tween_interval(0.12)
	T.tween_property(S, "modulate:a", 1.0, 0.08)
	T.tween_interval(14.0)
	T.tween_property(S, "modulate:a", 0.0, 1.5)
	T.tween_callback(S.queue_free)


## (a word's colour laid over it for a moment: fx_words7.gd look_on)
static func tinted(S: Sprite2D, col: Color) -> void:
	var M: ShaderMaterial = S.material.duplicate()
	M.set_shader_parameter("tint", col)
	M.set_meta("tinted", true)
	S.material = M


static func untinted(S: Sprite2D) -> void:
	if S.material.has_meta("tinted"):
		S.material = own_ink(S)


## (what of it falls inside the blocks `pts`, six corners each, is not drawn: hide_clip.gd apply)
static func clipped(S: CanvasItem, pts: PackedVector2Array) -> void:
	if pts.is_empty():
		if S.material.has_meta("cut"):
			S.material = own_ink(S)
		return
	if not S.material.has_meta("cut"):
		S.material = S.material.duplicate()
		S.material.set_meta("cut", true)
	var full := pts.duplicate()
	full.resize(48)
	S.material.set_shader_parameter("pts", full)
	S.material.set_shader_parameter("n", pts.size() / 6)


## (a picture of theirs as it looks, for what cuts a body in two: fx_words7.gd _cut_show)
static func in_colour(img: Image) -> Image:
	if _pal == null:
		_pal = (load(DIR + "/pal.png") as Texture2D).get_image()
	var out := Image.create(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8)
	for y in img.get_height():
		for x in img.get_width():
			out.set_pixel(x, y, _pal.get_pixel(img.get_pixel(x, y).r8, 0))
	return out
