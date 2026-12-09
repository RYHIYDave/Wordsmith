## FLOOR 2'S WALL CLIMBERS' MARKS ON THE FLOOR (climber.gd lays them; perils.gd's marks of kind "a1", stepped and drawn through
## act1/marks.gd OWN by the first word of their names):
##   climber:drop  THE PINK MARK where it will land: the game's warning ring (perils.gd _sweep_ring), the enemy's pink burning to
##                 gold, laid as it turns to the drop and gone as it strikes the ground (or falls, or goes back to its perch).
##                 Its `hit`: how long from its laying to the landing; `r` how far round it strikes.
##   climber:dust  THE DUST OF ITS HARD LANDING: Art's film of its own (assets/climber/dust.*, art/wall_cultist.ts landingDust),
##                 played from the moment it strikes the ground, over what stands round it.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const DUST_TEX := "res://assets/climber/dust.png"
const DUST_META := "res://assets/climber/dust.json"

static var _dust_tex: Texture2D = null
static var _dust := {}


static func _dust_ready() -> bool:
	if _dust.is_empty():
		var d = JSON.parse_string(FileAccess.get_file_as_string(DUST_META)) if FileAccess.file_exists(DUST_META) else null
		_dust = d if d is Dictionary else {"frames": 0}
		_dust_tex = load(DUST_TEX) if ResourceLoader.exists(DUST_TEX) else null
	return _dust_tex != null and int(_dust.get("frames", 0)) > 0


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	var src = p.get("src")
	match str(p["a1"]):
		"climber:drop":
			# (it lies while its climber means to land there)
			return src != null and is_instance_valid(src) and not src.dead and src.h2 != null and int(src.h2.a1.get("mark", 0)) == 1
		"climber:dust":
			if not _dust_ready():
				return false
			return float(p["t"]) < float(_dust["frames"]) / float(_dust["fps"])
	return false


static func stands(_P, _p: Dictionary) -> void:
	pass


static func draw(P, p: Dictionary) -> void:
	if str(p["a1"]) != "climber:drop":
		return
	var k := clampf(float(p["t"]) / maxf(0.05, float(p["hit"])), 0.0, 1.0)
	P._sweep_ring(float(p["x"]), float(p["y"]), float(p.get("r", 0.9)), 0.35 + 0.65 * k, P._clock)


static func air(_P, c: CanvasItem, p: Dictionary) -> void:
	if str(p["a1"]) != "climber:dust" or not _dust_ready():
		return
	var i := int(float(p["t"]) * float(_dust["fps"]))
	if i < 0 or i >= int(_dust["frames"]):
		return
	var w := float(_dust["w"])
	var h := float(_dust["h"])
	var s := float(_dust.get("scale", 1.0))
	var at := Iso.to_screen(float(p["x"]), float(p["y"])) - Vector2(float(_dust["ax"]), float(_dust["ay"])) * s
	c.draw_texture_rect_region(_dust_tex, Rect2(at, Vector2(w, h) * s), Rect2(i * w, 0.0, w, h))


static func spots(_P, _p: Dictionary) -> void:
	pass
