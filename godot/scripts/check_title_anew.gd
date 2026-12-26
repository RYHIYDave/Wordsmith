## THE FOUR STILLS LAID INTO MANY SCREENS (title_anew.gd lay), without a window: godot --headless --path godot --script res://scripts/check_title_anew.gd
## For each screen the game's own picture size (main.gd fit_screen, a touchscreen) and for each still: the whole screen covered, by the picture only; the name in
## view, whole wherever it has room; the hero in view; at least so much of the picture seen; and the pictures there, both forms, in the size they are told in.
extends SceneTree

const A := preload("res://scripts/title_anew.gd")
const SCREENS := {
	"the measure": [1266, 585], "iPhone 13": [2532, 1170], "iPhone 16": [2556, 1179], "iPhone 16 Pro": [2622, 1206], "iPhone 14 Pro Max": [2796, 1290], "iPhone 16 Pro Max": [2868, 1320], "iPhone SE": [1334, 750],
	"Pixel 8": [2400, 1080], "Pixel 8 Pro": [2992, 1344], "Pixel 9 Pro": [2856, 1280], "Galaxy S24": [2340, 1080], "Galaxy S24 Ultra": [3120, 1440], "a 16:9 phone": [1920, 1080], "a small one": [1600, 720], "a long one": [2520, 1080],
	"iPad": [2160, 1620], "iPad Air": [2360, 1640], "iPad Pro 11": [2420, 1668], "iPad Pro 13": [2752, 2064], "iPad Pro 12.9": [2732, 2048], "iPad mini": [2266, 1488], "Galaxy Tab": [2560, 1600], "a cheap tablet": [1920, 1200], "1024 x 768": [1024, 768], "a folding phone, open": [2208, 1768]}
## (where each still's hero stands, the phone's dots: from, to)
const HERO := [[0, 0], [350, 412], [290, 447], [70, 120], [150, 384]]
## (the highest row of the name's letters, as a phone and as a tablet has it)
const HEAD := [0, 33, 22, 45, 22]
const HEAD_TALL := [0, -66, -67, -43, -6]


## main.gd fit_screen, with android_fit.gd's least breadth.
func _picture(dw: float, dh: float) -> Vector2:
	var s := maxi(1, ceili(dh / 270.0 - 0.15))
	while s > 1 and (dw / s < 270.0 or dh / s < 200.0):
		s -= 1
	if s > 2 and s % 2 == 1 and dh / (s - 1) <= 324.0:
		s -= 1
	var k := maxi(1, s / 2)
	while k > 1 and dw / (2.0 * k) < 420.0:
		k -= 1
	return Vector2(floori(dw / (2.0 * k)) * 2, floori(dh / (2.0 * k)) * 2)


func _initialize() -> void:
	var done := 0
	var wrong: Array = []
	for i in range(1, 5):
		for form in ["", "_tall"]:
			var t: Texture2D = load(A.DIR + A.FILES[i] + form + ".png")
			done += 1
			if t == null or Vector2i(t.get_size()) != A.SIZE:
				wrong.append(A.FILES[i] + form)
	for who in SCREENS:
		var v := _picture(SCREENS[who][0], SCREENS[who][1])
		var said := ""
		for i in range(1, 5):
			var L := A.lay(i, v)
			var p: Rect2 = L["part"]
			var x0 := p.position.x - A.PHONE.position.x
			var y0 := p.position.y - A.PHONE.position.y
			var name_at: Array = (A.NAME_TALL if L["tall"] else A.NAME)[i]
			var bad: Array = []
			if p.position.x < -0.01 or p.position.y < -0.01 or p.end.x > A.SIZE.x + 0.01 or p.end.y > A.SIZE.y + 0.01 or not is_equal_approx(p.size.x * float(L["s"]), v.x) or not is_equal_approx(p.size.y * float(L["s"]), v.y):
				bad.append("not covered")
			var cut := maxf(0.0, x0 - float(name_at[0])) + maxf(0.0, float(name_at[1]) - x0 - p.size.x)
			if cut > maxf(0.0, float(name_at[1]) - float(name_at[0]) - p.size.x) + 1.0 or cut > 12.0:
				bad.append("name cut by %d" % cut)
			if x0 > float(HERO[i][0]) or x0 + p.size.x < float(HERO[i][1]):
				bad.append("hero cut")
			if y0 > float((HEAD_TALL if L["tall"] else HEAD)[i]):
				bad.append("the name's head cut")
			if y0 + p.size.y < 255.0:
				bad.append("the foot cut")
			if p.size.x < 440.0 or p.size.y < 230.0:
				bad.append("too little seen")
			done += 1
			if not bad.is_empty():
				wrong.append("%s %d: %s" % [who, i, ", ".join(bad)])
			if i == 1:
				said = "%d x %d, a dot %s, %d x %d dots, %s" % [v.x, v.y, L["s"], p.size.x, p.size.y, "tablet" if L["tall"] else "phone"]
		print("TITLEANEW %s (%d x %d): %s" % [who, SCREENS[who][0], SCREENS[who][1], said])
	print("TITLEANEW: %d checks, WRONG: %s" % [done, wrong])
	quit(0 if wrong.is_empty() else 1)
