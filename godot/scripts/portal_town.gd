## THE PORTAL IS THE ONE WAY OUT OF TOWN, AND THE WAY HOME (portal_run.gd PORTAL_RUN, off): made by town.gd as a town is laid, only then.
##   THE WHEEL (portal.gd) wakes as he walks up to it (WAKES), chooses what portal_run.gd next() has dealt, says so across the screen as the blade
##     falls, and has him once he stands before it (TAKES). Who walks off again is let go: its light closes after SHUTS.
##   HOME he comes out of it (`home`, main.gd _into_light). Nothing comes with him.
##   EVERY OTHER WAY IS NONE: the stairs lie blocked, the gate stays barred, the camp's way on and its hill stair and the Rim's gate do nothing, and
##     none of them says a word (town.gd, city_stair.gd). The pads are gone.
##   A TOWN NOT PAINTED ANEW (`--townanew=0`) has no wheel: its waypoint stands in for it, always awake (waypoint.gd).
extends Node

const PortalRun := preload("res://scripts/portal_run.gd")
const Portal := preload("res://scripts/portal.gd")
## (tiles from the wheel's middle: it wakes; it has him, once open; he has walked off; from there on it may wake again)
const WAKES := 3.3
const TAKES := 3.7
const LEAVES := 4.7
## (come to stand before it as he comes home or in: only a step nearer wakes it)
const NEARER := 2.2
const SHUTS := 3.0

var main
var town
var hero
var wheel = null
## (on his way: the light has him, or he is still flying out of it)
var going := false
var _coming := 0.0
var _armed := false
var _alone := 0.0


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


func _process(dt: float) -> void:
	if wheel == null or hero == null:
		return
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
		_armed = true
	match wheel.state:
		"still":
			var before: bool = hero.world.y > wheel.at.y + 0.2
			if before and _free() and (d < NEARER or (_armed and d < WAKES)):
				_armed = false
				_alone = 0.0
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
	main._hud.floor_card = {"name": str(pick["boss"] if bool(pick["big"]) else pick["name"]), "level": "Level %d" % int(pick["level"]), "t": 0.0, "secs": 2.2, "at": 0.675, "size": 5}


func _gone(_pick: Dictionary) -> void:
	going = true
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
