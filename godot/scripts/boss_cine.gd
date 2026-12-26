## A BOSS'S ENTRANCE (BOSS INTROS), made from the Unfinished's opening (act1/unfinished_cine.gd) so that any boss can have one. His
## words, 20 Dec 2026: “I'd like intros like the unfinished gets for all the bosses when you enter the arenas”.
## As the boss's fight begins (doors.gd _intro: his gate fallen behind the hero, or out on his ground the hero come into it), for a
## kind with a file of its own: the camera drawn over to him (the hero's own, its look leaned his way and closed in a little), black bars across
## the top and the bottom of the screen, the screen's writing put away but for his name; the hero held where he stands; the boss
## waiting all through it as a boss waits today (monster.gd `waits`: nothing reaches him, "Not yet", and he strikes nothing), but
## moving as his entrance has him (`pose`: his own drawn moves, his facing, where he ends up); his line said in his own voice as
## today, his name across the screen; then the fight begins as it does today, and the framing is eased back to the hero.
## ON since 22 Dec 2026, his yes to the Headsman's film: `static var BOSS_INTROS`, `--bossintros=0` for a run without (main.gd). With it off, and
## for every kind with no file of its own (below), nothing of this is made and the game is as it was. The Unfinished keeps his own opening
## (act1/unfinished.gd cine_intro, which doors.gd asks first).
extends Node

static var BOSS_INTROS := true
## HIS BAR AND HIS THUMB'S MARK PUT AWAY, in every entrance (the Unfinished's opening too): the life bar over the hero's head (hero.gd
## bar_off) while the black bars are on, as the monsters' are; the mark of the thumb on the screen, and the guide's ghost of a gesture
## (touch.gd _draw_screen), while the scene holds him; the thumb itself is read as ever. The one way it is done: no scene has a key of its own for it. The bar is back in the fight's first frame. ON; `--herobaroff=0` for a run (main.gd).
static var HERO_BAR_OFF := true

## ONE SIZE FOR THE SPOKEN LINE on the glass, in every entrance, whatever its camera does (monster.gd say_big): as big as the game's own
## lines would be with the camera LINE_BIG times as close as in the fight (whole dots: 4 to one of the letters' own). OFF, each as
## big as its camera makes it, till it has been seen: it changes scenes that are live. `--lineonesize=1` for a run with it (main.gd).
static var LINE_ONE_SIZE := false
const LINE_BIG := 2.0

const Glow := preload("res://scripts/figure_glow.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")
const SceneSafe := preload("res://scripts/scene_safe.gd")

## (as unfinished_cine.gd: how long the framing takes to come in and to go; how much of the screen each bar takes; how close the
## camera comes; where on him it looks, game pixels up from his feet, and how far of the way from the hero to him)
const FRAME_IN := 0.8
const EASE := 5.0
const BARS := 0.09
const ZOOM := 1.06
const UP := 40.0
const TOWARD := 0.9

## EACH BOSS'S ENTRANCE IS A FILE OF ITS OWN, scripts/boss_cines/<kind>.gd (boss_cines/headsman.gd is the pattern; HOW TO ADD ONE:
## docs/audit/2026-12-20/boss-intros/HOW_TO_ADD.md). Nothing here names a boss: a kind has an entrance if its file is there. Its
## `ENTRANCE`, made only of what is drawn for him: `long`, seconds till his fight begins (the framing eased back from then);
## `beats`, what happens when, seconds from the start:
##   line   his line (doors.gd LINES, one at random), over him and in his own voice, `secs` up (doors.gd SAY_FOR); drawn over where
##          he is drawn (his move carrying him: `follow`), not where he stood
##   face   turned to the hero
##   clip   his drawn move `clip` played from its first frame (or `from` seconds into it; held on its last); `face` true: turned to
##          the hero as it begins
##   idle   back to his stand
##   sound  the game's sound `name` at `db`
##   kick   the screen kicked `n` (`down`: true: the picture thrown down only, never up)
##   hold   the game held `secs` (fx.gd hold_for: the art rulebook's Movement 7)
##   still  the picture he is in held `secs` (the beats after it are told their times with it in)
##   slam   (`behind`: its fire behind him, not over him) the Headsman's slam on the floor (perils.gd vault_slam), `fwd` tiles before him and `left` to his left as he is drawn
##   name   his name across the screen, `secs` (main.gd boss_card: it comes up 1 s in, hud.gd NAME_AT), low (`at`, 0.8 of the
##          screen down) so that its band is clear of him
##   move   he is where his move has carried him: `fwd`, `left` tiles (headsman.gd SHIFT), if he may stand there
##   own    a static function of his own file, `fn`, called with (this entrance, the beat): anything his alone (a mark of his own,
##          a sound of his own), without touching this file. A mark it lays on the floor it hands to the stage as it lays it
##          (`c.hand(P.list.back())`): swept off as the entrance ends (NOTHING LEFT BEHIND, below)
## THE CAMERA, where his own: `ease` (how quickly the framing comes in and goes, else EASE); `zoom` (a whole number keeps his
## pixels whole: no blur, no shimmer), `toward` (how far of the way from the hero to him it looks), `up` (game pixels up from his
## feet); `follow` {from, to, fwd, left}: his move carries him so far on in his pictures between those seconds (his place moves
## only as the move ends), and the camera, his light and his line go with him; `both` {from, to}: between those seconds the camera
## eases to look between him and the hero, so that both are in the frame.
## HIS WAIT AT HIS WORK (`wait`): from the moment his floor is laid, at a place of his own and at his work, his list going round; the
## entrance goes on out of it (`wait`, `begin`, below).
## NO RING (`no_ring`: true): the dotted ring of his words is not drawn under him while he waits and through his entrance (shadows.gd).
## NO SHADOW (`no_shadow`: true, with `no_ring`): nor his shadow: a scene that lays its own (shadows.gd).
## KEYS OF A SCENE THAT STAGES ITSELF, each off unless said:
##   `switch`  a static var of his file: off, he has no entrance (his opening as today)
##   `meet`    a boss with no gate: his fight begins as the hero comes within so many tiles of him, no sooner (doors.gd)
##   `walk`    {to, until}: till then the hero walks to where the file's function `to`(this entrance) says, instead of being held where he is
##   `cam`     the file's function (this entrance, the screen's size) -> {at, zoom}: the camera is the scene's own, SAFE FRAMING its business;
##             {} for the stage's own. `cam_out`: true: asked as the framing goes out too (else the stage takes it out itself)
##   `hero_whole`  [from, to]: seconds in which the hero's picture and shadow are whole between the bars (for the check)
##   `no_line` true: he has no line and says none, whatever doors.gd LINES has for him (for the check, which else asks for it)
##   `way`     (the check's) the file's function (the boss) -> {from, to}: where the hero is set down, and walks to, to come in as the game has him come
##   `no_roar` true: a boss out on his ground wakes without his roar as it begins (doors.gd)
##   `gate_at` the second at which his gate falls behind the hero (doors.gd), for a scene whose own that blow is; without it, as it begins
##   `open`    [[from, to]]: seconds in which his picture may reach past the bars (coming down out of the sky); `flips`: how often the hero
##             goes in or out of the picture by the scene's own cuts (both for the check)
##   `line_gap` how far from the nearest of his figure his line may stand, dots of the screen (for the check: 40 unless said)
##   `line_one_size` true: LINE_ONE_SIZE for this scene alone, whatever the switch: one whose line was given its place at that size
##   `hero_seen` the file's function (this entrance) -> 0 to 1: how much of the hero is drawn: for a shot whose edge they stand on, or that they would
##             cover (the Warlock as the demon)
##   `near`    (a side boss's, arrival.gd) his arrival begins as the hero comes within so many tiles of him and sees him; doors.gd knows nothing of him
##   `alone`   true: the Warlock's Bound Demon, as big as a boss, out of the picture: it fades as the framing comes in and is back as it goes.
##             Only its picture: where it is and what it does are as they were
##   `looks`   the file's function (this entrance): where the hero, held, looks, instead of at him
##   `at_once` true: his scene begins the moment his fight does, not as his work comes round (`wait`)
##   `walks`   true: he himself walks in it, his place going on with his steps, or in the dark with nothing of him drawn (meta `cine_unseen` on
##             him) (for the check, which else asks that it change once at most)
##   `no_sound` {from, to}: every sound in the game cut dead between those seconds, and given back whole, whatever becomes of the scene (Silence)
##   (`head_at`, a static function of his file, (this entrance) -> where the top of his head is drawn, if not over the place he stands on: the check's)
##   `pair`    true: two bosses in the one scene (doors.gd _partner): the other (`other`) held and posed with him from his wait on, both
##             names on the card, both let go as it ends. Without it a pair has its opening as today. `names`: what the card says instead
##             of their names with the words they carry (80 dots clear either side); `breath_other`: so much longer than `breath` for the other
## TALLER THAN THE BAND (`tall`): where one of his pictures alone is taller than the band, "top" (as it is unless said) keeps his
## top inside it; "feet" his feet, and as much over them as there is room for.
## HIS LINE'S PLACE (`line_at`): "beside" to have it beside him before over him (SAFE FRAMING, below, chooses where there is room).
## HIS LIGHT, where his own (`light`): a hole cut in the place's dark round him (look.gd spot: what the game's torches and his own
## lights do), `r` game pixels, `a` strong, `up` from his feet; and a pool on the floor under him in the enemy's colours (`pool`,
## `pool_a`, `pool_r`; never cyan), from `pool_from` seconds (fading in over `pool_in`), so that it is never laid on a wall he
## stands behind.
## SAFE FRAMING (every boss): while his entrance holds the screen, his whole drawn picture, at its tallest in all the moves his entrance
## plays (raised wings, antlers, bell, staff, trumpet), and his line over him stay inside the clear band between the two black bars,
## SAFE px of the screen in from its edges, wherever the hero stands and whichever side he came from. The camera's place is worked
## out from his pictures' own bounds and the bars; `up`, `toward` and `both` only choose within what keeps him whole, and where he
## and the hero cannot both be in the frame at his zoom he wins. His line goes over him where there is room in the band, else beside
## him, else under him. `band` and `line_box` are for the check (check_boss_intro.gd).
const SAFE := 6.0
## (the band the framing keeps him in now, world units: from where the camera is set, without the screen's kick; empty when none)
static var band := Rect2()
## (how far inside the band, world units, the framing keeps him: SAFE px at the zoom now)
static var band_in := 0.0

