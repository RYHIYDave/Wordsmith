## ENDLESS MODE OPENS, AND THE FOREMAN'S SLAB, HEARD, CHECKED (sfx.gd ENDLESS_SPLASH_SOUND; endless_splash.gd; act1/foreman.gd
## "prise"). `--only=endlesssplashsound --place=floor6`. The splash raised as main.gd endless_fanfare raises it, and the Quarry
## Foreman woken beside the hero to slam his slab; what the sound player started, by name and when, read back:
##   ON: `endless_splash` once, as the splash begins, and not again while it stands; `slab_quake` each time he prises a slab, 0.3 s
##   into it, and at no other time. OFF: neither, ever (the slab's old `quake`, which has no file, as before).
## ENDLESSSPLASHSOUND lines, and the last: `ENDLESSSPLASHSOUND: N checks, M wrong`.
extends RefCounted

const Sfx := preload("res://scripts/sfx.gd")

var M
var n := 0
var bad := 0
var _clock := 0.0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("ENDLESSSPLASHSOUND %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame
		_clock += M.get_process_delta_time()


func _count(name: String) -> int:
	return int(M.sfx.played.get(name, 0))


## The splash up for `secs` (as endless_fanfare lays it, the game held under it); how many times `endless_splash` started, and
## the splash's own clock at the first.
func _splash(secs: float) -> Array:
	var was := _count("endless_splash")
	var layer := CanvasLayer.new()
	layer.layer = 45
	var s := preload("res://scripts/endless_splash.gd").new()
	s.main = M
	s.sfx = M.sfx
	layer.add_child(s)
	M.add_child(layer)
	M.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	M.get_tree().paused = true
	var t := 0.0
	var first_at := -1.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if first_at < 0.0 and _count("endless_splash") > was:
			first_at = float(s.t)
	M.get_tree().paused = false
	M.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	layer.queue_free()
	await _frames(2)
	return [_count("endless_splash") - was, first_at]


## The Foreman beside him for `secs`: [prises begun (their times), slab_quake starts (their times), quake asked]
func _foreman(secs: float) -> Array:
	var f = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind == "foreman":
			f = o
	if f == null:
		return [[], [], 0]
	f.world = M.hero.world + Vector2(1.4, 0.0)
	M._monsters.wake(f)
	var prises: Array = []
	var quakes: Array = []
	var was_act = null
	var was_q := _count("slab_quake")
	var t := 0.0
	while t < secs and is_instance_valid(f) and not f.dead:
		M.hero.max_life = 1e9
		M.hero.life = M.hero.max_life
		if M.hero.world.distance_to(f.world) > 3.0:
			M.hero.world = f.world + Vector2(1.4, 0.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var a = f.h2.act if f.h2 != null else null
		if a != null and a is Dictionary and (was_act == null or was_act != a):
			var id := str(f.h2.acts()[int(a["i"])]["id"])
			if id == "foreman:prise" and float(a["t"]) < 0.2:
				prises.append(t - float(a["t"]))
		was_act = a
		var q := _count("slab_quake")
		if q > was_q:
			quakes.append(t)
			was_q = q
	return [prises, quakes, f]


func run(main, hero, _dir: String) -> void:
	M = main
	for k in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	M.loot.taught = true
	hero.unhurt = true
	await _frames(30)
	_line(M.sfx._takes_of("endless_splash").size() == 1 and M.sfx._takes_of("slab_quake").size() == 2,
		"the files: endless_splash (one take), slab_quake (two takes)")
	# OFF
	Sfx.set_splash_sound(false)
	var off := await _splash(3.5)
	_line(off[0] == 0, "OFF: the splash up 3.5 s, `endless_splash` started %d times (none wanted)" % off[0])
	var foff := await _foreman(14.0)
	_line(not (foff[0] as Array).is_empty() and (foff[1] as Array).is_empty(), "OFF: the Foreman prised %d slab(s), `slab_quake` started %d times (none wanted)" % [(foff[0] as Array).size(), (foff[1] as Array).size()])
	# ON
	Sfx.set_splash_sound(true)
	var on := await _splash(3.5)
	_line(on[0] == 1 and float(on[1]) >= 0.0 and float(on[1]) < 0.1, "ON: the splash up 3.5 s, `endless_splash` started %d time(s), the first at the splash's %.2f s (once, as it begins, wanted)" % [on[0], on[1]])
	var fon := await _foreman(40.0)
	var prises: Array = fon[0]
	var quakes: Array = fon[1]
	var matched := prises.size() >= 1 and quakes.size() == prises.size()
	var lags: Array = []
	if matched:
		for i in prises.size():
			var lag: float = float(quakes[i]) - float(prises[i])
			lags.append(snappedf(lag, 0.01))
			matched = matched and lag > 0.2 and lag < 0.45
	_line(matched, "ON: the Foreman prised %d slab(s), `slab_quake` started %d times, each %s s into its prise (0.3 wanted), at no other time" % [prises.size(), quakes.size(), lags])
	Sfx.set_splash_sound(false)
	print("ENDLESSSPLASHSOUND: %d checks, %d wrong" % [n, bad])
