## THE CROWD IN THE NEW PAINT (horde.gd, rabble.gd). The small ones painted anew, the prison's dead (act1/dead2.gd), the cult (cult_anew.gd), the
## mountain's, the trolls, the city's and the palace's (act1/small_anew.gd, SETS), are pictures of numbers: each needs its list of colours
## on its sprite, or it is a black box. monster.gd puts it there as it shows one; one of the rabble shows itself in a way of its own, and asks here.
##   A WHOLE CROWD OF ONE LOOK (`one_look`): each set deals its looks and its colours out by a monster's number; a crowd is one draw only while all of
##   it wear the same picture and the same colours, so the crowd's number is asked instead.
## With their switches off nothing here changes anything.
extends RefCounted

const Dead2 := preload("res://scripts/act1/dead2.gd")
const Cult := preload("res://scripts/cult_anew.gd")
const Small := preload("res://scripts/act1/small_anew.gd")
## THE SETS THAT ARE MADE ALIKE, one more is one more line: [its script, its switch, where a monster keeps what was dealt out to it, which is its figure's mark too].
const SETS := [
	[preload("res://scripts/city_small.gd"), &"CITY_SMALL_ANEW", "city"],
	[preload("res://scripts/city_two.gd"), &"CITY_TWO_ANEW", "two"],
	[preload("res://scripts/palace_small.gd"), &"PALACE_SMALL_ANEW", "palace"],
	[preload("res://scripts/palace_guards.gd"), &"PALACE_GUARDS_ANEW", "guards"],
	[preload("res://scripts/small_trolls.gd"), &"SMALL_TROLLS_ANEW", "trolls"],
	[preload("res://scripts/dancers_anew.gd"), &"DANCERS_ANEW", "dance"],
]
const MountainTwo := preload("res://scripts/act1/mountain_two.gd")
const Inks := preload("res://scripts/dunefolk/ink.gd")


static func any() -> bool:
	return Dead2.DEAD_ANEW or Cult.CULT_ANEW or Small.MOUNTAIN_SMALL_ANEW or MountainTwo.MOUNTAIN_TWO_ANEW or SETS.any(func(q): return q[0].get(q[1]))


## `m`, just made of the plain figure `plain`, in crowd number `n`: looks and colours dealt out by the crowd.
static func one_look(m, plain, n: int) -> void:
	if not any():
		return
	m.art = plain
	for q in SETS:
		m.set(q[2], {})
	m.dead2 = {}
	if m.has_meta("small"):
		m.remove_meta("small")
	if m.has_meta("two"):
		m.remove_meta("two")
	var own: int = m.id
	m.id = 7001 + n
	for q in SETS:
		if q[0].get(q[1]):
			q[0].dress(m)
	if Small.MOUNTAIN_SMALL_ANEW:
		Small.dress(m)
	if MountainTwo.MOUNTAIN_TWO_ANEW:
		MountainTwo.dress(m)
	if Dead2.DEAD_ANEW:
		Dead2.dress(m)
	m.set_meta("crowd_look", Cult.look_of(m) if Cult.on(m) else 0)
	m.id = own


## The figure whose pictures `m` is shown in.
static func art_of(m):
	return Cult.art_of(m.art.name, int(m.get_meta("crowd_look", 0))) if Cult.CULT_ANEW and Cult.on(m) else m.art


## Its colours on the sprite `S` that shows it or a piece of it (a figure of today's: nothing).
static func ink(m, S: Sprite2D) -> void:
	var art = m.art
	# (one whose colours are its place's: junglefolk/centipede_look.gd)
	if art.has_meta("ink_by_place"):
		if S.material == null or not S.material.has_meta("figure"):
			S.material = load("res://scripts/junglefolk/centipede_look.gd").colours(m.mgr)
		return
	# (a figure that brings its own: junglefolk/folk.gd figure)
	if art.has_meta("own_ink"):
		if S.material == null or not S.material.has_meta("figure"):
			S.material = art.get_meta("own_ink")
		return
	for q in SETS:
		var d: Dictionary = m.get(q[2])
		if not d.is_empty() and art.has_meta(q[2]):
			q[0].ink(S, "%s-c%d" % [d["key"], d["c"]])
			return
	if art.has_meta("small") and m.has_meta("small"):
		var d: Dictionary = m.get_meta("small")
		Small.ink(S, d["who"], d["look"])
	elif art.has_meta("two") and m.has_meta("two"):
		var d: Dictionary = m.get_meta("two")
		MountainTwo.ink(S, d["who"], d["look"])
	elif art.has_meta("dead2"):
		if not Dead2.inked(S):
			S.material = Dead2.own_ink(S)
	elif Cult.CULT_ANEW and Cult.on(m):
		var name: String = art_of(m).name
		if S.material == null or not S.material.has_meta("figure") or S.material.get_meta("figure") != name:
			S.material = Inks.ink(Cult.DIR, name)


## Whose pictures these are, for what is kept by a figure's name (the new ones keep the old ones').
static func tag(art) -> String:
	for k in ["city", "two", "palace", "guards", "trolls", "dance", "small", "dead2"]:
		if art.has_meta(k):
			return "%s %s" % [k, art.get_meta(k)]
	return str(art.name)


## A picture's dots with their clearness, cut to its region, for one that is no packed sheet (ink.gd `image`): in one of numbers the first number is nothing.
static func dots(tex: AtlasTexture) -> Image:
	var img: Image = tex.atlas.get_image()
	if img == null or img.is_empty():
		return img
	img = img.get_region(Rect2i(tex.region))
	if img.is_compressed():
		img.decompress()
	if img.get_format() != Image.FORMAT_L8 and img.get_format() != Image.FORMAT_R8:
		return img
	var from := img.get_data()
	var to := PackedByteArray()
	to.resize(from.size() * 2)
	for i in from.size():
		to[i * 2] = from[i]
		to[i * 2 + 1] = 255 if from[i] > 0 else 0
	return Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_LA8, to)
