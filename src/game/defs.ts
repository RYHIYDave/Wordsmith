// The game's content tables: classes, abilities, power words, monsters, and the numbers that
// tune them. Change the game's feel here; the rules that read these tables live in game.ts.

import { VETERAN } from './veteran';
import { act1Def } from './act1';
import type { VendorId } from './state';
import type { AbilityId, Attr, ClassId, ClassWeaponKind, Element, Limit, MeldId, MonsterKind, Slot, WeaponKind, WordId } from './types';
import { DEEP_WORD_IDS, DEEP_WORDS_FROM as DEEP_FROM, FIRST5_KINDS, MELD_OF, NEW_KINDS, wordsAt as wordsAtLevel } from './types';

export type { Limit } from './types';

// ---------------------------------------------------------------------------------------------
// Abilities. A character has three: a quick attack, a slow attack and an evasive move.
//
// Since Version 12 BOTH ATTACKS come from the weapon in hand, whoever holds it, and the evasive move
// belongs to the character. The owner, 4 Oct 2026: "I need all weapons to be able to be equipped on
// all characters ... Remember that the tap attack is dictated by the weapon and I want the build
// diversity to be at a maximum"; and then: "Let's have both skills change with the weapon. I wanted
// to leave something to keep each character unique but the dodge being unique is enough for now.
// Later we can have skill trees that will give a character its uniqueness".
//   sword       Strike, Slam           bow    Shot, Volley
//   greatsword  Strike, Whirlwind      staff  Wave, Orb          wand  Familiar, Beam       (WEAPON_SKILLS)
//   warrior Leap    ranger Trap      mage Warp                                          (CLASSES)
// Whirlwind and Beam (Version 12.1) go on for as long as their button is held: SkillDef.channel.
// Version 12.2: the bow's slow attack is VOLLEY; the ranger's evasive move is named TRAP (the same
// roll, and it lays a trap); and the three evasive moves take power words as the attacks do.

export type SkillId = 'strike' | 'slam' | 'whirlwind' | 'leap' | 'shot' | 'volley' | 'trap' | 'wave' | 'orb' | 'beam' | 'familiar' | 'warp'
  // (THE WARLOCK, game/warlock.ts: the Hellfire Bolt, the Curse and the Smoke Step; and the demon's Claw Rake, Damning and
  // its Smoke Step)
  | 'hellbolt' | 'curse' | 'smokestep' | 'rake' | 'damning' | 'demonstep'
  // (THE TINKERER, game/tinkerer.ts: her Vial Toss, her Contraption (a talent's swap for it), her Golem, her Blast Jump)
  | 'vialtoss' | 'contraption' | 'golem' | 'blastjump'
  // (THE BRAWLER, game/brawler.ts: his taps, his holds, his slip and counter)
  | 'jab' | 'cross' | 'slip'
  // (THE VETERAN, game/veteran.ts, behind VETERAN: his tap a punch, his hold a kick, his swipe the jump; which punch, kick
  // or fire move each press makes is his combo's: game/veteran.ts vetMoveFor)
  | 'vpunch' | 'vkick' | 'vjump'
  // (THE WARRIOR'S THREE WEAPONS, behind game/talents.ts WARRIOR_TREE2: the greatsword's Whirl; the battle axe's Cleave, Axe Throw
  // and Leaping Chop; the warhammer's Smash, Earthquake and Shoulder Charge)
  | 'whirl' | 'cleave' | 'axethrow' | 'chop' | 'smash' | 'quake' | 'charge'
  // (THE MAGE'S AND THE RANGER'S MOVES TO SWAP, behind game/talents.ts SWAP_MOVES: her Ball and Spear (and Beam, Version 12's);
  // his Snare, Snipe and Rally. game/swap_moves.ts)
  | 'ball' | 'spear' | 'snare' | 'snipe' | 'rally';

/**
 * How an ability is delivered. Power words act on the kind, never on one specific ability.
 *   wave    a wide front of force that travels a short way and passes through everything it meets
 *   orb     a ball set down at a point, which sends out waves until its time is up
 *   beam    a line from the hero toward where it is aimed, to the first wall, that bites everything
 *           along it again and again for as long as it is held
 *   whirl   the hero spins: everything round them is cut again and again for as long as it is held
 *   summon  a familiar that follows the hero for a while and shoots at enemies
 *   volley  arrows loosed at the sky, which rain on a place for a while
 *   leap, roll, warp   the evasive moves. A leap lands with a shock; a roll with any `dmg` leaves a
 *           trap where it began (the ranger's); a warp bursts where it arrives.
 */
export type SkillKind = 'melee' | 'burst' | 'whirl' | 'projectile' | 'volley' | 'wave' | 'orb' | 'beam' | 'summon' | 'leap' | 'roll' | 'warp'
  // (THE WARLOCK, game/warlock.ts: `curse`, every enemy near him struck and cursed; `smoke`, a streak of smoke to a spot
  // that nothing can hit, cursing what it passes through; `damning`, every cursed or burning enemy near him struck and
  // every burn on it going off at once)
  | 'curse' | 'smoke' | 'damning'
  // (THE TINKERER, game/tinkerer.ts: `vialtoss`, a vial lobbed from her hand, bursting where it lands; `contraption`, a
  // little mortar thrown down that lobs her vials at what comes near;
  // `golem`, her clockwork Golem whistled out, and then set on to ground pound; `blastjump`, a bomb at her feet that throws
  // her to a spot and blows away what is by her)
  | 'vialtoss' | 'contraption' | 'golem' | 'blastjump'
  // (THE BRAWLER, game/brawler.ts: `punch`, the punch of a combo its place makes; `slip`, a weaving dash, untouchable, and a
  // counter hook where he comes up)
  | 'punch' | 'slip'
  // (THE RANGER'S MOVES TO SWAP, game/swap_moves.ts: `snare`, a snare thrown to a spot that holds what walks in, then bursts;
  // `snipe`, a held draw loosed on letting go, the harder the longer, through everything; `rally`, a call that quickens his allies)
  | 'snare' | 'snipe' | 'rally'
  // (THE VETERAN, game/veteran.ts: `vblow`, a punch or a kick of his combo, its force reaching out past the fist or foot;
  // `vjump`, his jump: the dodge, or spent on a globe set in fire)
  | 'vblow' | 'vjump';

export interface SkillDef {
  id: SkillId;
  name: string;
  kind: SkillKind;
  /** Which picture the skill bar shows. */
  icon: AbilityId;
  /** Damage as a multiple of weapon damage. */
  dmg: number;
  /**
   * Seconds between uses. 0 = as fast as the weapon swings. A quick attack may have one too (the
   * familiar): then it waits as a slow attack does, and costs mana when mana is the limit.
   */
  cooldown: number;
  mana: number;
  /**
   * Reach of a melee hit, flight distance of a projectile, how far the ability can be placed, the
   * length of a beam, or how far a familiar shoots (tiles).
   */
  range: number;
  /**
   * Blast radius in tiles (0 for single-target hits). For a beam or a wave: half its width. For a
   * familiar: the size of its bolts. For a volley: the patch of ground the arrows rain on. For a
   * roll: the burst of the trap it leaves.
   */
  radius: number;
  /** Projectile speed in tiles per second (a familiar's bolts too). */
  speed: number;
  /** True for abilities that take power words: all of them, since Version 12.2 gave the evasive moves their slots. */
  sockets: boolean;
  desc: string;
  /** What using it is called in a prompt: "tap to STRIKE", "swipe to LEAP". */
  verb: string;
  /**
   * Seconds between asking for it and its landing: the sword is raised, the bow drawn, the spell
   * gathered (the owner: "spells have a cast time even if they are really short"). An evasive move
   * has none. The quick attack's is cut short when the weapon is fast (see Game.useBasic).
   */
  windup: number;
  /** Seconds the hero is still busy with it after it lands: the follow-through. Only the picture and the facing care. */
  follow: number;
  /**
   * An attack that goes on for as long as its button is held (Version 12.1: the owner's "channel").
   * `channel`: the most seconds it may be held when cooldowns are the limit (when mana is, it goes
   * on until the mana is gone). `tick`: seconds between its bites; it bites the moment it begins.
   * Absent: an attack that is made once. For such an attack `dmg` is one bite, `mana` what a whole
   * length of it costs, and `cooldown` the wait after a whole length (less after a shorter one:
   * TUNE.channelMinCool).
   */
  channel?: number;
  tick?: number;
  /**
   * THE WARRIOR'S THREE WEAPONS (WARRIOR_TREE2): a melee blow that strikes every enemy in its arc (`arc`, the axe's Cleave); a
   * thrown weapon that comes back to the thrower, striking again (`returns`, the axe); a leap that strikes every enemy passed on
   * the way (`through`, the hammer's Shoulder Charge); what it hits stunned for `stun` seconds (Earthquake), or staggered
   * (`stagger`, Smash).
   */
  arc?: boolean;
  returns?: boolean;
  through?: boolean;
  stun?: number;
  stagger?: boolean;
  /**
   * (THE WARRIOR'S WEAPONS, to the art chat's frames: docs/mockups/warrior_weapons/README.md, “What the main chat needs”) `arcCos`:
   * a swing's arc, the cosine of how far to either side of his aim it reaches (Cleave's 75 degrees); `ahead`: tiles before him
   * where a burst is centred, or a leap's blow falls (the Earthquake's 1.4, Leaping Chop's 1.5); `spot`: a melee blow that comes
   * down on a spot `at` tiles before him, striking all within `r` of it (Smash).
   */
  arcCos?: number;
  ahead?: number;
  spot?: { at: number; r: number };
  /** (the same) A leap's crouch, seconds, before he leaves the floor (Leaping Chop's 0.167, Shoulder Charge's 0.2); `secs`, how long it carries him, whatever the way (the Charge's 0.5). */
  crouch?: number;
  secs?: number;
}

export const SKILLS: Record<SkillId, SkillDef> = {
  strike: { id: 'strike', name: 'Strike', kind: 'melee', icon: 'strike', dmg: 1.0, cooldown: 0, mana: 0, range: 1.7, radius: 0, speed: 0, sockets: true, desc: 'Hit one enemy in front of you.', verb: 'STRIKE', windup: 0.333, follow: 0.3 },
  slam: { id: 'slam', name: 'Slam', kind: 'burst', icon: 'slam', dmg: 1.5, cooldown: 3.0, mana: 10, range: 1.4, radius: 2.0, speed: 0, sockets: true, desc: 'Smash the ground ahead and hit everything near it.', verb: 'SLAM', windup: 0.5, follow: 0.38 },
  // WHIRLWIND, the two-handed sword's slow attack (the owner, 4 Oct 2026, 18:52): "let's have
  // greatsword have a whirlwind on tap+hold with a channel that passes through like the Bull
  // stampede". Held: the hero spins, cutting everything within `radius` every `tick` seconds, walks
  // on meanwhile and passes through enemies.
  whirlwind: { id: 'whirlwind', name: 'Whirlwind', kind: 'whirl', icon: 'whirl', dmg: 0.55, cooldown: 3.5, mana: 16, range: 0, radius: 2.0, speed: 0, sockets: true, desc: 'Hold to spin: you cut everything around you again and again, and pass through enemies.', verb: 'WHIRL', windup: 0.12, follow: 0.25, channel: 2.4, tick: 0.3 },
  // The three evasive moves take words since Version 12.2 (the owner, 18:34: "We also need to give
  // the swipe abilities the option for words"). In front: the hit. Behind: what the move leaves.
  // (LUNGE, his word of 17 Oct, 15:45 his time: "Yes rename to lunge": the warrior's diving thrust, art/heroes3.ts THRUST; its
  // id is still 'leap', as saved heroes and the rules know it)
  // THE WARRIOR'S THREE WEAPONS (behind WARRIOR_TREE2, game/talents.ts: the tree's first point picks one, the greatsword's till then).
  // His words, 7 Nov 2026, 21:11: “I want his skill tree to start with a three branch option to go to Battle Ax, Warhammer, or (insert
  // two handed sword name).  Then he’ll need tap and holds, probably swipes for the three weapons.”; of the moves offered, “All those
  // are good, I’d like whirlwind to start as WHIRL.  One spin, higher base damage than strike.  Then an option to change to whirlwind
  // (more hits, less damage) in the passive tree”. The numbers the main chat's starting points; their pictures the greatsword's
  // standing in, until the art chat's axe and hammer.
  whirl: { id: 'whirl', name: 'Whirl', kind: 'burst', icon: 'whirl', dmg: 1.4, cooldown: 3.0, mana: 12, range: 0, radius: 2.0, speed: 0, sockets: true, desc: 'One great spin: everything around you is cut, harder than a Strike.', verb: 'WHIRL', windup: 0.25, follow: 0.35 },
  cleave: { id: 'cleave', name: 'Cleave', kind: 'melee', icon: 'strike', dmg: 0.9, cooldown: 0, mana: 0, range: 1.7, radius: 0, speed: 0, sockets: true, desc: 'A wide chop: every enemy in its arc is struck.', verb: 'CLEAVE', windup: 0.333, follow: 0.32, arc: true, arcCos: 0.259 },
  axethrow: { id: 'axethrow', name: 'Axe Throw', kind: 'projectile', icon: 'slam', dmg: 1.2, cooldown: 2.5, mana: 10, range: 6, radius: 0.45, speed: 12, sockets: true, desc: 'Throw your axe: it flies through what it meets, and comes back to you, striking again.', verb: 'THROW', windup: 0.367, follow: 0.3, returns: true },
  chop: { id: 'chop', name: 'Leaping Chop', kind: 'leap', icon: 'leap', dmg: 0.9, cooldown: 4.5, mana: 0, range: 6, radius: 1.6, speed: 0, sockets: true, desc: 'Leap at a spot and bring your axe down where you land. Nothing can hit you as you go.', verb: 'CHOP', windup: 0, follow: 0, ahead: 1.5, crouch: 5 / 30 },
  smash: { id: 'smash', name: 'Smash', kind: 'melee', icon: 'slam', dmg: 1.25, cooldown: 0, mana: 0, range: 1.4, radius: 0, speed: 0, sockets: true, desc: 'The maul brought down on a spot before you: what it strikes staggers back, and a second blow soon after stuns it.', verb: 'SMASH', windup: 0.433, follow: 0.38, stagger: true, spot: { at: 1.4, r: 0.4 } },
  quake: { id: 'quake', name: 'Earthquake', kind: 'burst', icon: 'slam', dmg: 1.3, cooldown: 4.0, mana: 14, range: 0, radius: 2.0, speed: 0, sockets: true, desc: 'A full spin, then the maul brought down: the ground before you quakes, and what stands on it is stunned.', verb: 'QUAKE', windup: 0.633, follow: 0.4, stun: 0.6, ahead: 1.4 },
  charge: { id: 'charge', name: 'Shoulder Charge', kind: 'leap', icon: 'leap', dmg: 0.6, cooldown: 4.0, mana: 0, range: 6, radius: 0.7, speed: 0, sockets: true, desc: 'Charge at a spot, shoulder first, striking every enemy in your way. Nothing can hit you as you go.', verb: 'CHARGE', windup: 0, follow: 0, through: true, crouch: 0.2, secs: 0.5 },
  leap: { id: 'leap', name: 'Lunge', kind: 'leap', icon: 'leap', dmg: 0.5, cooldown: 4.0, mana: 0, range: 6, radius: 1.6, speed: 0, sockets: true, desc: 'Dive at a spot, your sword out before you. Nothing can hit you as you go, and the point strikes where you land.', verb: 'LUNGE', windup: 0, follow: 0 },
  shot: { id: 'shot', name: 'Shot', kind: 'projectile', icon: 'shot', dmg: 1.0, cooldown: 0, mana: 0, range: 11, radius: 0.25, speed: 16, sockets: true, desc: 'Loose an arrow at one enemy.', verb: 'SHOOT', windup: 0.333, follow: 0.32 },
  // VOLLEY, the bow's slow attack (the owner, 20:02): "Target an area and the ranger fires a bunch
  // of arrows straight up, then they rain down into the targeted area for a duration". `dmg` is
  // one arrow, `radius` the patch of ground; TUNE.volley* are the rest.
  volley: { id: 'volley', name: 'Volley', kind: 'volley', icon: 'volley', dmg: 0.7, cooldown: 5.0, mana: 14, range: 9, radius: 2.2, speed: 0, sockets: true, desc: 'Loose arrows at the sky: they rain on the spot you point at for a few seconds.', verb: 'RAIN ARROWS', windup: 0.4, follow: 0.36 },
  // TRAP, the ranger's evasive move (the owner, 20:02 and 20:04): "Let's move the trap on ranger to
  // the tumble. When you tumble you lay a trap"; "Let's just call tumble trap from now on. You'll
  // still tumble and lay a trap down, and it will still be a dodge, but we'll name it trap".
  // `range` is the roll, `radius` and `dmg` the trap's burst.
  trap: { id: 'trap', name: 'Trap', kind: 'roll', icon: 'trap', dmg: 1.2, cooldown: 3.0, mana: 0, range: 3.4, radius: 2.0, speed: 0, sockets: true, desc: 'A quick roll that nothing can hit, and you leave a trap where you stood: it bursts when an enemy steps on it. Holds two charges.', verb: 'ROLL AND TRAP', windup: 0, follow: 0 },
  // The staff's and the wand's attacks, as the owner described them on 4 Oct 2026
  // (docs/NEXT_VERSION.md has his words; the last of them, 18:53: "I want keep familiar and orb and
  // beam but the original ideas for the skill's properties").
  // WAVE, the staff's quick attack: his pick (18:58, "Let's try wave") from: "a swing of the staff
  // sends a wide crescent of force forward that passes through everything in its path and fades
  // after a short way". Each enemy it meets is hit once. `radius` is half its width.
  wave: { id: 'wave', name: 'Wave', kind: 'wave', icon: 'wave', dmg: 0.65, cooldown: 0, mana: 0, range: 6, radius: 1.0, speed: 9, sockets: true, desc: 'Swing the staff: a wide wave of force that passes through every enemy in its path.', verb: 'SEND A WAVE', windup: 0.16, follow: 0.32 },
  // ORB, the staff's slow attack: "a large stationary ball that pulses waves of damage"; "Slam the
  // staff down on the ground and a little pulse aura goes out around the character then the orb
  // appears where you tapped. ORB can be placed anywhere within a set radius of the character".
  // `dmg` is one wave; TUNE.orbLife and orbEvery say how long it stays and how often it pulses.
  orb: { id: 'orb', name: 'Orb', kind: 'orb', icon: 'orb', dmg: 0.6, cooldown: 5.0, mana: 14, range: 6.5, radius: 2.2, speed: 0, sockets: true, desc: 'Slam the staff down: an orb appears where you point and sends out waves of force for a few seconds.', verb: 'SET AN ORB', windup: 0.26, follow: 0.38 },
  // BEAM, the wand's slow attack, as the owner first described it (13:55, and again at 18:53: "the
  // original ideas for the skill's properties"): "Fires towards your finger and stops when you
  // release. You can move the beam around in different directions as long as you hold down";
  // "it beams constantly for a couple seconds then goes on cooldown"; with mana "it would
  // continuously drain mana"; "Have the character flick the wand out and the beam fires out the
  // end of the wand." (Version 12 had a line that struck once after a ghost line; that is gone.)
  beam: { id: 'beam', name: 'Beam', kind: 'beam', icon: 'beam', dmg: 0.5, cooldown: 4.0, mana: 16, range: 9, radius: 0.4, speed: 0, sockets: true, desc: 'Hold: a beam burns toward where you point, through everything in its way. Sweep it about.', verb: 'FIRE A BEAM', windup: 0.14, follow: 0.2, channel: 2.0, tick: 0.2 },
  // FAMILIAR, the wand's quick attack: "let's do Familiar for the tap. Summons a small energy
  // sprite for a few seconds that shoots small projectiles. Give it a cooldown and start with the
  // ability to have 3 summoned at a time. You can have 3 up, but more often than not you'll have 2
  // up until you invest into with cooldown reduction or skill effect duration". `dmg` is one bolt;
  // TUNE.familiarLife, familiarEvery and familiarMax are the rest. It is the one quick attack with
  // a cooldown (and, when mana is the limit, a cost).
  familiar: { id: 'familiar', name: 'Familiar', kind: 'summon', icon: 'familiar', dmg: 0.75, cooldown: 2.6, mana: 7, range: 8, radius: 0.22, speed: 13, sockets: true, desc: 'Call a sprite of energy that follows you for a few seconds and shoots at enemies. Up to three at once.', verb: 'CALL A FAMILIAR', windup: 0.2, follow: 0.32 },
  // (Until Version 12.2 a warp hurt nothing. It arrives in a small burst now, `dmg` and `radius`,
  // so that a word in front of it has a hit to change, as the leap's landing and the roll's trap
  // have: read back to the owner at 18:37, "Warp burst where the mage arrives", and not objected
  // to. A word that could be set there and do nothing would break his first rule for words.)
  warp: { id: 'warp', name: 'Warp', kind: 'warp', icon: 'warp', dmg: 0.5, cooldown: 5.0, mana: 0, range: 6, radius: 1.6, speed: 0, sockets: true, desc: 'Vanish and reappear at a spot, instantly, in a burst that hurts what stands there.', verb: 'WARP', windup: 0, follow: 0 },
  // (THE MAGE'S AND THE RANGER'S MOVES TO SWAP, behind game/talents.ts SWAP_MOVES; his words in docs/mockups/swap_moves/README.md.
  // Hers have no element of their own: they take her words' as Wave and Orb do, his 22:06 question answered as: Wave wide and short,
  // BALL stops and explodes, SPEAR thin and long. Their icons, art/ability_icons.ts.)
  ball: { id: 'ball', name: 'Ball', kind: 'projectile', icon: 'ball', dmg: 0.9, cooldown: 0, mana: 0, range: 8, radius: 0.35, speed: 10, sockets: true, desc: 'A ball flies at the enemy and bursts where it hits, hurting all round it.', verb: 'THROW A BALL', windup: 0.18, follow: 0.32 },
  spear: { id: 'spear', name: 'Spear', kind: 'projectile', icon: 'spear', dmg: 0.8, cooldown: 0, mana: 0, range: 11, radius: 0.25, speed: 17, sockets: true, desc: 'A spear flies where you point, through every enemy in its line.', verb: 'THROW A SPEAR', windup: 0.2, follow: 0.32 },
  snare: { id: 'snare', name: 'Snare', kind: 'snare', icon: 'snare', dmg: 0.9, cooldown: 0, mana: 0, range: 7, radius: 1.3, speed: 0, sockets: true, desc: 'Throw a snare where you point: what walks into it is held fast, then it bursts.', verb: 'SET A SNARE', windup: 0.24, follow: 0.3 },
  snipe: { id: 'snipe', name: 'Snipe', kind: 'snipe', icon: 'snipe', dmg: 1.2, cooldown: 3.0, mana: 0, range: 14, radius: 0.3, speed: 26, sockets: true, channel: 3, desc: 'Draw and hold: the longer you hold, the harder the shot, and it goes through enemies.', verb: 'SNIPE', windup: 0.333, follow: 0.32 },
  rally: { id: 'rally', name: 'Rally', kind: 'rally', icon: 'rally', dmg: 0, cooldown: 8.0, mana: 12, range: 0, radius: 6, speed: 0, sockets: true, desc: 'A call: your companions and allies near you attack faster and harder for a few seconds.', verb: 'RALLY', windup: 0.3, follow: 0.3 },
  // THE WARLOCK (game/warlock.ts, behind WARLOCK; his design in the art chat, 25 Oct 2026). As a man: his tap, “Hellfire
  // bolt (Recommended)”; his tap and hold and swipe, “I was thinking tap does a single target shot that hits an enemy and
  // does a relatively strong DOT.  The tap and hold is an AOE that curses all enemies with a smaller DOT.  If a cursed enemy
  // dies, it spreads all DOTs to other enemies in range.  So the play pattern is: try to get the tap DOT to spread via the
  // curse.”, and “I like smoke step, and we can have that apply the curse as well”. What each burns for: WARLOCK_TUNE.
  hellbolt: { id: 'hellbolt', name: 'Hellfire Bolt', kind: 'projectile', icon: 'hellbolt', dmg: 0.8, cooldown: 0, mana: 0, range: 9, radius: 0.3, speed: 14, sockets: true, desc: 'Hurl a bolt of hellfire at one enemy. It burns, hard.', verb: 'HURL HELLFIRE', windup: 0.24, follow: 0.4 },
  curse: { id: 'curse', name: 'Curse', kind: 'curse', icon: 'curse', dmg: 0.3, cooldown: 5.0, mana: 14, range: 0, radius: 4.5, speed: 0, sockets: true, desc: 'Chains of smoke curse every enemy near you. The cursed smoulder, and when one dies every burn on it spreads to those near it.', verb: 'CURSE', windup: 0.3, follow: 0.45 },
  smokestep: { id: 'smokestep', name: 'Smoke Step', kind: 'smoke', icon: 'smokestep', dmg: 0.4, cooldown: 4.0, mana: 0, range: 6, radius: 1.0, speed: 0, sockets: true, desc: 'Break into smoke and streak to a spot. Nothing can hit you, and whoever you pass through is cursed.', verb: 'SMOKE STEP', windup: 0, follow: 0 },
  // The demon (his picks: “Claw rakes (Recommended)”, cursing what they hit; Damning, “I want it to be called DAMN or DAMNING”,
  // the cash-in: “Cash-in eruption (Recommended)”; its swipe “Smoke step (Recommended)”, the violent one).
  rake: { id: 'rake', name: 'Claw Rake', kind: 'melee', icon: 'rake', dmg: 1.3, cooldown: 0, mana: 0, range: 2.0, radius: 0, speed: 0, sockets: true, desc: 'Rake with one claw, then the other. What it tears is cursed.', verb: 'RAKE', windup: 0.16, follow: 0.34 },
  damning: { id: 'damning', name: 'Damning', kind: 'damning', icon: 'damning', dmg: 0.8, cooldown: 6.0, mana: 16, range: 0, radius: 6, speed: 0, sockets: true, desc: 'Tear up the floor: the ground erupts under every enemy near you that is cursed or burning, and every burn on it goes off at once.', verb: 'DAMN THEM', windup: 0.3, follow: 0.5 },
  demonstep: { id: 'demonstep', name: 'Smoke Step', kind: 'smoke', icon: 'demonstep', dmg: 1.0, cooldown: 4.0, mana: 0, range: 6, radius: 1.2, speed: 0, sockets: true, desc: 'Tear along the floor as smoke, raking and cursing whoever you pass through, and burst out where you stop.', verb: 'SMOKE STEP', windup: 0, follow: 0 },
  // THE TINKERER (game/tinkerer.ts, behind TINKERER; her brief, the owner's, 23 Oct 2026, in the art chat: “She’s going to
  // have minions.  I think she’ll set turrets on the ground that fire something.  Not an arrow or a bolt.  That’s the tap.
  // We’ll call those “Contraption”.  Tap and hold will be “Golem”.  And this is gonna be clockwork Automaton that follows her
  // around and attacks.  It will just go around and I guess punch things or whatever but tap+hold will have him do a bigger
  // move.”; her swipe, “Blast jump (Recommended)”; and to the main chat, 28 Oct: “Three at once (Recommended)”, “Always with
  // her (Recommended)”). What each vial, punch, shot and pound comes to: TINKER_TUNE.
  // (her tap since the owner’s words of 28 Oct 2026, by 16:31: “I think for her I’d like her to start with golem and a vial
  // toss.  Then in the skill tree you can swap the vial toss to a contraption that throws the vials”)
  vialtoss: { id: 'vialtoss', name: 'Vial Toss', kind: 'vialtoss', icon: 'vialtoss', dmg: 0.75, cooldown: 0, mana: 0, range: 6.5, radius: 1.1, speed: 0, sockets: true, desc: 'Lob a vial off your belt. It bursts where it lands, hurting everything near.', verb: 'TOSS A VIAL', windup: 0.22, follow: 0.34 },
  contraption: { id: 'contraption', name: 'Contraption', kind: 'contraption', icon: 'contraption', dmg: 0.55, cooldown: 0, mana: 0, range: 6, radius: 1.1, speed: 0, sockets: true, desc: 'Throw down a little mortar. It sets itself up and lobs your vials at whatever comes near. Up to three at once.', verb: 'THROW A CONTRAPTION', windup: 0.22, follow: 0.34 },
  golem: { id: 'golem', name: 'Golem', kind: 'golem', icon: 'golem', dmg: 1.6, cooldown: 5.0, mana: 16, range: 0, radius: 2.4, speed: 0, sockets: true, desc: 'Whistle your Golem out: it follows you, punches what is near and shoots its cannon at what is far. Whistle again, and it ground pounds.', verb: 'WHISTLE', windup: 0.28, follow: 0.5 },
  blastjump: { id: 'blastjump', name: 'Blast Jump', kind: 'blastjump', icon: 'blastjump', dmg: 0.8, cooldown: 4.0, mana: 0, range: 6, radius: 1.6, speed: 0, sockets: true, desc: 'Slap a bomb down at your feet and ride the blast to a spot. Whatever is by you is blown away.', verb: 'BLAST JUMP', windup: 0, follow: 0 },
  // THE BRAWLER (game/brawler.ts, behind BRAWLER; his design, the owner's, 24 Oct 2026, in the art chat: “I want him to have
  // combos using his tap and tap+hold.  So maybe tap is jab and tap+hold is cross.”, and all three hit combos, “By position
  // (Recommended)”). What a press makes, and each punch's numbers: brawler.ts PUNCHES; his swipe, “Slip and counter
  // (Recommended)”, “Weaving dash, same reach (Recommended)”.
  jab: { id: 'jab', name: 'Jab', kind: 'punch', icon: 'jab', dmg: 1.0, cooldown: 0, mana: 0, range: 1.7, radius: 0, speed: 0, sockets: true, desc: 'Quick and light: a jab, then a hook, then an uppercut that pops it up stunned. Mix in holds for other combos.', verb: 'JAB', windup: 4 / 30, follow: 8 / 30 },
  cross: { id: 'cross', name: 'Cross', kind: 'punch', icon: 'cross', dmg: 1.0, cooldown: 0, mana: 0, range: 1.9, radius: 1.9, speed: 0, sockets: true, desc: 'Slow and heavy, every blow knocking back: a cross, a body blow that staggers all round you, and after two holds a haymaker that fires one down the line.', verb: 'CROSS', windup: 10 / 30, follow: 14 / 30 },
  slip: { id: 'slip', name: 'Slip and Counter', kind: 'slip', icon: 'slip', dmg: 1.0, cooldown: 4.0, mana: 0, range: 6, radius: 1.9, speed: 0, sockets: true, desc: 'Bob and weave to a spot, untouchable, and come up with a counter hook into whatever is there.', verb: 'SLIP', windup: 0, follow: 0 },
  // (THE VETERAN: his three; their icons the art chat's, art/veteran_icons.ts, nothing of the old Brawler's (shown him on the
  // phone's buttons, his yes to the art chat, 3 Nov 2026: “Yes, hand them over (Recommended)”). His blows' shares of the hit are each
  // move's own, game/veteran.ts VET_MOVES; his jump's wait one fire globe a combo, as a rule: his “Swipes spend the jump”)
  vpunch: { id: 'vpunch', name: 'Punch', kind: 'vblow', icon: 'vetpunch', dmg: 1.0, cooldown: 0, mana: 0, range: 2.5, radius: 0, speed: 0, sockets: true, desc: 'A tap fills a green globe: the jab, the cross, the hook, the spinning elbow, as his combo comes to them.', verb: 'PUNCH', windup: 0, follow: 0 },
  vkick: { id: 'vkick', name: 'Kick', kind: 'vblow', icon: 'vetkick', dmg: 1.0, cooldown: 0, mana: 0, range: 2.5, radius: 0, speed: 0, sockets: true, desc: 'A hold fills an orange globe: the round kick, then the push kick.', verb: 'KICK', windup: 0, follow: 0 },
  vjump: { id: 'vjump', name: 'Jump', kind: 'vjump', icon: 'vetjump', dmg: 1.0, cooldown: 4.0, mana: 0, range: 1, radius: 0, speed: 0, sockets: true, desc: 'A swipe is his dodging jump. A swipe then a tap or a hold sets the globe in fire: the flying uppercut, the flying knee, the spinning jump kick.', verb: 'JUMP', windup: 0, follow: 0 },
};

