## THE ABOUT PAGE (the launch audit of 13 Dec 2026: "No version number, credits, support or privacy link in the game"; the licences
## the game must show were not in it). Reached from the start screen's OPTIONS (title.gd), built as its AUDIO page is: the game's
## name and "About" at the top, a column of text under it that a finger drags (or the keys move), BACK at the foot.
##   WHAT IT HOLDS, top to bottom: the version (VERSION: project.godot application/config/version); a support line and a
##   privacy-policy line, each only when its text is set (SUPPORT, PRIVACY: empty until he gives them); the licences: the engine's
##   own (Engine.get_license_text), its third parties' (Engine.get_copyright_info, get_license_info), and the plugins the phone
##   builds put in (.github/workflows: Google Play's purchases on Android, the App Store's on the iPhone, the ads plugin when the
##   ads are built in), each with the licence it came under (PLUGINS).
##   NOT IN IT: the music's and the sounds' credits (theirs to answer for first), no "delete my save".
## THE SWITCH: OFF until his yes to the pictures (docs/mockups/about_page/): off, OPTIONS is exactly as before and the page cannot be
## reached. `--about=1` turns it on for a run.
extends RefCounted

const PF := preload("res://scripts/pixel_font.gd")

## (ON at his yes to the pictures, 13 Dec 2026, by pop-up: “Yes, add it (Recommended)”)
static var ABOUT_PAGE := true
## (the two lines he has not given yet: drawn only when set)
const SUPPORT := ""
const PRIVACY := ""
## (the plugins the phone builds carry (.github/workflows/android.yml, ios.yml), and the licence each came under, word for word from
## its repository at the version pinned there)
const PLUGINS := [
	["GODOT GOOGLE PLAY BILLING 3.3.0, FOR PURCHASES ON ANDROID", "MIT License\n\nCopyright (c) 2020 Godot Engine contributors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."],
	["GODOT IOS PLUGIN FOR IN-APP PURCHASE, FOR PURCHASES ON THE IPHONE", "MIT License\n\nCopyright (c) 2025-2026 Hiroki Taira\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."],
	["GODOT ADMOB PLUGIN 5.1.0, FOR THE ADS, WHEN THEY ARE IN THE GAME", "MIT License\n\nCopyright (c) 2020-present Poing Studios\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE."],
]
const LINE := 6.0
const HEAD := 9.0


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--about="):
			ABOUT_PAGE = a == "--about=1"


static func on() -> bool:
	return ABOUT_PAGE


## The version a player can read out to us (project.godot application/config/version; the store's own number is the build's).
static func version() -> String:
	var v := str(ProjectSettings.get_setting("application/config/version", ""))
	return v if v != "" else "1.0"


## The page's text as rows: [text, kind] where kind is "head" (a heading, normal letters), "text" (small letters) or "gap".
static func rows() -> Array:
	var out: Array = []
	out.append(["VERSION " + version(), "text"])
	if SUPPORT != "":
		out.append(["SUPPORT: " + SUPPORT, "text"])
	if PRIVACY != "":
		out.append(["PRIVACY POLICY: " + PRIVACY, "text"])
	out.append(["", "gap"])
	out.append(["Licences", "head"])
	out.append(["WORDSMITH IS MADE WITH THE GODOT ENGINE.", "text"])
	out.append(["", "gap"])
	out.append_array(_text_rows(Engine.get_license_text()))
	out.append(["", "gap"])
	out.append(["The Godot Engine's own parts", "head"])
	for c in Engine.get_copyright_info():
		out.append([str(c.get("name", "")).to_upper(), "text"])
		for p in c.get("parts", []):
			for cr in p.get("copyright", []):
				out.append(["  (C) " + str(cr), "text"])
			out.append(["  LICENCE: " + str(p.get("license", "")), "text"])
		out.append(["", "gap"])
	var lic: Dictionary = Engine.get_license_info()
	var names := lic.keys()
	names.sort()
	for k in names:
		out.append([str(k), "head"])
		out.append_array(_text_rows(str(lic[k])))
		out.append(["", "gap"])
	out.append(["The phone's plugins", "head"])
	for pl in PLUGINS:
		out.append([str(pl[0]), "text"])
		out.append_array(_text_rows(str(pl[1])))
		out.append(["", "gap"])
	return out


static func _text_rows(t: String) -> Array:
	var out: Array = []
	for l in t.replace("\r", "").split("\n"):
		out.append([l, "text" if l.strip_edges() != "" else "gap"])
	return out


## The rows laid out for a width `w` (game pixels): each a line that fits, its kind and its y from the column's top.
static func lay(w: float) -> Array:
	var out: Array = []
	var y := 0.0
	for r in rows():
		var kind: String = r[1]
		if kind == "gap":
			y += 4.0
			continue
		var font := "normal" if kind == "head" else "small"
		var lines: Array = PF.wrap(str(r[0]), w, font) if str(r[0]) != "" else [""]
		for l in lines:
			out.append([l, kind, y])
			y += HEAD if kind == "head" else LINE
	return out