const DIR := "res://scripts/boss_cines"

## AN ENTRANCE ON A RETRY (main.gd BOSS_RETRY: the hero fallen in a boss's fight and woken outside his hall). FALSE, his word (20 Dec
## 2026), of a boss's entrance when you walk back in after dying to him: “No his entrance should not play again”. So on the game's
## own retry of that boss, the opening of before (his line and his name over the 3.2 s wait, nobody held) in place of his entrance.
## TRUE: his entrance plays in full each time. `--bossintrosretry=0/1` for a run (main.gd). THE UNFINISHED IS NOT TIED TO THIS: his
## own retry is his own switch's (act1/unfinished.gd UNF_NO_REPLAY, on since 21 Dec 2026: out of the wall at once, the short opening).
static var BOSS_INTROS_ON_RETRY := false
## (the kinds the game has woken the hero outside of, fallen in their fight, on this floor: main.gd _retry_wake; let go of as the
## floor is laid again, doors.gd _ready)
static var again := {}


## The name his entrance's file goes by: his kind; floor 2's Turnkey is a skeleton by kind, and himself by his figure.
static func kind_of(boss) -> String:
	return "turnkey" if boss.art != null and str(boss.art.name).begins_with("turnkey") else str(boss.kind)


## Whether this boss's fight now is the game's own retry of it, and the short opening is to play.
static func short_now(boss) -> bool:
	return not BOSS_INTROS_ON_RETRY and boss != null and again.has(kind_of(boss))


## His own file; or the one it names to be played in its place (`instead`, a static function of his file: a path, "" for none). Null for a kind with none.
static func file_of(kind: String):
	# (THE CHAINED ONE ON HIS SHORE, off: shore/ship_shore.gd)
	if kind == "chained" and preload("res://scripts/shore/ship_shore.gd").on():
		return load("res://scripts/shore/shore_entrance.gd")
	# (one painted anew whose new entrance is on: boss_cines/<kind>_anew.gd, its `switch`)
	var anew := "%s/%s_anew.gd" % [DIR, kind]
	if ResourceLoader.exists(anew):
		var sa = load(anew)
		if sa != null and bool(sa.get(str(sa.get("ENTRANCE")["switch"]))):
			return sa
	var path := "%s/%s.gd" % [DIR, kind]
	if not ResourceLoader.exists(path):
		return null
	var sc = load(path)
	if sc != null and sc.has_method("instead") and str(sc.instead()) != "":
		return load(str(sc.instead()))
	return sc


## His entrance, from his own file; {} for a kind with none.
static func spec_of(kind: String) -> Dictionary:
	var sc = file_of(kind)
	if sc == null:
		return {}
	var e = sc.get("ENTRANCE")
	# (`switch`: a static var of his file that says whether his entrance is in the game yet)
	if e is Dictionary and e.has("switch") and not bool(sc.get(str(e["switch"]))):
		return {}
	# (`not_in`: the layings of his floor it does not play in, his opening there as it is today)
	if e is Dictionary and (e.get("not_in", []) as Array).any(func(l): return load("res://scripts/new_floor.gd").pick.values().has(l)):
		return {}
	return e if e is Dictionary else {}


## The kinds with an entrance: the files in the folder (for the checks and the films).
static func kinds() -> Array:
	# (not how the game finds a kind's file: spec_of asks for its path, ResourceLoader.exists, which holds in an exported game too,
	# where the scripts are packed and a folder's listing gives `<kind>.gd.remap` and the like, not plain names)
	var out: Array = []
	for f in DirAccess.get_files_at(DIR):
		var n := f.trim_suffix(".remap")
		if n.ends_with(".gd") and not n.ends_with("_anew.gd") and not out.has(n.trim_suffix(".gd")):
			out.append(n.trim_suffix(".gd"))
	out.sort()
	return out


## NOTHING LEFT BEHIND (every boss): each harmless mark an entrance's own beats lay on the floor (perils.gd: a ring, arms of the
## dead, bars) is handed to the stage as it is laid (`hand`, from an `own` beat: `c.hand(P.list.back())`), tagged as the entrance's
## (its `src` this entrance's Mark), and the stage takes them all off the floor (perils.gd drop, which frees their pictures too) the
## moment the entrance is over: at its end, or cut short (the boss or the hero fallen, the floor gone). Nothing of it is left for
## the fight. `SWEEP_LOG` (the check's runs only, check_boss_intro.gd) prints how many of them were on the floor then and after.
class Mark:
	extends RefCounted
	var dead := false


## EVERY SOUND CUT DEAD (`no_sound`): the music, the effects and the voices, on their own buses, by a gain of its own laid on each and
## taken off again: the player's own levels (audio_opts.gd: the buses' volumes and mutes) are never touched. Out in FALL; back over RISE, the
## square's own sounds first and the music MUSIC_LATE after. IT ALWAYS COMES BACK: at once while the game is paused or the app is put away (and
## out again as the scene goes on), as the scene is cut short, and with this node, whatever takes it (the floor left, the game closed).
class Silence:
	extends Node
	const BUSES := ["Effects", "Voices", "Music"]
	const FALL := 0.05
	const RISE := 0.3
	const MUSIC_LATE := 0.15
	var c
	var away := false
	var _gain := {}
	var _k := {"Effects": 0.0, "Voices": 0.0, "Music": 0.0}
	var _since := 0.0

	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS

	func _process(dt: float) -> void:
		if away or get_tree().paused:
			_off()
			return
		var S: Dictionary = c.spec["no_sound"]
		var on: bool = not c._out and not c.waiting and c.t >= float(S["from"]) and c.t < float(S["to"])
		_since = 0.0 if on else _since + dt
		for b in BUSES:
			var was: float = _k[b]
			if on:
				_k[b] = move_toward(was, 1.0, dt / FALL)
			elif b != "Music" or _since > MUSIC_LATE:
				_k[b] = move_toward(was, 0.0, dt / RISE)
			if _k[b] <= 0.0:
				_drop(b)
				continue
			if not _gain.has(b):
				_gain[b] = AudioEffectAmplify.new()
				AudioServer.add_bus_effect(AudioServer.get_bus_index(b), _gain[b])
			_gain[b].volume_db = maxf(-80.0, linear_to_db(maxf(0.0001, 1.0 - float(_k[b]))))

	func _drop(b: String) -> void:
		if not _gain.has(b):
			return
		var bus := AudioServer.get_bus_index(b)
		for i in range(AudioServer.get_bus_effect_count(bus) - 1, -1, -1):
			if AudioServer.get_bus_effect(bus, i) == _gain[b]:
				AudioServer.remove_bus_effect(bus, i)
		_gain.erase(b)

	func _off() -> void:
		for b in BUSES:
			_k[b] = 0.0
			_drop(b)

	func _notification(what: int) -> void:
		if what == NOTIFICATION_APPLICATION_PAUSED:
			away = true
			_off()
		elif what == NOTIFICATION_APPLICATION_RESUMED:
			away = false

	func _exit_tree() -> void:
		_off()


static var SWEEP_LOG := false
## (for the check: the last sweep, {kinds, handed, before, after, t, long, why}; empty before any)
static var last_sweep := {}

## (the marks handed over: this entrance's own tag, the kinds of them, how many, and the floor they lie on; swept once)
var _mark := Mark.new()
var _kinds: Array = []
var _handed := 0
var _perils = null
var _swept := false


## An own beat's mark (one of perils.gd `list`, just laid) handed to the stage, to be taken off the floor as the entrance ends.
func hand(p: Dictionary) -> void:
	p["src"] = _mark
	if not _kinds.has(str(p["kind"])):
		_kinds.append(str(p["kind"]))
	_handed += 1
	if _perils == null and is_instance_valid(m) and m.mgr != null:
		_perils = m.mgr.perils


## (how many of the marks handed over are on the floor now)
func _left() -> int:
	if _perils == null or not is_instance_valid(_perils):
		return 0
	var k := 0
	for p in _perils.list:
		if p.get("src") == _mark:
			k += 1
	return k


## The entrance over (on time or cut short): every mark handed over taken off the floor.
func _sweep(why: String) -> void:
	if _swept:
		return
	_swept = true
	var was := _left()
	if _perils != null and is_instance_valid(_perils) and not _kinds.is_empty():
		_perils.drop(_mark, _kinds)
	last_sweep = {"kinds": _kinds.duplicate(), "handed": _handed, "before": was, "after": _left(), "t": t, "long": long, "why": why}
	if SWEEP_LOG:
		print("BOSSCINE SWEEP %s (%s) at %.2f s of %.2f: %d handed, %d of its marks on the floor, %d after" % [_kinds, why, t, long, _handed, was, int(last_sweep["after"])])


func _exit_tree() -> void:
	if HERO_BAR_OFF and is_instance_valid(hero):
		hero.bar_off = false
	SceneSafe.let_go(self)
	_fling_off()
	_demon_seen(1.0)
	_hero_seen(1.0)
	# (the floor gone with the entrance still on: its marks swept as it goes)
	_sweep("the floor gone")


