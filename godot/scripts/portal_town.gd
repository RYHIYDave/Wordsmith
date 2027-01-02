## THE PORTAL IS THE ONE WAY OUT OF TOWN, AND THE WAY HOME (portal_run.gd PORTAL_RUN, off): made by town.gd as a town is laid, only then.
##   THE WHEEL (portal.gd) wakes only when it is TOUCHED (`ask`; or used, standing before it, with a key), never as he passes: 26 Dec 2026, his words:
##     “Wait to do the portal animation until you tap on the portal.  The town is not that big and getting close enough to trigger that animation
##     happens too often”. Touched from afar he walks to it first (touch.gd). It chooses what portal_run.gd next() has dealt, says so across the
##     screen as the blade falls, and has him once he stands before it (TAKES). Who walks off again is let go: its light closes after SHUTS.
##   HOME he comes out of it (`home`, main.gd _into_light). Nothing comes with him.
##   EVERY OTHER WAY IS NONE: the stairs lie blocked, the gate stays barred, the camp's way on and its hill stair and the Rim's gate do nothing, and
##     none of them says a word (town.gd, city_stair.gd). The pads are gone.
##   A HERO'S FIRST MINUTE (level 1 not won): he stands between the ring and the wheel, which goes slowly round; the first talk opens by itself
##     (town_talk.gd); then only a ghost of the touch on the wheel (hud.gd _first_hint), till he touches it.
##   NOTHING LIES OVER THE WHEEL WHILE IT WORKS (`bare`: hud.gd): from its first turn the screen's own things and the names over heads are away, and what
##     is being said is over. It waits till that has been up long enough to be read (READ).
##   A TOWN NOT PAINTED ANEW (`--townanew=0`) has no wheel: its waypoint stands in for it, always awake (waypoint.gd).
extends Node

const PortalRun := preload("res://scripts/portal_run.gd")
const Portal := preload("res://scripts/portal.gd")
## (tiles from the wheel's middle: it is used from so near; it has him, once open; he has walked off)
# (as far as TAKES: a touch leaves him up to 0.7 short of the spot before it, LANDS, 3.6 from the wheel if he comes straight up to it; at 3.5 it never answered him there)
const USES := 3.7
const TAKES := 3.7
const LEAVES := 4.7
const SHUTS := 3.0
## (seconds after he has landed, till the first word of what to do)
const AFTER := 1.5
## (a hero's first minute: how fast the wheel goes round, stones a second; how long the screen stays empty for him)
const IDLES := 1.6
const EMPTY := 25.0
## (where he stands then, from the wheel's middle, tiles; which way he looks)
const FIRST := Vector2(-3.5, 4.6)

var main
var town
var hero
var wheel = null
## (on his way: the light has him, or he is still flying out of it)
var going := false
var _coming := 0.0
## (touched, or used: it turns as soon as he stands before it)
var _asked := false
## (tiles he has walked by his own thumb, not sent by a touch)
var _steered := 0.0
var _was_at := Vector2.INF
var _alone := 0.0
var _placed := false
## (seconds on his feet in this town)
var stood := 0.0
## (since the first talk was over; he has gone about something else)
var _walks := -1.0
var _busy := false
var _thrown := false


static func painted(main, where: String) -> bool:
	return PortalRun.on() and Portal.PORTAL and main.prison_anew != null and Portal.made({"town": "hall", "camp": "camp", "rim": "rim"}.get(where, "none"))


func _ready() -> void:
	wheel = town.portal
	if wheel == null:
		return
	wheel.holds = true
	wheel.locked.connect(_locked)
	wheel.gone_in.connect(_gone)


func far() -> float:
	return Vector2(wheel.at.x, wheel.at.y).distance_to(hero.world)


## Nothing else has him: no page open, no talk, not on his way.
func _free() -> bool:
	return hero.alive and not going and _coming <= 0.0 and not main._going and not main._inv.visible and main._title == null and main._cards == null and main.talk_up() == false


## A hero who has yet to win level 1; `first`: and no hero of this player's fell before him.
func newcomer() -> bool:
	return PortalRun._his(main) and int(main.endless) <= 0 and PortalRun.level(main) == 1


func first() -> bool:
	return newcomer() and not town.talker.told(main).get("after", false)


## THE FIRST STEPS: the talk is over, the wheel is his to walk into.
func first_walk() -> bool:
	return wheel != null and first() and _walks >= 0.0 and _walks < EMPTY and not _busy and not going and wheel.state == "still"


## What to do with it, till he has done it once; "" from then on.
func hint() -> String:
	if not first_walk() or _asked:
		return ""
	if main._touch != null and main._touch.on:
		return "TAP THE PORTAL"
	# (with a key or a pad: how to walk, and before it its own prompt)
	if hero.walked >= 3.0:
		return ""
	var s := str(main.guide._move_banner()["text"])
	main.guide.gesture = {}
	return s


## Where he stands to use it.
func spot() -> Vector2:
	return Vector2(wheel.at.x + wheel.LANDS.x, wheel.at.y + wheel.LANDS.y)


## It may be used from where he stands.
func near() -> bool:
	return wheel != null and wheel.state == "still" and settled() and _free() and hero.world.y > wheel.at.y + 0.2 and far() < USES


## TOUCHED, or used.
func ask() -> void:
	if wheel != null and wheel.state == "still" and not going:
		_asked = true


