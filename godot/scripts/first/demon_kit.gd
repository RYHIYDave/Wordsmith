## THE DEMON DRAWN NEW, A BEAST OFF ITS LEASH (first.gd `kit_of`): what of his rules is another, by the owner's pick of 2 January 2027: Claw Rake is three hits, his left, his right, then both claws rip apart.
## The third takes what the other two give up: three rakes do what three did, in the same time. Everything else is heroes/demon.gd's.
extends "res://scripts/heroes/demon.gd"

## (shares of the rake's own damage; together three)
const SHARE := [0.86, 0.86, 1.28]
## (a check of what his cards say lays them even)
var shares: Array = SHARE
## How long the third is wound up (both claws go in first, its blow is the twentieth of its pictures), and of the time between two rakes at most this much: the next begins when it always did.
const THIRD_WIND := 0.6

## Which rake of the three this is (0 to 2), and which struck last.
var blow := -1
var struck := 0


func look_path() -> String:
	return "res://scripts/first/demon_look.gd"


func _use_basic(at: Vector2) -> void:
	blow = (blow + 1) % 3 if combo_t > 0.0 else 0
	super(at)


func _begin(i: int, at: Vector2, wind: float) -> void:
	if i == 0 and blow == 2:
		wind = minf(wind * THIRD_WIND / float(_def(0)["windup"]), THIRD_WIND * swing_t)
	super(i, at, wind)
	if i == 0:
		attack["blow"] = blow


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	if i == 0:
		if primary:
			struck = int(attack.get("blow", 0))
		frac *= float(shares[struck])
	super(i, from, to, frac, primary)


## (class_words.gd, FINISHER) Whether this rake is the last of the three.
func combo_ends() -> bool:
	return struck == 2


func clear() -> void:
	super()
	blow = -1


## THE FLOOR TORN UP ALONG HIS STRAIN (first/demon_look.gd): who would be ripped now.
func fuel() -> Array:
	return _fuel()


## (his painted points are first/demon.gd's own: demon_look.gd asks there)
func picture(side: int) -> Array:
	var p := super(side)
	shown = [side, -1, 0]
	return p


## A rake landed: the picture holds and the struck one answers as with every hero drawn new (first/answers.gd); nothing shakes, and the world does not stop besides.
func _rake_landed() -> void:
	pass


## Hellwave, every third rake: 60% as its card says, whichever of the three it goes out with.
func _rake_done(at: Vector2, way: Vector2, frac: float) -> void:
	super(at, way, frac / float(shares[struck]))
