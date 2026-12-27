## THE WARRIOR MOVES ANEW (src/art/warrior_moves_anew.ts): a heavy man behind a heavier sword. OFF till his yes; `--warriormoves=1` turns it on for a run
## (main.gd). With his great sword (and each unique one) he is shown from the groups <group>-moves (tools/warrior_moves_bake.mjs), painted anew. PICTURES
## ONLY: what his moves do, when and where each strikes, and when he may do the next thing are hero.gd's own and untouched.
##   STRIKE      three cuts in turn while the taps follow each other; after a pause, or a step between, the first again
##   WHIRL       one turn from the side he faces, and he catches himself as he stands; the WHIRLWIND: the first pictures of the same turn, then three turns
##               each lower and wider, round and round on the third; let go, it is brought round to the way he faces
##   STRUCK      a blow while he stands: he is rocked (any step or move cuts it); HIS FALL: seen now; AT REST: one of three habits now and then
## hero.gd asks it at the places marked THE WARRIOR MOVES ANEW; nothing here is asked while the switch is off.
extends RefCounted

static var ON := false

const SWORDS := ["warrior", "warrior-millstone", "warrior-windcutter", "warrior-undertow", "warrior-barndoor", "warrior-whettededge"]
## The lists (baked_hero.gd): the third cut is in the Slam's place (the game never shows that), the whirlwind in a held move's, the habits in the axe's own.
const CUTS := [14, 19, 20]
const TURN := 44
const WIND := 41
const REEL := 46
const LURCH := 47
const FALL := 57
const RESTS := [116, 117, 118]
const FPS := 30.0
const REST_FPS := 20.0
## Every cut lands on its tenth picture, as today's two (hero.gd _strike_frame).
## (how many pictures today's two swings have: a cut is over with the rules when the swing in its place would be)
const TODAY := [37, 28]
const CLIP := {"hit": 10.0 / 30.0, "fps": 30.0}
## The one turn gives over to the whirlwind at this picture, the blade then 48 degrees to the left of the way he faces; the whirlwind's first has it at 62
## and goes 30 a picture; at the end he is caught from this picture, the blade then at 152.
const GIVES := 7
const GIVES_AT := 48.0
const WIND_AT := 62.0
const CATCH := 10
const CATCH_AT := 152.0
## How far each side turns him to his left (warrior_up.ts WU_SPIN), in the order of BakedHero.SIDES.
const SPIN := [0.0, 90.0, -45.0, -90.0, -135.0, 180.0, 135.0, 45.0]
## (the fall's 75 pictures a third quicker than they were drawn, so that he sits and the light is out before main.gd FALL_SEEN, 2 s; then he fades, if he is to rise)
const FALL_FPS := 40.0
const FADE := [2.15, 2.5]

var cut := 0
var ends := 37
## The rules' step at a Strike's beginning, on the screen: the pictures give it back in their first four, and the camera with them.
var step := Vector2.ZERO
var _side := 0
var _off := 0.0
var _go := 0.0
var _struck := -1
var _struck_t := 0.0
var _still := 0.0
var _rest := -1
var _rest_t := 0.0
var _next := 7.0
var _was_rest := 2


## Whether these are his pictures now.
static func of(h) -> bool:
	return ON and h.cls == "warrior" and h.art != null and h.arms() == "" and h.art.moves


## The list a Strike begun now is shown in; `on`: the last one is still in his arms.
func strike(on: bool) -> int:
	cut = (cut + 1) % 3 if on else 0
	_struck = -1
	return CUTS[cut]


## The camera's share of the step (hero.gd _show), `f` pictures into the cut.
func step_left(f: float) -> Vector2:
	return step * maxf(0.0, 1.0 - f / 4.0)


func turn_begins(side: int) -> void:
	_side = side
	_off = -1.0
	_struck = -1


## [side, list, frame] of a turn `age` pictures in; `over`: the whirlwind let go, `k` how far through its follow-through, `side` the way he faces then.
func turn(age: float, wind: bool, over: bool, k: float, side: int) -> Array:
	if not wind or age < GIVES:
		return [_side, TURN, int(age)]
	var front := 0
	# (from where the one turn left the blade, to the nearest picture of the whirlwind's)
	var on := int(age) - GIVES + int(roundf(fposmod(GIVES_AT + SPIN[_side] - WIND_AT, 360.0) / 30.0)) % 12
	if over:
		if _off < 0.0:
			_off = float(on)
			_go = fposmod(CATCH_AT + SPIN[side] - WIND_AT - on * 30.0, 360.0) / 30.0
			if _go < 3.0:
				_go += 12.0
		on = int(roundf(_off + _go * clampf(k, 0.0, 1.0)))
	return [front, WIND, on if on < 36 else 24 + (on - 24) % 12]


## A blow that hurts him: `way` the way it goes, on the floor.
func struck(h, way: Vector2) -> void:
	if h._act != "" or (_struck >= 0 and _struck_t < 0.2):
		return
	_struck = LURCH if way != Vector2.ZERO and way.dot(h.face) > 0.0 else REEL
	_struck_t = 0.0
	# (THE HEROES DRAWN LARGE: what is not drawn large yet is left out, where nothing hangs on it: heroes_first.gd)
	if not h.art.large(_struck):
		_struck = -1


## [list, frame] while he stands and does nothing: struck, a habit, or [] for his stance.
func standing(h, dt: float) -> Array:
	if _struck >= 0:
		_rest = -1
		_still = 0.0
		_struck_t += dt
		if int(_struck_t * FPS) < h.art.count(h._side, _struck):
			return [_struck, int(_struck_t * FPS)]
		_struck = -1
	if h.in_town or not h.art.large(RESTS[0]):
		return []
	_still += dt
	if _rest >= 0:
		_rest_t += dt
		if int(_rest_t * REST_FPS) < h.art.count(h._side, RESTS[_rest]):
			return [RESTS[_rest], int(_rest_t * REST_FPS)]
		_rest = -1
		_still = 0.0
		_next = randf_range(7.0, 12.0)
	# (begun as his breath comes round, so that nothing leaps; never with an enemy near)
	elif _still > _next and int(h._t * h.idle_fps()) % h.art.count(h._side, 0) < 2:
		if h.monsters != null and h.monsters.nearest(h.world, 9.0) != null:
			_still = 0.0
			return []
		_was_rest = (_was_rest + 1) % 3
		_rest = _was_rest
		_rest_t = 0.0
		return [RESTS[_rest], 0]
	return []


## (he runs or does something: whatever he did standing is over)
func moved() -> void:
	_struck = -1
	_rest = -1
	_still = 0.0


static func fall_alpha(t: float, stays: bool) -> float:
	return 1.0 if stays else clampf((FADE[1] - t) / (FADE[1] - FADE[0]), 0.0, 1.0)
