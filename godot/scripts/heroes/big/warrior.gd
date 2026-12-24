## THE WARRIOR'S BIG MOVE, THE GREATSWORD'S: THE LUNGE, a charge (aimed.gd, aimed_move.gd; his words, 13 Dec 2026: “lunge for the warrior where you stand in
## place with the sword couched charging then shooting forward in a lunge”, “you can just called the sword one LUNGE”). His pictures:
## src/art/warrior_lunge2.ts, baked by tools/godot_bake_aimed.ts into assets/heroes/aimed-warrior.*.
##   THE COUCH (held): he plants his feet and couches the sword at his hip, its point along the aim; braced: nothing knocks him back.
##   THE DRIVE (let go): along the aim 3, 5 or 7 tiles by step (before the first, a stab of 2), in 0.25 s, untouchable, a wall stopping him short; every enemy on
##     his line run through once, for 150%, 250% or 400% of his tap (100% the stab); at full each is also thrown aside and Staggered. He skids to a stop.
##   TWIN: a cyan after-image down the same line just behind him, at half; OF ECHOES the line struck again a moment later, weaker.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "LUNGE", "icon": "leap",
	"kind": "charge", "mark": "line", "reach": [2.0, 3.0, 5.0, 7.0], "braced": true,
	"go": [0.15, 0.25, 0.25, 0.25], "still": 0.3, "safe": true, "mana": 14.0, "cast": "leap",
	"group": "aimed-warrior",
	"pics": {"big_in": {"list": 0}, "big_1": {"list": 1}, "big_go": {"list": 2}, "big_end": {"list": 3}},
	"sound_in": ["swing", -12.0], "sound_go": ["lunge", -4.0],
}
const N := {"dmg": [1.0, 1.5, 2.5, 4.0], "wide": 0.75, "twin": 0.5, "twin_after": 0.12, "echo_after": 0.35, "throw": 1.2}

var hit: Array = []
var last_from := Vector2.ZERO
var last_to := Vector2.ZERO


func go(n: int, at: Vector2) -> void:
	hit = []
	last_from = h.world
	last_to = at
	h.sfx.play("dodge", -4.0)
	h._shake = maxf(h._shake, 0.05 * float(n))


func going(_dt: float, k: float) -> void:
	var was: Vector2 = h.world
	# (quick from the first, easing only at its very end)
	h.world = last_from.lerp(last_to, 1.0 - pow(1.0 - k, 3.0))
	ghost()
	for m in along(was, h.world, float(N["wide"]), hit):
		strike(m, float(N["dmg"][last_step]), hit.size() > 1)
		if hit.size() == 1:
			h._landed_on(2)
		h.sfx.play("hit", -4.0)
		if last_step == 3 and not m.dead and not m.boss:
			var side := Vector2(-dir.y, dir.x)
			if (m.world - h.world).dot(side) < 0.0:
				side = -side
			m.throw_from(m.world - side, float(N["throw"]))
			m.stagger_from(h.world)


func landed(n: int) -> void:
	h.sfx.play("slam", -8.0)
	var a := last_from
	var b := last_to
	var r2: Dictionary = h.loadout.r(2)
	if int(r2["count"]) > 1:
		h._after(float(N["twin_after"]), func() -> void: _again(a, b, float(N["dmg"][n]) * float(N["twin"])))
	if float(r2["echo"]) > 0.0:
		h._after(float(N["echo_after"]), func() -> void: _again(a, b, float(N["dmg"][n]) * float(h.loadout.r(2)["echo"])))


## Down a line already run: every enemy on it struck once more, his after-images along it.
func _again(a: Vector2, b: Vector2, k: float) -> void:
	for i in 4:
		ghost_at(a.lerp(b, (i + 1) / 4.0))
	var on := along(a, b, float(N["wide"]), [])
	for i in on.size():
		strike(on[i], k, i > 0)
	if not on.is_empty():
		h.sfx.play("hit", -8.0)
