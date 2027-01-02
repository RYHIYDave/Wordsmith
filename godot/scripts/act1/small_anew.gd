## THE MOUNTAIN'S SMALL ONES ANEW: the rubbling (6, 8), the vulture (7), the dust devil (8), the fog wolf (9), the bog leech (10) painted
## again from eight true sides (src/art/mountain_*.ts, baked by tools/godot_bake_small.ts into assets/small/). MOUNTAIN_SMALL_ANEW, OFF till the
## yes; `--mountainsmall=1` for a run. With it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, their blows' moments: every list the game has of them is as long as it was and as fast.
##   New beside those lists: `sleep` and `wake` (wolf, leech, devil), and `down`: thrown or held long, on its back and up again.
##   THREE LOOKS EACH, by its number: the same pictures in another list of colours (pal_<who>_<n>.png), so that they hold no more.
##   Their sheets are numbers, one byte a dot, as the city's are: dunefolk/ink.gd gives the colours back, and anew.gd answers whatever asks after its
##   material (cut off by raised ground, a word's colour, One Culling, burning).
extends RefCounted

static var MOUNTAIN_SMALL_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/small_anew", "MOUNTAIN_SMALL_ANEW", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/small"
## (by the name of the figure the game draws them from today)
const WHO := {"rubbling": "rubbling", "rubbling4": "rubbling", "vulture": "vulture", "devil": "devil", "devil4": "devil", "wolf": "wolf", "wolf4": "wolf", "leech": "leech", "leech4": "leech"}
const LOOKS := 3
const FPS := 30.0
## (held shorter than this and not thrown, it is only struck: it does not go over)
const OVER := 0.6
static var _info = null


## The colours of `who` in its look `n`, on the sprite that shows it (dunefolk/ink.gd). (One tinted by a word, or cut off by a block before it, has a
## copy of its own: put right here.)
static func ink(S: Sprite2D, who: String, n: int) -> void:
	var key := "small_%s_%d" % [who, n]
	var own: ShaderMaterial = Ink.ink(DIR, key, "pal_%s_%d" % [who, n])
	if S.material == null or not S.material.has_meta("figure") or S.material.get_meta("figure") != key or (S.material != own and not S.material.has_meta("cut")):
		S.material = own
	elif S.material.has_meta("cut"):
		S.material.set_shader_parameter("tint", Color(0, 0, 0, 0))


static func figure(mgr, baked: Script, name: String, who: String):
	var key := "small_" + who
	if not mgr._figures.has(key):
		if _info == null:
			_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
		var fig = baked.new(DIR, key, _info, false, true)
		fig.name = name
		fig.set_meta("small", who)
		mgr._figures[key] = fig
	return mgr._figures[key]


## One just made (monster.gd setup). The figure keeps the old one's NAME, so that whatever asks a monster's figure by name has the answer it always had.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("small") or not WHO.has(str(m.art.name)) or preload("res://scripts/hold_list.gd").held(str(m.kind)):
		return
	var who: String = WHO[str(m.art.name)]
	if str(m.kind) != who:
		return
	# (floor 9 as an old wood in autumn has its wolf painted anew: src/art/wood_wolf.ts)
	if who == "wolf" and preload("res://scripts/places_anew.gd").AUTUMN_WOOD:
		who = "woodwolf"
	m.art = figure(m.mgr, m.art.get_script(), m.art.name, who)
	m.set_meta("small", {"who": who, "look": absi(hash(m.id)) % LOOKS, "off": float(absi(hash(m.id * 7 + 3)) % 100) / 100.0, "slept": false, "woke": -1.0, "held": 0.0, "left": 0.0, "down": "", "clock": 0.0})


## What is shown of it now: `own` as its rules have it, or a list of these.
static func shown(m, own: Dictionary) -> Dictionary:
	var S: Sprite2D = m._sprite
	if not m.art.has_meta("small") or not m.has_meta("small"):
		return own
	var d: Dictionary = m.get_meta("small")
	ink(S, d["who"], d["look"])
	# (its twister stands taller than the hero: while he is in it, it thins, so that he is never lost)
	if m.kind == "devil":
		var hides: bool = not m.dead and m._list == "attack" and m._anim_t > 0.8 and m._anim_t < 5.0 and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 2.0
		S.modulate.a = move_toward(S.modulate.a, 0.5 if hides else 1.0, 0.06)
	if m.dead:
		# (what has fallen is two tones darker and colder within the second: never taken for what stands)
		var k: Color = Color.WHITE.lerp(Color(0.68, 0.68, 0.78), clampf((m._dead_for - 0.7) / 0.5, 0.0, 1.0))
		S.modulate = Color(k.r, k.g, k.b, S.modulate.a)
		return own
	if m.frozen_t > 0.0 or m.state == "rise":
		return own
	var now: float = Time.get_ticks_msec() / 1000.0 if m.mgr.perils == null else float(m.mgr.perils._clock)
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "sleep", "i": int(now * m.art.fps("sleep") + float(d["off"]) * 8.0) % m.art.count(0, "sleep")} if m.art.has("sleep") else own
	if d["slept"]:
		d["slept"] = false
		d["woke"] = now
	# HELD: over on its back if it was thrown or it is for long, and up again just as it is let go; struck, if it is short
	var left := maxf(m.stun_t, m.stagger_t)
	if not m.thrown.is_empty():
		left = maxf(left, float(m.thrown["t"]))
	if left > 0.0 and own.is_empty():
		if float(d["held"]) <= 0.0:
			d["down"] = "down" if (left >= OVER or (not m.thrown.is_empty() and m.stun_t > 0.0)) and m._lift < 9.0 else "reel"
		d["held"] = float(d["held"]) + (maxf(0.0, float(d["left"]) - left) if float(d["held"]) > 0.0 else 0.001)
		d["left"] = left
		var list: String = d["down"]
		var n: int = m.art.count(0, list)
		var up := 12 if list == "down" else 5
		return {"list": list, "i": n - 1 - int(left * FPS) if left * FPS < up else mini(int(float(d["held"]) * FPS), n - 1 - up)}
	d["held"] = 0.0
	# (it wakes up out of its sleep as it comes: half as fast again, a blow or a flinch goes before it)
	if float(d["woke"]) >= 0.0 and m.art.has("wake"):
		var i := int((now - float(d["woke"])) * FPS * 1.4)
		if i < m.art.count(0, "wake") and m._list in ["idle", "walk"] and own.is_empty():
			return {"list": "wake", "i": i}
		d["woke"] = -1.0
	return own
