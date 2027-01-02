## THE SHOPS' VERSION OF THE GAME, ONE SWITCH (docs/publishing/RELEASE.md). On: the Warrior, the Mage and the Ranger are free, the nine others are
## for sale (shop.gd RELEASE_FOR_SALE), both stores are open, a hero's word comes with the hero (class_words.gd), and the one rise a floor is got by an ad
## the player chooses to watch, or by the no-ads pass (one_life.gd, ad_revive.gd). Off, as in every testers' build: the game as it was, every hero open.
##   WHO TURNS IT ON: the app builds started by hand with their input `release` (.github/workflows/android.yml, ios.yml write SETTING into project.godot and
## build Google's ads in). `--release=1` for a run where the test switches are open (test_switches.gd).
##   LIVE ADS, the second input `live_ads`, and only with the first: his own ad units (admob_ads.gd). Off: Google's TEST ads.
extends RefCounted

const SETTING := "wordsmith/release"
const LIVE := "wordsmith/live_ads"

static var _on = null


static func on() -> bool:
	if _on == null:
		_on = ProjectSettings.get_setting(SETTING, false) == true
		# (read straight from the command line: test_page.gd asks this while test_switches.gd is still gathering its own)
		if preload("res://scripts/test_switches.gd").open():
			for a in OS.get_cmdline_user_args():
				if a.begins_with("--release="):
					_on = a == "--release=1"
	return bool(_on)


static func live_ads() -> bool:
	return on() and ProjectSettings.get_setting(LIVE, false) == true
