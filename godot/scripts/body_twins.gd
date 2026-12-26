## WHAT A FIGURE THROWS ON THE FLOOR IS HIS BODY AND HIS WEAPON, NOT THE LIGHT HE SWINGS. Some figures have a swipe, a flash, dust painted into their own pictures; light and air throw no
## shadow, and a dark shape that is there for two pictures looks like a fault. For each such picture there is another of the same size, he alone in it (tools/body_twins.ts, .py:
## assets/body_twins/<figure>.json, .png). baked_figure.gd hangs it on the picture as it is cut; whoever lays a figure's picture on the floor or in the water asks `thrown`:
## solid_place.gd, iron_anew.gd, lair_anew.gd, undercity_anew.gd. The pictures themselves are as they were.
extends RefCounted

const DIR := "res://assets/body_twins"
const InkArt := preload("res://scripts/ink.gd")
## (for the check: 0, the whole picture thrown, as it was)
static var ON := true

var sheet: Texture2D
var at := {}


## The twins of `figure`, or null if nothing is painted beside him.
static func of(figure: String) -> RefCounted:
	var file := "%s/%s.json" % [DIR, figure]
	if not InkArt.words_here(file):
		return null
	var t = new()
	t.at = JSON.parse_string(InkArt.words(file))
	t.sheet = load("%s/%s.png" % [DIR, figure])
	# (one whose own sheets are plain colours: his twins are numbers with a list of their own)
	var list := "%s/%s-pal.png" % [DIR, figure]
	if ResourceLoader.exists(list):
		t.sheet = InkArt.told(t.sheet, load(list))
	return t


## Picture `i` of his, just cut: its twin hung on it. (Its place in the sheet; the empty rim round it made up by the margin, so that it lies dot on dot.)
func hang(i: int, tex: AtlasTexture) -> void:
	var a = at.get(str(i))
	if a == null or sheet == null:
		return
	var b := AtlasTexture.new()
	b.atlas = sheet
	b.region = Rect2(a[0], a[1], a[2], a[3])
	b.margin = Rect2(a[4], a[5], tex.region.size.x - float(a[2]), tex.region.size.y - float(a[3]))
	tex.set_meta(&"body", b)


## What the figure drawn by `spr` throws now.
static func thrown(spr: Sprite2D) -> Texture2D:
	var tex := spr.texture
	return tex.get_meta(&"body") if ON and tex != null and tex.has_meta(&"body") else tex