## (for the checks and the films: the frames drawn as the last entrance began and as its framing was gone)
static var frame_on := -1
static var frame_off := -1

static var _on: Node = null
## (A SIDE BOSS'S ARRIVAL, arrival.gd, on a floor whose own boss waits at his work (`wait`): that one's entrance, put aside while it plays and
## given back as its framing is gone)
static var _aside: Node = null

var m
## (`pair`: the other of the two, null for one alone)
var other = null
var hero
var main
var spec: Dictionary = {}
var long := 0.0
var t := 0.0
var _k := 0.0
var _out := false
var _bars: CanvasLayer
var _rects: Array[ColorRect] = []
var _hud_was := [true, true]
var _done: Dictionary = {}
var _hand := 1
## (his move's carry, as the camera and his light follow it: where it started, in screen units; whether it has ended)
var _from := Vector2.ZERO
var _moved := false
var _pool: Node2D
## (his own file, for `own` beats)
var own = null
var _silence: Silence = null
## (SAFE FRAMING: the box all his entrance's pictures take, round his feet, world units; where his line goes over him, game pixels
## from his feet, worked out once; the longest of his lines' widths)
var _box := Rect2()
var _boxes := {}
var _line_at = null
var _line_w := 0.0


## Whether this boss has an entrance now: the switch on, a file of his kind's, and not the short opening of a retry.
static func takes(boss) -> bool:
	return BOSS_INTROS and boss != null and not boss.dead and not short_now(boss) and not spec_of(kind_of(boss)).is_empty()


## HIS WAIT, AT HIS WORK (his file's `wait`: {"at": a static function of his file, "clip": a list of his}). With the switch on, from
## the moment his floor is laid till his fight begins (doors.gd, while his gate is up: `wait`), he is at a place of his own that
## his file gives (`at`(boss): {"at": the floor's point, "face": the way he faces}, worked out from his ground's own pieces; {} to
## wait where and as today), at his work, his list `clip` going round (monster.gd loop_list), not turned to the hero, lit by his
## entrance's light. As his fight begins, this same entrance goes on from there (begin): its beats wait till his work has come
## round to its start (`lead`, less than one round of it, but for `min_lead`), or to `out`, so many seconds round it, so that the scene goes on out of it with no jump, and the fight begins
## that much later. With the switch off, or a kind whose file has no `wait`, none of this is made: he waits as he does today.
var waiting := false
var lead := 0.0
## (`slam`: where his blow came down, for `throw`; `zoom`: the zoom the camera goes to now, eased (-1: the spec's own); for the check:
## where the hero stood as he was thrown)
var _slam_at := Vector2.INF
var _zoom := -1.0
var _zoom_now := -1.0
var thrown_from := Vector2.INF
## (THE CAMERA, SHOT BY SHOT: the shot now (`shot` beats; empty, the framing as before); where the camera looked and its zoom last frame;
## when the dust of the hero's landing is due)
var _shot := {}
var _last_aim := Vector2.INF
var _last_zoom := -1.0
var _dust_at := -1.0
## (his picture held now (`still`): the time of his move it is held at, and till when; empty when not)
var _still := {}
## (the sound of his work (`wait` `sound`): how far round it he was last frame)
var _round := INF
## (the hero flung off the floor now (`throw` with `up`): when, how long, how high, to where; empty when not)
var _fling := {}
## (`breath` still to be given; whether the camera has the hero in the frame (1) or left out of it (0): -1, not settled)
var _breath_due := false
var _hero_in := -1
## (his list as it was when the camera was last set: SAFE FRAMING, the frame a beat changes it)
var _prev_list := ""
var _list_changed := false
## (for the check: the last entrance's lead, seconds)
static var last_lead := 0.0


## (`pair`) The other of the two taken into the scene with him.
func _take_other() -> void:
	if spec.get("pair", false) and main != null:
		other = main._doors._partner(m)
		if other != null:
			other.cine = self


## (`pair`) And let go of with him.
func _let_other() -> void:
	if other != null and is_instance_valid(other) and other.cine == self:
		other.cine = null


static func wait(boss, h, mn) -> void:
	if not BOSS_INTROS or boss == null or not is_instance_valid(boss) or boss.dead or boss.cine != null or short_now(boss):
		return
	if boss.has_meta("cine_wait"):
		return
	boss.set_meta("cine_wait", true)
	var spec := spec_of(kind_of(boss))
	if not spec.has("wait"):
		return
	var W: Dictionary = spec["wait"]
	var sc = file_of(kind_of(boss))
	if sc == null or not sc.has_method(str(W["at"])) or boss.art == null or not (boss.art.has(str(W["clip"])) or sc.has_method("own_figure")):
		return
	var at: Dictionary = sc.call(str(W["at"]), boss)
	if at.is_empty():
		return
	if _on != null and is_instance_valid(_on):
		_on.queue_free()
	var c = load("res://scripts/boss_cine.gd").new()
	c.m = boss
	c.hero = h
	c.main = mn
	c.spec = spec
	c.own = sc
	c.long = float(spec["long"])
	c.waiting = true
	boss.world = at["at"]
	if at.has("face"):
		boss.face = (at["face"] as Vector2).normalized()
	boss.loop_list = str(W["clip"])
	boss._set_list(str(W["clip"]), true)
	boss.cine = c
	c._take_other()
	boss.mgr.add_child(c)
	_on = c


## (doors.gd, `gate_at`) Whether his gate waits for his scene, as his fight begins; and whether its moment has come: so far into the scene, or
## the scene over, cut short or not there.
static func gate_waits(boss) -> bool:
	return takes(boss) and spec_of(kind_of(boss)).has("gate_at")


static func gate_now(boss) -> bool:
	if _on == null or not is_instance_valid(_on) or boss == null or _on.m != boss or _on._out or not _on.spec.has("gate_at"):
		return true
	return _on.t >= float(_on.spec["gate_at"])


## His entrance begun as his fight begins (doors.gd _intro); how long till the fight begins, for his wait (doors.gd intro_t).
static func begin(boss, h, mn) -> float:
	# (one whose fight has a body of its own, and has it on already: the scene's again)
	if boss.h2 != null and boss.h2.has_method("for_scene"):
		boss.h2.for_scene(boss)
	# (put aside for a side boss's arrival whose framing is not gone yet: his own again)
	if _aside != null and is_instance_valid(_aside) and _aside.m == boss:
		if _on != null and is_instance_valid(_on):
			_on.queue_free()
		_on = _aside
		_aside = null
	# (at his work already (wait): the same entrance goes on, from when his work comes round to its start, or to its `out`)
	if _on != null and is_instance_valid(_on) and _on.m == boss and _on.waiting:
		var w = _on
		w.waiting = false
		w.hero = h
		w.main = mn
		w._ready()
		var L: float = boss.art.length(str(w.spec["wait"]["clip"]))
		# (`out`: how far round his work, seconds, the scene takes over; without it, at the round's end)
		var out_at: float = float(w.spec["wait"].get("out", L))
		w.lead = 0.0
		if boss._list == str(w.spec["wait"]["clip"]) and L > 0.0 and not w.spec.get("at_once", false):
			w.lead = fposmod(out_at - fmod(float(boss._anim_t), L), L)
			if w.lead >= L - 0.001:
				w.lead = 0.0
			# (`min_lead`: at least so much of his work seen once the camera has come to him: one more round of it if this one is
			# nearly done)
			if w.lead < float(w.spec["wait"].get("min_lead", 0.0)):
				w.lead += L
		w.t = -w.lead
		last_lead = w.lead
		frame_on = Engine.get_frames_drawn()
		frame_off = -1
		last_sweep = {}
		SceneSafe.hold(w, boss, h)
		return w.long + w.lead
	last_lead = 0.0
	if _on != null and is_instance_valid(_on):
		if _on.waiting and _on.m != boss:
			_aside = _on
		else:
			_on.queue_free()
	var c = load("res://scripts/boss_cine.gd").new()
	c.m = boss
	c.hero = h
	c.main = mn
	c.spec = spec_of(kind_of(boss))
	c.own = file_of(kind_of(boss))
	c.long = float(c.spec["long"])
	frame_on = Engine.get_frames_drawn()
	frame_off = -1
	last_sweep = {}
	boss.cine = c
	c._take_other()
	boss.mgr.add_child(c)
	_on = c
	# (NOBODY TOUCHES HIM while it holds him, and the others give way: scene_safe.gd)
	SceneSafe.hold(c, boss, h)
	return c.long


func _ready() -> void:
	if spec.has("no_sound") and _silence == null:
		_silence = Silence.new()
		_silence.c = self
		add_child(_silence)
	if main != null and main._hud != null:
		_hud_was = [main._hud.visible, main._mini.visible if main._mini != null else true]


## (monster.gd, while he waits) He is posed by his entrance: true while it has him (his pictures, his facing are its own).
func pose(boss, _dt: float) -> bool:
	if (boss != m and (other == null or boss != other)) or _out or t >= long:
		return false
	return true


