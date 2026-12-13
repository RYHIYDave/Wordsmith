## THE CLASS MELDS: FILMS FOR HIM (docs/design/class_melds.md; pictures first). With the class melds on and the stand-in shop, both
## heroes bought: `--only=classmeldsfilm --part=<smoking_1..5|charging_1..5> --paid=1 --shop=fake --classwords=1 --classmelds=1`,
## run under Godot's movie maker (`--write-movie <file>.avi --fixed-fps 30`) so that what is heard is the game's own mix
## (tools/godot_class_melds_films.sh). On the words check's pack (floor 2's skeletons). Each meld in its moment, a caption at the top
## naming it and what it does: its twist in front, then behind, each made to happen by the game's own code (as
## check_class_melds.gd does), the Tinkerer's melds with the Tinkerer, the Brawler's with the Brawler.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const CM := preload("res://scripts/class_melds.gd")

## each one's caption: what it does in front, and behind, in short
const CAP := {
	"blackjack": ["a blow on one already Smoked: a Blindside, harder and Staggering", "in his Smoke Cloud, each hit an extra stack of Might"],
	"chokedamp": ["the Smoked cough poison on those beside them", "those inside his Smoke Cloud are Smoked"],
	"rimefog": ["the Smoked are Chilled", "his Smoke Cloud freezes those who stay in it"],
	"cinderhaze": ["struck again while Smoked, it catches fire", "as his Smoke Cloud ends, it bursts into flame"],
	"thunderhead": ["lightning leaps between the Smoked", "his Smoke Cloud throws bolts at those near"],
	"slipstream": ["a Smoked one struck: a Speed Burst", "+30 dodge in his cloud; out of it, a Speed Burst"],
	"smokestack": ["the Smoked are thrown back", "his Smoke Cloud slows those inside by 40%"],
	"mirage": ["the second strike Smokes those beside", "a shape of smoke lunges out of his cloud"],
	"smother": ["each one Smoked heals him a little each second", "kills in his cloud drop Life Orbs"],
	"flashpowder": ["a Smoked one dies: its blast Smokes all round", "a flash as each one steps into his cloud"],
	"veilshot": ["the first hit on one that lost him: a certain critical", "from his cloud, a sure critical on one outside"],
	"blackout": ["the lower his life, the more the Smoked miss", "in his cloud his Frenzy holds"],
	"shroud": ["a blow that misses through the smoke: Barrier", "each one that loses him to his cloud: Barrier"],
	"haze": ["a Smoked one dies: its Smoke passes on", "his cloud not lengthened: those who leave it carry the smoke"],
	"wisp": ["Smoke shorter but sharper: 70% misses its first second", "as his cloud ends round him, a last puff"],
	"smogbank": ["the Smoke spreads to those beside", "hits inside his cloud spill to all inside"],
	"plume": ["a copy that strikes one Smoked splits again", "six shards of soot fly from his cloud"],
	"witchsmoke": ["the Smoked are Hexed; lost to him, hurt more", "those who lose him to his cloud are Hexed"],
	"dusk": ["a Smoked one that misses fumbles: Stilled", "those searching at his cloud's edge are Stilled"],
	"fogbound": ["Binding holds the Smoked while they are Smoked", "the first to step into his cloud is Bound"],
	"censer": ["kills of the Smoked take 2 s off his waits", "spirits risen in his cloud are made of smoke"],
	"flue": ["each Smoked after the first, twice as long", "smoke rises along the Lance's line"],
	"rasp": ["those that lost him bleed as if they walked", "those inside his cloud Bleed"],
	"garrote": ["those that lost him are culled at 25%", "a kill in his cloud goes unseen: those near Smoked"],
	"billow": ["the Shockwave is a ring of smoke", "his dodge's Surge leaves a puff of smoke"],
	"downdraft": ["the Smoked huddle together blind", "his cloud breathes in those near it"],
	"ambuscade": ["a lunge at one that lost him: farther, and a sure critical", "Unstoppable, he trails smoke"],
	"bullrush": ["the longer the lunge, the harder; a long one gives Might", "blows on him while Unstoppable give Might"],
	"adder": ["the lunge Poisons those it passes", "Unstoppable, a cloud of venom goes with him"],
	"floe": ["the lunge glides farther; its foe Chilled, then Frozen", "what he shrugs off bursts into frost"],
	"comet": ["the lunge leaves Burning Ground", "Unstoppable, he burns those by him"],
	"thunderstride": ["where he lands, lightning arcs to three more", "Unstoppable, he draws lightning onto those near"],
	"gallop": ["charge after charge: the next lunge 4.5 tiles", "with Speed Burst, he runs through, shoving aside"],
	"trample": ["a long lunge tramples: Staggered, the rest knocked aside", "those that strike him are Staggered"],
	"pincer": ["the second strike leaps on to another", "Unstoppable comes again as an echo"],
	"bloodcharge": ["a long lunge heals him", "a quarter of each blow on him comes back as life"],
	"cannonball": ["a kill after a long lunge: a blast", "as Unstoppable ends, he bursts"],
	"lancer": ["the blow after a long lunge: a sure critical", "on use, the nearest enemy Marked"],
	"stampede": ["the lower his life, the farther he lunges", "Unstoppable, each hit two stacks of Frenzy"],
	"rampart": ["each lunge: Barrier", "each blow on him while Unstoppable: Barrier"],
	"onward": ["the harder blow after a lunge lasts 3 s", "each enemy hit makes Unstoppable last longer"],
	"blitz": ["a short lunge, then a spring back out", "35% less damage, and a Speed Burst as it ends"],
	"broadside": ["the lunge strikes all beside its path", "each hit spills to those within 2 tiles"],
	"outrider": ["three riders break off at others", "six shards circle him"],
	"hounding": ["farther at the Hexed; their Hex spread", "those that strike him are Hexed"],
	"inexorable": ["where he lands, time stalls", "a Time Bubble goes with him"],
	"tackle": ["a long lunge Binds its foe longer", "the first to come near is Bound"],
	"ridedown": ["a kill after a lunge: the next lunge at once, farther", "his spirits charge with him"],
	"runthrough": ["the blow carries through to the one behind", "those that strike him are run through by a Lance"],
	"hamstring": ["its foe Bleeds, harder the longer the lunge", "thorns in his tracks"],
	"headlong": ["the lunge seeks the weakest, and culls at 25%", "the first weak one near him is culled"],
	"breaker": ["every third use, a second Shockwave from its foe", "becoming Unstoppable: a Surge round him"],
	"haul": ["after the blow, those near are dragged in", "becoming Unstoppable pulls every enemy near"],
}
const PARTS := {
	"smoking_1": ["blackjack", "chokedamp", "rimefog", "cinderhaze", "thunderhead", "slipstream"],
	"smoking_2": ["smokestack", "mirage", "smother", "flashpowder", "veilshot", "blackout"],
	"smoking_3": ["shroud", "haze", "wisp", "smogbank", "plume"],
	"smoking_4": ["witchsmoke", "dusk", "fogbound", "censer", "flue"],
	"smoking_5": ["rasp", "garrote", "billow", "downdraft", "ambuscade"],
	"charging_1": ["bullrush", "adder", "floe", "comet", "thunderstride", "gallop"],
	"charging_2": ["trample", "pincer", "bloodcharge", "cannonball", "lancer"],
	"charging_3": ["stampede", "rampart", "onward", "blitz", "broadside"],
	"charging_4": ["outrider", "hounding", "inexorable", "tackle", "ridedown"],
	"charging_5": ["runthrough", "hamstring", "headlong", "breaker", "haul"],
}

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _sub2: Label
var _at := Vector2.ZERO
var _hold := true
## (his life kept whole while he is let move: the lunges)
var _heal := true
var F := Vector2.RIGHT
var X := Vector2.DOWN
var H0 := Vector2.ZERO
var P: Array = []
var _seen := {}


