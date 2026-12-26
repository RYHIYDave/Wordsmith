## HOW HE SOUNDS, PAINTED ANEW (with WSBOSS_ANEW only; docs/audit/2026-12-23/wsboss-look/sounds.md says what each is and what the game has not got yet).
## Every sound of his has A NAME OF ITS OWN, `wsn_*`. Until a file of that name lies in assets/sound (wsn_gore_1.mp3 ...: then it is played as it is, at the loudness
## given it), one of the game's own is borrowed for it here: which take, how low, how loud. One act, one sound; great blows deep; nothing that rattles.
const DIR := "res://assets/sound/"

## Its own name: [the borrowed takes, pitch, dB, at least so long between two of it].
const S := {
	# (his five words, each called once, low; the shade answers lower still)
	"wsn_call_power": [["rune_1"], 0.72, -3.0, 0.5], "wsn_call_flame": [["rune_2"], 1.0, -3.0, 0.5], "wsn_call_frost": [["rune_1"], 1.18, -4.0, 0.5],
	"wsn_call_lightning": [["rune_2"], 1.25, -3.0, 0.5], "wsn_call_poison": [["rune_2"], 0.7, -3.0, 0.5], "wsn_call_meld": [["rift_open_1"], 0.9, -5.0, 0.5],
	# (what they make)
	"wsn_hammer": [["golem_hammer_2"], 0.85, -2.0, 0.2], "wsn_hammer_great": [["golem_hammer_1"], 0.62, 1.0, 0.2],
	"wsn_fire_up": [["fire_2"], 0.75, -2.0, 0.5], "wsn_stone_lands": [["explode_1", "explode_2"], 0.95, -7.0, 0.3], "wsn_hammer_hangs": [[], 1.0, 0.0, 0.5],
	"wsn_ice": [["colossus_burst_2"], 0.72, -4.0, 0.5], "wsn_ball": [["orb_2"], 0.75, -4.0, 0.5], "wsn_ball_strikes": [["thunder_1"], 1.35, -9.0, 0.5],
	"wsn_ball_bursts": [["thunder_2"], 0.9, -2.0, 0.5], "wsn_pods": [["colossus_bile_splash_1"], 0.7, -3.0, 0.5], "wsn_thorns_shut": [["princess_vine_1"], 0.6, -4.0, 0.4],
	# (the boar)
	"wsn_boar_rush": [["troll_aggro_1", "troll_aggro_4"], 0.72, -4.0, 0.8], "wsn_boar_gallop": [["golem_boulder_1"], 1.25, -1.0, 0.8],
	"wsn_boar_gore": [["haymaker_1"], 0.8, 1.0, 0.3], "wsn_boar_stomp": [["explode_1"], 0.68, 0.0, 0.3], "wsn_boar_falls": [["golem_boulder_2"], 1.0, 1.0, 0.5],
	"wsn_boar_slides": [["ledge_crumble_1"], 0.7, -3.0, 0.5], "wsn_turned": [["troll_hurt_2"], 0.62, 0.0, 0.5], "wsn_lands": [["explode_2"], 0.6, 0.0, 0.5],
	# (the melds: the staff struck down, and what comes of it)
	# (THE FORGE, its own: docs/audit/2026-12-25/sounds/wsboss_forge on the sounds' branch. His word springs up; the shade's fist closes; three blows; they are one, and turn; the staff down; struck out of his hands; one blow for one word on the boar)
	"wsg_spring": [[], 1.0, 0.0, 0.3], "wsg_fist": [[], 1.0, 0.0, 0.3], "wsg_blow_1": [[], 1.0, 0.0, 0.1], "wsg_blow_2": [[], 1.0, 0.0, 0.1], "wsg_blow_3": [[], 1.0, 0.0, 0.1], "wsg_one": [[], 1.0, 0.0, 0.3],
	"wsg_down": [[], 1.0, 0.0, 0.3], "wsg_broken": [[], 1.0, 0.0, 0.3], "wsg_boar": [[], 1.0, 0.0, 0.3],
	"wsn_meet": [["meld_implode_1"], 0.8, -4.0, 0.5], "wsn_meld_down": [["explode_2"], 0.66, 0.0, 0.5], "wsn_break": [["colossus_burst_1"], 0.75, 0.0, 0.5],
	"wsn_eruption": [["furnace_out_2"], 0.8, -3.0, 0.7], "wsn_hailstorm": [["f12_surge_1"], 0.7, -9.0, 3.0], "wsn_bolt": [["thunder_1", "thunder_2"], 0.85, -1.0, 0.3],
	"wsn_avalanche": [["golem_boulder_2"], 0.8, 0.0, 3.0], "wsn_sick_floor": [["ledge_crumble_2"], 0.62, -5.0, 0.9], "wsn_steam": [["furnace_out_1"], 0.75, -5.0, 3.0],
	"wsn_thunder_rolls": [[], 1.0, 0.0, 1.0], "wsn_snow_comes": [[], 1.0, 0.0, 2.0], "wsn_beam_fire": [[], 1.0, 0.0, 2.0], "wsn_beam_frost": [[], 1.0, 0.0, 2.0], "wsn_arc": [[], 1.0, 0.0, 0.1],
	"wsn_blight": [["f5_rift_1"], 1.0, -4.0, 3.0], "wsn_blight_up": [["golem_hammer_1"], 0.7, -2.0, 0.5], "wsn_fumes": [["colossus_bile_splash_1"], 0.55, -7.0, 1.0],
	"wsn_fumes_burn": [["explode_1", "explode_2"], 0.8, -3.0, 0.15], "wsn_wildfire": [["furnace_out_2"], 0.7, -7.0, 1.4], "wsn_wildfire_whole": [["cannon_2"], 0.7, 1.0, 1.0],
	"wsn_frostbite": [["f12_surge_2"], 0.62, -8.0, 3.0],
	# (his end)
	# (his shade gathers for the first time: once a fight, half a second after his line)
	"wsn_shade": [["rift_open_1"], 0.6, -6.0, 3.0],
	"wsn_falls_in": [["rift_close_1"], 0.8, 0.0, 1.0], "wsn_ash": [[], 1.0, 0.0, 2.0], "wsn_end_ring": [["explode_1"], 0.5, 1.0, 1.0], "wsn_runes_out": [[], 1.0, 0.0, 1.0], "wsn_staff_falls": [[], 1.0, 0.0, 1.0],
}
## What the rules ask for (wsboss.gd `sound`): his act and the game's old name for it, and at what time of the act where it asks more than once.
const OLD := {
	"charge:boss_roar": "wsn_boar_rush", "charge:slam:0.7": "wsn_boar_gallop", "stomp:slam": "wsn_boar_stomp", "fall:boss_roar": "wsn_boar_rush",
	"fall:slam": "wsn_boar_falls", "power:slam": "wsn_hammer", "flame:fire": "wsn_fire_up",
	"frost:frost": "wsn_ice", "lightning:zap": "wsn_ball", 
	"poison:poison": "wsn_pods", "meld:slam": "wsg_down", 
}
## HIS END (sounds/wsboss/HOW.md): the drawing down and the last blow are one piece, begun with his death so that its blow falls as the last of him goes; no boar cries, it is long dead.
## THE MELD: its call ends where the two words begin to meet, the drawing in where the staff strikes. (How long each piece is, seconds; `BLOW`: where in his end's its blow lies.)
const LONG := {"wsn_call_meld": 1.44, "wsn_meet": 0.45, "wsn_boar_gore": 0.09, "wsn_falls_in": 1.68}
## A meld's own long sound, so long after his staff came down.
const AFTER := {"hailstorm": 0.6, "blight": 0.5, "fumes": 0.2, "frostbite": 0.2, "wildfire": 0.6}

