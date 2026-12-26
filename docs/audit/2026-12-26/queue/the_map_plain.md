# THE MAP, PLAIN: BUILD THIS ONE (branch art/map-anew)

The owner's answer to the three ideas A, B, C, 26 December: “Less than all of that.  Much more streamlined and functional”.
His answer to the picture beside this file (the_map_plain.jpg, drawn by the_map_plain.py): “That’s great. One small change I only want things on the map to show when they been discovered.  So no boss until you’ve gotten close”.
So that picture is the look, to the dot; A, B and C are gone, their tools too.

## The rule he added
NOTHING STANDS ON THE MAP THAT HAS NOT BEEN DISCOVERED. The skull comes once the boss himself has been seen or one has come into his place; the box once the chest has been seen, gone once it is opened; the way home (a cyan ring) once it is open and seen. What was once seen stays on it, also when it is out of sight. (On the picture the skull stands there although he has not been met: that is the one thing on it that is wrong.)

## What is drawn
- The floor that has been seen, as one calm shape: corners round, single pillars left out. A light line where a wall is. Where the floor goes on unseen there is NO line and the shape fades out in three steps: an open end says "you have not been there". The part round him a tone lighter.
- He: a cyan arrow that points where he is going. The skull (pink), the box (gold), the ring (cyan). Nothing else: no frame, no plate, no legend, no letters, no dots for monsters, no waypoint, no strongholds, no quest pieces.
- IN THE CORNER beside the pause button: 112 x 78 dots of two screen dots each, he always in its middle, fading at the window's edges; a known mark outside the window stands at the window's edge on its side.
- TAPPED: the same map large over the whole screen, he in its middle where he really stands, the game under it a little darker and seen through it. THE GAME GOES ON: the joystick, taps, holds and swipes all go to the game through it. A tap on the corner's place closes it. It closes by itself when a boss's entrance begins. (Before, the large map held the game; that goes.) On a machine with keys, M does the same.
- In town the same small map with the portal as the cyan ring.

## How
One quad and one small shader, two masks of a texel a tile (floor; seen), asked with soft edges: exactly what the_map_plain.py does by hand. The masks are sent up only when something new has been seen, never every frame. The old map's drawing, its icons and its legend leave the code; no switch, it is simply on.

## Look at it yourself
On six floors, the brightest and the darkest among them (ice or marble, furnace, swamp, prison, jungle, canyon), at the phone's size: does it read over each? In a real crowd: is it in the way? The four long floors too. With REAL touch events (tools/test_page_finger.py shows how): open it, walk, fight, pause, close it. A saved run taken up again still has what was seen.

ONE FILM for the owner, about 20 s, 1266 x 584, with the buttons in it: he walks, the map grows, a chest is seen and left behind, the map is tapped open while he walks on, closed, and close to the boss the skull appears. Report "THE MAP: READY FOR THE OWNER" (first line in capitals, eight lines or more: checks, cost in milliseconds, what is weak). Then end your turn.
