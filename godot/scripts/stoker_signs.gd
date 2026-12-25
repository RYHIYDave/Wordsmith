## THE STOKER'S SHOVEL, SEEN FROM FAR (boss_signs.gd; its shade and the ember along it: stoker_anew_fx.gd): the plates it will hit give under its shade, one by one from his feet out, and
## his ember stands in the joints that open. As wide and as long as what it strikes (stoker_anew_rules.gd _slam). The blowout's embers are stoker_anew_fx.gd's own.
extends "res://scripts/boss_signs.gd"

var _plates: Works


func _ready() -> void:
	_plates = Works.new("res://scripts/signs_sag.gdshader")
	add_child(_plates)


func goes(_dt: float) -> void:
	var a = brain.act
	if m.dead or a == null or not str(a["list"]) in ["slam", "slamB"] or a.get("peril") == null or float(a["t"]) >= float(brain.HITS):
		_plates.gone()
		return
	var k := clampf(float(a["t"]) / float(brain.HITS), 0.0, 1.0)
	var f: Vector2 = a["way"]
	var B: Array = brain.table(a["list"])["blade"][21]
	var from := float(B[1]) - 1.05
	var to := float(B[2]) + float(brain.HERO_R) * 0.6
	var c: Vector2 = m.world + f * (from + to) * 0.5
	_plates.show_on(round_box(c, 2.6), {"c": c, "k": clampf(0.30 + 0.70 * k, 0.0, 1.0) * eased(0.0, 0.18, k), "side": 1.2, "bare": true, "deep_": 0.8, "ember": true, "clock": clock,
		"along_": Vector4(m.world.x, m.world.y, f.x, f.y), "glow": Vector4(0.5, 0.5 + (to - 0.4) * eased(0.0, 0.55, k), float(B[1]) - 0.1, k),
		"ext": Vector4(f.x, f.y, (to - from) * 0.5, float(brain.FLAT) + float(brain.HERO_R) * 0.6)})