func _labels() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var vw: float = M.get_viewport().get_visible_rect().size.x
	var back := ColorRect.new()
	back.color = Color(0.02, 0.03, 0.06, 0.96)
	back.size = Vector2(vw, 112)
	layer.add_child(back)
	_title = Label.new()
	_title.position = Vector2(20, 4)
	_title.add_theme_font_size_override("font_size", 34)
	_title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(_title)
	_sub = Label.new()
	_sub2 = Label.new()
	for k in 2:
		var l: Label = _sub if k == 0 else _sub2
		l.position = Vector2(20, 48 + 30 * k)
		l.size = Vector2(vw - 40, 30)
		l.clip_text = true
		l.add_theme_font_size_override("font_size", 23)
		l.add_theme_color_override("font_color", Color(0.62, 0.96, 1.0))
		layer.add_child(l)
	M.get_tree().process_frame.connect(_keep)


func _keep() -> void:
	# (none of the floor's own wanders into the picture: any not the film's, near him, put out of it)
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and not P.has(o) and o.world.distance_to(h.world) < 16.0:
			o.world = Vector2(-999.0, -999.0)
			o.state = "sleep"
			o.speed = 0.0
			o._cd = 1e9
			o._place()
	if _hold:
		h.world = _at
		h.life = h.max_life
	elif _heal:
		h.life = h.max_life


