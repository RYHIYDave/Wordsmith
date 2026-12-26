## THE TROLL HUNTER: lean, long, quiet. THE STAB: he draws the spear back till he is all behind his hind foot, and is all out along the shaft: one long lane before him. THE NET: it goes round over
## his head three times, each quicker (that is the warning), and flies, wide and slow, to where one is going. Who is in it hangs there till he SWIPES himself free; the next stab hooks him, and he is hauled in.
## HIS NET TAKES WHOEVER IS UNDER IT, his own side too.
extends "res://scripts/junglefolk/folk.gd"

const GAIT := {"pace": 1.55, "cycle": 34.0 / 30.0, "setOff": 0.3, "halt": 0.3, "stopAt": 2.2, "slack": 0.7, "trueBack": true}
const ACTS := [
	{"id": "jungle:spear", "clip": "attack", "long": 42.0 / 30.0, "hit": 21.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 2.9},
	{"id": "jungle:net", "clip": "cast", "long": 56.0 / 30.0, "hit": 31.0 / 30.0, "dmg": 0.25, "cooldown": 7.0, "first": 0.8, "after": 0.35, "near": 1.8, "far": 7.0},
]
## (the lane of his stab: from, to before him, half as wide; he turns no more after)
const LANE := {"from": 0.2, "to": 3.15, "half": 0.5, "fixed": 14.0 / 30.0}
## (the net: in the air, how wide, how long it holds the hero, and one of his own)
const FLIES := 0.6
const WIDE := 1.2
const HOLDS := 1.8
const FOE_HOLDS := 2.2


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"lane": false}


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	# (one net in the air or on him at a time)
	return a["id"] != "jungle:net" or not m.mgr.perils.list.any(func(p): return str(p.get("a1", "")) in ["jungle:net", "jungle:netted"])


func start(m, a: Dictionary, _hero) -> void:
	if a["id"] == "jungle:net":
		voice(m, "jun_hun_net_whirl", 1.0, 0.3)
	a1["lane"] = false


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var hit: float = a["hit"]
	if a["id"] == "jungle:spear":
		if t1 < float(LANE["fixed"]):
			if hero.alive and hero.world.distance_to(m.world) > 0.1:
				m.face = turned(m.face, hero.world - m.world, 0.12)
		elif not a1["lane"]:
			a1["lane"] = true
			m.mgr.perils.lane(m, m.world + m.face * float(LANE["from"]), m.world + m.face * float(LANE["to"]), float(LANE["half"]), hit - t1)
		if crossed(t0, t1, hit - 0.13):
			voice(m, "jun_hun_spear", 1.0, 0.1)
		if crossed(t0, t1, hit):
			m.mgr.perils.drop(m, ["lane"])
			var rel: Vector2 = hero.world - m.world
			var on := rel.dot(m.face)
			var off := absf(rel.dot(Vector2(m.face.y, -m.face.x)))
			if on > -0.2 and on < float(LANE["to"]) + 0.25 and off < float(LANE["half"]) + 0.2:
				var held: bool = Marks.netted(m.mgr.perils) != null
				if hit_hero(m, hero, float(a["dmg"]), m.face, 0.0 if held else 0.45, 3.5) and held:
					# (it has a hook: whoever hangs in his net is hauled to him)
					voice(m, "jun_hun_hook", 1.0, 0.3)
					hero.knock(-m.face, clampf(on - 1.2, 0.0, 1.6))
		return
	if t1 < hit - 0.1 and hero.alive and hero.world.distance_to(m.world) > 0.1:
		m.face = turned(m.face, hero.world - m.world, 0.1)
	if crossed(t0, t1, hit - 0.2):
		voice(m, "jun_hun_net_throw", 1.0, 0.3)
	if crossed(t0, t1, hit):
		var at: Vector2 = hero.world + (going(hero) * FLIES * 0.7).limit_length(2.0)
		if at.distance_to(m.world) > 7.5:
			at = m.world + (at - m.world).normalized() * 7.5
		m.mgr.perils.warn(at.x, at.y, WIDE, FLIES, m._roll() * float(a["dmg"]), m)
		var from := Iso.to_screen(m.world.x, m.world.y) + Iso.to_screen(m.face.x, m.face.y) * 1.2 - Vector2(0, 58)
		peril(m, "jungle:net", at, {"dur": FLIES + 1.6, "hit": FLIES, "a": from.x, "b": from.y, "c": WIDE, "d": randf() * 100.0, "holds": HOLDS, "foes": FOE_HOLDS})


const Marks := preload("res://scripts/junglefolk/jungle_marks.gd")


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["warn", "lane"])


func died(m) -> void:
	m.mgr.perils.drop(m, ["lane"])
	voice(m, "jun_hun_die", 1.0, 0.3)


func rings(_m, _dmg: float, _crit: bool) -> void:
	pass