func _beat(b: Dictionary) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	match str(b["do"]):
		"line":
			var D = load("res://scripts/doors.gd")
			var lines: Array = D.lines_of(str(m.kind))
			if not lines.is_empty():
				m.call_line(lines.pick_random(), float(b.get("secs", D.SAY_FOR)))
		"face":
			_face_hero()
			m._set_list("idle")
		"clip":
			if b.get("face", false):
				_face_hero()
			_hand = Facings.hand(m.art, m.face)
			m._set_list(str(b["clip"]), true)
			m._anim_t = float(b.get("from", 0.0))
		"idle":
			m._set_list("idle", true)
		"sound":
			# (`own`: the sound made for him with his new fight, as loud as it is: anew.gd FIGHTS)
			if b.has("own") and preload("res://scripts/anew.gd").new_fight(m):
				m.mgr.sfx.play(str(b["own"]), 0.0)
			else:
				m.mgr.sfx.play(str(b["name"]), float(b.get("db", 0.0)))
		"kick":
			hero.kick(float(b["n"]))
			# (`down`: true: it throws the picture down only, the ground toward us, never up: hero.gd kick_down)
			hero.kick_down = bool(b.get("down", false))
		"hold":
			if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
				m.mgr.fx.hold_for(float(b["secs"]))
		"slam":
			var p := _beside(float(b["fwd"]), float(b["left"]))
			_slam_at = p
			m.mgr.perils.vault_slam(p.x, p.y, bool(b.get("behind", false)))
		"still":
			# (the picture he is in now held `secs`, and his move gone on with from it: the beats after it are told their times with it in)
			_still = {"at": float(m._anim_t), "to": float(b["t"]) + float(b["secs"])}
		"throw":
			# THE THROW MADE FOR AN ENTRANCE (`to`: a static function of his file giving where the hero is flung to; `secs`, how long the
			# flight): the hero flung back there by the game's own knock (hero.knock: so every hero as the game knocks it, its own
			# exceptions kept, walls stopping him), drawn out over the longer way and the given time; no blow, so no harm; dust where
			# he lands. `up` (world units): FLUNG OFF THE FLOOR, an arc so high at its top, then down hard, a skid of the way's last
			# `skid` tiles, and up on his feet again (_fling_step). Without `to`: the fight's knock, `by` tiles, away from him.
			if is_instance_valid(hero) and hero.alive:
				var him: Vector2 = m.world
				if spec.has("follow") and not _moved:
					him = _beside(float(spec["follow"]["fwd"]), float(spec["follow"]["left"]))
				thrown_from = hero.world
				var target: Vector2 = Vector2.INF
				if b.has("to") and own != null and own.has_method(str(b["to"])):
					target = own.call(str(b["to"]), self, hero.world, him)
				if target != Vector2.INF and target.distance_to(hero.world) > 0.05:
					var way: Vector2 = target - hero.world
					var secs := float(b.get("secs", 0.33))
					hero.knock(way.normalized(), way.length())
					if float(hero._knock_t) > 0.0:
						# (the game's knock carries him its length over 0.12 s: the same way and length, over `secs`)
						hero._knock = way.normalized() * way.length() * 0.12 / secs
						hero._knock_t = secs
						if b.has("up"):
							var skid := minf(float(b.get("skid", 0.3)), way.length() * 0.3)
							hero._knock *= (way.length() - skid) / way.length()
							_fling = {"t0": t, "secs": secs, "up": float(b["up"]), "to": target, "kick": float(b.get("kick", 5.0)), "down": false}
					if _fling.is_empty():
						_dust_at = t + secs
				else:
					var away: Vector2 = hero.world - him
					hero.knock(away.normalized() if away.length() > 0.01 else -hero.face, float(b.get("by", 1.32)))
					_dust_at = t + 0.12
		"shot":
			# THE CAMERA, SHOT BY SHOT (`kind`: "two", him on one third of the screen, the hero on the far side, both whole; "both", the
			# two of them (with `bite`, his blow's bite and where the hero is flung too), as close as holds them; `zoom`: a number, or
			# "fit": the closest, at most `most`, that holds what the shot holds; `secs`: eased to it from where the camera is)
			_shot = {"kind": str(b.get("kind", "both")), "t0": t, "secs": float(b.get("secs", 0.5)), "fromA": _last_aim, "fromZ": _last_zoom,
				"zoom": b.get("zoom", 2.0), "most": float(b.get("most", 2.0)), "bite": bool(b.get("bite", false)), "list": str(b.get("list", m._list))}
			_shot["Z"] = _shot_fit(get_viewport().get_visible_rect().size) if str(_shot["zoom"]) == "fit" else float(_shot["zoom"])
		"name":
			if main != null:
				main.boss_card(str(spec.get("names", load("res://scripts/doors.gd").both_names(m, other))), float(b["secs"]))
				# (low on the screen, just over the bottom bar, so that its band is clear of him: hud.gd `at`)
				if main._hud != null:
					main._hud.card["at"] = float(b.get("at", 0.8))
					if spec.has("names"):
						main._hud.card["free"] = 80
		"move":
			var to := _beside(float(b["fwd"]), float(b["left"]))
			# (where his move leaves him brushing a thing by a little, the hero having come in at one side of the gate: the nearest
			# clear place, at most 0.6 of a tile off, so that he is never put back where he sprang from)
			var by := 0.0
			var want := to
			while by < 0.6 and not (m.mgr.map.walkable(floori(to.x), floori(to.y)) and m.mgr.clear(to.x, to.y, minf(m.r, 0.42))):
				by += 0.1
				for k in 16:
					to = want + Vector2.from_angle(TAU * k / 16.0) * by
					if m.mgr.map.walkable(floori(to.x), floori(to.y)) and m.mgr.clear(to.x, to.y, minf(m.r, 0.42)):
						break
			if m.mgr.map.walkable(floori(to.x), floori(to.y)) and m.mgr.clear(to.x, to.y, minf(m.r, 0.42)):
				m.world = to
				# (placed on the screen at once, not on his own next step: the camera, his light and his line, which go by where he is
				# drawn, would else see him back where he was for a frame)
				m._place()
			_moved = true
			m.say_off = Vector2.ZERO
		"own":
			if own != null and own.has_method(str(b["fn"])):
				own.call(str(b["fn"]), self, b)


## HIS WORK HEARD (`wait` `sound`: one of the game's sounds, begun each time his work comes round to its start; `db`; at full within
## `near` tiles of the hero, nothing past `far`).
func _work_heard() -> void:
	var W: Dictionary = spec["wait"]
	if not W.has("sound") or str(m._list) != str(W["clip"]) or not is_instance_valid(hero):
		return
	var L: float = m.art.length(str(W["clip"]))
	var at := fmod(float(m._anim_t), L) if L > 0.0 else 0.0
	if at < _round:
		var sfx = m.mgr.sfx
		var v: float = sfx.by_nearness(m.world.distance_to(hero.world), float(W.get("near", 7.0)), float(W.get("far", 14.0)))
		if v > 0.02:
			sfx.play(str(W["sound"]), float(W.get("db", 0.0)) + linear_to_db(v))
	_round = at


func _face_hero() -> void:
	var d: Vector2 = hero.world - m.world
	if d.length() > 0.01:
		m.face = d.normalized()


## (headsman.gd beside) A point `fwd` tiles before him and `left` tiles to the left he is drawn with.
func _beside(fwd: float, left: float) -> Vector2:
	var f: Vector2 = m.face
	return Vector2(m.world.x + f.x * fwd + f.y * _hand * left, m.world.y + f.y * fwd - f.x * _hand * left)


