#!/usr/bin/env python3
"""THE FORTY-EIGHT BUILDS (builds.json), for godot/scripts/check_builds_fight.gd. Words: {level: [tap, hold, swipe and hold]}, each [in front, behind].
hold / big / dash: the hand lives by the hold, the great move, the roll turned into more than a roll; back: backs off; reach: where he stands; live: how far his gear is chosen to stand rather than hit."""
import json
B = {}
def b(cls, name, line, talents, w10, w20, w50, u20, u50, **k):
    B.setdefault(cls, []).append({"name": name, "line": line, "talents": talents.split(), "words": {"10": w10, "20": w20, "50": w50},
        "uniques": {"10": k.pop("u10", "").split(), "20": u20.split(), "50": u50.split()}, "points": k.pop("points"), **k})
def w(s):
    """'f f/b b | f/b | f/b'"""
    return [[side.split() for side in (m.split("/") + [""])[:2]] for m in s.split("|")]

S, D, I = {"str": 1}, {"dex": 1}, {"int": 1}
# --- warrior
b("warrior", "Volcano", "Spins without end in a pool of molten ground.", "sweepingcut gswhirlwind drilledleap footwork executioner honededge mastertop secondwind giantslayer bigskewer",
  w("power/swift | eruption/fire | power/"), w("power swift/frenzied | eruption vast/eruption | power heavy/"), w("berserk swift/eruption frenzied | eruption maelstrom/eruption frenzied | power heavy/power"),
  "millstone", "millstone quillsband alloyband press", points=S, weapon="greatsword", hold=True, spin=True, main=1)
b("warrior", "Red Room", "One cut, and the whole room bleeds and rots.", "rend redmist headlong honededge executioner mastertop twinaxes bulwark resolute unbreakable",
  w("bleeding/poison | poison/ | power/"), w("blight bleeding/bleeding | blight pulling/ | power/"), w("blight savage/blight bleeding | blight pulling/bleeding | blight heavy/power"),
  "redtithe", "redtithe press twofacedmask alloyband", points={"str": .8, "dex": .2}, weapon="battleaxe")
b("warrior", "Bell Ringer", "Nobody in the room gets to lift a hand.", "heavyhead bulldozer tremors wideswing resolute thickskin giantslayer mastertop executioner unbreakable",
  w("frost/heavy | heavy/frost | heavy/"), w("avalanche heavy/binding | avalanche pulling/stilling | heavy power/"), w("avalanche ruthless/avalanche stilling | avalanche earthquake/binding stilling | heavy pulling/power"),
  "deathknell", "deathknell alloyband theburr", points=S, weapon="warhammer", big=True)
b("warrior", "The Wall", "Stands still, takes it all, and gives it back.", "sweepingcut resolute secondwind footwork unbreakable giantslayer drilledleap mastertop executioner honededge",
  w("vengeful/guarding | guarding/lightning | power/"), w("thunder vengeful/vengeful | thunder guarding/guarding | power/"), w("thunder indomitable/vengeful guarding | thunder fortress/defiant guarding | power/power"),
  "theburr", "theburr unbowed ballast mothswing", points=S, weapon="greatsword", live=.75, dodges=0)
# --- brawler
b("brawler", "Uppercut", "Everything for the last punch.", "vstiffjab vuppercut vheavyhands vguardup vknockdown vlauncher vfullset vviperjab vhangtime vstoke",
  w("heavy/power | power/ | power/"), w("sunder finisher/power | power/ | power heavy/"), w("sunder finisher/power finisher | power heavy/power | power heavy/power"),
  "winningstreak", "winningstreak censorsseal longodds alloyband", points=S)
b("brawler", "Kick Storm", "Long legs, and lightning off every heel.", "vswitchkick vleapkick vlonglegs vlightningstance vwallslam vaftershock vthunderknee vcannonkick bigkicks vfullset",
  w("lightning/swift | lightning/swift | power/"), w("lightning/swift | thunder vast/swift | power/"), w("lightning swift/swift | forking vast/swift lightning | lightning heavy/power"),
  "sprungheels", "fourthglobe quillsband alloyband sprungheels", points={"str": .7, "dex": .3}, hold=True, main=1)
b("brawler", "Viper Saint", "Slips every blow and lets the poison do the rest.", "vstiffjab vflurry vviperjab vpoisonstance vquickhands vguardup vknockdown vfullset vhangtime vlauncher",
  w("poison/swift | poison/poison | poison/"), w("viper leech/poison | poison stilling/ | poison/"), w("viper leech/swift poison | siphon stilling/smoking poison | poison/surging"),
  "feint", "featherweight closecall afterimage feint", points=D, live=.6)