// ---------------------------------------------------------------------------------------------
// Classes

export interface ClassDef {
  id: ClassId;
  name: string;
  blurb: string;
  /** The attribute that scales this class's own ability (the evasive move). */
  primary: Attr;
  /** Attributes at level 1. */
  attrs: Record<Attr, number>;
  /**
   * The evasive move (swipe, Space): the one ability that is the character's own. Both attacks are
   * the weapon's (WEAPON_SKILLS).
   */
  evade: SkillId;
  /** The weapon a new character of this class starts with (a new class's: with NEW_WEAPONS on, its own, CLASS_WEAPON). */
  starts: WeaponKind;
  /**
   * EVERYONE FIGHTS WITH THEIR OWN MOVES (OWN_MOVES): the quick attack (tap) and the slow one (tap and hold) that are
   * this class's own, whatever is in the hand.
   */
  tap: SkillId;
  hold: SkillId;
  /**
   * A class of two attributes (the warlock, Strength and Intelligence): what its abilities grow with is both, a point of
   * either as much as a point of the one a class of one has (resolveSkill: their sum less HYBRID_LESS, so that at level one
   * it grows as much as the others do from theirs).
   */
  grows?: readonly [Attr, Attr];
  /** A class that was never Version 12's (the new ones, the warlock first): its own two attacks whatever OWN_MOVES says. */
  own?: true;
}

/** A class of two attributes grows with their sum less this (11 + 11 - 8 = 14, as a class of one's first attribute at level one). */
export const HYBRID_LESS = 8;

/**
 * EVERYONE FIGHTS WITH THEIR OWN MOVES (the owner, 28 Oct 2026, to the main chat; asked how weapons should work for the
 * three new classes, whose tap and tap and hold are their own, his pick: “Everyone own moves”, offered as “All six
 * classes, the old three too, fight with their own moves; weapons only give stats”; and of the old three's moves,
 * “Starting weapon's (Recommended)”: the warrior Strike and Whirlwind, the ranger Shot and Volley, the mage Wave and Orb,
 * each always drawn with his own weapon; Slam, Familiar and Beam kept to come back later as skill-tree swaps).
 * On: a hero's two attacks are his class's (ClassDef.tap, .hold) and grow with his class's attribute; the weapon in hand
 * gives its damage, its speed and what is on it, nothing more. Off: Version 12's rule, both attacks the weapon's.
 */
export const OWN_MOVES = { on: true };

/**
 * THE NEW CLASSES' WEAPONS. The owner, 3 Nov 2026, 09:43, to the main chat: “Get the new items and item sprites into the
 * game as well.  New weapon items for the 3 new classes”; and at 09:46 his pick, “Grimoire and wrench (Recommended)”
 * (offered as the Warlock a pact grimoire, chained shut; the Tinkerer a heavy wrench). The Veteran's (class 'brawler'), his
 * words in the art chat: “Oh and we need sprites for his weapon, hand wraps, or brawler’s wraps.  2 handed obv.” And the
 * Warlock's is a demonic tome, as he named it to the art chat, 3 Nov 2026, 09:39: “I need fighters wraps, a demonic tome, and
 * something for the tinkerer’s weapon as items” (its kind 'tome', the art's key: it was 'grimoire' until the art came).
 * On: each of the three classes has a weapon of its own (CLASS_WEAPON): he starts with it, it drops only for a hero of his
 * class (as often as each other kind of weapon does for him), his class's vendor stocks it for him alone (vendorStock), and
 * the stranger offers it to him alone (gambleKinds). Its numbers are another weapon's (game/items.ts CLASS_WEAPON_DEFS): the
 * wraps the greatsword's (two hands, nothing in the other), the tome the wand's (a focus beside it), the wrench the
 * sword's (a shield beside it). Its pictures are the art chat's with ITEMS_A on (art/items_a.ts), else stand-ins
 * (art/icons.ts). Off: no hero ever sees one. ON: shown them in the game (the items' pictures from the game), asked whether to
 * switch them on for 25.0, his pick, 3 Nov 2026, by 12:06 (Eastern): “Yes, switch them on (Recommended)”.
 */
export const NEW_WEAPONS = { on: true };

/** NEW_WEAPONS: each new class's own weapon. */
export const CLASS_WEAPON: Readonly<Partial<Record<ClassId, ClassWeaponKind>>> = { brawler: 'wraps', warlock: 'tome', tinkerer: 'wrench' };

/** NEW_WEAPONS: the weapon that is this class's own, while the switch is on; else null (always, for the first three). */
export function classWeapon(cls: ClassId | null | undefined): ClassWeaponKind | null {
  return NEW_WEAPONS.on && cls ? (CLASS_WEAPON[cls] ?? null) : null;
}

export const CLASSES: Record<ClassId, ClassDef> = {
  // (the warrior: "lets have the warrior start with the two handed sword")
  warrior: { id: 'warrior', name: 'Warrior', blurb: 'Up close and hard to kill.', primary: 'str', attrs: { str: 14, dex: 8, int: 6 }, evade: 'leap', starts: 'greatsword', tap: 'strike', hold: 'whirlwind' },
  ranger: { id: 'ranger', name: 'Ranger', blurb: 'Fast, sharp and far away.', primary: 'dex', attrs: { str: 8, dex: 14, int: 6 }, evade: 'trap', starts: 'bow', tap: 'shot', hold: 'volley' },
  mage: { id: 'mage', name: 'Mage', blurb: 'Raw power. Handle with care.', primary: 'int', attrs: { str: 6, dex: 8, int: 14 }, evade: 'warp', starts: 'staff', tap: 'wave', hold: 'orb' },
  // (THE NEW CLASSES' WEAPONS, behind NEW_WEAPONS: with it on, each of the three below starts with his own, CLASS_WEAPON;
  // off, with the weapon he always has)
  // THE WARLOCK (game/warlock.ts, behind WARLOCK): “Warlock is str/int, will transform into a demon so keep that in mind”
  // (the owner, 23 Oct 2026, in the art chat). His attacks grow with both (`grows`); as the demon, the demon's three.
  warlock: { id: 'warlock', name: 'Warlock', blurb: 'A demon inside. It wants out.', primary: 'int', grows: ['str', 'int'], own: true, attrs: { str: 11, dex: 6, int: 11 }, evade: 'smokestep', get starts(): WeaponKind { return classWeapon('warlock') ?? 'wand'; }, tap: 'hellbolt', hold: 'curse' },
  // THE TINKERER (game/tinkerer.ts, behind TINKERER): her brief, “Gleeful mad bomber (Recommended)”, “Quick and nimble
  // (Recommended)”. Her attributes and what her abilities grow with are a proposal (Dexterity and Intelligence: quick hands
  // and a head for machines), the owner's to change.
  tinkerer: { id: 'tinkerer', name: 'Tinkerer', blurb: 'Gadgets, a Golem. Mostly bombs.', primary: 'int', grows: ['dex', 'int'], own: true, attrs: { str: 6, dex: 11, int: 11 }, evade: 'blastjump', get starts(): WeaponKind { return classWeapon('tinkerer') ?? 'wand'; }, tap: 'vialtoss', hold: 'golem' },
  // THE BRAWLER (game/brawler.ts, behind BRAWLER): his brief, “Bare-knuckle boxer”, “Light and bouncy”, “Bone-crunching
  // (Recommended)”. His attributes and what his punches grow with are a proposal (Strength and Dexterity: a boxer's
  // weight and his speed), the owner's to change.
  brawler: { id: 'brawler', name: 'Brawler', blurb: 'Bare knuckles. Bad attitude.', primary: 'str', grows: ['str', 'dex'], own: true, attrs: { str: 11, dex: 11, int: 6 }, evade: 'slip', get starts(): WeaponKind { return classWeapon('brawler') ?? 'sword'; }, tap: 'jab', hold: 'cross' },
};

/**
 * The two attacks each weapon gives, whoever holds it: the quick one (tap, left button) and the
 * slow one (hold, right button). The owner's older rule still holds: of the two, the one that
 * waits longer between uses is the slow one. A test keeps it.
 */
export const WEAPON_SKILLS: Record<WeaponKind, readonly [SkillId, SkillId]> = {
  sword: ['strike', 'slam'],
  greatsword: ['strike', 'whirlwind'],
  bow: ['shot', 'volley'],
  staff: ['wave', 'orb'],
  wand: ['familiar', 'beam'],
  // (THE NEW CLASSES' WEAPONS, NEW_WEAPONS: whatever OWN_MOVES says their classes fight with their own moves; these are only
  // so that nothing breaks with it off: the wraps as the greatsword, the tome as the wand, the wrench as the sword)
  wraps: ['strike', 'whirlwind'],
  tome: ['familiar', 'beam'],
  wrench: ['strike', 'slam'],
  // (THE WARRIOR'S THREE WEAPONS: as the greatsword, whatever WARRIOR_TREE2 makes of his moves)
  battleaxe: ['strike', 'whirlwind'],
  warhammer: ['strike', 'whirlwind'],
};
/** With empty hands: a blow of the fist, and a slam of it. */
const BARE_SKILLS: readonly [SkillId, SkillId] = ['strike', 'slam'];
/**
 * The attribute a weapon's attacks grow with, whoever holds it: a sword with Strength, a bow with Dexterity, a staff or a wand
 * with Intelligence (the new classes' own, NEW_WEAPONS: the wraps with Strength, the tome Intelligence, the wrench Dexterity).
 */
export const WEAPON_ATTR: Record<WeaponKind, Attr> = { sword: 'str', greatsword: 'str', bow: 'dex', staff: 'int', wand: 'int', wraps: 'str', tome: 'int', wrench: 'dex', battleaxe: 'str', warhammer: 'str' };

/**
 * ATTACKS AND SPELLS (the doc "Wordsmith: The New Words", his yes at 16:53 on 8 Oct 2026): the
 * weapon decides, a sword, a great sword or a bow making attacks and a staff or a wand spells; the
 * evasive moves go with their class (Leap and Trap attacks, Warp a spell).
 */
export const SPELL_SKILLS: ReadonlySet<SkillId> = new Set<SkillId>(['wave', 'orb', 'familiar', 'beam', 'warp', 'ball', 'spear']);
export function isSpell(id: SkillId): boolean {
  return SPELL_SKILLS.has(id);
}

/** The quick attack of a hand that holds that weapon. */
export function tapSkill(weapon: WeaponKind | null): SkillId {
  return (weapon ? WEAPON_SKILLS[weapon] : BARE_SKILLS)[0];
}

/** The slow attack of a hand that holds that weapon. */
export function holdSkill(weapon: WeaponKind | null): SkillId {
  return (weapon ? WEAPON_SKILLS[weapon] : BARE_SKILLS)[1];
}

/** The attribute both of them grow with. */
export function weaponAttr(weapon: WeaponKind | null): Attr {
  return weapon ? WEAPON_ATTR[weapon] : 'str';
}

/** A character's three abilities: quick and slow (the class's own, OWN_MOVES; with it off, the weapon's), evasive (the class's). */
export function skillsFor(cls: ClassId, weapon: WeaponKind | null): [SkillId, SkillId, SkillId] {
  const c = CLASSES[cls];
  // (THE VETERAN, game/veteran.ts: the Brawler made again, his own three)
  if (cls === 'brawler' && VETERAN.on) return ['vpunch', 'vkick', 'vjump'];
  if (OWN_MOVES.on || c.own) return [c.tap, c.hold, c.evade];
  return [tapSkill(weapon), holdSkill(weapon), c.evade];
}

/** What a character's two attacks grow with: the class's own (OWN_MOVES; a class's id, resolveSkill reads it), or with it off the weapon's attribute. */
export function attackGrows(cls: ClassId, weapon: WeaponKind | null): Attr | ClassId {
  return OWN_MOVES.on || CLASSES[cls].own ? cls : weaponAttr(weapon);
}

/** The attribute a character's attacks grow with, as one (a class that grows with two: its first). */
export function attackAttr(cls: ClassId, weapon: WeaponKind | null): Attr {
  return OWN_MOVES.on || CLASSES[cls].own ? CLASSES[cls].primary : weaponAttr(weapon);
}

export const ATTR_NAME: Record<Attr, string> = { str: 'Strength', dex: 'Dexterity', int: 'Intelligence' };
export const ATTR_SHORT: Record<Attr, string> = { str: 'STR', dex: 'DEX', int: 'INT' };

/** What one point of each attribute gives every class. */
export const ATTR_GIVES = {
  strLife: 3,
  dexSpeed: 0.5, // % attack and cast speed
  dexCrit: 0.1, // critical chance, percentage points
  intMana: 3,
  intManaRegen: 0.04, // mana per second
  intCdr: 0.25, // % cooldown recovery
  /**
   * % damage per point of the attribute an ability grows with: the two attacks with their weapon's
   * (WEAPON_ATTR), the evasive move with the class's (ClassDef.primary).
   */
  primaryDmg: 1,
};

// ---------------------------------------------------------------------------------------------
// Power words. The rule: a word in FRONT of an ability changes the hit; a word BEHIND it changes
// what the ability leaves behind. The exact numbers are in words.ts.

/**
 * THE TWO KINDS OF WORD (his words, 5 Oct 2026: "I really like the distinction of Shape and
 * Damage"; 8 Oct, 10:54 and 11:27: Leech, Volatile, Swift and Twin are shaping words). A DAMAGE word
 * adds damage of a kind; a SHAPING word changes the hit, or what it leaves behind. An attack takes
 * ONE DAMAGE WORD ON EACH SIDE (his answer, 8 Oct, 16:53: "Yes, one a side (Recommended)"): the doc
 * "Wordsmith: The New Words".
 */
export type WordKind = 'damage' | 'shape' | 'meld' | 'rank';

// THE NEW WORDS' NUMBERS (Version 19.3): the starting points of his doc "Wordsmith: The New Words"
// (his yes, 8 Oct 2026, 16:53: "Yes, as it is (Recommended)"), to be tuned once he has played them.
/** HEAVY: in front, 20% slower to use (cooldowns and mana 1.25 times, a quick attack's speed over 1.25), and it stuns; behind, cracked ground. */
export const HEAVY = {
  slower: 1.25,
  /** Seconds a Heavy hit stuns for: an elite for half of it, a boss never. */
  stun: 0.8,
  /** Seconds the cracked ground lasts; a stagger, and how long a monster waits before the same ground staggers it again. */
  cracks: 4,
  stagger: 0.55,
  staggerAgain: 1.5,
  /** On a monster: its blows knock the hero this far back (tiles). */
  knock: 0.6,
  /** On gear: the most that a hero's gear together gives of a chance to stun (%). */
  stunCap: 50,
};
/** PRECISE: in front, the area this much the size; behind, a mark lasts this many seconds. On a monster: its hits ignore this much of the hero's armour. */
export const PRECISE = { area: 0.7, markTime: 5, armourIgnored: 0.5 };
/** FRENZIED: each stack this much faster (attacks, and cooldowns recovering), up to `max`; the stacks fade `hold` seconds after the last use. On a monster: up to `monster` faster near death. */
export const FRENZY = { each: 0.08, max: 5, hold: 3, monster: 0.5 };
/** GUARDING: in front a shield of this fraction of life for `shieldTime` s; behind a ward that takes `ward` off the damage inside it, for `wardTime` s. On a monster: a shield of `monster` of its life. */
export const GUARD = {
  shield: 0.1,
  shieldTime: 3,
  ward: 0.3,
  wardTime: 4,
  monster: 0.2,
  /** On gear: the most that a hero's gear together gives of a chance to block (%). */
  blockCap: 50,
};

// THE CITY'S WORDS (Version 23.8): Pulling, Splitting, Hexing and Stilling, the four of the eight he chose on 8 Oct 2026 that were
// not yet in the game, put in at his word to the main chat, 21 Oct 2026, 18:25 Pacific, “And let’s add some words to levels 11-15”
// (asked which, his picks after it: “Pulling (Recommended),Splitting (Recommended),Hexing (Recommended),Stilling (Recommended)”).
// How each plays is his doc "Wordsmith: The New Words" (his yes, 8 Oct 2026, 16:53: "Yes, as it is (Recommended)"): its numbers are
// the starting points, each growing a little with its attribute, to be tuned once he has played them. Their looks are the art
// chat's of 8 Oct (render/words3.ts), his yes then. They are found only from floor 11 down (`wordsAt`).
/** The words of the city, and the first level they are found on (a floor's depth, or an endless level's power). */
export const DEEP_WORDS: readonly WordId[] = DEEP_WORD_IDS;
export const DEEP_WORDS_FROM = DEEP_FROM;
/** The words that may drop, or be carried, at this level (its depth, or an endless level's power). */
export const wordsAt: (power: number) => readonly WordId[] = wordsAtLevel;
/**
 * PULLING (Intelligence). In front: what it hits is dragged up to `far` tiles toward where it struck (a blow on one enemy, those
 * within `reach` of it), no nearer than `stop`, over `secs`; an elite half as far, a boss not at all. Behind: a vortex `vortex`
 * seconds long that keeps drawing enemies in to its middle at `pace` tiles a second. On a monster: its blows drag the hero
 * `monster` tiles toward it.
 */
export const PULL = { far: 1.5, most: 2.5, reach: 2.2, stop: 0.62, secs: 0.24, vortex: 3, pace: 0.9, middle: 0.45, monster: 0.6 };
/**
 * SPLITTING (Dexterity). In front: on its first hit each use it breaks into `copies` smaller copies, each `share` of the hit, that
 * fly on at `speed` tiles a second to the nearest other enemies within `reach`. Behind: where it ends, `shards` shards fly out in
 * every direction, each `shardShare` of the hit, out to `shardReach`. On a monster: dying, it splits into two of its kind at
 * `life` of its life, drawn `look` the size (and they split no more).
 */
/**
 * SPLITTING, EACH ARROW. His question, 12 Nov 2026, 19:17 (Eastern), of Split Shot, Splitting on his tap and Threefold: “How many arrows
 * should there be from all that combined?”; told that Splitting broke only the first arrow of a tap, his pick: “Every arrow splits, 21
 * (Recommended)” (offered as: each of the Fan's 3 arrows throws 3 copies when it hits, and 3 more when it kills). So each of several
 * shots loosed by one use (game/state.ts Projectile.volley: the Fan's, a Twin pair) splits once of its own; Split Shot's arrows split
 * no more; everything else once a use, as it was (a spin's turns are many). Off: once a use for all.
 */
export const SPLIT_EACH = { on: true };
/**
 * ARCS KEEP JUMPING. His words, 12 Nov 2026, 19:24 (Eastern): “I want things to compound on each other as you get further and further
 * into your build.  Same kind of thing with all the jumping lightning bolts if you focused really hard into lightning as a mage.”; asked
 * whether each arc should keep jumping, his pick: “Arcs keep jumping (Recommended)” (offered as: each arc jumps on, enemy to enemy, as
 * many jumps as the hit has arcs, never the same enemy twice; a 4-arc hit up to 16 strikes; built for him to try before it goes live).
 * So each arc (game.ts hitMonster, Lightning's arcs and Forking's) jumps on from the one it struck to the nearest within `reach` tiles
 * not yet struck by that hit, as hard as an arc, `gap` seconds a jump. ON at his yes to its film (docs/mockups/arc_chain), 12 Nov:
 * “Yes, switch it on (Recommended)”.
 */
export const ARC_CHAIN = { on: true, reach: 3.5, gap: 0.07 };
export const SPLIT = { copies: 3, share: 0.4, most: 0.6, reach: 3.2, speed: 9, shards: 6, shardShare: 0.25, shardMost: 0.4, shardReach: 3, shardWidth: 0.45, every: 0.3, life: 0.5, look: 0.75 };
/**
 * HEXING (Intelligence). In front: a curse for `secs` on what it hits: it takes `more` more damage from everything. Behind: a hex
 * circle for `circle` seconds: enemies inside deal `weaker` less damage. On a monster: its blows curse the hero, who takes
 * `monster` more damage for `monsterSecs`.
 */
export const HEX = { secs: 4, more: 0.2, most: 0.4, circle: 4, weaker: 0.25, weakest: 0.45, monster: 0.2, monsterSecs: 3 };
/**
 * STILLING (Intelligence). In front: what it hits is slowed in time for `secs`: it moves, attacks and shoots `slower` slower (a boss
 * half as much). Behind: a bubble for `bubble` seconds where enemies and their shots crawl, `crawl` slower. On a monster: its blows
 * make the hero's cooldowns run `cooldowns` slower for `monsterSecs`.
 */
export const STILL = { secs: 2, slower: 0.4, most: 0.6, bubble: 4, crawl: 0.6, crawlMost: 0.75, boss: 0.5, cooldowns: 0.4, monsterSecs: 4 };
/**
 * BINDING (Strength; his pick of 21 Oct 2026, after his 18:25, “Binding”; his page "Wordsmith: Words, Crafting, Ranks": Control;
 * in front, holds enemies in place; behind, leaves a snare for the next enemy to cross; on a monster, monsters root you). The
 * numbers the main chat's starting points. In front: what it hits is held where it stands for `secs` (a two-hundredth of a
 * second more a point of Strength, to `most`), striking still but going nowhere; an elite `elite` as long, a boss not at all; once
 * a hold is over it cannot be held again for `again` seconds. Behind: a snare where the ability ends, lying `snareLife` seconds
 * (at most one each `every` seconds an ability); the first enemy to come within `reach` of it is held `snareSecs` (to
 * `snareMost`). On a monster: its blows root the hero `rootSecs` (a share of it for a minion), then not again for `rootAgain`.
 * Their looks the art chat's (render/binding3.ts, his yes by 22:00, 21 Oct, “Yes, send to main (Recommended)”): a hold of 0.65 s
 * or more shows whole.
 */
export const BIND = { secs: 1.4, most: 2.2, elite: 0.5, again: 2, snareLife: 10, every: 0.5, reach: 0.9, snareSecs: 1.8, snareMost: 2.6, rootSecs: 0.8, rootAgain: 3 };

/**
 * THE LAST WORDS (his words to the main chat, 8 Nov 2026, 06:44: “I want 6 more words for the last levels”, “At least 6”; 06:50,
 * “Add mirroring as well”), as offered and picked that morning (game/types.ts LAST_WORD_IDS): found only from floor 16 down, and on
 * every endless level. The numbers are the main chat's starting points, each growing a little with its attribute, to be tuned once
 * he has played them; their looks are the art chat's (asked on the board, 8 Nov), pictures to him first.
 *
 * PIERCING (Dexterity). In front: a shot flies on through every enemy in its path; a blow goes on through the first it meets, to
 * every enemy in a line `line` tiles on behind it, for `through` of the hit (a five-hundredth more a point of Dexterity, to
 * `throughMost`). Behind: `lanceDelay` seconds after, a lance of light strikes down the line from where the attack was made to
 * where it ended, `lanceW` wide, for `lance` of a hit (to `lanceMost`); at most one each `lanceEvery` seconds an ability. On a
 * monster: its shots fly through walls to reach you. `lanceLead`: how far in front of him the lance's LOOK begins (the art chat's
 * ask, 9 Nov 2026: its spear comes down at a slant over the line's start, and from his feet it came down across him; its film
 * began it 1.5 tiles out); what it strikes is the whole line from where he stands, as before.
 */
export const PIERCE = { through: 0.6, throughMost: 0.9, line: 3, lanceDelay: 0.5, lance: 0.8, lanceMost: 1.4, lanceW: 0.55, lanceEvery: 0.4, lanceLead: 1.5 };
/**
 * BLEEDING (Strength). In front: what it hits bleeds for `secs` seconds, losing `dps` of the hit a second (a thousandth more a
 * point of Strength, to `dpsMost`), `moving` times as much while it walks; struck again, the bleeding is the stronger of the two,
 * for its time again. Behind: thorns where it ends, lying `thornLife` seconds, `thornR` wide (at most one each `thornEvery` seconds
 * an ability): whatever walks in them is cut for `thorns` of a hit a second, and bleeds. On a monster: its blows make you bleed for
 * `heroSecs` seconds, losing `heroDps` of your life a second (a minion's for less), `moving` times as much while you walk.
 */
export const BLEED = { dps: 0.15, dpsMost: 0.3, secs: 4, moving: 2, thorns: 0.25, thornsMost: 0.45, thornLife: 5, thornR: 1.4, thornEvery: 0.5, heroDps: 0.012, heroSecs: 3 };
/**
 * REAPING (Intelligence). In front: an enemy it kills leaves a soul that flies to you and takes `secs` seconds off every cooldown
 * (a thousandth more a point of Intelligence, to `secsMost`). Behind: an enemy it kills rises as a spirit that fights for you for
 * `spiritSecs` seconds, striking the nearest enemy each `spiritEvery` seconds for `spiritDmg` of a hit; at most `spirits` at once.
 * On a monster: it rises once, `riseAfter` seconds after it dies, with `riseLife` of its life (a boss never).
 */
export const REAP = { secs: 1, secsMost: 1.5, spiritSecs: 6, spiritEvery: 1, spiritDmg: 0.5, spiritDmgMost: 0.8, spiritSpeed: 6, spiritReach: 1, spirits: 3, riseAfter: 1.5, riseLife: 0.5 };
/**
 * CULLING (Strength). In front: an enemy its hit leaves under `under` of its life dies outright (a two-thousandth more a point of
 * Strength, to `underMost`); an elite under `elite` of that; a boss never. Behind: a reaper's mark where it ends, lying `markLife`
 * seconds, `markR` wide: the first enemy under `markUnder` of its life to cross it is culled (an elite under half that; a boss
 * never). On a monster: its blows hit `harder` more while you are under `low` of your life (a minion's for less).
 * `hushedWhole`: one of the Hushed that is culled is not shown cut in two (HUSH_LEAVES, below); it dies of it all the same.
 */
export const CULL = { under: 0.15, underMost: 0.22, elite: 0.5, markLife: 8, markR: 1, markUnder: 0.3, markMost: 0.4, markEvery: 0.5, low: 0.35, harder: 0.6, hushedWhole: true };
/**
 * THE HUSHED: the High City's people the Hush has taken. Beaten, the Hush leaves them and they lie alive, people again (the art
 * chat's notes for each: “a man again, alive”, “Not a corpse, nothing gory”; his brief for them, “Not undead or gory
 * (Recommended)”). So Culling's cut in two, which the art chat's look draws on what it takes, is not drawn on these (its note,
 * 9 Nov 2026: “A Hushed one culled: the split may be too much for his rule (never gory); the main chat may leave `culled` out of
 * the split for them (the scythe's blade still shows)”): the townsfolk and the watch (floor 11), the fieldhands and carters
 * (13), the patients and orderlies (14), the gardeners, grooms and palace guard (16), the footmen and dancers (17), the
 * ladies-in-waiting (18), the king's knights and crossbowmen (19). Not the Silent Order (an empty cloak falls), the queen's
 * guard (they shatter like mirrors), nor the creatures.
 */
