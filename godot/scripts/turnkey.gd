## FLOOR 2 LONGER, THE CELL ROW: THE TURNKEY AS THE GAME FIGHTS HIM (docs/gameplay/cell_row_and_diggers_breach.md 1f): a champion's
## pack, not a mini-boss (no gate, no intro, no life bar across the screen), a leader of his own with one move more than his warders,
## his own. His numbers are the skeleton champion's, as the floor's file lays them (tools/godot_export.ts: 89 life, his blow 10.2 to
## 15.4, his pace 1.6); his pictures Art's (assets/monsters/turnkey8.*, from all eight sides; their moments turnkey8.json `cell_row`).
## Run as floor 5's keybearers are (keybearers.gd Bearer: his gait, his acts each by its own clock, his reel):
##   THE COSH (his basic blow, within 1.6 tiles; list `attack`): the club wound back and held, then brought down: his whole blow, at
##     the moment his pictures bring it down (`hit`), to a hero within 1.6 tiles before him.
##   THE IRONS (his own move; from 2.5 to 7 tiles, in his sight, once every 8 s at most; list `irons`): unhooked and whirled overhead;
##     his line of throw marked on the floor from him out to 7 tiles in the enemy's pink burning to gold, following the hero, still
##     its last 0.2 s (`unhook` to `hold`); flung at `throw`, flying 14 tiles a second along it; the first thing they meet, the hero
##     (0.6 of his blow, and in irons: 40% slower for 2.5 s, with a Shade's rime the slower of the two: hero.gd chill) or a wall
##     (cell_row.gd draws the line, the flight, the irons on his ankles and lying where they fell).
##   HE FALLS as the champion does; THE KEY lies beside him (or at his feet where beside him is no floor), as floor 5's keys do, taken
##     by walking over it (monsters.gd quest_item "vaultkey"); and HIS GATE RISES (1.1 s: cell_row.gd raise_gate).
extends "res://scripts/keybearers.gd".Bearer

const KB := preload("res://scripts/keybearers.gd")
## (PAINTED ANEW, behind its switch, off: his pictures and what he sends out; none of his rules)
const New := preload("res://scripts/turnkey_anew.gd")

## (his walk: the pace his pictures are painted for; he comes as near as 1.2 tiles, and sets off again past 1.6)
const GAIT := {"pace": 1.6, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.2, "slack": 0.4}
const COSH_REACH := 1.6
const IRONS_NEAR := 2.5
const IRONS_FAR := 7.0
const IRONS_EVERY := 8.0
const IRONS_SHARE := 0.6
## THE KEY'S NAME over it and in the line as it is taken (the plan 1g: "the vault's key")
const KEY_NAME := "Vault key"

var acts: Array = []
var tm: Dictionary = {}


func begun(m) -> void:
	New.dress(m)
	tm = _times()
	var walk: float = m.art.length("walk") if m.art.has("walk") else 1.0
	GAIT_NOW["cycle"] = walk if walk > 0.0 else 1.0
	acts = [
		{"id": "tk_cosh", "clip": "attack", "long": maxf(1.0, m.art.length("attack")), "hit": float(tm.get("hit", 0.8)), "dmg": 1.0,
			"cooldown": 0.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": COSH_REACH},
		{"id": "tk_irons", "clip": "irons", "long": maxf(1.2, m.art.length("irons")), "hit": float(tm.get("throw", 1.05)), "dmg": IRONS_SHARE,
			"cooldown": IRONS_EVERY, "first": 1.0, "after": 0.5, "near": IRONS_NEAR, "far": IRONS_FAR},
	]


## What is shown of him (monster.gd _show): his own lists as ever.
func shown(m) -> Dictionary:
	if New.mine(m):
		New.shows(m)
	return {}


var GAIT_NOW := GAIT.duplicate()


func _gait() -> Dictionary:
	return GAIT_NOW


func _acts() -> Array:
	return acts


static func _times() -> Dictionary:
	var d = JSON.parse_string(FileAccess.get_file_as_string(New.moments()))
	return d.get("cell_row", {}) if d is Dictionary else {}


## The row (cell_row.gd), which draws his line of throw and his irons.
func _row(m):
	var main = m.mgr.main if m.mgr != null else null
	var r = main.get("cell_row") if main != null else null
	return r if r != null and is_instance_valid(r) else null


func _begin(m, a: Dictionary, _dist: float) -> void:
	if a["id"] == "tk_irons":
		var r = _row(m)
		if r != null:
			r.mark = {"from": m.world, "to": m.world + m.face * IRONS_FAR, "k": 0.0}


func _acting(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	match a["id"]:
		"tk_cosh":
			if KB.Kit.at(t0, t1, a["hit"]):
				m.mgr.sfx.play("swing", linear_to_db(0.5))
				if New.mine(m) and _row(m) != null:
					_row(m).thuds.append({"at": m.world + New.axis(m) * New.COSH_AT, "t": 0.0})
				var d: Vector2 = hero.world - m.world
				var l := d.length()
				if l <= COSH_REACH + 0.3 and (l < 0.3 or d.dot(m.face) / l > -0.1) and KB.Kit.can_strike(hero):
					_blow(m, hero, a["dmg"])
					hero.kick(2.0)
		"tk_irons":
			var r = _row(m)
			var hold := float(tm.get("hold", 0.85))
			var unhook := float(tm.get("unhook", 0.26))
			# (his line of throw: from him out to 7 tiles, following the hero, still its last 0.2 s)
			if t1 < hold:
				var to: Vector2 = hero.world - m.world
				if to.length() > 0.01:
					m.face = to.normalized()
				if r != null:
					r.mark = {"from": m.world, "to": m.world + m.face * IRONS_FAR, "k": clampf((t1 - unhook) / (hold - unhook), 0.0, 1.0)}
			elif r != null and not r.mark.is_empty():
				r.mark["k"] = 1.0
			if KB.Kit.at(t0, t1, a["hit"]) and r != null:
				var from: Array = tm.get("from", [0.0, 66.0, 0.0])
				r.irons_fly(m, float(from[1]), m._roll() * float(a["dmg"]))
				if New.mine(m):
					r.irons["hand"] = m.world + New.axis(m) * New.HAND_AT
				m.mgr.sfx.play("lunge", linear_to_db(0.5))


func _ended(m, a: Dictionary) -> void:
	if a["id"] == "tk_irons":
		var r = _row(m)
		if r != null:
			r.mark = {}


## HE FALLS: the key beside him, his gate rising.
func died(m) -> void:
	var hand: int = act["hand"] if act != null else 1
	var at := KB.Kit.beside(m.world, m.face, hand, 0.15, 0.75)
	if New.mine(m):
		at = New.key_at(m)
	if not m.mgr.map.walkable(floori(at.x), floori(at.y)):
		at = m.world
	var key := KB.TempleKey.new()
	key.mgr = m.mgr
	key.at = at
	key.from = m.world
	key.what = "vaultkey"
	key.label_text = KEY_NAME
	m.mgr.stands.add_child(key)
	if New.mine(m):
		New.key_hid(key)
	var r = _row(m)
	if r != null:
		r.key_node = key
		r.mark = {}
		r.raise_gate()
