## TWO MELDS ON ONE SIDE, BOTH AT WORK (the card make-both-melds-on-one-side-fully-work; his pick, 1 Dec 2026, by pop-up: “Both melds
## fully work”): `--only=twomelds --shots=<dir>`, on floor 2's pack as the words check gathers it (main.gd _words_shots), the Warrior
## with the greatsword at level 20, his life held, nothing told to the looks, every step made by hand (check_ten_melds_dump.gd, whose
## pack, steps and making-whole this borrows). Each pair is set through his moves' own slots (loadout.gd put, the side's rule asked),
## and each meld's own part is looked for in the fight:
##   FLURRY + ERUPTION in front of the Strike, either way round: Flurry's blows growing with each use within its second, Eruption's
##     every 5th use erupting (its heat 1, 2, 3, 4, then spent); the move page with both their lines.
##   THE POLYGLOT'S MANTLE, THUNDER + ERUPTION in front (two damage melds, two counters): every 4th use a Thunderclap, every 5th an
##     eruption, each its own count; refused without the Mantle.
##   FLURRY + ERUPTION BEHIND the Strike: Flurry's burst of speed on each repeat, Eruption's Burning Ground 100% hotter; both lines.
##   FLURRY + TAILWIND in front (two of the 52, one rule file): Flurry's blows and Tailwind's gust on each use.
##   FLURRY + SCATTER in front (one of the 52 and one of the city's): Flurry's blows and Scatter's quick-use stack.
##   FLURRY + IMPLODE in front (one of the 52 and one of the eight): Flurry's blows and Implode's drag and burst to come.
extends "res://scripts/check_ten_melds_dump.gd"

var n_ok := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	if ok:
		n_ok += 1
	else:
		bad.append(s.substr(0, 60))
	print("TWOMELDS %s: %s" % ["OK" if ok else "WRONG", s])


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	h.stats["life_regen"] = 0.0
	h.set_process(false)
	var fx_h = h.fx
	var fx_m = M._monsters.fx
	var fx_w = M.wakes.fx
	h.fx = null
	M._monsters.fx = null
	M.wakes.fx = null
	var unhurt: bool = h.unhurt
	h.unhurt = true
	_flurry_eruption(["flurry", "eruption"])
	_flurry_eruption(["eruption", "flurry"])
	_polyglot()
	_behind()
	_pair_front("tailwind", "tailwind:gust", func() -> bool: return h.m52.tail_t > 0.0, "his Tailwind burst on him")
	_pair_front("scatter", "scatter:quick", func() -> bool: return int(h.m52.y.quick_n(0)) > 0, "Scatter's quick uses counted")
	_pair_front("implode", "", func() -> bool: return _implosions > 0, "Implode's bursts to come")
	_bare()
	_put(0, [], [])
	_fresh()
	P()[2].elite = false
	h.unhurt = unhurt
	h.fx = fx_h
	M._monsters.fx = fx_m
	M.wakes.fx = fx_w
	h.set_process(true)
	print("TWOMELDS DONE: %d of %d, wrong %s" % [n_ok, n_ok + bad.size(), str(bad)])


# --- setting a pair ---

## Move `i`'s slots emptied, then `front` and `behind` set through its own slots: "" if all went in, else the first refusal.
func _put(i: int, front: Array, behind: Array) -> String:
	var L = h.loadout
	L.set_level(20, true)
	for k in 3:
		for s in ["front", "behind"]:
			for j in L.slots(k, s).size():
				L.take(k, s, j)
	var why := ""
	for w in front:
		var y: String = L.put(i, "front", w)
		if why == "":
			why = y
	for w in behind:
		var y: String = L.put(i, "behind", w)
		if why == "":
			why = y
	L.refresh()
	return why


func _wear(id: String) -> void:
	var L = M.loot
	var it: Dictionary = L.unique_piece(id)
	var slot: String = "ring1" if it["slot"] == "ring" else str(it["slot"])
	L.gear[slot] = it
	L.derive()
	h.loadout.refresh()


func _bare() -> void:
	var L = M.loot
	for s in L.EQUIP:
		if L.gear[s] != null and L.gear[s].get("unique") != null:
			L.gear[s] = null
	L.derive()
	h.loadout.refresh()


## A line of move `r`'s page beginning `start`, or "".
func _page(r: Dictionary, start: String) -> String:
	for l in r["lines"]:
		if str(l).begins_with(start):
			return str(l)
	return ""


## Every step of the case from whole: the pack and he made whole, the dice the same.
func _begin() -> void:
	_fresh()
	seed(20261202)
	_implosions = 0


var _implosions := 0


## A Strike landed, then `n` tenths of a second.
func _strike(n := 3) -> void:
	h._land_strike()
	_implosions = maxi(_implosions, h.melds.implosions.size())
	_steps(n)


# --- the pairs ---

