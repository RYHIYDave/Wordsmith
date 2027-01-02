## WHAT KIND OF DAMAGE EACH ATTACK DOES WITH NO WORD ON IT (his rule, 27 Dec 2026: “No attack is damage specific without words”): `--only=kinds --shots=<dir>`: every hero, every weapon, every talent that puts
## another attack in a place; TAP, HOLD, SWIPE AND HOLD and the roll, each alone on three that stand still, every harm written down as it reaches them (monster.gd trace), what burns on after it too.
## A line an attack: KINDS <hero> <place> <name>: <kind: how much>. WRONG where it is anything but plain. (--cls=<hero> for one alone.)
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Mon := preload("res://scripts/monster.gd")
const Save := preload("res://scripts/save.gd")
const Six := preload("res://scripts/heroes/six.gd")
const OF := {
	"warrior": [["greatsword"], ["battleaxe"], ["warhammer"], ["gswhirlwind"]],
	"ranger": [[], ["snare", "snipe"], ["runstart", "scattershot", "poisontraps"], ["quickdraw", "bigbarrage"]],
	"mage": [[], ["ball", "nova"], ["spear"]],
	"warlock": [[]], "demon": [[]],
	"tinkerer": [[], ["teslafence"], ["gunarm"]],
	"brawler": [[], ["bigkicks"]],
	"necromancer": [[]], "assassin": [[]], "cannoneer": [[]], "gladiator": [[]], "cleric": [[]], "spellslinger": [[]],
}
const PLACE := ["TAP", "HOLD", "SWIPE AND HOLD", "ROLL"]
var M
var h
var home := Vector2.ZERO
var wrong: Array = []
var silent: Array = []
var n := 0


func _foes() -> Array:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	if M._monsters.horde != null:
		M._monsters.horde.crowds.clear()
	if M.wakes != null:
		M.wakes.list.clear()
	if h.kit != null:
		h.kit.clear()
	if h.big != null:
		h.big.stop()
	h.world = home
	h._place()
	h.face = Vector2(1, 0)
	h.mana = 1e6
	var out: Array = []
	for off in [Vector2(1.3, 0.0), Vector2(1.9, 0.7), Vector2(1.9, -0.7)]:
		var m = M._monsters.call_up("dagger", home + off, 900, Vector2(-1, 0))
		m.xp = 0
		m.max_life = 1e7
		m.life = 1e7
		m.speed = 0.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		out.append(m)
	return out


func _key(action: String, secs: float) -> void:
	Input.action_press(action)
	await M._wait(secs)
	Input.action_release(action)


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	RenderingServer.render_loop_enabled = false
	for cls in OF:
		if str(M._arg("cls")) != "" and str(M._arg("cls")) != cls:
			continue
		await _hero(cls)
	print("KINDS DONE: %d attacks, not plain: %s; no harm done at all: %s" % [n, str(wrong), str(silent)])


func _hero(cls: String) -> void:
	Save.restore_run(M, M.trial_run(Six.OF[cls]["body"][4] if Six.OF.has(cls) else cls, 6))
	M.set_class(cls, false)
	if Six.OF.has(cls):
		M.loot.gear["mainhand"] = M.loot._starters[cls].duplicate(true)
	M.loot.derive()
	h.loadout.set_level(30, true)
	await M.go_to("floor6", "start")
	await M._wait(0.3)
	h.practice = false
	var place = preload("res://scripts/check_nova.gd").new()
	place.M = M
	place.h = h
	home = place._open_place()
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	# (nothing on his gear that adds a kind)
	for s in M.loot.gear:
		if M.loot.gear[s] != null:
			M.loot.gear[s]["mods"] = []
			M.loot.gear[s]["imbues"] = []
			M.loot.gear[s].erase("unique")
	M.loot.derive()
	for set_ in OF[cls]:
		h.talents = set_.duplicate()
		h.picks = {}
		h.talents_changed()
		if cls == "mage":
			h.picks = {"@tap": "ball" if h.has("ball") else ("spear" if h.has("spear") else "wave"), "@hold": "nova" if h.has("nova") else "orb"}
		h.swap()
		if cls == "warrior":
			h.arm()
		M._kit_look()
		for i in 3:
			h.loadout.front[i] = [null, null]
			h.loadout.behind[i] = [null, null]
		h.loadout.refresh()
		for i in 4:
			await _attack(cls, set_, i)


func _attack(cls: String, set_: Array, i: int) -> void:
	var them := _foes()
	if cls in ["assassin", "spellslinger", "necromancer"] and i == 1:
		await _key("attack", 1.2)
	# (a weapon that hits hard enough for what burns on to be seen, and nothing on his gear that has a kind)
	h.stats["dmg_min"] = 100.0
	h.stats["dmg_max"] = 100.0
	for k in ["fire_min", "fire_max", "frost_min", "frost_max", "light_min", "light_max", "poison_min", "poison_max"]:
		h.stats[k] = 0.0
	await M._wait(0.2)
	Mon.trace = {}
	Mon.tracing = true
	var name := ""
	match i:
		0:
			name = str(Words.skill(h.loadout.id(0))["name"])
			await _key("attack", 2.2)
		1:
			name = str(Words.skill(h.loadout.id(1))["name"])
			if cls == "gladiator":
				h.kit.favour = 100.0
			if h.kit != null and cls != "warrior":
				# (held, if it is one that is held)
				h.kit.charges[1] = 1
				h.kit.cd[1] = 0.0
				h.kit.windup = {}
				h.kit.attack = {}
				h.kit.hold_auto = true
				h.kit._use_skill(1, them[0].world)
				await M._wait(1.2)
				h.kit.hold_auto = false
			else:
				await _key("whirl", 1.4)
			if cls == "cannoneer":
				await M._wait(2.6)
			if cls == "tinkerer":
				await _key("attack", 1.0)
				h.world = home + Vector2(1.9, -2.0)
				await _key("attack", 0.5)
				h.world = home + Vector2(1.9, 2.0)
				await _key("attack", 0.5)
				await M._wait(4.0)
		2:
			name = str(h.big.D["name"]).capitalize() if h.big != null and "D" in h.big else "big"
			h.kit.charges[2] = 1
			h.kit.cd[2] = 0.0
			var ring := Vector2(1.8, 0.0)
			h.aim_hold.start(ring, "test", ring.length())
			await M._wait(1.5)
			h.aim_hold.let_go()
			await M._wait(1.4)
		3:
			name = "roll"
			h.kit.charges[2] = 1
			h.kit.cd[2] = 0.0
			h.auto_lunge = h.world + Vector2(3.0, 0.0)
			await M._wait(0.6)
	await M._wait(1.6)
	Mon.tracing = false
	var kinds := {}
	for k in Mon.trace:
		if not (k as String).begins_with("move"):
			continue
		var el := ""
		for q in ["fire", "frost", "lightning", "poison"]:
			if (k as String).contains(" " + q):
				el = q
		el = "plain" if el == "" else el
		if (k as String).contains("over time"):
			el += " over time"
		kinds[el] = int(kinds.get(el, 0)) + int(Mon.trace[k])
	n += 1
	var ok := kinds.keys().all(func(k): return (k as String).begins_with("plain"))
	if not ok:
		wrong.append("%s %s" % [cls, name])
	var none: bool = kinds.is_empty()
	if none:
		silent.append("%s %s" % [cls, name])
	print("KINDS %-5s %-12s %-22s %-15s %-14s %s" % ["NONE" if none else ("OK" if ok else "WRONG"), cls, "+".join(PackedStringArray(set_)), PLACE[i], name, str(kinds)])