func _say(id: String, which: int) -> void:
	var w: Dictionary = CM.T()["words"][id]
	var of: Array = CM.T()["of"][id]
	_title.text = "%s  (%s + %s)" % [str(w["name"]).to_upper(), _nm(of[0]), _nm(of[1])]
	_title.add_theme_color_override("font_color", Color(str(CM.T()["color"][id])).lightened(0.35))
	_sub.text = ("> " if which == 0 else "   ") + "In front: " + str(CAP[id][0])
	_sub2.text = ("> " if which == 1 else "   ") + "Behind: " + str(CAP[id][1])
	print("FILMCAP %d %s %d" % [Engine.get_frames_drawn(), id, which])


func _nm(w: String) -> String:
	return str(preload("res://scripts/words.gd").word(w)["name"])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var S = M.sfx
		for k in S.played:
			if int(S.played[k]) > int(_seen.get(k, 0)):
				print("FILMSND %d %s" % [Engine.get_frames_drawn(), k])
		_seen = S.played.duplicate()


func _calm() -> void:
	h.life = h.max_life
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	if h.kit != null:
		h.kit.cd = [0.0, 0.0, 0.0]
		h.kit.charges = h.kit.max_charges.duplicate()
		h.kit.swing_t = 0.0
		h.kit.attack = {}
		h.kit.windup = {}
		h.kit.queued = {}


func _hero(cls: String) -> void:
	M.set_class(cls, true)
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 0, "front", [])
	h.loadout.refresh()
	M._w_reset(h)
	h.stats["life_regen"] = 0.0
	h.unhurt = true
	# (a stage of open floor: 9 tiles on before him and 3 to each side, nothing in the way of a lunge)
	var st := _open_area(M._w_home)
	H0 = st.get("a", M._w_home)
	F = st.get("d", M._w_face)
	X = Vector2(-F.y, F.x)
	_at = H0
	h._turn(F)
	_calm()


## Every one of the pack set aside, then `n` of them held still where given.
func _pack(spots: Array) -> Array:
	var out: Array = []
	for k in P.size():
		var m = P[k]
		if not is_instance_valid(m):
			continue
		m.dead = false
		m.visible = true
		m.max_life = 1e6
		m.life = 1e6
		m.shield = 0.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		m.speed = 0.0
		m.words = []
		m.chill_t = 0.0
		m.hex_t = 0.0
		m.still_t = 0.0
		m.bind_t = 0.0
		m.bind_again = 0.0
		m.bleed_t = 0.0
		m.m52 = {}
		if k < spots.size():
			m.world = M._spot_near(spots[k], 0.0, spots[k])
			out.append(m)
		else:
			m.world = Vector2(-999.0, -999.0)
		m._place()
		m.queue_redraw()
	if M.get("sight") != null:
		M.sight.see_all()
	# (their pictures, let go of while they stood far off, taken in again now they are by him: monsters.gd NEAR_FETCH)
	for m in out:
		if m.art != null and m.art.has_method("fetch"):
			m.art.fetch()
		m._show()
	return out


