## THE WARRIOR'S BIG MOVE, THE BATTLE AXE'S: THE LEAPING CHOP, a charge (aimed_move.gd). He crouches, the axe drawn back, and a ring slides out along the aim, 2, 4
## and 6 tiles by the step; let go, he leaps to it and splits the floor: 160%, 260%, 420% of his tap to everything in the ring (let go before the first step, a hop of 1.2
## tiles for 100%). At full whoever is not a boss is thrown back and Staggered.
##   TWIN: a second blow a moment later, a little wider, at its share; OF ECHOES a weaker one after it.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "LEAPING CHOP", "verb": "LEAP AND CHOP", "icon": "leap", "hit": 4.2,
	"text": "Swipe and hold: crouch and aim. Let go: leap 2, 4 or 6 tiles, the longer you held, and split the floor, hitting every enemy within 1.6 tiles for 160%, 260% or 420% of your TAP's damage. A full charge also knocks back and applies Stagger. You cannot be hurt while you leap.",
	"kind": "charge", "mark": "ring", "reach": [1.2, 2.0, 4.0, 6.0], "r": 1.6, "braced": true,
	"go": [0.24, 0.28, 0.34, 0.4], "still": 0.3, "safe": true, "mana": 14.0, "cast": "leap",
	"pics": {"big_in": {"list": 123}, "big_1": {"list": 123, "from": 5, "to": 5}, "big_go": {"list": 39}, "big_end": {"list": 45}},
	"sound_in": ["swing", -12.0], "sound_go": ["lunge", -5.0],
}
## (his painted moves: painted_moves.gd, warrior/BAKED.md)
const PAINTED := {"pics": {}}
const N := {"dmg": [1.0, 1.6, 2.6, 4.2], "twin_after": 0.28, "throw": 1.4}

var _from := Vector2.ZERO
var _to := Vector2.ZERO


func go(_n: int, at: Vector2) -> void:
	_from = h.world
	_to = at
	h.sfx.play("dodge", -5.0)


func going(_dt: float, k: float) -> void:
	h.world = _from.lerp(_to, k)
	if last_step >= 2:
		ghost()


func landed(n: int) -> void:
	var at: Vector2 = h.world
	var on := dir
	var k: float = N["dmg"][n]
	for m in blast(at, radius(), k, on, n):
		if n == 3 and not m.dead and not m.boss:
			m.throw_from(at, float(N["throw"]))
			m.stagger_from(at)
	# (THE ROLL IS FREE; UNIQUE ITEMS: Widowfall, a Cleave all round him as he lands, as his old chop's was: warrior_arms.gd _land; that whom it strikes bleeds is hero.gd hit_monster's)
	if Aimed.FreeWords.on() and h.uniques != null and h.uniques.wears("widowfall"):
		var WF: Dictionary = h.uniques.ut["widow"]
		h._tell({"t": "unique", "id": "widowfall", "what": "cleave", "x": at.x, "y": at.y, "r": WF["r"]})
		h.uniques._say({"id": "widowfall", "what": "cleave"})
		h._blast(2, at, float(WF["r"]), k * float(h.loadout.r(2)["count_dmg"]) * Aimed.of_tap(h) * float(WF["share"]), "whirl", false, -4.0)
	h.kick(2.0 + 1.5 * n)
	h.sfx.play("slam", -5.0 + n)
	var r2: Dictionary = h.loadout.r(2)
	if int(r2["count"]) > 1:
		h.kit._after(float(N["twin_after"]), func() -> void: blast(at, radius() * 1.15, k, on, 1))
	if float(r2["echo"]) > 0.0:
		h.kit._after(float(N["twin_after"]) * 2.0, func() -> void: blast(at, radius(), k * float(h.loadout.r(2)["echo"]), on, 1))
