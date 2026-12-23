## THE VINE SPIRIT: a bush, till somebody is near. It hauls itself along the ground hand over hand; its lash comes over from behind and along the ground, closes on a leg and
## holds. Any blow opens it. Fire: it burns well, and dies black. A blade: it falls apart into its leaves, and one creeper of it crawls away.
extends "res://scripts/jungle/camp_folk.gd"

const SPEED := 2.3
const REACH := 2.1
const HOLDS := 1.5
var bush := false


func _init() -> void:
	kind = "vine"
	clip = "idle"
	run_clip = "crawl"
	walk_clip = "crawl"


func begin(m) -> void:
	# (some never look up)
	deaf = n % 3 == 0
	look(m.face, 0.0)
	ct = (n % 6) * 0.2
	if m.state == "sleep":
		bush = true
		play("bush")


func head() -> float:
	return 30.0 if bush else 72.0


func lies() -> float:
	return 3.6


func notice() -> float:
	return 3.1


func takes(m) -> float:
	super(m)
	if act == "hold":
		broken(m)
		act = ""
		m.state = "chase"
	if m.burn_t > 0.0 or m.hell_t > 0.0:
		return 1.6
	return 1.0


func broken(m) -> void:
	super(m)
	play("reel", true)
	up_ = 0.28


func acts(m, dt: float, who) -> void:
	var to: Vector2 = who.world - m.world
	var d := to.length()
	if bush:
		bush = false
		up_ = 0.62
		look(to, 0.0)
		play("rise", true)
		say("nettle", -3.0)
		S.leaves(m.world, 9)
	match act:
		"lash":
			by_table("lash", at)
			var lands := float(table("lash")["lands"])
			if at < 0.55:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			step_in(m, "lash", dt)
			if now(lands - 2.0 / 30.0, dt):
				say("whirl", -6.0)
			if now(lands, dt):
				if who.alive and in_front(m, who.world, REACH + 0.1, 0.34 if d > 1.2 else 0.7):
					m.harm_hero(who, m._roll())
					say("princess_vine", -4.0)
					who.kick(2.6)
					begin_act(m, "hold", "hold")
					return
				S.landed(m.world + way * 1.8, 6)
				say("rake", -9.0)
			if at >= ends("lash"):
				end_act(m, randf_range(1.0, 1.7))
			return
		"hold":
			if not who.alive or at > HOLDS or d > REACH + 1.0:
				end_act(m, randf_range(1.5, 2.3))
				return
			look(to, 0.5)
			who.chill(0.12, 0.65)
			# (it draws him in, a little at a time)
			if now(0.5, dt) or now(1.0, dt):
				who.knock(-to.normalized(), minf(0.45, maxf(0.0, d - 1.2)))
				m.harm_hero(who, m._roll() * 0.25)
				say("princess_vine", -11.0)
			return
	up_ -= dt
	if up_ > 0.0:
		return
	if not who.alive:
		play("idle")
		return
	if cd <= 0.0 and d < REACH - 0.05 and S.turn(m, 0.77):
		look(to, 0.0)
		way = to.normalized()
		begin_act(m, "lash", "lash")
		return
	var v := to_him(m, who)
	if d < REACH - 0.45:
		play("idle")
	else:
		# (it goes in hauls: fast as the lash draws, then slower)
		go(m, v, SPEED * (0.55 + 0.9 * absf(sin(ct * 11.0 / 8.0 * TAU))), dt)
		play("crawl")
	look(to if d < 3.0 else v)


func died(m) -> void:
	S._foes.erase(m)
	if m.burn_t > 0.0 or m.hell_t > 0.0:
		play("burn", true)
		say("fire", -5.0)
		return
	play("cut", true)
	say("nettle", -2.0)
	say("ink_death", -14.0)
	S.leaves(m.world, 26)
	var away: Vector2 = Iso.to_world(Vector2(-1, -0.25)).normalized()
	S.crawler(m.world + away * 0.5, int(roundf(side_of(away))) % 8)
