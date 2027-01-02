## THE ROLL IS FREE (roll.gd FREE; the brief docs/audit/2026-12-26/briefs/the_roll.md; `--freeroll=0/1`, else as SWIPE_HOLD_ALL is). His words, 26 Dec 2026: “Roll has no
## cooldown so most of this doesn’t work”; “Roll is pretty short and I don’t want rolling to be faster than. Running.  Talents can change roll into something else I.e. rocket
## jump for the tinkerer or shadow step for the warlock but it’s always roll to start with”.
##   THE PLAIN ROLL: no wait, no charge, no ring. He goes SHARE of what he would have run in the whole time from roll to roll (his own pace, walk_pace, whatever quickens or
##     slows him), in PLAIN["secs"], quick at first and slowing; then he gets up, PLAIN["up"], and only after that runs or strikes. So whoever rolls without end, or rolls and
##     runs on, is never further on than whoever only runs. Untouchable for the first PLAIN["safe"].
##   A SWIPE MADE WHILE HE ROLLS is kept, however early, and made the moment he is up (the time left of that frame goes to the next roll, so that the frames a second change
##     nothing); one made while something else holds him is kept WANT.
##   ROLL THROUGH A HIT: a blow that finds him while the roll keeps him safe (hero.gd rolled_through) counts as one dodged, once for each who strikes, once a roll.
##   THE BIGGER MOVES (WAITS): what a talent turns the roll into has a wait of its own, `waits`; WHILE IT IS NOT BACK A SWIPE IS THE PLAIN ROLL.
extends "res://scripts/roll.gd"

const PLAIN := {"secs": 0.38, "up": 0.16, "safe": 0.24, "share": 0.95}
const WANT := 0.25
## WHAT A TALENT TURNS IT INTO. `wait`: seconds (his words on the cards); `far`: tiles; `secs`: how long he is on the way; `up`: how long till he may run or strike; `safe`:
## untouched so long (less than 0: all the way and `more` after); `free`: he needs no straight floor on the way, only a place in his sight to come down.
const BIG := {
	"rollthrust": {"wait": 4.0, "far": 3.5, "secs": 0.22, "up": 0.2, "safe": 0.22, "dmg": 1.2, "reach": 0.7},
	"warp": {"wait": 5.0, "far": 6.0, "secs": 0.14, "up": 0.04, "safe": 0.3, "free": true},
	"rocket": {"wait": 5.0, "far": 6.0, "secs": 0.67, "fuse": 0.13, "up": 0.1, "safe": -1.0, "more": 0.1, "free": true, "dmg": 1.0, "r": 1.6, "throw": 2.0},
	"shadow": {"wait": 4.0, "far": 6.0, "secs": 0.3, "up": 0.12, "safe": -1.0, "more": 0.06, "free": true, "dmg": 0.6, "reach": 1.0, "sooner": 1.0},
	"jump": {"wait": 4.0, "far": 5.0, "secs": 0.53, "up": 0.12, "safe": -1.0, "more": 0.04, "free": true, "dmg": 1.0, "r": 1.6},
	"asthrough": {"wait": 4.0, "far": 5.0, "secs": 0.24, "up": 0.2, "safe": 0.24},
	"cnkick": {"wait": 5.0, "far": 4.0, "secs": 23.0 / 30.0, "up": 0.4, "safe": -1.0, "more": 0.0, "free": true},
	"clpush": {"wait": 4.0, "far": 4.0, "secs": 0.3, "up": 0.2, "safe": 0.3},
}
## (what comes on top of any roll, with a wait of its own)
const ALSO := {"trap": 3.0, "rolltumble": 4.0, "snare": 3.0}
## (the Brawler's Jump in his hop's own pictures: from which, which stands on the floor again)
const HOP := [9.0, 25.0, 33.0]
## (the Running Thrust's pictures. With the greatsword the Skewer's own, blade first: painted big_go on his way, and of big_end these, one a thirtieth of a second. With the axe and
## the hammer his lunge's of before, list 14: the weapon up as he comes, from which to which; and the blow, one a thirtieth)
const THRUST := {"": [14, [3, 8], [9, 10, 11, 13, 34, 41]], "axe": [14, [2, 8], [9, 10, 11, 13, 29, 35]], "hammer": [14, [5, 11], [12, 13, 14, 17, 32, 37]]}
const SKEWER := [2, 4, 15, 18, 21, 25]
## (how high he hops, picture pixels: the Gladiator's sidestep, both feet off the floor, so that none slides; the Cannonball, over what his pictures leap)
const HOPS := {"glside": 9.0, "cnkick": 18.0}
## (the Cannonball: two running steps so long and so far, and then the leap)
const RUN_UP := [0.2, 1.0]
## THE CANNONEER DRAWN NEW (first/cannoneer.gd): his belly flop goes his own height up and is a tenth of a second longer: down when his belly is, off the floor when his boot is; the height is in his pictures.
const FLOP := {"secs": 26.0 / 30.0, "up": 13.0 / 30.0, "run": [11.0 / 30.0, 1.0]}

