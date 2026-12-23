## ONE OF THE OTHER SIDE, to whoever goes for it: it answers as the hero does to a monster's rules (where he is, whether he lives, struck, thrown, held), so that
## a kind's own rules are the same against him and against each other (logcamp.gd aim).
extends RefCounted

var S
var m
## (how long before it looks again whether another is nearer)
var until := 0.0
var max_life: float:
	get: return m.max_life
var life: float:
	get: return m.life
var world: Vector2:
	get: return m.world if is_instance_valid(m) else Vector2.ZERO
var alive: bool:
	get: return is_instance_valid(m) and not m.dead


func _init(s, m_) -> void:
	S = s
	m = m_


func hurt_by(raw: float, _el := "phys", _words: Array = [], _half := {}, src = null, _from := Vector2.INF, _bare := false) -> void:
	S.between(src, m, raw * 0.75)


func hurt(raw: float, _r := false) -> void:
	S.between(null, m, raw)


func knock(way: Vector2, dist: float) -> void:
	S.shove(m, way * dist * 0.8)


func kick(_amount: float) -> void:
	pass


func chill(secs: float, _by: float) -> void:
	S.hold(m, secs)