func _put(front: Array, behind: Array) -> void:
	M._w_put(h, 0, "front", front)
	for w in behind:
		h.loadout.put(0, "behind", w)
	h.loadout.refresh()
	# (what the meld before left on the floor gone: its grounds, its clouds)
	if h.wakes != null and is_instance_valid(h.wakes):
		h.wakes.list.clear()
		h.wakes.queue_redraw()
	h.cw.fresh_place()
	h.cw.unstop_t = 0.0
	h.cw.charged.clear()
	h.cw.cm.unstop_ids = []
	h.cw.cm._was_unstop = false
	h.cw.cm.lunge_hit = {}
	h.uses = [1, 1, 1]
	h.frenzy = 0
	h.shield = 0.0
	h.barrier = 0.0
	_calm()


## His attack of move 0 at `m` (or at `at`): the Tinkerer's vial; the Brawler's punch.
func _attack(m, at := Vector2.INF) -> void:
	_calm()
	var to: Vector2 = m.world if m != null else at
	h._turn((to - h.world).normalized() if to.distance_to(h.world) > 0.05 else F)
	if h.cls == "brawler":
		for k in 4:
			if not h.kit.mv.is_empty() or not h.kit.queue.is_empty():
				break
			h.kit._press("tap", to)
			await M.get_tree().process_frame
		var t := 0.0
		while h.kit.mv.is_empty() and t < 0.6:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		_at = h.world
	else:
		h.kit._use_basic(to)
	if m != null and is_instance_valid(m) and not m.dead:
		await _wait(0.25)


func _hitq(m) -> void:
	if m != null and is_instance_valid(m) and not m.dead:
		h.hit_monster(m, 0, 1.0, false)


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.loot.taught = true
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	_labels()
	# (six skeletons of the film's own, called up free beside him: the pack the words check gathers may be the cell row's prisoners,
	# held in their cells, unseen and out of reach: monsters.gd shut_in)
	P = []
	for m in M._w_pack:
		if is_instance_valid(m):
			m.world = Vector2(-999.0, -999.0)
			m.state = "recover"
			m._t = 1e9
			m._cd = 1e9
	var kind: String = "skeleton"
	for k in 6:
		var o = M._monsters.call_up(kind, M._w_home + M._w_face * (3.0 + k), -1, -M._w_face)
		if o != null:
			o.held_in = false
			P.append(o)
	# (every other monster of the floor out of the picture: none wanders in)
	for o in M._monsters.list:
		if is_instance_valid(o) and not P.has(o) and not o.boss:
			o.world = Vector2(-999.0, -999.0)
			o.state = "sleep"
			o.speed = 0.0
			o._cd = 1e9
			o._place()
	print("FILM pack: %d called up" % P.size())
	# (every door of the floor open: a hall behind a shut door holds what is in it shut in, unseen: monsters.gd shut_in)
	if M._monsters.map != null:
		for d in M._monsters.map.doors:
			if str(d["kind"]) in ["door", "gate", "worddoor"]:
				d["want"] = 1
	# (the music off, that what is heard is the moves: the films are of them)
	for b in AudioServer.bus_count:
		var bn := str(AudioServer.get_bus_name(b))
		if not bn in ["Master", "Effects", "Voices"]:
			AudioServer.set_bus_mute(b, true)
	if M.get("music") != null and M.music.has_method("stop"):
		M.music.stop()
	var part: String = M._arg("part")
	var ids: Array = PARTS.get(part, [])
	_hero("brawler" if part.begins_with("charging") else "tinkerer")
	# (filmed closer: his camera drawn in half again, the moments big in the picture)
	var z: float = float(M._arg("zoom")) if M._arg("zoom") != "" else 1.5
	h._cam.zoom = Vector2(z, z)
	await _wait(0.6)
	for id in ids:
		await _show(id)
	_title.text = ""
	_sub.text = ""
	_sub2.text = ""
	print("FILMCAP %d END" % Engine.get_frames_drawn())
	await _wait(0.3)
	_hold = false