## (each bigger move's wait: {id: [left, whole, how many are out]})
var waits := {}
## (for the checks: how many hits he has rolled through)
var through := 0
## (UNIQUE ITEMS, Shortcut: where her Warp began, for how long yet, and in which place)
var back := {}


# --- the waits ---

## (how many of it he may make before he must wait: Blink, two Warps in a row)
func most(id: String) -> int:
	return 2 if id == "warp" and h.has("rollblink") else 1


func ready_(id: String) -> bool:
	return not waits.has(id) or int(waits[id][2]) < most(id) or no_wait(id)


# --- THE ITEMS THAT SPOKE OF THE OLD SWIPE (free_roll_words.gd ITEMS): one that speaks of a bigger roll gives it (turns_to), and what is new in each is here and where that roll is ---

func wears(id: String) -> bool:
	return h.uniques != null and h.uniques.wears(id)


## Whether he may make it now with no wait before it and none after: BROKEN SHACKLES, whatever his roll turns into (and nothing protects him in it: uniques.gd hit_in_move); THE
## CLOVEN BOOTS, the demon's Shadow Step; THE COMPANY SCRIP, her Rocket Jump, while she can pay; THE LAST ROUND, a Jump straight after the last hit of a combo.
func no_wait(id: String) -> bool:
	if not BIG.has(id):
		return false
	if wears("brokenshackles"):
		return true
	match id:
		"shadow":
			return demon_form() and wears("clovenboots")
		"rocket":
			return wears("companyscrip") and h.kit.scrip_cost() >= 0
		"jump":
			return wears("lastround") and combo_over()
	return false


## (the Warlock's hold; the Demon is never anything else)
func demon_form() -> bool:
	return h.cls == "demon" or h.kit != null and h.kit.get("form") == "demon"


## (the last hit of a row is being thrown, or has just been, and nothing after it: brawler.gd r5_done)
func combo_over() -> bool:
	return h.kit != null and h.kit.r5_done and h.kit.queue.is_empty() and h.kit._waiting.is_empty()


## (a move his roll has turned into, not the roll itself)
func bigger() -> bool:
	return busy() and BIG.has(mv["kind"])


## SHORTCUT: a Warp made not so long ago takes her back to where it began.
func goes_back() -> bool:
	return not back.is_empty() and back["map"] == h.map and wears("shortway")


## (how long The Hollow Crown's Snare holds: Binding's own behind, words.gd resolve)
func _holds_for() -> float:
	var B: Dictionary = Words.data()["city"]["bind"]
	return minf(float(B["snareMost"]), float(B["snareSecs"]) + 0.004 * Words.eff_attr(float(h.stats.get(Words.word_attr("binding"), 0.0))))


func wait(id: String) -> void:
	var s: float = float(BIG[id]["wait"]) if BIG.has(id) else float(ALSO.get(id, 0.0))
	if s <= 0.0:
		return
	if waits.has(id):
		waits[id][2] = int(waits[id][2]) + 1
	else:
		waits[id] = [s, s, 1]


func sooner(id: String, secs: float) -> void:
	if not waits.has(id):
		return
	waits[id][0] = float(waits[id][0]) - secs
	if float(waits[id][0]) <= 0.0:
		if int(waits[id][2]) > 1:
			waits[id][2] = int(waits[id][2]) - 1
			waits[id][0] = waits[id][1]
		else:
			waits.erase(id)


## What his talents make of his roll, whether it is back or not; "" nothing.
func turns_to() -> String:
	if h.kit != null and h.kit.has_method("roll_kind"):
		return h.kit.roll_kind()
	match h.cls:
		"warrior":
			return "rollthrust" if h.has("rollthrust") else ""
		"mage":
			return "warp" if h.has("flamewarp") or h.has("stormwarp") or h.has("frostwarp") or wears("shortway") else ""
		"tinkerer":
			return "rocket" if h.has("rollbomb") or wears("towline") else ""
		"demon":
			return "shadow" if h.has("dmpursuit") or wears("clovenboots") else ""
		"warlock":
			return "shadow" if h.has("rollshadow") or h.has("phantomstep") or (demon_form() and wears("clovenboots")) else ""
		"brawler":
			return "jump" if h.has("vlightfeet") or wears("sprungheels") or (wears("lastround") and combo_over()) else ""
	return ""


