## THE WARDEN DRAWN ANEW (art/warden2_sculpt.ts; tools/godot_bake_warden2.ts): the boss of floor 1 sculpted, painted truly from all
## eight sides, baked into assets/monsters/warden2.*; the old one stays as it is beside him. BEHIND HIS SWITCH, OFF:
## `--wardenredraw=1` sets it on for a run (main.gd). Drawn so only once he has every list his fight plays (`ready`); so far he has
## his looks only, so with the switch on the old one is still drawn, but for a check that asks (`PARTIAL_OK`).
extends RefCounted

static var WARDEN_REDRAW := false
## (for a check only: drawn so though he has not every list yet)
static var PARTIAL_OK := false
const DRAWN := "warden2"
## (what his fight plays of the old Warden's lists, godot/assets/monsters/lists.json "warden": his `heavy` nothing plays)
const NEEDS := ["idle", "walk", "attack", "die", "swing", "summon", "lockdown"]

static var _lists = null


## His lists as baked (warden2_lists.json): {sides, lists: [{name, fps}]}; null if he has not been baked.
static func lists_of() -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % DRAWN
	if _lists == null and FileAccess.file_exists(path):
		_lists = JSON.parse_string(FileAccess.get_file_as_string(path))
	return _lists


## What of the old Warden's lists he has not yet.
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


static func ready() -> bool:
	return lists_of() is Dictionary and FileAccess.file_exists("res://assets/monsters/%s.json" % DRAWN) and missing().is_empty()


## The figure a monster is drawn from, the switch as it is (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if WARDEN_REDRAW and figure == "warden" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure


## Whether this one is drawn anew.
static func drawn(m) -> bool:
	return m != null and is_instance_valid(m) and m.get("art") != null and m.art.name == DRAWN


## HIS SWING HAS COME DOWN, on the hero or on the floor: the screen shakes with it, and the flags break under it. Only what is seen
## and heard: whom it strikes, how hard and when are the fight's own, untouched.
static func landed(m, hero) -> void:
	if hero != null and hero.world.distance_to(m.world) < 9.0:
		hero.kick(5.0)
	m.mgr.sfx.play("slam", -2.0)


## HE DRAGS HIS MAUL as he walks: a scratch left along the flags under its head (warden2_scratch.gd), made for him the first time.
static func drag(m) -> void:
	if m._list != "walk" and not m.has_meta("scratch"):
		return
	if not m.has_meta("scratch") or not is_instance_valid(m.get_meta("scratch")):
		if m.mgr.perils == null:
			return
		var n = load("res://scripts/act1/warden2_scratch.gd").new()
		n.who = m
		var floor_: Node = m.mgr.perils.get_parent()
		floor_.add_child(n)
		floor_.move_child(n, m.mgr.perils.get_index())
		m.set_meta("scratch", n)
