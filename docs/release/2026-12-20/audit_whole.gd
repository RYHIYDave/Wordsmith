extends "res://scripts/check_audit_looks.gd"

var keep := {}


func _cut(r: Rect2i, path: String) -> void:
	var f := path.get_file()
	if keep.has(f):
		await M._snap("/home/user/Wordsmith/docs/release/2026-12-20/" + keep[f])
		print("PIC SAVED ", keep[f])
	else:
		await RenderingServer.frame_post_draw