## The bigger move his swipe is now; "" the plain roll.
func turned() -> String:
	var k := turns_to()
	return k if ready_(k) else ""


## `share` of attack damage, as the cards say it, for a blow of his tap's.
func pct(share: float) -> float:
	return share / maxf(0.01, float(Words.skill(h.loadout.id(0)).get("dmg", 1.0)))


## (the HUD: he is never without his roll)
func readiness() -> float:
	return 1.0


## Each bigger move on its way back, 0 to 1: a thin ring under his feet for each.
func ring_now() -> Array:
	var out: Array = []
	if bare:
		return out
	for id in waits:
		if ready_(id):
			continue
		out.append(1.0 - float(waits[id][0]) / maxf(0.01, float(waits[id][1])))
	return out


# --- the roll ---

## (rolling; in it at all, the getting up with it)
func active() -> bool:
	return not mv.is_empty() and float(mv["t"]) < float(mv["dur"])


func busy() -> bool:
	return not mv.is_empty()


func showing() -> bool:
	return busy()


func stop() -> void:
	if busy() and (mv["kind"] == "rocket" or HOPS.has(mv["kind"])):
		h.fling_lift = 0.0
	if busy() and mv["kind"] in IN_HIS_OWN and h.kit != null:
		if mv["kind"] == "jump":
			h.kit.mv = {}
		else:
			h.kit.move = {}
	super()
	waits = {}
	back = {}


## (roll.gd _thrust: the blow it strikes)
func _thrust_dmg() -> float:
	return pct(float(BIG["rollthrust"]["dmg"]))


## How far a plain roll goes: SHARE of what he would have run in its whole time. (Rooted he does not run at all; his roll takes him out of it, as ever.)
func plain_far() -> float:
	var root: float = h.root_t
	h.root_t = 0.0
	var pace: float = h.walk_pace()
	h.root_t = root
	return pace * (float(PLAIN["secs"]) + float(PLAIN["up"])) * float(PLAIN["share"])


func step(dt: float, way: Vector2, hooked: bool) -> bool:
	# (another hero since it began: his roll is not this one's)
	if busy() and mv["kit"] != h.kit:
		h.fling_lift = 0.0
		mv = {}
	var pace: float = h.cd_pace()
	for id in waits.keys():
		sooner(id, dt * pace)
	_age(dt)
	if not back.is_empty():
		back["t"] = float(back["t"]) - dt
		if float(back["t"]) < 0.0:
			back = {}
	if h.auto_roll != Vector2.INF:
		# (the way swiped, from where he was as he swiped)
		want = {"way": h.auto_roll - h.world, "t": WANT}
		h.auto_roll = Vector2.INF
	# (SPRINGHEEL: he can jump again in the air, once: from where he is, at once, and with no wait of its own)
	if busy() and mv["kind"] == "jump" and not mv["landed"] and not mv.has("again") and not want.is_empty() and wears("sprungheels") and h.alive and not hooked:
		var f: float = h.kit.mv["f"]
		var w2: Vector2 = want["way"]
		want = {}
		h.uniques._say({"id": "sprungheels", "what": "again"})
		# (as high as he is, and up again)
		_begin(h.world + w2, way, maxf(HOP[0], minf(f, HOP[0] + HOP[1] - f)))
		return true
	var over := 0.0
	if busy():
		over = _go(dt)
		if busy():
			return true
	if want.is_empty():
		return false
	if over <= 0.0:
		want["t"] = float(want["t"]) - dt
		if float(want["t"]) < 0.0:
			want = {}
			return false
	if not h.alive or h.scene_pace > 0.0 or hooked or not _can():
		return false
	var w: Vector2 = want["way"]
	want = {}
	_begin(h.world + w, way)
	if busy() and over > 0.0:
		_go(over)
	return busy()


func _can() -> bool:
	if h._riding:
		return false
	return not h.kit.roll_busy() if h.kit != null else h._act != "lunge"