func _show(id: String) -> void:
	_at = H0
	h._turn(F)
	_say(id, 0)
	var t0: Dictionary = h.cw.cm.told.duplicate()
	await _front(id)
	await _wait(0.5)
	_told(id, "front", t0)
	_at = H0
	h._turn(F)
	_say(id, 1)
	t0 = h.cw.cm.told.duplicate()
	await _behind(id)
	await _wait(0.5)
	_told(id, "behind", t0)


## What this meld's moment told (for its looks), printed for the check of the films: FILMFX <id> <side> <what>...
func _told(id: String, side: String, before: Dictionary) -> void:
	var got: Array = []
	for k in h.cw.cm.told:
		if str(k).begins_with(id + ":") and int(h.cw.cm.told[k]) > int(before.get(k, 0)):
			got.append(str(k).split(":")[1])
	print("FILMFX %s %s %s" % [id, side, " ".join(got)])


# --- IN FRONT ---

func _front(id: String) -> void:
	_put([id], [])
	var a = null
	var b = null
	var of: Array = CM.T()["of"][id]
	if of[0] == "charging" or id == "ambuscade":
		await _front_charge(id)
		return
	var T := H0 + F * 2.6
	match id:
		"blackjack", "cinderhaze", "slipstream", "smokestack", "fogbound":
			var ms := _pack([T, T + X * 0.8])
			await _attack(ms[0])
			await _wait(0.5)
			ms[0].m52.erase("cm_bj")
			await _attack(ms[0])
			if h.cw.cm.told.get(id + ":" + {"blackjack": "blindside", "cinderhaze": "ignite", "slipstream": "burst", "smokestack": "throw", "fogbound": "hold"}[id], 0) == 0:
				_hitq(ms[0])
			await _wait(1.4)
		"chokedamp", "rimefog", "thunderhead", "smogbank", "downdraft":
			var spots := [T, T + X * 0.8] if id != "downdraft" and id != "thunderhead" else [T, T + X * 2.6]
			var ms := _pack(spots)
			await _attack(ms[0])
			if id == "thunderhead" or id == "downdraft":
				_calm()
				await _attack(ms[1])
			await _wait(1.9)
		"mirage":
			var ms := _pack([T, T + X * 0.7])
			await _attack(ms[0])
			_hitq(ms[0])
			_hitq(ms[0])
			await _wait(1.6)
		"smother":
			var ms := _pack([T, T + X * 1.0, T - X * 1.0])
			for m in ms:
				await _attack(m)
			_hold = false
			_heal = false
			h.life = h.max_life * 0.6
			await _wait(1.6)
			_heal = true
			_hold = true
		"flashpowder", "haze", "censer":
			var ms := _pack([T, T + X * 1.0])
			await _attack(ms[0])
			await _wait(0.4)
			h._whirl_cd = 9.0
			await _attack(ms[0])
			if not ms[0].dead:
				ms[0].life = 1.0
				_hitq(ms[0])
			await _wait(1.4)
		"veilshot", "witchsmoke", "rasp", "garrote":
			var ms := _pack([H0 + F * 3.4])
			await _attack(ms[0])
			await _wait(0.4)
			if id == "garrote":
				ms[0].life = ms[0].max_life * 0.2
			if id == "veilshot":
				ms[0].m52.erase("cm_vs")
			await _attack(ms[0])
			await _wait(1.6)
		"blackout", "shroud", "dusk", "wisp":
			var ms := _pack([H0 + F * 0.9])
			await _attack(ms[0])
			if id == "blackout":
				_hold = false
				h.life = h.max_life * 0.25
			if id == "shroud":
				h.shield = 40.0
				h.shield_t = 3.0
			ms[0].state = "chase"
			ms[0]._cd = 0.1
			ms[0].speed = 0.0
			if not h.cw.smoked.has(ms[0].get_instance_id()):
				h.cw.cm.smoke(ms[0], 3.0, 0)
			if id != "wisp" and h.cw.smoked.has(ms[0].get_instance_id()):
				h.cw.smoked[ms[0].get_instance_id()]["k"] = 0.9
			# (its blows on him, a breath apart: the misses the twist is about)
			for j in 4:
				h._invuln = 0.0
				h.hurt_by(20.0, "phys", [], {}, ms[0])
				await _wait(0.45)
			await _wait(0.2)
			ms[0].state = "recover"
			ms[0]._cd = 1e9
			_hold = true
		"plume":
			var ms := _pack([T, T + X * 1.6, T - X * 1.8, T + F * 1.5])
			await _attack(ms[0])
			await _wait(0.4)
			await _attack(ms[0])
			if h.cw.cm.told.get("plume:split", 0) == 0:
				h.city._copy_hit(ms[0], 0, 0.4, "copy")
			await _wait(1.4)
		"flue":
			var ms := _pack([T, T + F * 1.0, T + F * 2.0])
			h.cw.cm.used(0, false)
			for m in ms:
				_hitq(m)
			await _attack(ms[0])
			await _wait(1.5)
		"billow":
			var ms := _pack([H0 + F * 1.3, H0 + X * 1.4, H0 - X * 1.4])
			h.uses[0] = 2
			await _attack(ms[0])
			if h.cw.cm.told.get("billow:ring", 0) == 0:
				h.uses[0] = 3
				h.last.cast(0, h.world, F, 1.0, func(_a, _b, _c): pass)
			await _wait(1.8)