static var _last := {}
const TURNS := {"wsn_hammer": 2, "wsn_stone_lands": 3, "wsn_meld_down": 2, "wsn_eruption": 2, "wsn_bolt": 2, "wsn_arc": 3, "wsg_spring": 3, "wsg_fist": 3, "wsg_one": 2, "wsg_down": 2, "wsg_boar": 3}
static var _turn := {}
## From the ring of his end on, nothing but his own three.
const QUIET := {"*": ["wsn_", -80.0]}


## One file by its whole name; what plays it.
static func take(sfx, file: String, db := 0.0):
	if not sfx._takes.has(file):
		var path := DIR + file + ".mp3"
		sfx._takes[file] = [load(path)] if ResourceLoader.exists(path) else []
	sfx.last_player = null
	sfx.play(file, db)
	return sfx.last_player


## A long piece kept in hand (`keep`), so that it can be let go of when its picture ends.
static var _hand := {}


static func keep(sfx, name: String, from := 0.0) -> void:
	if not ResourceLoader.exists(DIR + name + "_1.mp3"):
		return
	var pl = take(sfx, name + "_1")
	if pl == null:
		return
	if from > 0.0:
		pl.seek(from)
	_hand[name] = [pl, pl.stream]


static func let_go(sfx, name: String, secs: float) -> void:
	var q = _hand.get(name)
	_hand.erase(name)
	if q == null or not is_instance_valid(q[0]) or q[0].stream != q[1] or not q[0].playing:
		return
	var tw: Tween = sfx.create_tween()
	tw.tween_property(q[0], "volume_db", -46.0, secs)
	tw.tween_callback(func() -> void: if q[0].stream == q[1]: q[0].stop())


