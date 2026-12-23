## THE RANGER IS BOW AND TRAPS: his animal companions out of his tree, three talents of the bow and the traps in their places.
##   BARBED ARROWS (the bow; where Hunting Companion stood): his arrows stay in what they hit; the third in the same enemy rips all
##     three out, hurting it and what is round it.
##   LEAPING TRAPS (the traps; where Wild Companion stood): a trap that has burst leaps at the nearest enemy awake and bursts again.
##   TRAP SHOT (the two together; where Rally stood): his arrow over a trap of his sets it off, wider, and carries the burst on to the
##     next enemy it hits.
## Before the companions came nothing stood in their two places, and Rally hung off Windrunner (src/game/talents.ts, COMPANIONS off).
## THE COMPANIONS SLEEP, nothing of them deleted: companions.gd, their pictures, rules and sounds, and Rally (ranger.gd, swap_draw.gd).
## With the switch on none comes out (companions.gd wanted), and the Pack Collar, which brings one, is not
## found any more (loot.gd make_pool_unique); one already owned keeps the rest of what it gives, its card saying so (CARDS).
## A saved Ranger who had one of the three has its point back (talents.gd clean lets go of what is not in the tree) and is told once
## (mend_save, main.gd). OFF: with it off the game is as it was. `--rangerbow=1` on for a run; check_rangerbow.gd.
extends RefCounted

static var RANGER_BOW_TRAPS := false

## What stands in whose place (talents.gd _ranger_bow): the place on the page, its lines and its size are the old one's.
const NODES := {
	"huntcompanion": {"id": "barbedarrows", "name": "Barbed Arrows",
		"text": "Arrows stick in the enemies they hit. The 3rd arrow in an enemy rips all 3 out, hitting enemies within 2 tiles for 150% damage."},
	"wildcompanion": {"id": "leapingtraps", "name": "Leaping Traps",
		"text": "After a trap bursts, the trap leaps at the nearest enemy within 5 tiles and bursts again for 100% of the trap's damage."},
	"rally": {"id": "trapshot", "name": "Trap Shot",
		"text": "Arrows set off the traps they fly over. The trap bursts 50% wider, and the arrow carries the burst to the next enemy the arrow hits."},
}
const IDS := ["barbedarrows", "leapingtraps", "trapshot"]
const RUNE := {
	"barbedarrows": ["X.X....", ".XX..X.", "XXXXXXo", ".XX..X.", "X.X...."],
	"leapingtraps": ["..XXX..", ".X...X.", "X....oX", "X...XXX", "X....X."],
	"trapshot": ["X.X.X..", ".X.X.X.", "XXXXXoX", ".X.X.X.", "X.X.X.."],
}
const TUNE := {
	"barbed": {"n": 3, "r": 2.0, "share": 1.5, "wait": 0.1},
	"leaping": {"reach": 5.0, "share": 1.0, "secs": 0.4},
	"trapshot": {"near": 0.8, "wide": 1.5},
}
const CARDS := {"packcollar": ["The Pack Collar calls no companion now."]}
const TOLD := "The Ranger fights with bow and traps now: no companions."


## A saved Ranger who had any of the three: true (the save is then written at once), and what he is told, once, as he comes in.
static func mend_save(main, s: Dictionary) -> bool:
	if not RANGER_BOW_TRAPS or main.hero.cls != "ranger" or not s.get("talents") is Array:
		return false
	var n := 0
	for id in NODES:
		if (s["talents"] as Array).has(id):
			n += 1
	if n == 0:
		return false
	main.slot_note = (main.slot_note as Array) + [TOLD, "%d talent point%s back. Spend %s on the TALENTS page." % [n, " is" if n == 1 else "s are", "it" if n == 1 else "them"]]
	return true


# =====================================================================================================================
# THEIR RULES (one of these kept by his kit, heroes/ranger.gd `bow`)

# (held loosely: his kit holds this, and the two would keep each other for ever)
var _kit: WeakRef
var kit:
	get:
		return _kit.get_ref()
var h
## Barbed Arrows: who has arrows in it: [{m, list: [{a, dx, z, t}], rip}] (`a` the way it flew, on the screen)
var barbs: Array = []
## Leaping Traps: those in the air: [{from, to, m, t, sk, rad, fr}]
var leaps: Array = []
## (what has happened, for the check)
var told := {"rip": 0, "leap": 0, "cross": 0, "carry": 0}


func _init(k) -> void:
	_kit = weakref(k)
	h = k.h


func clear() -> void:
	barbs.clear()
	leaps.clear()


## An arrow at where it is now: over a trap of his, the trap is set off and its burst goes on with the arrow (kit.gd _step_shots).
func cross(p: Dictionary) -> void:
	if p.get("look", "") != "arrow":
		return
	var at := Vector2(float(p["x"]), float(p["y"]))
	for t in kit.traps:
		if t.has("wide") or Vector2(t["x"], t["y"]).distance_to(at) > float(TUNE["trapshot"]["near"]) + float(p["r"]):
			continue
		t["wide"] = float(TUNE["trapshot"]["wide"])
		# (set off, as the Hair Trigger's: `shot` how much harder; the Hair Trigger's own kept where he wears it)
		if not t.has("shot"):
			t["shot"] = 1.0
		var i: int = t["skill"]
		var rad: float = float(kit.T["swap"]["snare"]["r"]) if t.get("snare", false) else float(kit._def(i)["radius"])
		p["bite"] = {"sk": i, "rad": rad * float(h.loadout.r(i)["size"]), "fr": float(t["frac"]) * float(t["shot"])}
		told["cross"] += 1
		kit._say({"t": "trapShot", "x": t["x"], "y": t["y"], "r": rad * float(t["wide"]), "vx": p["vx"], "vy": p["vy"]})


