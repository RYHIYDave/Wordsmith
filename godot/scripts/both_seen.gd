## BOTH ARE IN THE PICTURE (the owner's word of 25 Dec 2026 on a boss fought from far): a hero who keeps his distance, and the one he fights at the other end of it. The picture leans
## toward them, only as far as it must, and goes back a little (never under LEAST) if they would not fit in it whole; once they are near each other again it is as ever.
## Asked for each frame by a fight's own rules: BothSeen.step(hero, [who], ...). A hero who fights up close never sets it off.
extends RefCounted

const LEAST := 0.9
## (it sets in with the nearest of them so many tiles off, and lets go when he is so near again)
const FROM := 4.4
const TILL := 3.6
## (how far a figure reaches round its feet, dots: left and right, up, down; and so much air to the glass's edge: the buttons lie at its foot)
const HIM := [44.0, 96.0, 20.0]
const AIR := 26.0


## `foes`: those to be seen; `box`: how far each reaches round its feet, as HIM.
static func step(hero, foes: Array, box := [110.0, 130.0, 34.0]) -> void:
	if hero == null or not hero.alive or hero.scene_on or foes.is_empty():
		return
	var near := INF
	for m in foes:
		near = minf(near, hero.world.distance_to(m.world))
	var was: bool = hero.get_meta("both_seen", false)
	var on: bool = near > (TILL if was else FROM)
	hero.set_meta("both_seen", on)
	if not on:
		return
	var r := Rect2(hero.position - Vector2(HIM[0], HIM[1]), Vector2(HIM[0] * 2.0, HIM[1] + HIM[2]))
	for m in foes:
		r = r.merge(Rect2(m.position - Vector2(box[0], box[1]), Vector2(box[0] * 2.0, box[1] + box[2])))
	r = r.grow(AIR)
	var glass: Vector2 = hero.get_viewport_rect().size
	var zoom := clampf(minf(glass.x / r.size.x, glass.y / r.size.y), LEAST, 1.0)
	var see := glass / zoom
	# (where the camera would look by itself; and no further from there than that all of it is in the picture)
	var c: Vector2 = hero.position + Vector2(0, -24)
	var to := c
	for i in 2:
		if r.size[i] >= see[i]:
			to[i] = r.get_center()[i]
		else:
			to[i] = clampf(c[i], r.end[i] - see[i] * 0.5, r.position[i] + see[i] * 0.5)
	# (never the hero himself out of it)
	to.x = clampf(to.x, hero.position.x - see.x * 0.5 + HIM[0] + AIR, hero.position.x + see.x * 0.5 - HIM[0] - AIR)
	to.y = clampf(to.y, hero.position.y - see.y * 0.5 + HIM[2] + AIR, hero.position.y + see.y * 0.5 - HIM[1] - AIR)
	hero.look_pace = 3.0
	hero.look_want = to - c + Vector2(0.01, 0)
	hero.look_zoom_want = zoom