func _process(dt: float) -> void:
	# (at his work, his fight not begun: nothing of the entrance yet but his place, his work going round and his light)
	if waiting:
		if not is_instance_valid(m) or m.dead:
			waiting = false
			_out = true
			if is_instance_valid(m):
				m.cine = null
				m.loop_list = ""
			_let_other()
			queue_free()
			return
		_pool_at()
		_work_heard()
		return
	# (`ready`: his file's function, asked at the scene's first beat and until it says yes: the scene waits there, his ground dark and the
	# camera on its way, and his fight begins that much later. A file without it: none of this)
	if t <= 0.0 and t + dt > 0.0 and spec.has("ready") and own != null and is_instance_valid(m) and not own.call(str(spec["ready"]), self, dt):
		t = -dt - 0.0001
		if main != null and main._doors != null:
			main._doors.intro_t += dt
	t += dt
	if t < 0.0:
		_work_heard()
	if not _out:
		for i in (spec["beats"] as Array).size():
			var b: Dictionary = spec["beats"][i]
			if not _done.has(i) and float(b["t"]) <= t:
				_done[i] = true
				_beat(b)
		_fling_step(dt)
		if not _still.is_empty() and is_instance_valid(m):
			m._anim_t = float(_still["at"]) + maxf(0.0, t - float(_still["to"]))
			if t >= float(_still["to"]):
				_still = {}
		# (the dust where the hero lands from his throw)
		if _dust_at > 0.0 and t >= _dust_at and is_instance_valid(hero) and is_instance_valid(m) and m.mgr.fx != null:
			_dust_at = -1.0
			var FL = load("res://scripts/fx_looks.gd")
			m.mgr.fx.spray(hero.world.x, hero.world.y, 16, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 1.8, 40.0, 1.0)
			m.mgr.fx.smoke(hero.world.x, hero.world.y, 0.45, 6)
		if is_instance_valid(hero) and hero.alive and t < long:
			var led := false
			if spec.has("walk") and t < float(spec["walk"]["until"]) and own != null:
				var go: Vector2 = Vector2(own.call(str(spec["walk"]["to"]), self)) - hero.world
				if go.length() > 0.12:
					led = true
					hero.scene_pace = 1.0
					hero.auto_dir = (Iso.to_screen(go.x, go.y)).normalized()
			if not led:
				if spec.has("walk") and hero.scene_pace > 0.0:
					hero.scene_pace = 0.0
					hero.auto_dir = Vector2.ZERO
				hero.held = maxf(hero.held, 0.25)
			# (the hero turned to face him, and held so)
			if is_instance_valid(m) and not led:
				var to_him: Vector2 = m.world - hero.world
				# (`looks`: the hero turned to where his file's function says, not to him)
				if spec.has("looks") and own != null:
					to_him = Vector2(own.call(str(spec["looks"]), self)) - hero.world
				if to_him.length() > 0.01:
					hero.face = to_him.normalized()
	if not is_instance_valid(m) or m.dead or not is_instance_valid(hero) or not hero.alive or t >= long:
		if not _out and is_instance_valid(m):
			m.cine = null
			m.loop_list = ""
		if not _out:
			SceneSafe.let_go(self)
			_let_other()
			_fling_off()
			if spec.has("walk") and is_instance_valid(hero):
				hero.scene_pace = 0.0
				hero.auto_dir = Vector2.ZERO
			# (`breath`: his first move of the fight begun no sooner than so many seconds after his entrance: a fair start, whichever
			# move he rolls and however near his entrance leaves him; he comes on meanwhile)
			_breath_due = t >= long and spec.has("breath")
			_sweep("at its end" if t >= long else ("the hero fallen" if not is_instance_valid(hero) or not hero.alive else "the boss fallen"))
		_out = true
	# (once he is awake: waking sets his first wait itself, monster.gd wake_up)
	if _breath_due and is_instance_valid(m) and m.state != "sleep":
		_breath_due = false
		for b in [m, other]:
			if b != null and is_instance_valid(b):
				b._cd = maxf(float(b._cd), float(spec["breath"]) + (float(spec.get("breath_other", 0.0)) if b == other else 0.0))
	var want := 0.0 if _out else 1.0
	_k = lerpf(_k, want, 1.0 - exp(-dt * float(spec.get("ease", EASE))))
	if _out and _k < 0.01:
		_k = 0.0
	if spec.has("hero_seen") and own != null:
		_hero_seen(clampf(float(own.call(str(spec["hero_seen"]), self)), 0.0, 1.0) if not _out else 1.0)
	if bool(spec.get("alone", false)):
		_demon_seen(1.0 - _k if _k < 0.98 else 0.0)
	var cam: Camera2D = hero._cam if is_instance_valid(hero) else null
	if cam != null:
		# (ZOOM, a beat's own (`zoom`): eased to it, as the framing comes in and goes)
		var zt: float = _zoom if _zoom > 0.0 else float(spec.get("zoom", ZOOM))
		_zoom_now = zt if _zoom_now < 0.0 else lerpf(_zoom_now, zt, 1.0 - exp(-dt * 8.0))
		if absf(_zoom_now - zt) < 0.01:
			_zoom_now = zt
		var V0: Vector2 = get_viewport().get_visible_rect().size
		_list_changed = is_instance_valid(m) and str(m._list) != _prev_list
		if is_instance_valid(m):
			_prev_list = str(m._list)
		var aim: Vector2 = hero.position
		if is_instance_valid(m):
			var him := _drawn_at() + Vector2(0, -float(spec.get("up", UP)))
			aim = hero.position.lerp(him, float(spec.get("toward", TOWARD)))
			if spec.has("both"):
				var B: Dictionary = spec["both"]
				var k := _ease(clampf((t - float(B["from"])) / maxf(0.01, float(B["to"]) - float(B["from"])), 0.0, 1.0))
				aim = aim.lerp((him + hero.position + Vector2(0, -24)) / 2.0, k)
			# (THE CAMERA, SHOT BY SHOT: eased from where it was to the shot's own aim and zoom)
			if not _shot.is_empty() and not _out:
				var ks := _ease(clampf((t - float(_shot["t0"])) / maxf(0.01, float(_shot["secs"])), 0.0, 1.0))
				var tz := float(_shot["Z"])
				var ta := _shot_aim(V0, tz)
				var fa: Vector2 = _shot["fromA"] if _shot["fromA"] != Vector2.INF else aim
				var fz: float = float(_shot["fromZ"]) if float(_shot["fromZ"]) > 0.0 else _zoom_now
				aim = fa.lerp(ta, ks)
				_zoom_now = lerpf(fz, tz, ks)
		# (`cam`: the scene's own camera)
		var F: Dictionary = own.call(str(spec["cam"]), self, V0) if spec.has("cam") and is_instance_valid(m) and (not _out or bool(spec.get("cam_out", false))) else {}
		var free := not F.is_empty()
		if free:
			aim = F["at"]
			_zoom_now = float(F["zoom"])
			_last_aim = aim
			_last_zoom = _zoom_now
		var z := lerpf(1.0, _zoom_now, _k)
		cam.zoom = Vector2(z, z)
		var Z := _zoom_now
		var hb := roundf(V0.y * BARS * _k)
		if is_instance_valid(m) and not _out and not free:
			aim = _safe(aim, V0, Z, roundf(V0.y * BARS))
			aim = _hero_whole_or_out(aim, V0, Z, roundf(V0.y * BARS))
			_last_aim = aim
			_last_zoom = Z
		hero.lean = (aim - hero.position - Vector2(0, -24)) * _k
		var c: Vector2 = hero.position + Vector2(0, -24) + hero.lean
		# (and where the camera is now, at the zoom and the bars it has now, as the framing comes in: kept whole from then on)
		if is_instance_valid(m) and not _out and not free:
			c = c.lerp(_safe(c, V0, z, hb), clampf((_k - 0.6) / 0.35, 0.0, 1.0))
			hero.lean = c - hero.position - Vector2(0, -24)
		# (the band he is kept in now, from where the camera is set: for the check)
		band_in = SAFE / z
		band = Rect2(c - Vector2(V0.x / 2.0, V0.y / 2.0 - hb) / z, Vector2(V0.x, V0.y - 2.0 * hb) / z) if not _out else Rect2()
	_pool_at()
	# (his line over where he is drawn, his move carrying him: monster.gd say_off; or, no room over him, beside or under him)
	if is_instance_valid(m) and not _out:
		# (a line beside his head begins so far from his middle (`line_beside`, game pixels): close by his hood)
		m.say_beside = float(spec.get("line_beside", m.SAY_BESIDE))
		var base := Vector2.ZERO
		if spec.has("follow") and not _moved:
			base = (_drawn_at() - m.position) / 2.0
		m.say_off = base + (_line_at if _line_at != null else Vector2.ZERO)
	var V: Vector2 = get_viewport().get_visible_rect().size
	_bars_at(roundf(V.y * BARS * _k), V)
	if HERO_BAR_OFF and is_instance_valid(hero):
		hero.bar_off = hero.scene_on and _k >= 0.05
	if main != null:
		# (the screen's writing put away while the framing holds, his name alone drawn: hud.gd card_only)
		if main._hud != null:
			main._hud.card_only = _k >= 0.05
			main._hud.visible = bool(_hud_was[0])
			main._hud.queue_redraw()
		if main._mini != null:
			main._mini.visible = _k < 0.05 and bool(_hud_was[1])
	if _out and _k <= 0.0:
		if is_instance_valid(hero):
			hero.lean = Vector2.ZERO
			if hero._cam != null:
				hero._cam.zoom = Vector2.ONE
		if main != null:
			if main._hud != null:
				main._hud.card_only = false
				main._hud.visible = bool(_hud_was[0])
			if main._mini != null:
				main._mini.visible = bool(_hud_was[1])
		if _pool != null and is_instance_valid(_pool):
			_pool.queue_free()
		if is_instance_valid(m):
			m.say_off = Vector2.ZERO
			m.say_beside = m.SAY_BESIDE
		frame_off = Engine.get_frames_drawn()
		band = Rect2()
		if _on == self:
			_on = _aside if _aside != null and is_instance_valid(_aside) else null
			_aside = null
		queue_free()


