## GOOGLE ADMOB, FOR THE AD REVIVE (ad_revive.gd): the rewarded ad he chooses to watch to get back up where he fell, through Poing
## Studios' "godot-admob-plugin" v5.1.0 (MIT; tested by its makers through Godot 4.7.2; Google's Mobile Ads SDK and its consent
## tool, UMP, on Android and on the iPhone). The plugin is put into godot/addons/admob/ by the app builds
## (.github/workflows/android.yml, ios.yml, their `admob` switch); this script reaches it only by its files' paths, so it is read
## and does nothing where the plugin is not there (a computer, the checks: they play the ad with a stand-in, fake_ad.gd).
## Rewarded ads only: no ad ever comes up by itself (docs/publishing/PLAN.md, section 3).
##   As the game starts (with the ad revive switched on): GOOGLE'S CONSENT MESSAGE first, as Google asks of every app that shows
## ads in Europe, the UK and Switzerland (UMP, made in AdMob's "Privacy & messaging"; shown only where it is needed). ON THE IPHONE
## the same message has Apple's "Allow tracking?" question (App Tracking Transparency) after it, when the IDFA message is made in
## AdMob too (docs/publishing/ADMOB.md): UMP asks it, with the line the app's Info.plist gives (NSUserTrackingUsageDescription,
## ios.yml). Then AdMob started, and one ad loaded ahead, so that it is ready the moment he falls.
##   WATCH AD: the ad shown full screen; watched to its reward and closed, he gets back up; closed early, or not loaded in time,
## or failed: the fall goes on as before. Then the next one is loaded.
##   THE AD UNITS: Google's own published TEST units only, until a build is made with the input `live_ads` (release.gd live_ads). The game's own are
## REAL_UNIT_ANDROID and REAL_UNIT_IOS; the app ids go into the builds' project settings (android.yml, ios.yml).
extends RefCounted

const API := "res://addons/admob/gdscript/src/"
## (Google's published test ad units for rewarded ads: developers.google.com/admob/android/test-ads, .../admob/ios/test-ads)
const TEST_UNIT_ANDROID := "ca-app-pub-3940256099942544/5224354917"
const TEST_UNIT_IOS := "ca-app-pub-3940256099942544/1712485313"
## THE GAME'S OWN REWARDED AD UNITS (docs/publishing/ADMOB.md), asked only in a build made with `live_ads`: an app may never show its own real ads to its
## makers while it is being built.
const REAL_UNIT_ANDROID := "ca-app-pub-5914008969988302/6452346678"
const REAL_UNIT_IOS := "ca-app-pub-5914008969988302/5642516246"
## (how long WATCH AD waits for an ad still loading before the fall goes on as before)
const LOAD_WAIT := 10.0
## (ConsentInformation.ConsentStatus: UNKNOWN 0, NOT_REQUIRED 1, REQUIRED 2, OBTAINED 3)
const NOT_REQUIRED := 1
const OBTAINED := 3

## (consent given or not needed, and AdMob started: an ad may be asked for)
var can := false
## (an ad is on the screen; AdMob's own, full screen: nothing of the game's is drawn over it)
var playing := false
var _ad = null
var _loading := false
## (WATCH AD pressed while an ad was still loading: what to tell when it is shown, or fails; and how long it has waited)
var _want = null
var _wait := 0.0
var _earned := false
var _done = null
## (the ad closed before its reward was heard: Google sends the two separately, so a moment is given for the reward to arrive)
var _shut = null
var _grace := 0.0
const GRACE := 0.75
## (what happened last, for the log: "loaded", "failed to load", "rewarded", ...)
var said := ""


## Whether the plugin is in this build.
static func present() -> bool:
	return ResourceLoader.exists(API + "api/MobileAds.gd")


func _api(path: String):
	return load(API + path)


## As the game starts: the consent message (where it is needed), then AdMob, then an ad loaded ahead. False when the plugin is
## not in this build.
func start(_owner = null) -> bool:
	if not present():
		return false
	var params = _api("ump/core/ConsentRequestParameters.gd").new()
	params.tag_for_under_age_of_consent = false
	var info = _info()
	info.update(params, _on_consent_info, func(_e) -> void: _consent_done())
	return true


func _info():
	return _api("ump/api/UserMessagingPlatform.gd").get("consent_information")


## (Google's order: what is needed asked of Google first; the message shown if it is needed and not yet answered)
func _on_consent_info() -> void:
	var info = _info()
	if info.get_is_consent_form_available() and int(info.get_consent_status()) not in [NOT_REQUIRED, OBTAINED]:
		var UMP = _api("ump/api/UserMessagingPlatform.gd")
		UMP.load_consent_form(func(form) -> void: form.show(func(_e) -> void: _consent_done()), func(_e) -> void: _consent_done())
		return
	_consent_done()