## Where the wheel is on the screen, the view's dots.
func on_screen() -> Rect2:
	var T: Transform2D = wheel.get_global_transform_with_canvas()
	return Rect2(T * wheel.middle(), Vector2.ZERO).grow_individual(112.0 * T.x.x, 132.0 * T.x.x, 112.0 * T.x.x, 126.0 * T.x.x)


func talk_over() -> void:
	if first():
		_walks = 0.0
	else:
		# (whoever plays has walked before)
		hero.walked = maxf(hero.walked, 3.0)


## The wheel is at work, or he is not yet on his feet.
func stage() -> bool:
	return wheel != null and (going or _coming > 0.0 or wheel.state in ["turning", "open", "taking", "gone"])


## NOTHING ELSE ON THE SCREEN.
func bare() -> bool:
	if wheel == null:
		return false
	return stage() or first_walk() or (first() and not _busy and (town.talker.due() == "met" or main.talk_up()))


## What to do next may be said: he is on his feet, and has been for a moment if he was thrown home.
func may_tell() -> bool:
	return settled() and (not _thrown or stood >= AFTER)


func _place() -> void:
	if _placed or wheel == null:
		return
	_placed = true
	# (out of the black, nothing on the screen from the first)
	if bare() and main._hud != null:
		main._hud.stage = 0.0
	if not newcomer() or town.talker.told(main).get("met", false) or main._going:
		return
	hero.world = main._free_near(Vector2(wheel.at.x, wheel.at.y) + FIRST)
	hero.home = hero.world
	hero.face = Vector2(0.7071, -0.7071)
	hero._place()


func _process(dt: float) -> void:
	if wheel == null or hero == null:
		return
	if not _placed:
		_place()
	if settled():
		stood += dt
	if main._inv.visible or main._mini.open != "":
		_busy = true
	if _walks >= 0.0:
		_walks += dt
	wheel.idles = IDLES if newcomer() and wheel.state == "still" and not _busy else 0.0
	if _coming > 0.0:
		_come(dt)
		return
	if going:
		# (no thumb moves him till the level is there: the wheel lets him go as it has him)
		if wheel.state == "gone":
			hero.scene_pace = 0.0001
		return
	var d := far()
	if d > LEAVES:
		_asked = false
	if _was_at != Vector2.INF and (main._touch == null or main._touch.errand.is_empty()):
		_steered += minf(0.5, hero.world.distance_to(_was_at))
	_was_at = hero.world
	match wheel.state:
		"still":
			if _asked and near():
				_asked = false
				_alone = 0.0
				# (nothing said stands over it)
				if main._speech != null and not main._speech.talk_line.is_empty():
					main._speech.talk_line["long"] = minf(float(main._speech.talk_line["long"]), float(main._speech.talk_line["t"]) + 0.2)
				# (THE NEXT FLOOR OFFERED WARPED, warps.gd: he chooses first, and the wheel turns on his word)
				var offer: String = main.Warps.offered(main)
				if offer != "":
					preload("res://scripts/warp_choice.gd").open(main, offer, int(PortalRun.next(main)["level"]), func() -> void: wheel.begin(PortalRun.next(main)))
				else:
					wheel.begin(PortalRun.next(main))
		"open":
			# (it has him if he stands there; who has gone is let go)
			wheel.holds = d > TAKES or not _free()
			if wheel.holds:
				_alone += dt
				if _alone > SHUTS:
					wheel.rest()
					if main._hud != null:
						main._hud.floor_card = {}
			else:
				_alone = 0.0
		"taking":
			going = true


## The blade has fallen: where it leads, across the screen.
func _locked(pick: Dictionary) -> void:
	if main._hud == null or far() > LEAVES:
		return
	# (every fifth: whose it is, who looks out of it already)
	main._hud.floor_card = {"name": str(pick["boss"] if bool(pick["big"]) else pick["name"]), "level": "Floor %d" % int(pick["level"]), "t": 0.0, "secs": 2.2, "at": 0.66, "size": 5}


func _gone(_pick: Dictionary) -> void:
	going = true
	# (he knows how to walk, guide.gd STEPS; one who has only touched the wheel is shown how in level 1)
	if first() and main._touch != null and main._touch.on and _steered < 2.0:
		hero.walked = 0.0
	else:
		hero.walked = maxf(hero.walked, 3.0)
	main.go_portal()


## Thrown home out of it.
func home() -> void:
	if wheel == null:
		return
	hero.visible = false
	hero.world = Vector2(wheel.at.x + wheel.LANDS.x, wheel.at.y + wheel.LANDS.y)
	hero.home = hero.world
	hero._place()
	_coming = 0.001
	_thrown = true
	# (what the level said as it was won is over, and his own word on it: it would stand over the wheel)
	if main._speech != null:
		main._speech.quip = {}
		main._speech._arrival = {}
	if main.loot != null:
		main.loot.msgs = main.loot.msgs.filter(func(m): return not str(m["text"]).begins_with("The floor is won"))
	_placed = true


func _come(dt: float) -> void:
	var was := _coming
	_coming += dt
	# (a breath, for the screen to come out of the light; from there on the wheel holds him, and lets him go as he stands)
	if _coming < 0.3:
		hero.scene_pace = 0.0001
	elif was < 0.3:
		wheel.come_out()
	elif _coming > 0.4 and hero.visible:
		_coming = 0.0


## He is seen again and on his own feet.
func settled() -> bool:
	return not going and _coming <= 0.0