## SAFE FRAMING: the camera's aim moved, if it must be, so that all of his pictures in this entrance and his line are inside the band
## between the bars at his zoom, SAFE px in. Where they cannot all be, his picture wins: its top kept in, and its middle.
func _safe(aim: Vector2, V: Vector2, Z: float, hb: float) -> Vector2:
	if _box.size == Vector2.ZERO:
		_plan(V)
	var half := Vector2(V.x / 2.0 - SAFE, V.y / 2.0 - hb - SAFE) / Z
	# (the box of the move he is playing, all its frames (a move that carries him (`follow`) carries him in its pictures: its box has
	# it already); a move whose pictures together are bigger than the band (the Headsman's vault, its leap's top and its crouch):
	# the picture he is drawn with now)
	# (by the move and the way he faces: a move played turned another way is another box)
	var key := "%s %s" % [m._list, m.face.snapped(Vector2(0.01, 0.01))]
	var lb: Rect2 = _boxes.get(key, Rect2())
	if not _boxes.has(key):
		lb = _list_box(str(m._list))
		_boxes[key] = lb
	var B := Rect2(lb.position + m.position, lb.size)
	if lb.size == Vector2.ZERO or lb.size.x > 2.0 * half.x or lb.size.y > 2.0 * half.y:
		B = _now_box()
	# (on the frame a beat changes his list his sprite still has the picture before, and that is what is drawn: framed alone)
	if _list_changed and m._sprite != null and m._sprite.texture != null:
		var sp0: Sprite2D = m._sprite
		var sz0: Vector2 = (sp0.region_rect.size if sp0.region_enabled else sp0.texture.get_size()) * sp0.scale
		B = Rect2(m.position + sp0.position + sp0.offset * sp0.scale, sz0)
	var U := B
	# (a line that stands by his head (monster.gd _say_place: it keeps itself on the screen) is not framed here)
	if _line_at != null and not bool(m._say_clear):
		var feet: Vector2 = m.position + (_drawn_at() - m.position if spec.has("follow") and not _moved else Vector2.ZERO)
		U = U.merge(_line_rect(feet, _line_at))
		# (his line up and no room for it where it was planned, with the picture he has now: over him, beside him, under him,
		# whichever has room)
		if (U.size.x > 2.0 * half.x or U.size.y > 2.0 * half.y) and float(m._said_t) > 0.0:
			var lift: float = float(m.SAY_LIFT)
			var Bl := Rect2(B.position - feet, B.size)
			for at in [Vector2.ZERO, Vector2(Bl.end.x / 2.0 + 4.0 + _line_w / 2.0, Bl.position.y / 2.0 + 10.0 + lift + 7.0),
					Vector2(Bl.position.x / 2.0 - 4.0 - _line_w / 2.0, Bl.position.y / 2.0 + 10.0 + lift + 7.0),
					Vector2(0.0, Bl.end.y / 2.0 + 4.0 + lift + 7.0), Vector2(0.0, Bl.position.y / 2.0 + 30.0 + lift + 7.0)]:
				var U2 := B.merge(_line_rect(feet, at))
				if U2.size.x <= 2.0 * half.x and U2.size.y <= 2.0 * half.y:
					_line_at = at
					U = U2
					break
		if U.size.x > 2.0 * half.x or U.size.y > 2.0 * half.y:
			U = B
	# (a line that stands by his head (monster.gd _say_place): room framed for it over his head while it is up, and from the beat
	# that says it (`says`), where that fits; else it finds its own place, beside his head or under his feet)
	if bool(m._say_clear) or _says_now():
		var PFn = load("res://scripts/pixel_font.gd")
		var lw: float = PFn.width(str(m._said)) + 10.0 if float(m._said_t) > 0.0 else _line_w
		if lw > 0.0 and (float(m._said_t) > 0.0 or _says_now()):
			var hd: float = float(m._head()) + float(m._lift) / 2.0
			# (over his head; else beside it, its near edge SAY_BESIDE from his middle, on his left then his right: as _say_place tries)
			var near: float = float(spec.get("line_beside", m.SAY_BESIDE))
			# (as monster.gd _say_place tries a line in an entrance: beside his head on the hero's side, the other side, over his head)
			# (as big as it is drawn at this shot's zoom, from the end nearest him: monster.gd say_big, say_grown)
			var big: float = LINE_BIG / Z if LINE_ONE_SIZE or spec.get("line_one_size", false) else 1.0
			var box := func(from: Vector2, r: Rect2) -> Rect2:
				return Rect2(m.position + 2.0 * (from + (r.position - from) * big), 2.0 * r.size * big)
			var over_r: Rect2 = box.call(Vector2(0.0, -hd - 3.0), Rect2(-lw / 2.0, -(hd + 4.0 + 13.0) - 7.0 - 4.0, lw, 25.0))
			var left_r: Rect2 = box.call(Vector2(-near, -hd), Rect2(-near - lw - 4.0, -hd - 4.0 - 7.0 - 4.0, lw + 4.0, 25.0))
			var right_r: Rect2 = box.call(Vector2(near, -hd), Rect2(near, -hd - 4.0 - 7.0 - 4.0, lw + 4.0, 25.0))
			var hero_right: bool = is_instance_valid(hero) and hero.position.x >= m.position.x
			for r in ([right_r, left_r, over_r] if hero_right else [left_r, right_r, over_r]):
				# (kept as far from the screen's edges and the bars as the line itself keeps: monster.gd SLIP_EDGE, game pixels)
				var U4 := U.merge(r.grow(2.0 * float(m.SLIP_EDGE)))
				if U4.size.x <= 2.0 * half.x and U4.size.y <= 2.0 * half.y:
					U = U4
					break
	# (`both`: the hero kept whole in the frame with him, where both fit; where they do not, he wins)
	if spec.has("both") and t >= float(spec["both"]["from"]) and is_instance_valid(hero) and hero._sprite != null and hero._sprite.texture != null:
		var hs: Sprite2D = hero._sprite
		var hsz: Vector2 = hs.texture.get_size() * hs.scale
		var hp: Vector2 = hero.position + hs.position + (hs.offset - (hs.texture.get_size() / 2.0 if hs.centered else Vector2.ZERO)) * hs.scale
		var U3 := U.merge(Rect2(hp, hsz))
		if U3.size.x <= 2.0 * half.x and U3.size.y <= 2.0 * half.y:
			U = U3
	var out := aim
	for ax in 2:
		var lo: float = U.end[ax] - half[ax]
		var hi: float = U.position[ax] + half[ax]
		if lo <= hi:
			out[ax] = clampf(aim[ax], lo, hi)
		elif ax == 1:
			# (taller than the band: his top kept in; or, `tall` "feet", his feet, and as much over them as there is room for (the
			# Cantor's rockfall, whose pictures carry its rocks from far over him))
			out[ax] = U.end[ax] - half[ax] if str(spec.get("tall", "top")) == "feet" else U.position[ax] + half[ax]
		else:
			out[ax] = U.get_center()[ax]
	return out


## THE HERO FLUNG OFF THE FLOOR (`throw` with `up`), any hero: up at once as the blast goes off under them, an arc `up` high, the
## legs flung out and the weapon still in hand (the hero's own reel, over the whole flight), only the picture lifted (hero.gd
## fling_lift: scarf, lights and glow with it, the shadow on the floor below); then down hard at `to`: a second, smaller shake, a
## ring of dust and stone thrown out, a thud, down on a knee (the hero's own fall, held where they are down) as they skid the last
## of the way; and up on their feet again (that fall run back). The hero is moved by the game's own knock all through.
const REEL := 46
const FALL := 57
const DOWN_AT := 0.62
const SKID_FOR := 0.22
const RISE_FOR := 0.26


func _fling_step(dt: float) -> void:
	if _fling.is_empty():
		return
	if not is_instance_valid(hero) or not hero.alive:
		_fling_off()
		return
	var k: float = (t - float(_fling["t0"])) / float(_fling["secs"])
	if k < 1.0:
		var a := pow(clampf(k, 0.0, 1.0), 0.85)
		hero.fling_lift = 4.0 * float(_fling["up"]) * a * (1.0 - a)
		hero.fling_pic = [REEL, k]
		return
	hero.fling_lift = 0.0
	if not bool(_fling["down"]):
		_fling["down"] = true
		_fling["t1"] = t
		hero.kick(float(_fling["kick"]))
		_landed_dust()
	var on: float = t - float(_fling["t1"])
	if on < SKID_FOR:
		hero.fling_pic = [FALL, DOWN_AT]
		if dt > 0.0:
			# (the last of the way, slowing: so much of what is left of it this frame, by the game's knock)
			hero._knock = (Vector2(_fling["to"]) - hero.world) * (1.0 - exp(-dt * 11.0)) * 0.12 / dt
			hero._knock_t = dt
	elif on < SKID_FOR + RISE_FOR:
		hero.fling_pic = [FALL, DOWN_AT * (1.0 - (on - SKID_FOR) / RISE_FOR)]
	else:
		_fling_off()


func _fling_off() -> void:
	if _fling.is_empty():
		return
	_fling = {}
	if is_instance_valid(hero):
		hero.fling_lift = 0.0
		hero.fling_pic = []


## The dust where the hero comes down: big enough to be seen on the phone. Puffs thrown out low over the floor all round, stone
## chips up out of it, a ring going out, and dust hanging after.
func _landed_dust() -> void:
	if m.mgr.fx == null:
		return
	# (a scene that throws up its own floor's dust: `landed` of its file, true if it did)
	if own != null and own.has_method("landed") and own.call("landed", self, hero.world):
		m.mgr.sfx.play("slam", -9.0)
		return
	var FL = load("res://scripts/fx_looks.gd")
	var fx = m.mgr.fx
	var at: Vector2 = hero.world
	for i in 44:
		var a := TAU * i / 44.0 + randf_range(-0.1, 0.1)
		var s := randf_range(1.8, 4.6)
		fx.add(at.x + cos(a) * 0.3, at.y + sin(a) * 0.3, randf_range(1.0, 6.0), cos(a) * s, sin(a) * s, randf_range(8.0, 34.0), randf_range(0.4, 0.75), FL.P["st6"] if i % 2 else FL.P["st5"], 5.0 if i % 3 else 4.0, 24.0)
	fx.spray(at.x, at.y, 26, PackedColorArray([FL.P["st6"], FL.P["st6"], FL.P["st5"]]), 3.0, 95.0, 2.0)
	fx.ring(at.x, at.y, 1.9, 0.34, PackedColorArray([FL.P["st6"], FL.P["st6"], FL.P["st5"]]), false, {"heavy": true})
	fx.smoke(at.x, at.y, 1.0, 16)
	m.mgr.sfx.play("slam", -9.0)


## (the hero's picture as it is drawn now, world units)
func _hero_box() -> Rect2:
	var hs: Sprite2D = hero._sprite
	if hs == null or hs.texture == null:
		return Rect2(hero.position + Vector2(-24, -72), Vector2(48, 76))
	return Rect2(hero.position + hs.position + (hs.offset - (hs.texture.get_size() / 2.0 if hs.centered else Vector2.ZERO)) * hs.scale, hs.texture.get_size() * hs.scale)


