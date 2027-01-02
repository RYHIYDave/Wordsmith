## THE GREAT FURNACE (portal_run.gd's card of floor 3): the Stoker is the floor's boss, his great hall the end of the way: great_furnace.gd. (Till 2 Jan 2027 this turned the old prison
## floor round for him: its way ended at his small room then. `side`, `turned`, `chill` are what was asked of that: nothing is turned, closed or cold any more.)
extends RefCounted

const Great := preload("res://scripts/great_furnace.gd")

static var turned := false
static var side := {}
static var chill: Image = null


## (portal_run.gd on_map) The map just read.
static func lay(map) -> void:
	Great.lay(map)


## (portal_run.gd one_boss) Whether pack `id` of the floor's own stands where he comes out: none does.
static func cleared(_map, _id: int) -> bool:
	return false


## (main.gd _build, the place drawn)
static func furnish(_main) -> void:
	pass