## (`air`: a Jump begun in the air, and from which of its pictures)
func _begin(at: Vector2, way: Vector2, air := -1.0) -> void:
	var kind := turned() if air < 0.0 else "jump"
	var dir: Vector2 = at - h.world
	if dir.length() < 0.05:
		dir = way if way != Vector2.ZERO else h.face
	dir = dir.normalized()
	var from: Vector2 = h.world
	# (SHORTCUT: back to where she was, whichever way she swipes)
	var home := false
	var there := from
	if h.cls == "mage" and goes_back():
		there = h.kit._reach_point(back["at"], 99.0)
		back = {}
		if there.distance_to(from) >= 0.5:
			home = true
			kind = "warp"
			dir = (there - from).normalized()
	var B: Dictionary = BIG.get(kind, {})
	var to := from
	if home:
		to = there
	elif not B.is_empty():
		to = _lands(from, dir, float(B["far"])) if B.get("free", false) else _end_of(from, dir, float(B["far"]))
		# (no room for it: then it is the plain roll, and nothing is spent)
		if to.distance_to(from) < 0.5:
			kind = ""
			B = {}
	if B.is_empty():
		to = _far_as(from, dir, plain_far())
	# (asked before what he is at is broken off)
	var free: bool = home or air >= 0.0 or no_wait(kind)
	_break_off()
	h._turn(dir)
	rolls += 1
	last_kind = kind
	last_from = from
	if kind == "cnkick" and h.first != null:
		B = B.merged(FLOP, true)
	var secs: float = float(B.get("secs", PLAIN["secs"]))
	var safe: float = float(B.get("safe", PLAIN["safe"]))
	mv = {"kind": kind, "from": from, "to": to, "t": 0.0, "dur": secs, "up": float(B.get("up", PLAIN["up"])), "safe": safe if safe >= 0.0 else secs + float(B.get("more", 0.0)),
		"dir": dir, "hit": [], "struck": false, "past": {}, "landed": false, "kit": h.kit}
	if air >= 0.0:
		mv["again"] = true
		mv["f0"] = air
	if not free:
		wait(kind)
	elif not home and air < 0.0:
		_for_nothing(kind)
	if kind == "warp" and not home and wears("shortway"):
		back = {"at": from, "t": float(h.uniques.ut["shortWay"]["secs"]), "map": h.map}
	elif home:
		h._tell({"t": "unique", "id": "shortway", "what": "back", "x": from.x, "y": from.y, "x1": to.x, "y1": to.y})
		h.uniques._say({"id": "shortway", "what": "back"})
	_ghost_in = 0.0
	h._tell({"t": "roll", "x": from.x, "y": from.y, "dx": dir.x, "dy": dir.y, "kind": kind})
	_leaves(kind, from, to, dir)
	if h.kit != null and h.kit.has_method("roll_begins"):
		h.kit.roll_begins(mv)
	last_to = mv["to"]
	_safe()
	if not B.get("free", false):
		_dust(from)


## What a move that waits for nothing costs, or says: the Company Scrip's gold; the Last Round's word.
func _for_nothing(kind: String) -> void:
	if wears("brokenshackles"):
		return
	match kind:
		"rocket":
			h.kit.scrip_pays()
		"jump":
			h.uniques._say({"id": "lastround", "what": "free"})
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "FREE JUMP", "color": "#9ff6ff"})


## Along the floor as _end_of, to the tenth of a tile.
func _far_as(from: Vector2, dir: Vector2, far: float) -> Vector2:
	var end := _end_of(from, dir, far)
	var go := end.distance_to(from)
	for q in [0.1, 0.05, 0.02]:
		if go + q <= far + 0.001 and h._clear(end.x + dir.x * q, end.y + dir.y * q):
			end += dir * q
			go += q
	return end


## The furthest place that way he can see and stand on.
func _lands(from: Vector2, dir: Vector2, far: float) -> Vector2:
	if h.kit != null:
		return h.kit._reach_point(from + dir * far, far)
	return _end_of(from, dir, far)


## A step of it; what is left of `dt` once he is up and it is over.
func _go(dt: float) -> float:
	mv["t"] = float(mv["t"]) + dt
	var whole: float = float(mv["dur"]) + float(mv["up"])
	if not mv["landed"]:
		_advance_to(dt)
		if mv.is_empty():
			return 0.0
	_safe()
	if mv["kind"] == "jump" and mv["landed"]:
		h.kit.mv["f"] = lerpf(HOP[1], HOP[2], clampf((float(mv["t"]) - float(mv["dur"])) / float(mv["up"]), 0.0, 1.0))
	if float(mv["t"]) < whole:
		return 0.0
	var over: float = float(mv["t"]) - whole
	var done := mv
	mv = {}
	if h.Painted.ON:
		h.painted.rolled()
	if h.kit != null:
		if done["kind"] == "jump":
			h.kit.mv = {}
			h.kit.idle = 0.0
		h.kit._anim_t = 0.0
		if h.kit.has_method("roll_ends"):
			h.kit.rolled()
			h.kit.roll_ends(done)
	came_out(done)
	return over


