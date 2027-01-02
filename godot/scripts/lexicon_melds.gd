## THE MELDS EVER MADE (2 January 2027, the owner: “whenever one is made it should always be in the lexicon for reference”): every meld any hero of this player has made, the
## player's for good as the Lexicon's words are, whatever becomes of the hero. Kept in loot.gd `melds_made`, the oldest first, each once; written in the save's `meta` as
## "meldsMade" (save.gd). Made at the Meldstone: `add`, out of loot.gd meld_words. A save from before the list: `fill`, once, from what that save knows. Shown by lexicon_book.gd.
## A Rank II word is no meld: one word twice, not two. A meld held back from this player (class_words.gd withheld) stays in the list: it was made.
extends RefCounted

const Words := preload("res://scripts/words.gd")


## A meld there is in the game, made of two words.
static func is_one(w) -> bool:
	return w is String and Words.data()["words"].has(w) and Words.is_meld(w)


static func add(loot, w) -> void:
	if is_one(w) and not loot.melds_made.has(w):
		loot.melds_made.append(w)


## The melds to be shown: "NEWEST" first, or by "NAME". One the game does not have now (a switch off) is kept and not shown.
static func list(loot, sort := "NEWEST") -> Array:
	var out: Array = loot.melds_made.filter(func(w): return is_one(w))
	if sort == "NAME":
		out.sort_custom(func(a, b): return str(Words.word(a)["name"]).naturalnocasecmp_to(str(Words.word(b)["name"])) < 0)
	else:
		out.reverse()
	return out


## What was written, read back: each once, nothing that is no name.
static func read(loot, had) -> void:
	loot.melds_made = []
	if had is Array:
		for w in had:
			if w is String and w != "" and not loot.melds_made.has(w):
				loot.melds_made.append(w)


## A SAVE FROM BEFORE THE LIST, filled once: first the melds the player is known to have made (`known`, in the order they were first made), then any other that lies with one of the
## saved heroes `runs`, on an attack or in the bag, is in the gear of one, or in the stash. Where a meld was only found or given, it is in the book too: the save does not tell them apart.
static func fill(loot, runs: Array) -> void:
	for w in loot.known:
		if loot.known[w] is Dictionary and loot.known[w].get("found", false) == true:
			add(loot, w)
	for r in runs:
		if r is Dictionary:
			_held(loot, r.get("words"))
			_sides(loot, [r.get("front"), r.get("behind")])
			_pieces(loot, [r.get("gear"), r.get("bag")])
	_pieces(loot, loot.stash)
	_held(loot, loot.lexicon)


## {word: how many}.
static func _held(loot, had) -> void:
	if had is Dictionary:
		for w in had:
			if (had[w] is float or had[w] is int) and had[w] > 0:
				add(loot, w)


## The words set on the attacks, lists in lists.
static func _sides(loot, v) -> void:
	if v is Array:
		for q in v:
			_sides(loot, q)
	else:
		add(loot, v)


## The words burned into gear (loot.gd burn: `imbues`), whatever holds the pieces.
static func _pieces(loot, v) -> void:
	if v is Array:
		for q in v:
			_pieces(loot, q)
	elif v is Dictionary and v.get("imbues") is Array:
		for im in v["imbues"]:
			if im is Dictionary:
				add(loot, im.get("word"))
	elif v is Dictionary:
		for k in v:
			_pieces(loot, v[k])
