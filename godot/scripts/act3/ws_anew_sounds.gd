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
	"wsn_fire_up": [["fire_2"], 0.75, -2.0, 0.5], "wsn_stone_lands": [["explode_1", "explode_2"], 0.95, -7.0, 0.62],
	"wsn_ice": [["colossus_burst_2"], 0.72, -4.0, 0.5], "wsn_ball": [["orb_2"], 0.75, -4.0, 0.5], "wsn_ball_strikes": [["thunder_1"], 1.35, -9.0, 0.5],
	"wsn_ball_bursts": [["thunder_2"], 0.9, -2.0, 0.5], "wsn_pods": [["colossus_bile_splash_1"], 0.7, -3.0, 0.5], "wsn_thorns_shut": [["princess_vine_1"], 0.6, -4.0, 0.4],
	# (the boar)
	"wsn_boar_rush": [["troll_aggro_1", "troll_aggro_4"], 0.72, -4.0, 0.8], "wsn_boar_gallop": [["golem_boulder_1"], 1.25, -1.0, 0.8],
	"wsn_boar_gore": [["haymaker_1"], 0.8, 1.0, 0.3], "wsn_boar_stomp": [["explode_1"], 0.68, 0.0, 0.3], "wsn_boar_falls": [["golem_boulder_2"], 1.0, 1.0, 0.5],
	"wsn_boar_slides": [["ledge_crumble_1"], 0.7, -3.0, 0.5], "wsn_turned": [["troll_hurt_2"], 0.62, 0.0, 0.5], "wsn_lands": [["explode_2"], 0.6, 0.0, 0.5],
	# (the melds: the staff struck down, and what comes of it)
	"wsn_meet": [["meld_implode_1"], 0.8, -4.0, 0.5], "wsn_meld_down": [["explode_2"], 0.66, 0.0, 0.5], "wsn_break": [["colossus_burst_1"], 0.75, 0.0, 0.5],
	"wsn_eruption": [["furnace_out_2"], 0.8, -3.0, 0.7], "wsn_hailstorm": [["f12_surge_1"], 0.7, -9.0, 3.0], "wsn_bolt": [["thunder_1", "thunder_2"], 0.85, -1.0, 0.3],
	"wsn_avalanche": [["golem_boulder_2"], 0.8, 0.0, 3.0], "wsn_contagion": [["ledge_crumble_2"], 0.62, -5.0, 0.9], "wsn_scald": [["furnace_out_1"], 0.75, -5.0, 3.0],
	"wsn_blight": [["f5_rift_1"], 1.0, -4.0, 3.0], "wsn_blight_up": [["golem_hammer_1"], 0.7, -2.0, 0.5], "wsn_fumes": [["colossus_bile_splash_1"], 0.55, -7.0, 1.0],
	"wsn_fumes_burn": [["explode_1", "explode_2"], 0.8, -3.0, 0.5], "wsn_wildfire": [["furnace_out_2"], 0.7, -7.0, 1.4], "wsn_wildfire_whole": [["cannon_2"], 0.7, 1.0, 1.0],
	"wsn_frostbite": [["f12_surge_2"], 0.62, -8.0, 3.0],
	# (his end)
	# (his shade gathers for the first time: once a fight, half a second after his line)
	"wsn_shade": [["rift_open_1"], 0.6, -6.0, 3.0],
	"wsn_falls_in": [["rift_close_1"], 0.8, 0.0, 1.0], "wsn_gone": [["explode_1"], 0.5, 1.0, 1.0],
}
## What the rules ask for (wsboss.gd `sound`): his act and the game's old name for it, and at what time of the act where it asks more than once.
const OLD := {
	"charge:boss_roar": "wsn_boar_rush", "charge:slam:0.7": "wsn_boar_gallop", "gore:slam": "wsn_boar_gore", "stomp:slam": "wsn_boar_stomp", "fall:boss_roar": "wsn_boar_rush",
	"fall:slam": "wsn_boar_falls", "power:boss_roar": "wsn_call_power", "power:slam": "wsn_hammer", "flame:boss_roar": "wsn_call_flame", "flame:fire": "wsn_fire_up",
	"frost:boss_roar": "wsn_call_frost", "frost:frost": "wsn_ice", "lightning:boss_roar": "wsn_call_lightning", "lightning:zap": "wsn_ball", "poison:boss_roar": "wsn_call_poison",
	"poison:poison": "wsn_pods", "meld:slam": "wsn_meld_down", 
}
## HIS END (sounds/wsboss/HOW.md): the drawing down and the last blow are one piece, begun with his death so that its blow falls as the last of him goes; no boar cries, it is long dead.
## THE MELD: its call ends where the two words begin to meet, the drawing in where the staff strikes. (How long each piece is, seconds; `BLOW`: where in his end's its blow lies.)
const LONG := {"wsn_call_meld": 1.44, "wsn_meet": 0.45}
const BLOW := 1.68
## A meld's own long sound, so long after his staff came down.
const AFTER := {"hailstorm": 0.5, "avalanche": 0.4, "scald": 0.7, "blight": 0.5, "fumes": 0.6, "frostbite": 0.5, "wildfire": 0.6, "contagion": 0.6}

static var _last := {}


## Asked for by the rules: "" where nothing is to be heard (his roar at every move is gone).
static func of(w, name: String, vol: float) -> String:
	if name.begins_with("wsn_"):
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
	var own: bool = ResourceLoader.exists(DIR + name + "_1.mp3")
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


## His end, begun as he begins to die; `left` real seconds till the last of him is gone: what of it there is no time for is left out at its soft beginning.
static func falls_in(sfx, left: float) -> void:
	sfx.last_player = null
	play(sfx, "wsn_falls_in")
	if sfx.last_player != null and ResourceLoader.exists(DIR + "wsn_falls_in_1.mp3") and left < BLOW:
		sfx.last_player.seek(BLOW - left)


## A meld's mark, as its time goes on: its own sound, and the great moments the rules of ws_marks.gd do not sound themselves.
static func meld(P, id: String, p: Dictionary, t0: float, t: float) -> void:
	var a := float(AFTER.get(id, -1.0))
	if a >= 0.0 and t0 < a and t >= a:
		play(P.sfx, "wsn_" + id)
	if id == "eruption" or id == "contagion":
		for v in p.get("lay", {}).get("spots", []):
			if t0 < float(v["t"]) and t >= float(v["t"]):
				play(P.sfx, "wsn_" + id)