func _front_charge(id: String) -> void:
	var far := 4.6
	var T := H0 + F * far
	var ms: Array = []
	match id:
		"adder", "broadside":
			ms = _pack([T, H0 + F * 2.0 + X * 0.6, H0 + F * 2.6 - X * 0.9])
			# (beside his path, as near it as each twist reaches: not snapped to the middle of a tile)
			ms[1].world = H0 + F * 1.6 + X * 0.35
			ms[2].world = H0 + F * 2.4 - X * 0.45
			for m in [ms[1], ms[2]]:
				m._place()
		"thunderstride", "trample", "inexorable":
			ms = _pack([T, T + X * 1.3, T - X * 1.2, H0 + F * 2.8 + X * 1.4])
		"pincer", "outrider":
			ms = _pack([T, T + X * 2.0, H0 + X * 2.2, H0 - X * 2.4])
		"cannonball", "ridedown":
			ms = _pack([T, T + X * 1.0, H0 + F * 8.0])
		"runthrough":
			ms = _pack([T, T + F * 1.4, T + F * 2.4])
		"headlong":
			ms = _pack([T, H0 + F * 2.6 + X * 0.8])
			ms[1].life = ms[1].max_life * 0.2
		"hounding":
			ms = _pack([H0 + F * 5.8, H0 + F * 5.8 + X * 1.1])
			ms[0].hex_t = 6.0
			ms[0].hex_more = 0.2
		"haul":
			ms = _pack([T, H0 + F * 3.0 + X * 1.7, H0 + F * 2.6 - X * 1.8])
		"ambuscade":
			ms = _pack([H0 + F * 5.6])
			h.cw.cm.smoke(ms[0], 4.0, 0)
		"stampede":
			h.life = h.max_life * 0.15
			ms = _pack([H0 + F * 5.5])
		"gallop":
			ms = _pack([T, T + F * 4.2])
		_:
			ms = _pack([T, T + X * 1.2])
	if id == "breaker":
		h.uses[0] = 3
	# (he is let move: the lunge carries him)
	_hold = false
	_heal = not (id == "bloodcharge" or id == "stampede")
	if id == "bloodcharge":
		h.life = h.max_life * 0.5
	# (the lunge made at the foe meant, as his punch makes it; then the punch thrown; its blow sure, if the punch came late)
	var foe = ms[1] if id == "headlong" and ms.size() > 1 else ms[0]
	h.cw.begin(0, foe.world)
	_at = h.world
	# (its blow as the lunge ends: the kill, for Cannonball and Ridedown)
	var struck = h.cw.cm.lunge_hit.get("m", foe) if not h.cw.cm.lunge_hit.is_empty() else foe
	if id in ["cannonball", "ridedown"]:
		struck.life = 1.0
	_hitq(struck)
	await _attack(foe)
	if id == "gallop" or id == "ridedown":
		await _wait(0.4)
		var next = ms[1] if id == "gallop" else ms[2]
		h.cw.begin(0, next.world)
		_at = h.world
		await _attack(next)
	if id == "headlong":
		await _wait(0.2)
		if not ms[1].dead:
			_hitq(ms[1])
	await _wait(1.8 if id != "pincer" else 2.0)
	_heal = true
	_at = H0
	_hold = true


