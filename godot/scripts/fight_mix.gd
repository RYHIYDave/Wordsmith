## WHAT LIES LOWER UNDER A NEW FIGHT, for as long as it lasts: the hero's own steps, swings and blows, by whose fight it is (docs/audit/2026-12-24/sounds/<boss>/
## HOW.md). One table for all, laid as he wakes and taken off six seconds after his fall, or as the floor is left (monsters.gd wake, monster.gd _die, hero.gd
## fresh_place); it is sfx.gd `mix` that is laid: read there how a line is read. The Headsman, the Crier and the Physician lay their own there themselves, which
## go with what they do. Empty for everyone else.
extends RefCounted

const Stags := preload("res://scripts/stag_anew.gd")
const Chained := preload("res://scripts/chained_anew.gd")

const MIX := {
	# (the Warden's from his scene or his first step till his key has turned: act1/warden_anew.gd dress_sounds; no roar as he wakes: he has cried out already)
	"warden": {"step_": ["", -5.0], "swing": ["", -1.0], "hit": ["", -1.0], "crit": ["", -1.0], "hurt": ["", -1.0], "whirl": ["", -1.0], "dodge": ["", -1.0], "lunge": ["", -1.0],
		"slam": ["", -3.0], "warrior_grunt": ["", -1.0], "amb_f1": ["", -1.0], "bones_hurt": ["warden_boneshurt", 0.0], "bones_death": ["warden_bonesdeath", 0.0], "monster_die": ["", -1.0],
		"gate_fall": ["warden_hallgate", 0.0], "gate_rise": ["", -1.0], "rare": null, "boss_roar": null},
	"turnkey": {"step_": ["", -4.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["ph_crit", -3.0]},
	"queen": {"step_gravel": ["cq_step", -3.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["ph_crit", -3.0], "atkVulture": ["cq_birdcry", -5.0], "vulture_death": ["cq_birddies", -3.0], "monster_die": ["", -3.0]},
	"moth": {"step_stone": ["", -4.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["ph_crit", -3.0]},
	"prince": {"step_": ["", -3.0], "swing": ["", -2.0], "hit": ["", -2.0], "slam": ["", -4.0], "crit": ["ph_crit", -2.0]},
	"censor": {"step_": ["", -4.0], "swing": ["", -1.0], "hit": ["", -1.0], "crit": ["ph_crit", -2.0]},
	"mistwolf": {"whirl": ["", -4.0, false, 6000], "swing": ["", -3.0], "crit": ["", -3.0], "hit": ["", -1.0], "gold": ["", -10.0]},
	"wsboss": {"step_": ["", -4.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["ph_crit", -3.0], "dodge": ["", -2.0], "lunge": ["", -2.0], "hurt": ["", -2.0], "potion": ["", -2.0]},
	"scraper": {"step_": ["", -4.0], "swing": ["", -2.0], "hit": ["", -2.0], "crit": ["ph_crit", -3.0]},
}
const AFTER := 6.0


## `m` a boss of the new fights, awake.
static func lay(m) -> void:
	var k: String = "turnkey" if m.h2 != null and m.art != null and str(m.art.name).begins_with("turnkey") else str(m.kind)
	if MIX.has(k):
		m.mgr.sfx.mix = MIX[k]


## His fall: his table off in a while, if it is still his.
static func lift(m) -> void:
	var sfx = m.mgr.sfx
	var his = sfx.mix
	if str(m.kind) == "warden" or his.is_empty() or not MIX.values().any(func(x): return is_same(x, his)):
		return
	m.get_tree().create_timer(AFTER).timeout.connect(func() -> void:
		if is_instance_valid(sfx) and is_same(sfx.mix, his):
			sfx.mix = {})


## The Stag's and the Chained One's: the hero's steps alone, decibels, 0 for everyone else (hero.gd).
static func steps_db(monsters) -> float:
	return Stags.steps_db(monsters) + Chained.steps_db(monsters)


## The sound `name` at each of `times` ([seconds from now, dB]), while `by` is there.
static func often(by: Node, sfx, name: String, times: Array) -> void:
	for q in times:
		if q[0] <= 0.0:
			sfx.play(name, q[1])
		else:
			by.get_tree().create_timer(q[0], false).timeout.connect(func() -> void:
				if is_instance_valid(by) and is_instance_valid(sfx):
					sfx.play(name, q[1]))
