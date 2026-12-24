## THE SILENCE OF A BOSS'S ENTRANCE, CHECKED (boss_cine.gd `no_sound`, Silence): `--only=silence --bosskind=crier --crierintro=1 --shots=<ABS dir>
## --phone=1266x585 --touch=1`. That every sound is cut in it and comes back whole at its end; and that it comes back whatever happens:
## THE SCENE CUT SHORT (the hero fallen in it), THE GAME PAUSED in the middle (and out again as it goes on), THE FLOOR LEFT, THE APP PUT AWAY and
## opened again. Each time the player's own levels read before and after. The last line: "SILENCE: N checks, M wrong".
extends RefCounted

const Cine := preload("res://scripts/boss_cine.gd")
const BUSES := ["Music", "Effects", "Voices"]
var n := 0
var bad := 0


func _say(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("SILENCE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (the gain laid on each bus by the silence, dB: 0 where there is none)
func _gains() -> Array:
	return BUSES.map(func(b):
		var i := AudioServer.get_bus_index(b)
		var g := 0.0
		for k in AudioServer.get_bus_effect_count(i):
			if AudioServer.get_bus_effect(i, k) is AudioEffectAmplify:
				g += AudioServer.get_bus_effect(i, k).volume_db
		return g)


func _levels() -> Array:
	return (["Master"] + BUSES).map(func(b): return [AudioServer.get_bus_volume_db(AudioServer.get_bus_index(b)), AudioServer.is_bus_mute(AudioServer.get_bus_index(b))])


func _cut() -> bool:
	return _gains().all(func(g): return g <= -79.0)


func _whole() -> bool:
	return _gains().all(func(g): return g == 0.0)


func run(M, hero, dir: String) -> void:
	Cine.BOSS_INTROS = true
	var kind: String = M._arg("bosskind")
	var S: Dictionary = Cine.spec_of(kind)["no_sound"]
	var C = preload("res://scripts/check_boss_intro.gd").new()
	C.M = M
	C.h = hero
	C.dir = dir
	C.film = true
	# (the player's own levels, not all full, to be found as they were)
	var AO = load("res://scripts/audio_opts.gd")
	AO.set_level("Music", 60)
	AO.set_level("Voices", 0)
	var mine := _levels()
	for case in ["through", "cut short", "paused", "the floor left", "the app put away"]:
		hero.alive = true
		await C._go_in(kind, case)
		C._rolling = false
		var c = Cine._on
		if c == null:
			_say(false, "%s: his entrance began" % case)
			continue
		while is_instance_valid(c) and c.t < float(S["from"]) - 0.1:
			await C._frames(1)
		var before := _whole()
		while is_instance_valid(c) and c.t < float(S["from"]) + 0.4:
			await C._frames(1)
		_say(before and _cut() and _levels() == mine, "%s: whole till %.2f s, then every bus cut %s; the player's own levels as they were" % [case, float(S["from"]), _gains()])
		if case == "through":
			while c.t < float(S["to"]) - 0.05:
				await C._frames(1)
			var still := _cut()
			await C._secs(0.2)
			var g := _gains()
			await C._secs(0.5)
			_say(still and float(g[1]) > float(g[0]) and _whole(), "through: silent to its end, the square's sounds back before the music (%s), then all of it whole %s" % [g, _gains()])
		elif case == "cut short":
			hero.life = 0.0
			hero.alive = false
			await C._secs(0.8)
			_say(_whole(), "cut short, the hero fallen: whole %s 0.8 s after" % [_gains()])
			var b = C._boss(kind)
			_say(hero.fling_pic.is_empty() and hero.scene_wind == 0.0 and b != null and str(b.art.name) == str(b.figure if "figure" in b else kind), "cut short: the hero's own pictures and wind again, and his fight's pictures on him (%s)" % (b.art.name if b != null else "gone"))
			hero.alive = true
			hero.life = hero.max_life
		elif case == "paused":
			M.get_tree().paused = true
			await C._frames(3)
			var at_once := _whole()
			M.get_tree().paused = false
			await C._frames(4)
			var again := _cut()
			while is_instance_valid(c) and c.t < float(S["to"]) + 0.6:
				await C._frames(1)
			_say(at_once and again and _whole(), "paused in the middle: whole at once %s; out again as it goes on %s; whole at its end %s" % [at_once, again, _gains()])
		elif case == "the floor left":
			await M.go_to("town", "up")
			await C._frames(3)
			_say(_whole(), "the floor left in the middle: whole %s" % [_gains()])
		else:
			M.get_tree().root.propagate_notification(Node.NOTIFICATION_APPLICATION_PAUSED)
			var away := _whole()
			await C._frames(3)
			away = away and _whole()
			M.get_tree().root.propagate_notification(Node.NOTIFICATION_APPLICATION_RESUMED)
			while is_instance_valid(c) and c.t < float(S["to"]) + 0.6:
				await C._frames(1)
			_say(away and _whole(), "the app put away: whole at once %s; opened again, the scene goes on, and whole at its end %s" % [away, _gains()])
		_say(_levels() == mine, "%s: the player's own levels as they were, %s" % [case, _levels()])
	print("SILENCE: %d checks, %d wrong" % [n, bad])