export const HUSH_LEAVES: ReadonlySet<MonsterKind> = new Set<MonsterKind>(['hushed', 'watch', 'fieldhand', 'carter', 'patient', 'orderly', 'gardener', 'groom', 'pguard', 'footman', 'dancer', 'lady', 'kknight', 'xbow']);
/**
 * SURGING (Intelligence). In front: every `every`th use of the ability releases a shockwave round you, `radius` tiles, for `dmg` of
 * a hit (a thousandth more a point of Intelligence, to `dmgMost`). Behind: your dodge releases a surge where it ends, `dodgeRadius`
 * tiles, for `dodge` of the ability's hit (the strongest of those it is behind). On a monster: every `monsterEvery` seconds that it
 * is within `monsterNear` tiles of you, a shockwave `monsterRadius` tiles round it after a warning of `monsterWarn` seconds, for
 * `monsterDmg` of its hit (a minion's for less).
 */
export const SURGE = { every: 3, dmg: 0.8, dmgMost: 1.2, radius: 2.6, dodge: 0.6, dodgeMost: 0.9, dodgeRadius: 2.2, monsterEvery: 5, monsterNear: 6, monsterRadius: 2.4, monsterWarn: 0.8, monsterDmg: 1 };
/**
 * PLUNDERING (Dexterity). In front: an enemy it kills drops `gold` more gold (a two-hundredth more a point of Dexterity, to
 * `goldMost`), and has an `item` chance of an extra item (an elite `eliteItem`). Behind: an enemy it kills bursts with gold that
 * flies straight to your purse, `burst` of what it drops. On a monster: each of its blows steals `steal` of your gold (at most
 * `stealMost` times the level a blow, a minion's for less), and drops all it stole when it dies.
 */
export const PLUNDER = { gold: 0.5, goldMost: 1, item: 0.05, eliteItem: 0.2, burst: 0.4, burstMost: 0.8, steal: 0.02, stealMost: 6 };
/**
 * MIRRORING (Intelligence). In front: a reflection of you, `side` tiles to your side (mirrorSide, below: where its picture stands,
 * the art chat's, his yes to its film, 9 Nov 2026; 0.9 tiles to your left until the ten words went live), makes the same attack with you, for `share` of
 * it (a thousandth more a point of Intelligence, to `shareMost`). Behind: it leaves a mirror where you stood, lying `leaveLife`
 * seconds (one an ability at a time): your next attack, of any ability, it makes again from there, for `leaveShare` of it, and is
 * spent. On a monster: `back` of the harm you do it comes back at you (at most once each `backEvery` seconds; a minion's for less).
 */
export const MIRRORING = { share: 0.4, shareMost: 0.6, side: 2.4, leaveShare: 0.6, leaveMost: 0.8, leaveLife: 8, back: 0.15, backEvery: 0.4 };
/**
 * Which way his reflection stands from him (a unit way, world): square to the way he faces, on the side of him that is the more
 * ahead of him on the screen, so that it is seen standing with him and not behind him. The rules stand it there and the look
 * draws it there (render/words7.ts mirrorOffset): one place. (On the screen a tile's x runs right and down, its y left and down.)
 */
export function mirrorSide(fx: number, fy: number): [number, number] {
  const l = Math.hypot(fx, fy) || 1;
  const ux = fx / l;
  const uy = fy / l;
  // (his facing on the screen, and the first of the two sides square to it, on the screen)
  const sfx = (ux - uy) * 16;
  const sfy = (ux + uy) * 8;
  const ahead = (-uy - ux) * 16 * sfx + (-uy + ux) * 8 * sfy;
  const side = ahead >= 0 ? 1 : -1;
  return [-uy * side, ux * side];
}
/**
 * HIS THREE NEW WORDS (9 Nov 2026, 08:24 and 08:26; his picks by 09:12; his “Well it makes everything connected to lasting last
 * longer”): found from floor 6, like Precise and Heavy. LASTING and FLEETING do the same wherever they sit, in front or behind.
 *
 * LASTING (Intelligence): everything its ability makes and gives lasts `longer` more (a thousandth more a point of Intelligence,
 * to `longerMost`): what it leaves (its ground, its cloud, its cracks, its ward, its vortex, its hex, its bubble, its thorns), the
 * orb, the turrets and the familiars, the whirlwind's and the beam's hold, the boosts it gives (Power's might, Swift's haste,
 * Frenzy's hold, Guarding's shield), and its poison, burning and bleeding (as hard a second, for longer: more in all). What holds
 * an enemy (a stun, a freeze, a chill, a bind) is as it was. On a monster: its poison, burning and chill on you last `monster` more.
 *
 * FLEETING (Dexterity): all of that a third shorter (`shorter`), doing the same in that time: its poison, burning, bleeding and
 * ground harder a second (the same in all), the orb's waves, the whirlwind's cuts and the beam's bites, the turrets' and the
 * familiars' shots coming faster; the boosts it gives `stronger` stronger. On a monster: its poison and burning on you hurt
 * `monster` sooner, the same in all.
 *
 * VAST (Strength), the opposite of Precise (his “We need like the opposite of precise”): in front, `wider` bigger an area (a
 * thousandth more a point of Strength, to `widerMost`) for `softer` less damage. Behind: each hit splashes `splash` of itself (to
 * `splashMost`) onto every other enemy within `splashR` tiles of what it hits. On a monster: its warned blows and its reach
 * `monster` wider.
 */
export const LASTING = { longer: 0.5, longerMost: 0.7, monster: 0.5 };
export const FLEETING = { shorter: 1 / 3, stronger: 1 / 3, monster: 1 / 3 };
export const VAST = { wider: 0.4, widerMost: 0.6, softer: 0.15, splash: 0.25, splashMost: 0.4, splashR: 1.5, monster: 0.3 };

export interface WordDef {
  id: WordId;
  /** Damage or shaping (see WordKind). */
  kind: WordKind;
  /** The word itself, as it drops. */
  name: string;
  /** How it reads in front of an ability: "Flame" Orb. */
  front: string;
  /** How it reads behind an ability: Orb "of Flame". */
  behind: string;
  /** The attribute that makes this word stronger. */
  attr: Attr;
  /** Element words turn the ability's damage into that element. */
  element: Element | null;
  /** What the word is, in a line: what a player reads on touching it, before knowing what it does anywhere. */
  about: string;
  /**
   * What it may do in front of an attack and behind one, in plain words and without numbers: the
   * hint shown while the word hangs over a socket. (The numbers are on the attack once the word is in it.)
   */
  frontText: string;
  behindText: string;
  /** What the word does to a monster that carries it. */
  monsterText: string;
  /** WORDMELDING: a melded word's two words (game/melds.ts). */
  of?: readonly [WordId, WordId];
}

export const WORDS: Record<WordId, WordDef> = {
  power: { id: 'power', kind: 'damage', name: 'Power', front: 'Power', behind: 'of Power', attr: 'str', element: null, about: 'The word of force.', frontText: 'More damage and a bigger hit.', behindText: 'Each hit that lands builds a short damage bonus.', monsterText: 'Hits harder and has more life.' },
  leech: { id: 'leech', kind: 'shape', name: 'Leech', front: 'Leeching', behind: 'of Leeching', attr: 'str', element: null, about: 'The word of hunger. It takes life from what it touches.', frontText: 'Heals you for every enemy hit.', behindText: 'Enemies it kills drop life orbs.', monsterText: 'Heals when it hits you.' },
  swift: { id: 'swift', kind: 'shape', name: 'Swift', front: 'Swift', behind: 'of Swiftness', attr: 'dex', element: null, about: 'The word of speed.', frontText: 'Faster to use again.', behindText: 'Each use gives you a burst of speed.', monsterText: 'Moves and attacks faster.' },
  twin: { id: 'twin', kind: 'shape', name: 'Twin', front: 'Twin', behind: 'of Echoes', attr: 'dex', element: null, about: 'The word of doubling. Two of a thing, each the weaker for it.', frontText: 'Strikes, fires or bursts twice, each time weaker.', behindText: 'Repeats itself a moment later, weaker.', monsterText: 'Attacks twice.' },
  fire: { id: 'fire', kind: 'damage', name: 'Flame', front: 'Flame', behind: 'of Flame', attr: 'int', element: 'fire', about: 'The word of fire.', frontText: 'Fire damage. Explodes and sets enemies burning.', behindText: 'Passes through, hits softer, leaves burning ground.', monsterText: 'Deals fire damage and sets you burning.' },
  frost: { id: 'frost', kind: 'damage', name: 'Frost', front: 'Frost', behind: 'of Frost', attr: 'int', element: 'frost', about: 'The word of cold.', frontText: 'Frost damage. Chills, then freezes.', behindText: 'Passes through, hits softer, leaves ice that slows.', monsterText: 'Deals frost damage and slows you.' },
  lightning: { id: 'lightning', kind: 'damage', name: 'Lightning', front: 'Lightning', behind: 'of Lightning', attr: 'int', element: 'lightning', about: 'The word of storms.', frontText: 'Lightning damage. Arcs to nearby enemies.', behindText: 'Passes through, hits softer, leaves a storm that strikes.', monsterText: 'Deals lightning damage and shocks you.' },
  volatile: { id: 'volatile', kind: 'shape', name: 'Volatile', front: 'Volatile', behind: 'of Ruin', attr: 'int', element: null, about: 'The word of ruin. Things burst.', frontText: 'Enemies it kills explode.', behindText: 'Leaves a rune that detonates a moment later.', monsterText: 'Explodes when it dies.' },
  // THE NEW WORDS (his choice of 8 Oct 2026, 12:26; how they play: his doc "Wordsmith: The New Words",
  // his yes at 16:53). All are shaping words. Their looks are the art chat's (render/words3.ts).
  heavy: { id: 'heavy', kind: 'shape', name: 'Heavy', front: 'Heavy', behind: 'of Quakes', attr: 'str', element: null, about: 'The word of weight. Slow, and crushing.', frontText: 'Slower, hits much harder and stuns.', behindText: 'Leaves cracked ground that staggers enemies.', monsterText: 'Its blows knock you back.' },
  precise: { id: 'precise', kind: 'shape', name: 'Precise', front: 'Precise', behind: 'of the Mark', attr: 'dex', element: null, about: 'The word of the exact. Narrow, and deadly.', frontText: 'More damage, a smaller area.', behindText: 'Marks an enemy: your next hit on it is a certain critical.', monsterText: 'Its hits find the gaps in your armour.' },
  frenzied: { id: 'frenzied', kind: 'shape', name: 'Frenzied', front: 'Frenzied', behind: 'of Frenzy', attr: 'str', element: null, about: 'The word of rage. Faster, and faster.', frontText: 'Each use makes the next faster, up to five times.', behindText: 'Kills keep the frenzy going.', monsterText: 'Speeds up as it is hurt.' },
  guarding: { id: 'guarding', kind: 'shape', name: 'Guarding', front: 'Guarding', behind: 'of Warding', attr: 'str', element: null, about: 'The word of the shield. It keeps you.', frontText: 'Each use gives you a brief shield.', behindText: 'Leaves a ward circle: you take less damage inside it.', monsterText: 'Carries a shield that soaks damage.' },
  // THE CITY'S WORDS (Version 23.8; PULL, SPLIT, HEX and STILL above): shaping words, found from floor 11 down.
  pulling: { id: 'pulling', kind: 'shape', name: 'Pulling', front: 'Pulling', behind: 'of the Vortex', attr: 'int', element: null, about: 'The word of the drawing in. Everything comes to it.', frontText: 'Drags the enemies it hits toward where it struck.', behindText: 'Leaves a vortex that keeps drawing enemies in.', monsterText: 'Its blows drag you toward it.' },
  splitting: { id: 'splitting', kind: 'shape', name: 'Splitting', front: 'Splitting', behind: 'of Shards', attr: 'dex', element: null, about: 'The word of the breaking apart. One becomes many.', frontText: 'Breaks into three smaller copies that fly on to other enemies.', behindText: 'Where it ends, shards fly out in every direction.', monsterText: 'Splits in two when it dies.' },
  hexing: { id: 'hexing', kind: 'shape', name: 'Hexing', front: 'Hexing', behind: 'of Hexes', attr: 'int', element: null, about: 'The word of the curse. What it marks is undone.', frontText: 'Curses what it hits: it takes more damage from everything.', behindText: 'Leaves a hex circle: enemies inside deal less damage.', monsterText: 'Its blows curse you: you take more damage.' },
  stilling: { id: 'stilling', kind: 'shape', name: 'Stilling', front: 'Stilling', behind: 'of Stillness', attr: 'int', element: null, about: 'The word of the held breath. Time slows for it.', frontText: 'What it hits is slowed in time.', behindText: 'Leaves a bubble where enemies and their shots crawl.', monsterText: 'Its blows slow your cooldowns.' },
  // (BINDING, BIND above: the city's fifth, his pick of 21 Oct, its look the art chat's)
  binding: { id: 'binding', kind: 'shape', name: 'Binding', front: 'Binding', behind: 'of the Snare', attr: 'str', element: null, about: 'The word of the knot. What it holds stays held.', frontText: 'Holds the enemies it hits in place.', behindText: 'Leaves a snare for the next enemy to cross.', monsterText: 'Its blows root you to the spot.' },
  // (THE LAST WORDS, PIERCE to MIRRORING above: his seven of 8 Nov 2026, found from floor 16 down; their looks the art chat's, to come)
  piercing: { id: 'piercing', kind: 'shape', name: 'Piercing', front: 'Piercing', behind: 'of the Lance', attr: 'dex', element: null, about: 'The word of the point. Nothing stands in its way.', frontText: 'Goes through everything in its path.', behindText: 'A lance of light strikes down its line a moment later.', monsterText: 'Its shots fly through walls to reach you.' },
  bleeding: { id: 'bleeding', kind: 'shape', name: 'Bleeding', front: 'Bleeding', behind: 'of Thorns', attr: 'str', element: null, about: 'The word of the open wound. It does not close.', frontText: 'Makes enemies bleed, worse while they move.', behindText: 'Leaves thorns that cut whatever walks through.', monsterText: 'Its blows make you bleed.' },
  reaping: { id: 'reaping', kind: 'shape', name: 'Reaping', front: 'Reaping', behind: 'of Spirits', attr: 'int', element: null, about: 'The word of the harvest. What falls is gathered in.', frontText: 'Kills leave a soul that takes time off your cooldowns.', behindText: 'Kills raise a spirit that fights for you for a while.', monsterText: 'Rises once after it dies.' },
  culling: { id: 'culling', kind: 'shape', name: 'Culling', front: 'Culling', behind: 'of the Reaper', attr: 'str', element: null, about: 'The word of the end. The weak are taken.', frontText: 'Enemies left nearly dead by its hit die outright.', behindText: 'Leaves a reaper\'s mark that culls the first weak enemy to cross it.', monsterText: 'Hits much harder when you are low.' },
  surging: { id: 'surging', kind: 'shape', name: 'Surging', front: 'Surging', behind: 'of the Surge', attr: 'int', element: null, about: 'The word of the swell. It gathers, then breaks.', frontText: 'Every third use releases a shockwave round you.', behindText: 'Your dodge releases a surge.', monsterText: 'Sends out a shockwave every few seconds.' },
  plundering: { id: 'plundering', kind: 'shape', name: 'Plundering', front: 'Plundering', behind: 'of Plunder', attr: 'dex', element: null, about: 'The word of the taking. What is theirs is yours.', frontText: 'Kills drop more gold, and sometimes an extra item.', behindText: 'Gold bursts from kills and flies to you.', monsterText: 'Each blow steals some of your gold, dropped when it dies.' },
  mirroring: { id: 'mirroring', kind: 'shape', name: 'Mirroring', front: 'Mirrored', behind: 'of Mirrors', attr: 'int', element: null, about: 'The word of the reflection. Two of you, where there was one.', frontText: 'A reflection of you makes the same attack beside you, weaker.', behindText: 'Leaves a mirror that repeats your next attack from where you stood.', monsterText: 'Sends part of the harm you do it back at you.' },
  // (HIS THREE NEW WORDS, 9 Nov 2026: LASTING above)
  lasting: { id: 'lasting', kind: 'shape', name: 'Lasting', front: 'Lasting', behind: 'of Ages', attr: 'int', element: null, about: 'The word of the long hour. What it makes, stays.', frontText: 'Everything it makes and gives lasts half again as long.', behindText: 'Everything it makes and gives lasts half again as long.', monsterText: 'Its poison, burning and chill last longer on you.' },
  fleeting: { id: 'fleeting', kind: 'shape', name: 'Fleeting', front: 'Fleeting', behind: 'of Moments', attr: 'dex', element: null, about: 'The word of the moment. All of it, sooner.', frontText: 'Everything it makes and gives is a third shorter, and does as much in that time.', behindText: 'Everything it makes and gives is a third shorter, and does as much in that time.', monsterText: 'Its poison and burning hurt you faster.' },
  vast: { id: 'vast', kind: 'shape', name: 'Vast', front: 'Vast', behind: 'of the Expanse', attr: 'str', element: null, about: 'The word of the wide. Broad, and lighter.', frontText: 'A much bigger area, a little less damage.', behindText: 'Each hit splashes onto the enemies near what it hits.', monsterText: 'Its attacks reach wider.' },
  poison: { id: 'poison', kind: 'damage', name: 'Poison', front: 'Poison', behind: 'of Venom', attr: 'dex', element: null, about: 'The word of venom. A slow death.', frontText: 'A weaker hit that poisons. Poison stacks.', behindText: 'Leaves a cloud of poison.', monsterText: 'Poisons you.' },
  // WORDMELDING (behind MELD, game/melds.ts): the melded words, each made at the wordsmith from two
  // damage words; what each does in front and behind is his page's "Wordsmith: Word Combinations",
  // his answers to it, and his picks of 13 Oct 2026, 12:36 (only damage words meld, so Volatile's
  // five are left out). A melded word does what both its words do, and a twist of its own. It takes
  // the one damage word's place on its side of an attack. Monsters never carry one.
  eruption: { id: 'eruption', kind: 'meld', of: MELD_OF.eruption, name: 'Eruption', front: 'Eruption', behind: 'of Eruption', attr: 'int', element: 'fire', about: 'Power and Flame, melded.', frontText: 'A heavy fire hit. The blast leaves a pool of molten ground.', behindText: 'Hits build heat. At full heat the next hit erupts.', monsterText: '' },
  avalanche: { id: 'avalanche', kind: 'meld', of: MELD_OF.avalanche, name: 'Avalanche', front: 'Avalanche', behind: 'of the Avalanche', attr: 'int', element: 'frost', about: 'Power and Frost, melded.', frontText: 'A heavy cold hit that shoves enemies back and freezes the ones it stops.', behindText: 'Every hit on a chilled enemy hits harder.', monsterText: '' },
  thunder: { id: 'thunder', kind: 'meld', of: MELD_OF.thunder, name: 'Thunder', front: 'Thunder', behind: 'of Thunder', attr: 'int', element: 'lightning', about: 'Power and Lightning, melded.', frontText: 'One big bolt instead of arcs. It stuns.', behindText: 'Every few hits, a thunderclap bursts around you.', monsterText: '' },
  blight: { id: 'blight', kind: 'meld', of: MELD_OF.blight, name: 'Blight', front: 'Blight', behind: 'of Blight', attr: 'dex', element: null, about: 'Power and Poison, melded.', frontText: "The hit is not weakened, and poison bites harder the lower the enemy's life.", behindText: 'Poisoned enemies take more damage from everything.', monsterText: '' },
  scald: { id: 'scald', kind: 'meld', of: MELD_OF.scald, name: 'Scald', front: 'Scald', behind: 'of Scalding', attr: 'int', element: 'fire', about: 'Flame and Frost, melded.', frontText: 'A burning enemy that gets chilled, or a chilled one set burning, cracks for a burst of damage.', behindText: 'Fire meeting ice on the ground bursts into steam that hurts and hides.', monsterText: '' },
  wildfire: { id: 'wildfire', kind: 'meld', of: MELD_OF.wildfire, name: 'Wildfire', front: 'Wildfire', behind: 'of Wildfire', attr: 'int', element: 'fire', about: 'Flame and Lightning, melded.', frontText: 'Burning jumps to nearby enemies the way lightning arcs.', behindText: 'The burning ground throws sparks at enemies near it.', monsterText: '' },
  fumes: { id: 'fumes', kind: 'meld', of: MELD_OF.fumes, name: 'Fumes', front: 'Fuming', behind: 'of Fumes', attr: 'int', element: 'fire', about: 'Flame and Poison, melded.', frontText: 'Burning poisoned enemies give off a toxic cloud.', behindText: 'The poison cloud explodes when anything burning enters it.', monsterText: '' },
  hailstorm: { id: 'hailstorm', kind: 'meld', of: MELD_OF.hailstorm, name: 'Hailstorm', front: 'Hailstorm', behind: 'of the Hailstorm', attr: 'int', element: 'frost', about: 'Frost and Lightning, melded.', frontText: 'Arcs chill everything they touch. Frozen enemies pass arcs on further.', behindText: 'A storm of ice that slows and strikes.', monsterText: '' },
  frostbite: { id: 'frostbite', kind: 'meld', of: MELD_OF.frostbite, name: 'Frostbite', front: 'Frostbite', behind: 'of Frostbite', attr: 'int', element: 'frost', about: 'Frost and Poison, melded.', frontText: 'Chilled enemies lose life over time, and frozen ones twice as fast.', behindText: 'The ice on the ground poisons what crosses it.', monsterText: '' },
  contagion: { id: 'contagion', kind: 'meld', of: MELD_OF.contagion, name: 'Contagion', front: 'Contagious', behind: 'of Contagion', attr: 'int', element: 'lightning', about: 'Lightning and Poison, melded.', frontText: 'Every enemy an arc touches is poisoned.', behindText: 'The poison cloud shocks whatever stands in it.', monsterText: '' },
  // VOLATILE'S MELDS (behind VOLT_MELDS, off, game/melds.ts): a damage word and Volatile, his page's five left out on 13 Oct 2026;
  // put in at his word of 21 Oct 2026, 19:29 Pacific, “Can you also add the volatile melds”. What each does is his page's.
  demolition: { id: 'demolition', kind: 'meld', of: MELD_OF.demolition, name: 'Demolition', front: 'Demolition', behind: 'of Demolition', attr: 'str', element: null, about: 'Power and Volatile, melded.', frontText: 'Bigger explosions. Elites and bosses also explode once, at half life.', behindText: 'One huge rune, slow to go off.', monsterText: '' },
  powderkeg: { id: 'powderkeg', kind: 'meld', of: MELD_OF.powderkeg, name: 'Powderkeg', front: 'Powderkeg', behind: 'of the Powderkeg', attr: 'int', element: 'fire', about: 'Flame and Volatile, melded.', frontText: 'Burning enemies explode when killed, and the blast sets others burning.', behindText: 'The rune leaves burning ground when it goes off.', monsterText: '' },
  shatter: { id: 'shatter', kind: 'meld', of: MELD_OF.shatter, name: 'Shatter', front: 'Shatter', behind: 'of Shattering', attr: 'int', element: 'frost', about: 'Frost and Volatile, melded.', frontText: 'Frozen enemies burst into shards that hit those around them.', behindText: 'The rune freezes what is near, then bursts.', monsterText: '' },
  chainreaction: { id: 'chainreaction', kind: 'meld', of: MELD_OF.chainreaction, name: 'Chain Reaction', front: 'Chain Reaction', behind: 'of Chain Reaction', attr: 'int', element: 'lightning', about: 'Lightning and Volatile, melded.', frontText: 'An exploding enemy sends arcs to the nearest enemies. Those it kills explode too.', behindText: 'Runes are linked. One going off sets off the rest.', monsterText: '' },
  rupture: { id: 'rupture', kind: 'meld', of: MELD_OF.rupture, name: 'Rupture', front: 'Rupture', behind: 'of Rupture', attr: 'dex', element: null, about: 'Poison and Volatile, melded.', frontText: 'Poisoned enemies burst when killed, splashing their poison on those around.', behindText: 'The rune bursts into a poison cloud.', monsterText: '' },
  // THE EIGHT MELDS ACROSS THE GROUPS (behind MELDS8, game/melds8.ts): his picks of 8 Nov 2026 of the draft offered him. Each a
  // damage word's place on its side, doing the work of its two words and a twist of its own.
  siphon: { id: 'siphon', kind: 'meld', of: MELD_OF.siphon, name: 'Siphon', front: 'Siphon', behind: 'of Siphoning', attr: 'dex', element: null, about: 'Leech and Poison, melded.', frontText: 'Your poison heals you while it eats them.', behindText: 'Your poison heals you a little.', monsterText: '' },
  cauterize: { id: 'cauterize', kind: 'meld', of: MELD_OF.cauterize, name: 'Cauterize', front: 'Cauterizing', behind: 'of Cautery', attr: 'int', element: 'fire', about: 'Leech and Flame, melded.', frontText: 'Killing a burning enemy heals you a chunk.', behindText: 'Killing a burning enemy heals you a little.', monsterText: '' },
  forking: { id: 'forking', kind: 'meld', of: MELD_OF.forking, name: 'Forking', front: 'Forking', behind: 'of Forks', attr: 'dex', element: 'lightning', about: 'Twin and Lightning, melded.', frontText: 'Every hit arcs to a second enemy nearby.', behindText: 'Every hit arcs to a second enemy nearby, weaker.', monsterText: '' },
  shiver: { id: 'shiver', kind: 'meld', of: MELD_OF.shiver, name: 'Shiver', front: 'Shivering', behind: 'of Shivers', attr: 'dex', element: 'frost', about: 'Precise and Frost, melded.', frontText: 'Critical hits freeze the target for a moment.', behindText: 'Critical hits freeze the target for an instant.', monsterText: '' },
  sunder: { id: 'sunder', kind: 'meld', of: MELD_OF.sunder, name: 'Sunder', front: 'Sundering', behind: 'of Sundering', attr: 'str', element: null, about: 'Heavy and Power, melded.', frontText: 'Stunned enemies take extra damage.', behindText: 'Stunned enemies take a little extra damage.', monsterText: '' },
  fervor: { id: 'fervor', kind: 'meld', of: MELD_OF.fervor, name: 'Fervor', front: 'Fervent', behind: 'of Fervor', attr: 'str', element: 'fire', about: 'Frenzied and Flame, melded.', frontText: 'Each kill makes you attack faster and burn hotter for a few seconds.', behindText: 'Each kill quickens you and your fire a little.', monsterText: '' },
  rimeward: { id: 'rimeward', kind: 'meld', of: MELD_OF.rimeward, name: 'Rime Ward', front: 'Rime', behind: 'of the Rime Ward', attr: 'str', element: 'frost', about: 'Guarding and Frost, melded.', frontText: 'Blocking a hit chills the attacker.', behindText: 'Blocking a hit chills the attacker a little.', monsterText: '' },
  implode: { id: 'implode', kind: 'meld', of: MELD_OF.implode, name: 'Implode', front: 'Imploding', behind: 'of Implosion', attr: 'int', element: null, about: 'Pulling and Volatile, melded.', frontText: 'Drags enemies together, then the spot bursts.', behindText: 'Drags enemies together a little, then a small burst.', monsterText: '' },
  // (RANK II, behind RANK2: each a damage word at its second rank, two of it melded at the wordsmith; it reads as
  // its word in an attack's name, and its rune stone and its own name carry the rank)
  power2: { id: 'power2', kind: 'rank', name: 'Power II', front: 'Power', behind: 'of Power', attr: 'str', element: null, about: 'Two Power, melded: Power at rank II.', frontText: 'As Power, half as strong again.', behindText: 'As of Power, half as strong again.', monsterText: '' },
  fire2: { id: 'fire2', kind: 'rank', name: 'Flame II', front: 'Flame', behind: 'of Flame', attr: 'int', element: 'fire', about: 'Two Flame, melded: Flame at rank II.', frontText: 'As Flame, half as strong again.', behindText: 'As of Flame, half as strong again.', monsterText: '' },
  frost2: { id: 'frost2', kind: 'rank', name: 'Frost II', front: 'Frost', behind: 'of Frost', attr: 'int', element: 'frost', about: 'Two Frost, melded: Frost at rank II.', frontText: 'As Frost, half as strong again.', behindText: 'As of Frost, half as strong again.', monsterText: '' },
  lightning2: { id: 'lightning2', kind: 'rank', name: 'Lightning II', front: 'Lightning', behind: 'of Lightning', attr: 'int', element: 'lightning', about: 'Two Lightning, melded: Lightning at rank II.', frontText: 'As Lightning, half as strong again.', behindText: 'As of Lightning, half as strong again.', monsterText: '' },
  poison2: { id: 'poison2', kind: 'rank', name: 'Poison II', front: 'Poison', behind: 'of Venom', attr: 'dex', element: null, about: 'Two Poison, melded: Poison at rank II.', frontText: 'As Poison, half as strong again.', behindText: 'As of Venom, half as strong again.', monsterText: '' },
};

/**
 * THE WORDS' ATTRIBUTES, EVENED. The owner, 17 Oct 2026: asked whether the four Power melds should grow with Strength and
 * fire, frost and lightning on the warrior's sword attacks too, 13:05: "Yes for the words.  How many does that leave for
 * the other classes?  Is it an evenish split between the attributes?"; shown that it left the ranger short and offered the
 * split below, 13:22: "Yeah that’s a good split". So, `on`: each melded word grows with `melds`' attribute, both its words
 * in it (Power's melds Strength, Poison's other three Dexterity, the rest Intelligence: 4, 3 and 3); fire, frost and
 * lightning set alone grow with the ability's own (the weapon's: a sword Strength, a bow Dexterity, a staff or a wand
 * Intelligence; on the evasive move, the class's); every other word as WORDS has it. All 23: Strength 9, Dexterity 7,
 * Intelligence 7. Off: every word grows with its own, as before.
 */