func _advance_to(dt: float) -> void:
	var k := clampf(float(mv["t"]) / float(mv["dur"]), 0.0, 1.0)
	var kind: String = mv["kind"]
	var was: Vector2 = h.world
	# (the plain roll, the lunge, the dash: quick at first, slowing to their end; what flies goes at one pace; the Warp is there already)
	var e := k if BIG.get(kind, {}).get("free", false) else 1.0 - (1.0 - k) * (1.0 - k)
	if kind == "cnkick" and mv["from"] != mv["to"]:
		var on: Array = FLOP["run"] if h.first != null else RUN_UP
		var part: float = float(on[1]) / float(BIG["cnkick"]["far"])
		var t: float = mv["t"]
		e = part * t / float(on[0]) if t < float(on[0]) else lerpf(part, 1.0, clampf((t - float(on[0])) / (float(mv["dur"]) - float(on[0])), 0.0, 1.0))
	# (she flies once the dragon has gone off)
	if kind == "rocket":
		var fuse: float = BIG["rocket"]["fuse"]
		if float(mv["t"]) >= fuse and not mv.has("up_"):
			_goes_up()
			if mv.is_empty():
				return
		e = clampf((float(mv["t"]) - fuse) / (float(mv["dur"]) - fuse), 0.0, 1.0)
		# (it lifts her on its back; from there her own pictures take her up)
		h.fling_lift = 15.0 * minf(1.0, float(mv["t"]) / fuse) * (1.0 - clampf((float(mv["t"]) - fuse) / 0.2, 0.0, 1.0)) if _dragons() else 0.0
	elif HOPS.has(kind):
		var up: float = float(RUN_UP[0]) if kind == "cnkick" else 0.0
		# (THE CANNONEER DRAWN NEW: how high he goes is in his pictures, and his shadow in first/cannoneer.gd)
		h.fling_lift = (1.0 if kind == "cnkick" and h.first != null else float(HOPS[kind])) * sin(PI * clampf((float(mv["t"]) - up) / (float(mv["dur"]) - up), 0.0, 1.0))
	if kind != "warp":
		h.world = (mv["from"] as Vector2).lerp(mv["to"], e)
	_ghost_in -= dt
	if _ghost_in <= 0.0 and not BIG.get(kind, {}).get("free", false):
		_ghost_in = GHOST_EVERY
		_keep_ghost()
	if kind == "rollthrust":
		var had: bool = mv["struck"]
		_thrust()
		if mv["struck"] and not had:
			mv["struck_t"] = mv["t"]
	_on_the_way(was)
	if h.kit != null and h.kit.has_method("roll_goes"):
		h.kit.roll_goes(mv, dt)
	if k >= 1.0 and not mv.is_empty():
		_land()


## He is on his feet again; what comes with it comes at once.
func _land() -> void:
	if mv.is_empty() or mv["landed"]:
		return
	mv["landed"] = true
	if HOPS.has(mv["kind"]):
		h.fling_lift = 0.0
	BigTalents.came_up(self, mv["from"], h.world)
	_comes_down(mv["kind"])
	if not mv["kind"] in ["warp", "rocket", "shadow"]:
		_dust(h.world)


## Up, and free to run and strike.
func came_out(_done: Dictionary) -> void:
	if h.has("rolltumble") and h.cls == "ranger" and ready_("rolltumble") and _tumbles():
		wait("rolltumble")


# --- WHAT A TALENT TURNS IT INTO: the old six (the six new heroes' in their own kits: roll_kind, roll_begins, roll_goes, roll_ends) ---