## (the consent answered, or not reachable: ads only if it allows them, as UMP's own canRequestAds; else the revive is not offered
## with an ad)
func _consent_done() -> void:
	var st := int(_info().get_consent_status())
	if st != NOT_REQUIRED and st != OBTAINED:
		said = "consent not given (status %d)" % st
		return
	if can:
		return
	can = true
	_api("api/MobileAds.gd").initialize()
	_load()


## THE CHOICE CHANGED LATER, as Google asks (OPTIONS, AD CHOICES: title.gd): whether there is a consent message for this player at all, and the same message
## shown again; what is chosen counts from the next ad on. (The ad loaded ahead by the old choice is thrown away.)
func can_change() -> bool:
	return present() and _info() != null and bool(_info().get_is_consent_form_available())


func change() -> void:
	var UMP = _api("ump/api/UserMessagingPlatform.gd")
	UMP.load_consent_form(func(form) -> void: form.show(func(_e) -> void:
		if _ad != null and not playing:
			_ad.destroy()
			_ad = null
		_consent_done()
		_load()), func(_e) -> void: said = "the consent message did not load")


func unit() -> String:
	var ios := OS.get_name() == "iOS"
	var real: String = REAL_UNIT_IOS if ios else REAL_UNIT_ANDROID
	if not preload("res://scripts/release.gd").live_ads() or real == "":
		return TEST_UNIT_IOS if ios else TEST_UNIT_ANDROID
	return real


func _load() -> void:
	if _loading or _ad != null or not can:
		return
	_loading = true
	var cb = _api("api/listeners/RewardedAdLoadCallback.gd").new()
	cb.on_ad_loaded = func(ad) -> void:
		_loading = false
		_ad = ad
		said = "loaded"
		if _want != null:
			var w = _want
			_want = null
			_show(w)
	cb.on_ad_failed_to_load = func(_e) -> void:
		_loading = false
		said = "failed to load"
		if _want != null:
			var w = _want
			_want = null
			w.call(false)
	_api("api/RewardedAdLoader.gd").new().load(unit(), _api("api/core/AdRequest.gd").new(), cb)


## Whether WATCH AD may be offered: consent allows ads and AdMob started (an ad loaded, or loading, or to be loaded when pressed).
func can_offer() -> bool:
	return can


## WATCH AD: the ad, now or once it has loaded (LOAD_WAIT at most); `done` told true once it was watched to its reward and closed,
## false if it was not (closed early, not loaded, failed).
func show(done: Callable) -> void:
	if not can:
		done.call(false)
		return
	if _ad != null:
		_show(done)
		return
	_want = done
	_wait = 0.0
	_load()


## (each frame while the prompt waits for an ad to load: the fall goes on as before after LOAD_WAIT)
func step(dt: float) -> void:
	if _shut != null:
		_grace += dt
		if _earned or _grace >= GRACE:
			var ad = _shut
			_shut = null
			# (shut by the player before its end: ad_revive.gd _no_ad)
			if not _earned:
				said = "closed early"
			_over(ad, _earned)
	if _want == null:
		return
	_wait += dt
	if _wait >= LOAD_WAIT:
		var w = _want
		_want = null
		said = "not loaded in time"
		w.call(false)


## Whether WATCH AD is waiting for an ad to load.
func waiting() -> bool:
	return _want != null or _shut != null


func _show(done: Callable) -> void:
	var ad = _ad
	_ad = null
	_earned = false
	_done = done
	playing = true
	var fs = ad.get("full_screen_content_callback")
	fs.on_ad_dismissed_full_screen_content = func() -> void:
		if _earned:
			_over(ad, true)
		else:
			_shut = ad
			_grace = 0.0
	fs.on_ad_failed_to_show_full_screen_content = func(_e) -> void:
		said = "failed to show"
		_over(ad, false)
	var heard = _api("api/listeners/OnUserEarnedRewardListener.gd").new()
	heard.on_user_earned_reward = func(_item) -> void:
		_earned = true
		said = "rewarded"
		if _shut != null:
			var shut = _shut
			_shut = null
			_over(shut, true)
	ad.show(heard)


## (the ad gone from the screen: watched to its reward or not; the next one loaded)
func _over(ad, earned: bool) -> void:
	playing = false
	ad.destroy()
	var d = _done
	_done = null
	_load()
	if d != null:
		d.call(earned)
