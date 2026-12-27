## THE RANGER'S COMPANIONS (game/companions.ts; game.ts petsWanted, petBeside, pickCompanion, pickCollarCompanion, updatePets, stepPet,
## petBite; render/render.ts drawPets): on in the released game. Two talents on his tree, one on each feather: the HUNTING COMPANION
## (a hawk, a snake or a wolf) and the WILD COMPANION (a bat, a fox or a tortoise); each brings one of its three, the one picked (in
## town, on its card on the TALENTS page; the first of the three until then). It keeps by him, goes for an enemy awake near him and
## bites it, and each bite does what one of his words does: the hawk's marks it (Precise: his next hit on it a certain critical),
## the snake's poisons it, the wolf's holds it in place a moment (Binding), the bat's heals him a little (Leeching), the fox's gives
## him a burst of speed (Swift), the tortoise's a brief shield (Guarding; it keeps close by him). A bite is a share of his own hit.
## Nothing fights them. Left far behind, one is at his side again. His Rally, faster and harder while it lasts. THE PACK COLLAR (a
## unique, the Ranger's own amulet): one more, of a list of his companion talents' (the hunting list with neither), never one he
## has out, picked on its card in town; until picked the next in the list after his own.
## Their pictures the art chat's, baked by the game's own baker (tools/godot_companions.mjs: assets/companions); drawn as the game
## draws them: from in front or behind as it faces, mirrored for the screen's left, standing, going (frames by the ground covered),
## biting; a soft shadow; coming in over a third of a second.
## The picks are kept with his talents' picks (hero.gd `picks`: "pet:hunt", "pet:wild", "pet:collar"), so a save keeps them.
extends Node

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const Words := preload("res://scripts/words.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/companions"
const GROUPS := ["hunt", "wild"]

## THE SIX PAINTED ANEW beside the Ranger's new paint (src/art/companions_anew.ts, tools/godot_companions_anew.ts), OFF: with it on each is drawn from
## `<kind>_anew`, four true sides and none mirrored, in the same lists at the same moments (companions.json, read for both), over a shade of its own
## shape, and its picture stands on the button it is picked with. No rule asks for it. `--animalsanew=1` on for a run (main.gd); on the test page with
## the heroes' new paint.
static var COMPANIONS_ANEW := false
static var _anew := {}
static var _icons: Texture2D = null


## What goes with the new pictures: {shade: {kind: {long, wide, dark, bite}}, icon, icons}.
static func anew() -> Dictionary:
	if _anew.is_empty():
		_anew = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/companions_anew.json"))
	return _anew


## A kind's icon: [the sheet, its place on it]; empty with the switch off.
static func icon(kind: String) -> Array:
	if not COMPANIONS_ANEW or not anew()["icons"].has(kind):
		return []
	if _icons == null:
		_icons = load(DIR + "/companions_anew_icons.png")
	var s := float(anew()["icon"])
	return [_icons, Rect2(s * (anew()["icons"] as Array).find(kind), 0, s, s)]

var main
var hero
var D := {}
var _figures := {}
## Those out: {kind, group, at, f, act, act_t, did, target, cd, walked, seat, sprite}
var pets: Array = []
var _clock := 0.0
var told: Array = []


func _ready() -> void:
	D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/companions.json"))


func _art(kind: String):
	var name := kind + "_anew" if COMPANIONS_ANEW else kind
	if not _figures.has(name):
		_figures[name] = BakedFigure.new(DIR, name, {name: D["lists"][kind]})
	return _figures[name]


func _says(e: Dictionary) -> void:
	told.append(e)
	if told.size() > 64:
		told.pop_front()


# --- their own sounds, with the new pictures (docs/audit/2026-12-26/sounds/ranger_animals/HOW.md); with the switch off all sounds as it did ---

## A bite's own sound begins so long before the bite lands: its snap lies there.
const SNAP := 0.1
## At most two bites are heard at once, of all of them, the second softer. (A bite's sound is about so long.)
const AT_ONCE := 0.3
var _snaps: Array = []


## One is taken: its call.
func _call(kind: String) -> void:
	if COMPANIONS_ANEW:
		hero.sfx.play("pet_%s_call" % kind)
	else:
		hero.sfx.play("trapSet", linear_to_db(0.4))


func _snap(kind: String) -> void:
	_snaps = _snaps.filter(func(at): return _clock - at < AT_ONCE)
	if _snaps.size() < 2:
		hero.sfx.play("pet_%s_bite" % kind, 0.0 if _snaps.is_empty() else -4.0)
		_snaps.append(_clock)


# --- the picks ---

## (companions.ts pickedIn) The kind picked for a group: the one picked if it is of that group, else the first of its three.
func picked_in(group: String) -> String:
	var kinds: Array = D["groups"][group]["kinds"]
	var p = hero.picks.get("pet:" + group)
	return str(p) if p != null and kinds.has(p) else str(kinds[0])


func groups_taken() -> Array:
	return GROUPS.filter(func(g): return hero.talents.has(D["groups"][g]["talent"]))


## (companions.ts collarChoices) What the Pack Collar's companion may be: of the lists of his companion talents (none: the hunting
## list), never one of his own picks.
func collar_choices() -> Array:
	if hero.cls != "ranger":
		return []
	var gs := groups_taken()
	var own: Array = gs.map(func(g): return picked_in(g))
	var out: Array = []
	for g in (gs if not gs.is_empty() else ["hunt"]):
		for k in D["groups"][g]["kinds"]:
			if not own.has(k):
				out.append(k)
	return out


## (companions.ts collarPick) The Pack Collar's companion: the one picked on it while it may be; else the next after his first pick.
func collar_pick() -> String:
	var can := collar_choices()
	var c = hero.picks.get("pet:collar")
	if c != null and can.has(c):
		return str(c)
	var gs := groups_taken()
	if gs.is_empty():
		return str(D["groups"]["hunt"]["kinds"][0])
	var kinds: Array = D["groups"][gs[0]]["kinds"]
	return str(kinds[(kinds.find(picked_in(gs[0])) + 1) % kinds.size()])


func _group_of(kind: String) -> String:
	return "hunt" if (D["groups"]["hunt"]["kinds"] as Array).has(kind) else "wild"


## (game.ts pickCompanion) Pick `kind` for its group: in town only, the talent that brings it taken. "" if picked, else why not.
func pick(kind: String) -> String:
	if hero.cls != "ranger":
		return "Not yours"
	if not _in_town():
		return "Choose companion in town"
	var g := _group_of(kind)
	if not hero.talents.has(D["groups"][g]["talent"]):
		return "Learn the companion's talent first"
	hero.picks["pet:" + g] = kind
	# (the one let go goes, its picture with it: left, it stood frozen where it was till he left, one more with each pick; the bug
	# hunt's fourth round, 25 Nov 2026)
	for p in pets:
		if p["group"] == g and p["seat"] < 2 and p["sprite"] != null and is_instance_valid(p["sprite"]):
			p["sprite"].queue_free()
	pets = pets.filter(func(p): return p["group"] != g or p["seat"] >= 2)
	_call(kind)
	return ""


## (game.ts pickCollarCompanion) The Pack Collar's companion picked (in town only).
func pick_collar(kind: String) -> String:
	if not _in_town():
		return "Choose companion in town"
	if not collar_choices().has(kind):
		return "The Pack Collar cannot call that companion"
	hero.picks["pet:collar"] = kind
	_call(kind)
	return ""


func _in_town() -> bool:
	return main != null and main.is_home(main.place)


# --- each step ---

## (game.ts petsWanted) The kinds he should have out now: one for each companion talent taken; the Pack Collar's, one more.
func wanted() -> Array:
	if hero.cls != "ranger":
		return []
	var want: Array = []
	for g in groups_taken():
		want.append({"group": g, "kind": picked_in(g)})
	if hero.uniques != null and hero.uniques.wears("packcollar"):
		var k := collar_pick()
		want.append({"group": _group_of(k), "kind": k})
	return want


## (game.ts petSpot) Where companion `seat` keeps by him, `back` behind: the hunting one at his right, the wild at his left, the
## Pack Collar's behind him.
func _spot(seat: int, back: float) -> Vector2:
	var near: float = D["tune"]["near"]
	var side := (1.0 if seat == 0 else (-1.0 if seat == 1 else 0.0)) * near
	if seat >= 2:
		back += near
	var f: Vector2 = hero.face
	return Vector2(hero.world.x - f.y * side - f.x * back, hero.world.y + f.x * side - f.y * back)


func _beside(kind: String, group: String, seat: int) -> Dictionary:
	var s := _spot(seat, 0.4)
	var at: Vector2 = s if hero.monsters != null and hero.monsters.clear(s.x, s.y, 0.25) else hero.world
	hero._tell({"t": "petArrive", "kind": kind, "x": at.x, "y": at.y})
	_says({"what": "arrive", "kind": kind})
	return {"kind": kind, "group": group, "at": at, "f": hero.face, "act": "arrive", "act_t": 0.0, "did": false, "target": null, "cd": 0.0,
		"walked": 0.0, "seat": seat, "sprite": null}


func _process(dt: float) -> void:
	_clock += dt
	if hero == null:
		return
	var out: bool = hero.alive and hero.map != null and hero.monsters != null and is_instance_valid(hero.monsters)
	# (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR, town_cage_ride.gd: while its film has him, he under the hall's floor, none is
	# out in the hall before him (they stood on the shut hatch); they are at his side again, coming in as they do, once he is out)
	if out and main != null and main.town != null and main.town.cage != null and main.town.cage.state == "rising":
		out = false
	var want: Array = wanted() if out else []
	var keep: Array = []
	for p in pets:
		if want.any(func(w): return w["group"] == p["group"] and w["kind"] == p["kind"]):
			keep.append(p)
		elif p["sprite"] != null and is_instance_valid(p["sprite"]):
			p["sprite"].queue_free()
	pets = keep
	# (each wanted one its place, those kept moved to theirs: the collar's wolf picked as his hunting companion kept the place behind
	# him, the collar's new one took it too, the two on one spot and his right side empty; the bug hunt's fourth round)
	var placed: Array = []
	for n in want.size():
		var w: Dictionary = want[n]
		# (the Pack Collar's may be a second of the same group: it keeps the third place)
		var first := -1
		for q in want.size():
			if want[q]["group"] == w["group"]:
				first = q
				break
		var seat: int = 2 if n >= 2 or first != n else (0 if w["group"] == "hunt" else 1)
		var found := -1
		for k in pets.size():
			if not placed.has(k) and pets[k]["group"] == w["group"] and pets[k]["kind"] == w["kind"]:
				found = k
				break
		if found >= 0:
			pets[found]["seat"] = seat
			placed.append(found)
			continue
		pets.append(_beside(w["kind"], w["group"], seat))
		placed.append(pets.size() - 1)
	for p in pets:
		_step(p, dt)
		_show(p)


## (game.ts stepPet) Companion `p`, each step.
func _step(p: Dictionary, dt: float) -> void:
	var C: Dictionary = D["tune"]
	var K: Dictionary = C["kinds"][p["kind"]]
	p["act_t"] = float(p["act_t"]) + dt
	# (THE RANGER'S RALLY: his companions' waits run out faster while it lasts)
	var rally: bool = hero.kit != null and float(hero.kit.get("rally_t") if hero.kit.get("rally_t") != null else 0.0) > 0.0
	p["cd"] = maxf(0.0, float(p["cd"]) - dt * (1.0 + float(D["rally"]["atk"]) / 100.0 if rally else 1.0))
	# (left far behind, or somewhere it may not stand: at his side again)
	var at: Vector2 = p["at"]
	if at.distance_to(hero.world) > float(C["lost"]) or not hero.monsters.clear(at.x, at.y, 0.2):
		var q := _beside(p["kind"], p["group"], int(p["seat"]))
		p["at"] = q["at"]
		p["act"] = "arrive"
		p["act_t"] = 0.0
		return
	if p["act"] == "arrive":
		if float(p["act_t"]) >= 0.3:
			p["act"] = "stand"
		return
	# (a boss's entrance holds him, scene_safe.gd: they stand and look on)
	if hero.scene_on:
		if p["act"] != "stand":
			p["act"] = "stand"
			p["act_t"] = 0.0
		p["f"] = hero.face
		return
	if p["act"] == "bite":
		if COMPANIONS_ANEW and not p["heard"] and float(p["act_t"]) >= float(C["bite"]["hit"]) - SNAP:
			p["heard"] = true
			_snap(p["kind"])
		if not p["did"] and float(p["act_t"]) >= float(C["bite"]["hit"]):
			p["did"] = true
			var m = p["target"]
			if m != null and is_instance_valid(m) and not m.dead and m.world.distance_to(at) <= float(K["reach"]) + m.r + 0.6:
				_bite(p, m)
		if float(p["act_t"]) >= float(C["bite"]["long"]):
			p["act"] = "stand"
			p["act_t"] = 0.0
			p["cd"] = float(K["every"])
		return
	# STANDING OR GOING: what to go for (awake, near him, seen by it; the tortoise only what is near him)
	var leash: float = float(C["tortoiseLeash"]) if p["kind"] == "tortoise" else float(C["leash"])
	var best = null
	var bd := 1e9
	for m in hero.monsters.list:
		if not is_instance_valid(m) or m.dead or not m.seen or m.state == "sleep" or hero.monsters.shut_in(m) or not hero.monsters.friend_hurts(m):
			continue
		if m.world.distance_to(hero.world) > leash:
			continue
		var d: float = m.world.distance_to(at) - m.r
		if d < bd and hero.monsters.friend_sees(at, m):
			bd = d
			best = m
	if best != null and bd <= float(K["reach"]) and float(p["cd"]) <= 0.0:
		_face(p, best.world)
		p["act"] = "bite"
		p["act_t"] = 0.0
		p["did"] = false
		p["heard"] = false
		p["gives"] = Vector2.ZERO
		p["climbs"] = 0.0
		p["target"] = best
		return
	var goal: Vector2
	var stop: float
	if best != null and bd > float(K["reach"]) * 0.8:
		goal = best.world
		stop = float(K["reach"]) * 0.6 + best.r
	elif best != null:
		_face(p, best.world)
		goal = at
		stop = 1.0
	else:
		goal = _spot(int(p["seat"]), 0.5)
		stop = 0.35
	var d := goal.distance_to(at)
	if d > stop:
		var to: Vector2 = at + (goal - at) / d * minf(d - stop, float(C["speed"]) * dt)
		var moved := 0.0
		if hero.map != null:
			to = hero.map.slide(at, 0.25, to - at)
		moved = to.distance_to(at)
		if moved > 0.001:
			p["f"] = (to - at) / moved
		p["at"] = to
		p["walked"] = float(p["walked"]) + moved
		p["act"] = "walk" if moved > 0.001 else "stand"
	else:
		p["act"] = "stand"
		if best == null:
			p["f"] = hero.face


func _face(p: Dictionary, to: Vector2) -> void:
	var d: Vector2 = to - p["at"]
	if d.length() > 0.05:
		p["f"] = d.normalized()


## (game.ts petBite) A companion's bite landing on `m`: a share of his own hit (none of his words), and what its kind's word does.
func _bite(p: Dictionary, m) -> void:
	var K: Dictionary = D["tune"]["kinds"]
	var st: Dictionary = hero.stats
	var rally: bool = hero.kit != null and float(hero.kit.get("rally_t") if hero.kit.get("rally_t") != null else 0.0) > 0.0
	var dmg: float = randf_range(float(st["dmg_min"]), float(st["dmg_max"])) * float(K[p["kind"]]["share"]) * (1.0 + (float(st["dmg_pct"]) + float(st["phys_pct"]) + hero.might) / 100.0) * (1.0 + float(D["rally"]["dmg"]) / 100.0 if rally else 1.0)
	var crit: bool = randf() * 100.0 < float(st["crit_chance"])
	if crit:
		dmg *= 1.0 + float(st["crit_mult"]) / 100.0
	dmg = hero.side(m, maxf(1.0, roundf(dmg)))
	var mat: Vector2 = m.world
	hero._tell({"t": "petBite", "kind": p["kind"], "id": m.id, "x": mat.x, "y": mat.y, "dx": p["f"].x, "dy": p["f"].y})
	if not COMPANIONS_ANEW:
		hero.sfx.play("hit", linear_to_db(0.45))
	m.damage(dmg, "phys", crit, false, [], false, false, 0)
	_says({"what": "bite", "kind": p["kind"]})
	match p["kind"]:
		"hawk":
			if not m.dead:
				m.mark_t = float(D["mark"])
				hero._tell({"t": "markOn", "id": m.id, "x": mat.x, "y": mat.y, "secs": D["mark"]})
		"snake":
			m.dose(dmg * float(K["snake"]["dose"]))
		"wolf":
			var held: float = hero.city.bind_monster(m, float(K["wolf"]["hold"])) if hero.city != null else 0.0
			if held > 0.0:
				hero._tell({"t": "bind", "id": m.id, "m": m, "secs": held})
		"bat":
			var n: float = dmg * float(K["bat"]["heal"])
			hero.heal_flat(n)
			hero._tell({"t": "leech", "x": mat.x, "y": mat.y, "n": n})
		"fox":
			hero.haste = maxf(hero.haste if hero.haste_t > 0.0 else 0.0, float(K["fox"]["haste"]))
			hero.haste_t = maxf(hero.haste_t, float(K["fox"]["secs"]))
			hero._tell({"t": "buff", "kind": "haste", "x": hero.world.x, "y": hero.world.y, "stacks": 1})
		_:
			hero.shield = maxf(hero.shield, roundf(hero.max_life * float(K["tortoise"]["shield"])))
			hero.shield_t = maxf(hero.shield_t, float(D["guard"]))
			hero._tell({"t": "shield", "x": hero.world.x, "y": hero.world.y, "secs": D["guard"]})


# --- its picture (render/render.ts drawPets) ---

func _show(p: Dictionary) -> void:
	var st = hero.monsters.get("stands") if hero.monsters != null else null
	if st == null or not is_instance_valid(st):
		return
	var s = p["sprite"]
	if s == null or not is_instance_valid(s) or s.get_parent() != st:
		s = _PetSprite.new()
		s.centered = false
		s.shadow = float(D["shadow"][p["kind"]]) / 45.0
		st.add_child(s)
		p["sprite"] = s
	var art = _art(p["kind"])
	var f: Vector2 = p["f"]
	var list := "idle"
	var i := 0
	if p["act"] == "bite" and art.has("attack"):
		list = "attack"
		i = clampi(floori(float(p["act_t"]) * art.fps("attack") + 1e-6), 0, art.count(0, "attack") - 1)
	elif p["act"] == "walk" and art.has("walk"):
		list = "walk"
		var n: int = art.count(0, "walk")
		i = floori(float(p["walked"]) / float(D["stride"][p["kind"]]) * n) % maxi(1, n)
	else:
		i = floori(_clock * art.fps("idle")) % maxi(1, art.count(0, "idle"))
	var fr: Dictionary = art.frame(f.x, f.y, list, i)
	if fr.is_empty() or fr.get("tex") == null:
		return
	var at: Vector2 = p["at"]
	if COMPANIONS_ANEW and list == "attack":
		at += Iso.to_world(_gives(p, art, f))
	var come := clampf(float(p["act_t"]) / 0.3, 0.0, 1.0) if p["act"] == "arrive" else 1.0
	Ink.wear(s, fr["tex"])
	s.offset = fr["offset"]
	s.flip_h = fr["flip"]
	s.scale = Vector2.ONE * float(fr["scale"])
	s.position = Iso.to_screen(at.x, at.y) + Vector2(0.0, 0.015 * 16.0)
	s.offset.y -= 0.015 * 16.0 / float(fr["scale"])
	var was: Color = s.modulate
	s.modulate = Color(1, 1, 1, come)
	s.come = come
	if COMPANIONS_ANEW:
		# (its colour in the place's light is the place's to give, solid_place.gd _light_one; on raised ground it stands on it, as he does)
		s.modulate = Color(was.r, was.g, was.b, come)
		s.world = at
		if hero.map != null:
			s.lift = hero.map.lift_at(at.x, at.y)
			s.offset.y -= s.lift / float(fr["scale"])
		s.shade = anew()["shade"][p["kind"]]
		s.f = f
		s.ahead = float((s.shade["bite"] as Array)[mini(i, (s.shade["bite"] as Array).size() - 1)]) if list == "attack" else 0.0
		s.front = _front(p, at) if list == "attack" else 0.0
		if list == "attack":
			s.offset.y -= _climbs(p) / float(fr["scale"])
		s.position.y += s.front
		s.offset.y -= s.front / float(fr["scale"])


## ITS BLOW FALLS WHERE THE FOE IS (the snake, and the two that fly: companions_anew.json `wound`, how far from its own spot its blow lands): they bite from
## nearer or from farther than they reach, so as it draws back its picture gives way by as much as that (GIVES screen dots at the most), stays on its foe while
## its fangs are in it (HOLDS seconds in: a foe runs on, bitten), and is home again as it is over. Only what is seen: where it stands, whom it bites and when
## are untouched.
const GIVES := 56.0
const HOLDS := 0.53
func _gives(p: Dictionary, art, f: Vector2) -> Vector2:
	var W = anew()["wound"].get(p["kind"])
	if W == null:
		return Vector2.ZERO
	var t := float(p["act_t"])
	var m = p["target"]
	if t < HOLDS and m != null and is_instance_valid(m):
		var w: Array = W[int(art.side_of(f.x, f.y)[0])]
		p["gives"] = (Iso.to_screen(m.world.x, m.world.y) - Iso.to_screen(p["at"].x, p["at"].y) - Vector2(w[0], w[1])).limit_length(GIVES)
	return p.get("gives", Vector2.ZERO) * _drawn_to(t)


## (how far it is on its way there and home again, `t` into its bite)
static func _drawn_to(t: float) -> float:
	return smoothstep(0.0, 0.2, t) * (1.0 - smoothstep(0.6, 0.8, t))


## THE BAT BITES BESIDE THE HEAD of its foe: so much higher its picture is than its drop alone would have it (screen dots; monster.gd _head is in the game's
## own, two of these; its mouth is BAT_LOW over the floor as it bites).
const BAT_LOW := 8.0
func _climbs(p: Dictionary) -> float:
	var m = p["target"]
	if p["kind"] != "bat" or m == null or not is_instance_valid(m):
		return 0.0
	if float(p["act_t"]) < HOLDS and not m.dead:
		p["climbs"] = clampf(m._head() * 2.0 - 12.0 - BAT_LOW, 0.0, 46.0)
	return float(p.get("climbs", 0.0)) * _drawn_to(float(p["act_t"]))


## BITING IT IS SEEN, whichever side of its foe it stands on: its picture stays where it is, but it is laid over the foe (what is lower on the screen is
## laid over what is higher). How much lower it counts for that (screen dots); never so low that it is laid over him.
func _front(p: Dictionary, at: Vector2) -> float:
	var m = p["target"]
	if m == null or not is_instance_valid(m):
		return 0.0
	var here := Iso.to_screen(at.x, at.y)
	var most := 40.0
	var his: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
	# (it reaches far before it, and little behind it; of the snake only its thin tail, and its fangs must be seen)
	var ahead: float = (his.x - here.x) * (1.0 if p["f"].x - p["f"].y >= 0.0 else -1.0)
	if his.y > here.y and ahead > (8.0 if p["kind"] == "snake" else -22.0) and ahead < 56.0:
		most = minf(most, maxf(0.0, his.y - here.y - 1.0))
	return clampf(Iso.to_screen(m.world.x, m.world.y).y - here.y + 2.0, 0.0, most)


## A companion's picture, a soft shadow under it (render.ts ellipse, COMP_SHADOW), drawn behind it.
class _PetSprite extends Sprite2D:
	var shadow := 0.2
	var come := 1.0
	## (painted anew: its shade as long and as broad as it is, turned as it is turned, going before it as it bites)
	var shade := {}
	var f := Vector2(1, 0)
	var ahead := 0.0
	## (how much lower on the screen it counts than it is, biting: _front)
	var front := 0.0
	## (as the new floors ask of whoever stands on them: its picture, where it is)
	var _sprite: Sprite2D = self
	var world := Vector2.ZERO
	var lift := 0.0
	var _under: _Shadow

	func _ready() -> void:
		_under = _Shadow.new()
		_under.pet = self
		_under.show_behind_parent = true
		add_child(_under)

	func _process(_dt: float) -> void:
		if _under != null:
			_under.queue_redraw()


class _Shadow extends Node2D:
	var pet

	func _draw() -> void:
		var sc: Vector2 = pet.scale
		if not pet.shade.is_empty():
			_long(sc)
			return
		var y0: float = -0.015 * 16.0 / sc.y
		var pts := PackedVector2Array()
		for k in 16:
			var a := TAU * k / 16.0
			pts.append(Vector2(cos(a) * pet.shadow * 45.2 / sc.x, y0 + sin(a) * pet.shadow * 22.6 / sc.y))
		draw_colored_polygon(pts, Color(0, 0, 0, 0.26 * pet.come))


	## (two of them, one in the other: soft at its edge)
	func _long(sc: Vector2) -> void:
		var S: Dictionary = pet.shade
		var f: Vector2 = pet.f.normalized() if pet.f.length() > 0.01 else Vector2(1, 0)
		var side := Vector2(-f.y, f.x)
		for k in [1.22, 0.9]:
			var pts := PackedVector2Array()
			for n in 20:
				var a := TAU * n / 20.0
				var v: Vector2 = f * (cos(a) * float(S["long"]) * k + pet.ahead) + side * sin(a) * float(S["wide"]) * k
				pts.append((Iso.to_screen(v.x, v.y) - Iso.to_screen(0.0, 0.0) + Vector2(0, -0.015 * 16.0 - pet.lift - pet.front)) / sc)
			draw_colored_polygon(pts, Color(0.03, 0.02, 0.1, float(S["dark"]) * (0.45 if k > 1.0 else 0.75) * pet.come))