# --- BEHIND ---

func _behind(id: String) -> void:
	_put([], [id])
	var of: Array = CM.T()["of"][id]
	if of[0] == "charging" or id == "ambuscade":
		await _behind_charge(id)
		return
	var C := H0 + F * 2.4
	var ms: Array = []
	match id:
		"blackjack", "veilshot", "smogbank":
			ms = _pack([C + X * 0.5, C - X * 0.5, C + F * 2.6])
		"chokedamp", "rimefog", "smokestack", "rasp", "cinderhaze", "flashpowder", "fogbound":
			ms = _pack([C + X * 3.0, C - X * 3.0])
		"thunderhead", "downdraft", "dusk":
			ms = _pack([C + X * 2.4, C + F * 2.6, C - X * 3.2])
		"shroud", "witchsmoke", "mirage", "slipstream", "blackout", "wisp", "garrote", "smother", "censer":
			ms = _pack([C + F * 2.8, C + X * 2.8, C - X * 1.0])
		_:
			ms = _pack([C + X * 2.6, C + F * 2.6])
	await _attack(null, C)
	if h.cw.clouds.is_empty():
		h.cw.wake(0, C, 1.6)
	await _wait(0.5)
	var cl: Dictionary = h.cw.clouds[0] if not h.cw.clouds.is_empty() else {}
	var mid: Vector2 = Vector2(cl.get("x", C.x), cl.get("y", C.y))
	match id:
		"blackjack", "veilshot", "smogbank", "garrote", "smother", "censer":
			_at = mid
			if id == "censer":
				h.last.high.raise_at(mid + X * 0.6, 0, 0.5)
			for k in 2:
				var m = ms[k] if id != "veilshot" else ms[2]
				if id in ["garrote", "smother", "censer"]:
					m.world = mid + X * 0.4 * (1 - 2 * k)
					m.life = 1.0
				await _attack(m)
				if id in ["garrote", "smother", "censer"] and not m.dead:
					_hitq(m)
				await _wait(0.4)
			await _wait(0.8)
		"chokedamp", "rimefog", "smokestack", "rasp", "flashpowder", "fogbound":
			ms[0].world = mid + X * 0.5
			ms[1].world = mid - X * 0.4
			await _wait(2.0)
		"cinderhaze", "wisp":
			if id == "wisp":
				_at = mid
			for m in ms:
				if id == "cinderhaze":
					m.world = mid + X * 0.5 if m == ms[0] else mid - X * 0.6
			# (his vial's bursts over: they lay the cloud again as they come)
			await _wait(0.9)
			for c2 in h.cw.clouds:
				c2["t"] = float(c2["dur"]) - 0.6
			await _wait(1.6)
		"slipstream":
			_at = mid
			await _wait(0.9)
			_at = mid - F * 2.5
			await _wait(1.0)
		"blackout":
			_at = mid
			h.frenzy = 3
			h.frenzy_t = 0.2
			await _wait(1.8)
		"shroud", "witchsmoke", "mirage":
			_at = mid
			for m in ms:
				m.state = "chase"
				m._cd = 1e9
			await _wait(2.0)
		"haze":
			ms[0].world = mid + X * 0.4
			await _wait(0.6)
			ms[0].world = mid + X * 2.6
			await _wait(1.3)
		"plume", "flue", "thunderhead", "downdraft", "dusk":
			await _wait(1.9)
		"billow":
			h.last.dodge_surge(h.world)
			await _wait(1.7)


