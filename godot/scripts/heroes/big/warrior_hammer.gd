## THE WARRIOR'S BIG MOVE, THE WARHAMMER'S: THE BULL RUSH, a channel (aimed_move.gd; his words, 13 Dec 2026: “It doesn't charge, it's just keeps going as long as you hold it, but
## the turn radius is kinda hard to control.  Really good in a hallway, not great in a big open room.”). Head down he runs, 6.5 tiles a second, for as long as he is
## held (5 s at most); the thumb steers him, but only round a wide circle. Whoever is in the way is struck for 40% of his tap and carried along before him, seven at
## most, each struck again for 25% every half second. Lifted, he stops and throws them on: 100%. Into a wall, he stops dead and they are crushed on it: 160%, and stunned.
## Let go at once, he still runs two tiles (`least`): before, a short swipe and hold was over before he had set off (`off`), its mana and its wait spent for nothing.
##   TWIN: whom he strikes is struck twice, each at its share; OF ECHOES the last blow comes again, weaker.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "BULL RUSH", "verb": "CHARGE", "icon": "leap", "hit": 1.0,
	"text": "Swipe and hold: run head down for up to 5 seconds. Every enemy in your way takes 40% of your TAP's damage and is carried along, up to 7. You turn only in a wide circle. Let go: the carried enemies are thrown ahead for 100%. Run into a wall: the carried enemies are crushed for 160% and stunned for 1.2 seconds. Does not carry or stun Bosses.",
	"kind": "channel", "least": 0.5, "longest": 5.0, "mark": "line", "reach": 3.5, "turn": 1.7, "still": 0.35, "braced": true, "mana": 14.0, "cast": "leap",
	"pics": {"big_in": {"list": 124}, "big_on": {"list": 39, "from": 3, "to": 10}, "big_end": {"list": 45}},
	"sound_in": ["lunge_charge", -6.0],
	"leaves": ["him", 1.0],
}
## (his painted moves: painted_moves.gd, warrior/BAKED.md)
const PAINTED := {"pics": {}}
const N := {"speed": 6.5, "off": 0.2, "hit": 0.4, "again": 0.25, "every": 0.5, "stop": 1.0, "wall": 1.6, "stun": 1.2, "throw": 2.2, "most": 7, "reach": 0.95}

## (whom he pushes before him; whom he has struck, and when last: {id: seconds in})
var carried: Array = []
var struck := {}
var _crashed := false
var _stuck := 0.0
var _step_t := 0.0


func began() -> void:
	carried = []
	struck = {}
	_crashed = false
	_stuck = 0.0


func pour(dt: float) -> void:
	if t < float(N["off"]):
		return
	var was: Vector2 = h.world
	var go_ := float(N["speed"]) * dt
	h._slide(h.face * go_)
	# (a wall met head on: he comes on less than a third of what he runs, for a moment; along one he slides on)
	_stuck = _stuck + dt if (h.world - was).dot(h.face) < go_ * 0.35 else 0.0
	ghost()
	_step_t -= dt
	if _step_t <= 0.0:
		_step_t = 0.14
		h.sfx.play(h.step_sound(), -3.0)
		h.kick(1.2)
		stones(h.world - h.face * 0.3, 1, -h.face * 0.6, 60.0, 5.0)
	for m in foes():
		if (m.world - h.world).dot(h.face) > -0.2 and m.world.distance_to(h.world) <= float(N["reach"]) + m.r:
			var last: float = struck.get(m.id, -9.0)
			if t - last >= float(N["every"]):
				strike(m, float(N["hit"] if last < 0.0 else N["again"]), carried.size() > 3)
				if last < 0.0:
					h.sfx.play("heavyKick", -5.0)
					h._landed_on(2)
				struck[m.id] = t
			if not m.dead and not m.boss and not carried.has(m) and carried.size() < int(N["most"]):
				carried.append(m)
	_push()
	if _stuck > 0.06:
		_crashed = true
		over()


## Those he carries, side by side before him, where there is floor.
func _push() -> void:
	carried = carried.filter(func(m): return hittable(m))
	for i in carried.size():
		# (five abreast, the rest a step before them: he is seen behind them)
		var a := (float((i % 5 + 1) / 2) * (1.0 if i % 2 == 0 else -1.0)) * 0.5
		var at: Vector2 = h.world + h.face.rotated(a) * (1.15 + 0.35 * float(i / 5))
		if h.map.open_at(floori(at.x), floori(at.y)):
			carried[i].world = at


func ended(broken: bool) -> void:
	if broken:
		carried = []
		return
	var on: Vector2 = h.face
	var with := carried
	carried = []
	var k: float = N["wall"] if _crashed else N["stop"]
	var at: Vector2 = h.world + on * 0.8
	for m in with:
		strike(m, k)
		if m.dead:
			continue
		if _crashed:
			m.stun_for(float(N["stun"]), "", true)
		else:
			m.throw_from(m.world - on, float(N["throw"]))
			m.stagger_from(h.world)
			# (Bulldozer: stunned wherever he stops)
			if h.has("bulldozer"):
				m.stun_for(float(h.kit.W["bulldozer"]["stun"]), "", true)
	if not with.is_empty() or _crashed:
		h.sfx.play("slam", -3.0)
		h.kick(5.0 if _crashed else 3.0)
		shatter_floor(at, 1.0, on, 2 if _crashed else 1)
		if float(h.loadout.r(2)["echo"]) > 0.0:
			h.kit._after(0.4, func() -> void: blast(at, 1.4, k * float(h.loadout.r(2)["echo"]), on, 1))


var _was_way := Vector2.ZERO
var _lean := 0.0


## (painted: he leans into the turn he runs)
func picture(side: int) -> Array:
	if st != "hold" or not h.Painted.ON or h.painted.with("big_on_l") == null or t < 0.37:
		_was_way = h.face
		return super(side)
	_lean = lerpf(_lean, rad_to_deg(_was_way.angle_to(h.face)), 0.25)
	_was_way = h.face
	return pic("big_on" if absf(_lean) < 0.5 else ("big_on_r" if _lean > 0.0 else "big_on_l"), t - 0.37)
