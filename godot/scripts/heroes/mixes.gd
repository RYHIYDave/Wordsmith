## WHAT EACH HERO LIVES BY, ON THE CHOICE OF HEROES (class_cards.gd, cards_anew.gd, six_cards.gd): strength, dexterity, intelligence, or two of them in
## equal parts; the colour his name is written in, and who stands in whose column. Those who live by the same stand in one column.
##   Six columns, a kind to each, its two heroes one over the other; where six are too narrow, three, and the other three under them.
##   Only with the new heroes or the new menus (HEROES6, slate.gd ON): the cards everybody has are as they were.
extends RefCounted

## (his order, 26 Dec 2026: “red-orange-green-yellow-blue-purple”)
const ORDER := ["str", "str dex", "dex", "dex int", "int", "str int"]
const COLOR := {"str dex": Color("#f08a30"), "dex int": Color("#f2dc4a"), "str int": Color("#b478f8")}
## (THE DEMON stands in the strength and intelligence seat, beside the Cleric: his numbers still say strength alone)
const SEAT := {"demon": "str int"}


## The attributes the hero `c` has most of, by his card's numbers.
static func of(K: Dictionary, c: String) -> String:
	if SEAT.has(c):
		return SEAT[c]
	var A: Dictionary = K["classes"][c]["attrs"]
	var most := maxi(int(A["str"]), maxi(int(A["dex"]), int(A["int"])))
	return " ".join(["str", "dex", "int"].filter(func(a): return int(A[a]) == most))


static func color(K: Dictionary, c: String) -> Color:
	var m := of(K, c)
	return COLOR[m] if COLOR.has(m) else Color(K["attrColor"][m.get_slice(" ", 0)])


## The columns `ids` stand in, a kind to a column, two deep at most (a third of a kind begins the next one): [[id, id], ...].
static func columns(K: Dictionary, ids: Array, kinds: Array) -> Array:
	var out: Array = []
	for m in kinds:
		var of_it := ids.filter(func(c): return of(K, c) == m)
		for i in range(0, of_it.size(), 2):
			out.append(of_it.slice(i, i + 2))
	return out


## Where each of them stands: {"at": {id: [column, row]}, "across", "rows"}. `wide`: all six kinds beside one another; else three, and the other
## three under them.
static func seats(K: Dictionary, ids: Array, wide: bool) -> Dictionary:
	var at := {}
	var across := 0
	var y0 := 0
	for kinds in ([ORDER] if wide else [ORDER.slice(0, 3), ORDER.slice(3)]):
		var cols := columns(K, ids, kinds)
		var deep := 0
		across = maxi(across, cols.size())
		for x in cols.size():
			deep = maxi(deep, cols[x].size())
			for y in cols[x].size():
				at[cols[x][y]] = Vector2i(x, y0 + y)
		y0 += deep
	return {"at": at, "across": across, "rows": y0}


## All of them, kind by kind: the order `seats` finds them in again just so.
static func sorted(K: Dictionary, ids: Array) -> Array:
	var out: Array = []
	for m in ORDER:
		out.append_array(ids.filter(func(c): return of(K, c) == m))
	return out
