## THE GLOBE COMBO (his design, 9 Dec 2026: “No. Taps or holds light globes, then he punches or kicks according to that globe.  A
## three hit combo happens only because you've filled three globes.  Let's say you want to do the basic three punch combo.  The first
## three taps you do fill the first globe, the brawler will then jab, three more will fill the second globe and he will throw the
## cross, the final three taps fill the third globe, and he throws the hook.  I'd like the globes to fill up 1/3, 2/3, then full for
## each tap.  Any hold before a globe is filled will override the punch and add the kick.  A jump consumes the last filled globe and
## either does the hammerfist or flying knee.  Does that make sense?”; after the hook, “Starts a new combo (Recommended)”; when a jump
## uses the last filled globe, “They stay lit (Recommended)”).
##
## WITH IT ON (heroes/brawler.gd, on the Brawler remade, brawler2.gd): a TAP throws nothing by itself: it fills a third of the globe
## being filled (1/3, 2/3, full). Full, he throws that globe's punch, by its place in the row: the first the jab, the second the cross,
## the third the hook (the Fourth Globe's fourth, the spinning elbow), at what that tap aimed at; a punch globe filled straight after
## a kick globe throws the SPINNING ELBOW in place of its punch, as before the globe combo. A HOLD, the globe at 0, 1/3 or 2/3, fills
## it at once as a KICK globe and he kicks, by its place in the row as the punches: the first the round kick, the second the push
## kick, the third the spinning kick (the Fourth Globe's fourth, the jumping knee), on the ground, no jump spent. (KICKS BY GLOBE,
## ELBOW BACK, his words of 10 Dec 2026: “The brawlers kick is always the same?  What happened to all the different variations of the
## three hit combo?”; his pick, “Kicks by globe, elbow back (Recommended)”: before it a hold was the round kick every time, the push
## kick straight after one, and the elbow after a kick let go.) Pressed while a move
## plays, the press is kept and its globe fills; its move plays after the one playing (every press kept in order, TAPS at most
## waiting, as the phone's taps are since 6 Dec). Every globe full: they stay lit KEEP seconds, for a jump; the next tap or hold
## empties them all and fills the first again. Nothing pressed for KEEP: they go out; a globe part filled empties after PART. A
## SWIPE spends his jump and the LAST globe filled, the others staying lit, in one of his OLD JUMP ATTACKS (JUMP): a punch globe the
## JUMPING UPPERCUT, throwing up what it hits as it always did, a kick globe the LEAPING SPINNING KICK, each going as far as reaches
## the one it is aimed at (his words, 10 Dec 2026, to the kicks film: “I’d like to put the old jump attacks into the combos.  The
## spinning kick and the uppercut”; before, the flying hammerfist and the flying knee); a globe part filled is emptied by it; none
## full, the hop as before. His talents bent to fit (TEXT, CARDS): what named the flying blows names his jump attacks.
## OFF: he is exactly as the remake and his builds made him.
extends RefCounted

## OFF until he has seen it (pictures first): `--globecombo=1` on for a run.
static var on := true

## (the punch of each globe by its place in the row: the Fourth Globe's fourth the spinning elbow, the heaviest punch he has on
## the ground)
const PUNCH := ["jab", "cross", "hook", "elbow"]
## (the kick of each globe by its place in the row, KICKS BY GLOBE (10 Dec 2026): the spinning kick his spin in place (its twin that
## travels, spinkickClose, an opener: the third globe's foe is already close); the Fourth Globe's fourth the jumping knee, the heaviest
## kick he has drawn)
const KICK := ["roundkick", "push", "spinkick", "knee"]
## (thirds to a punch globe)
const THIRDS := 3
## (how long a globe part filled waits for its next tap, nothing playing, seconds: past the combo's gap of 0.5 s, so a steady
## tapping does not lose its thirds)
const PART := 1.0
## (his presses waiting their turn, at most: three globes' worth of taps)
const TAPS := 9
## (the tap held down: another third every this many seconds)
const REPEAT := 0.15
## (how many frames a kick globe takes to pour full: straight to full, no thirds)
const KICK_POUR := 3.0

## (the jump attack a swipe makes, by the kind of the globe it spends: his old ones, the jumping uppercut and the leaping spinning
## kick (spinkickClose, the one that travels))
const JUMP := {"punch": "uppercut", "kick": "spinkickClose"}

## His talents' cards with it on.
const TEXT := {
	"vquickhands": "Every tap fills a whole globe, not a third: a punch with every tap. (Quick Hands or Heavy Hands: only one.)",
	"vknockdown": "The hook, his third globe's punch, knocks everything it hits off its feet: down for two seconds.",
	"vfullset": "With every globe full, a swipe spends them all: his jump attack lands three times as hard and throws them.",
	"vflurry": "Every punch globe you fill throws 3 quick punches instead of 1, each for 60% damage.",
	"vmomentum": "Every jump attack that lands lights a new globe of its kind, so you can jump again: each one still costs a jump.",
	"vfirestarter": "Landing from a plain hop, he lights a punch globe.",
	"vswitchkick": "A kick straight after a punch comes out fast: half its wind-up.",
	"vlauncher": "His jumping uppercut throws up everything in its cone; while they hang in the air, his blows on them land twice as hard.",
	"vstoke": "Each jump attack that lands takes two seconds off his jump’s wait.",
	"vhangtime": "In the air nothing touches him: through every hop and every jump attack, from take-off to landing.",
	"vthunderknee": "His leaping spinning kick cracks with lightning: it jumps on to three more enemies near each one it hits, and stuns them.",
	"vfirestance": "Your jump attacks leave the ground burning where you land for 3 seconds. (Fire, Lightning or Poison Stance: only one.)",
	"vcannonkick": "Your push kick (your second globe's kick) sends the enemy flying like a cannonball: everything it hits on the way takes 60% damage and is knocked aside.",
}
## (his unique pieces' cards with it on)
const CARDS := {
	"fourthglobe": "Your combos hold four globes: the fourth punch is the spinning elbow, the fourth kick the jumping knee.",
	"lastround": "Swipe with 3 globes lit: your jump attack costs no jump.",
}
