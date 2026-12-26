## THE GIANT CENTIPEDE'S PICTURES AND WHAT GOES WITH THEM (src/art/jungle_centipede.ts, its moves src/art/troll_way_clips.ts, baked by tools/troll_way_beasts_bake.ts centipede), for the one in a
## crowd (centipede.gd) and the floors' own (act1/crawler.gd): one creature everywhere, its colours by the place.
extends RefCounted

const Folk := preload("res://scripts/junglefolk/folk.gd")
const Shadows := preload("res://scripts/shadows.gd")
const Iso := preload("res://scripts/iso.gd")
const DRAWN := "jungle_centipede"
const FPS := 30.0
## (one round of its legs carries it so far, tiles, in sixteen pictures: its feet stay where they are set down)
const ROUND := 0.984
const STEPS := 16
## (its pincers are in the ground at the sixteenth picture of its bite, so far before its feet)
const BITES := 16.0 / FPS
const BITES_AT := 1.45
## (one that lies, against one that stands; how dark its shade is)
const COLD := Color(0.8, 0.83, 0.92)
const DARK := 0.46


static func figure():
	var F = Folk.figure(DRAWN)
	F.set_meta("ink_by_place", true)
	return F


static func lists_of() -> Dictionary:
	return Folk.info()[DRAWN]


## Which way its pictures look when it faces `f` (baked_figure.gd frame: toward the eye and right, away and right, toward and left, away and left).
static func axis(f: Vector2) -> Vector2:
	return [Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, 0)][(1 if f.x + f.y < -0.2 else 0) + (2 if f.x - f.y < 0.0 else 0)]


## How high its head is over its foot now, game pixels: by the picture it is in, gently from one to the next (its little red bar goes with it).
static func top(m) -> float:
	var H: Dictionary = lists_of()["hand"]
	var now := 58.0
	if H.has(m._list):
		var L: Array = H[m._list][int(m.art.side_of(m.face.x, m.face.y)[0])]
		var i := int(m._anim_t * FPS)
		now = -float(L[posmod(i, L.size()) if m._list in ["idle", "walk"] else clampi(i, 0, L.size() - 1)][1]) / 2.0 * m.look
	var f := Engine.get_process_frames()
	var was: Array = m.get_meta(&"head_was", [now, f])
	if int(was[1]) != f:
		was = [now if f > int(was[1]) + 8 else lerpf(float(was[0]), now, 0.4), f]
	m.set_meta(&"head_was", was)
	return float(was[0]) + 4.0


## A soft shade under all of picture `f`, where it lies on the floor.
static func shade(f: Dictionary, look: float) -> Sprite2D:
	var S := Sprite2D.new()
	var t := AtlasTexture.new()
	t.atlas = Shadows.sheet()
	t.region = Shadows.BLOT
	S.texture = t
	var k: float = float(f["scale"]) * look
	var size: Vector2 = f["tex"].region.size * k
	# (all of it lies on the floor: its shade a little wider than it, and lower by half its height)
	S.scale = Vector2(size.x * 1.45, size.y * 1.35) / 64.0
	S.position = Vector2(f["offset"]) * k + size * 0.5 + Vector2(2.0, 5.0)
	S.self_modulate = Color(1, 1, 1, DARK)
	S.set_meta(&"dark", DARK)
	return S


## ITS COLOURS WHERE IT STANDS (the owner's pick, 26 Dec 2026): in the trolls' jungle black-green, orange and red; on the mountain, and wherever else, BLUE AND YELLOW, the same pictures read through another
## list (centipede-mountain.png: tools/jungle_centipede_colours.py). Whatever shows a picture of it asks here: monster.gd by act1/crawler.gd, a crowd's and its fallen by crowd_looks.gd, one coming up out of a
## rift by act1/holds.gd.
static func colours(mgr) -> ShaderMaterial:
	var jungle: ShaderMaterial = Folk.ink()
	return jungle if Folk.the_way(mgr) != null else Folk.Ink.ink(Folk.DIR, "centipede_mountain", "centipede-mountain")


## Its colours on the sprite that shows it.
static func ink(m) -> void:
	if m._sprite.material == null or not m._sprite.material.has_meta("figure"):
		m._sprite.material = colours(m.mgr)


## THE PINCERS GO INTO THE GROUND at `at`: chips of stone and dust; and as it tears them out, a few more.
static func breaks(m, at: Vector2, n: int, high: float) -> void:
	m.mgr.perils.list.append({"kind": "a1", "a1": "jungle:stones", "x": at.x, "y": at.y, "fx": m.face.x, "fy": m.face.y, "t": 0.0, "hit": 0.0, "dur": 2.2, "dmg": 0.0, "done": 0,
		"a": float(n), "b": randf() * 100.0, "c": high, "d": 0.0, "hand": 1, "src": m, "by": m.blow(), "fig": m.art})
	if m.mgr.fx != null:
		m.mgr.fx.smoke(at.x, at.y, 0.3, 3 if n > 3 else 2)


## Where the picture's pincers are, `far` tiles before it.
static func jaws(m, far := BITES_AT) -> Vector2:
	return m.world + axis(m.face) * far * m.look


## ITS SOUNDS (cen_<what>: rear, bite, out, hurt, die, comes; none while it runs). In a crowd at most three of them at once, the bite before the others; from the second rearing on 3 dB softer.
const LONG := {"rear": 0.4, "bite": 0.5, "out": 0.4, "hurt": 0.2, "die": 1.05, "comes": 0.55}
static var _heard: Array = []
static var _last := {}


static func voice(m, what: String) -> void:
	if not m.seen and m.rabble:
		return
	var now := Time.get_ticks_msec() / 1000.0
	_heard = _heard.filter(func(q): return float(q[0]) > now)
	if now - float(_last.get(what, -9.0)) < 0.06 or (_heard.size() >= 3 and what != "bite"):
		return
	_last[what] = now
	var vol := 0.71 if what == "rear" and _heard.any(func(q): return q[1] == "rear") else 1.0
	_heard.append([now + float(LONG[what]), what])
	Folk.voice(m, "cen_" + what, vol, 0.0)
