## (THE APP BUILDS' CHECK OF GOOGLE'S ADMOB PLUGIN, .github/workflows/android.yml and ios.yml with their `admob` switch on: with the
## plugin in godot/addons/admob/, admob_ads.gd finds it, and every part of the plugin it uses loads. Run as
## `godot --headless --path godot --script res://scripts/ci_admob.gd`.)
extends SceneTree

const PARTS := [
	"api/MobileAds.gd",
	"api/RewardedAd.gd",
	"api/RewardedAdLoader.gd",
	"api/core/AdRequest.gd",
	"api/listeners/RewardedAdLoadCallback.gd",
	"api/listeners/FullScreenContentCallback.gd",
	"api/listeners/OnUserEarnedRewardListener.gd",
	"ump/api/UserMessagingPlatform.gd",
	"ump/api/ConsentInformation.gd",
	"ump/api/ConsentForm.gd",
	"ump/core/ConsentRequestParameters.gd",
]


func _init() -> void:
	var ok := true
	var s = load("res://scripts/admob_ads.gd")
	var made = s.new() if s != null and s.can_instantiate() else null
	print("ADMOB wrapper loads: %s" % (made != null))
	ok = ok and made != null
	var there: bool = made != null and s.present()
	print("ADMOB plugin present: %s" % there)
	ok = ok and there
	for part in PARTS:
		var p = load(s.API + part) if s != null else null
		var good: bool = p != null and p.can_instantiate()
		print("ADMOB %s: %s" % [part, good])
		ok = ok and good
	if made != null:
		var info = made._info()
		print("ADMOB consent information reached: %s" % (info != null))
		ok = ok and info != null
		print("ADMOB test unit (this machine): %s" % made.unit())
	var app_android := str(ProjectSettings.get_setting("admob/general/android/app_id", ""))
	var app_ios := str(ProjectSettings.get_setting("admob/general/ios/app_id", ""))
	print("ADMOB app ids: android %s, ios %s" % [app_android, app_ios])
	print("ADMOB %s" % ("OK" if ok else "WRONG"))
	quit(0 if ok else 1)