func _flurry_eruption(pair: Array) -> void:
	var name: String = " + ".join(pair.map(func(w): return str(Words.word(w)["name"]).to_upper()))
	var why := _put(0, pair, [])
	var r: Dictionary = h.loadout.r(0)
	_line(why == "" and r["melds"] == pair, "%s in front of the Strike through its slots: %s; it carries %s" % [name, "'" + why + "'" if why != "" else "both go in", str(r["melds"])])
	var fl := _page(r, str(Words.word("flurry")["name"]) + ":")
	var er := _page(r, str(Words.word("eruption")["name"]) + ":")
	_line(fl != "" and er != "", "the move page lists both: \"%s\" and \"%s\"" % [fl, er])
	_begin()
	var heat: Array = []
	var count := 0
	for k in 6:
		_strike()
		heat.append(int(h.melds.heat[0]))
		count = maxi(count, int(h.loadout.r(0)["count"]))
	var stacks: int = int(h.m52.told.get("flurry:stack", 0))
	_line(stacks >= 6 and count >= 3, "FLURRY's own part: six Strikes 0.3 s apart, its blows told growing %d times, %d blows at the most (2 alone at first)" % [stacks, count])
	_line(heat == [1, 2, 3, 4, 0, 1], "ERUPTION's own part: its heat after each Strike %s (the 5th erupts and spends it: [1, 2, 3, 4, 0, 1])" % str(heat))


func _polyglot() -> void:
	_bare()
	var no := _put(0, ["thunder", "eruption"], [])
	_line(no == "One damage word per side", "THUNDER + ERUPTION in front without the Polyglot's Mantle: '%s'" % no)
	_wear("polyglotsmantle")
	var why := _put(0, ["thunder", "eruption"], [])
	var r: Dictionary = h.loadout.r(0)
	_line(why == "" and r["melds"] == ["thunder", "eruption"], "wearing the Polyglot's Mantle, THUNDER + ERUPTION in front: %s; it carries %s" % ["'" + why + "'" if why != "" else "both go in", str(r["melds"])])
	var th := _page(r, str(Words.word("thunder")["name"]) + ":")
	var er := _page(r, str(Words.word("eruption")["name"]) + ":")
	_line(th != "" and er != "", "the move page lists both: \"%s\" and \"%s\"" % [th, er])
	_begin()
	var heat: Array = []
	var hits: Array = []
	for k in 10:
		_strike()
		heat.append(int(h.melds.heat[0]))
		hits.append(int(h.melds.hits[0]))
	_line(hits == [1, 2, 3, 0, 1, 2, 3, 0, 1, 2], "THUNDER's own count: after each Strike %s (every 4th a Thunderclap round him)" % str(hits))
	_line(heat == [1, 2, 3, 4, 0, 1, 2, 3, 4, 0], "ERUPTION's own count: after each Strike %s (every 5th erupts), the two counts apart" % str(heat))
	_bare()


func _behind() -> void:
	var why := _put(0, [], ["flurry", "eruption"])
	var r: Dictionary = h.loadout.r(0)
	_line(why == "" and r["melds_behind"] == ["flurry", "eruption"], "FLURRY + ERUPTION behind the Strike: %s; it carries %s" % ["'" + why + "'" if why != "" else "both go in", str(r["melds_behind"])])
	var fl := _page(r, str(preload("res://scripts/melds52.gd").T()["words"]["flurry"]["behind"]) + ":")
	var er := _page(r, str(Words.word("eruption")["behind"]) + ":")
	_line(fl != "" and er != "", "the move page lists both: \"%s\" and \"%s\"" % [fl, er])
	var alone: Dictionary = Words.resolve("strike", [null, null], ["eruption", null], h.loadout._d, "warrior")
	var z = r["zone"]
	var za = alone["zone"]
	_line(z != null and za != null and is_equal_approx(float(z["dps"]), float(za["dps"])) and Words.ERUPTION_SWAP, "ERUPTION's own part: its Burning Ground burns %s a second (alone behind, %s): 100%% hotter as alone" % [str(z["dps"]) if z != null else "none", str(za["dps"]) if za != null else "none"])
	_begin()
	for k in 3:
		_strike(8)
	var gusts: int = int(h.m52.told.get("flurry:gust", 0))
	var ground := false
	for p in M.wakes.list:
		if str(p["kind"]) == "burn" and str(p.get("meld", "")) == "eruption":
			ground = true
	_line(gusts >= 1, "FLURRY's own part: its repeat's burst of speed told %d times in three Strikes" % gusts)
	_line(ground, "ERUPTION's ground laid as its own (a burning patch marked Eruption's)")


## FLURRY with another meld `other` in front: Flurry's blows told, and `other`'s own (`key` told, or `seen`).
func _pair_front(other: String, key: String, seen: Callable, what: String) -> void:
	var pair := ["flurry", other]
	var name: String = " + ".join(pair.map(func(w): return str(Words.word(w)["name"]).to_upper()))
	var why := _put(0, pair, [])
	var r: Dictionary = h.loadout.r(0)
	_line(why == "" and r["melds"] == pair, "%s in front of the Strike: %s; it carries %s" % [name, "'" + why + "'" if why != "" else "both go in", str(r["melds"])])
	var o := _page(r, str(Words.word(other)["name"]) + ":")
	var fl := _page(r, str(Words.word("flurry")["name"]) + ":")
	_line(o != "" and fl != "", "the move page lists both: \"%s\" and \"%s\"" % [fl, o])
	_begin()
	var yes := false
	for k in 3:
		_strike()
		yes = yes or seen.call()
	var stacks: int = int(h.m52.told.get("flurry:stack", 0))
	var told: int = int(h.m52.told.get(key, 0)) if key != "" else -1
	_line(stacks >= 3 and (key == "" or told >= 1) and yes, "both at work, three Strikes: Flurry's blows told %d times; %s%s" % [stacks, ("'%s' told %d times, " % [key, told]) if key != "" else "", what + (" seen" if yes else " NOT seen")])
