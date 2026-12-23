## THE MOSS CRAB: a cushion of moss like twenty others he has walked past, till he is beside it. It gets up on six legs. SHUT, its back is hard (a
## quarter of a blow gets through, and rings); to strike it must open: the whole cushion swings up, and there it is raw.
extends "res://scripts/jungle/folk.gd"

const SPEED := 2.2
const REACH := 1.75
## (the strike, seconds: it opens; its blow falls; it shuts again)
const OPENS := 0.14
const FALLS := 0.42
## (the fall itself: two pictures of the game's thirty)
const GOES := 2.0 / 30.0
const SHUTS := 0.72
const SLOW_IN := 0.62


func _init() -> void:
	kind = "crab"
	clip = "shut"


func begin(m) -> void:
	look(m.face, 0.0)


func head() -> float:
	return 32.0


func notice() -> float:
	return 2.7


func wakes_alone() -> bool:
	return true


func open() -> bool:
	return act == "strike" and at > OPENS and at < SHUTS + SLOW_IN * 0.4


func takes(m) -> float:
	if open() or m.stun_t > 0.0 or m.stagger_t > 0.0:
		return 1.5
	if m.state != "sleep":
		S.sfx.play("atkShield", -11.0)
	return 0.25


func acts(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	if clip == "shut" and act == "":
		begin_act(m, "rise", "rise")
		S.sfx.play("bug_aggro", -8.0)
		S.sfx.play("step_earth", -2.0)
		S.leaves(m.world, 9)
		return
	match act:
		"rise":
			look(to)
			if at > 0.42:
				end_act(m, 0.15)
			return
		"strike":
			# (the opening held a breath longer than it was painted: the sign)
			ct = (at / (FALLS - GOES) * 4.0 if at < FALLS - GOES else (4.0 + (at - FALLS + GOES) / GOES * 2.0 if at < FALLS else 6.01 + (at - FALLS) * 9.0)) / 15.0 if at < SHUTS else (9.0 + (at - SHUTS) / SLOW_IN * 1.9) / 15.0
			if at < FALLS * 0.7:
				look(to)
			if at >= FALLS and at - dt < FALLS:
				S.sfx.play("scraper_claw", -6.0)
				go(m, way, 0.35 / maxf(dt, 0.001), dt)
				var h: Vector2 = hero.world - m.world
				if hero.alive and h.length() < REACH and absf(way.angle_to(h)) < 0.75:
					m.harm_hero(hero, m._roll())
					hero.knock(way, 0.4)
				else:
					dust(m.world + way * 1.3, 6)
			if at > SHUTS + SLOW_IN:
				S.sfx.play("break_bone", -16.0)
				end_act(m, randf_range(1.1, 1.8))
			return
	if not hero.alive:
		play("walk")
		return
	if d < REACH - 0.25 and cd <= 0.0 and S.turn(m, FALLS):
		look(to, 0.0)
		begin_act(m, "strike", "strike")
		S.sfx.play("atkLeech", -8.0)
		return
	var v := to_him(m, hero)
	if d < 1.25:
		v = to.normalized().rotated(PI * 0.5 * (1.0 if n % 2 == 0 else -1.0))
	go(m, v, SPEED if d > 1.25 else SPEED * 0.5, dt)
	look(to if d < 2.0 else v)
	play("walk")


func died(m) -> void:
	S.sfx.play("break_bone", -4.0)
	S.sfx.play("bug_death", -9.0)
	S.leaves(m.world, 14)
	play("die", true)
	S.flung(m, (m.world - S.hero.world).normalized() * 0.5, 0.36)
