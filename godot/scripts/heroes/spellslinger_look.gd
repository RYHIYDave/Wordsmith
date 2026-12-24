## THE SPELLSLINGER'S STAND-IN LOOK (six_look.gd): his bolts, the ring as the wands snap full, six small lights in the band of his hat.
extends "res://scripts/heroes/six_look.gd"


func told(e: Dictionary, fx) -> void:
	match str(e["t"]):
		"ssNova":
			burst(fx, e, 14)
		"ssReload", "ssFan":
			fx.spray(e["x"], e["y"], 6, cols(), 1.6, 50.0, 14.0)
		"ssStop":
			fx.ring(e["x"], e["y"], 0.8, 0.3, cols(), false)


func aim_more() -> void:
	if kit.holding():
		ring_on(self, kit.h.world, float(kit.N["reach"]), Color(CYAN[1], 0.4))


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in of:
		var a := lerpf(PI * 0.94, PI * 0.06, i / float(maxi(1, of - 1)))
		piece(c, f + Vector2(cos(a) * 19.0, -70.0 + sin(a) * 6.0), [[-3, 0], [0, -4], [3, 0], [0, 4]], CYAN[0] if i < n else Color(IRON[1], 0.9))