## (what a `both` shot holds: his picture now (for a fit, his move's whole too), the hero's, and, `bite`, where his blow comes down
## and where the hero is flung to)
func _shot_box(whole: bool) -> Rect2:
	var B := _now_box()
	if whole:
		var lb := _list_box(str(_shot.get("list", m._list)))
		if lb.size != Vector2.ZERO:
			B = B.merge(Rect2(lb.position + m.position, lb.size))
	B = B.merge(_hero_box())
	if bool(_shot.get("bite", false)):
		var bite: Vector2 = _beside(6.121, -0.102) if _slam_at == Vector2.INF else _slam_at
		var bs: Vector2 = Iso.to_screen(bite.x, bite.y) + (m.position - Iso.to_screen(m.world.x, m.world.y))
		B = B.merge(Rect2(bs - Vector2(80, 60), Vector2(160, 100)))
		if own != null and own.has_method("throw_to"):
			var to: Vector2 = own.call("throw_to", self, hero.world, m.world)
			if to != Vector2.INF:
				var ts: Vector2 = Iso.to_screen(to.x, to.y) + (hero.position - Iso.to_screen(hero.world.x, hero.world.y))
				B = B.merge(Rect2(ts - Vector2(30, 80), Vector2(60, 84)))
				# (flung off the floor: the top of the arc, halfway there, the hero whole at it)
				var up := 0.0
				for b in spec["beats"]:
					if str(b["do"]) == "throw":
						up = float(b.get("up", 0.0))
				if up > 0.0:
					var w0: Vector2 = thrown_from if thrown_from != Vector2.INF else hero.world
					var fs: Vector2 = Iso.to_screen(w0.x, w0.y) + (hero.position - Iso.to_screen(hero.world.x, hero.world.y))
					B = B.merge(Rect2((fs + ts) / 2.0 - Vector2(30, 80 + up), Vector2(60, 84)))
	return B


## (the closest zoom, at most the shot's `most`, that holds what it holds between the bars, SAFE in; to a tenth)
func _shot_fit(V: Vector2) -> float:
	if str(_shot["kind"]) == "two":
		# (him on a third, the hero whole on the far side: the hero's far edge within the screen, SAFE in, and both within the bars)
		var H := _hero_box()
		var Bm := _now_box()
		var far: float = absf((H.end.x if H.get_center().x >= m.position.x else H.position.x) - m.position.x)
		var zx: float = (V.x * 2.0 / 3.0 - SAFE - 8.0) / maxf(1.0, far)
		var Uy := Bm.merge(H)
		var zy: float = (V.y - 2.0 * roundf(V.y * BARS) - 2.0 * SAFE - 8.0) / maxf(1.0, Uy.size.y)
		return clampf(floorf(minf(zx, zy) * 10.0) / 10.0, 1.0, float(_shot.get("most", 2.0)))
	var U := _shot_box(true)
	var room := Vector2(V.x - 2.0 * SAFE - 8.0, V.y - 2.0 * roundf(V.y * BARS) - 2.0 * SAFE - 8.0)
	var z := minf(room.x / maxf(1.0, U.size.x), room.y / maxf(1.0, U.size.y))
	return clampf(floorf(z * 10.0) / 10.0, 1.0, float(_shot.get("most", 2.0)))


## (where a shot looks, world units)
func _shot_aim(V: Vector2, Z: float) -> Vector2:
	if str(_shot["kind"]) == "two":
		# (him on one third of the screen, on the side away from the hero; up and down, between his top and the hero's feet)
		var side := 1.0 if hero.position.x >= m.position.x else -1.0
		var B := _now_box().merge(_hero_box())
		return Vector2(m.position.x + side * V.x / 6.0 / Z, B.get_center().y)
	return _shot_box(false).get_center()


## (`hero_seen`) How much of the hero is drawn, 0 to 1, his shadow and his light with him (shadows.gd asks whether he is seen).
func _hero_seen(a: float) -> void:
	if not is_instance_valid(hero) or not spec.has("hero_seen"):
		return
	hero.visible = a > 0.02
	hero.modulate.a = a


## (`alone`) How much of the Warlock's Bound Demon is seen, 0 to 1 (heroes/warlock_look.gd keeps `modulate` for its own coming and going).
func _demon_seen(a: float) -> void:
	if not is_instance_valid(hero) or hero.kit == null or hero.kit.get("look") == null or not is_instance_valid(hero.kit.look):
		return
	var d = hero.kit.look.get("_bound_node")
	if d != null and is_instance_valid(d):
		d.self_modulate.a = a


## IN NO FRAME IS THE HERO HALF CUT: where the frame would cut his picture at its side, it is moved, the least it can be, to take him
## in whole or to leave him out whole; never so as to cut the boss (SAFE FRAMING).
func _hero_whole_or_out(aim: Vector2, V: Vector2, Z: float, hb: float) -> Vector2:
	if not is_instance_valid(hero):
		return aim
	# (the camera follows the stage a frame late (hero.gd sets it from the lean it had): the hero's picture is held whole, or out,
	# by as much again as the camera moves in a frame, and a little; no more than a little for a jump, or one jump would ask for another)
	var step: float = aim.distance_to(_last_aim) if _last_aim != Vector2.INF else 0.0
	var half := Vector2(V.x / 2.0, V.y / 2.0 - hb) / Z
	# SETTLED ONCE, AND KEPT (`_hero_in`): his pictures change size as he works, and settled afresh each frame the camera could go to
	# and fro. Before the first shot, by the whole of his work's pictures: the hero in the frame where both fit, or fit with the
	# camera back by at most a fifth (then it is); else out of it, till a shot takes the hero in.
	if _hero_in < 0 and _shot.is_empty():
		var U := _list_box(str(m._list))
		# (and the moves he goes on to before the first shot has the frame: the axe lifted, the list pulled out)
		var till := 0.0
		for b in spec["beats"]:
			if str(b["do"]) == "shot":
				till = float(b["t"]) + float(b.get("secs", 0.5))
				break
		for b in spec["beats"]:
			if str(b["do"]) == "clip" and float(b["t"]) < till:
				U = U.merge(_list_box(str(b["clip"])))
		U = Rect2(U.position + m.position, U.size).merge(_hero_box().grow(8.0))
		var room := V - Vector2(2.0 * SAFE, 2.0 * hb + 2.0 * SAFE)
		var fit := minf(room.x / U.size.x, room.y / U.size.y)
		# (`hero_out`: an entrance may say it itself: out of the frame till its first shot, and he as big as its `zoom` has him)
		_hero_in = 1 if fit >= Z * 0.8 and not spec.get("hero_out", false) else 0
		if _hero_in == 1 and fit < Z:
			_zoom = floorf(fit * 20.0) / 20.0
		if SWEEP_LOG:
			print("BOSSCINE FRAMING: him at his work and the hero fit at zoom %.2f of %.2f: the hero %s" % [fit, Z, "in the frame, the camera at %.2f" % (_zoom if _zoom > 0.0 else Z) if _hero_in == 1 else "left out till the first shot"])
	var H := _hero_box().grow(3.0 + minf(step, 8.0))
	var view := Rect2(aim - half, half * 2.0)
	if view.encloses(H) and (_hero_in != 0 or not _shot.is_empty()):
		_hero_in = 1
		return aim
	if not view.intersects(H) and _hero_in != 1:
		return aim
	var nb := _now_box()
	if _hero_in == 1:
		# (in, and kept in: the least that takes the hero in whole, while his own picture stays whole)
		var a1 := aim
		for ax in 2:
			var lo: float = H.end[ax] - half[ax]
			var hi: float = H.position[ax] + half[ax]
			if lo <= hi:
				a1[ax] = clampf(aim[ax], lo, hi)
		var v1 := Rect2(a1 - half, half * 2.0)
		if v1.encloses(H) and v1.encloses(nb):
			return a1
	var best := aim
	var cost := INF
	for d in [Vector2(H.end.x - view.end.x, 0), Vector2(H.position.x - view.position.x, 0), Vector2(H.position.x - view.end.x - 1.0, 0),
			Vector2(H.end.x - view.position.x + 1.0, 0), Vector2(0, H.end.y - view.end.y), Vector2(0, H.position.y - view.position.y)]:
		var a2: Vector2 = aim + d
		var v2 := Rect2(a2 - half, half * 2.0)
		if (v2.encloses(H) and _hero_in != 0 or not v2.intersects(H)) and v2.grow(-SAFE / Z).encloses(nb) and d.length() < cost:
			best = a2
			cost = d.length()
	return best


## (a beat that says his line (`says`: true) is due within a tenth of a second, or its line is up)
func _says_now() -> bool:
	for b in spec["beats"]:
		if b.get("says", false) and t >= float(b["t"]) - 0.1 and t <= float(b["t"]) + float(b.get("secs", 2.0)) + 0.2:
			return true
	return false


## (worked out once, as his entrance begins) The box all his entrance's pictures take round his feet, and where his line goes.
func _plan(V: Vector2) -> void:
	var lists: Array = [m._list]
	for b in spec["beats"]:
		if str(b["do"]) == "clip" and not lists.has(str(b["clip"])):
			lists.append(str(b["clip"]))
	if not lists.has("idle"):
		lists.append("idle")
	var Z0 := float(spec.get("zoom", ZOOM))
	var band0 := Vector2(V.x - 2.0 * SAFE, V.y - 2.0 * roundf(V.y * BARS) - 2.0 * SAFE) / Z0
	var B := Rect2()
	var first := true
	for L in lists:
		var r := _list_box(str(L))
		_boxes[L] = r
		# (a move bigger than the band is framed a picture at a time: its box not counted for where his line goes)
		if r.size == Vector2.ZERO or r.size.x > band0.x or r.size.y > band0.y:
			continue
		B = r if first else B.merge(r)
		first = false
	if first:
		B = Rect2(Vector2(-40, -160), Vector2(80, 160))
	_box = B
	# (his line: the longest of his own, over him where the band has room; else beside him; else under him)
	var D = load("res://scripts/doors.gd")
	var PF = load("res://scripts/pixel_font.gd")
	for l in D.lines_of(str(m.kind)):
		_line_w = maxf(_line_w, PF.width(str(l)) + 10.0)
	if _line_w <= 0.0:
		return
	var Z := float(spec.get("zoom", ZOOM))
	var room := Vector2(V.x - 2.0 * SAFE, V.y - 2.0 * roundf(V.y * BARS) - 2.0 * SAFE) / Z
	var lift: float = float(m.SAY_LIFT)
	var tries: Array = [Vector2.ZERO]
	# (beside him, its top a little below his top: on his right, then his left; then under his feet)
	var top_g: float = B.position.y / 2.0 + 10.0
	tries.append(Vector2(B.end.x / 2.0 + 4.0 + _line_w / 2.0, top_g + lift + 7.0))
	tries.append(Vector2(B.position.x / 2.0 - 4.0 - _line_w / 2.0, top_g + lift + 7.0))
	tries.append(Vector2(0.0, B.end.y / 2.0 + 4.0 + lift + 7.0))
	# (`line_at` "beside": beside him first, where over him it would lie across his own picture (the Carrion Queen, at zoom 1))
	if str(spec.get("line_at", "")) == "beside":
		tries.push_back(tries.pop_front())
	for at in tries:
		var U := B.merge(_line_rect(Vector2.ZERO, at))
		if U.size.x <= room.x and U.size.y <= room.y:
			_line_at = at
			return
	_line_at = Vector2.ZERO