## WHILE HE IS FOUGHT: his own low calls and his shade's a little up; and the Ranger's bow, which was most of what one heard of a fight from far, 5 dB down (by the measure of the film).
const HIS := {"wsn_shade": ["", 3.0], "wsn_boar_rush": ["", 2.0]}
const BOW := {"bowDraw": ["", -5.0], "shot": ["", -5.0], "arrowHit": ["", -5.0], "hit": ["", -5.0]}


static func mixed(m, hero) -> void:
	if m.has_meta("mixed") or m.mgr == null or m.mgr.sfx == null:
		return
	m.set_meta("mixed", true)
	var sfx = m.mgr.sfx
	var mine := HIS.duplicate(true)
	if hero != null and str(hero.cls) == "ranger":
		mine.merge(BOW.duplicate(true))
	sfx.mix = mine
	m.tree_exiting.connect(func() -> void:
		if is_instance_valid(sfx) and is_same(sfx.mix, mine):
			sfx.mix = {})


## HE CALLS THE WORDS HE FORGES (the owner, 25 December: no lines before his moves any more): `how` "shout" (on the boar), "low" (he, as his word springs up), "shade" (its answer), "both" (the meld, on the third blow).
## Words: never higher or lower by chance; while one sounds he utters nothing else (boss_voices.gd).
static func call_word(m, word: String, how: String) -> void:
	if m.mgr == null or m.mgr.sfx == null:
		return
	var sfx = m.mgr.sfx
	var pl = take(sfx, "wsw_%s_%s" % ["flame" if word == "fire" else word, how])
	if pl == null:
		return
	pl.pitch_scale = 1.0
	_hand["wsw_" + how] = [pl, pl.stream]
	m.set_meta("calls_till", maxf(float(m.get_meta("calls_till", -9.0)), float(sfx._clock) + pl.stream.get_length()))


## Struck out of the forge: every sound of it stops, and both voices.
static func forge_stops(m) -> void:
	m.set_meta("calls_till", -9.0)
	if m.mgr != null and m.mgr.sfx != null:
		for k in _hand.keys():
			if str(k).begins_with("wsg_") or str(k).begins_with("wsw_"):
				let_go(m.mgr.sfx, k, 0.06)


## His end, `secs` long from its ring on: all else is silent.
static func hush(sfx, secs: float) -> void:
	sfx.mix = QUIET
	sfx.mix_till = sfx._clock + secs
	sfx.get_tree().create_timer(secs).timeout.connect(func() -> void:
		if is_instance_valid(sfx) and is_same(sfx.mix, QUIET):
			sfx.mix = {})


## The bolts in turn, the last of a storm the greatest.
static func bolt(P, last: bool) -> void:
	if last and ResourceLoader.exists(DIR + "wsn_bolt_3.mp3"):
		take(P.sfx, "wsn_bolt_3")
	else:
		play(P.sfx, "wsn_bolt")


## The fumes' clouds as they go up, each greater than the last.
static func burn(P, p: Dictionary, n: int) -> void:
	var i := int(p.get("burnt", 0))
	p["burnt"] = i + 1
	if ResourceLoader.exists(DIR + "wsn_fumes_burn_4.mp3"):
		take(P.sfx, "wsn_fumes_burn_%d" % [1, 1, 2, 2, 3, 3, 4][clampi(7 - n + i, 0, 6)])
	else:
		play(P.sfx, "wsn_fumes_burn")


## Asked for by the rules: "" where nothing is to be heard (his roar at every move is gone).
static func of(w, name: String, vol: float) -> String:
	if name.begins_with("wsn_") or name.begins_with("wsg_"):
		return name
	var id := str(w._id()).substr(7)
	var t: float = w.act["t"] if w.act != null else 0.0
	if id == "power" and name == "slam" and t > 2.4:
		return "wsn_hammer_great"
	if id == "fall" and name == "slam" and t > 2.4:
		return "wsn_lands"
	return str(OLD.get("%s:%s:%s" % [id, name, vol], OLD.get("%s:%s" % [id, name], "")))