## An arrow has hit `m` (kit.gd _shot_hit): what it carries bursts there; and it stays in, the third ripping all out.
func arrow_hit(p: Dictionary, m) -> void:
	if p.has("bite"):
		var b: Dictionary = p["bite"]
		p.erase("bite")
		told["carry"] += 1
		var at: Vector2 = m.world
		kit._say({"t": "trapBite", "x": at.x, "y": at.y, "r": b["rad"]})
		h.sfx.play("trapBoom")
		h._blast(int(b["sk"]), at, float(b["rad"]), float(b["fr"]), "blast", false, -4.0)
	if h.has("barbedarrows"):
		_stick(p, m)


func _stick(p: Dictionary, m) -> void:
	var B: Dictionary = TUNE["barbed"]
	var e := {}
	for x in barbs:
		if x["m"] == m and not x["rip"]:
			e = x
	if e.is_empty():
		if m.dead:
			return
		e = {"m": m, "at": m.world, "list": [], "rip": false, "t": 0.0}
		barbs.append(e)
	var k: int = (e["list"] as Array).size()
	var s := Vector2((float(p["vx"]) - float(p["vy"])) * 16.0, (float(p["vx"]) + float(p["vy"])) * 8.0)
	(e["list"] as Array).append({"a": s.angle() + [0.0, 0.32, -0.32][k % 3], "dx": [0.0, 3.0, -3.0][k % 3], "z": [14.0, 19.0, 9.0][k % 3], "t": 0.0})
	if k + 1 < int(B["n"]):
		return
	# (the third in: a moment seen standing in it, then all three out)
	e["rip"] = true
	var i: int = p["skill"]
	var fr: float = float(p["dmg"]) * float(B["share"])
	kit._after(float(B["wait"]), func() -> void:
		if not barbs.has(e):
			return
		var at: Vector2 = m.world if is_instance_valid(m) else e["at"]
		barbs.erase(e)
		told["rip"] += 1
		kit._say({"t": "barbRip", "x": at.x, "y": at.y, "r": B["r"], "list": e["list"]})
		h.sfx.play("arrowHit")
		h.sfx.play("bleed_open", linear_to_db(0.9))
		h.kick(2.4)
		if h.monsters == null:
			return
		var hits := 0
		for o in h.monsters.list.duplicate():
			if not is_instance_valid(o) or o.dead or h.monsters.shut_in(o) or o.world.distance_to(at) > float(B["r"]) + o.r:
				continue
			h.hit_monster(o, i, fr, hits >= 3)
			hits += 1)


## A trap of move `sk` has burst at `at` (ranger.gd _fin_blast): it leaps. One it did not reach first, else the nearest there is.
func trap_burst(sk: int, at: Vector2, rad: float, fr: float) -> void:
	if not h.has("leapingtraps") or h.monsters == null:
		return
	var L: Dictionary = TUNE["leaping"]
	var best = null
	var bd := 1e9
	for m in h.monsters.list:
		if not is_instance_valid(m) or m.dead or m.state in ["rise", "sleep"] or not m.seen or h.monsters.shut_in(m) or not h.monsters.friend_hurts(m):
			continue
		var d: float = m.world.distance_to(at)
		if d > float(L["reach"]) + m.r or not h.monsters.friend_sees(at, m):
			continue
		var by: float = d + (0.0 if d > rad + m.r else 100.0)
		if by < bd:
			bd = by
			best = m
	if best == null:
		return
	told["leap"] += 1
	leaps.append({"from": at, "to": best.world, "m": best, "t": 0.0, "sk": sk, "rad": rad, "fr": fr * float(L["share"])})
	h.sfx.play("trapSet")
	kit._say({"t": "trapLeap", "x": at.x, "y": at.y})


func step(dt: float) -> void:
	for x in barbs:
		if is_instance_valid(x["m"]):
			x["at"] = x["m"].world
		for a in x["list"]:
			a["t"] = float(a["t"]) + dt
	# (one that died with arrows in it: they go with it)
	barbs = barbs.filter(func(x): return x["rip"] or (is_instance_valid(x["m"]) and not x["m"].dead))
	for i in range(leaps.size() - 1, -1, -1):
		var l: Dictionary = leaps[i]
		l["t"] = float(l["t"]) + dt / float(TUNE["leaping"]["secs"])
		if is_instance_valid(l["m"]) and not l["m"].dead:
			l["to"] = l["m"].world
		if float(l["t"]) < 1.0:
			continue
		leaps.remove_at(i)
		var at: Vector2 = l["to"]
		kit._say({"t": "trapLand", "x": at.x, "y": at.y, "r": l["rad"]})
		h.sfx.play("trapBoom")
		h.kick(2.0)
		h._blast(int(l["sk"]), at, float(l["rad"]), float(l["fr"]), "blast", false, -4.0)