export const ATTR_SPLIT: { on: boolean; melds: Readonly<Record<MeldId, Attr>>; byWeapon: readonly WordId[] } = {
  on: true,
  melds: { eruption: 'str', avalanche: 'str', thunder: 'str', blight: 'str', fumes: 'dex', frostbite: 'dex', contagion: 'dex', scald: 'int', wildfire: 'int', hailstorm: 'int',
    // (Volatile's five, by the same rule: Power's Strength, Poison's Dexterity, the rest Intelligence)
    demolition: 'str', rupture: 'dex', powderkeg: 'int', shatter: 'int', chainreaction: 'int',
    // (the eight across the groups, each its own word's attribute)
    siphon: 'dex', cauterize: 'int', forking: 'dex', shiver: 'dex', sunder: 'str', fervor: 'str', rimeward: 'str', implode: 'int' },
  // (FLAME, FROST AND LIGHTNING by their own, Intelligence, whoever sets them: his pick, 27 Dec 2026, “Always Intelligence”; till then these three stood here)
  byWeapon: [],
};

/** The attribute a word grows with; null: the ability's own (ATTR_SPLIT's fire, frost and lightning). */
export function wordAttr(w: WordId): Attr | null {
  if (!ATTR_SPLIT.on) return WORDS[w].attr;
  if (ATTR_SPLIT.byWeapon.includes(w)) return null;
  return (ATTR_SPLIT.melds as Readonly<Record<string, Attr>>)[w] ?? WORDS[w].attr;
}

/** What a word's card says it grows with. */
export function growsWith(w: WordId): string {
  const a = wordAttr(w);
  return a ? `grows with ${ATTR_NAME[a]}` : "grows with your weapon's attribute";
}

// ---------------------------------------------------------------------------------------------
// Monsters. Numbers are for dungeon 1; scaleLife / scaleDmg grow them with depth.

export interface MonsterDef {
  kind: MonsterKind;
  name: string;
  life: number;
  dmgMin: number;
  dmgMax: number;
  /** Tiles per second. */
  speed: number;
  /** Body radius in tiles. */
  radius: number;
  /** How close it must be to attack (melee), or how far it can shoot (ranged). */
  range: number;
  /** Seconds of warning before the attack lands. */
  windup: number;
  /** Seconds between attacks. */
  cooldown: number;
  xp: number;
  ranged: boolean;
  projSpeed: number;
  /**
   * A ranged monster comes this near a hero it can see and no nearer: there it stands, and shoots
   * (0 for the others). IT DOES NOT BACK AWAY, however near the hero comes. Until Version 18.5 it
   * did, from a hero nearer than its `keepMin` (4.5 tiles for the Bone Archer, 4 for the Cultist).
   * The owner, 7 Oct 2026, 19:13: "I need the ranged enemies to not run away from you".
   */
  keepMax: number;
  element: Element;
  /** Radius of a telegraphed ground attack, or 0 for an ordinary hit. */
  aoe: number;
  /** First dungeon it appears in, and how common it is in a pack. */
  minDepth: number;
  weight: number;
  /** MONSTER SIZES (below): how big it is, which says how many come in a pack of it. */
  size: MonsterSize;
}