b("brawler", "Thousand Fists", "Jumps in, and never stops hitting.", "vlightfeet vmomentum vstoke vfirestarter vhangtime vfullset vfirestance vknockdown vlauncher rollshoulder",
  w("fire/swift | fire/ | fire/"), w("fire swift/swift | fire/ | eruption twin/"), w("fervor swift/swift reaping | fire reaping/ | eruption twin/frenzied fire"),
  "brokenshackles", "brokenshackles ghostwriter alloyband", points={"str": .6, "dex": .4}, big=True, dash=True, main=2)
# --- ranger
b("ranger", "One Arrow", "Draws slowly. Shoots once.", "keeneye steadyaim quickdraw longshot lightstep huntersmark splitshot snipe piercing farsight",
  w("precise/precise | precise/ | precise/"), w("duelist lurking/precise | precise power/ | duelist lurking/"), w("patient duelist/precise lurking | sharpshooting impaler/precise power | sharpshooting patient/precise power"),
  "longodds", "longodds quillsband alloyband hairtrigger", points=D, hold=True, big=True, reach=7.5, back=True, main=1)
b("ranger", "Trapper", "Rolls away, and the floor does the killing.", "fleet steadyaim quickdraw longshot lightstep huntersmark widetraps minefield windrunner evasive",
  w("frost/volatile | volatile/binding | frost/"), w("frost swift/binding | implode/volatile | frost/"), w("frost swift/binding volatile | implode shatter/chainreaction binding | frost/surging volatile"),
  "hairtrigger", "hairtrigger poachersbow brokenshackles hollowcrown", points={"dex": .6, "int": .4}, dash=True, back=True, reach=5)
b("ranger", "Pack Leader", "Stands back while the animals work.", "fleet windrunner wildcompanion rally keeneye venom huntcompanion evasive countershot rolltumble",
  w("swift/reaping | swift/ | swift/"), w("swift twin/reaping | swift/reaping | twin/"), w("flurry twin/reaping mirroring | swift/reaping guarding | twin/reaping"),
  "packcollar", "packcollar fleshmancersbrand queenstalons", points=D, back=True, picks={"pet:wild": "bat", "pet:hunt": "wolf"})
b("ranger", "Rain of Rot", "Poisons a whole crowd from across the room.", "keeneye venom quickdraw bigbarrage huntcompanion longshot steadyaim windrunner fleet rolltumble",
  w("poison/poison | poison/poison | poison/"), w("viper swift/poison | miasma/poison | poison/"), w("viper swift/poison splitting | miasma lasting/poison lasting | viper/poison"),
  "fan", "fan alloyband polyglotsmantle", points=D, back=True, picks={"pet:hunt": "snake"})
# --- tinkerer
b("tinkerer", "Gun Park", "Five turrets, one big mess.", "bombsaway assemblyline clustervials tar madmixture crossfire thebigone totem growthserum onthemarch",
  w("fire/volatile | power/ | fire/"), w("wildfire vast/volatile | power/ | fire/"), w("wildfire vast/powderkeg volatile | power/fire | fire/fire"),
  "stickywrench", "stickywrench censorsseal alloyband", points={"int": .5, "dex": .5}, back=True)
b("tinkerer", "Golem Mother", "Hides behind two giants that grow.", "bombsaway lightningrod shrapnel markii saddleguns overdrive bodyguard growthserum gunarm onthemarch",
  w("power/ | power/guarding | power/"), w("power/ | power heavy/guarding | power/"), w("power volatile/power | sunder vast/guarding power | power/power"),
  "secondwhistle", "secondwhistle companyscrip quillsband", points=I, hold=True, main=1, reach=3.5)
b("tinkerer", "Cold Fence", "Nobody crosses the line between her turrets.", "bombsaway clustervials contraptions teslafence tar madmixture crossfire thebigone assemblyline totem",
  w("frost/stilling | frost/ | frost/"), w("hailstorm stilling/frost | frost/stilling | frost/"), w("hailstorm stilling/rimeward stilling | frostlock pulling/frost stilling | frost/frost"),
  "foremanswrench", "foremanswrench censorsseal alloyband", points=I, back=True, picks={"contraptions": "energy"})
