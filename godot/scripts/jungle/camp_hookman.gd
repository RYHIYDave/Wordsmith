## THE HOOK MAN. THE CLAW: thrown round and out at the pole's full length; whoever it closes on is hauled in against his whole hanging weight, heels in the mud. THE POLE:
## for whoever is near, low and all the way round; it strikes everybody of the other side in its round.
extends "res://scripts/jungle/camp_folk.gd"

const SPEED := 2.1
const FAR := 2.75
const NEAR := 1.75


func _init() -> void:
	kind = "hookman"
	clip = "idle"


func begin(m) -> void:
	look(m.face, 0.0)
	ct = (n % 5) * 0.2


func head() -> float:
	return 78.0


func broken(m) -> void:
	super(m)
	play("reel", true)
	up_ = 0.3


func acts(m, dt: float, who) -> void:
	var to: Vector2 = who.world - m.world
	var d := to.length()
	match act:
		"grab":
			by_table("grab", at)
			var lands := float(table("grab")["lands"])
			if at < 0.56:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			step_in(m, "grab", dt)
			if now(lands - 2.0 / 30.0, dt):
				say("atkSpear", -2.0)
			if now(lands, dt):
				hit_ = who.alive and in_front(m, who.world, FAR + 0.15, 0.3 if d > 1.4 else 0.7)
				if hit_:
					m.harm_hero(who, m._roll() * 0.55)
					who.kick(3.0)
					say("hook", -1.0)
				else:
					say("arrowLand", -5.0)
					S.landed(m.world + way * 2.5, 7)
			if hit_ and at > lands and at < 1.2:
				who.chill(0.15, 0.6)
			if hit_ and now(1.06, dt) and who.alive:
				# (the pull is in his heels: they plough the mud)
				who.knock(-way, maxf(0.4, d - 1.1))
				say("chain_snap", -7.0)
				S.landed(m.world + way * 0.4, 9)
				S.landed(who.world, 7)
			if at >= (1.5 if hit_ else ends("grab")):
				end_act(m, 0.12 if hit_ else randf_range(1.1, 1.8))
			return
		"sweep":
			by_table("sweep", at)
			var lands := float(table("sweep")["lands"])
			if at < 0.5:
				look(to, 0.55)
				way = to.normalized() if d > 0.2 else way
			step_in(m, "sweep", dt)
			if now(lands - 2.0 / 30.0, dt):
				say("haymaker", -4.0)
			if now(lands, dt):
				var me: Vector2 = m.world
				var w := way
				var k: int = S.sweep(m, func(q: Vector2): return q.distance_to(me) < 2.35 and (q.distance_to(me) < 0.8 or absf(w.angle_to(q - me)) < 1.75), m._roll(), 1.1)
				if k > 0:
					say("heavyKick", -3.0)
				S.burst(m.world + way * 1.6, 9, [Color("#8e5636"), Color("#d8a262")], 90, 60, way)
			if at >= ends("sweep"):
				end_act(m, randf_range(1.2, 1.9))
			return
	up_ -= dt
	if up_ > 0.0:
		return
	if not who.alive:
		play("idle")
		return
	if cd <= 0.0 and d < FAR and S.turn(m, 0.87):
		look(to, 0.0)
		way = to.normalized()
		hit_ = false
		begin_act(m, "sweep" if d < NEAR else "grab", "sweep" if d < NEAR else "grab")
		return
	var v := to_him(m, who)
	if d < FAR - 0.5:
		play("idle")
	else:
		go(m, v, SPEED, dt)
		play("walk")
	look(to if d < 3.6 else v)


func died(m) -> void:
	super(m)
	say("troll_death", -9.0)
	say("break_wood", -12.0)