static func play(sfx, name: String, more := 0.0) -> void:
	if not S.has(name):
		return
	var q: Array = S[name]
	var now := float(sfx._clock)
	if now >= float(_last.get(name, -99.0)) and now - float(_last.get(name, -99.0)) < float(q[3]):
		return
	_last[name] = now
	# (more than one of it, and they take turns, never the same twice running: 25 December, docs/audit/2026-12-25/sounds/wsboss/HOW.md)
	if TURNS.has(name) and ResourceLoader.exists(DIR + name + "_1.mp3"):
		_turn[name] = int(_turn.get(name, -1)) + 1
		var pl = take(sfx, "%s_%d" % [name, int(_turn[name]) % int(TURNS[name]) + 1], more)
		if name.begins_with("wsg_") and pl != null:
			_hand[name] = [pl, pl.stream]
			if name == "wsg_one":
				pl.pitch_scale = 1.0
		return
	if name.begins_with("wsg_"):
		# (the three blows each its own, never higher or lower by chance)
		var pl = take(sfx, name if ResourceLoader.exists(DIR + name + ".mp3") else name + "_1", more)
		if pl != null:
			pl.pitch_scale = 1.0
			_hand[name] = [pl, pl.stream]
		return
	var own: bool = ResourceLoader.exists(DIR + name + "_1.mp3")
	if not own and (q[0] as Array).is_empty():
		return
	if not own and not sfx._takes.has(name):
		sfx._takes[name] = (q[0] as Array).map(func(f): return load(DIR + f + ".mp3"))
	sfx.play(name, float(q[2]) * (0.0 if own else 1.0) + more)
	if not own and sfx.last_player != null:
		sfx.last_player.pitch_scale *= float(q[1])


## A piece that must END at `at` of his move `act` (seconds of the move, which runs `pace` times as fast as the clock): true once, in the step it is to begin in; from the start where there is no room for all of it.
static func ends(act: Dictionary, name: String, at: float, t1: float, pace: float) -> bool:
	if act.has(name) or t1 < at - float(LONG[name]) * maxf(0.1, pace):
		return false
	act[name] = true
	return true


static func WS_A() -> Callable:
	return load("res://scripts/act3/wsboss.gd").A


## A meld's mark, as its time goes on: its own sound, and the great moments the rules of ws_marks.gd do not sound themselves.
static func meld(P, id: String, p: Dictionary, t0: float, t: float) -> void:
	var a := float(AFTER.get(id, -1.0))
	var on := func(at: float) -> bool: return t0 < at and t >= at
	var L: Array = p.get("lay", {}).get("spots", [])
	if a >= 0.0 and t0 < a and t >= a:
		if id in ["hailstorm", "frostbite"]:
			keep(P.sfx, "wsn_" + id)
			if not _hand.has("wsn_" + id):
				play(P.sfx, "wsn_" + id)
		else:
			play(P.sfx, "wsn_" + id)
	match id:
		"hailstorm":
			if on.call(0.05):
				play(P.sfx, "wsn_thunder_rolls")
			var last := 0.0
			for s in L:
				last = maxf(last, float(s["t"]))
			if on.call(last - 0.2):
				let_go(P.sfx, "wsn_hailstorm", 0.6)
		"thunder":
			var last := 0.0
			for s in L:
				last = maxf(last, float(s["t"]) + float(s.get("r", 0.6)))
			# (and a beat after each bolt its clap rolls over the ring)
			var claps: bool = L.any(func(s): return on.call(float(s["t"]) + float(s.get("r", 0.6)) + float(load("res://scripts/act3/ws_anew_rules.gd").STORM["clap"])))
			if on.call(0.05) or claps or last > 7.0 and on.call(last + 0.7):
				play(P.sfx, "wsn_thunder_rolls")
		"avalanche":
			# (its rumble ends as the front comes in; then the snow itself)
			var out := float(WS_A().call("AVAL")["rumble"][1])
			if on.call(0.02):
				keep(P.sfx, "wsn_snow_comes", maxf(0.0, 2.45 - out))
			if on.call(out - 0.04):
				play(P.sfx, "wsn_avalanche")
		"scald":
			var SC: Dictionary = WS_A().call("SCALD")
			if on.call(float(SC["flash"])):
				play(P.sfx, "wsn_steam")
			for w in ["wsn_beam_fire", "wsn_beam_frost"]:
				if on.call(float(SC["beams"][0])):
					keep(P.sfx, w)
				if on.call(float(SC["beams"][1]) - 0.2):
					let_go(P.sfx, w, 0.35)
		"frostbite":
			if on.call(float(WS_A().call("FROSTBITE")["gale"][1]) - 0.3):
				let_go(P.sfx, "wsn_frostbite", 0.6)
		"contagion":
			if on.call(0.6):
				play(P.sfx, "wsn_sick_floor")
			# (four times it is heard to leap)
			for z in [0.95, 1.4, 1.9, 2.5]:
				if on.call(z):
					play(P.sfx, "wsn_arc")
	if id == "eruption":
		for v in p.get("lay", {}).get("spots", []):
			if t0 < float(v["t"]) and t >= float(v["t"]):
				play(P.sfx, "wsn_" + id)