b("tinkerer", "Dragon Keeper", "Jumps on rockets and sends the dragons.", "bombsaway bigcluster rollbomb assemblyline lightningrod clustervials shrapnel markii tar contraptions",
  w("power/ | power/ | fire/"), w("power/ | power/ | eruption twin/"), w("power reaping/power | power/ | eruption twin/fire volatile"),
  "companyscrip", "companyscrip ghostwriter", points=I, big=True, dash=True, main=2)
# --- mage
b("mage", "Wildfire", "Lights one. The rest light each other.", "kindling searing aura flamewarp fuel inferno ball lasting frostwarp iceshell wardingwarp",
  w("fire/fire | fire/fire | fire/"), w("wildfire vast/fire | fire lasting/fire | fire/"), w("wildfire vast/wildfire lasting | fire lasting/fumes lasting | fire/fire"),
  "tide", "tide alloyband prism", points=I, dash=True, picks={"aura": "fire", "@tap": "ball"})
b("mage", "Glacier", "Freezes a room, then walks through it.", "bittercold deepfreeze aura frostwarp rime shatter iceshell wardingwarp lasting spear",
  w("frost/frost | frost/stilling | frost/"), w("permafrost pulling/frost | drift/stilling | frost/"), w("permafrost ruthless/permafrost stilling | drift vast/frost stilling | frost ruthless/frost"),
  "shepherdscrook", "shepherdscrook alloyband prism", points=I, picks={"aura": "frost"}, live=.5)
b("mage", "Nova Heart", "Walks in, and bursts.", "charged nova forking aura stormwarp overload stormcaller lasting rollblink bigprism",
  w("lightning/ | lightning/lightning | lightning/"), w("lightning swift/ | thunder vast/surging | lightning/"), w("lightning swift/reaping | thunder vast/lightning surging | lightning/surging"),
  "quillsband", "quillsband alloyband", points=I, hold=True, dash=True, reach=2.2, main=1, picks={"aura": "lightning", "@hold": "nova"})
b("mage", "Sunbeam", "One long beam, split in three.", "charged forking bigprism aura stormwarp overload stormcaller lasting searing kindling",
  w("lightning/ | lightning/ | fire/"), w("lightning reaping/reaping | pulling/reaping | wildfire reaping/"), w("lightning reaping/reaping swift | pulling reaping/reaping lightning | wildfire twin/reaping lasting"),
  "alloyband", "ghostwriter alloyband tide", points=I, big=True, back=True, main=2, picks={"aura": "lightning"})
# --- demon
b("demon", "Bonfire", "Stands in the middle and burns everybody.", "dmfeast dmhide dmdread dmward dmunquench dmcloser dmroar dmfan dmtwice dmrites",
  w("fire/guarding | power/ | fire/"), w("cinderward vast/guarding | guarding/ | fire/"), w("cinderward pulling/guarding stilling | guarding/fire guarding | fire/fire"),
  "nettleshirt", "mothswing unbowed theburr alloyband", points=S, live=.7)
b("demon", "Hell on Earth", "Drags them in and blows out every fire at once.", "dmfeast dmfan dmdrag dmpyre dmearth dmtwice dmrites dmpursuit dmfours dmlust",
  w("fire/ | fire/fire | fire/"), w("fire swift/ | eruption vast/eruption | fire/"), w("brand swift/fire | eruption vast/eruption lasting | fire/fire"),
  "quillsband", "quillsband alloyband", points=S, hold=True, main=1)
b("demon", "The Beast", "Claws faster with every kill.", "dmpursuit dmfours dmlust dmwave dmsouls dmpounce dmdevour dmfan dmfeast dmdrag",
  w("swift/frenzied | power/ | power/"), w("berserk swift/frenzied | power/ | power/"), w("berserk swift/frenzied unholy | berserk/ | power/power"),
  "censorsseal", "censorsseal halfcarvedhand alloyband", points={"str": .7, "dex": .3}, main=0)
b("demon", "Shadow Dancer", "Never stands still, and never gets hit.", "dmpursuit dmfan bigmaw dmdrag dmpyre dmearth dmfeast dmtwice dmfours dmlust",
  w("unholy/ | unholy/ | fire/"), w("hellbent/swift | hellbent/ | hellbent pulling/"), w("hellbent wicked/swift unholy | hellbent pulling/unholy | hellbent pulling/unholy fire"),
  "brokenshackles", "brokenshackles ghostwriter alloyband", points=S, dash=True, big=True, main=2)
