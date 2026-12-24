## THE VAULT'S KEY as the Turnkey painted anew leaves it (turnkey_anew.gd vault_key): his great key's shape, small and bright, lying before his heap; now and then a light
## runs over it from its ring to its bit. Taken as ever (keybearers.gd TempleKey); only its picture is another.
extends "res://scripts/keybearers.gd".TempleKey

const New := preload("res://scripts/turnkey_anew.gd")
const EVERY := 1.9
const RUN := 0.28


func _draw() -> void:
	var on := _on_floor()
	var lift: float = mgr.map.lift_at(on.x, on.y) if is_instance_valid(mgr) and mgr.map != null else 0.0
	var K: Dictionary = New.fx()["key"]
	var u := fmod(t, EVERY) / RUN
	var i := 1 + int(u * (int(K["n"]) - 1)) if u < 1.0 else 0
	var size := Vector2(K["w"], K["h"])
	var foot := Vector2(0.0, -lift)
	draw_colored_polygon(_oval(foot + Vector2(0, 1), 21.0, 5.0), Color(0.02, 0.01, 0.06, 0.35))
	draw_texture_rect_region(New._pic("vaultkey_anew"), Rect2((foot - Vector2(K["ax"], K["ay"])).round(), size), Rect2(i * size.x, 0, size.x, size.y))
