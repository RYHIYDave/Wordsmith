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
## the third the JUMPING UPPERCUT (the Fourth Globe's fourth, the spinning elbow), at what that tap aimed at; a punch globe filled
## straight after a kick globe throws the SPINNING ELBOW in place of its punch, as before the globe combo (not on the third: the
## uppercut, the combo's last punch, wins). A HOLD, the globe at 0, 1/3 or 2/3, fills it at once as a KICK globe and he kicks, by
## its place in the row as the punches: the first the round kick, the second the push kick, the third the LEAPING SPINNING KICK
## (the Fourth Globe's fourth, the jumping knee), no jump spent. (THE OLD JUMP ATTACKS IN THE COMBO, his words of 10 Dec 2026: “I’d
## like to put the old jump attacks into the combos.  The spinning kick and the uppercut”, then, to their being put on the swipe,
## “No, keep the swipes.  Just replace the final punch in the combo with the uppercut and the final”: the third globe's moves his
## old jump attacks, the uppercut throwing up what it hits as it always did, in place of the hook and the spin in place.) (KICKS BY GLOBE,
## ELBOW BACK, his words of 10 Dec 2026: “The brawlers kick is always the same?  What happened to all the different variations of the
## three hit combo?”; his pick, “Kicks by globe, elbow back (Recommended)”: before it a hold was the round kick every time, the push
## kick straight after one, and the elbow after a kick let go.) Pressed while a move
## plays, the press is kept and its globe fills; its move plays after the one playing (every press kept in order, TAPS at most
## waiting, as the phone's taps are since 6 Dec). Every globe full: they stay lit KEEP seconds, for a jump; the next tap or hold
## empties them all and fills the first again. Nothing pressed for KEEP: they go out; a globe part filled empties after PART. A
## SWIPE spends his jump and the LAST globe filled (a punch globe the flying hammerfist, a kick globe the flying knee), the others
## staying lit; a globe part filled is emptied by it; none full, the hop as before. His talents bent to fit (TEXT, CARDS).
## OFF: he is exactly as the remake and his builds made him.
extends RefCounted

## OFF until he has seen it (pictures first): `--globecombo=1` on for a run.
static var on := true

## (the punch of each globe by its place in the row: the third his old jumping uppercut, the combo's last punch; the Fourth Globe's
## fourth the spinning elbow, the heaviest punch he has on the ground)
const PUNCH := ["jab", "cross", "uppercut", "elbow"]
## (the kick of each globe by its place in the row, KICKS BY GLOBE (10 Dec 2026): the third his old leaping spinning kick
## (spinkickClose, the one that travels to its foe), the combo's last kick; the Fourth Globe's fourth the jumping knee, the heaviest
## kick he has drawn)
const KICK := ["roundkick", "push", "spinkickClose", "knee"]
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

## His talents' cards with it on.
const TEXT := {
	"vquickhands": "Every tap fills a whole globe, not a third: a punch with every tap. (Quick Hands or Heavy Hands: only one.)",
	"vknockdown": "The 3rd globe's kick, Leaping Spinning Kick, knocks enemies down: stunned for 2 seconds. 50% reduced duration on Elites. Does not affect Bosses.",
	"vlauncher": "Flying Hammerfist launches the enemies around where you land, as Jumping Uppercut launches the enemies it hits. Hits on launched enemies deal 100% more damage.",
	"vhangtime": "You cannot be hurt in the air, through every jump, every flying blow and every leap of your combo: Jumping Uppercut, Leaping Spinning Kick and Jumping Knee.",
	"vfullset": "With every globe full, SWIPE spends them all: your flying blow deals 200% more damage and throws enemies back 3 tiles.",
	"vflurry": "Every punch globe you fill throws 3 quick punches instead of 1, each for 60% damage: the third globe's last the jumping uppercut.",
	"vmomentum": "Every flying blow that lands lights a new globe of its kind, so you can fly again: each one still costs a jump.",
	"vfirestarter": "Landing from a dodging jump lights a green globe.",
	"vswitchkick": "HOLD right after a punch is a Switch Kick: the kick has a 50% shorter wind-up.",
	"vcannonkick": "Your push kick (your second globe's kick) sends the enemy flying like a cannonball: everything it hits on the way takes 60% damage and is knocked aside.",
}
## (his unique pieces' cards with it on: the Story chat's texts, set by him, docs/story/unique_texts.md; unique_texts.gd)
const CARDS := {
	"fourthglobe": "Combos hold 4 globes: the 4th punch is the Spinning Elbow, the 4th kick the Jumping Knee.",
	"lastround": "SWIPE with 3 globes lit: your flying blow spends no jump.",
}