# --- cannoneer
b("cannoneer", "Powder Yard", "Fills the floor with barrels and lights one.", "cnfour cnbigger cnchain cnnails cntrip cnshort cnleave cnboot cnkick cnbutt",
  w("fire/ | fire/fire | fire/"), w("fire/ | eruption vast/volatile | fire/"), w("fire swift/volatile | eruption vast/powderkeg lasting | fire/fire"),
  "quillsband", "quillsband cantorsecho", points=S, hold=True, main=1, reach=3.5)
b("cannoneer", "Long Gun", "Shoots from the far wall, again and again.", "cnkick cngrape cnhot cnlong cnchainshot cnbring cnbroad cnfour cnbigger cnchain",
  w("piercing/swift | power/ | power/"), w("berserk swift/frenzied | power/ | power/"), w("berserk piercing/frenzied swift | power heavy/power | power heavy/power"),
  "censorsseal", "censorsseal longodds alloyband", points={"str": .7, "dex": .3}, back=True, reach=7.5)
b("cannoneer", "Bouncer", "Hits them with the gun itself.", "cnfour cnbutt cnwide cnbelly cnfirm cnbell cnland cnkick cnbigger cnshort",
  w("heavy/guarding | heavy/ | heavy/"), w("sunder binding/heavy | pulling/binding | heavy/"), w("sunder fortress/heavy guarding | maw/binding stilling | sunder/heavy"),
  "theburr", "theburr ballast unbowed alloyband", points=S, reach=1.5, live=.6)
b("cannoneer", "Broadside", "Waits for the one big shot.", "cnkick cngrape cnhot cnlong cnbroad cnbutt cnwide cnbelly cnland cnfour",
  w("power/ | power/ | power/"), w("power reaping/reaping | power/ | charnel lurking/"), w("charnel/reaping power | power reaping/reaping | charnel vast/power reaping"),
  "brokenshackles", "brokenshackles ghostwriter alloyband", points=S, big=True, dash=True, main=2)
# --- gladiator
b("gladiator", "Ring of Bronze", "The shield flies circles round him.", "glside glwall glheal glring glduel glshow glencore glborn glanswer glspikes",
  w("power/ | power/ | power/"), w("power reaping/reaping | power/ | sunder twin/"), w("power reaping/reaping power | power reaping/reaping | sunder twin/power reaping"),
  "alloyband", "ghostwriter alloyband longodds", points=S, arms="shield", big=True, main=2)
b("gladiator", "Two Swords", "Cuts faster and faster, and everybody bleeds.", "glborn glquick glcuts glapplause glboth glfeet glblood glduel glthird glshow",
  w("bleeding/swift | power/ | power/"), w("bleeding swift/frenzied | power/ | power/"), w("savage berserk/frenzied bleeding | power/ | power/"),
  "censorsseal", "censorsseal thousandcuts alloyband", points={"str": .5, "dex": .5}, arms="two")
b("gladiator", "Crowd's Darling", "Every weapon they throw him ends the show.", "glborn glduel glshow glencore glthird glthumb glquick glcuts glapplause glfeet",
  w("swift/ | power/swift | power/"), w("swift twin/swift | cataclysm/swift | power/"), w("flurry twin/swift frenzied | cataclysm heavy/power twin | power/"),
  "quillsband", "quillsband cantorsecho", points={"str": .6, "dex": .4}, arms="two", hold=True, main=1)
b("gladiator", "The Turtle", "Behind the shield. Let them come.", "glside glwall glanswer glspikes gltower glheal glduel glthird glshow glencore",
  w("defiant/vengeful | pulling/ | guarding/"), w("stalwart vengeful/vengeful | pulling/guarding | guarding/"), w("stalwart retaliating/vengeful defiant | maw jeering/guarding stilling | guarding/guarding"),
  "theburr", "theburr unbowed mothswing workhardened", points=S, arms="shield", live=.75, dodges=0)
# --- assassin
b("assassin", "Count to Ten", "Ten marks. One blow.", "aslong asthrow asquick asten asshadow asslip asagain asbehind asthrough asvenom",
  w("swift/ | power/ | precise/"), w("swift twin/swift | pentup lurking/ | precise/"), w("flurry twin/swift frenzied | pentup patient/power precise | precise/"),
  "quillsband", "quillsband alloyband longodds", points=D, hold=True, at=8, main=1)
b("assassin", "Black Vial", "Poison, and then all of it at once.", "asthrough asvenom asnumb asspread asblack asthick asburst aslong asthrow asquick",
  w("poison/swift | poison/ | poison/"), w("viper swift/poison | poison/ | poison/"), w("viper leech/poison swift | canker/poison | viper/poison"),
  "poisonerslocket", "poisonerslocket censorsseal alloyband", points=D)
