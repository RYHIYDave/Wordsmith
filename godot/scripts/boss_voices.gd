## THE VOICES OF THE NEW FIGHTS' BOSSES, one place for all (docs/audit/2026-12-24/sounds/voices/HOW.md): A VOICE IS RARE. His fight says `cry(m, what)` at its moment and this
## keeps the count: his roar once, his effort not again within 14 s, a hurt three times in a fight, his laugh once, his end once; never while a line of his is spoken (but his end).
## The music lies lower for the first of a roar and of his end. Only in the new fights (anew.gd FIGHTS); in any other nothing is changed.
extends RefCounted

## (how often his effort is heard in a fight)
const WHO := {"fleshmancer": 6, "cantor": 6, "physician": 6, "prince": 1, "gking": 6, "wsboss": 2}
## [the file's end, decibels, how often in a fight, not again within so many seconds]
const WHAT := {"roar": ["_roar_1", 0.0, 1, 0.0], "effort": ["_roar_2", 0.0, 6, 14.0], "lands": ["_roar_3", 0.0, 1, 0.0], "hurt": ["_hurt_", -1.0, 3, 4.0], "laugh": ["_laugh_1", -2.0, 1, 0.0],
	"death": ["_death_1", 1.0, 1, 0.0], "death_under": ["_death_2", 1.0, 1, 0.0]}
const LOWER_FOR := 0.7


static func on(m) -> bool:
	return m != null and is_instance_valid(m) and m.mgr != null and m.mgr.sfx != null and WHO.has(str(m.kind)) and preload("res://scripts/anew.gd").new_fight(m)


static func cry(m, what: String) -> bool:
	if not on(m):
		return false
	var Q: Array = WHAT[what]
	var sfx = m.mgr.sfx
	var had: Dictionary = m.get_meta("cried", {})
	var ends: bool = what.begins_with("death")
	# (the Warped Wordsmith calls a word: no grunt of his over it, act3/ws_anew_sounds.gd)
	if not ends and sfx._clock < float(m.get_meta("calls_till", -9.0)):
		return false
	if what == "laugh" and not m.dead and m._said_t > 0.0 and not had.has("waits"):
		# (after his line, not over it)
		had["waits"] = true
		m.set_meta("cried", had)
		m.get_tree().create_timer(m._said_t + 0.3, false).timeout.connect(func() -> void: if is_instance_valid(m): cry(m, "laugh"))
		return false
	if int(had.get(what, 0)) >= (int(WHO[str(m.kind)]) if what == "effort" else int(Q[2])) or sfx._clock - float(had.get("at_" + what, -99.0)) < float(Q[3]) or (not ends and (m.dead or m._said_t > 0.0 or sfx._clock - float(had.get("at", -99.0)) < 1.5)):
		return false
	had[what] = int(had.get(what, 0)) + 1
	had["at_" + what] = sfx._clock
	had["at"] = sfx._clock
	m.set_meta("cried", had)
	say(sfx, str(m.kind) + str(Q[0]) + (str(had[what]) if what == "hurt" else ""), float(Q[1]))
	if what in ["roar", "lands", "death"] and m.is_inside_tree():
		m.get_tree().call_group(&"music_dip", &"dip", LOWER_FOR)
	return true


## (struck, he cries only as each quarter of his life goes)
static func quarter(m) -> void:
	var gone := clampi(int((1.0 - m.life / maxf(1.0, m.max_life)) * 4.0), 0, 3)
	if gone > int(m.get_meta("cried_q", 0)):
		m.set_meta("cried_q", gone)
		cry(m, "hurt")


## One file of the game's sounds by its whole name (each of a voice's has its own moment: none is picked by chance).
static func say(sfx, file: String, db := 0.0) -> void:
	if not sfx._takes.has(file):
		var path := "res://assets/sound/%s.mp3" % file
		sfx._takes[file] = [load(path)] if ResourceLoader.exists(path) else []
	sfx.play(file, db)
