## THE LITTLE RED BARS OF A CROWD (monster.gd RED_BARS; rabble.gd): over the head of each of the rabble that is hurt and still stands, all of them ONE node's one drawing, over the dark as every other
## bar is; as wide and as red as theirs (monster.gd _draw_over). Nobody hurt: nothing is drawn, and nothing asked but who is.
extends Node2D

const Mon := preload("res://scripts/monster.gd")
var mgr
## (how many it drew last: what is on the screen till it draws again)
var drawn := 0
## (what the last drawing took, milliseconds: check_red_bars.gd)
var took := 0.0


static func over(monsters) -> void:
	if not Mon.RED_BARS or monsters.stands == null:
		return
	var B = new()
	B.name = "CrowdBars"
	B.mgr = monsters
	B.z_index = 60
	# (after they have all gone their step)
	B.process_priority = 50
	monsters.stands.add_child(B)


func _process(_dt: float) -> void:
	if drawn > 0:
		queue_redraw()
		return
	for m in mgr.list:
		if is_instance_valid(m) and m.rabble and _shows(m):
			queue_redraw()
			return


static func _shows(m) -> bool:
	return m.life < m.max_life - 0.01 and m.life > 0.0 and not m.dead and m.seen and m.state != "rise" and m._sprite.visible and m._sprite.texture != null


func _draw() -> void:
	drawn = 0
	var t0 := Time.get_ticks_usec()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var w: float = Mon.BAR_WIDE[0]
	for m in mgr.list:
		if not is_instance_valid(m) or not m.rabble or not _shows(m):
			continue
		drawn += 1
		var at: Vector2 = (m.position + m._sprite.position) / 2.0
		var x := roundf(at.x) - w / 2.0
		var y := roundf(at.y - m._head() - 5.0)
		draw_rect(Rect2(x - 1.0, y - 1.0, w + 2.0, 4.0), Mon.INK)
		draw_rect(Rect2(x, y, w, 2.0), Mon.BL1)
		draw_rect(Rect2(x, y, maxf(1.0, roundf(w * m.life / m.max_life)), 2.0), Mon.BL4)
	took = (Time.get_ticks_usec() - t0) / 1000.0