## As it begins: what is heard, what is left where he was, and what he goes in.
func _leaves(kind: String, from: Vector2, to: Vector2, dir: Vector2) -> void:
	var K = h.kit
	# THE HOLLOW CROWN: a Snare, on any roll
	if wears("hollowcrown") and h.wakes != null and is_instance_valid(h.wakes) and ready_("snare"):
		wait("snare")
		h.wakes.add_snare(-1, from, _holds_for())
	# TRAP ROLL, MINEFIELD: on any roll of his (THE HAIR TRIGGER lays the one trap too, and so does POISON TRAPS: without it that talent alone did nothing)
	if h.cls == "ranger" and (h.has("lightstep") or h.has("poisontraps") or wears("hairtrigger")) and ready_("trap"):
		wait("trap")
		var k: float = 1.2 * float(h.loadout.r(2)["count_dmg"]) * BigTalents.Aimed.of_tap(h)
		K._lay_trap(2, from, k)
		if h.has("minefield"):
			for a in [-0.7, 0.7]:
				var b: Vector2 = from - dir.rotated(a) * float(load("res://scripts/talents.gd").D["tune"]["minefield"]["spread"])
				if h._clear(b.x, b.y):
					K._lay_trap(2, b, k)
	match kind:
		"rollthrust":
			h.sfx.play("dodge", -4.0)
			h.sfx.play("swing", -6.0)
		"warp":
			_warps(from, to)
		"rocket":
			_rocket(from, to)
		"shadow":
			_shadow(from, to)
		"jump":
			h.sfx.play("dodge", -4.0)
			# (as his own _start would: what his look reads of a move of his)
			K._plays += 1
			K.r5_done = false
			K.mv = {"id": "dodge", "f": mv.get("f0", HOP[0]), "globe": -1, "hit": [], "n": K._plays, "x0": from.x, "y0": from.y, "fx": dir.x, "fy": dir.y, "ax": dir.x, "ay": dir.y, "wx": 0.0, "wy": 0.0,
				"carried": Vector2.ZERO, "props": false, "tid": null}
		# (the new six, each a sound of its own: six_kit.gd snd, snd_part)
		"asthrough":
			K.snd("as_dash", "as_step", 0.0, "dodge", -6.0)
		"clpush":
			K.snd("cl_rush", "cl_ward_go", 0.0)
		"glside":
			# (its sole scrapes as he goes, its landing as he lands: it was made for a shorter step)
			K.snd_part("gl_sidestep", 0.0, 0.0, 0.15)
			K._after(float(PLAIN["secs"]) - 0.01, func() -> void: K.snd_part("gl_sidestep", 0.0, 0.155))
		"cnkick":
			# (from its second step, so that he pushes off in it as he does; his shout with that)
			var off: float = float((FLOP["run"] if h.first != null else RUN_UP)[0])
			if off > 0.34:
				K._after(off - 0.34, func() -> void: K.snd_part("cn_leap", 0.0, 0.0))
			else:
				K.snd_part("cn_leap", 0.0, 0.34 - off)
			K._after(off - 0.04, func() -> void: h.sfx.voice(h.cls, "attack"))
		_:
			if not BIG.has(kind):
				var own_: String = K.rolls_with() if K != null and K.has_method("rolls_with") else ""
				if own_ != "":
					h.sfx.play(own_, 0.0)
				else:
					h.sfx.play_new("roll_tumble", -2.0, "dodge", -4.0)


## THE WARP: she is gone, and there; what her talents do of it, at both ends and between (heroes/mage.gd _talent_warp).
func _warps(from: Vector2, to: Vector2) -> void:
	h.sfx.play("warp")
	h.kit._say({"t": "burst", "x": from.x, "y": from.y, "r": 0.8, "el": "frost", "style": "warp"})
	h.warp_out()
	h.world = to
	mv["from"] = to
	h._place()
	h.phase_in(0.22)
	h.kit._say({"t": "burst", "x": to.x, "y": to.y, "r": 0.8, "el": "frost", "style": "warp"})
	h.kit._talent_warp(from, to)


## THE ROCKET JUMP: one of her clockwork dragons springs up under her feet, and before it is well out it goes off (BIG["rocket"]["fuse"]): whoever is round her is struck and
## thrown, and she flies.
func _rocket(from: Vector2, to: Vector2) -> void:
	var K = h.kit
	K.land_t = -1.0
	K.move = {"kind": "blast", "from": from, "to": to, "t": 0.0, "dur": float(BIG["rocket"]["secs"]) - float(BIG["rocket"]["fuse"])}
	if _dragons():
		h.big.look.under_foot(from, float(BIG["rocket"]["fuse"]))
		h.big._hers("drake_go", -3.0)
	else:
		h.sfx.play("click", 0.0)


## (her dragons as they are drawn now: aimed.gd TINK_DRAGONS, big/tinkerer_dragons.gd)
func _dragons() -> bool:
	return h.big != null and "dragons" in h.big


func _goes_up() -> void:
	mv["up_"] = true
	var B: Dictionary = BIG["rocket"]
	var K = h.kit
	var from: Vector2 = mv["from"]
	K._say({"t": "blastJump", "x0": from.x, "y0": from.y, "x1": mv["to"].x, "y1": mv["to"].y, "r": float(B["r"]), "dragon": _dragons()})
	K._shake(3.0)
	# (THE TOW LINE: her Golem jumps with her)
	if wears("towline"):
		K._tow_ride(from, mv["to"])
	if _dragons():
		h.big.look.goes_off({"p": from, "up": 4.0, "id": 0, "lock": null}, from, false)
		h.big._hers("rocket_in", 0.0)
	K._sfx("slam", 0.9)
	h._blast(0, from, float(B["r"]), pct(float(B["dmg"])), "bomb", false, linear_to_db(0.8))
	for m in _foes():
		if is_instance_valid(m) and not m.dead and not m.boss and m.world.distance_to(from) <= float(B["r"]) + m.r:
			m.throw_from(from, float(B["throw"]), 0.25)