## The box one of his lists' pictures take round his feet (all its frames, as he faces now), world units.
func _list_box(list: String) -> Rect2:
	var art = m.art
	if art == null or not art.has(list):
		return Rect2()
	var eight: bool = m.kind == "wsboss" or ((m.kind == "warchief" or m.kind == "foreman" or m.kind == "unfinished" or m.kind == "warden") and art.sides == 8) or (art.sides == 8 and (art.name in m.CELL_ROW_FIGURES or art.name in m.CLIMBER_FIGURES))
	var n: int = art.count(0, list)
	var sp: Vector2 = m._sprite.position if m._sprite != null else Vector2.ZERO
	var out := Rect2()
	for i in n:
		var f: Dictionary = art.frame(m.face.x, m.face.y, list, i, eight)
		var sc: float = float(f["scale"]) * float(m.look)
		var r := Rect2(sp + (f["offset"] as Vector2) * sc, (f["tex"] as Texture2D).get_size() * sc)
		out = r if i == 0 else out.merge(r)
	return out


## The picture he is drawn with now, world units: the one his list and its clock give (a beat that changed his list this frame has
## not yet changed his sprite), else his sprite's.
func _now_box() -> Rect2:
	var art = m.art
	if art != null and art.has(str(m._list)) and m._sprite != null:
		var eight: bool = m.kind == "wsboss" or ((m.kind == "warchief" or m.kind == "foreman" or m.kind == "unfinished" or m.kind == "warden") and art.sides == 8) or (art.sides == 8 and (art.name in m.CELL_ROW_FIGURES or art.name in m.CLIMBER_FIGURES))
		var n: int = art.count(0, str(m._list))
		if n > 0:
			var i := int(float(m._anim_t) * art.fps(str(m._list)))
			i = i % n if str(m._list) in ["idle", "walk"] or str(m._list) == str(m.loop_list) else mini(i, n - 1)
			# (this frame's picture and the next's: he is drawn after or before the camera is set, his clock a frame on or not)
			var out := Rect2()
			for j in 2:
				var ij: int = (i + j) % n if str(m._list) in ["idle", "walk"] or str(m._list) == str(m.loop_list) else mini(i + j, n - 1)
				var f: Dictionary = art.frame(m.face.x, m.face.y, str(m._list), ij, eight)
				var sc: float = float(f["scale"]) * float(m.look)
				var r := Rect2(m.position + m._sprite.position + (f["offset"] as Vector2) * sc, (f["tex"] as Texture2D).get_size() * sc)
				out = r if j == 0 else out.merge(r)
			# (and the picture his sprite has now: on the frame a beat changes his list it is still the one before)
			var sp0: Sprite2D = m._sprite
			if sp0.texture != null:
				var sz0: Vector2 = (sp0.region_rect.size if sp0.region_enabled else sp0.texture.get_size()) * sp0.scale
				out = out.merge(Rect2(m.position + sp0.position + sp0.offset * sp0.scale, sz0))
			return out
	var sp: Sprite2D = m._sprite
	if sp == null or sp.texture == null:
		return Rect2(m.position + _box.position, _box.size)
	var sz: Vector2 = (sp.region_rect.size if sp.region_enabled else sp.texture.get_size()) * sp.scale
	return Rect2(m.position + sp.position + sp.offset * sp.scale, sz)


## His line's box (its slip and its tail, at its highest as it rises), world units, its place `at` game pixels from `feet`.
func _line_rect(feet: Vector2, at: Vector2) -> Rect2:
	var lift: float = float(m.SAY_LIFT)
	return Rect2(feet + 2.0 * Vector2(at.x - floorf(_line_w / 2.0), at.y - lift - 7.0), 2.0 * Vector2(_line_w, 21.0))


## (for the check) His line's box as it is drawn now (monster.gd _say_slip), world units; empty when he says nothing.
static func line_box(boss) -> Rect2:
	if boss == null or not is_instance_valid(boss) or float(boss._said_t) <= 0.0:
		return Rect2()
	var PF = load("res://scripts/pixel_font.gd")
	var w: float = PF.width(str(boss._said)) + 10.0
	var t: float = float(boss._said_secs) - float(boss._said_t)
	var rise := roundf(minf(1.0, t / 0.12) * 4.0)
	# (a line that stands by his head (monster.gd _say_place, every boss's entrance): its slip where it is drawn)
	if bool(boss._say_clear) and boss.say_over:
		var at: Dictionary = boss._say_place()
		var r: Rect2 = boss.say_grown(Rect2(float(at["x"]) - floorf(w / 2.0), float(at["y"]) - rise - 3.0, w, 17.0), at, boss.say_big())
		return Rect2(boss.position + 2.0 * r.position, 2.0 * r.size)
	var y: float = float(boss.say_off.y) - float(boss._said_lift) - rise
	return Rect2(boss.position + 2.0 * Vector2(float(boss.say_off.x) - floorf(w / 2.0), y - 3.0), 2.0 * Vector2(w, 17.0))


## Where he is drawn now, screen units: his place, or (his move carrying him, `follow`) as far on as it has carried him.
func _drawn_at() -> Vector2:
	if not spec.has("follow") or _moved:
		return m.position
	if t <= 0.0 or _from == Vector2.ZERO:
		_from = m.position
	var F: Dictionary = spec["follow"]
	var k := _ease(clampf((t - float(F["from"])) / maxf(0.01, float(F["to"]) - float(F["from"])), 0.0, 1.0))
	var w := _beside(float(F["fwd"]), float(F["left"]))
	var to: Vector2 = Iso.to_screen(w.x, w.y) + (m.position - Iso.to_screen(m.world.x, m.world.y))
	return _from.lerp(to, k)


static func _ease(v: float) -> float:
	return v * v * (3.0 - 2.0 * v)


## (monsters.gd, each frame, as his own lights cut the dark: monster.gd cut_lights) His light for the entrance: a hole in the dark
## round where he is drawn, as strong as the framing is in.
func cut(boss, dark) -> void:
	if boss != m or dark == null or not spec.has("light") or _lit() <= 0.01:
		return
	var L: Dictionary = spec["light"]
	var at: Vector2 = _drawn_at() / 2.0 + Vector2(0, -float(L["up"]))
	dark.spot(at, float(L["r"]), float(L["a"]) * _lit())


## (how strong his light is now: as the framing is in; one who waits at his work (`wait`) lit at his work too, and so through his
## entrance, fading only as the framing goes)
func _lit() -> float:
	return 1.0 if spec.has("wait") and not _out else _k


func _pool_under() -> bool:
	return m.kind == "headsman" and preload("res://scripts/headsman_anew.gd").HEADSMAN_ANEW


## The pool on the floor under him, in the enemy's colour, laid on ADDED over the dark (figure_glow.gd), as strong as the framing.
func _pool_at() -> void:
	if not spec.has("light") or not is_instance_valid(m):
		return
	# (a place whose own light is on him, with nothing there that would throw a pool: `no_pool` of his file)
	if own != null and own.has_method("no_pool") and own.call("no_pool", self):
		return
	var L: Dictionary = spec["light"]
	if _pool == null:
		_pool = Node2D.new()
		_pool.z_index = 51
		_pool.material = Glow.added()
		_pool.draw.connect(func() -> void:
			var r: float = float(L["pool_r"]) * 2.0
			var c := Color(str(L["pool"]))
			var pin := clampf((t - float(L.get("pool_from", 0.0))) / maxf(0.01, float(L.get("pool_in", 0.01))), 0.0, 1.0)
			c.a = float(L["pool_a"]) * _lit() * pin
			_pool.draw_texture_rect(Glow.tex(), Rect2(-r, -r * 0.5, r * 2.0, r), false, c))
		# (THE HEADSMAN PAINTED ANEW, off: on the floor under him, not over his boots)
		if _pool_under():
			_pool.z_index = 0
			m.add_child(_pool)
			m.move_child(_pool, 0)
		else:
			m.get_parent().add_child(_pool)
	_pool.position = _drawn_at() - (m.position if _pool_under() else Vector2.ZERO)
	_pool.queue_redraw()


func _bars_at(h: float, V: Vector2) -> void:
	if _bars == null:
		_bars = CanvasLayer.new()
		_bars.layer = 20
		add_child(_bars)
		for i in 2:
			var r := ColorRect.new()
			r.color = Color.BLACK
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_bars.add_child(r)
			_rects.append(r)
	for i in 2:
		var r: ColorRect = _rects[i]
		r.visible = h > 0.0
		r.size = Vector2(V.x, h)
		r.position = Vector2(0, 0 if i == 0 else V.y - h)