func _behind_charge(id: String) -> void:
	var ms: Array = []
	match id:
		"ambuscade", "adder", "comet", "thunderstride", "inexorable", "tackle", "headlong":
			ms = _pack([H0 + F * 1.2, H0 + X * 1.3, H0 - X * 2.0])
			if id == "headlong":
				ms[0].life = ms[0].max_life * 0.2
		"outrider":
			ms = _pack([H0 + F * 1.3, H0 - X * 1.3])
		"haul", "lancer", "breaker", "cannonball":
			ms = _pack([H0 + F * 2.2, H0 + X * 2.6, H0 - X * 2.4])
		"ridedown":
			ms = _pack([H0 + F * 2.5 + X * 1.2, H0 + F * 2.5 - X * 1.4])
			h.last.high.raise_at(H0 + X * 0.8, 0, 0.5)
		_:
			ms = _pack([H0 + F * 0.95, H0 + F * 1.4 + X * 0.9])
	h._boons(0)
	_calm()
	await _wait(0.4)
	match id:
		"bullrush", "trample", "bloodcharge", "rampart", "hounding", "runthrough":
			if id == "bloodcharge":
				_hold = false
				h.life = h.max_life * 0.6
			for k in 3:
				h._invuln = 0.0
				h.hurt_by(40.0, "phys", [], {}, ms[0])
				await _wait(0.4)
			_hold = true
		"floe":
			h.knock(-F, 1.0)
			await _wait(0.5)
			h.knock(X, 1.0)
		"gallop":
			h.haste = 25.0
			h.haste_t = 2.0
			_at = H0
			for k in 20:
				_at = H0 + F * (0.1 * k)
				await M.get_tree().process_frame
		"stampede", "onward", "broadside":
			for k in 2:
				await _attack(ms[0])
				h._landed_on(0)
		"pincer", "cannonball", "blitz":
			h.cw.unstop_t = minf(h.cw.unstop_t, 0.6)
		"hamstring":
			for k in 30:
				_at = H0 + X * (0.08 * k)
				await M.get_tree().process_frame
	await _wait(1.6 if id != "pincer" else 2.0)
	_hold = true


## A spot on open floor, near `near`, with open floor 9 tiles on in one of the four ways and 3 tiles to each side of it: {a, d}.
func _open_area(near: Vector2) -> Dictionary:
	var map = M._monsters.map
	var best := {}
	var bd := INF
	for ty in range(2, map.h - 2):
		for tx in range(2, map.w - 2):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if a.distance_to(near) > 40.0 or a.distance_to(near) >= bd:
				continue
			for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
				var ok := true
				for st in range(-20, 90, 2):
					var p: Vector2 = a + d * (st * 0.1)
					for off in [-3.0, -1.5, 0.0, 1.5, 3.0]:
						var q: Vector2 = p + Vector2(-d.y, d.x) * off
						if not h._clear(q.x, q.y):
							ok = false
							break
					if not ok:
						break
				if ok:
					best = {"a": a, "d": d}
					bd = a.distance_to(near)
	return best