## THE SHADOW STEP: torn into his own shadow, straight through them (the Demon; the Warlock, with his Curse, and with Phantom Step his decoy left behind).
func _shadow(from: Vector2, to: Vector2) -> void:
	var K = h.kit
	h.sfx.play("smokestep")
	var demon: bool = h.cls == "demon" or K.get("form") == "demon"
	if h.cls == "demon":
		K._land_t = -1.0
	K.move = {"kind": "smoke", "from": from, "to": to, "t": 0.0, "dur": float(BIG["shadow"]["secs"]), "hit": [], "demon": demon}
	K._say({"t": "smoke", "x0": from.x, "y0": from.y, "x1": to.x, "y1": to.y, "demon": demon})
	if h.cls == "warlock" and h.has("phantomstep") and h.monsters != null:
		var P: Dictionary = K._T()["phantom"]
		var d := {"x": from.x, "y": from.y, "t": float(P["secs"]), "r": float(P["reach"]), "size": h.RADIUS}
		h.monsters.decoys.append(d)
		K._say({"t": "phantom", "x": from.x, "y": from.y, "secs": P["secs"]})
		K._shadow_of(d)


## Whoever he passes between `a` and `b`, once each: struck, and lit or cursed; one who was so already brings it back a second sooner.
func _tears(a: Vector2, b: Vector2) -> void:
	var B: Dictionary = BIG["shadow"]
	var K = h.kit
	for m in _foes():
		if not _hittable(m) or (mv["hit"] as Array).has(m) or Geometry2D.get_closest_point_to_segment(m.world, a, b).distance_to(m.world) > float(B["reach"]) + m.r:
			continue
		(mv["hit"] as Array).append(m)
		var already: bool = m.burn_t > 0.0 if h.cls == "demon" else m.curse_t > 0.0
		if already:
			sooner("shadow", float(B["sooner"]))
			K._say({"t": "ember", "x": m.world.x, "y": m.world.y})
		if h.cls == "demon":
			var was: String = K._by
			K._by = "step"
			h.hit_monster(m, 0, pct(float(B["dmg"])), (mv["hit"] as Array).size() > 3)
			K._by = was
		else:
			h.hit_monster(m, 0, pct(float(B["dmg"])), (mv["hit"] as Array).size() > 3)
			if not m.dead:
				K._curse_one(m, h.avg_hit(1, 0.6))
		if (mv["hit"] as Array).size() == 1:
			h._landed_on(0)


## Each frame of one of them (roll.gd _advance: he has gone on; `was`, where from).
func _on_the_way(was: Vector2) -> void:
	var k := clampf(float(mv["t"]) / float(mv["dur"]), 0.0, 1.0)
	match str(mv["kind"]):
		"rocket", "shadow":
			if not h.kit.move.is_empty():
				h.kit.move["t"] = maxf(0.0, float(mv["t"]) - float(BIG[mv["kind"]].get("fuse", 0.0)))
			if mv["kind"] == "shadow":
				_tears(was, h.world)
		"jump":
			h.kit.mv["f"] = lerpf(mv.get("f0", HOP[0]), HOP[1], k)
		"":
			if h.has("rollshoulder") and h.cls == "brawler":
				_bowls()


## THE SHOULDER ROLL: whoever he rolls through is bowled aside; elites and bosses stand.
func _bowls() -> void:
	for m in _foes():
		if not _hittable(m) or m.boss or m.elite or (mv["hit"] as Array).has(m) or m.world.distance_to(h.world) > 0.85 + m.r:
			continue
		(mv["hit"] as Array).append(m)
		var dir: Vector2 = mv["dir"]
		var side := Vector2(-dir.y, dir.x)
		if (m.world - h.world).dot(side) < 0.0:
			side = -side
		m.throw_from(m.world - side, 1.2)
		m.stagger_from(h.world)
		_dust(m.world)
		if (mv["hit"] as Array).size() == 1:
			h.sfx.play("hit", -4.0)
			h._shake = maxf(h._shake, 0.08)


## As he comes down out of one of them.
func _comes_down(kind: String) -> void:
	var K = h.kit
	match kind:
		"rocket":
			h.fling_lift = 0.0
			K.move = {}
			K._anim_t = 0.0
			K._say({"t": "blastLand", "x": h.world.x, "y": h.world.y})
			K.land_t = 0.0
			if wears("towline"):
				K.tow_pounds()
		"shadow":
			K.move = {}
			K._anim_t = 0.0
			if h.cls == "demon":
				K._land_t = 0.0
				h.kick(3.0)
				h.sfx.play("slam", linear_to_db(0.5))
		"jump":
			K._shake(2.0)
			h._blast(0, h.world, float(BIG["jump"]["r"]), pct(float(BIG["jump"]["dmg"])), "land", false, -4.0)
			if h.has("vfirestarter"):
				K.r5_primed = true