export const MONSTERS: Record<MonsterKind, MonsterDef> = {
  skeleton: { kind: 'skeleton', name: 'Skeleton', life: 22, dmgMin: 5, dmgMax: 8, speed: 3.0, radius: 0.32, range: 1.25, windup: 0.4, cooldown: 1.2, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 1, weight: 5, size: 'small' },
  archer: { kind: 'archer', name: 'Bone Archer', life: 16, dmgMin: 4, dmgMax: 7, speed: 2.8, radius: 0.32, range: 8, windup: 0.55, cooldown: 2.0, xp: 7, ranged: true, projSpeed: 10, keepMax: 7, element: 'phys', aoe: 0, minDepth: 1, weight: 2, size: 'small' },
  cultist: { kind: 'cultist', name: 'Cultist', life: 18, dmgMin: 6, dmgMax: 10, speed: 2.6, radius: 0.32, range: 7.5, windup: 0.75, cooldown: 2.7, xp: 8, ranged: true, projSpeed: 6.5, keepMax: 6.5, element: 'fire', aoe: 0, minDepth: 2, weight: 2, size: 'small' },
  bat: { kind: 'bat', name: 'Cave Bat', life: 9, dmgMin: 3, dmgMax: 5, speed: 4.8, radius: 0.26, range: 0.95, windup: 0.22, cooldown: 1.0, xp: 4, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 1, weight: 3, size: 'tiny' },
  // (THE BRUTE: 49 of life since Version 18.7; 70 until then. The owner, 7 Oct 2026, of guardians, which are brutes, 19:35:
  // "just big damage sponges and could use at least a 30% reduction in HP"; and of elite brutes, 21:10: "yes, every
  // interation of that mob type". So every kind of brute, plain, elite and guardian, has 30% less life than it had.)
  brute: { kind: 'brute', name: 'Brute', life: 49, dmgMin: 14, dmgMax: 20, speed: 2.2, radius: 0.55, range: 1.7, windup: 0.85, cooldown: 2.3, xp: 18, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 1.7, minDepth: 3, weight: 1, size: 'medium' },
  warden: { kind: 'warden', name: 'Warden', life: 420, dmgMin: 18, dmgMax: 26, speed: 2.5, radius: 0.8, range: 2.6, windup: 0.95, cooldown: 2.4, xp: 150, ranged: false, projSpeed: 8, keepMax: 0, element: 'phys', aoe: 2.4, minDepth: 99, weight: 0, size: 'boss' },
  // THE NEW MONSTERS (Version 19.9; NEW_MONSTERS, below): in no dungeon while it is off. Their blows land
  // when their pictures' do (`windup`: art/new_mobs3.ts SHADE_HIT, BW_HIT, GOLEM_SWING_HIT, CHAMPION_HIT).
  // THE SHADE, small: light and quick, fun to smash; its one attack, the rake.
  shade: { kind: 'shade', name: 'Shade', life: 14, dmgMin: 4, dmgMax: 7, speed: 3.4, radius: 0.3, range: 1.1, windup: 0.5, cooldown: 1.3, xp: 5, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 2, weight: 2, size: 'small' },
  // THE BONEWARD, medium: plodding, behind its shield; its thrust, and its spear thrown from afar (SPEAR).
  boneward: { kind: 'boneward', name: 'Boneward', life: 40, dmgMin: 9, dmgMax: 13, speed: 1.5, radius: 0.4, range: 1.6, windup: 0.7, cooldown: 2.0, xp: 14, ranged: false, projSpeed: 7, keepMax: 0, element: 'phys', aoe: 0, minDepth: 3, weight: 1.5, size: 'medium' },
  // THE OSSUARY GOLEM, large: slow and menacing; its club swing, and the skulls it hurls (SKULL).
  golem: { kind: 'golem', name: 'Ossuary Golem', life: 100, dmgMin: 16, dmgMax: 24, speed: 1.3, radius: 0.68, range: 1.8, windup: 0.6, cooldown: 2.4, xp: 30, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 4, weight: 0.8, size: 'large' },
  // THE SKELETON CHAMPION: never a pack of his own (no weight): a yellow pack of skeletons' leader, with a
  // skeleton's life (three times it, as a leader) and his cleave and his rallying cry (RALLY).
  champion: { kind: 'champion', name: 'Skeleton Champion', life: 22, dmgMin: 6, dmgMax: 9, speed: 1.6, radius: 0.34, range: 1.5, windup: 0.8, cooldown: 2.0, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // THE OTHER LEADERS (the art chat's mockup/more-leaders, his yes by 15:17, 15:34 and 15:46), each with
  // the life and blows of those he leads (three times the life, as a leader) and a move of his own.
  // THE BONE MARKSMAN, leader of bone archers: a head taller, still and patient; his shot (art/new_mobs3.ts
  // MK_SHOT_HIT) and his great shot (AIM).
  marksman: { kind: 'marksman', name: 'Bone Marksman', life: 16, dmgMin: 4, dmgMax: 7, speed: 1.8, radius: 0.34, range: 9, windup: 0.7, cooldown: 2.2, xp: 7, ranged: true, projSpeed: 10, keepMax: 8, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // THE HIGH PRIEST, leader of cultists: their size, a slow procession (art/monster_cultist.ts
  // PROCESSION_FPS, 9 frames a second to their 14); their fire bolt, and his censer (SMOKE).
  priest: { kind: 'priest', name: 'High Priest', life: 18, dmgMin: 6, dmgMax: 10, speed: 1.7, radius: 0.32, range: 7.5, windup: 0.75, cooldown: 2.7, xp: 8, ranged: true, projSpeed: 6.5, keepMax: 6.5, element: 'fire', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // THE TROLL CHIEFTAIN, leader of green trolls: bigger than the red troll; his trolls' swing and slam, a
  // fifth slower (his pictures, in art/monster_brute.ts), heavier; no bellow, by his word.
  chieftain: { kind: 'chieftain', name: 'Troll Bannerman', life: 49, dmgMin: 14, dmgMax: 20, speed: 1.6, radius: 0.62, range: 1.9, windup: 1.03, cooldown: 2.8, xp: 18, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 1.9, minDepth: 99, weight: 0, size: 'medium' },
  // THE FIRST FIVE FLOORS (game/bosses.ts; the art chat's art/bosses3.ts, art/fleshmancer.ts, art/cultists.ts).
  // THE BOSSES OF FLOORS 2 TO 5, each in no pack (no weight): what each does is game/bosses.ts BOSS_ACTS,
  // and these are his body and his blows' weight. Their paces are their pictures' own (HEADSMAN_PACE,
  // CHAINED_PACE, AMALGAM_PACE, the Fleshmancer's): slow, with blows that reach far.
  headsman: { kind: 'headsman', name: 'Headsman', life: 440, dmgMin: 20, dmgMax: 28, speed: 0.8, radius: 0.7, range: 2.9, windup: 0.9, cooldown: 2.2, xp: 190, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  chained: { kind: 'chained', name: 'Chained One', life: 450, dmgMin: 18, dmgMax: 25, speed: 1.1, radius: 0.7, range: 2.6, windup: 0.86, cooldown: 2.0, xp: 230, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  amalgam: { kind: 'amalgam', name: 'Ossuary Amalgamation', life: 470, dmgMin: 19, dmgMax: 27, speed: 0.8, radius: 1.1, range: 2.2, windup: 0.82, cooldown: 2.0, xp: 270, ranged: false, projSpeed: 4, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (THE BONE BEAST: a piece of the amalgamation broken off it; quick, and it bites. Never in a pack.)
  // (THE AMALGAMATION DONE THE ACTION WAY, AM_ACTION: its bone mites, out of its rain's skulls: dead in one blow, quick, many;
  // crumbling MITE.life after they began forming; nothing to take from them. Their bite at their pictures' snap, 0.467 s, its
  // reach theirs, 0.75 tiles before them; their skitter's pace, 3.2: art/amalgam_mites.ts MITE)
  mite: { kind: 'mite', name: 'Bone Mite', life: 1, dmgMin: 2, dmgMax: 4, speed: 3.2, radius: 0.2, range: 0.87, windup: 14 / 30, cooldown: 0.8, xp: 0, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'tiny' },
  beast: { kind: 'beast', name: 'Bone Beast', life: 24, dmgMin: 7, dmgMax: 11, speed: 2.6, radius: 0.36, range: 1.0, windup: 0.62, cooldown: 1.5, xp: 4, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // (THE FLESHMANCER, the Crypt's lair boss: human-sized, a caster; his fire is the enemy's, and burns)
  fleshmancer: { kind: 'fleshmancer', name: 'Fleshmancer', life: 330, dmgMin: 17, dmgMax: 24, speed: 1.0, radius: 0.42, range: 6, windup: 0.8, cooldown: 1.6, xp: 320, ranged: false, projSpeed: 9, keepMax: 0, element: 'fire', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // THE CULT'S TWO FIGHTERS (his word of 11 Oct, 14:57: "They start showing up in floor 4, then all over
  // floor 5"). THE DAGGER CULTIST, small: he runs at you and plunges his dagger (his blow lands when his
  // picture's does, art/cultists.ts KNIFE_BLOW.hit); how many packs are his is `cultWeight`, below.
  dagger: { kind: 'dagger', name: 'Dagger Cultist', life: 17, dmgMin: 6, dmgMax: 9, speed: 2.6, radius: 0.3, range: 1.1, windup: 19 / 30, cooldown: 1.6, xp: 8, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 4, weight: 2.5, size: 'small' },
  // THE MINI FLESHMANCER, "elite": never a pack of his own: a yellow pack of dagger cultists' leader
  // (LEADERS), with their life (three times it, as a leader); his fire and his call are game/bosses.ts.
  minifm: { kind: 'minifm', name: 'Mini Fleshmancer', life: 17, dmgMin: 7, dmgMax: 10, speed: 1.6, radius: 0.34, range: 2.2, windup: 17 / 30, cooldown: 2.4, xp: 12, ranged: false, projSpeed: 0, keepMax: 0, element: 'fire', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // ACT 1, THE DESCENT (game/act1.ts; game/act1_mobs.ts says who is on which floor, and in what packs; the
  // art chat's pictures, each with his yes). Never in a pack of the Crypt's (no weight): each floor of the
  // descent draws its own. Their blows land when their pictures' do (`windup`: the art's own times), and
  // they go at the paces their walks were painted for. Small ones one attack, medium two, by his rule.
  // THE CHANTER, small: a bolt of cursed words; nearby cultists take less harm while it lives. A caster as the
  // cultist is, a little frailer (the one to kill first) and worth a little more; what it does is game/act1_rules/chanter.ts.
  chanter: { kind: 'chanter', name: 'Chanter', life: 15, dmgMin: 5, dmgMax: 8, speed: 1.0, radius: 0.3, range: 7, windup: 19 / 30, cooldown: 2.6, xp: 9, ranged: true, projSpeed: 7, keepMax: 5, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // THE FIREPOT THROWER, small: lobs pots that leave burning ground (game/act1_rules/firepot.ts). A cultist's
  // life and blow; its fire is the enemy's, and burns.
  firepot: { kind: 'firepot', name: 'Firepot Thrower', life: 16, dmgMin: 7, dmgMax: 10, speed: 1.1, radius: 0.3, range: 7.5, windup: 27 / 30, cooldown: 3.2, xp: 8, ranged: true, projSpeed: 0, keepMax: 4.5, element: 'fire', aoe: 0.65, minDepth: 99, weight: 0, size: 'small' },
  // FLOOR 6, THE QUARRY: the quarry golem, medium (its hammer and its thrown chunk); the rubblings, tiny (a bite).
  // (the golem: of a brute's weight, slower, and a little broader, as broad as its blocks are drawn (between the
  // brute's and the Ossuary Golem's); what each does is game/act1_rules/qgolem.ts and rubbling.ts. A
  // rubbling: a bat's size of blow, a little frailer, for there are six to ten of them)
  qgolem: { kind: 'qgolem', name: 'Quarry Golem', life: 46, dmgMin: 12, dmgMax: 18, speed: 1.0, radius: 0.6, range: 2.0, windup: 0.95, cooldown: 2.3, xp: 16, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0.8, minDepth: 99, weight: 0, size: 'medium' },
  rubbling: { kind: 'rubbling', name: 'Rubbling', life: 7, dmgMin: 3, dmgMax: 5, speed: 2.0, radius: 0.22, range: 0.85, windup: 0.42, cooldown: 1.3, xp: 3, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'tiny' },
  // FLOOR 7, THE LEDGE ROAD: the vultures, small (they circle overhead, then dive: game/act1_rules/vulture.ts); the cliff
  // crawlers, medium (a swipe; a leap onto you that drags you toward the drop: game/act1_rules/crawler.ts).
  // (THE VULTURE: a skeleton's blow, a little less life, for it is struck only at the bottom of its dive; it is a
  // flier, its feet never on the floor, so it flies at a speed of its own, its wing beat as it is painted, a second)
  vulture: { kind: 'vulture', name: 'Vulture', life: 12, dmgMin: 5, dmgMax: 8, speed: 3.0, radius: 0.3, range: 0.77, windup: 0.7, cooldown: 2.2, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // (THE CRAWLER: about the Boneward's and the quarry golem's; at its walk's pace, CR_PACE)
  crawler: { kind: 'crawler', name: 'Cliff Crawler', life: 38, dmgMin: 10, dmgMax: 15, speed: 1.4, radius: 0.45, range: 1.75, windup: 0.38, cooldown: 1.8, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // FLOOR 8, ECHO CANYON: the canyon scorpions, medium (a pincer snap; a poison tail strike from range:
  // game/act1_rules/scorpion.ts); the dust devils, small (a lash that knocks you about, then they scatter: game/act1_rules/devil.ts).
  // (THE SCORPION: knee-high, fun to smash, a little less life than the crawler; at its scuttle's pace, SC_PACE)
  scorpion: { kind: 'scorpion', name: 'Canyon Scorpion', life: 34, dmgMin: 9, dmgMax: 14, speed: 2.0, radius: 0.42, range: 1.7, windup: 0.3, cooldown: 1.5, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // (THE DUST DEVIL: a shade's; thin; at the pace its dust trail is painted for, DD_PACE)
  devil: { kind: 'devil', name: 'Dust Devil', life: 14, dmgMin: 4, dmgMax: 7, speed: 2.4, radius: 0.28, range: 1.28, windup: 0.5, cooldown: 1.6, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // FLOOR 9, THE PINEWOOD: the twisted deer, medium (an antler gore; a rearing stomp); the fog wolves, small (a bite;
  // they circle to come at you from behind). Each at the pace its walk was painted for (game/act1_rules/deer.ts, wolf.ts):
  // the deer between the Boneward and the green troll, in life and in blow; the wolf a little more than a Shade.
  deer: { kind: 'deer', name: 'Twisted Deer', life: 44, dmgMin: 11, dmgMax: 16, speed: 1.8, radius: 0.45, range: 1.12, windup: 0.55, cooldown: 1.8, xp: 15, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  wolf: { kind: 'wolf', name: 'Fog Wolf', life: 15, dmgMin: 5, dmgMax: 8, speed: 3.0, radius: 0.3, range: 1.22, windup: 0.5, cooldown: 1.4, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // FLOOR 10, THE SUNKEN FEN: the Drowned, small (they rise and grab); the bog leeches, tiny (they latch on and drink); the eyespawn, medium (a lash; a gaze beam).
  // (game/act1_rules/drowned.ts, leech.ts, spawn.ts.) The Drowned slow, at their shamble's pace, so a little more life than
  // a cultist; the leeches less life than a bat and a lighter bite, for they go on drinking; the eyespawn a Boneward's
  // life, its blow a little harder.
  drowned: { kind: 'drowned', name: 'Drowned', life: 20, dmgMin: 6, dmgMax: 9, speed: 0.7, radius: 0.32, range: 1.06, windup: 20 / 30, cooldown: 2.0, xp: 7, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  leech: { kind: 'leech', name: 'Bog Leech', life: 7, dmgMin: 2, dmgMax: 4, speed: 2.4, radius: 0.22, range: 0.92, windup: 19 / 30, cooldown: 2.2, xp: 3, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'tiny' },
  spawn: { kind: 'spawn', name: 'Eyespawn', life: 40, dmgMin: 10, dmgMax: 14, speed: 1.1, radius: 0.48, range: 1.15, windup: 16 / 30, cooldown: 1.8, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // THE FIVE BOSSES OF THE DESCENT (game/act1_bosses.ts: what each does): the Unfinished, the Carrion Queen,
  // the Cantor, the Hollow Stag, and the Drowned Eye, the act's, a bigger event than the cult's lair boss.
  // (the Unfinished: a little more life than the amalgamation, floor 4's, and harder blows, slow and heavy; its pace its walk's, 0.9; its reach its fist slam's, its wind-up the slam's: game/act1_rules/unfinished.ts)
  unfinished: { kind: 'unfinished', name: 'The Unfinished', life: 480, dmgMin: 22, dmgMax: 30, speed: 0.9, radius: 1.0, range: 2.9, windup: 1.2, cooldown: 2.4, xp: 330, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (the Carrion Queen: about the Headsman's life and blows, and quick; her pace her hop's, 1.5; her reach her rake's, her wind-up its: game/act1_rules/queen.ts)
  queen: { kind: 'queen', name: 'The Carrion Queen', life: 420, dmgMin: 18, dmgMax: 26, speed: 1.5, radius: 0.9, range: 2.5, windup: 0.72, cooldown: 1.8, xp: 340, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (THE CANTOR: as the Headsman, slow and far-reaching; his pace his procession's, CANTOR_PACE; his blow his staff strike's, game/act1_rules/cantor.ts)
  cantor: { kind: 'cantor', name: 'The Cantor', life: 440, dmgMin: 19, dmgMax: 27, speed: 0.8, radius: 0.55, range: 3.1, windup: 1.0, cooldown: 2.2, xp: 350, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (THE HOLLOW STAG: elk-sized; its pace its stotting's, STAG_PACE; its blow its antler gore's, game/act1_rules/stag.ts)
  stag: { kind: 'stag', name: 'The Hollow Stag', life: 460, dmgMin: 20, dmgMax: 28, speed: 3.0, radius: 0.8, range: 2.3, windup: 0.8, cooldown: 1.9, xp: 360, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (THE DROWNED EYE, game/act1_rules/eye.ts: he never moves, `speed` 0, in the middle of his pool. `radius`: his body
  // reaches out over his pool's rim, so that a blade swung from the ring strikes him, and an arrow shot at him from it
  // too (the rim's stones, cut corner to corner, stop a shot up to 3.5 tiles from his middle: tests/act1_eye.test.ts).
  // His life, on floor 10 (a fifth floor's boss's, doubled: Game.spawn, `greater`), 600 x 4.6 x 2 = 5520: nearly three
  // times the Hollow Stag's on floor 9 (1932), for three phases of a long fight. His blows the Stag's, each move its own
  // share of them.)
  eye: { kind: 'eye', name: 'The Drowned Eye', life: 600, dmgMin: 20, dmgMax: 28, speed: 0, radius: 3.3, range: 9, windup: 0.8, cooldown: 2.0, xp: 900, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // ACT 2, THE HUSH (game/act1.ts ACT2; floors 11 to 15): the art chat's kinds (its notes, docs/mockups/act2_*/README.md,
  // each at the pace its walk is painted for; how far its blow reaches as its picture's). Their numbers here are the
  // planning chat's first picks, each beside its Act 1 likeness, and grow with the floor as every monster's do (Game.spawn).
  // What each does is game/act1_rules/<kind>.ts. None is drawn for a pack of the old floors (minDepth 99).
  // FLOOR 11, THE GATE WARD, and the city's own (his word, 18 Oct: "So some of the new enemies can be used throughout the next 10 levels"):
  // the Hushed townsfolk, small (the lunge and grab: as the Drowned); the Hushed watch, medium (the halberd sweep, about two tiles
  // before them: as the quarry golem); the Silent Order's scribes, small and from afar (the ink flick: as the chanter); the mute
  // watch hounds, small and quick (the pounce: as the fog wolf). (ACT 2, THE HUSH, 19 Oct, as the four were built: their reaches,
  // the scribes' wind-up, how far off they stand and how wide their ink lands, as their rules have them: game/act1_rules/hushed.ts,
  // watch.ts, scribe.ts, hound.ts.)
  hushed: { kind: 'hushed', name: 'Hushed', life: 20, dmgMin: 6, dmgMax: 9, speed: 0.9, radius: 0.3, range: 1.05, windup: 0.6, cooldown: 1.9, xp: 7, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  watch: { kind: 'watch', name: 'Hushed Watchman', life: 46, dmgMin: 12, dmgMax: 18, speed: 0.8, radius: 0.45, range: 2.3, windup: 0.8, cooldown: 2.3, xp: 16, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  scribe: { kind: 'scribe', name: 'Silent Scribe', life: 15, dmgMin: 5, dmgMax: 8, speed: 1.0, radius: 0.3, range: 6.5, windup: 19 / 30, cooldown: 2.6, xp: 9, ranged: true, projSpeed: 0, keepMax: 4.5, element: 'phys', aoe: 0.62, minDepth: 99, weight: 0, size: 'small' },
  hound: { kind: 'hound', name: 'Mute Hound', life: 15, dmgMin: 5, dmgMax: 8, speed: 2.4, radius: 0.3, range: 1.15, windup: 0.6, cooldown: 1.4, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // FLOOR 12, THE UNDERCITY: the King's rats, tiny (a bite: as the rubbling); the Order's dredgers, medium (the hook: as the cliff crawler).
  rat: { kind: 'rat', name: "King's Rat", life: 7, dmgMin: 3, dmgMax: 5, speed: 2.8, radius: 0.22, range: 1.45, windup: 0.5, cooldown: 1.3, xp: 3, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'tiny' }, // (ACT 2, THE HUSH: its scurry's pace, RAT_PACE, so its feet do not slide; its leap and bite's reach and moment: game/act1_rules/rat.ts)
  dredger: { kind: 'dredger', name: 'Dredger', life: 40, dmgMin: 10, dmgMax: 15, speed: 0.85, radius: 0.42, range: 2.5, windup: 22 / 30, cooldown: 2.0, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' }, // (ACT 2, THE HUSH: their wade's pace, DR_PACE; their hook's reach and its thrust's moment: game/act1_rules/dredger.ts)
  // FLOOR 13, THE MILLRACE: the Hushed working the fields, small (the sickle: as the townsfolk); the Order's carters, medium (the lash: as the crawler, a longer reach).
  // (as built, game/act1_rules/fieldhand.ts and carter.ts: each wind-up the moment its picture's blow lands, FH_SLASH.hit and
  // CT_WHIP.hit; each reach its picture's, the sickle about 1.1 tiles, the lash 2.65; the carters at their trudge's pace, CT_PACE.
  // A fieldhand is a reaper or a gleaner, its name with it: "Hushed Gleaner")
  fieldhand: { kind: 'fieldhand', name: 'Hushed Reaper', life: 20, dmgMin: 6, dmgMax: 9, speed: 0.9, radius: 0.3, range: 1.3, windup: 17 / 30, cooldown: 1.9, xp: 7, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  carter: { kind: 'carter', name: 'Night Carter', life: 40, dmgMin: 10, dmgMax: 15, speed: 0.85, radius: 0.42, range: 2.65, windup: 25 / 30, cooldown: 2.1, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // FLOOR 14, THE HOUSE OF QUIET: the Hushed patients, small (as the townsfolk); the orderlies, medium (as the watch, a shorter reach).
  // (ACT 2, THE HUSH, floor 14's helper: each at the pace its walk is painted for, PT_PACE and OD_PACE 0.8, its feet not sliding; its
  // wind-up its blow's moment, the scream's 21/30 and the mallet's 25/30; its reach the scream's front's, SCREAM_REACH, and the mallet's
  // head in the floor, about 1.4 tiles: game/act1_rules/patient.ts, orderly.ts)
  patient: { kind: 'patient', name: 'Hushed Patient', life: 18, dmgMin: 6, dmgMax: 9, speed: 0.8, radius: 0.3, range: 1.8, windup: 0.7, cooldown: 1.9, xp: 7, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  orderly: { kind: 'orderly', name: 'Orderly', life: 46, dmgMin: 12, dmgMax: 18, speed: 0.8, radius: 0.45, range: 1.6, windup: 25 / 30, cooldown: 2.2, xp: 16, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // FLOOR 15, THE GREAT LIBRARY: the inklings, small (the ink lash; they melt and rise: as the fog wolf, slower); the Bookwardens, medium (the tome slam, about two tiles before them).
  inkling: { kind: 'inkling', name: 'Inkling', life: 14, dmgMin: 5, dmgMax: 8, speed: 1.3, radius: 0.28, range: 0.95, windup: 0.6, cooldown: 1.6, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  bookwarden: { kind: 'bookwarden', name: 'Keeper of the Heads', life: 48, dmgMin: 12, dmgMax: 18, speed: 0.85, radius: 0.45, range: 2.2, windup: 0.9, cooldown: 2.4, xp: 16, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0.8, minDepth: 99, weight: 0, size: 'medium' },
  // THE FIVE BOSSES OF THE HUSH (his doc "Wordsmith Act 2: The Hush"): the Crier (his "smaller, quick moving, no frills fight": his
  // march's pace, CR_PACE 1.7), the Rat King, the Palimpsest, the Physician, and the Censor, the lair boss (a fifth floor's, doubled as
  // the Eye is: Game.spawn, `greater`). As the descent's bosses, a little more.
  crier: { kind: 'crier', name: 'The Crier', life: 460, dmgMin: 20, dmgMax: 28, speed: 1.7, radius: 0.6, range: 2.2, windup: 0.72, cooldown: 1.9, xp: 380, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  ratking: { kind: 'ratking', name: 'The Rat King', life: 460, dmgMin: 19, dmgMax: 27, speed: 1.2, radius: 1.45, range: 2.5, windup: 0.66, cooldown: 1.8, xp: 390, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' }, // (ACT 2, THE HUSH: his bite's reach, the front rats' jaws: game/act1_rules/ratking.ts; his radius his heap's, about a tile and a half, so none stands among his outer rats)
  palimpsest: { kind: 'palimpsest', name: 'The Palimpsest', life: 520, dmgMin: 22, dmgMax: 30, speed: 0.8, radius: 0.9, range: 2.6, windup: 0.9, cooldown: 2.3, xp: 400, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  physician: { kind: 'physician', name: 'The Physician', life: 460, dmgMin: 20, dmgMax: 28, speed: 1.0, radius: 0.5, range: 2.2, windup: 0.6, cooldown: 1.9, xp: 410, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // FLOOR 13'S DOUBLE BOSS in place of the Palimpsest (his “I’d like a double boss”, 20 Oct): the Scraper, the floor's boss, and the
  // Quill beside it (game/act1_rules/pair.ts). Their lives between them a little more than the Palimpsest's, the Quill's the less:
  // it heals the Scraper. Each's radius its body's: the Scraper's four tiles from its claws to its tail fan, the Quill's slender.
  scraper: { kind: 'scraper', name: 'The Scraper', life: 340, dmgMin: 22, dmgMax: 30, speed: 1.0, radius: 1.1, range: 3.6, windup: 0.5, cooldown: 2.0, xp: 260, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (the Quill quick, his word of 21 Oct 2026: “a heron should be quick”: twice the pace its wade was painted for, game/act1_rules/pair.ts)
  quill: { kind: 'quill', name: 'The Quill', life: 250, dmgMin: 18, dmgMax: 26, speed: 2.2, radius: 0.55, range: 2.6, windup: 0.6, cooldown: 2.0, xp: 200, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // ACT 2, PART TWO, THE HIGH CITY (game/act1.ts HIGH_CITY): floor 16's, the main chat's first picks beside the Hush's likenesses
  // (the swans as the city's hounds, small and in flocks; the gardeners and grooms as the Hushed, faster: the art's rush,
  // PH_PACE; the palace guard as the watch, a head taller; the Princess as the Censor, fast: her glide, PR_PACE). Their moves'
  // moments and reaches are the art chat's (docs/mockups/swan_gardens/README.md); their rules game/act1_rules/<kind>.ts.
  // (THE HIGH CITY, FLOOR 16: THE FOUR KINDS, as built: each at the pace its walk is painted for, SWAN_PACE, PH_PACE, GD_PACE, its
  // feet not sliding; each wind-up its blow's moment, SWAN_BITE.hit, PH_BLOW.hit, GD_THRUST.hit; each `range` how far off its
  // basic blow is made from, its rules' `far`: the swan's bite, the gardener's shears, the groom's fork, the partisan's thrust)
  swan: { kind: 'swan', name: 'Wild Swan', life: 14, dmgMin: 5, dmgMax: 8, speed: 1.4, radius: 0.3, range: 1.4, windup: 0.5, cooldown: 1.4, xp: 6, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  gardener: { kind: 'gardener', name: 'Hushed Gardener', life: 22, dmgMin: 7, dmgMax: 10, speed: 1.6, radius: 0.3, range: 1.5, windup: 18 / 30, cooldown: 1.9, xp: 8, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  groom: { kind: 'groom', name: 'Hushed Groom', life: 22, dmgMin: 7, dmgMax: 10, speed: 1.6, radius: 0.3, range: 1.9, windup: 18 / 30, cooldown: 1.9, xp: 8, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  pguard: { kind: 'pguard', name: 'Palace Guard', life: 52, dmgMin: 13, dmgMax: 19, speed: 0.8, radius: 0.45, range: 2.7, windup: 20 / 30, cooldown: 2.3, xp: 18, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  princess: { kind: 'princess', name: 'The Princess', life: 640, dmgMin: 22, dmgMax: 31, speed: 4.0, radius: 0.6, range: 2.4, windup: 0.8, cooldown: 2.0, xp: 1000, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (floor 17, the Masque: the main chat's first picks, a floor up from 16's; their paces the art chat's: the dancers' whirl
  // DN_PACE 3.4, the footmen's march FM_PACE 2.8, the Order's run ORDER_PACE 5.5, the Prince's dance-step PC_PACE 4.5)
  footman: { kind: 'footman', name: 'Footman', life: 56, dmgMin: 14, dmgMax: 20, speed: 2.8, radius: 0.42, range: 1.9, windup: 0.7, cooldown: 2.3, xp: 19, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  dancer: { kind: 'dancer', name: 'Masked Dancer', life: 23, dmgMin: 7, dmgMax: 11, speed: 3.4, radius: 0.3, range: 1.3, windup: 0.5, cooldown: 1.9, xp: 8, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  order: { kind: 'order', name: 'The Silent Order', life: 34, dmgMin: 10, dmgMax: 15, speed: 5.5, radius: 0.32, range: 1.6, windup: 0.6, cooldown: 2.1, xp: 14, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  prince: { kind: 'prince', name: 'The Prince', life: 660, dmgMin: 23, dmgMax: 32, speed: 4.5, radius: 0.6, range: 2.6, windup: 0.6, cooldown: 1.8, xp: 1050, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (floor 18, the Glass Gallery: the main chat's first picks, a floor up from 17's; the Queen's glide QN_PACE 2.0, slower than
  // the hero walks (her brief: “Cold and slow, then sudden”); a reflection as quick as the hero it copies)
  lady: { kind: 'lady', name: 'Lady-in-Waiting', life: 25, dmgMin: 8, dmgMax: 12, speed: 3.0, radius: 0.3, range: 1.4, windup: 0.6, cooldown: 2.0, xp: 9, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  qguard: { kind: 'qguard', name: "Queen's Guard", life: 60, dmgMin: 15, dmgMax: 21, speed: 2.6, radius: 0.42, range: 1.9, windup: 0.7, cooldown: 2.3, xp: 21, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  reflection: { kind: 'reflection', name: 'Your Reflection', life: 40, dmgMin: 12, dmgMax: 17, speed: 4.0, radius: 0.32, range: 1.6, windup: 0.5, cooldown: 2.0, xp: 15, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  gqueen: { kind: 'gqueen', name: 'The Queen', life: 680, dmgMin: 24, dmgMax: 33, speed: 2.0, radius: 0.6, range: 2.6, windup: 0.7, cooldown: 1.9, xp: 1100, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (floor 19, the Keep: the main chat's first picks, a floor up from 18's; the knights huge and slow (the art chat's remake to
  // come, his “huge and slow, one or two at a time”), the King's walk KG_PACE 1.0, slow and heavy, his blows across the hall)
  // (THE KING'S KNIGHTS, built: twice the knight's height, one at a time; his pace the art's, his reach its sweep's)
  kknight: { kind: 'kknight', name: "King's Knight", life: 180, dmgMin: 24, dmgMax: 33, speed: 1.5, radius: 0.85, range: 4.0, windup: 0.8, cooldown: 2.6, xp: 40, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'large' },
  xbow: { kind: 'xbow', name: 'Crossbowman', life: 26, dmgMin: 11, dmgMax: 15, speed: 2.6, radius: 0.3, range: 7, windup: 0.6, cooldown: 2.4, xp: 11, ranged: true, projSpeed: 14, keepMax: 6, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  gking: { kind: 'gking', name: 'The King', life: 720, dmgMin: 26, dmgMax: 36, speed: 1.0, radius: 0.7, range: 3.0, windup: 0.8, cooldown: 2.2, xp: 1150, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  // (floor 20, the Quiet Tower: the main chat's first picks, a floor up from 19's. The Hush's shapes light, in swarms, drifting
  // slow (HS_PACE 1.5) and darting four tiles at you; the royals' shadows a head over the knight at most, each its royal's pace
  // made smaller (Monster.form: which royal, game/act1_rules/rshadow.ts); the Moth the biggest thing in the game, its drift
  // MOTH_PACE 3, its buffet across the top)
  hshape: { kind: 'hshape', name: 'Hush', life: 30, dmgMin: 11, dmgMax: 16, speed: 1.5, radius: 0.34, range: 1.6, windup: 0.6, cooldown: 2.2, xp: 12, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  rshadow: { kind: 'rshadow', name: 'Royal Shadow', life: 72, dmgMin: 17, dmgMax: 23, speed: 2.5, radius: 0.42, range: 2.0, windup: 0.7, cooldown: 2.3, xp: 26, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'medium' },
  // (THE RIME SHADE, floor 20's frost creature (his “Rime Shade (Recommended)”, 3 Nov 2026; “In 25.0 too”): a small mob of the
  // tower, as the Hush's shapes, at its drift's pace, RS_PACE 1.8; one attack, the Rime Breath: its wind-up its breathing out,
  // RS_BREATH.hit 0.833 s; its reach how far off it breathes, its line running on to 6.45 tiles: game/act1_rules/rshade.ts)
  rshade: { kind: 'rshade', name: 'Rime Shade', life: 30, dmgMin: 11, dmgMax: 16, speed: 1.8, radius: 0.34, range: 5.6, windup: 25 / 30, cooldown: 2.5, xp: 12, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'small' },
  // (FLOOR 3'S SIDE BOSS, THE STOKER, the art chat's (art/stoker.ts; his “Yes, hand it over (Recommended)”, 6 Nov 2026): the furnace's
  // keeper, in its room off floor 3 while the furnace burns (game/quests15.ts). His walk ST_PACE, 1.4 tiles a second; his coals
  // thrown at a hero up to 8 tiles off: game/act1_rules/stoker.ts)
  stoker: { kind: 'stoker', name: 'The Stoker', life: 300, dmgMin: 14, dmgMax: 20, speed: 1.4, radius: 0.85, range: 8, windup: 1.833, cooldown: 2.2, xp: 160, ranged: false, projSpeed: 0, keepMax: 0, element: 'fire', aoe: 0, minDepth: 99, weight: 0, size: 'large' },
  // (floor 5's temple door's key-bearers, behind TEMPLE_DOOR: mini-bosses, each as hard for its floor as the rules make it, game.ts keyBearers)
  keyblade: { kind: 'keyblade', name: 'The Keybearer of the Knife', life: 120, dmgMin: 8, dmgMax: 12, speed: 3.224, radius: 0.4, range: 2.4, windup: 0.5, cooldown: 1.6, xp: 60, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'large' },
  keyflame: { kind: 'keyflame', name: 'The Keybearer of the Flame', life: 100, dmgMin: 9, dmgMax: 13, speed: 1.4, radius: 0.4, range: 8, windup: 1.2, cooldown: 2.4, xp: 60, ranged: false, projSpeed: 0, keepMax: 0, element: 'fire', aoe: 0, minDepth: 99, weight: 0, size: 'large' },
  // (ENDLESS MODE'S FINAL BOSS, behind ENDLESS_KEY: “the biggest, baddest boss in the game”; his numbers the main chat's to tune)
  wsboss: { kind: 'wsboss', name: 'The Warped Wordsmith', life: 1700, dmgMin: 30, dmgMax: 42, speed: 0, radius: 1.5, range: 3.0, windup: 0.9, cooldown: 2.0, xp: 3000, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 999, weight: 0, size: 'boss' },
  // (FLOOR 9'S TWO SIDE BOSSES, behind F9_LAIRS: each guards a piece of the ward-stone in its side area, as hard for its floor as a
  // floor's boss is for his (game.ts f9SideBosses), the Hollow Stag's own a little more; their acts and their numbers: game/act1_rules/f9_bosses.ts)
  warchief: { kind: 'warchief', name: 'The Troll Chieftain', life: 380, dmgMin: 16, dmgMax: 23, speed: 1.3, radius: 1.1, range: 2.4, windup: 1.1, cooldown: 2.0, xp: 260, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  mistwolf: { kind: 'mistwolf', name: 'The Mist Wolf', life: 320, dmgMin: 14, dmgMax: 20, speed: 2.4, radius: 0.9, range: 2.4, windup: 0.66, cooldown: 1.6, xp: 240, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  moth: { kind: 'moth', name: 'The Moth', life: 780, dmgMin: 27, dmgMax: 38, speed: 3.0, radius: 1.4, range: 8.0, windup: 0.9, cooldown: 2.2, xp: 1250, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
  censor: { kind: 'censor', name: 'The Censor', life: 600, dmgMin: 21, dmgMax: 30, speed: 0.8, radius: 0.6, range: 2.4, windup: 0.8, cooldown: 2.1, xp: 950, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size: 'boss' },
};

/**
 * THE CULT ON FLOORS 4 AND 5 (his word of 11 Oct 2026, 14:57, to the art chat: "When you’re finished with
 * that I’d like 2 more cultist enemies.  A melee cultist the runs at you with a sacrificial dagger, and a
 * mini fleshmancer elite that uses cultist corpses to raise skeletons (can just use the same animation as
 * the warden) and does a smaller version of the fire laser from the boss.  They start showing up in floor
 * 4, then all over floor 5."). Behind the switch. How many, and how often led, are this chat's:
 * on floor 4 about one pack in eight is of dagger cultists (their weight in MONSTERS); on floor 5 they and
 * the cult's old fire-throwers are about half of all packs (`five`: their weights there), and one pack of
 * dagger cultists in three is a yellow one, led by a mini fleshmancer (`led`; one in five on floor 4;
 * 1 in 10 for every other kind: PACKS). Past floor 5 (no set of five there yet), as floor 4.
 */
export const CULT = { on: true, five: { dagger: 14, cultist: 5 }, led: { four: 0.2, five: 0.34 } };
/** How heavily a kind is drawn for a pack on a floor (its weight, but the cult's on floor 5). */
function cultWeight(m: MonsterDef, depth: number): number {
  if (!CULT.on || depth !== 5) return m.weight;
  return m.kind === 'dagger' ? CULT.five.dagger : m.kind === 'cultist' ? CULT.five.cultist : m.weight;
}

/**
 * MONSTER PACKS (Version 19.7). THEIR SIZES: the owner, 9 Oct 2026, 07:49: "Let’s add a few rules to
 * monsters.  Size designation which affects pack size.  Tiny, small, medium, large, and boss.  Tiny is
 * our bats, small are our skeletons, medium is the green trolls, large the red, and the boss is the
 * boss.  Medium there should be 3-5 in a pack.  You can kinda extrapolate from there". Asked "Pack
 * sizes by monster size, extrapolated: tiny (bats) 6 to 10, small (skeletons, archers, cultists) 4 to
 * 7, medium (green trolls) 3 to 5, large (red ones) 1 to 2, the boss alone. The first dungeon stays
 * gentler. Right?", he answered: "All mob types have their own packs unless otherwise stated.  And
 * these can change with a pack size modifier on a word for the gate." And of that word: "Twin: half
 * again as big (Recommended)" (and at 08:02: "Also can we change “half again” to 50% increased."). So:
 * a pack is of one kind, its size by the kind's size; the green troll is the brute, the red the
 * guardian (a brute of the guardian's rank, a pack of guardians alone); Twin burned in at the gate
 * gives every pack 50% increased size (and every monster Twin, as every word burned in at the gate
 * does). BLUE AND YELLOW PACKS: PACKS, below. ON: his "Now, on its own (Recommended)" (07:56), and by
 * 08:41, of the art chat's mage stances and wild skills, "With today's packs (Recommended)".
 */
export type MonsterSize = 'tiny' | 'small' | 'medium' | 'large' | 'boss';
export const MONSTER_PACKS = { on: true };
/** How many come in a pack, by size: the fewest and the most. */
export const PACK_BY_SIZE: Record<MonsterSize, readonly [number, number]> = { tiny: [6, 10], small: [4, 7], medium: [3, 5], large: [1, 2], boss: [1, 1] };
/** The first dungeon's, gentler (THE FIRST LEVELS: FIRST_DUNGEON). */
export const FIRST_PACK_BY_SIZE: Record<MonsterSize, readonly [number, number]> = { tiny: [3, 5], small: [2, 4], medium: [2, 3], large: [1, 1], boss: [1, 1] };
/** Twin burned in at the gate: every pack this many times as big (50% increased size), rounded. */
export const GATE_TWIN_PACKS = 1.5;
/**
 * PACKS GROW WITH THE LEVELS (since Version 23.5). His words to the main chat, 20 Oct 2026, 21:31 Pacific: “And we need
 * pack size to scale up with levels as well”; asked as a pop-up, by 21:38, where: “Every floor, on into endless
 * (Recommended)”, and how fast: “5% each level (Recommended)” (offered as: floor 15 packs about 70% bigger, double by
 * Endless 6, then held at double so phones keep up). So every pack of a floor (its kind's size, PACK_BY_SIZE) is `each`
 * bigger for every level past the first: the floor's depth, or on an endless level its power (game/endless.ts); held at
 * `most` times. Game.fillPack, after Twin's.
 */
export const PACK_GROWTH = { on: true, each: 0.05, most: 2 };
/** How many times as big a pack is at this level (its depth, or an endless level's power): 1 on the first. */
export function packGrowth(power: number): number {
  if (!PACK_GROWTH.on) return 1;
  return Math.min(PACK_GROWTH.most, 1 + PACK_GROWTH.each * (Math.max(1, power) - 1));
}

/**
 * WORDS GROW WITH THE LEVELS (since Version 23.7). His words to the main chat, 21 Oct 2026, 18:24 Pacific: “I’d like the drops
 * of words to increase with each level as well” and “I don’t think the player is getting enough words to experiment with
 * the melding system”; asked as a pop-up how fast, “10% each level, up to triple”, and which, “All of them (Recommended)”
 * (offered as: monsters carrying words, chests and vaults; the boss's chance of an extra word grows already). So every chance
 * of a word, but the boss's, is 1 + `each` times as big for every level past the first: an elite's or a guardian's of
 * carrying one, an ordinary monster's rare one, a chest's, a vault's first chest's, the Bells' explosion's; the level the
 * floor's depth, or on an endless level its power (game/endless.ts); held at `most` times. With the packs growing too
 * (PACK_GROWTH), floor 15 gives about 2.9 times as many words as floor 1 would.
 */
export const WORD_GROWTH = { on: true, each: 0.1, most: 3 };
/** How many times as likely a word is at this level (its depth, or an endless level's power): 1 on the first. */
export function wordGrowth(power: number): number {
  if (!WORD_GROWTH.on) return 1;
  return Math.min(WORD_GROWTH.most, 1 + WORD_GROWTH.each * (Math.max(1, power) - 1));
}
/** A monster's size: the guardian, a brute of the guardian's rank, is large. */
export function sizeOf(kind: MonsterKind, champion = false): MonsterSize {
  return champion ? 'large' : MONSTERS[kind].size;
}
/** How many come in a pack of this size at this depth (the first dungeon gentler). */
export function packRange(size: MonsterSize, depth: number): readonly [number, number] {
  return FIRST_LEVELS.on && depth <= 1 ? FIRST_PACK_BY_SIZE[size] : PACK_BY_SIZE[size];
}

/**
 * BLUE AND YELLOW PACKS (with MONSTER_PACKS). The owner, 9 Oct 2026, 08:02: "A magic pack (blue) is
 * affected by one word, and that would mean everything in that pack was affected by the word.  A
 * yellow pack would give the leader of the pack a word or two (I don’t remember how we designed that),
 * and the other in the pack become “minions” of the leader, gaining 50% of the words bonus.  So we
 * have a pack of skeletons.  The skeleton champion, who let’s say has an old rusty helmet and a two
 * handed sword, has Flame, and the smaller minions would essentially have a 50% Flame." How often,
 * his answers: "1 in 4, from dungeon 2 (Recommended)" and "Elite rooms, plus 1 in 10". How tough,
 * 08:10: "Rare (yellow) mobs should take a bit longer to kill than your regular version of that mob.
 * And blue mobs as well.  Time to kill for a magic (blue) pack should be slightly less than the rare
 * mob and his minions."; and to the numbers below, "Yes, those numbers (Recommended)". The leader has
 * an elite's words, one, two from dungeon 6 (none in the first dungeon: THE FIRST LEVELS), and an
 * elite's harder blows (TUNE.eliteDmg); a blue pack's monsters and the minions hit as their kind does,
 * but for their words. A pack of 4 to 7 skeletons, blue, is 4.8 to 8.4 skeletons' life to cut through;
 * yellow, 6 to 9.
 */
export const PACKS = {
  /**
   * Of the packs that are not an elite room's or a guardian's, from dungeon `from`: the share that are
   * yellow, and that are blue. (The first dungeon keeps the one room of elites THE FIRST LEVELS gave
   * it, and nothing more: the owner, 8 Oct 2026, 20:36, of being thrown in at the start: "It feels a
   * little too abrupt".)
   */
  yellow: 0.1,
  blue: 0.25,
  from: 2,
  /** A yellow pack's leader: its life, times. (Until Version 19.7 an elite had 4 times.) */
  leaderLife: 3,
  /** A blue pack's monsters: their life, times (20% increased), and what they are worth, the same. */
  blueLife: 1.2,
  /** A minion: the share it has of each of its leader's words. */
  minion: 0.5,
};
/**
 * How a blue or a yellow pack is told apart, until the art chat's own markers come: as an elite is,
 * with a ring and a bar always over it; a blue pack's name written once, in blue, over the first of
 * it in sight (a name over each was a pile of letters), and a yellow pack's leader named in yellow
 * (the colours of magic and rare things); the minions as they always are. His yes, by 9 Oct 2026,
 * 09:46, to Packs_look.png, "Use this look for blue and yellow packs until the art chat's markers
 * come?": "Yes, as shown (Recommended)". Off, a yellow pack's leader looks as any elite does, and
 * the others as ordinary monsters (for pictures beside it).
 */
export const PACK_LOOK = { on: true };
/** What a pack is: plain, blue (magic) or yellow (rare). A guardian's pack is none of them. */
export type PackRarity = 'plain' | 'blue' | 'yellow';
/**
 * Which of them a pack of `kind` is, drawn from `roll` (a number in [0, 1)): an elite room's is yellow.
 * BATS ARE NEVER A YELLOW PACK (Version 19.9). The owner to the art chat, by 9 Oct 2026, 14:32: “Bats I
 * dont think need a leader”; asked in this chat “Today a pack of bats can still come yellow, with a
 * leader. Change that?”, by 16:05: “Bats never come yellow (Recommended)” (“A pack of bats is plain or
 * blue, never led.”). So a pack of bats is blue as often as any other (1 in 4, from dungeon 2), and
 * otherwise plain; and an elite room is never bats (game/dungeon.ts, `eliteKinds`).
 */
export function packRarity(eliteRoom: boolean, depth: number, roll: number, kind?: MonsterKind): PackRarity {
  const led = kind !== 'bat';
  if (eliteRoom && led) return 'yellow';
  if (depth < PACKS.from) return 'plain';
  if (!led) return roll < PACKS.blue ? 'blue' : 'plain';
  // (THE CULT: a pack of dagger cultists is yellow oftener, led by a mini fleshmancer: CULT.led)
  const yellow = kind === 'dagger' && CULT.on ? (depth === 5 ? CULT.led.five : CULT.led.four) : PACKS.yellow;
  return roll < yellow ? 'yellow' : roll < yellow + PACKS.blue ? 'blue' : 'plain';
}
/** Which monsters a pack may be of, `depth` dungeons down (an elite room's, `elite`: never bats, whose packs are never yellow). */
export function packKinds(depth: number, elite = false): MonsterDef[] {
  const pool = Object.values(MONSTERS).filter((m) => m.weight > 0 && m.minDepth <= depth && (NEW_MONSTERS.on || !NEW_KINDS.includes(m.kind)) && (CULT.on || !FIRST5_KINDS.includes(m.kind)) && !(elite && m.kind === 'bat'));
  // (THE CULT: on floor 5 its packs are drawn oftener; on every other floor each kind as it is)
  return CULT.on && depth === 5 ? pool.map((m) => ({ ...m, weight: cultWeight(m, depth) })) : pool;
}
/**
 * How much of word `w`'s power a monster has: all of it, PACKS.minion of it (a minion, of its
 * leader's words: `half`), or none (it does not have the word).
 */
export function wordShare(m: { words: readonly WordId[]; half?: readonly WordId[]; rallyT?: number }, w: WordId): number {
  if (!m.words.includes(w)) return 0;
  // (EVERY WORD ON A DUNGEON, game/foe_melds.ts: a ranked word laid on a dungeon or a stronghold gives its monsters its word
  // half as strong again, his pick of 12 Nov 2026, “Yes, half as strong again (Recommended)”)
  const rank = FOE_WORDS.on && w in RANK_BY_WORD && m.words.includes(RANK_BY_WORD[w as keyof typeof RANK_BY_WORD]) ? FOE_RANK : 1;
  // (THE SKELETON CHAMPION'S RALLYING CRY, Version 19.9: his minions' words whole for a while: RALLY)
  return rank * (m.half && m.half.includes(w) && !(m.rallyT !== undefined && m.rallyT > 0) ? PACKS.minion : 1);
}

/**
 * EVERY WORD ON A DUNGEON. His words, 4 Nov 2026, 19:07: “And ALL words need to be craftable on items and put into strongholds.”
 * Talked through 12 Nov 2026 (the Crafting chat, by pop-up): a melded word and a ranked one go on a stronghold's altar, “Counts
 * as two words (Recommended)”, and on the town's gate, “Yes, the gate too (Recommended)”; on a monster a melded word is “Both
 * words plus a twist (Recommended)” (game/foe_melds.ts), a ranked word its word “half as strong again”. ON at his yes to the film of
 * them in play (docs/mockups/foe_melds/pictures/enemy_melds.mp4), 12 Nov 2026: “Yes, hand it to main (Recommended)”.
 */
export const FOE_WORDS = { on: true };
/** A ranked word on a monster: its word this much as strong (Rank II on an attack is half as strong again). */
export const FOE_RANK = 1.5;
/** Each base word's Rank II, for the monsters' share (above). */
export const RANK_BY_WORD = { power: 'power2', fire: 'fire2', frost: 'frost2', lightning: 'lightning2', poison: 'poison2' } as const satisfies Partial<Record<WordId, WordId>>;

/**
 * THE MONSTERS' ATTACKS (Version 19.8). The owner, 9 Oct 2026, 08:15: "Tiny and small mobs should
 * have one attack.  Medium two attacks, large 2-3, and the boss 4.  They should always have a basic,
 * single target attack.  That way when their big telegraphed slams or spells go on cooldown, and they
 * have their mace swing or magic missile to use in between.  The bigger the hit, the longer the
 * cooldown." His yes to the moves: the green troll (the brute) a club swing and its slam; the red troll
 * (the guardian) a club swing, the slam and a charge along a marked line; the boss a swing, his slam,
 * his fan of bolts and his skeleton summon as his fourth ("The boss doesn’t need the ring of fire as he
 * has the skeleton summon which should be designated as an attack"). The art chat drew the new moves,
 * each with his yes (art/monster-attacks: the swings and the charge by 09:57, the Warden's swing by
 * 10:18, the dead he calls crawling out of the ground by 10:23).
 *
 * So a monster that has moves here (the others have their one attack, as before) attacks with the
 * biggest of them that is ready and that the hero is in reach of, and with its basic blow, the first,
 * while the big ones cool down. A big move, once used, is not used again for its own `cooldown`; after
 * any move the monster waits its `after` before the next (Swift shortens both, as it shortens a
 * monster's wait today, and Frenzied hastens both). ON SINCE VERSION 19.8: his yes by 9 Oct 2026, 12:48,
 * to films of them in the game (green_trolls.gif, red_troll.gif, warden.gif), asked "Should the
 * monsters' attacks go into the game as they are in these films?": "Yes, as shown (Recommended)".
 * Switched off (for pictures beside it, and the tests written before it), every monster attacks as it
 * did until Version 19.8 (its one attack: MONSTERS, `windup`, `cooldown`, `aoe`; and the Warden his
 * slam near, his bolts far, and the dead called at two thirds and one third of his life, in a flash
 * of frost). The art chat's pictures of the new moves go on and off with it (art/bestiary.ts,
 * useMonsterAttacks, as that file loads).
 */
export const MONSTER_ATTACKS = { on: true };
/**
 * ('swing': a monster's basic blow, its single-target attack: the trolls' and the Warden's club swing,
 * and since Version 19.9 the Boneward's thrust, the Golem's club swing and the skeleton champion's
 * cleave. THE NEW MONSTERS' others: 'throw', the Boneward's spear and the Golem's skulls; 'bash', the
 * Boneward's shield while its spear is gone; 'rally', the skeleton champion's rallying cry. 'shoot':
 * the basic blow of a leader who shoots, the bone marksman's arrow and the high priest's fire bolt, as
 * those they lead shoot; 'pierce', the marksman's great shot; 'censer', the high priest's burning smoke.)
 */
export type MoveId = 'swing' | 'slam' | 'bolts' | 'charge' | 'summon' | 'throw' | 'bash' | 'rally' | 'shoot' | 'pierce' | 'censer' | 'rain' | 'lockdown' | 'sigil' | 'frenzy' | 'rampage';
export interface MonsterMove {
  id: MoveId;
  /** Seconds of warning before it lands (its picture is fitted to it: a monster's clip's `hit`). */
  windup: number;
  /** How hard it hits, times the monster's own blow (rolled between its dmgMin and dmgMax): for the bolts, each bolt. */
  dmg: number;
  /** Seconds before it may be used again (0: the basic blow, used whenever the monster may attack). */
  cooldown: number;
  /** Seconds from waking before it may first be used (from half of it to half as much again, by the monster: so a pack does not slam all at once). */
  first: number;
  /** Seconds after it before the monster attacks again (its `cd`). */
  after: number;
  /** Seconds after it lands that the monster stands, getting over it (its picture runs on through them). */
  recover: number;
  /** The hero's distance from it (tiles, middle to middle) at which it is used: from `near` to `far`; `far` 0 is the monster's own reach. */
  near: number;
  far: number;
}
/** Which moves a monster has: by its figure (the green troll is the brute; the red, a brute of the guardian's rank; and THE NEW MONSTERS of Version 19.9). */
export type MovesOf = 'brute' | 'guardian' | 'warden' | 'boneward' | 'golem' | 'champion' | 'marksman' | 'priest' | 'chieftain' | 'archer' | 'wardenLock' | 'cultistSigil' | 'daggerFrenzy' | 'golemHurl' | 'bruteRampage';
/**
 * The moves, the basic blow first and the biggest last; the bigger the hit, the longer its cooldown.
 * The trolls' swing and the Warden's land when their pictures' blows do (art/monster_brute.ts
 * SWING_HIT, art/monster_warden.ts WARDEN_SWING_HIT and SUMMON_RISE; the charge sets off at
 * CHARGE_GO); the slams and the bolts keep the wind-ups they have had. They hit a hero who stands and
 * takes it about as hard as their one attack did (tools/measure_moves.ts: 40 seconds beside each in a
 * practice room, its words taken off: the green troll 7% less; the red 3% less, and 3% more from six
 * tiles off, where he charges; the Warden's own blows 3% more beside him and the same from six tiles
 * off, the dead he calls besides).
 */
export const MONSTER_MOVES: Record<MovesOf, readonly MonsterMove[]> = {
  brute: [
    { id: 'swing', windup: 0.6, dmg: 0.6, cooldown: 0, first: 0, after: 1.7, recover: 0.55, near: 0, far: 0 },
    { id: 'slam', windup: 0.85, dmg: 1, cooldown: 6, first: 2, after: 2.3, recover: 0.3, near: 0, far: 0 },
  ],
  // (FLOOR 3, MORE ACTION, ACTION_F3: the green troll's rampage, every attack of his but his rush, as his pictures have it (its
  // blows at 0.6, 1.167 and its slam at 2.367 s, done by 3.1 s; begun within its swing's reach and his step, 2.4 tiles: game/
  // action_f3.ts, its blows' shares there); and his bull rush, the red troll's charge his own way (its wind-up 1.0 s, his stop
  // 1.0 s), from 3 to 8 tiles, about every 7 s.)
  bruteRampage: [
    { id: 'rampage', windup: 71 / 30, dmg: 1, cooldown: 0, first: 0, after: 2.0, recover: 22 / 30, near: 0, far: 2.4 },
    { id: 'charge', windup: 1.0, dmg: 1.3, cooldown: 7, first: 2, after: 2.2, recover: 1.0, near: 3, far: 8 },
  ],
  guardian: [
    { id: 'swing', windup: 0.6, dmg: 0.65, cooldown: 0, first: 0, after: 1.7, recover: 0.55, near: 0, far: 0 },
    { id: 'slam', windup: 0.85, dmg: 1, cooldown: 7, first: 2, after: 2.3, recover: 0.3, near: 0, far: 0 },
    { id: 'charge', windup: 0.9, dmg: 1.3, cooldown: 9, first: 0, after: 2.2, recover: 0.6, near: 3.5, far: 9 },
  ],
  warden: [
    { id: 'swing', windup: 0.7, dmg: 0.8, cooldown: 0, first: 0, after: 1.5, recover: 0.55, near: 0, far: 0 },
    { id: 'bolts', windup: 0.7, dmg: 0.5, cooldown: 3.5, first: 0, after: 2.4, recover: 0.3, near: 3.4, far: 12 },
    { id: 'slam', windup: 0.95, dmg: 1, cooldown: 8, first: 3, after: 2.4, recover: 0.3, near: 0, far: 3.4 },
    { id: 'summon', windup: 1.1, dmg: 0, cooldown: 18, first: 9, after: 1.5, recover: 0.8, near: 0, far: 12 },
  ],
  // THE NEW MONSTERS (Version 19.9, NEW_MONSTERS below): the Boneward (medium) its thrust and its spear
  // thrown from afar, and while its spear is gone its shield (art/new_mobs3.ts BW_HIT, BW_BASH_HIT,
  // BW_THROW_HIT); the Golem (large) its club swing and its skulls (GOLEM_SWING_HIT, GOLEM_THROW_HIT; its
  // slam, painted, is not given it: "every attack is a big slam on the ground", his word of 09:17); the
  // skeleton champion, a small pack's leader, his cleave and his rallying cry (CHAMPION_HIT, RALLY_CRY:
  // "Pack leaders that are different mobs can have an extra attack if it seems right", 08:24).
  boneward: [
    { id: 'swing', windup: 0.7, dmg: 1, cooldown: 0, first: 0, after: 1.9, recover: 0.5, near: 0, far: 0 },
    { id: 'bash', windup: 0.55, dmg: 0.7, cooldown: 0, first: 0, after: 1.6, recover: 0.5, near: 0, far: 0 },
    { id: 'throw', windup: 0.75, dmg: 1.3, cooldown: 6, first: 0.6, after: 1.2, recover: 0.55, near: 3.5, far: 8 },
  ],
  golem: [
    { id: 'swing', windup: 0.6, dmg: 0.6, cooldown: 0, first: 0, after: 2.0, recover: 0.55, near: 0, far: 0 },
    { id: 'throw', windup: 0.95, dmg: 1.1, cooldown: 5, first: 1, after: 2.2, recover: 0.55, near: 2.5, far: 10 },
  ],
  // (FLOOR 4, MORE ACTION, ACTION_F4: the Ossuary Golem by Movement 9, the art chat's (art/action_f4_fx.ts, his yes to it): its
  // club swing wound and held, its blow at SWING_HIT (0.867 s), 2.2 tiles in the half before it (SWING.reach: the golem's own
  // reach and 0.4 more), done by SWING.long (1.6 s); its SKELETON HURL in place of the skull, let go at HURL_HIT (1.433 s), done by
  // 2.5 s (game/action_f4.ts). Its burst a little harder than the skull's, being bigger and marked longer before it.)
  golemHurl: [
    { id: 'swing', windup: 0.867, dmg: 0.6, cooldown: 0, first: 0, after: 2.0, recover: 0.733, near: 0, far: 0 },
    { id: 'throw', windup: 1.433, dmg: 1.25, cooldown: 5, first: 1, after: 2.2, recover: 1.067, near: 2.5, far: 10 },
  ],
  champion: [
    { id: 'swing', windup: 0.8, dmg: 1.3, cooldown: 0, first: 0, after: 2.0, recover: 0.6, near: 0, far: 0 },
    { id: 'rally', windup: 0.85, dmg: 0, cooldown: 14, first: 2, after: 1.4, recover: 0.9, near: 0, far: 10 },
  ],
  // THE OTHER LEADERS: the marksman his shot and his great shot, from 2.5 to 13 tiles off (MK_SHOT_HIT,
  // MK_PIERCE_HIT); the high priest his fire bolt and his censer, within 3.2 tiles (CENSER_HIT; its
  // `dmg` the whole of what the smoke does to one who stays in it); the chieftain his trolls' swing and
  // slam, heavier, each a fifth slower than theirs (the blows of his pictures, 0.733 s and 1.033 s).
  marksman: [
    { id: 'shoot', windup: 0.7, dmg: 1, cooldown: 0, first: 0, after: 2.2, recover: 0.5, near: 0, far: 0 },
    { id: 'pierce', windup: 1.6, dmg: 2.2, cooldown: 8, first: 2, after: 2.0, recover: 0.9, near: 2.5, far: 13 },
  ],
  priest: [
    { id: 'shoot', windup: 0.75, dmg: 1, cooldown: 0, first: 0, after: 2.7, recover: 0.3, near: 0, far: 0 },
    { id: 'censer', windup: 0.8, dmg: 1.8, cooldown: 7, first: 1.5, after: 2.0, recover: 0.55, near: 0, far: 3.2 },
  ],
  chieftain: [
    { id: 'swing', windup: 0.73, dmg: 0.7, cooldown: 0, first: 0, after: 2.0, recover: 0.6, near: 0, far: 0 },
    { id: 'slam', windup: 1.03, dmg: 1.2, cooldown: 7, first: 2, after: 2.6, recover: 0.35, near: 0, far: 0 },
  ],
  // FLOOR 1, MORE ACTION (ACTION_F1): the bone archer its one shot as it always was (MONSTERS.archer's wind-up and wait) and,
  // now and then, its arrow rain (art/monster_bones.ts RAIN_LOOSE; the art's suggestion, a cooldown of 6 to 8 s, from 3 to 8
  // tiles off); the Warden his swing, bolts and summon as before and the Lockdown in place of his slam (art/monster_warden.ts
  // LOCKDOWN_HIT; the slam's cooldown; it fills his arena, so from any range). Each move's `recover`: the rest of its picture.
  archer: [
    { id: 'shoot', windup: 0.55, dmg: 1, cooldown: 0, first: 0, after: 2.0, recover: 0.3, near: 0, far: 0 },
    { id: 'rain', windup: 0.9, dmg: 1.4, cooldown: 7, first: 3, after: 1.8, recover: 0.82, near: 3, far: 8 },
  ],
  // FLOOR 2, MORE ACTION (ACTION_F2): the cultist's fire sigil in place of its bolt (art/monster_cultist.ts SIGIL_SLAM, 1.2 s
  // into its cast, the rest of it 0.75 s; a cooldown a little longer than the bolt's 2.7 s; as far as it would shoot)
  // FLOOR 4, MORE ACTION (ACTION_F4): the dagger cultist's frenzy in place of his leap and plunge (art/cultists.ts FRENZY: four
  // stabs, at 0.5, 0.73, 0.97 and 1.2 s, each a share of his blow, carrying him 1.2 tiles; winded to 2.7 s; his cooldown 1.6 s)
  // (begun from his run as soon as the hero is within the whole of its reach: its four steps and a stab's, 2.4 tiles)
  daggerFrenzy: [{ id: 'frenzy', windup: 1.2, dmg: 0.45, cooldown: 0, first: 0, after: 1.6, recover: 1.5, near: 0, far: 2.4 }],
  cultistSigil: [{ id: 'sigil', windup: 1.2, dmg: 1.2, cooldown: 0, first: 0, after: 3.2, recover: 0.75, near: 0, far: 7.5 }],
  wardenLock: [
    { id: 'swing', windup: 0.7, dmg: 0.8, cooldown: 0, first: 0, after: 1.5, recover: 0.55, near: 0, far: 0 },
    { id: 'bolts', windup: 0.7, dmg: 0.5, cooldown: 3.5, first: 0, after: 2.4, recover: 0.3, near: 3.4, far: 12 },
    { id: 'lockdown', windup: 1.2, dmg: 1, cooldown: 8, first: 3, after: 2.4, recover: 0.95, near: 0, far: 14 },
    { id: 'summon', windup: 1.1, dmg: 0, cooldown: 18, first: 9, after: 1.5, recover: 0.8, near: 0, far: 12 },
  ],
};
/**
 * FLOOR 1, MORE ACTION (the art chat's art/action-f1, his yes to its pictures, 31 Oct 2026: of the arrow rain “Yes, that's it
 * (Recommended)”; of the Lockdown, the bars, “You’re caged but you can swipe to move around”, and offered more, “No that’s good.
 * I was just asking”): the bone archer's ARROW RAIN, a ring where he stood struck 1.5 s after it looses; the Warden's LOCKDOWN in
 * place of his slam, bars crashing down across his arena in rows, whoever is on a row struck, a cell safe, the bars standing as
 * a cage for 1.5 s that his swipe carries him through (game/action_f1.ts). The art's switches go with it (art/bestiary.ts
 * useActionF1).
 */
export const ACTION_F1 = { on: true };
/**
 * FLOOR 2, MORE ACTION (the art chat's art/action-f2, his yes to its pictures): the cultist's FIRE SIGIL in place of its fire
 * bolt, a ring under the hero as it begins its cast, erupting in a pillar of fire at its slam, the floor burning on after; the
 * Shade's rake COLD, a patch of rime before it at its blow that slows whoever stands in it (game/action_f2.ts). The art's
 * switches go with it (art/bestiary.ts useActionF2). (The Headsman's mend, AXE_HELD, is on of itself.)
 */
export const ACTION_F2 = { on: true };
/**
 * FLOOR 3, MORE ACTION (the art chat's art/action-f3, his yes to its pictures): THE BONEWARD'S SHIELD WALL (his pick, “Yes
 * (Recommended)”, of “Its shield up, blows from in front glance off. Get round it, or wait for it to throw.”): while its wall is up
 * a blow from within 60 degrees of straight before it does nothing, it holds its ground and the blow glances off
 * (art/action_f3_fx.ts WALL, glances; game.ts wallUp); and THE GREEN TROLL'S RAMPAGE in place of his swing and his slam, and his
 * BULL RUSH (game/action_f3.ts; MONSTER_MOVES bruteRampage). The art's switches go with it (art/bestiary.ts useActionF3:
 * BONEWARD_WALL, BRUTE_RAMPAGE).
 */
export const ACTION_F3 = { on: true };
/**
 * FLOOR 4, MORE ACTION (the art chat's art/action-f4, his yes to its pictures): THE DAGGER CULTIST'S FRENZY in place of his leap
 * and plunge: four quick stabs before him as he drives forward, then winded a moment, open (game.ts startMove and landMove,
 * 'frenzy'); and THE OSSUARY GOLEM'S SKELETON HURL in place of its skull lob, aimed where the hero stands as it holds the
 * skeleton up, bursting 2.25 tiles round where it lands (game/action_f4.ts), with its club swing by Movement 9 (MONSTER_MOVES
 * golemHurl). The art's switches go with it (art/bestiary.ts useActionF4: DAGGER_FRENZY, GOLEM_HURL).
 */
export const ACTION_F4 = { on: true };
/** Which moves a monster has (none: its one attack, as before; the Shade, small, has its one, the rake). */
export function movesOf(m: { kind: MonsterKind; champion: boolean }): readonly MonsterMove[] | null {
  if (!MONSTER_ATTACKS.on) return null;
  switch (m.kind) {
    case 'warden':
      return ACTION_F1.on ? MONSTER_MOVES.wardenLock : MONSTER_MOVES.warden;
    case 'archer':
      return ACTION_F1.on ? MONSTER_MOVES.archer : null;
    case 'cultist':
      return ACTION_F2.on ? MONSTER_MOVES.cultistSigil : null;
    case 'dagger':
      return ACTION_F4.on ? MONSTER_MOVES.daggerFrenzy : null;
    case 'brute':
      return m.champion ? MONSTER_MOVES.guardian : ACTION_F3.on ? MONSTER_MOVES.bruteRampage : MONSTER_MOVES.brute;
    case 'boneward':
      return MONSTER_MOVES.boneward;
    case 'golem':
      return ACTION_F4.on ? MONSTER_MOVES.golemHurl : MONSTER_MOVES.golem;
    case 'champion':
      return MONSTER_MOVES.champion;
    case 'marksman':
      return MONSTER_MOVES.marksman;
    case 'priest':
      return MONSTER_MOVES.priest;
    case 'chieftain':
      return MONSTER_MOVES.chieftain;
    default:
      return null;
  }
}
/**
 * THE RED TROLL'S CHARGE: how fast he runs (tiles a second), how far past where the hero stood his run
 * goes, and half the width of the line he runs along (more than half of him: what is in it when he
 * comes is run down). The hero he runs down is knocked out of his way, this many times Heavy's knock.
 */
export const CHARGE = { speed: 10, past: 1.5, half: 0.75, knock: 2 };
/**
 * THE DEAD HE CALLS (the Warden's fourth move): how many, and a little after one another; each takes
 * RISE seconds to crawl out of the ground (the skeleton's picture, art/mkit.ts CRAWL_TIME), and till
 * it is out it is no more than a picture: not to be hit, and doing nothing. He calls no more while
 * `most` of those he has called still stand.
 */
export const SUMMON = { count: 4, apart: 0.1, rise: 1.4, most: 6 };

/**
 * THE NEW MONSTERS (Version 19.9): the art chat's Shade, Boneward and Ossuary Golem, and the skeleton
 * champion, each painted with his yes (the Shade's rake and the Golem's moves by 11:14, the Boneward's
 * blows, redrawn with more weight at his word of 11:22, by 11:36; the champion by 12:19, "Yes, this is
 * him (Recommended)"); and the rings that tell blue and yellow packs apart, by 12:19, "Yes, use the new
 * rings (Recommended)" (render/pack_marks.ts PACK_MARKS). His pick by 16:05 of what comes next: "New
 * monsters + rings (Recommended)". By his sizes: the Shade small, in packs of 4 to 7, from the second
 * dungeon; the Boneward medium, 3 to 5, from the third; the Golem large, 1 or 2, from the fourth; the
 * champion leads a yellow pack of skeletons; and the art chat's other leaders (by 15:46): the bone
 * marksman leads bone archers, the high priest cultists, the troll chieftain green trolls. ON SINCE
 * VERSION 19.9: asked, with films of all seven in the game and their rules, whether they go in as
 * shown, he answered by 17:49: "Yes, as shown (Recommended)". Switched with their pictures and the
 * rings (art/bestiary.ts useNewMonsters); the tests written before them hold it off.
 */
export const NEW_MONSTERS = { on: true };
/**
 * THE BONEWARD'S SPEAR (his pick by 09:33, "Spear throw": it hurls its spear at you from afar, then
 * fights with its shield until it picks the spear up). Thrown at where the hero stands, `speed` tiles a
 * second, from its hand (`hand` tiles before it, `z` of the game's pixels up: art/new_mobs3.ts handAt);
 * what it meets of the hero on the way is hurt and it falls there, and otherwise it lies where it was
 * aimed (or where a wall stopped it) until the Boneward picks it up. While its spear is gone it fights
 * with its shield, of `bash` tiles' reach, when the hero is within `near` tiles of it; otherwise it goes
 * for its spear (and with the spear within `close` tiles of it, whoever is near), stoops for it within
 * `pick` tiles of it, and has it in hand again `grab` seconds into the `stoop` (art/new_mobs3.ts
 * BW_GRAB, and the pick-up's length): a moment in which to hit it.
 */
export const SPEAR = { speed: 7, hand: 0.9, z: 21, bash: 1.0, near: 2.5, close: 1.2, pick: 0.55, grab: 0.5, stoop: 1.0 };
/**
 * THE GOLEM'S SKULLS (his pick by 09:30, "Hurl skulls (Recommended)"): thrown up high from its hand
 * (`hand` tiles before it, `z` of the game's pixels up), over where the hero stood by six tenths of its
 * `fly` seconds and falling onto it from `top` pixels; its own shadow on the floor shows where (no
 * circle). What is within `r` tiles of where it comes down is hurt. Then it bursts (art/mob_shots.ts
 * SKULL_BURST: `burst` seconds).
 */
export const SKULL = { fly: 1.1, top: 100, z: 31, hand: 0.9, over: 0.6, r: 1.1, burst: 0.7 };
/**
 * THE SKELETON CHAMPION'S RALLYING CRY (his brief by 11:51: "Cleave and a rallying cry (Recommended)":
 * he raises his sword and roars, his minions' words flaring to full for a moment). When he cries, his
 * minions within `reach` tiles of him have his words whole for `dur` seconds (MONSTER PACKS gave them
 * half); he cries only when there is one to hear it whose words are half.
 */
export const RALLY = { dur: 5, reach: 8 };
/**
 * THE YELLOW PACKS' LEADERS (Version 19.9, with NEW_MONSTERS): a yellow pack of skeletons is led by the
 * skeleton champion, of bone archers by the bone marksman, of cultists by the high priest, of green
 * trolls by the troll chieftain (the art chat's, each with his yes); any other by one of its own.
 * (Bats have no yellow packs: packRarity.)
 */
export const LEADERS: Partial<Record<MonsterKind, MonsterKind>> = { skeleton: 'champion', archer: 'marksman', cultist: 'priest', brute: 'chieftain', dagger: 'minifm' };
/** What leads a yellow pack of `kind`. (THE CULT: dagger cultists, a mini fleshmancer, by his word; that needs no other switch than theirs.) */
export function leaderKind(kind: MonsterKind): MonsterKind {
  if (kind === 'dagger') return CULT.on ? 'minifm' : kind;
  return (NEW_MONSTERS.on && LEADERS[kind]) || kind;
}
/**
 * THE BONE MARKSMAN'S GREAT SHOT (his "Yes, keep the line (Recommended)", by 15:17): while he draws and
 * holds it, a line of aim on the floor from him toward the hero, running out from `from` seconds into
 * his draw (the picture's nocking of the arrow); it follows the hero until `lock` seconds before he
 * looses, and then holds still: step out of it. The great arrow flies along it at `speed` tiles a second
 * for `range` tiles (walls stop it), `z` pixels over the floor, and PIERCES: whoever it meets on its way
 * is hurt, and it flies on. `r`: half its width.
 */
export const AIM = { from: 0.52, lock: 0.4, speed: 16, range: 14, z: 14, r: 0.3 };
/**
 * THE HIGH PRIEST'S CENSER (his "Yes, keep it (Recommended)", by 15:34): its burning smoke settles on the
 * floor before him, as far as `at` tiles (nearer if the hero is), `r` tiles across its middle, and burns
 * whoever is in it every `tick` seconds for `dur` seconds (the move's `dmg` shared out over them), with
 * fire. Step out of it.
 */
export const SMOKE = { at: 1.9, near: 1.0, r: 1.15, dur: 3, tick: 0.5 };

/**
 * HOW MONSTERS GROW WITH THE FLOOR: their life and their blows, each by this share more for every
 * floor below the first (a boss's life by its own rule, game.ts `spawn`). Held here so that a
 * measuring tool can try other numbers (tools/measure_leech.ts).
 */
export const DEPTH_SCALE = { life: 0.35, dmg: 0.22 };

export function scaleLife(depth: number): number {
  return 1 + DEPTH_SCALE.life * (depth - 1);
}

export function scaleDmg(depth: number): number {
  return 1 + DEPTH_SCALE.dmg * (depth - 1);
}

/**
 * LEECH IN FRONT, ITS CEILING: the most of his life that Leech can give back to the hero in a second
 * (a share of his life). Infinity: no ceiling, as the game has been. (The owner, 10 Oct 2026, 18:07:
 * "Warrior is basically unkillable once you get leech".)
 */
export const LEECH = { cap: Infinity };

/**
 * THE BOSS'S ENTRANCE (the owner, 10 Oct 2026, 21:30: "I’d like the boss fights to go like this.  The
 * gate closes and the boss says a little line.  And the boss’s name shows up all stylized on the
 * screen."). As his gate falls behind the hero, the boss stands for `secs`: he says one of his lines
 * over his head for `sayFor`, and from `nameAt` his name comes up across the screen (ui/cards.ts); then
 * the fight. Behind the switch (PICTURES FIRST). The lines are this chat's, each boss's
 * own; a boss without lines of his own says none, and his name still comes up. With it the boss
 * waits at the back of his hall, and nothing harms him until his gate has fallen and his line is said
 * (his words, 21:49: "Makes sure the boss spawns far enough back so it can’t be hit before your
 * character enters the gate"). ON for the first five floors' version: his yes to films of it in the
 * game, 21:49, "Yeah man looks awesome."
 */
export const BOSS_INTRO = { on: true, secs: 3.2, sayFor: 1.9, nameAt: 1.0 };
export const BOSS_LINES: Partial<Record<MonsterKind, readonly string[]>> = {
  warden: ['None leave my halls.', 'Another one for the cells.', 'The keys are mine. So are you.'],
  // (THE FIRST FIVE FLOORS: the Headsman, headless under his hood; the Chained One, muzzled, who can only
  // roar; the amalgamation, all its dead at once; the Fleshmancer, whose voice echoes)
  headsman: ['Kneel.', 'The block is waiting.', 'Your name is on my list.'],
  chained: ['HRRRNNGH!', 'Mmmph... FREE...', 'GRRRAAAH!'],
  amalgam: ['Join us.', 'More bones. More.', 'We are many. Be one of us.'],
  fleshmancer: ['Your bones will serve.', 'Fall, and rise for me.', 'The cult thanks you for the flesh.'],
  // (ACT 1, THE DESCENT: the Unfinished, the quarry's half-cut giant; the Carrion Queen, a bird, who can only
  // screech; the Cantor, whose voice is his weapon; the Hollow Stag, a beast, who bellows; the Drowned Eye)
  unfinished: ['The chisel never finished me.', 'Stone does not tire.', 'Lie still. Be carved.'],
  queen: ['SKRAAAAA!', 'KRAAA-AAK!', 'SKREEEEE!'],
  cantor: ['Hear the hymn.', 'Your echo is mine now.', 'Sing with me. Scream with me.'],
  stag: ['HRRAAAWWNN!', 'BRRRAAAWN!', 'HAAARRRNN!'],
  eye: ['You are seen.', 'Drown.', 'The siege is my dream. Sleep in it.'],
  // (ACT 2, THE HUSH: the Crier has no voice, the Hush took it first: his mouth open on a shout that makes no sound)
  crier: ['...'],
  // (ACT 2, THE HUSH: the Palimpsest has a page for a face and no mouth, the Order's bar of ink across where one would be:
  // its line is the rustle of its wet pages as it heaves up, a hush; words of no one's)
  palimpsest: ['Shhhhhhhhh...', 'Rrrrsssshhhh...', 'Sssshhhh.'],
  // (ACT 2, THE HUSH: floor 13's pair, the Scraper the one that greets: no mouth, the clack of its ink-black claws, and the
  // scrape of them on the floor; the Quill, a heron of pages, makes no sound at all)
  scraper: ['Klak. Klak. Skrrrrrrtch...', 'Skrrrrrrrrtch.', 'Klak-klak-klak...'],
  // (ACT 2, THE HUSH: the Rat King, "squeaking in a hundred stolen voices" (his doc): the voices it drank, the Crier's the first
  // the Order took, squeaking through it; the planning chat's helper's lines, for his yes with the pictures)
  ratking: ['Hear ye! Hear ye! ...Squeak!', "Who's there? Who's there? Who's there?", 'A hundred voices. Yours makes a hundred and one.'],
  // (ACT 2, THE HUSH: the Physician, floor 14's helper's pick: a doctor's lines, shown over his beak with no sound of a mouth: game/act1_rules/physician.ts)
  physician: ['Say ah.', "Hold still. This won't hurt.", 'Your last words, please.'],
  // (ACT 2, THE HUSH: the Censor, his mouth a bar of ink, says nothing: a silence over him as his name comes up, game/act1_rules/censor.ts)
  censor: ['...'],
  // (THE HIGH CITY: the Princess makes no sound but her vines and hooves, his pick; her one whisper is as she falls: game/act1_rules/princess.ts)
  princess: ['...'],
  // (floor 17: the Prince's lines his own, once he is built: game/act1_rules/prince.ts)
  prince: ['...'],
  // (floor 18: the Queen asks her looking-glass, as the Grimms' queen does (Margaret Hunt's translation, 1884); the rest is her
  // mirror's: game/act1_rules/gqueen.ts)
  gqueen: ['Looking-glass, Looking-glass, on the wall, who in this land is the fairest of all?'],
  // (floor 19: the dying emperor's cry in Andersen's "The Nightingale" (1843; H. P. Paull's translation, 1872), out of copyright)
  gking: ['Music! Music!'],
  // (floor 20: the Moth makes no sound at all until it dies screaming, the first sound it ever makes (his doc): a silence over it
  // as its name comes up, as the Censor's)
  moth: ['...'],
  // (ENDLESS MODE'S FINAL BOSS: his spoken lines are the sound chat's (the queue's boss-voices-and-roars): none written here yet)
  wsboss: ['...'],
};

/**
 * THE FLOORS' NAMES (the owner, 10 Oct 2026, 21:30, and his pick at 21:33, "A"): every floor, as the
 * hero comes into it, shows a styled name of its own, of its boss or its place, with the level under
 * it in a smaller hand: "Prison Level 2" (the first five, the Crypt, are the prison's levels). Behind
 * the switch; ON for the first five floors' version, his yes to a film of it, 21:49 ("Yeah man looks
 * awesome."). The names are this chat's; past the fifth floor (no set of five there yet) the deep's.
 */
export const FLOOR_NAMES = {
  on: true,
  names: ["The Warden's Tomb", "The Headsman's Yard", "The Chained One's Pit", 'The Ossuary', "The Fleshmancer's Lair"] as readonly string[],
  beyond: 'The Deep Crypt',
  /** how long the name stays, and how long it takes to come and to go, in seconds */
  secs: 3.4,
};

/**
 * The floor's name before the first dungeon's prompt: while a floor's name is up (FLOOR_NAMES.secs), the
 * prompt at the top of the screen (ui/guide.ts) waits, since it would cover the name; it comes as the name
 * goes. The owner, 12 Oct 2026, 07:45: "One thing I noticed is you cant see the warden level introduction.
 * It gets hidden by the tap to attack pop up". To the pictures of it (previews/cardfirst/floor_name_first.png), at
 * 07:51: "Looks good".
 */
export const FLOOR_CARD_FIRST = { on: true };

/** A floor's name and its level, as the floors' names give them. */
export function floorTitle(depth: number): { name: string; level: string } {
  // (ACT 1, THE DESCENT: out of the Prison and down the mountain, each floor its boss's place, his doc's names; game/act1.ts)
  const a = act1Def(depth);
  if (a) return { name: a.name, level: `${a.place}, Level ${depth}` };
  const name = FLOOR_NAMES.names[depth - 1] ?? FLOOR_NAMES.beyond;
  return { name, level: `Prison Level ${depth}` };
}

// ---------------------------------------------------------------------------------------------
// The town's two vendors.

/**
 * What each of the town's two vendors deals in. The owner, 4 Oct 2026: "two different vendors,
 * one selling martial equipment, the other selling magical equipment". As read back to him:
 * martial is swords, two-handed swords, bows, shields, quivers and armour; magical is staffs,
 * wands, focuses, rings and amulets; and "each always stocks a plain weapon of each of its
 * kinds", so that a character can always change to another weapon.
 *
 * `weapons`: its kinds of weapon. A plain one of each is always on its shelf, first; and its
 * main-hand and off-hand pieces are those weapons and what goes with them (a shield with a
 * sword, a quiver with a bow, a focus with a wand).
 * `slots`: what else is on its shelf on a visit, one rolled piece for each entry.
 * A shelf is TUNE.shopSize pieces (tests/town.test.ts holds each vendor to it).
 */
export const VENDORS: Record<VendorId, { name: string; weapons: readonly WeaponKind[]; slots: readonly Slot[] }> = {
  armourer: { name: 'Armourer', weapons: ['sword', 'greatsword', 'bow'], slots: ['mainhand', 'offhand', 'helm', 'chest', 'gloves', 'belt', 'boots'] },
  mystic: { name: 'Mystic', weapons: ['staff', 'wand'], slots: ['mainhand', 'mainhand', 'offhand', 'offhand', 'ring', 'ring', 'amulet', 'amulet'] },
};
export const VENDOR_IDS: readonly VendorId[] = ['armourer', 'mystic'];

/** NEW_WEAPONS: who stocks each new class's own weapon: the armourer the wraps and the wrench, the mystic the demonic tome. */
export const CLASS_WEAPON_VENDOR: Readonly<Record<ClassWeaponKind, VendorId>> = { wraps: 'armourer', wrench: 'armourer', tome: 'mystic' };

/**
 * What a vendor deals in for a hero of this class (game.ts rollShop): VENDORS's, and with NEW_WEAPONS on, his class's own
 * weapon too, where it is that vendor's (CLASS_WEAPON_VENDOR): a plain one on the shelf after the vendor's own plain weapons,
 * in the place of the first rolled main-hand piece, so that a shelf stays TUNE.shopSize; and his weapon among those its rolled
 * pieces may be. Any other hero, or with the switch off: VENDORS's, as it is.
 */
/**
 * ONE-HANDED SWORDS, OUT FOR NOW: none found, sold or gambled for (a sword already carried is kept). His words, 12 Nov 2026, asked
 * whether plain swords and greatswords should drop for every hero: “keep as today, and we dont need one handed swords yet.  so
 * those can stay out of the game for now until we add the gladiator who will have single sword, dual swords, or sword and shield.
 * but thats down the road a ways”. On again with the Gladiator.
 */
export const ONE_HAND_SWORDS = { on: false };

export function vendorStock(id: VendorId, cls: ClassId | null | undefined): { weapons: readonly WeaponKind[]; slots: readonly Slot[] } {
  const v0 = VENDORS[id];
  // (ONE_HAND_SWORDS off: no plain sword on the shelf; a rolled main-hand piece takes its place, so the shelf stays TUNE.shopSize)
  const cut = v0.weapons.filter((w) => w !== 'sword');
  const v = ONE_HAND_SWORDS.on || cut.length === v0.weapons.length ? v0 : { ...v0, weapons: cut, slots: ['mainhand' as Slot, ...v0.slots] };
  const own = classWeapon(cls);
  if (!own || CLASS_WEAPON_VENDOR[own] !== id) return v;
  const first = v.slots.indexOf('mainhand');
  return { weapons: [...v.weapons, own], slots: first < 0 ? v.slots.slice(0, -1) : v.slots.filter((_, i) => i !== first) };
}

/**
 * What the stranger will let the hero gamble for: a kind of thing, named as loot on the floor is
 * named (items.ts, kindName). A weapon is its own kind; an off-hand piece is named by the weapon
 * it goes with (items.ts: a shield with a sword, a quiver with a bow, a focus with a wand).
 */
export interface GambleKind {
  name: string;
  slot: Slot;
  /** Main hand: the weapon. Off hand: the weapon the piece goes with. */
  weapon: WeaponKind | null;
  /** The picture it is shown by. */
  icon: 'sword' | 'greatsword' | 'bow' | 'wand' | 'staff' | 'shield' | 'quiver' | 'focus' | 'helm' | 'armor' | 'gloves' | 'belt' | 'boots' | 'ring' | 'amulet' | ClassWeaponKind;
}
export const GAMBLE_KINDS: readonly GambleKind[] = [
  { name: 'Sword', slot: 'mainhand', weapon: 'sword', icon: 'sword' },
  { name: 'Greatsword', slot: 'mainhand', weapon: 'greatsword', icon: 'greatsword' },
  { name: 'Bow', slot: 'mainhand', weapon: 'bow', icon: 'bow' },
  { name: 'Wand', slot: 'mainhand', weapon: 'wand', icon: 'wand' },
  { name: 'Staff', slot: 'mainhand', weapon: 'staff', icon: 'staff' },
  { name: 'Shield', slot: 'offhand', weapon: 'sword', icon: 'shield' },
  { name: 'Quiver', slot: 'offhand', weapon: 'bow', icon: 'quiver' },
  { name: 'Focus', slot: 'offhand', weapon: 'wand', icon: 'focus' },
  { name: 'Helmet', slot: 'helm', weapon: null, icon: 'helm' },
  { name: 'Armour', slot: 'chest', weapon: null, icon: 'armor' },
  { name: 'Gloves', slot: 'gloves', weapon: null, icon: 'gloves' },
  { name: 'Belt', slot: 'belt', weapon: null, icon: 'belt' },
  { name: 'Boots', slot: 'boots', weapon: null, icon: 'boots' },
  { name: 'Ring', slot: 'ring', weapon: null, icon: 'ring' },
  { name: 'Amulet', slot: 'amulet', weapon: null, icon: 'amulet' },
];

/** NEW_WEAPONS: what each new class's own weapon is called, at the stranger's and over loot on the floor (items.ts, kindName). */
export const CLASS_WEAPON_NAME: Readonly<Record<ClassWeaponKind, string>> = { wraps: "Brawler's Wraps", tome: 'Demonic Tome', wrench: 'Wrench' };

/**
 * What the stranger offers a hero of this class (game.ts gamble): GAMBLE_KINDS, and with NEW_WEAPONS on his class's own
 * weapon too, after the other weapons. Any other hero, or with the switch off: GAMBLE_KINDS itself.
 */
export function gambleKinds(cls: ClassId | null | undefined): readonly GambleKind[] {
  // (ONE_HAND_SWORDS off: no sword to gamble for; the shield stays, as it goes with the Tinkerer's wrench too)
  const kinds = ONE_HAND_SWORDS.on ? GAMBLE_KINDS : GAMBLE_KINDS.filter((k) => !(k.slot === 'mainhand' && k.weapon === 'sword'));
  const own = classWeapon(cls);
  if (!own) return kinds;
  const at = kinds.filter((k) => k.slot === 'mainhand').length;
  return [...kinds.slice(0, at), { name: CLASS_WEAPON_NAME[own], slot: 'mainhand', weapon: own, icon: own }, ...kinds.slice(at)];
}

/** The town's people who have something to say (state.ts, TownVoice). */
export const TOWN_FOLK: readonly ('armourer' | 'mystic' | 'wordsmith' | 'stranger')[] = ['armourer', 'mystic', 'wordsmith', 'stranger'];

/**
 * What the town's people say when the hero walks up to them (Version 14.5). The owner, 4 Oct
 * 2026: "And give the merchants some tag lines when you move close to them. Very sparsely tho
 * don't spam the lines".
 *
 * So: a line is said only as the hero COMES within `near` tiles of someone (not while they stand
 * there), only `chance` of those times, never within `gapOne` seconds of that person's last line,
 * and never within `gapAll` seconds of anybody's (walking the length of the hall past all four
 * gets one line at most). Nobody says the same line again until they have said all of theirs.
 * To add a line, add it to a list. Keep them short: they are read over a head, as a kill line is.
 */
export const TAGS: {
  chance: number;
  near: number;
  gapOne: number;
  gapAll: number;
  lines: Record<'armourer' | 'mystic' | 'wordsmith' | 'stranger', readonly string[]>;
} = {
  chance: 0.4,
  near: 3.2,
  gapOne: 90,
  gapAll: 30,
  lines: {
    armourer: ['Still in one piece?', 'Mind the sparks.', 'Good steel. Fair price.', 'Dull blade, short life.', 'Bring it back dented.', 'Hot off the anvil.'],
    mystic: ['The stars said you would come.', 'Looking is free.', 'Careful. That one bites.', 'A ring for every finger.', 'I saw this coming.', 'Something shiny?'],
    wordsmith: ['Choose your words.', 'Words have weight.', 'Mind your language.', 'Every rune remembers.', 'Words to the wise.', 'Say it. Mean it.'],
    stranger: ['Psst.', 'Feeling lucky?', 'No refunds.', 'You never saw me.', 'Fell off a cart.', 'Got coin?'],
  },
};

// ---------------------------------------------------------------------------------------------
// Tuning

/**
 * The first word of every character: it lies in a satchel half way through their first dungeon,
 * and the first dungeon suggests which attack it is for. The owner's choice: Power for the warrior
 * (on Strike), Poison for the ranger (on Trap), an element for the mage (Flame, on the staff's
 * quick attack). Every other word is found, at random. (The ranger's Trap was the bow's slow
 * attack when he chose; since Version 12.2 it is the ranger's evasive move, and the word goes with
 * it: 2.)
 */
export interface FirstWord {
  word: WordId;
  /** The ability it is suggested for: 0 the quick attack, 1 the slow one, 2 the evasive move. */
  skill: number;
}
export const FIRST_WORD: Record<ClassId, FirstWord> = {
  warrior: { word: 'power', skill: 0 },
  ranger: { word: 'poison', skill: 2 },
  // (EACH HERO A WORD OF HIS OWN, the prison's six (types.ts WORD_TIERS): his 8 Nov 2026, “We need 6 in the prison because we have 6
  // characters and they should each get a different word”, and “I want frost for the mage and fire for the warlock.” Before: the
  // Mage Fire, the Warlock Leeching, the Tinkerer Volatile, the Brawler Power)
  mage: { word: 'frost', skill: 0 },
  warlock: { word: 'fire', skill: 0 },
  tinkerer: { word: 'lightning', skill: 0 },
  // (Heavy and Swift traded with the Warrior's armourer's word, his word of 29 Nov 2026: “wait i think we should switch heavy and
  // swift with the warrior and brawler”)
  brawler: { word: 'heavy', skill: 0 },
};

/**
 * THE FIRST LEVELS (Version 19.5). The owner, 8 Oct 2026, 20:34: "Now that we have more words,
 * I’d like to work on the game progression.  This includes the skill trees, but also how the game
 * feels early and moving up through the levels." 20:36: "I’d like you to start with only your tap
 * skill at level 1.  Level 2 you unlock tap+hold.  Level 5 you unlock swipe.  This will change the
 * dungeon mob density and difficulty.  It feels a little too abrupt to be thrown into at the
 * start". 20:39: "I’d like the fallen wordsmith to drop a quest item that you give to the wordsmith
 * in town to unlock the ability to wordsmith.  So you shouldn’t get a word in the first dungeon.
 * You’ll get your first word from the wordsmith in town and the tutorial Then you can add one
 * before word.  This works with all the starting words to put before an attack.  The next slot you
 * unlock is the second before slot.  So you can add a shaping word to your damage word.  Then you
 * unlock the after slot." 20:41: "And I’d like the quest item to power up the runes around the
 * wordsmith.  Like a battery being put in.  These animations should go to the art team". 21:05:
 * "That also means no words on monsters for dungeon 1".
 *
 * THE GAME'S OWN SINCE VERSION 19.5: his yes at 23:06, to "Put the first levels into the game as
 * Version 19.5, as in these pictures?": "Yes, now; ring art later (Recommended)" (the art chat's
 * dark ring and its powering up to come in a later version). So the switch is on, put in place with
 * the slots' levels as this file loads (`useFirstLevels`, at the foot of the slots). Switched off,
 * the game is 19.4's (tests/first_levels.test.ts), for pictures beside the new. With it on:
 *   - the abilities open by level (MOVE_OPENS): the quick attack (tap) at once, the slow one (tap
 *     and hold) at 2, the evasive move (swipe) at 5; a shut one cannot be used and has no slots;
 *   - until the wordsmith's ring is lit (`Hero.ring`) there is no wordsmithing: no slots, no word
 *     falls anywhere, and his trade is shut; the fallen wordsmith's satchel holds the QUEST ITEM
 *     (`Hero.quest`) instead of a word; brought to the wordsmith in town it lights his ring, he
 *     gives the first word (for the quick attack, in front, whatever the class: "This works with
 *     all the starting words to put before an attack"), and the slots open in the order he gave:
 *     one in front, then the second in front, then behind (SLOT_OPENS_FIRST);
 *   - the first dungeon is gentler (FIRST_DUNGEON), and no monster in it carries a word.
 * His answers to the first pictures (8 Oct, 22:19 to 22:21): the slots at 5, 7 and 10; the first
 * word, set in town, has "No special moment" (the lesson ends there); a later hero finds the ring
 * lit, "No, the ring stays lit (Recommended)" (`Meta.ring`); and a move or a slot that is not open
 * yet is not shown at all: of both, "Hide them until they open". Then, 22:23: "And I want it to be a
 * moment when your new moves unlock.  These animations should be strike skill slides over and
 * whirlwind is revealed with a flourish" (ui/hud.ts, OPENING); and 22:25: "Nice.  And I’d like the
 * first pack you run into to be a real softball.  So you get a chance to learn the movement and
 * tapping mechanic" (FIRST_DUNGEON.softball).
 */
export const FIRST_LEVELS = { on: true };

/**
 * BODIES GONE AFTER A WHILE. The owner, 17 Oct 2026, 11:37: "And let’s have corpses despawn after a set amount of time."
 * Read as (told him so): a body lies `life` seconds from its death, then fades out over the last `fade` of them, and is
 * gone; the cult's bodies the Fleshmancer raises out of (bosses.ts CORPSES) go with them. On:
 * his yes to the game's pictures of it, 17 Oct, 19:42 (16:42 his time): “Everything looks good”.
 */
export const BODIES = { on: true, life: 30, fade: 1.5 };

/**
 * BETTER LOOT. The owner, 17 Oct 2026, 11:37, of the strongholds he had played on floors 6 and 7: "And the rewards are
 * abysmal.  The loot needs to be so much better." Read (told him so): loot much better, the strongholds' rewards first.
 * Kept to his rulebook ("Gear: a few good pieces.  Every drop is worth a look, and there is little to sort"; and his 4 Oct
 * words, "yellow items should be pretty rare" early on): better more than more. A first pass, every number his to change
 * after playing it (`on`; off, the game drops as it did):
 *   the strongholds, by the words burned at the door (1, 2, 3): `hold` pieces (were 1, 2, 3), the first two rare;
 *     runedust `dust` times as much, gold `gold` times;
 *   a boss `boss` pieces (were 2; one more on floors 5 and 10 as before), the first never plain, and rare from floor `from`;
 *   a guardian `champion` pieces (was 1), with a hoard's luck (above floor `from` only the first; a floor of the descent
 *     has three or four guardians: a rare from each would be a flood of them);
 *   an elite a piece `elite` of the time (was half);
 *   a plain monster `item` of the time (was 0.03);
 *   and from floor `from` (the descent) every roll's luck `deep` times.
 */
export const LOOT2 = {
  on: true,
  from: 6,
  hold: [0, 3, 4, 6] as readonly number[],
  dust: 1.5,
  gold: 2,
  boss: 3,
  champion: 2,
  elite: 0.75,
  item: 0.04,
  deep: 1.25,
};

/**
 * THE WARRIOR'S LUNGE. The owner, 17 Oct 2026, 11:37: "And I think I want to create a new swipe for the warrior.  Lunge or
 * thrust.  A diving thrust in the direction with the sword extended.  Same distance as the leap.  Same mobility." Its look
 * (art/heroes3.ts THRUST) with his yes. `on`: his leap's blow lands at his sword's point, `ahead` tiles before him, not
 * round where he lands; its reach, its time and all else the leap's.
 */
export const LUNGE = { on: true, ahead: 1.0 };

/** ACT 2, THE HUSH: how long the Hush darkens the hero's words, once laid on (Game.hush): the planning chat's pick, told him (19 Oct): about 4 seconds, every word dark. */
export const HUSH_FOR = 4;

/**
 * THE BOSSES' LIFE PAST THE WARDEN. The owner, 17 Oct 2026, 11:37: "Bosses need more HP past the warden.  TTK is much too
 * short." Each boss's life (as game.ts spawn works it out: his kind's, by the depth, twice on floors 5 and 10) times this.
 * The Warden's stays as it is. Measured (tools/ttk_boss.ts: the test bot, never falling, at the level the bot has there,
 * from the boss's first wound to its death): each fight about three times as long (the Unfinished 96 to 292 s, the Cantor
 * 113 to 341, the Stag 154 to 471); the Queen, who now roams, 1.5 times (her fight was already twice the Unfinished's); the
 * Eye's three bars (EYE_BARS, each a whole life) his own triple.
 */
export const BOSS_LIFE: { on: boolean; times: Partial<Record<MonsterKind, number>> } = {
  on: true,
  times: { headsman: 2.5, chained: 2.5, amalgam: 2.5, fleshmancer: 2.5, unfinished: 3, queen: 1.5, cantor: 3, stag: 3, eye: 1, crier: 3, ratking: 3, palimpsest: 3, physician: 3, censor: 1.5, scraper: 3, quill: 3, princess: 1.5, prince: 1.5, gqueen: 1.5, gking: 1.5, moth: 1.5, wsboss: 2 },
};
/** The level at which each ability opens, with the first levels on: 0 the quick attack (tap), 1 the slow one (tap and hold), 2 the evasive move (swipe). */
export const MOVE_OPENS: readonly number[] = [1, 2, 5];
/**
 * The levels at which the word slots open with the first levels on, once the ring is lit: the
 * first in front at once, the second in front at 5 (his words of 4 Oct, "I want the second word
 * upgrade on skills to come at level 5"), the first behind at 7 and the second behind at 10 (his
 * words of 4 Oct, "Move the second behind to 10"); all three his answer of 8 Oct, 22:19, "2nd before
 * 5, after 7 and 10 (Recommended)".
 */
// (pulled back, 9 Oct 2026, 22:25 to 22:28: "I want you to have a little time experimenting with the words before another one is
// available"; "I think it’s still too fast.  Remember we have combining words and a skill tree to add"; asked of 10, 15
// and 20: "Okay let’s try it."; then, 22:51: "Move slot 2 back to level 4.")
// (THE ORDER CHANGED, 17 Oct 2026, 11:37: "Let’s switch the second word slot unlock to the after slot.   Third is the second
// before slot". So the second slot to open, at 4, is the first behind; the third, at 15, the second in front; the second
// behind stays at 20.)
export const SLOT_OPENS_FIRST: { front: readonly number[]; behind: readonly number[] } = { front: [1, 15], behind: [4, 20] };
/**
 * The quest item: what lies by the fallen wordsmith, and what lights the ring. His name for it, to
 * the art chat by 23:52 on 8 Oct 2026, asked what it should be: "A master rune-stone" (Version 19.5
 * went out calling it the RUNE HEART, a name of the director's; since 19.6, his, with the art
 * chat's pictures of it: art/quest3.ts).
 */
// `promptSecs`: how long its line shows at the top, on finding it and on reaching town with it (9 Oct 2026, 22:12, "The
// quest is too in your face"; asked, "A few seconds, then gone (Recommended)"). `ringSecs`: the ring's powering up before
// the wordsmith gives the word (22:12, "The wordsmith should give you the word after the altar powers up"; art/quest3.ts POWER.done).
export const QUEST_ITEM = {
  name: 'Master Rune-stone',
  the: 'the MASTER RUNE-STONE',
  promptSecs: 6,
  ringSecs: 4.7,
  // (EXITS, game/ways.ts: a new game begins in town, and the wordsmith, used, gives the quest; his line, and his prompt before it)
  ask: 'The wordsmith: "The ring is dark. Another of my craft took the MASTER RUNE-STONE down into the crypt, and never came back. Find him. Bring me the stone."',
  askPrompt: 'Wordsmith',
};
/**
 * QUEST ITEMS ARE GIVEN BY USING THE ONE THEY ARE FOR, NOT BY WALKING PAST HIM. His word, 13 Oct
 * 2026, 14:25 (to the planning chat): “I’d like the quest turn ins to be triggered by interacting
 * with the npcs not just when you walk by.” With it on, the master rune-stone is given to the
 * wordsmith when the hero uses him (the use button beside him, his prompt, or a tap on him), and
 * his prompt says so (`prompt`); walked past, nothing happens. Off until his yes to pictures of it.
 */
export const HAND_IN = { on: true, prompt: 'Wordsmith' };
/**
 * The first dungeon, gentler, with the first levels on: about half the monsters of a first
 * dungeon (its budget, against `monsterBudget(1)`'s 120), in packs of two to four, one room of
 * elites, and every blow struck in it soft (GUIDE.softDmg, everywhere in it, not only before the
 * fallen wordsmith); the boss as before, without its words.
 *
 * `softball`: THE FIRST PACK (the owner, 22:25: "Nice.  And I’d like the first pack you run into
 * to be a real softball.  So you get a chance to learn the movement and tapping mechanic"): the
 * pack nearest the way in gives way to `size` skeletons, each falling to about `hits` of the
 * character's bare quick attack, striking for `dmg` of a skeleton's blow, at `speed` tiles a
 * second (a skeleton goes 3, the hero faster).
 */
export const FIRST_DUNGEON = { budget: 60, packMin: 2, packMax: 4, eliteRooms: 1, softball: { size: 3, hits: 1.5, dmg: 0.25, speed: 2 } };
/** The ability a class's first word is for: with the first levels on, the quick attack for every class (the swipe opens only at 5). */
export function firstWordSkill(cls: ClassId): number {
  return FIRST_LEVELS.on ? 0 : FIRST_WORD[cls].skill;
}

/**
 * The first dungeon teaches as it goes (the rules call it the guide). The owner's order: a prompt
 * on how to move; on meeting the first monsters, "tap to ..., tap + hold to ..."; after a couple of
 * blows, "swipe to ..." with the dodge pointed out; half way through, a body to search with a
 * word in its satchel, and the prompt to put the word on an attack.
 */
export const GUIDE = {
  /** Tiles walked before the first prompt goes. */
  steps: 3,
  /** Blows taken before the dodge is pointed out. */
  hits: 2,
  /** The flask is pointed out when life first falls below this share. */
  lowLife: 0.4,
  /** Monsters this near, and awake, are a fight. */
  near: 10,
  /** The body, or a word on the floor, is pointed out from this far off. */
  sight: 9,
  /** Until the body is reached there is no word: monsters before it deal this share of their damage. */
  softDmg: 0.5,
  /**
   * The moment the first word is set, the dead rise round the hero so that it can be felt at once:
   * how many, their life in average hits of the character's bare quick attack, their damage as a
   * share of a dungeon skeleton's, and their pace in tiles a second.
   */
  risen: 6,
  risenHits: 1.25,
  risenDmg: 0.4,
  risenSpeed: 2.2,
};

/**
 * The owner is trying two ways of limiting the slow abilities, and wants to feel both: a cooldown
 * and no mana at all, or mana and no cooldown ("both is overkill").
 */
export const LIMITS: readonly Limit[] = ['cooldown', 'mana'];
export const MANA_MODE = {
  /** What an ability costs, as a multiple of its listed mana. */
  cost: 1.4,
  /** Mana comes back this much faster. */
  regen: 1.3,
  /** The moment an ability needs between uses, so one press is one use. */
  recover: 0.5,
  /** The evasive move costs this, and needs this moment between uses. */
  evade: 6,
  evadeRecover: 0.3,
};

/** The practice room (title screen): a seasoned throwaway character, and monsters that keep coming. */
export const PRACTICE = {
  /** The practice hero's level (every slot is open in the practice room whatever the level: Game.slots). */
  level: 10,
  /** Item level of the gear handed out (usable at level 7). */
  ilvl: 4,
  /** Monsters are as tough as in this dungeon. */
  depth: 4,
  /** Copies of every word in the pouch: one for each side of each of the three abilities (the swipe takes words since Version 12.2). */
  words: 6,
  packSize: 6,
  /** A new pack walks in when this many monsters or fewer are left. */
  refillAt: 3,
};

/**
 * THE LEVEL SELECT. The owner, 22 Oct 2026, 14:27 (Pacific): “Can you put in a level selector in the options?”; asked which
 * kind, by 14:29: “Test hero, any floor (Recommended)”, offered as: pick floor 1 to 15 and a class; start there with a hero
 * levelled and geared for that floor; not saved; your real hero untouched. A button in the start screen's Options opens a page
 * of the floors (ui/panels.ts); the hero is made by Game.forTrial. ON SINCE VERSION 24.0: shown pictures of it from the game
 * (the options, the page of floors, the class cards, a test hero on floor 6) and asked “Is the level select right as shown? Put it
 * live?”, by 14:54: “Yes, put it live (Recommended)”.
 */
export const LEVEL_SELECT = {
  on: true,
  /**
   * The level the hero comes into each floor at, 1 to 15: the level a hero has who killed every monster laid on the floors
   * before it (the experience of all of them, three floors' dice each, the middle one taken; scratch tool flscratch/xp.ts,
   * 22 Oct 2026). Seeds 11, 22 and 33 gave 1,2,5,6,8,9,11,11,12,15,16,17,18,19,20; 1,2,4,6,8,10,11,11,13,14,16,17,18,19,20;
   * and 1,3,5,7,8,10,11,12,13,15,16,17,18,19,21.
   */
  // (THE HIGH CITY, FLOOR 16: a level on from the fifteenth's, as each of the Hush's is from the last, until the floors' own dice are counted)
  level: [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21] as readonly number[],
  /** Of every three points his levels give, how many go to his class's own attribute (the rest to the other two in turn). */
  ownOfThree: 2,
};

/**
 * STRIKE, A TWO-HIT COMBO, AND A STEP FORWARD WITH EVERY SWING. The owner, 7 Oct 2026, 23:18: "I’d
 * like STRIKE to have two animations.  The first is the strike we have now.  That one always plays
 * first.  If the player taps again quickly, then the second animation, [a] downward slash, plays.
 * Back to the first if they tap again.  If it’s not tapped for a set duration, it goes back to the
 * first animation.  Like a two hit combo if you tap twice"; 23:18: "And I want him to move forward
 * a little every swing"; 23:19: "Not much, but some". ON SINCE VERSION 18.9: he saw it moving
 * (strike_combo.gif, 8 Oct 2026, 00:42, with "Put it in as it is?") and said, 07:32: "Yeah looks
 * good". The numbers are `TUNE.comboWindow`, `swingStep`, `swingStepTime`: the two swings do the
 * same harm. (Off, Strike is the one swing it was, with no step: tests/combo.test.ts.)
 */
export const COMBO = { on: true };

/**
 * THE RANGER'S ARROWS LEAVE FROM WHERE HIS PICTURE HAS THEM (the art chat, 8 Oct 2026; the owner,
 * 15:38: "the arrow that fires in the animation for shot doesn’t match the actual projectile that
 * comes out for shot"). ON SINCE VERSION 19.4, on his yes (8 Oct 2026, 20:27), switched with the
 * ranger's new stances (art/moves3.ts, RANGER_STANCES, useRangerStances). On, a hero's arrow is drawn from where the
 * point of the arrow on his string was the moment before it went (`from` tiles ahead of him: it is
 * not seen before it gets there, as it is still on the bow; `height` game pixels off the floor, at
 * which it flies), as long as that arrow (`long` game pixels, where it was 6); and a Volley's
 * arrows go up from where his bow is (`volleyFrom` tiles ahead of him, `volleyHeight` up). The
 * rules are not changed: an arrow still starts 0.4 tiles ahead of him and hits what it hits.
 * Off, as before Version 19.4: drawn from the start, 10 pixels up, 6 long; a volley from 10 pixels to
 * the right of the feet, 27 up. (tests/ranger_stances.test.ts holds the numbers to the picture's.)
 * THE RANGER BROUGHT UP (art/ranger_up.ts RANGER_UP, on 7 Nov 2026): measured again from his new release, the frame before it
 * (tools/ru_arrow_measure.ts: 0.794 tiles ahead and 22.25 up for the Shot, 0.266 and 27.63 for the Volley; before, 0.796, 22.5,
 * 0.291, 27.6).
 */
export const RANGER_ARROW = { on: true, from: 0.794, height: 22.25, long: 11, volleyFrom: 0.266, volleyHeight: 27.6 };

/**
 * ALLY DAMAGE: the hits of what fights beside him that is not his own blow, a kind of damage of its own: the Drowned Arm's tentacle
 * and the Queen's Talons' birds (game.ts allyDamage). His words, 12 Nov 2026, 13:47: “I’d like this and the tentacle to count as
 * ally damage.  So when we have co-op and support items or whatever it will scale these extra attackers”. `more`: what makes allies
 * hit harder multiplies it (nothing yet: 1).
 */
export const ALLY_DAMAGE = { more: 1 };

export const TUNE = {
  heroRadius: 0.3,
  heroSpeed: 4.6, // tiles per second
  baseLife: 60,
  /**
   * Levels (Version 11.1). The owner, 4 Oct 2026: "Leveling is too fast. Let's maybe cut it in
   * half at least."
   *   xpScale       how much experience a level takes, as a multiple of what it took until then.
   *                 Twice was tried first: because the early levels are cheap, a character still
   *                 ended the first dungeon at level 4 (it had been 5). At three times it is level
   *                 3: two level-ups in the first dungeon where there were four, and 3, 5, 6, 7
   *                 at the end of the first four dungeons where it was 5, 7 or 8, 10, 11 or 12.
   *   lifePerLevel  \ what a level gives. They were 8 and 3. With fewer levels and no more from
   *   attrPerLevel  / each, a character took a quarter to two thirds more damage per dungeon
   *                 (a bot that clears everything, counted in lives). At 12 and 5 it takes what
   *                 it took before: fewer level-ups, each worth more, and the game no harder.
   * tools/count_levels.ts prints the level at the end of each dungeon; DESIGN_NOTES section 4,
   * "Levels", has the measurements.
   */
  lifePerLevel: 12,
  attrPerLevel: 5,
  xpScale: 3,
  baseMana: 40,
  baseLifeRegen: 0.6,
  baseManaRegen: 2.5,
  baseCrit: 5,
  baseCritMult: 50,
  unarmedMin: 2,
  unarmedMax: 4,
  unarmedAps: 1.2,
  /** How much the hero slows while an attack is going out. */
  attackSlow: 0.4,
  attackSlowTime: 0.18,
  /** With the quick attack held, a slow attack's follow-through is seen out until this little of it is left (seconds). */
  attackCut: 0.12,
  /**
   * STRIKE, A TWO-HIT COMBO (`COMBO`). After a strike, the next is the SECOND SWING, the downward
   * slash, if it is begun within this many seconds of the moment it could first be begun (the
   * weapon's own time between blows); otherwise the first swing again. His "set duration".
   */
  comboWindow: 0.5,
  /** And every swing of Strike steps the hero forward this far, in tiles, over this many seconds from when it is begun (walls and monsters stop it as they stop him). */
  swingStep: 0.33,
  swingStepTime: 0.12,
  bagSize: 24,
  /** The stash in town: gear kept for later characters. */
  stashSize: 36,
  /** Items the vendor offers on each visit to town. */
  shopSize: 10,
  /** How many of the pieces the hero sells on a visit the vendor keeps, to be bought back (the oldest goes for good). */
  soldKept: 30,
  /** Selling pays this share of an item's price. */
  sellRate: 0.25,
  /**
   * The wordsmith's trade in words (Version 14.5). He has `wordStock` words for sale on each visit
   * to town, never the same word twice. One costs `wordPrice` gold for each dungeon cleared so far
   * (never less than one dungeon's worth): about what the last dungeon dropped in gold (measured by
   * tools/count_gold.ts: 280, 620, 1000, 1350, 1800 for the first five), so that words stay
   * scarce and a word bought is a dungeon's whole purse. He pays `wordSellRate` of that for a
   * word he is sold, and keeps the last `wordsSoldKept` of them on that visit to be bought back
   * for the same (as the vendors do with gear).
   */
  /**
   * The trades are open since Version 15 (the owner saw their two screens on 5 Oct 2026 and said
   * at 23:08 that everything looked great). Their rules were written for Version 14.5 with this
   * false (the wordsmith's words, the stranger's gamble, the lines the town's people say); their
   * screens are ui/trades.ts. With this false the stranger has no service, the wordsmith opens
   * the inventory alone and nobody in town speaks.
   */
  tradesOpen: true,
  wordStock: 3,
  wordPrice: 300,
  wordSellRate: 0.25,
  wordsSoldKept: 9,
  /**
   * The stranger's gamble (Version 14.5; the owner: "a shady guy in the corner that will let you
   * gamble for a random item"). A throw costs `gambleMult` times what a plain piece of that kind
   * is worth at the vendors'. What comes out is of that kind, and magic `magic` of the time,
   * rare `rare` of the time, plain the rest. `unique` is his chance of a unique piece once there
   * are any ("I want the shady guy's gamble to have a very low chance to give a unique when we
   * add them"): it is not used yet, and is here so that it is one number to set.
   */
  gambleMult: 3,
  gambleOdds: { magic: 0.35, rare: 0.1, unique: 0.005 },
  /** Words that can be burned into one dungeon. */
  planMax: 3,
  /** How close the hero must stand to use something in town. */
  useRange: 1.9,
  potionMax: 3,
  potionHeal: 0.45, // fraction of max life
  potionKills: 18, // kills per refilled charge
  sightRadius: 11,
  aggroRadius: 9,
  /** Elite monsters: how much tougher than a normal one. */
  eliteLife: 4,
  eliteDmg: 1.4,
  /**
   * Guardians (the powerful monster at the end of a side branch): tougher again than an elite, and
   * bigger. Five times the life of a monster of their kind. (A guardian is a brute, and EVERY KIND
   * OF BRUTE HAS 30% LESS LIFE SINCE VERSION 18.7: 49 where it was 70, see `MONSTERS`. The owner, 7
   * Oct 2026, 19:35: "the larger guardian mobs are just big damage sponges and could use at least
   * a 30% reduction in HP"; and at 21:10, asked whether elite brutes, which Version 18.6 had left
   * with more life than a guardian, should be cut too: "yes, every interation of that mob type".
   * Version 18.6 alone had this number at 3.5, with the brute at 70: for a guardian the same life.)
   */
  guardianLife: 5,
  guardianDmg: 1.25,
  guardianSize: 1.25,
  /**
   * A monster's attack, by the clock: it winds up for its `windup` (MONSTERS), the blow lands,
   * and for this long afterwards it does nothing else. The Warden's volley of bolts winds up for
   * less than his slam does. (The pictures are timed by these: Renderer.monsterSprite.)
   */
  monsterRecover: 0.3,
  wardenVolleyWindup: 0.7,
  /**
   * Drop chances for an ordinary monster. Loot was scaled back on 4 Oct 2026 (the owner: "let's
   * scale back the drops", to lower the clutter on the floor): about half as many pieces of gear
   * from every source, and gold in fewer, bigger piles that add up to the same gold.
   */
  dropGold: 0.25,
  /** Coins in an ordinary monster's pile, before the dungeon's depth multiplies them. */
  goldMin: 3,
  goldMax: 8,
  dropItem: 0.03,
  dropOrb: 0.06,
  /** A named monster leaves a piece of gear this often. (A guardian always leaves one.) */
  eliteItem: 0.5,
  /**
   * How much likelier than an ordinary drop a better source is to give [magic, rare] gear (the
   * chances themselves grow with the dungeons: `rarityChances` in items.ts). A named monster, a
   * chest and the rest of a boss's hoard are "better"; a guardian's piece, a vault's first and
   * the boss's first are a "hoard" (and the boss's first is never plain). Nothing is rare for
   * certain: in the first dungeons a rare piece is an event, and gear is made good with words.
   */
  betterLuck: [1.5, 2] as readonly [number, number],
  hoardLuck: [3, 4] as readonly [number, number],
  /** The vendor's stock, likewise. */
  shopLuck: [3, 2] as readonly [number, number],
  /** Pieces of gear in a chest, in the boss's hoard, and extra in the hoard of every fifth boss. */
  chestItems: 1,
  bossItems: 2,
  bossItemsFifth: 1,
  /**
   * Power words are scarce, and where they turn up is luck (the owner: "I don't want too many
   * words. They should be pretty random. I don't want a ton of words left over"). The boss of a
   * dungeon always gives up one. A named monster or a guardian carries one only sometimes (the
   * rune over its head says so); an ordinary monster or a chest holds one very rarely.
   */
  dropWord: 0.003,
  eliteCarry: 0.2,
  guardianCarry: 0.4,
  /** The first chest opened in a treasure vault, and any other chest. */
  vaultWord: 0.25,
  chestWord: 0.05,
  /**
   * The boss always gives up one word. The chance of a second grows with how deep the dungeon is
   * and with each word burned into it at the gate (a Greater Warden adds more); whatever chance is
   * left over above `bossThird` is the chance of a third.
   */
  bossExtraPerDepth: 0.06,
  bossExtraPerWord: 0.25,
  bossExtraGreater: 0.25,
  bossThird: 0.75,
  /**
   * Keeping a spare word in the Lexicon for a later character is a premium: it costs this much
   * gold, doubled for every word already kept there. (Taking one out is free.)
   */
  keepCost: 150,
  /** A word on the floor stands in its light this long before it can be taken. */
  wordStands: 1.0,
  /**
   * PICKING THINGS UP, in tiles from the hero. The owner, 7 Oct 2026, 19:13: "I need the pick up
   * range increased slightly".
   *   dropPull   gold, an orb or a word this near comes to the hero (2.6 until Version 18.5);
   *   dropTake   and is taken when it has come this near (as it always was: it is seen to arrive);
   *   gearTake   a piece of gear, which lies where it fell, is taken from this near (0.75 until
   *              18.5: it had to be all but stepped on).
   */
  dropPull: 3.2,
  dropTake: 0.75,
  gearTake: 1.1,
  /**
   * A trap (the ranger's roll leaves one where it began): seconds to arm once it is down, how near
   * a monster must step to set it off (its own size added), how long it waits, and how many may
   * lie at once (a Twin pair counts as one). The reach is a melee monster's and a little more
   * (a skeleton stands 1.25 tiles off to strike): what stood striking the ranger when they rolled
   * away sets the trap off as soon as it is armed, so the roll out of a fight is a blow struck.
   * (At 0.9, the tossed trap's, a skeleton at arm's length stood a twentieth of a tile outside it,
   * and a ranger rolling in a corner laid trap after trap that nothing set off.)
   */
  trapArm: 0.12,
  trapTrigger: 1.2,
  trapLife: 25,
  trapMax: 3,
  /**
   * Volley (the bow's slow attack): seconds the arrows are in the air before the first comes down,
   * seconds the rain lasts, seconds between arrows, and how far from where it lands an arrow hurts.
   * Twenty-four arrows, ten a second: it has to look like a rain (at twelve it was a trickle, and
   * in the pictures hardly there). What stands in the middle of the patch for the whole of it is
   * hit by about six of them, at the edge by three or four: `SKILLS.volley.dmg` is one arrow's.
   */
  volleyDelay: 0.45,
  volleyLife: 2.4,
  volleyEvery: 0.1,
  volleyHit: 0.8,
  /**
   * Aimed for the player at a monster that is coming for them (auto aim, the lock, the test bot),
   * a volley is put where the monster will be this long after the first arrow lands: it then
   * walks through the middle of the rain, or meets the hero under it.
   */
  volleyLead: 0.75,
  /** Poison: seconds it lasts (every new dose starts the time again), and the most doses that add up. */
  poisonTime: 4,
  poisonStacks: 8,
  /**
   * Orb (the staff's slow attack): seconds it stays where it was set, seconds between its waves
   * (it sends one out the moment it lands), and how many can be out at once: its cooldown is as
   * long as it lasts, so a second is only ever out beside the first for a hero whose cooldowns
   * have been shortened (another one takes the place of the older).
   */
  orbLife: 5,
  orbEvery: 1.0,
  orbMax: 2,
  /**
   * Familiar (the wand's quick attack): seconds it stays, seconds between its bolts, and how many
   * can be out at once (a fourth takes the place of the oldest).
   */
  familiarLife: 6,
  familiarEvery: 0.8,
  familiarMax: 3,
  /** Wave: with Twin in front the two go out this far to either side of the aim (radians). */
  waveFan: 0.3,
  /**
   * The attacks that go on while they are held (Whirlwind, Beam).
   * channelMinCool: let go early and the wait after it is shorter, by the part not used, but
   *   never less than this part of the whole cooldown.
   * channelWake: what the words behind such an attack leave (ground, a cloud, a rune), it leaves
   *   as it begins and again every so many seconds that it goes on.
   * beamWalk, whirlWalk: how fast the hero walks meanwhile, as a part of their speed.
   * whirlSpin: turns a second.
   */
  channelMinCool: 0.35,
  channelWake: 1.0,
  beamWalk: 0.7,
  whirlWalk: 0.9,
  whirlSpin: 1.6,
  /** Beam, with an element behind it: patches of ground are left along the line, this far apart and no more than this many. */
  beamPatchGap: 2.4,
  beamPatches: 4,
  /** Resistances never go above this. */
  resCap: 75,
  /** Frame-rate independent caps. */
  maxZones: 90,
};

/** Experience needed to go from `level` to the next (see TUNE.xpScale). */
export function xpToNext(level: number): number {
  return Math.round(TUNE.xpScale * (45 + 33 * level + 9 * level * level));
}

/**
 * The hero level at which each attack gets a second word slot: in front, and behind. (The owner:
 * "I want the second word upgrade on skills to come at level 5". Read as the first of the two,
 * which the game announces as "A second word slot has opened IN FRONT of your attacks": it came
 * at level 4. Told that the one behind came at level 8, he said: "Move the second behind to 10".)
 */
/**
 * The colours of the lines the game says in the corner of the screen ("Level 5", "Your bag is
 * full"), named by what a line is. They are the interface's own colours (ui/ui.ts, THEME, since
 * Version 13: tests/theme.test.ts holds the two together); they are written out here because the
 * rules must not reach into the interface for them.
 */
export const MSG = {
  /** An ordinary line. */
  plain: '#f0e8ff',
  /** Where you are, what level you are. */
  head: '#ffffff',
  /** News about words: the game's main business. */
  word: '#7af8f0',
  /** Something dangerous has a name. */
  foe: '#ff8a3a',
  /** Something worse is coming. */
  omen: '#ffc24a',
  /** Good news: the way home, a dungeon cleared. */
  good: '#8af078',
  /** The flasks. */
  life: '#ff9aa0',
  bad: '#ff6e80',
  /**
   * Every line of a quest, one colour. His words, 13 Nov 2026, shown the quests of floors 11 to 15: “It looks good but I don’t like
   * that the quest text are all different colors.  It should be the same color, with less info.  The quest givers should give the
   * context”. The quest's own cyan, as the QUEST line at the top.
   */
  quest: '#7af8f0',
} as const;

/**
 * The level at which each word slot of an attack opens: the first in front and the first behind
 * are there from the start, the second in front at level 5 and the second behind at level 10
 * (the owner, 4 Oct 2026: "I want the second word upgrade on skills to come at level 5", "Move the
 * second behind to 10").
 *
 * A THIRD A SIDE is his idea of the same evening, not switched on: "Depending on how crazy we
 * want to get we can add a third in front at 15 and behind at 20". Everything that draws or
 * counts slots goes by these two lists (socketCount; the inventory's ATTACKS page; the attacks
 * written on the game screen), so adding 15 and 20 here is all it takes to try it: the test
 * hook `__dbg.thirdSlots(true)` does exactly that, for pictures. What it would still need
 * before it is real: tests/words.test.ts walks every loadout of up to two words a side on
 * every attack, and three a side is some thirty times as many; nobody has measured what six
 * words on one attack do to the monsters of dungeons 11 and deeper; and a name of seven words
 * is too long for some of the places an attack's name is written.
 */
export const SLOT_OPENS: { front: number[]; behind: number[] } = { front: [1, 5], behind: [1, 10] };

/** The levels that open the second slot in front and the second behind. */
export const SLOT_LEVELS = { front: SLOT_OPENS.front[1], behind: SLOT_OPENS.behind[1] };

/** The slots as they are without the first levels (kept to put back). */
const SLOT_OPENS_BEFORE = { front: [...SLOT_OPENS.front], behind: [...SLOT_OPENS.behind] };
/**
 * THE FIRST LEVELS on (true) or off (false): the switch, and the slots' levels with it
 * (SLOT_OPENS_FIRST, or as they were). For tests and pictures; a game made after it follows it.
 */
export function useFirstLevels(on: boolean): void {
  FIRST_LEVELS.on = on;
  const want = on ? SLOT_OPENS_FIRST : SLOT_OPENS_BEFORE;
  SLOT_OPENS.front.length = 0;
  SLOT_OPENS.front.push(...want.front);
  SLOT_OPENS.behind.length = 0;
  SLOT_OPENS.behind.push(...want.behind);
  SLOT_LEVELS.front = SLOT_OPENS.front[1];
  SLOT_LEVELS.behind = SLOT_OPENS.behind[1];
}
// (the game's own: the first levels, since Version 19.5)
useFirstLevels(FIRST_LEVELS.on);

/** Sockets an ability has at a given hero level: [in front, behind]. */
export function socketCount(level: number): [number, number] {
  return [SLOT_OPENS.front.filter((lv) => level >= lv).length, SLOT_OPENS.behind.filter((lv) => level >= lv).length];
}

export const ELEMENT_NAME: Record<Element, string> = { phys: 'Physical', fire: 'Fire', frost: 'Frost', lightning: 'Lightning' };

/**
 * What the hero may say on killing something big. The owner: "lets have some cool tag lines when
 * you kill a big enemy. they can be generic or tied to the type or element of the attack. 'im just
 * warming up' with a fire attack or 'chill out' with a frost attack. make them sparse, i dont want
 * it to get repetitive but it would be a nice little flair". And then: "add tag lines that are
 * connected to your highest attribute. strength, int, or dex. i thought about class specific lines
 * but if you had a line about crushing your enemy into the dirt but youre a warrior focused
 * speccing into int then that doesnt really make sense. and some tag lines for each weapon type".
 * And: "give the three characters a different voice" ... "yeah give them class specific lines too"
 * (so each class has lines of its own, about who they are and not about how the kill was made;
 * and each sounds different saying them: see speak() in engine/audio.ts).
 *
 * A boss always earns a line. An elite earns one `chance` of the time, and never within `gap`
 * seconds of the last. The line comes from one of the lists that fit the kill (`weight` says how
 * often each kind is the one), and no line is said twice until every line that fits has been said.
 * To add a line, add it to a list. Keep them short: they are read in the middle of a fight.
 */
/**
 * WHAT A HERO SAYS AS THEY COME INTO THE DUNGEON AT THE START OF THEIR RUN. The owner, 6 Oct 2026,
 * 22:24: "Then maybe a tag line like “I smell foul magics” or “I must purge the evil of this
 * place”. Something thematic to each character". These six were put to him (his two among them)
 * and he answered "Perfect". In each hero's voice as he gave it (see QUIPS.cls). The screen
 * picks one, not the rules: it must not use up any of a run's own luck.
 */
export const ARRIVAL_LINES: Record<ClassId, readonly string[]> = {
  warrior: ['I must purge the evil of this place.', 'Something down here needs killing.'],
  ranger: ['Fresh tracks. Something hunts here.', "Quiet now. It's close."],
  mage: ['I smell foul magics.', 'Someone has been meddling down here.'],
  // (THE WARLOCK, a proposal in his voice, pact-bound and pained: his to change)
  warlock: ['It can smell them. So can I.', 'Quiet. It wants to come out.'],
  // (THE TINKERER, a proposal in her voice, a gleeful mad bomber: his to change)
  tinkerer: ['Ooh, a crowd. Perfect.', 'Stand back. Further. Bit further.'],
  // (THE BRAWLER, a proposal in his voice, a cocky old-time prizefighter: his to change)
  brawler: ['Who wants a go?', 'Come on then. All of you.'],
};

/**
 * THE STAIRS CAVE IN behind him on floor 1 (the Godot game's cave_in.gd): his line a second after the rocks come down. His ask,
 * 29 Nov 2026: “id also like a line for each class when the rocks block the stairs when you enter floor 1”, then “you know each
 * class says something about "guess ill have to find another way out" a second after the rocks come down”; the lines put to him,
 * his yes to four, and for the other two his picks: “"I'll blast a new way out." (Recommended)”, “"Trapped. Down it is, then."”.
 */
export const CAVE_IN_LINES: Record<ClassId, string> = {
  warrior: 'No way back. Only through.',
  ranger: "Guess I'll find another trail out.",
  mage: 'How tiresome. Another way out, then.',
  warlock: 'Trapped. Down it is, then.',
  tinkerer: "I'll blast a new way out.",
  brawler: "Fine. I'll punch my own way out.",
};

export const QUIPS: {
  chance: number;
  gap: number;
  weight: { boss: number; word: number; skill: number; weapon: number; attr: number; cls: number; any: number };
  word: Record<WordId, readonly string[]>;
  skill: Record<SkillId, readonly string[]>;
  weapon: Record<WeaponKind, readonly string[]>;
  attr: Record<Attr, readonly string[]>;
  cls: Record<ClassId, readonly string[]>;
  any: readonly string[];
  boss: readonly string[];
} = {
  chance: 0.3,
  gap: 45,
  weight: { boss: 3, word: 3, skill: 2, weapon: 2, attr: 2, cls: 2, any: 2 },
  /** By a word on the attack that made the kill. */
  word: {
    power: ['Big words.', 'Strong language.', 'Hit like you mean it.'],
    swift: ['Too slow.', 'Keep up.', 'Blink and you miss it.'],
    twin: ['Two for one.', 'Seeing double?', 'Once more, with feeling.'],
    fire: ["I'm just warming up.", 'Too hot for you?', 'Well done.', 'Feel the heat?'],
    frost: ['Chill out.', 'Cool it.', 'Put that on ice.', 'Cold comfort.'],
    lightning: ['Shocking.', 'Lights out.', 'Struck speechless?', 'Short circuit.'],
    leech: ['Thanks for the drink.', 'I feel better already.', "What's yours is mine."],
    volatile: ['Boom.', 'Mind the mess.', 'Handle with care.'],
    poison: ['Pick your poison.', 'Something you ate?', 'Bad for your health.'],
    heavy: ['Down you go.', 'Feel that?', 'Heavy hitter.'],
    precise: ['Right there.', 'Dead centre.', 'Through the gap.'],
    frenzied: ['More!', "Can't stop now.", 'Faster.'],
    guarding: ['Not today.', 'You missed.', 'Hold the line.'],
    // (Version 23.8: the city's words)
    pulling: ['Come here.', 'Reeled in.', 'Closer.'],
    splitting: ['Pieces.', 'Split decision.', 'Share it out.'],
    hexing: ['Cursed.', 'Bad luck.', 'Hexed.'],
    stilling: ['Hold still.', 'Time out.', 'Slow down.'],
    binding: ['Stay.', 'Tied up.', 'Knot now.'],
    // (THE LAST WORDS)
    piercing: ['Right through.', 'In one side.', 'Make a point.'],
    bleeding: ['First blood.', 'Open wide.', 'Cut deep.'],
    reaping: ['Harvest time.', 'Gathered in.', 'Reap it.'],
    culling: ['Too weak.', 'Thinned out.', 'Last breath.'],
    surging: ['Here it comes.', "Third time's the charm.", 'Swell.'],
    plundering: ['Mine now.', 'Pay up.', 'Spoils.'],
    mirroring: ['Seeing double.', 'Twice the me.', 'Reflect on that.'],
    lasting: ['Still going.', 'Here to stay.', 'Built to last.'],
    fleeting: ['Gone already.', 'Blink.', 'Quick and done.'],
    vast: ['All of you.', 'Wide open.', 'Room for everyone.'],
    // (WORDMELDING: the melded words)
    eruption: ['Lava lamp.', 'Hot rocks.', 'Blew my top.'],
    avalanche: ['Snowed under.', 'Buried.', 'Cold shoulder.'],
    thunder: ['Did you hear that?', 'Thunderstruck.', 'Loud and clear.'],
    blight: ['Rotten luck.', 'Withered.', 'Spoiled.'],
    scald: ['Hot and cold.', 'Mind the steam.', 'Cracked.'],
    wildfire: ['Spreading fast.', 'Catch!', 'Wild.'],
    fumes: ['Hold your breath.', 'Smells bad.', 'Up in smoke.'],
    hailstorm: ['Bad weather.', 'Hail.', 'Take cover.'],
    frostbite: ['Numb yet?', 'Bitter cold.', 'Bitten.'],
    contagion: ['Catching.', 'Pass it on.', 'Going around.'],
    // (Volatile's melds, behind VOLT_MELDS)
    demolition: ['Coming down.', 'Clear the area.', 'Big bang.'],
    powderkeg: ['Light the fuse.', 'Up it goes.', 'Kaboom.'],
    shatter: ['In pieces.', 'Cold snap.', 'Brittle.'],
    chainreaction: ['And another.', 'Domino.', 'Pass it along.'],
    rupture: ['Burst.', 'Messy.', 'Spread it round.'],
    // (RANK II: a ranked word speaks its word's lines: game.ts, `rankBase`)
    power2: [],
    fire2: [],
    frost2: [],
    lightning2: [],
    poison2: [],
    // (THE EIGHT MELDS ACROSS THE GROUPS)
    siphon: ['Drink up.', 'Every drop counts.', 'Bottoms up.'],
    cauterize: ['That should seal it.', 'Burn it closed.', 'All better.'],
    forking: ['Fork in the road.', 'Branching out.', 'Split the difference.'],
    shiver: ['Frozen stiff.', 'Chilled to the bone.', 'Snap freeze.'],
    sunder: ['Crack it open.', 'Down and broken.', 'Hit them while they reel.'],
    fervor: ['Feed the fire.', 'Hotter.', 'Keep it burning.'],
    rimeward: ['Frosted over.', 'A cold reception.', 'Try again.'],
    implode: ['Come closer.', 'Everyone together.', 'Collapse.'],
  },
  /** By the attack that made the kill. */
  skill: {
    strike: ['Point made.', 'Cut short.'],
    slam: ['Stay down.', 'Floored.'],
    whirlwind: ['What goes around.', 'A turn for the worse.', 'Spin doctor.'],
    leap: ['Point first.', 'Straight through.'],
    // (THE WARRIOR'S THREE WEAPONS)
    whirl: ['Round we go.', 'One turn.'],
    cleave: ['Split them.', 'Chop chop.'],
    axethrow: ['Catch.', 'It comes back.'],
    chop: ['Timber.', 'Down it comes.'],
    smash: ['Flattened.', 'The hammer falls.'],
    quake: ['The ground answers.', 'Ground shaker.'],
    charge: ['Coming through.', 'Make way.'],
    shot: ['Bullseye.', 'Right on the mark.'],
    snare: ['Caught.', 'Stay put.'],
    snipe: ['From afar.', 'Never saw it.'],
    rally: ['Sic em.', 'All together now.'],
    volley: ['Heads up.', 'Rain check?', 'Forecast: arrows.'],
    trap: ['Watch your step.', 'Walked right into it.'],
    wave: ['Swept away.', 'Making waves.', 'A sweeping statement.'],
    ball: ['Have a ball.', 'Bowled over.'],
    spear: ['Run through.', 'Point taken.'],
    orb: ['Full stop.', 'Period.', 'Give me some space.'],
    beam: ['Underlined.', 'Crossed out.', 'Line of fire.'],
    familiar: ["Teacher's pet.", 'Good help is hard to find.'],
    warp: ['Surprise.', 'Now you see me.'],
    // (THE WARLOCK's, proposals)
    hellbolt: ['Hot off the pyre.', 'Burn slowly.'],
    curse: ['Cursed for life.', 'A bad omen.'],
    smokestep: ['Vanished.', 'Gone.'],
    rake: ['Branded.', 'Torn out.'],
    damning: ['Damning evidence.', 'Damned.'],
    demonstep: ['Ripped through.', 'Smoke and mirrors.'],
    // (THE TINKERER's, proposals)
    vialtoss: ['Shake well before use.', 'Contents under pressure.'],
    contraption: ['Some assembly required.', 'Fully automated.'],
    golem: ['Good boy.', 'Wind him up, let him go.'],
    blastjump: ['Wheee!', 'Explosive exit.'],
    // (THE BRAWLER's, proposals)
    jab: ['Sharp.', 'One-two.'],
    cross: ['Right down the middle.', 'Down for the count.'],
    slip: ['Saw that coming.', 'Not even close.'],
    // (THE VETERAN)
    vpunch: ['Should have ducked.', 'Hands up next time.', 'One-two. Done.'],
    vkick: ['Out of my way.', 'Felt that one.', 'Shin meets face.'],
    vjump: ['Up here.', 'From above.'],
  },
  /** By the weapon in hand. */
  weapon: {
    sword: ['Sharp answer.', 'Mightier than the pen.', 'Cut and dried.'],
    greatsword: ['Cut down to size.', 'Big sword. Short fight.'],
    battleaxe: ['Axe me anything.', 'An axe to grind.'],
    warhammer: ['Hammered.', 'Nailed it.'],
    bow: ['Nock, nock.', 'Straight to the point.', 'Loosed and lost.'],
    wand: ['Wave goodbye.', 'A flick of the wrist.', 'Spelled it out.'],
    staff: ['Staff meeting adjourned.', 'Walk softly.'],
    // (THE NEW CLASSES' WEAPONS, behind NEW_WEAPONS: proposals, his to change)
    wraps: ['Wrapped up.', 'Knuckle down.'],
    tome: ['Pact sealed.', 'Terms and conditions apply.'],
    wrench: ['Spanner in the works.', 'Tightened up.'],
  },
  /** By the hero's highest attribute (gear counted), whatever their class. */
  attr: {
    str: ['Into the dirt.', 'Brute force works.', 'Crushed.', 'Heavy lifting.'],
    dex: ['Never saw it coming.', 'Too quick for you.', 'Light on my feet.', 'Missed me.'],
    int: ['Outsmarted.', 'I did my homework.', 'Mind over monster.', 'Knowledge is power.'],
  },
  /**
   * By who the hero is. The owner: "the warrior very deep and gruff", "the ranger stoic and laconic,
   * like a hunter in woods that doesnt want to spook anything around him", "give the mage a british
   * accent". Never about how the kill was made (a warrior may be all Intelligence).
   */
  cls: {
    warrior: ['Hmph.', 'Done.', 'Was that it?', 'Stay dead.', 'Weak.'],
    ranger: ['Clean.', 'One less.', 'Quiet now.', 'Easy.', 'Hush.'],
    mage: ['Elementary.', 'Quite.', 'Jolly good.', 'Tut, tut.', 'How dreadfully dull.', 'Class dismissed.', 'A spark, at best.'],
    // (THE WARLOCK, a proposal: hoarse, pained, the thing in him enjoying it)
    warlock: ['It liked that.', 'Feed it.', 'Not yet.', 'Burn.', 'Hungry, are we?'],
    // (THE TINKERER, a proposal: gleeful, a bit reckless)
    tinkerer: ['Ha! Again!', 'Kaboom!', 'Oops. Not sorry.', 'That one works.', 'Needs more bang.'],
    // (THE BRAWLER, a proposal: cocky, a prizefighter)
    brawler: ['Next!', 'And stay there.', 'Who else?', 'Glass jaw.', 'Ding ding.'],
  },
  /** For any kill. The library is never far away: the hero is a child dreaming in detention. */
  any: ['Too late.', 'Silence suits you.', 'Next.', 'Is that all?', 'Back where you belong.', 'Case closed.', 'Not a word.', 'Mark my words.'],
  /** For the boss of a dungeon. */
  boss: ['End of the line.', 'The end.', 'And that is the last word.', 'Done and dusted.', 'Tapped out.'],
};