b("assassin", "Storm of Knives", "Knives out, knives back.", "aslong asthrow assleeves ashome asround asquick asten asthrough asshadow asslip",
  w("swift/ | swift/ | twin/"), w("swift reaping/reaping | reaping/ | onslaught splitting/"), w("swift reaping/reaping frenzied | reaping/reaping | onslaught hydra/reaping power"),
  "alloyband", "ghostwriter alloyband", points=D, big=True, back=True, reach=2.5, main=2)
b("assassin", "Ghost", "You never see where the knife came from.", "asthrough asshadow asbehind asfirst asvanish asslip asagain aslong asvenom asnumb",
  w("lurking/lurking | lurking/ | lurking/"), w("smoking patient/smoking | pentup/smoking | lurking/"), w("skulking backstabbing/smoking lurking | lethal pentup/smoking stilling | lurking/smoking"),
  "brokenshackles", "brokenshackles featherweight feint alloyband", points=D, dash=True, hold=True, at=3, live=.5)
# --- spellslinger
b("spellslinger", "Deadeye", "Saves the last shot for the big one.", "ssload ssaim sssixth ssfar ssheart ssfast sscold ssseven ssjump sstwice",
  w("precise/precise | precise/ | precise/"), w("duelist dueling/precise | precise/ | precise/"), w("sharpshooting duelist/precise dueling | sharpshooting/precise | precise/precise"),
  "longodds", "longodds censorsseal alloyband", points=D, reach=7.5, back=True)
b("spellslinger", "Ring of Fire", "Rolls through them, and every reload explodes.", "ssload ssjump sstwice sswall ssstorm ssseven ssflame sswide ssfull ssaim",
  w("fire/swift | fire/ | fire/"), w("wildfire swift/swift | fire/ | fire/"), w("wildfire swift/swift fire | fire/fire | fire/fire"),
  "censorsseal", "censorsseal brokenshackles alloyband", points=I, dash=True, hold=True, at=1, reach=2.0)
b("spellslinger", "Curse of Six", "Slows them, curses them, and walks backwards.", "ssseven ssflame ssfrost ssbolt sscurse sswide ssfull ssaim ssfast ssload",
  w("frost/stilling | frost/ | frost/"), w("hailstorm hexing/frost | hexing/stilling | frost/"), w("hailstorm torpor/frost stilling | witchknot splitting/stilling hexing | frost/stilling"),
  "censorsseal", "censorsseal alloyband poisonerslocket", points=I, back=True, reach=5.5)
b("spellslinger", "The Dancer", "Six shots a beat, and never a foot still.", "ssload ssjump ssboth ssring sstwice sswall ssstorm ssseven ssaim ssfast",
  w("swift/ | twin/ | lightning/"), w("swift reaping/reaping | twin reaping/reaping | forking reaping/"), w("flurry reaping/reaping swift | hydra reaping/reaping twin | forking vast/reaping surging"),
  "alloyband", "ghostwriter quillsband", points={"dex": .5, "int": .5}, big=True, hold=True, at=4, reach=4, main=2)
# --- necromancer
b("necromancer", "Bone Army", "More dead than you can count.", "ncswap ncmore nckeen ncshards ncopen ncwall ncdouble nclonger ncsoul nclong",
  w("swift/reaping | power/ | power/"), w("swift twin/reaping | power/ | power/"), w("flurry outnumbered/reaping frenzied | power/reaping | power/"),
  "censorsseal", "censorsseal fleshmancersbrand alloyband", points=I, at=9, hold=False)
b("necromancer", "The Giant", "One giant, sewn from all of them.", "nclonger ncgiant ncheavy nctake ncfeed ncswap ncmore nckeen ncwall ncstun",
  w("heavy/guarding | power/ | power/"), w("sunder guarding/heavy | power/ | power/"), w("sunder fortress/guarding heavy | pulling/guarding | power/"),
  "theburr", "fleshmancersbrand alloyband mothswing", points=I, live=.6, nohold=True)
b("necromancer", "Soul Edge", "Does her own reaping.", "nclonger ncsoul nclong ncdrain nclast nchook nccool ncswap ncmore nckeen",
  w("power/leech | power/ | power/"), w("charnel vast/reaping | power/ | charnel/"), w("charnel vast/reaping power | power/ | charnel vast/reaping power"),
  "alloyband", "ghostwriter alloyband", points=I, big=True, nohold=True)