## TUMBLE SHOT: up out of the roll, an arrow of his tap's at the nearest enemy awake within reach and in sight, free. Whether there was one.
func _tumbles() -> bool:
	var best = null
	var bd := 9.0
	for m in _foes():
		if not _hittable(m) or not h.monsters.friend_hurts(m):
			continue
		var d: float = m.world.distance_to(h.world)
		if d <= bd and h.monsters.friend_sees(h.world, m):
			bd = d
			best = m
	if best == null or h.kit == null:
		return false
	h._turn((best.world - h.world).normalized())
	h.sfx.play("shot", linear_to_db(0.8))
	h.kit._deliver(0, h.world, best.world, 1.0, true)
	return true


# --- ROLL THROUGH A HIT ---

## Whether the roll going on has just kept `who`'s blow off him, and it is the first of theirs in this roll.
func saves(who) -> bool:
	if not busy() or float(mv["t"]) >= float(mv["safe"]) or not h.move_safe():
		return false
	# (whoever laid it may be gone by now, his arrow or his mark still about: all such are one)
	var key = who
	if typeof(who) == TYPE_OBJECT:
		key = who.get_instance_id() if is_instance_valid(who) else "gone"
	if (mv["past"] as Dictionary).has(key):
		return false
	mv["past"][key] = true
	through += 1
	return true


# --- its look ---

func _thrust_look(side: int, t: float) -> Array:
	var on: float = clampf(t / float(mv["dur"]), 0.0, 1.0)
	# (the blow from where it struck; nobody met: as he comes to the end of his way)
	var b: int = int((t - float(mv.get("struck_t", mv["dur"]))) * 30.0 + 0.01) if t >= float(mv.get("struck_t", mv["dur"])) else -1
	var p = painted()
	if p != null and h.arms() == "" and p.named("big_go") >= 0 and p.named("big_end") >= 0:
		if b >= 0:
			return [p.named("big_end"), SKEWER[mini(b, SKEWER.size() - 1)], 1.0, 1.0, 1.0, true]
		return [p.named("big_go"), 1 + int(on * (p.count(h._side, p.named("big_go")) - 1.01)), 1.0, 1.0, 1.0, true]
	var P: Array = THRUST.get(h.arms(), THRUST[""])
	if b >= 0:
		return [P[0], P[2][mini(b, P[2].size() - 1)], 1.0, 1.0, 1.0]
	return [P[0], int(lerpf(P[1][0], P[1][1], on)), 1.0, 1.0, 1.0]


## (what goes in pictures of his own, his kit's: heroes/<class>.gd _own_picture, brawler.gd picture)
const IN_HIS_OWN := ["rocket", "shadow", "jump"]
func look(side: int) -> Array:
	if not busy() or mv["kind"] in IN_HIS_OWN:
		return []
	var kind: String = mv["kind"]
	var t: float = mv["t"]
	var whole: float = float(mv["dur"]) + float(mv["up"])
	if kind == "warp":
		# (she comes together out of nothing as she did: hero.gd phase_in)
		return []
	if kind == "rollthrust":
		return _thrust_look(side, t)
	var k := clampf(t / whole, 0.0, 0.9999)
	# (THE CANNONBALL, his own list, a picture for a picture: his kit says what stands in it, kegs and all)
	if kind == "cnkick" and h.kit.own() and h.art.lists.has("cannonball"):
		return h.kit.named("cannonball", t) + [1.0, 1.0, 1.0]
	# (what the new six go in when it is no roll any more: their own pictures, picked by their kits)
	if kind != "" and h.kit != null and h.kit.has_method("roll_look") and h.kit.own():
		var q: Array = h.kit.roll_look(mv, t)
		if not q.is_empty():
			return q + [1.0, 1.0, 1.0]
	var own := own_list()
	var p = painted()
	if p != null:
		# (its first picture, in which he still stands, is left out: straight out of the run, and out of one roll into the next)
		var np: int = p.count(h._side, own)
		return [own, 1 + int(k * (np - 1)), 1.0, 1.0, 1.0, true]
	if own >= 0:
		return [own, int(k * h._town_moves(side, own).count(side, own)), 1.0, 1.0, 1.0]
	if h.cls == "ranger" and h.art.count(side, 40) > 0:
		return [40, int(k * h.art.count(side, 40)), 1.0, 1.0, 1.0]
	# (no roll of his own: his run played low, and up out of it)
	var nw: int = maxi(1, h.art.count(side, 2))
	var sq := sin(minf(1.0, t / float(mv["dur"])) * PI)
	return [2, int(t * 30.0 * (2.5 if active() else 1.0)) % nw, 1.0 + 0.08 * sq, 1.0 - 0.16 * sq, 1.0]