b("necromancer", "Corpse Bombs", "Raises them only to blow them up.", "nclonger ncgiant ncstun nccorpse ncswap ncmore nckeen ncshards ncopen ncwall",
  w("volatile/ | fire/ | fire/"), w("volatile swift/volatile | powderkeg vast/ | fire/"), w("volatile swift/volatile reaping | powderkeg vast/fire volatile | fire/"),
  "quillsband", "quillsband alloyband", points=I, hold=True, at=1, main=1)
# --- cleric
b("cleric", "Wall of Light", "Holds the ward up, and the blows burst out again.", "clchain clcold clwalk cldeep clnumb clthick clshatter clstatic clquick clanswer",
  w("frost/guarding | vengeful/guarding | frost/"), w("rimeward vengeful/guarding | wrathful guarding/guarding | frost/"), w("rimeward vengeful/vengeful guarding | wrathful flinty/guarding vengeful | frost/"),
  "theburr", "unbowed mothswing quillsband theburr", points={"str": .7, "int": .3}, hold=True, live=.75, main=1, dodges=0)
b("cleric", "White Hot", "The lower her life, the hotter the flail.", "clpush clember clhot clblaze clashes clwarm clmartyr clchain clcold clstatic",
  w("fire/ | fire/ | fire/"), w("fervor swift/frenzied | fire/ | fire/"), w("fervor swift/fire frenzied | fire/fire | fire/fire"),
  "censorsseal", "censorsseal halfcarvedhand alloyband", points={"str": .7, "int": .3})
b("cleric", "Storm Caller", "Every third swing, lightning. Then more lightning.", "clchain clstatic clquick clanswer clwaves clcircle clthree clcold clnumb clthick",
  w("lightning/lightning | lightning/ | lightning/"), w("forking swift/lightning | lightning/ | lightning/"), w("forking vast/lightning swift | static/lightning | lightning/"),
  "censorsseal", "censorsseal thousandcuts alloyband", points={"int": .7, "str": .3})
b("cleric", "The Judge", "Winds it up over her head, and brings it down.", "clchain clstatic clwaves clcircle clquick clanswer clthree clpush clember clhot",
  w("power/ | pulling/ | power/"), w("power reaping/reaping | pulling/reaping | sunder vast/"), w("charnel/reaping power | maw/reaping stilling | sunder vast/power reaping"),
  "alloyband", "ghostwriter alloyband brokenshackles", points=S, big=True, main=2)
json.dump(B, open(__file__.replace("make_builds.py", "builds.json"), "w"), indent=1, ensure_ascii=False)

def check(dump):
    """every talent takes its place in turn, every word and unique is there"""
    d = json.load(open(dump)); bad = []
    for c, bs in B.items():
        T = {t["id"]: t for t in d["trees"][c]}
        assert len(bs) == 4, c
        for x in bs:
            got = [x["weapon"]] if "weapon" in x else []
            n = 0
            for t in x["talents"]:
                if t not in T: bad.append((c, x["name"], "no talent", t)); continue
                if n < 10 and T[t]["from"] and not any(j in got for j in T[t]["joined"]): bad.append((c, x["name"], "closed", t, T[t]["joined"]))
                got.append(t); n += 1
            for lv, ws in x["words"].items():
                for m in ws:
                    for side in m:
                        for q in side:
                            if q not in d["words"]: bad.append((c, x["name"], "no word", q))
                        n = sum(1 for q in side if q in d["words"] and (d["words"][q]["d"]["kind"] == "damage" or (d["words"][q]["meld"] and any(d["words"][z]["d"]["kind"] == "damage" for z in d["words"][q]["parts"]))))
                        if n > 1: bad.append((c, x["name"], lv, "two damage words", side))
            for lv, us in x["uniques"].items():
                for u in us:
                    if u not in d["uniques"]: bad.append((c, x["name"], "no unique", u))
                    elif d["uniques"][u]["cls"] not in (None, c): bad.append((c, x["name"], "not his", u))
                slots = [d["uniques"][u]["slot"] for u in us if u in d["uniques"]]
                for s in set(slots):
                    if slots.count(s) > (2 if s == "ring" else 1): bad.append((c, x["name"], lv, "two on", s))
    return bad
if __name__ == "__main__":
    import sys
    for q in (check(sys.argv[1]) if len(sys.argv) > 1 else []): print(*q)
