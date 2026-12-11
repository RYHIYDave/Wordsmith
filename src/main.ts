// Entry point: builds the art, then runs the frame loop that ties input, rules, drawing and
// interface together.

import { LONGER, LOOKOUT_ART } from './game/longer_floors';
import { LEVELS2 } from './game/levels2';
import { CELL_ROW } from './game/cell_row_way';
import { OPEN_ROOMS } from './game/open_rooms';
import { TEMPLE_DOOR } from './art/temple_door';
import { STORIES } from './game/stories';
import { LAIR_STORY } from './art/lair_story';
import { actsOf } from './game/bosses';
import { ENEMY_MOVES, useEnemyMoves } from './game/enemy_moves';
// (FLOORS 8 AND 9 FROM HIS PHONE: the switch, for the playtests' pictures: game/f8f9.ts)
import { F8F9_FIX } from './game/f8f9';
import { F9_LAIRS } from './game/f9_lairs';
import { CENSOR2 } from './art/censor2_art';
import { MOTH2 } from './art/moth2_switch';
import { FLESH2 } from './art/fm2_switch';
import { FLOOR_LOOKS, useFloorLooks } from './game/floor_looks';
import { ALL_OF_IT, useAllOfIt } from './game/all_of_it';
import { DOOR_WALLS, WHOLE_WALLS, BACK_STAND } from './render/walls';
import { GROUNDS_ALL } from './render/grounds';
import type { MonsterKind } from './game/types';
import { ARCHER3, FIGURE_SIZE, SKELETON3, figureOf, makeBestiary, useActionF1, useActionF2, useActionF3, useActionF4, useCensor2, useMonsterAttacks, useNewMonsters } from './art/bestiary';
import { BOW_SKINS, STAFF_SKINS, TOME_SKINS, WARRIOR_SKINS, WRAP_SKINS, WRENCH_SKINS, makeHeroArt, wornSkin } from './art/heroes';
import type { HeroPlace } from './art/heroes';
import { makeHeroArt3, THRUST } from './art/heroes3';
import { tinkererAhead } from './art/tinkerer_art';
import { GOLEM_ROCKET } from './art/golem_rocket_fx';
import { useComboMends, useMageStances, useRangerStances, useWild } from './art/moves3';
import { makeIconArt, useMeldArt, useWordArt } from './art/icons';
import { ITEMS_A } from './art/items_a';
import { UNIQUE_ART } from './art/items_unique';
import { MELD_DROPS, makeMeldDropsArt } from './art/meld_drops';
import { HEAVY, PAINTING } from './art/kit';
import { makeSpellArt } from './art/spells';
import { WALLS_BLOCKS, WALLS_FADING, WALL_LOOK, edgesOf, makeGroundArt, setWallLook } from './art/ground';
import { makeGateArt } from './art/gates';
import { makeHazardArt } from './art/hazards';
import { TRAPS } from './game/traps';
import { MODES } from './game/modes';
import { SWAP_MOVES, TALENTS, TALENTS2, WARRIOR_TREE2, heavyDrawn } from './game/talents';
import { TWIN_AXES_SHOWN } from './render/figure';
import { WEAPON_LEAPS } from './render/wild';
import { QUEST_MARKS, SPEAK_NEW } from './game/quest_marks';
import { SMALL_NOTES } from './art/small_notes';
import { onTop } from './game/act2/quiettower';
import { VETERAN } from './game/veteran';
import { RIME_SHADE_ON } from './art/rime_shade';
import type { WallLook } from './art/ground';
import { makeDungeonProps } from './art/props';
import { CRYPT, forgetCrypt } from './art/crypt';
import { floorLook, forgetPieces, lookGates, lookGround, lookGroundSteps, lookHazards, lookPieceSteps, lookProps } from './art/floors';
import type { LoadStep } from './engine/steps';
import { YARD } from './art/yard';
import { YARD_GATE, makeYardGateArt } from './art/yard_gate';
import { PRISON_GATE, makePrisonGateArt } from './art/prison_gate';
import { CHAPEL } from './art/chapel';
import { CHAPEL_GATE, makeChapelGateArt } from './art/chapel_gate';
import { LAIR_TEMPLE } from './art/lair_temple';
import { LAIR_GATE, makeLairGateArt } from './art/lair_gate';
import { TOMB } from './art/tomb';
import { CASTLE_THEME } from './art/castle_hall';
import { TOMB_GATE, makeTombGateArt } from './art/tomb_gate';
import { PRISON } from './art/prison';
import { FLOOR_SETS } from './game/first5';
import { FIRST5 } from './game/ways';
import { momentKeys, stairKey } from './art/films';
import type { CryptMarks } from './art/crypt';
import { CRYPT_LAYOUT, CRYPT_LITTER } from './game/dungeon';
import { makeTownProps } from './art/town';
import { CITY } from './art/hub2';
import { RIM_THEME } from './art/shaft_town';
import { ENDLESS_TOWN } from './art/shaft_rim';
import { RIM_RULES, onWayOut, roundStep } from './game/rim';
import { isCamp } from './game/camp';
import { isTownsperson, townSprite } from './art/townscene';
import { makeTownsfolk } from './art/townsfolk';
import { SMITH3 } from './art/smith3';
import { TOWNSFOLK3, TOWNSFOLK3_FILES, TOWNSFOLK3_HEAVY, folkLists, smithDark3, townsfolk3Shown } from './art/townsfolk3';
import { MYSTIC_HEAD } from './dev/sculpt_townsfolk';
import { POWER, QUEST3, makeStoneArt } from './art/quest3';
import { makeTitleArt } from './art/title';
import { makeSmithTitle } from './art/title_smith';
import type { SmithTake } from './art/title_smith';
import { SMITH2_CHOSEN, makeSmith2Title } from './art/title_smith2';
import { TITLE_SMITH3, makeSmith3Title } from './art/title_smith3';
import { TITLE_RING, makeRingTitle } from './art/title_ring';
import { LOADING_RING, makeLoadingRing } from './art/loading_ring';
import type { LoadingRing } from './art/loading_ring';
import { botStep, newBot } from './dev/bot';
import type { BotState } from './dev/bot';
import { footstep, heroVoice, initAudio, isMuted, levelMusic, musicDetail, recordedDetail, recordedState, setLoops, setMuffled, setMuted, sfx, sfxNamed, soundHeard, speak, speakBoss, titleMusic, warmAlso, warmNamed, warmRecorded, warmSteps, worldSound } from './engine/audio';
import { OWL_HOOT, RIM_SOUNDS, STEP_EVERY, WORLD_SOUNDS, ambientWants, byNearness, groundOf, hushFloor, loopWants } from './game/world_sounds';
import { fightMusic, fightWas, musicPlace } from './game/level_music';
import { MOMENT_VOL, sceneSoundsOf } from './game/scene_sounds';
import { owlFrameAt } from './art/hall_owl';
import { CASTLE_HALL, CASTLE_OWL_AT } from './art/castle_hall';
import { soundsOf } from './game/sound_families';
import type { Speaker, SpeakerVoice } from './engine/audio';
import { MISSING_GLYPHS, drawText, textWidth } from './engine/font';
import { Input } from './engine/input';
import { LEDGE_H, screenDirToWorld, sx as isoSX, sy as isoSY, toWorldX, toWorldY } from './engine/iso';
import { WARLOCK, WARLOCK_TUNE, playableClasses } from './game/warlock';
import { BTN, GAMEPAD, PAD_USE, Pad } from './engine/gamepad';
import { sheetCuts, sheetWhere, spriteCovers } from './engine/px';
import type { Sprite } from './engine/px';
import { EVEN_PIXELS, RES, createScreen } from './engine/screen';
import { ACT2_WALLS } from './render/act2_walls';
import { CITY_TOWN_CLEAR } from './art/hub2_camp';
import { ARC_CHAIN, ARRIVAL_LINES, BODIES, BOSS_INTRO, CLASSES, COMBO, FIRST_LEVELS, FLOOR_CARD_FIRST, FLOOR_NAMES, HAND_IN, LEVEL_SELECT, MONSTER_ATTACKS, NEW_MONSTERS, NEW_WEAPONS, OWN_MOVES, PACK_LOOK, SKILLS, SLOT_OPENS, TUNE, useFirstLevels } from './game/defs';
import type { Limit } from './game/defs';
import { ALTAR_GOES } from './game/act1_holds';
import { DRESS_EDGES } from './game/act1_dress';
import { HOLD_HALLWAY, PINE_PATH } from './game/act1_layout';
import { ARRIVALS } from './game/arrivals';
import { PILLARS, QUESTS610 } from './game/quests610';
import { CANDLES_BY_WALL } from './game/first5';
import { drawBossCard, drawFloorCard } from './ui/cards';
import { ENDLESS_FANFARE, drawEndlessCard, drawEndlessSplash } from './ui/endless_fanfare';
import { readyEndlessSplash, releaseEndlessSplash } from './ui/endless_splash_draw';
import type { BossCard, FloorCard } from './ui/cards';
import { DOORS, doorMiddle, doorTiles } from './game/doors';
import { EXITS, WAYS, errandWalk, onwardKey, stairMiddle, startKey, topStep } from './game/ways';
import { MIX, RELIEF } from './game/dungeon';
import { Game, cleanMeta } from './game/game';
import { ENDLESS, ENDLESS_CARD_MORE, endlessFloorFor, endlessName } from './game/endless';
import { ENDLESS_KEY } from './game/endless_key';
import { ACT2, HIGH_CITY, lastFloor } from './game/act1';
import { BOSS_CALLS } from './game/boss_calls';
import { chimeNow } from './game/act2/masque_rules';
import { MELD, RANK2, STONE_RISE, VOLT_MELDS, savedMeta } from './game/melds';
import type { RunSave } from './game/game';
import { SHAPES } from './game/level';
import type { Hall } from './game/level';
import { LOCK, LockOn, aimAhead, autoTargets, placedAim } from './game/lock';
import { AIM_MODES, emptyControls } from './game/state';
import { fineDir, fineGoal, flowDir, flowField, lineOfSight } from './game/nav';
import type { AimMode, Controls, GameEvent, Level, Meta, Monster, PropInst, Station, TownVoice } from './game/state';
import { rollItem } from './game/items';
import { RNG } from './engine/rng';
import { ALL_CLASS_IDS, CLASS_IDS, MELD8_IDS, MELD_IDS, VOLT_MELD_IDS, WORD_IDS } from './game/types';
import type { ClassId, Item, MeldId, Rarity, Slot, WordId } from './game/types';
import { Fx, WORD_HUE, wx, wy } from './render/fx';
import { PICTURE_LEAN, NAME_LIFT, PAINT_DEFER, Renderer, STATION_NAME } from './render/render';
import { PAINTER_MARK, Painter, paintWorkerMain } from './render/painter';
import { BakedHeroes, PACKS } from './render/baked';
import { BakedTownsfolk, TOWNSFOLK_BAKED } from './render/townsfolk_baked';
import { BakedMonsters, CUT_MS, MONSTERS_BAKED, bringsOf } from './render/monsters_baked';
import { formOf as reflectionForm } from './game/act1_rules/reflection';
import { HEAVY_FIGURES, framesOf, paintOrder } from './art/bestiary';
import { heroSides } from './art/sides';
import type { MonsterFigure } from './art/bestiary';
import { act1Stages } from './art/act1_figs/index';
import { movesOf } from './game/defs';
import { QUESTS15 } from './game/quests15';
import { TOPS_CACHE } from './render/tops_cache';
import type { Art } from './render/render';
import { drawHud, drawMap } from './ui/hud';
import type { HudIn, HudOut } from './ui/hud';
import { guideAttack, guideBanner, huntBanner, questBanner } from './ui/guide';
import { WORD_HALF, WORD_LEX, WORD_ROOM, drawInventory, gameRect, newInvUi, resetInvUi } from './ui/inventory';
import { EXIT_LABELS, exitLabels } from './game/exit_labels';
import { BELL_MARK } from './render/bell_mark';
import { FRONT_NAMES, HALL_LOOK, OWN_FRONTS } from './game/act1_dress';
import { LOW_STACKS } from './art/low_stacks';
import { FLOW } from './art/flowing';
import { AISLES_CLEAR } from './game/act2/library';
import { LEAP_WATER } from './game/water';
import type { Side } from './ui/inventory';
import { drawLexicon, lexiconSide, newLexUi } from './ui/lexicon';
// (THE LEXICON'S 28 WORDS: the art chat's ways to lay out its stones, a mock-up behind LEX28: its playtest's hands only)
import { demoLex28 } from './ui/lexicon28';
import { CARDS3, ENTER_OUT, UNIQUE_PIPS, drawDeath, drawLevelUp, drawPause, drawTitle, enterLength, newPanels, newTitleUi, wakeLine } from './ui/panels';
import type { SmithPicture } from './ui/panels';
import { altarSide, gateSide, stashSide, vendorSide } from './ui/town';
import { gambleSide, wordsmithSide } from './ui/trades';
import { cardsOpen, cardsSide } from './ui/royal_cards';
import { meldOpen, meldSide } from './ui/meld';
import { THEME, Ui } from './ui/ui';
import { WORDS3, demo3, events3 } from './render/words3';
import { MELD3, MELD_GLYPH, MELD_RAMP, demoM3, eventsM3 } from './render/melds3';
import { BINDING3, demoB3, eventsB3 } from './render/binding3';
// (THE SEVEN NEW WORDS' LOOKS, the art chat's mock-up behind a switch that is off: its playtest's hands only)
import { W7_GLYPH, W7_RAMP, W7_WORDS, WORDS7_LOOK, demoW7, eventsW7, soundsW7 } from './render/words7';
// (HIS THREE NEW WORDS' LOOKS, the art chat's mock-up behind a switch that is off: its playtest's hands only)
import { W10_GLYPH, W10_RAMP, W10_WORDS, WORDS10_LOOK, demoW10, eventsW10 } from './render/words10';
// (THE TEN NEW WORDS' SOUNDS, the sound chat's sixth batch: game/word_sounds.ts)
import { PAGE_TURN, WORD_SOUND, WORD_SOUNDS, wordSoundsOf } from './game/word_sounds';
import type { WordSound } from './game/word_sounds';
// (THE EIGHT MELDS' SOUNDS, the sound chat's twelfth batch: game/meld8_sounds.ts)
import { MELD8_SOUNDS, meld8SoundsOf } from './game/meld8_sounds';
import { VOLATILE3, demoV3, eventsV3 } from './render/volatile3';
import { M8_GLYPH, M8_LOOK, M8_RAMP, MELDS8_LOOK } from './render/melds8';
import { MELDS8 } from './game/melds8';
import type { M8Event } from './render/melds8';
import { act1Fx } from './render/act1_fx';
import { forgetUnusedPictures } from './render/act1_fx/kept';
import { mothFxBytes } from './render/act1_fx/moth';
import { COLOSSUS, GAZE2_AIMED, onStoneOrJetty, worldToStone } from './game/colossus_fight';
import { ITEM_WORDS, MELD_LINE, POISON_DMG } from './game/items';
import { FOE_WORDS } from './game/defs';
import { FOE_TUNE } from './game/foe_melds';
import { LEVEL_UNIQUES, SET1, UNIQUES, uniqueOf } from './game/uniques';
import { UNIQUE_PLAY } from './render/unique_play';
import { SET1_LOOK } from './render/set1_fx';
import { ART_TWEAKS } from './art/tweaks';

declare const __BUILD__: string;
/** (a page built to begin at something to try: tools/build.mjs --try) */
declare const __TRY__: string | undefined;
/** THE TRY-OUT PAGE (tools/build_tryout.mjs): its options offer a seasoned hero, straight to a floor. Absent in every other build. */
declare const __TRYOUT__: boolean | undefined;
const TRYOUT = typeof __TRYOUT__ !== 'undefined' && __TRYOUT__ === true;
/**
 * THE UNIQUE ITEMS' TEST PAGE (tools/uniques_try_page.mjs, or `#try=uniques`): on only there. With it on the level select's
 * test hero and the practice room's are handed every unique they could find (Game.giftUniques). Off in the game.
 */
const TRY_UNIQUES = { on: false };

/**
 * THE PAINTER (render/painter.ts): this script's own text, as the page holds it, for making the painter's
 * worker from. It can only be asked for here, while the script is first being run. (None: a page that
 * was not put together as the game's is, or the worker itself. Then there is no painter, and the game
 * paints for itself.)
 */
const SOURCE: string | null = (() => {
  try {
    const me = typeof document !== 'undefined' ? document.currentScript : null;
    const text = me ? me.textContent : null;
    return text && text.includes(PAINTER_MARK) ? text : null;
  } catch {
    return null;
  }
})();

/** Working title only. Change it here. */
// (the owner, 4 Oct 2026: "Let's try Wordsmith for now"; before that it was Wordhoard)
const TITLE = 'WORDSMITH';
/**
 * How long a fallen hero is shown before the words YOU DIED come up over them, in seconds: their
 * fall (about a second and a half: each hero's `fall`, art/hero_*.ts) and a moment of stillness.
 */
const FALL_SEEN = 2;
/** What each hero says when their voice is tried out on the class cards. */
const VOICE_SAMPLE: Record<ClassId, string> = { warrior: 'Was that it?', ranger: 'Quiet now.', mage: 'Jolly good.', warlock: 'Feed it.', tinkerer: 'Boom.', brawler: 'Next!' };
/** Where everything is kept between visits (this browser only): the run in progress, the Lexicon and the stash. */
const SAVE_KEY = 'arpg.save';
/** Build 1 kept only the run, under this name. Still read, so an old run carries over. */
const OLD_SAVE_KEY = 'arpg.run';

/**
 * Things in the world that are used by standing next to them: the town's services, the way home from a dungeon, the fallen wordsmith.
 * (THE WAYS, game/ways.ts, behind WAYS: a waypoint, stood on and used; and 'through', a way that is
 * taken by walking into it, the stairwell's top step or a gate's doorway: there is nothing to press.)
 */
type Spot = Station | 'portal' | 'body' | 'way' | 'through';
/**
 * The town's furniture that counts, when it is touched, as the person whose it is: the anvil and
 * the forge are the armourer, the tent and the trader in it are the mystic (whose service is used
 * from the table of wares, across from him), the slab of runes is the wordsmith.
 */
const SPOT_OF: Partial<Record<PropInst['kind'], Station>> = { anvil: 'armourer', forge: 'armourer', mystic: 'mystic', tentBack: 'mystic', runeSlab: 'wordsmith' };
/** How much of the screen each one covers, for fingers: [half width, height above its floor point] in game pixels. */
const SPOT_SIZE: Record<Spot | 'anvil' | 'forge' | 'tentBack' | 'runeSlab', readonly [number, number]> = {
  // (the gate is an arch in the wall, 64 wide and 55 high: its service is used from the floor before it)
  gate: [34, 70],
  portal: [26, 60],
  body: [22, 20],
  // (THE WAYS: a waypoint's dais, a tile and a half across, and the motes over it; the stairwell's opening, 2.4 tiles by 1.25, from its middle)
  way: [24, 26],
  through: [30, 16],
  wordsmith: [18, 54],
  armourer: [18, 54],
  // (the mystic's is his table of wares, and what stands on it; and, by SPOT_OF, the trader behind it)
  // (Version 14.5: the town's things stand on the grid, and the sizes are those of what is drawn now:
  // the table runs along the grid, the tent is a canopy, the forge has its hood and flue)
  mystic: [34, 40],
  lexicon: [18, 44],
  stash: [20, 28],
  // (the shady man in his corner: his gamble, once the trades are open)
  stranger: [18, 54],
  anvil: [14, 26],
  forge: [20, 66],
  // (the tent is touched where it is painted, not by this box: SPOT_PAINTED. Of the box only its
  // middle is used, to say which of two things a touch is nearer to)
  tentBack: [40, 84],
  runeSlab: [18, 34],
};
/**
 * The things that are touched where they are PAINTED, and nowhere else, instead of by a box round
 * them. The boxes are for fingers, and suit what is no bigger than a finger. The tent is far
 * bigger, and no box: a roof that runs along the grid, with open floor on the screen in three of
 * the corners of any box that holds it. One of those corners is the floor before the gate, which
 * on the screen is where the roof's far corner comes to (Version 14.5: with a box round the tent,
 * a click on the gate's threshold sent the hero to the trader, and so did a click on the open
 * floor on the way to the smithy).
 */
const SPOT_PAINTED: ReadonlySet<PropInst['kind']> = new Set<PropInst['kind']>(['tentBack']);

interface SaveFile {
  v: 2;
  run: RunSave | null;
  meta: Meta;
}

/** The claude.ai page viewer's update hook: lets a new version of the page pick up where the old one was. Absent everywhere else. */
interface HotHook {
  ready?: (fn: (data: unknown) => void) => void;
  snapshot?: (fn: () => unknown) => void;
  data?: unknown;
}

/**
 * The town's services that have half the screen beside the inventory (Version 14.3: the owner,
 * "Vendors, stash, and lexicon would take up the left side so you would have access to your
 * inventory on the right side"). With the trades open (TUNE.tradesOpen) the wordsmith and the
 * stranger are two more (ui/trades.ts); until then the wordsmith opens the inventory alone, and
 * the stranger has nothing to offer.
 */
const TOWN_PANELS: readonly string[] = TUNE.tradesOpen ? ['gate', 'vendor', 'lexicon', 'stash', 'wordsmith', 'stranger'] : ['gate', 'vendor', 'lexicon', 'stash'];
/** The voice each of the town's people speaks a line in (the heroes' voices, more quietly: they have none of their own yet). */
const TOWN_VOICE: Record<TownVoice, readonly [Speaker, SpeakerVoice]> = { armourer: ['warrior', 'male'], mystic: ['mage', 'male'], wordsmith: ['mage', 'male'], stranger: ['ranger', 'male'] };
/** The inventory is on the screen: by itself, or beside one of those. */
const withInventory = (open: string): boolean => open === 'inv' || open === 'altar' || TOWN_PANELS.includes(open);

function start(carried: unknown, hot: HotHook | undefined): void {
  const scr = createScreen();
  scr.canvas.style.cursor = 'crosshair';
  // (THE TOWN'S PEOPLE SCULPTED, art/townsfolk3.ts: they are the town's people where their frames baked to files are to be had,
  // which is known before they are made: render/townsfolk_baked.ts)
  TOWNSFOLK3_FILES.had = BakedTownsfolk.toBeHad();
  const art: Art = {
    ground: makeGroundArt(),
    props: makeDungeonProps(),
    gates: makeGateArt(),
    hazards: makeHazardArt(),
    town: makeTownProps(),
    folk: makeTownsfolk(),
    // THE HEROES PAINTED OVER THE BONES (art/heroes3.ts) ARE THE GAME'S from Version 16: the
    // battle mage, the warrior in the pig-faced helm, the ranger with the moustache (the owner,
    // 7 Oct 2026, 00:34: "im happy with all three.  run the tests, throw them in the game").
    // The first heroes (art/heroes.ts) are still painted for a page opened with #heroes=old, so
    // that a picture of before and after can be made.
    heroes: new URLSearchParams(location.hash.slice(1)).get('heroes') === 'old' ? makeHeroArt() : makeHeroArt3(),
    bestiary: makeBestiary(),
    icons: makeIconArt(),
    spells: makeSpellArt(),
    // (THE MASTER RUNE-STONE, art/quest3.ts: a mock-up behind QUEST3, off; its pictures are painted the first time they are shown)
    quest: makeStoneArt(),
    // (RUNEDUST AND THE MELDSTONE, art/meld_drops.ts: a mock-up behind MELD_DROPS, off; painted the first time they are shown)
    meldDrops: makeMeldDropsArt(),
  };
  // WORDMELDING'S LOOKS (render/melds3.ts, MELD3: on at his word, 21 Oct 2026, “Yes, turn them on (Recommended)”): the melded
  // words' own colours and runes, as drawn there, in place of the placeholders
  if (MELD3.on) {
    useMeldArt(art.icons, MELD_RAMP, MELD_GLYPH);
    for (const w of MELD_IDS) WORD_HUE[w] = MELD_RAMP[w][3];
  }
  // VOLATILE'S FIVE MELDS' LOOKS (render/volatile3.ts, VOLATILE3: on since Version 23.9, his yes of 22 Oct, by 07:46): their own
  // colours and runes, the art chat's, in place of the placeholders in art/icons.ts and render/fx.ts (melds3's tables carry them)
  if (VOLATILE3.on) {
    useMeldArt(art.icons, MELD_RAMP, MELD_GLYPH, VOLT_MELD_IDS);
    for (const w of VOLT_MELD_IDS) WORD_HUE[w] = MELD_RAMP[w][3];
  }
  // THE EIGHT MELDS ACROSS THE GROUPS' LOOKS (render/melds8.ts MELDS8_LOOK, the art chat's, his yes of 12 Nov 2026, with their
  // rules, game/melds8.ts MELDS8): their own colours and runes in place of the placeholders
  if (MELDS8.on && MELDS8_LOOK.on) {
    useMeldArt(art.icons, M8_RAMP as unknown as Record<MeldId, readonly string[]>, M8_GLYPH as unknown as Record<MeldId, readonly string[]>, MELD8_IDS);
    for (const w of MELD8_IDS) WORD_HUE[w] = (M8_RAMP as unknown as Record<string, readonly string[]>)[w][3];
  }
  // THE TEN NEW WORDS' LOOKS (render/words7.ts WORDS7_LOOK, the seven; render/words10.ts WORDS10_LOOK, his three: on since the
  // ten words went live, his yes to their films in the art chat, 9 Nov 2026, “Yes, hand all ten to main (Recommended)”): their
  // own colours and runes, the art chat's, in place of the placeholders in art/icons.ts and render/fx.ts
  if (WORDS7_LOOK.on) {
    useWordArt(art.icons, W7_RAMP, W7_GLYPH, W7_WORDS);
    for (const w of W7_WORDS) WORD_HUE[w] = W7_RAMP[w][3];
  }
  if (WORDS10_LOOK.on) {
    useWordArt(art.icons, W10_RAMP, W10_GLYPH, W10_WORDS);
    for (const w of W10_WORDS) WORD_HUE[w] = W10_RAMP[w][3];
  }
  // RUNEDUST AND THE MELDSTONE DRAWN (art/meld_drops.ts, behind MELD_DROPS): switched on, the rules hold the
  // Fleshmancer's runedust and Meldstone under the floor while he is dragged down (game/melds.ts STONE_RISE),
  // and the screens show the new runedust; off, the stand-ins, as before.
  const dustStandIn = art.icons.runedust;
  const useMeldDrops = (on: boolean): void => {
    MELD_DROPS.on = on;
    STONE_RISE.on = on;
    art.icons.runedust = on && art.meldDrops ? art.meldDrops.icon : dustStandIn;
  };
  useMeldDrops(MELD_DROPS.on);
  // THE CRYPT (art/crypt.ts, behind CRYPT, off): each of its floors has a ground and props of its
  // own, swapped in as the hero goes down; the vault's are the town's, and every dungeon's with it off.
  const vault = { ground: art.ground, props: art.props, gates: art.gates, hazards: art.hazards };
  let cryptShown = 0;
  // (EXITS, game/camp.ts: THE CAMP INSIDE VELLUM'S GATE: the town's own things and its fires in the city's stone, art/hub2.ts CITY,
  // made the first time it is reached; the prison town's kept for going back to it)
  let campShown = false;
  let hallTown = art.town;
  // (THE FIRST TOWN AS THE CASTLE'S HALL, behind CASTLE_HALL: whether its own things are the town's now, and its floor's edges)
  let hallShown = false;
  let hallEdges: ReturnType<typeof edgesOf> | null = null;
  let cityArt: { town: typeof art.town; props: typeof art.props } | null = null;
  // (THE SHAFT'S RIM, behind ENDLESS_TOWN: whether its own things are the town's now)
  let rimShown = false;
  let rimArt: { town: typeof art.town } | null = null;
  /** The two pictures behind the starting screen. */
  const titleArt = makeTitleArt();
  // WHICH START SCREEN. 'library' is the one the game has had since Version 11 (the library that
  // turns into the dream). The owner asked on 5 Oct 2026 for the wordsmith alone at his forge
  // table, the whole screen, the menu along the bottom (drawSmithMenu in ui/panels.ts). 'smith'
  // was the first painting of that (art/title_smith.ts: a bust behind his table, four moments),
  // which he was not sold on; 'floor' is the one he chose from the sketches that followed
  // (art/title_smith2.ts: the old skald leaning over us, seen from the floor). IT WAS 'library'
  // until he had seen the new one finished, moving, to his recipe (sent 20:46 on 5 Oct 2026) and
  // said yes (23:08: "everything else looks great"): 'floor' since Version 15. The test hook
  // `__dbg.titleLook('library')` still shows the old one. A picture is painted the first time
  // it is asked for.
  // 'smith3' is the same picture made new for the wordsmith as he is since Version 19.6 (art/title_smith3.ts,
  // the owner's ask of 11 Oct 2026, 19:46), shown only while its switch TITLE_SMITH3 is on: on, on his yes of 21:27.
  // (VERSION 23.7: the Ring on the Hill, the art chat's, his “Yes, send it to main (Recommended)” of 21 Oct: art/title_ring.ts, while TITLE_RING is on)
  let titleLook: 'library' | 'smith' | 'floor' | 'smith3' | 'ring' = TITLE_RING.on ? 'ring' : TITLE_SMITH3.on ? 'smith3' : 'floor';
  let smithTitle: SmithPicture | null = null;
  const ui = new Ui();
  const fx = new Fx();
  // (THE WARRIOR'S EARTHQUAKE heaves the stone of the floor shown: render/warrior_fx.ts)
  fx.warrior.theme = () => art.ground.theme;
  const renderer = new Renderer(art);
  // THE FIRST FIVE FLOORS: the painter of what is too heavy to paint here (the bosses of floors 2 to 5,
  // the floors' films). A page opened with #painter=off has none (and #painter=1 or 2 that many workers): for the tests.
  const painterAsk = new URLSearchParams(location.hash.slice(1)).get('painter');
  const painter = new Painter(painterAsk === 'off' ? null : SOURCE, () => art.bestiary, { small: scr.touch, ...(painterAsk === '1' || painterAsk === '2' ? { many: Number(painterAsk) } : {}) });
  renderer.painter = painter;
  // (the hero's pictures painted ahead by the painter's worker, taken in as they come: render/painter.ts)
  painter.toHero = (cls, place, v, l, i, s, vet) => !!art.heroes.give?.(cls, place, v, l, i, s, vet);
  // (THE HEROES BAKED, render/baked.ts: their pictures painted when the game was built, beside this page, taken in when a hero is
  // first asked for, in place of the worker painting them; where there are none, as before. His pick, 6 Nov 2026: “Inside the game file”)
  painter.baked = art.heroes.give ? BakedHeroes.make(() => art.heroes, (cls, place, v, l, i, s, vet) => !!art.heroes.give?.(cls, place, v, l, i, s, vet), VETERAN.on) : null;
  // (THE HERO CARDS' PICTURES, the bake's group `cards`, asked for now, as the game starts: the title is up for a moment before the
  // cards are, and they are fetched while it is; before, they were asked for only as the cards were first shown)
  painter.baked?.take('warrior', 'card', false);
  // (THE BRAWLER'S MOVES KEPT PACKED, render/baked.ts PACKS: his drawing asks for the moves he shows and may show next, a moment
  // ahead: render/veteran_fx.ts askAhead. Where he is not baked in packs, nothing is asked for.)
  if (painter.baked) {
    const b = painter.baked;
    // (whichever of his groups he is in: his own, or his unique wraps' or tome's, art/heroes.ts WRAP_SKINS, TOME_SKINS)
    renderer.vetFx.packs = (move, side, now) => void b.wantOf('brawler', move, side, now);
    // (and THE WARLOCK'S, render/baked.ts warlockPacksOf: his moves from each side, asked for ahead by render/warlock_packs.ts)
    renderer.warlockPacks = (pack, side, now) => void b.wantOf('warlock', pack, side, now);
    b.onLetGo = (s) => renderer.vetFx.forget(s);
  }
  // (THE TOWN'S PEOPLE BAKED, render/townsfolk_baked.ts: the sculpted four's pictures, painted when the game was built, beside
  // this page; taken in as a place with them in it is come into and let go of as it is left (placeFrame, loadingFrame). Where they
  // will not come, the town's people are as they were.)
  const bakedFolk = BakedTownsfolk.make(() => folkLists(art.folk, smithDark3()));
  if (bakedFolk) {
    bakedFolk.onFail = () => {
      TOWNSFOLK3_FILES.had = false;
      art.folk = makeTownsfolk();
    };
  }
  /** Does this place have the town's people in it (the town, the castle's hall; the camp has people of its own)? Asked once of each place. */
  let folkAsked: { level: Level; has: boolean } | null = null;
  const hasFolk = (L: Level): boolean => {
    if (!folkAsked || folkAsked.level !== L) folkAsked = { level: L, has: L.town && L.props.some((p) => isTownsperson(p.kind)) };
    return folkAsked.has;
  };
  /**
   * THE TOWN'S PEOPLE'S PICTURES FOR THIS PLACE: asked for where they stand, let go of where they do not (they are some 30 MB in
   * hand). True while the first of them are still coming, the loops the town shows at once (the loading screen waits for those).
   */
  const folkPictures = (g: Game): boolean => {
    const b = bakedFolk;
    if (!b) return false;
    if (hasFolk(g.level) && townsfolk3Shown() && TOWNSFOLK3_HEAVY.on) return b.take() && !b.ready();
    if (TOWNSFOLK_BAKED.letGo) b.letGo();
    return false;
  };
  // (THE FLOORS' MONSTERS BAKED, render/monsters_baked.ts: their pictures painted when the game was built, beside this page, a
  // group a figure; taken in under the loading screen as a floor is come into (loadingFrame waits for them), and let go of with
  // the floor's other pictures as it is left. His words, 11 Nov 2026, 21:30: “Explain to me why the game lags at literally every
  // new screen regardless of introducing loading screens?”: the floor's monsters were painted as he fought, the first time each
  // frame was shown. Where the files are not to be had, as before.)
  // (`small`, a phone: a boss's pictures, a hundred to five hundred megabytes, are not taken in whole there: the painter's, as
  // before. `slice`: how long at a time their frames are cut from the sheets: more under the loading screen than in play.)
  const bakedMobs = BakedMonsters.make(() => art.bestiary, { small: scr.touch, slice: () => (loading ? CUT_MS.loading : CUT_MS.play) });
  renderer.bakedMobs = bakedMobs;
  /** The place whose monsters' pictures were last asked for, and when (the clock on the wall: MONSTERS_BAKED.waitMost). */
  let mobsFor: unknown = null;
  let mobsAt = 0;
  /**
   * THE PLACE'S MONSTERS' PICTURES: asked for, the figures that stand in it and what they will call up or become
   * (render/monsters_baked.ts bringsOf; a boss with moves of his own calls the dead, as render.ts has it). True while any of
   * them is still coming: the loading screen waits for that.
   */
  const mobPictures = (g: Game): boolean => {
    const b = bakedMobs;
    if (!b) return false;
    if (mobsFor !== g.level) {
      mobsFor = g.level;
      mobsAt = performance.now();
    }
    let coming = false;
    const seen = new Set<MonsterFigure>();
    const want = (f: MonsterFigure): void => {
      if (seen.has(f)) return;
      seen.add(f);
      // (a boss's waited for too, or left to come in the seconds after the screen lifts: MONSTERS_BAKED.waitHeavy)
      if (b.take(f) && !b.settled(f) && (MONSTERS_BAKED.waitHeavy || !HEAVY_FIGURES.includes(f))) coming = true;
    };
    for (const m of g.monsters) {
      if (m.dead) continue;
      const f = figureOf(m);
      if (seen.has(f)) continue;
      want(f);
      // (the glass Queen's reflections: the hero's own form's only, his class's and the Warrior's weapon's: the others are never seen)
      for (const o of bringsOf(f, (x) => act1Stages(x)?.next as MonsterFigure[] | undefined)) want(o === 'reflection' ? figureOf({ kind: 'reflection', champion: false, form: reflectionForm(g.hero.cls, g.hero.talents) }) : o);
      if (m.boss && movesOf(m)) want('skeleton');
    }
    // (waited for no longer than `waitMost` by the clock on the wall: after it he plays, and they go on coming)
    return coming && performance.now() - mobsAt < MONSTERS_BAKED.waitMost;
  };
  // (the worker is started at once: the hero's pictures are wanted from the first moment)
  painter.warmGround();
  /** The place whose pictures the painter has been asked for (a level, or null: none, the starting screen). */
  let paintedFor: Level | null = null;
  const input = new Input(scr.canvas, scr.toGame, (x, y) => ui.blocks(x, y), () => scr.w);
  input.touchMode = scr.touch;
  input.onTouch = () => scr.sawTouch();
  input.onGesture = () => {
    initAudio();
    if (!awakeAsked) {
      awakeAsked = true;
      keepAwake();
    }
  };
  /** The sideways/upright switch only means something on a phone whose page is upright. */
  const turnLabel = (): string | null => (!scr.touch || !scr.upright ? null : scr.turned ? 'PLAY UPRIGHT' : 'PLAY SIDEWAYS');
  const flipTurn = (): void => scr.setTurnMode(scr.turned ? 'upright' : 'auto');
  const panels = newPanels();
  const controls = emptyControls();

  let game: Game | null = null;
  let mode: 'title' | 'play' = 'title';
  /** The floor whose enemies' sounds have been fetched (engine/audio.ts warmNamed). */
  let warmedLevel: unknown = null;
  /**
   * THE TEN NEW WORDS' SOUNDS (game/word_sounds.ts) are fetched a word at a time, as it comes into play: set in one of his
   * abilities, or carried by a monster of the place he is in. Looked at as a place is come into and twice a second after; kept
   * with the place's own sounds and let go with them (engine/audio.ts warmAlso), so a word he has taken out again is not held
   * for the rest of the game.
   */
  let wordsWarmed = '';
  let wordsWarmedIn: unknown = null;
  let wordsLooked = 0;
  const warmWords = (g: Game): void => {
    const now = performance.now();
    if (wordsWarmedIn === g.level && now - wordsLooked < 500) return;
    wordsLooked = now;
    const words = new Set<WordId>();
    for (const s of g.hero.skills) if (s) for (const w of [...s.front, ...s.behind]) if (w) words.add(w);
    // (and a word a unique piece he wears adds with no slot used, the Hood's Culling, the Glass's Mirroring, The Long Echo's
    // Lasting: game/uniques.ts bendWords)
    for (const it of Object.values(g.hero.gear)) {
      const w = uniqueOf(it)?.word;
      if (w && (WORD_IDS as readonly string[]).includes(w)) words.add(w as WordId);
    }
    for (const m of g.monsters) {
      if (m.dead) continue;
      for (const w of m.words) words.add(w);
      if (m.half) for (const w of m.half) words.add(w);
    }
    // (and the Lexicon's page turn, which is the town's)
    const names = g.level.town ? [...wordSoundsOf(words), PAGE_TURN.name] : wordSoundsOf(words);
    // (and THE EIGHT MELDS' SOUNDS, the twelfth batch, of the melds his abilities make: game/meld8_sounds.ts)
    if (MELD8_SOUNDS.on) {
      const melds = new Set<string>();
      for (const s of g.hero.skills) if (s) for (const m of [s.r.meld, s.r.meldBehind]) if (m) melds.add(m);
      names.push(...meld8SoundsOf(melds));
    }
    const key = names.join(',');
    if (wordsWarmedIn === g.level && key === wordsWarmed) return;
    if (!warmAlso(names)) return;
    wordsWarmed = key;
    wordsWarmedIn = g.level;
  };
  /** The hero whose voice has been fetched (engine/audio.ts warmRecorded). */
  let warmedFor = '';
  /** THE LOADING SCREEN while a game begins (LOADING, below): how long it has been up, and whether the world has been drawn under it. */
  let loading: { t: number; frames: number; drawn: boolean; least?: number; steps?: LoadStep[]; placed?: boolean } | null = null;
  /** Its switch (ON at his yes to its picture, loading_screen.png, by 22:55: “Yes, but nicer later”: the art chat to draw a better one), the least it is up (s), and the most it waits for the hero's pictures (s). */
  // (`between`: and between floors, the level changed in play (by the stairs, a way, the waypoint), up `betweenLeast` at the
  // least: THE LOADING SCREEN BETWEEN FLOORS, as the main chat put it to the other chats, 8 Nov 2026)
  const LOADING = { on: true, least: 0.5, most: 15, between: true, betweenLeast: 0.2 };
  /**
   * THE LOADING SCREEN'S WORK IN SLICES (the queue's smooth-the-loading-screens-long-frames). His words of 11 Nov 2026, 22:23, to
   * the eight-sides chat: “THE LOADING SCREEN LAGS”. On his phone, 12 Nov (the phone check's run rmwdh7eupd67), two waits of 1.7 s
   * and 1.4 s under it into town: the new place's pictures made in one frame, and the world's first drawing, which made the rest.
   * Now what the screen waits for is made a step at a time, `ms` of the game's own work a frame (at least one step), so that its
   * ring goes on turning: the new place's own pictures, each builder a step of its own (placeSteps), then placeFrame as before; the
   * floor's monsters asked for; the level's own (render.ts prepareSteps); and, ahead, what the world's first drawing would make
   * (the effects' lists a frame at a time, the pieces of Act 1's floors, the ground's pieces asked of the painter's worker). The
   * pictures are the very ones, made by the same code; only when they are made changes. `ms`: about the ring's own rate (it turns
   * at 10 frames a second: art/loading_ring.ts), so that it looks as it does at full speed and the screen is up little longer.
   * Off: as before, all of it in one frame.
   */
  const LOAD_SLICE = { on: true, ms: 50 };
  /** The level the loading screen was last up for (THE LOADING SCREEN BETWEEN FLOORS: a level other than it, in play, puts it up again). */
  let loadedFor: unknown = null;
  /**
   * For measuring (the queue's smooth-the-loading-screens-long-frames): each loading screen's own frames, the last few screens
   * kept: how long the game's own work took in each frame (ms), and what it did ('place': the new place's pictures; 'step': its
   * work in slices; 'draw': the world drawn under it). window.__dbg.loadingLog.
   */
  const loadingLog: { level: number; frames: [number, number, string][]; ms: number; slow: [number, string][] }[] = [];
  /** THE LOADING SCREEN'S PICTURE (art/loading_ring.ts, behind LOADING_RING, off until his yes to its picture): made the first time it is drawn. */
  let loadingRing: LoadingRing | null = null;
  let bot: BotState | null = null;
  let last = performance.now();
  let clock = 0;
  let wantInteract = false;
  let calm = 0;
  let saveT = 0;
  let wasPaused = false;
  /** The death has been written to storage (the Lexicon's tally changes when a character dies). */
  let deathSaved = false;
  /**
   * How long the hero has been down, in seconds of the screen's own clock. A hero whose life runs
   * out FALLS first, in a world that has stopped (render/figure.ts: fallT; the owner, 6 Oct 2026:
   * "I want things to have weight"); the words YOU DIED wait until that has been seen (FALL_SEEN),
   * or until the player presses to get on with it.
   */
  let fellFor = 0;
  /** When the level-up choice last appeared, and what was open the frame before. */
  let levelShownAt = 0;
  let mapShownAt = 0;
  let wasOpen: string = 'none';
  /** Touch: the attack a tap asked for, kept until it has been carried out (or given up on). */
  let order: { id: number | null; x: number; y: number; t: number; uses: number } | null = null;
  /** (Strike's combo, game/defs.ts COMBO) ON A PC: a click on a monster made in the middle of a swing, waiting its turn as a tap does. */
  let click: { id: number | null; x: number; y: number; t: number; uses: number } | null = null;
  /** Touch: how often the slow ability had been used when the current hold began (-1 = no hold). One use per hold. */
  let holdUses = -1;
  /**
   * A beam that is being held with a thumb (the owner: "Fires towards your finger ... You can move
   * the beam around in different directions as long as you hold down"). It begins toward the
   * enemy the thumb means (aim help, as for any attack), which need not be where the thumb is.
   * As the thumb then slides, the beam turns with it, and over the first SWEEP_TRAVEL pixels of
   * that slide it comes round to point at the thumb itself: so a thumb that rests keeps what aim
   * help gave it, a thumb that sweeps has the beam under it, and nothing jumps. `off` is how far
   * round from the thumb the beam began; `k` how much of that has been given up (it never comes back).
   */
  let sweep: { off: number; k: number } | null = null;
  const SWEEP_TRAVEL = 36;
  /**
   * The thumb is down and held: keep an attack that goes on while held going (Controls.hold), and
   * point a beam. `begun`: the attack this hold asked for has started. `p`: where it was (or is
   * being) aimed; `w0`: where the thumb is in the world now; `moved`: how far it has slid from
   * where it landed, in game pixels.
   */
  const holdOn = (c: Controls, g: Game, begun: boolean, p: { x: number; y: number }, w0: { x: number; y: number }, moved: number): void => {
    const h = g.hero;
    const def = SKILLS[h.skills[1].id];
    if (!def.channel) return;
    c.hold = true;
    const round = Math.atan2(w0.y - h.y, w0.x - h.x);
    if (!begun || !sweep) {
      let off = Math.atan2(p.y - h.y, p.x - h.x) - round;
      while (off > Math.PI) off -= Math.PI * 2;
      while (off < -Math.PI) off += Math.PI * 2;
      sweep = { off, k: 0 };
    }
    if (def.kind !== 'beam') return;
    if (begun) sweep.k = Math.max(sweep.k, Math.min(1, moved / SWEEP_TRAVEL));
    const a = round + sweep.off * (1 - sweep.k);
    c.castX = h.x + Math.cos(a) * 6;
    c.castY = h.y + Math.sin(a) * 6;
  };
  /** Touch: the monster a tap last went for (its id). A blade keeps to it while it is in reach. */
  let fought: number | null = null;
  /** Touch, attacking the way the hero faces: the enemy locked onto, and the level it is on. */
  const lock = new LockOn();
  let lockLevel: Level | null = null;
  /**
   * A GAME CONTROLLER (engine/gamepad.ts, GAMEPAD, on since Version 20.1): the pad; whether its pointer
   * is out (in the menus); the slow attack's use when LT went down (one use a press); the D-pad's UP
   * pressed this frame, for the prompt over the attacks (LEVEL UP, or NEW TALENT).
   */
  const pad = new Pad();
  let padPointer = false;
  let padHoldUses = -1;
  let padPrompt = false;
  /** Something the player touched in order to use it: the hero walks there, and then it is used. */
  // (`k`, `w`, `h`: the grid its way is found on, and how many of its cells go to a tile: the level's tiles, or its finer grid, game/nav.ts FineGrid)
  let errand: { kind: Spot; x: number; y: number; t: number; level: Level; flow: Uint16Array; walk: Uint8Array; k: number; w: number; h: number } | null = null;
  // (BOSS_INTRO, FLOOR_NAMES: the boss's name and the floor's, across the screen: ui/cards.ts)
  let bossCard: BossCard | null = null;
  let floorCard: FloorCard | null = null;
  /** ENDLESS MODE'S FANFARE (ui/endless_fanfare.ts): when the splash began, and when the card came up after it (or null). */
  let fanfare: { at: number; card: number | null } | null = null;
  /** A class card pressed once while a saved run exists: a second press starts over. */
  let confirm: { cls: ClassId; t: number } | null = null;
  /**
   * PICKING A HERO (the owner, 6 Oct 2026, 22:24: "when you select the character in the selection
   * screen, they go into their battle stance, then warp out, and warp into the beginning of the
   * dungeon.  Then maybe a tag line ... Something thematic to each character").
   * `entering`: the hero picked is making ready on their card (ui/panels.ts): who, for how long
   * so far, how long it takes in all, and whether the warp has been heard yet. The run begins
   * when it is over, or at once if the screen is pressed again.
   * `arrived`: a hero who has just come into the world by that warp: how long ago, and the line
   * they have yet to say (null once it is said, and for one who arrives in town).
   */
  let entering: { cls: ClassId; t: number; long: number; heard: boolean } | null = null;
  let arrived: { t: number; line: string | null } | null = null;
  /** How long after they arrive a hero speaks, in seconds, and how long their line stays up: a moment for each letter, on top of the usual. */
  const ARRIVAL_SAYS = 0.75;
  const lineTime = (text: string): number => Math.max(2.6, 1.3 + text.length * 0.065);
  /** The starting screen: which of its pages is showing. */
  const titleUi = newTitleUi();
  /** The Lexicon: which page is open (it is read from the starting screen, and from its lectern in town). */
  const lexUi = newLexUi();
  let titleLex = false;
  /** The inventory: what is in hand there, and so on. */
  const invUi = newInvUi();
  /** When the inventory last appeared, and whether it opened by itself. */
  let invShownAt = 0;
  let invAuto = false;
  /** The class cards' voice switch was pressed: which of the three is to speak next, and when. */
  let voiceTry: { i: number; at: number } | null = null;
  /** The attacks as they were named, and the words they held, when the inventory was opened. */
  let invWas: { name: string; words: (WordId | null)[] }[] = [];
  /** How long nothing has been near enough to fight: a new word is offered a place in a quiet moment. */
  let quiet = 0;
  /** A word just picked up, announced at the top of the screen (`big`: a new player's first, announced large). */
  let toast: { word: WordId; t: number; big: boolean } | null = null;
  /** THE FIRST LEVELS: the ability that has just opened, for its "NEW MOVE" (ui/hud.ts). */
  let moveToast: { skill: number; t: number } | null = null;
  /** Every prompt of the first dungeon shown to the current character, in order (playtests check it). */
  const guideLog: string[] = [];

  // ---- saving ----------------------------------------------------------------------------------
  // Kept in this browser: the run in progress (so closing the page, or a phone call, does not end
  // it) and the Lexicon and stash, which outlast any one character. Automated tests switch
  // saving off.
  let saving = true;
  const validRun = (s: RunSave | null | undefined): RunSave | null => (s && s.v === 1 && ALL_CLASS_IDS.includes(s.cls) ? s : null);
  const readSave = (): { run: RunSave | null; meta: Meta } => {
    try {
      const text = localStorage.getItem(SAVE_KEY);
      if (text) {
        const f = JSON.parse(text) as Partial<SaveFile>;
        return { run: validRun(f.run), meta: cleanMeta(f.meta) };
      }
      const old = localStorage.getItem(OLD_SAVE_KEY);
      if (old) return { run: validRun(JSON.parse(old) as RunSave), meta: cleanMeta(null) };
    } catch {
      /* unreadable: start clean */
    }
    return { run: null, meta: cleanMeta(null) };
  };
  const loaded = readSave();
  /** The run as last written to storage: what "Continue" would bring back. */
  let saved: RunSave | null = loaded.run;
  /** The Lexicon and stash. One object for the life of the page; every character shares it. */
  let meta: Meta = loaded.meta;
  /**
   * The options' prompts switch: the next new character begins in the first dungeon, and is shown
   * how to play as they go. On until the prompts have been seen through once on this device; it can
   * be switched back on to see them again.
   */
  let guideOn = !meta.taught;
  const writeSave = (): void => {
    if (!saving) return;
    // (the practice room is never saved)
    // (a fallen hero is gone, unless they are a Normal hero (game/modes.ts): then what is kept is the
    // hero as they will wake in town, so that closing the page on the death screen changes nothing)
    // (THE LEVEL SELECT's test hero is never saved either: the saved run stays as it was)
    if (game && mode === 'play' && !game.practice && !game.trial) saved = game.over ? game.wakeSave() : game.save();
    try {
      const file: SaveFile = { v: 2, run: saved, meta: savedMeta(meta) };
      localStorage.setItem(SAVE_KEY, JSON.stringify(file));
      localStorage.removeItem(OLD_SAVE_KEY);
    } catch {
      /* saving is a convenience; play goes on without it */
    }
  };
  /** The run is over (death, or the player ended it). The Lexicon and stash stay. */
  const clearSave = (): void => {
    if (!saving) return;
    saved = null;
    try {
      const file: SaveFile = { v: 2, run: null, meta: savedMeta(meta) };
      localStorage.setItem(SAVE_KEY, JSON.stringify(file));
      localStorage.removeItem(OLD_SAVE_KEY);
    } catch {
      /* nothing to do */
    }
  };
  /** Ask the phone not to dim the screen mid-fight. Purely optional: many browsers say no. */
  const keepAwake = (): void => {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<unknown> } };
      if (nav.wakeLock && document.visibilityState === 'visible') nav.wakeLock.request('screen').catch(() => undefined);
    } catch {
      /* optional */
    }
  };
  let awakeAsked = false;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      // switching away saves the run and pauses, so nobody comes back to a fight in progress
      writeSave();
      if (game && !game.over && mode === 'play' && panels.open === 'none' && !bot) panels.open = 'pause';
    } else if (awakeAsked) keepAwake();
  });
  window.addEventListener('pagehide', writeSave);

  const begin = (g: Game): void => {
    game = g;
    arrived = null;
    // (THE MASTER RUNE-STONE: its moments are this hero's: see questFromRules)
    QUEST3.givenAt = -1;
    QUEST3.takenAt = -1;
    // (and the Meldstone's: art/meld_drops.ts)
    MELD_DROPS.takenAt = -1;
    renderer.meldDrops.clear();
    fx.clear();
    fx.messages = [];
    panels.open = 'none';
    panels.sel = null;
    panels.pick = null;
    panels.pick2 = null;
    mode = 'play';
    loading = LOADING.on ? { t: 0, frames: 0, drawn: false } : null;
    confirm = null;
    saveT = 0;
    deathSaved = false;
    fellFor = 0;
    order = null;
    holdUses = -1;
    sweep = null;
    lock.clear();
    lockLevel = null;
    fought = null;
    // (a new character: the quick attack is the one the ATTACKS page reads out)
    resetInvUi(invUi);
    invUi.focus = 0;
    invAuto = false;
    quiet = 0;
    toast = null;
    moveToast = null;
    guideLog.length = 0;
  };

  /** What a character is told on first setting foot in the town. */
  const welcome = (g: Game): void => {
    const banked = WORD_IDS.some((w) => meta.lexicon[w] > 0) || meta.stash.some((it) => it !== null);
    // (EXITS, game/ways.ts: the way to the first floor is the stairs)
    g.msg(banked ? 'The Lexicon and the stash hold what earlier characters left.' : EXITS.on ? 'The stairs lead down to the first floor.' : 'The gate leads to the first dungeon.', THEME.text);
  };

  /**
   * A new character. With `guide`, they wake in the first dungeon and are shown how to play as they
   * go; without, they begin in town (as anyone does who has seen the prompts through).
   */
  const newRun = (cls: ClassId, seed?: number, guide = false): void => {
    const sd = seed ?? ((Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0);
    const g = guide ? Game.forFirstRun(cls, sd, meta) : new Game(cls, sd, meta);
    // (NORMAL OR HARDCORE, as the cards had it: game/modes.ts. Without the switch, the old rule.)
    if (MODES.on) g.mode = meta.mode;
    begin(g);
    if (!guide) welcome(g);
    writeSave();
  };

  /** Show the inventory. `focus`: the attack it was opened from. `word`: a spare word to have in hand already. */
  const openInventory = (focus = -1, word: WordId | null = null, auto = false): void => {
    panels.open = 'inv';
    panels.sel = null;
    resetInvUi(invUi, word, focus);
    // (the practice room is there for trying words: its inventory opens where the words go)
    if (game && game.practice) invUi.page = 'attacks';
    invAuto = auto;
    invWas = game ? game.hero.skills.map((s) => ({ name: s.r.name, words: [...s.front, ...s.behind] })) : [];
    // (the news of a word found has been read by now: it does not wait behind the screen to be shown again)
    toast = null;
    moveToast = null;
    if (game) game.offer = null;
    input.eat('Tab', 'KeyI');
    sfx('click');
  };

  // (LEDGES AND STAIRS, not in any dungeon yet: a page opened with #hall=ledges has the practice
  // room in the hall built for them, with its terrace, two flights of stairs, a pit and a gap)
  const hallAsked = new URLSearchParams(location.hash.slice(1)).get('hall');
  const PRACTICE_HALL: Hall = hallAsked === 'ledges' || hallAsked === 'steps' || hallAsked === 'mix' || hallAsked === 'traps' ? hallAsked : hallAsked !== null && SHAPES.some((k) => hallAsked === `shape:${k}`) ? (hallAsked as Hall) : 'arena';

  /** The practice room: a throwaway character with every word. It leaves the saved run, the Lexicon and the stash alone. */
  const startPractice = (cls: ClassId, seed?: number, hall: Hall = PRACTICE_HALL): void => {
    const g = Game.forPractice(cls, seed ?? ((Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0), hall);
    // (it has a Lexicon of its own, so nothing done there is learned; but the device's choice of limit holds there too)
    g.setLimit(meta.limit);
    // (THE UNIQUE ITEMS' TEST PAGE ONLY: his uniques in his bag)
    if (TRY_UNIQUES.on) g.giftUniques();
    begin(g);
  };

  /**
   * Touch: how attacks are aimed. The switch goes round the three ways (AIM_MODES): where the
   * thumb lands, at an enemy the game picks, the way the hero faces. Kept with the device.
   */
  const setAim = (aim: AimMode): void => {
    meta.aim = aim;
    // (a choice made: it is kept, whatever the game's own default becomes)
    meta.aimChosen = true;
    order = null;
    fought = null;
    holdUses = -1;
    sweep = null;
    lock.clear();
    writeSave();
    sfx('click');
  };
  const flipAim = (): void => setAim(AIM_MODES[(AIM_MODES.indexOf(meta.aim) + 1) % AIM_MODES.length]);

  /** Switch between cooldowns and mana as what limits the slow abilities: kept with the device, and felt at once. */
  const flipLimit = (): void => {
    const next: Limit = meta.limit === 'mana' ? 'cooldown' : 'mana';
    meta.limit = next;
    if (game) game.setLimit(next);
    writeSave();
    sfx('click');
  };

  const continueRun = (): void => {
    if (!saved) return;
    try {
      const g = Game.restore(saved, meta);
      begin(g);
      // (ENDLESS MODE: once its levels are open to him, the waypoint leads back to the one he reached)
      g.msg(ENDLESS.on && g.endless > 0 ? `Welcome back. The waypoint leads to ${endlessName(g.endless)}.` : `Welcome back. The gate leads to dungeon ${g.depth}.`, THEME.text);
    } catch {
      clearSave();
    }
  };

  /**
   * NORMAL MODE (game/modes.ts): the fallen hero wakes in town, as they went into the dungeon but
   * for what was found there and a share of their gold; the same dungeon waits beyond the gate.
   */
  const wake = (g: Game): void => {
    const run = g.wakeSave();
    const lost = g.losses();
    const depth = g.depth;
    if (!run) return;
    let w: Game;
    try {
      // (THE LEVEL SELECT: a test hero wakes as one, with the run's own Lexicon and stash, and is still never saved)
      w = Game.restore(run, g.trial ? g.meta : meta);
    } catch {
      return;
    }
    w.trial = g.trial;
    begin(w);
    // (one line, so that it reads the same where the newest line is at the top, as on a phone)
    w.msg(`You wake in town. ${lost ? wakeLine(lost, depth) : ''}`.trim(), THEME.text);
    writeSave();
    sfx('portal');
  };

  /** Open the panel for a town service the hero is standing at. */
  const openStation = (kind: Station): void => {
    // (until the trades are open, the wordsmith's work is done in the inventory alone: words are burned into gear there)
    if (kind === 'wordsmith' && !TUNE.tradesOpen) {
      input.eat('KeyE', 'KeyF', 'Enter');
      openInventory();
      return;
    }
    if (kind === 'lexicon') {
      lexUi.pick = null;
      lexUi.hand = null;
    }
    // (the two vendors have the one screen: the game is told whose shelf it is)
    if (kind === 'armourer' || kind === 'mystic') {
      if (game) game.vendor = kind;
      panels.open = 'vendor';
    } else panels.open = kind;
    panels.sel = null;
    panels.pick = null;
    panels.pick2 = null;
    panels.carry = null;
    // (WORDMELDING: the wordsmith opens on his trade, nothing laid in to be melded)
    panels.meldPage = false;
    panels.meldIn = [null, null];
    panels.noteT = 0;
    // the inventory stands beside it: nothing in hand, on GEAR (as when it is opened alone)
    resetInvUi(invUi);
    invAuto = false;
    invWas = game ? game.hero.skills.map((s) => ({ name: s.r.name, words: [...s.front, ...s.behind] })) : [];
    toast = null;
    moveToast = null;
    if (game) game.offer = null;
    // the key that opened the panel must not also act inside it
    input.eat('KeyE', 'KeyF', 'Enter');
    sfx('click');
  };

  /** Picking a class starts a run at once, unless that would throw away a saved one. */
  const pickClass = (cls: ClassId): void => {
    if (titleUi.practice && titleUi.trial && LEVEL_SELECT.on) {
      // (THE LEVEL SELECT: a test hero made ready for the floor picked, straight to it; never saved)
      sfx('click');
      const floor = titleUi.trial;
      titleUi.trial = undefined;
      titleUi.practice = false;
      const tried = Game.forTrial(cls, (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0, floor, meta);
      // (THE UNIQUE ITEMS' TEST PAGE ONLY: his uniques in his bag and his stash)
      if (TRY_UNIQUES.on) tried.giftUniques();
      begin(tried);
      return;
    }
    if (titleUi.practice && titleUi.trying) {
      // (THE TRY-OUT PAGE ONLY: the practice room's seasoned hero, straight to a floor of the first five)
      sfx('click');
      titleUi.trying = false;
      const g = Game.forPractice(cls, (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0, 'arena');
      g.setLimit(meta.limit);
      g.tryFloor(titleUi.tryFloor ?? 1);
      begin(g);
      return;
    }
    if (titleUi.practice) {
      sfx('click');
      startPractice(cls);
      return;
    }
    if (saved && !(confirm && confirm.cls === cls && clock - confirm.t < 5)) {
      confirm = { cls, t: clock };
      return;
    }
    sfx('click');
    // (where the art has a picture of the hero making ready, they do that on their card first, and the run begins with them warping in: see `entering`)
    const long = enterLength(art, cls);
    if (long > 0) {
      entering = { cls, t: 0, long, heard: false };
      return;
    }
    newRun(cls, undefined, guideOn);
  };

  /** The hero picked has made ready and gone from their card: the run begins, and they warp in where it begins. */
  const enter = (cls: ClassId): void => {
    entering = null;
    newRun(cls, undefined, guideOn);
    if (!game) return;
    fx.arrive(game.hero.x, game.hero.y);
    sfx('portal');
    // (a line of their own as they come into a dungeon; in town there is nothing to say it about)
    const lines = ARRIVAL_LINES[cls];
    arrived = { t: 0, line: game.level.town || lines.length === 0 ? null : lines[Math.floor(Math.random() * lines.length)] };
  };

  /**
   * THE PICTURE DRAWN BACK (his 9 Nov 07:48: “The camera needs to zoom out during the fight, you can’t really see anything from where it
   * is currently.”): on the Swamp Colossus's stone and its jetty, the world drawn larger than the screen and shrunk to it, so that the
   * whole of his fight is seen (at least COLOSSUS_VIEW game pixels high and wide); the HUD as ever. Eased in and out. `zoom`: the
   * screen's game pixels to one of the world's (1: as ever). The world's points and the screen's are put through it both ways (`toView`,
   * `toScreen`): the renderer's camera is the world's, larger, picture.
   */
  const COLOSSUS_VIEW = { h: 330, w: 500, ease: 2.5 } as const;
  let zoom = 1;
  let zoomCan: HTMLCanvasElement | null = null;
  /**
   * (SMALL_NOTES.mothView, off: art/small_notes.ts) THE TOWER TOP DRAWN BACK TOO: the Moth's wings spread are wider than a phone's
   * screen is high and nearly as wide as it is long, so over the hero's head its wings ran off the picture. On the top the world is
   * drawn larger and shrunk to the screen, as on the Colossus's stone, so that the whole top and the Moth over it are seen (at least
   * MOTH_VIEW game pixels high and wide).
   */
  const MOTH_VIEW = { h: 312, w: 640 } as const;
  const zoomWanted = (g: Game): number => {
    const T = g.level.land?.tower;
    if (SMALL_NOTES.mothView && T && onTop(T, g.hero.x, g.hero.y)) return Math.min(1, scr.h / MOTH_VIEW.h, scr.w / MOTH_VIEW.w);
    const S = g.level.land?.stone;
    if (!COLOSSUS.on || !S || !onStoneOrJetty(worldToStone(S, g.hero.x, g.hero.y))) return 1;
    return Math.min(1, scr.h / COLOSSUS_VIEW.h, scr.w / COLOSSUS_VIEW.w);
  };
  const toView = (v: number): number => v / zoom;
  const toScreen = (v: number): number => v * zoom;

  /** The monster whose picture is under a screen point, if any. */
  const monsterAt = (g: Game, sx0: number, sy0: number): Monster | null => {
    const px = toView(sx0);
    const py = toView(sy0);
    const cam = renderer.cam;
    let best: Monster | null = null;
    let bd = 1e9;
    for (const m of g.monsters) {
      if (m.dead || !m.seen) continue;
      const sx = wx(cam, m.x, m.y);
      const sy = wy(cam, m.x, m.y);
      // (the figure as it stands, a little generously: art/bestiary.ts)
      const size = FIGURE_SIZE[figureOf(m)];
      // (ACT 1: one up in the air is touched where it is drawn, lifted, as well as by its shadow: a vulture overhead,
      // struck there since Version 23.5)
      const a1 = act1Fx(m.kind);
      const up = a1 && a1.lift ? Math.max(0, Math.round(a1.lift(m))) : 0;
      const tall = size.top + 3 + up;
      const wide = size.half + 1;
      if (Math.abs(px - sx) > wide || py > sy + 5 || py < sy - tall) continue;
      const d = Math.abs(px - sx) + Math.abs(py - (sy - up - (tall - up) / 2)) * 0.5;
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return best;
  };

  /**
   * The town service (or the way home from a dungeon) whose picture or name is under a screen point.
   * The furniture of a townsperson's place counts as that person (SPOT_OF).
   */
  const spotAt = (g: Game, sx0: number, sy0: number): { kind: Spot; x: number; y: number } | null => {
    const px = toView(sx0);
    const py = toView(sy0);
    const cam = renderer.cam;
    const L = g.level;
    let best: { kind: Spot; x: number; y: number } | null = null;
    let bd = 1e9;
    // (`painted`: the thing's own picture, for one that is touched where it is painted and not by its box)
    const test = (kind: Spot, size: keyof typeof SPOT_SIZE, drawnX: number, drawnY: number, goX: number, goY: number, painted: Sprite | null = null): void => {
      const [wide, tall] = SPOT_SIZE[size];
      const sx = wx(cam, drawnX, drawnY);
      const sy = wy(cam, drawnX, drawnY);
      if (painted ? !spriteCovers(painted, px - Math.round(sx - painted.ax), py - Math.round(sy - painted.ay)) : Math.abs(px - sx) > wide || py > sy + 10 || py < sy - tall) return;
      const d = Math.hypot(px - sx, py - (sy - tall / 2));
      if (d < bd) {
        bd = d;
        best = { kind, x: goX, y: goY };
      }
    };
    /** The plate a service's name is written on, over it (render.ts), and a little round it for fingers: a name is touched like the thing it names. */
    const named = (st: { kind: Station; x: number; y: number }, go: { kind: Spot; x: number; y: number } = st): void => {
      const half = (textWidth(STATION_NAME[st.kind], 'small') + 4) / 2 + 2;
      const sx = wx(cam, st.x, st.y);
      // (a name is touched where it is written, at the level's own height for it where it has one (StationSpot.lift: the Shaft's
      // Rim's, the camp's), as render.ts writes it; the camp's were touched at the first town's heights until 25.3.10)
      const top = wy(cam, st.x, st.y) - ((st as { lift?: number }).lift ?? NAME_LIFT[st.kind]);
      if (Math.abs(px - sx) > half || py < top - 3 || py > top + 8) return;
      const d = Math.hypot(px - sx, py - (top + 3));
      if (d < bd) {
        bd = d;
        best = { kind: go.kind, x: go.x, y: go.y };
      }
    };
    // (THE WAYS, game/ways.ts, behind WAYS: the stairwell down, once open; a waypoint, where it can be used; the gate of the way, where it is up or rises as he comes)
    const W = L.ways;
    const seen = (x: number, y: number): boolean => L.explored[Math.floor(y) * L.floor.w + Math.floor(x)] === 1;
    if (W && W.way && (L.town ? W.way.awake : seen(W.way.x, W.way.y))) test('way', 'way', W.way.x, W.way.y, W.way.x, W.way.y);
    if (W && W.stair && W.stair.open && seen(W.stair.x, W.stair.y)) {
      const mid = stairMiddle(W.stair);
      const top = topStep(W.stair);
      test('through', 'through', mid.x, mid.y, top.x, top.y);
    }
    const wayGate = W && W.gate >= 0 ? L.doors[W.gate] : null;
    if (L.town) {
      for (const st of L.stations) {
        // (THE WAYS: the town's gate is walked through, into its doorway)
        if (st.kind === 'gate' && wayGate) {
          const at = doorMiddle(wayGate.spot);
          test('through', 'gate', st.x, st.y, at.x, at.y);
          named(st, { kind: 'through', x: at.x, y: at.y });
          continue;
        }
        // (THE CAMP, game/camp.ts: its gate, the city gate he came in by, is not used, as it is not by a key beside it
        // (Game.stationNear); touched, it opened the old gate panel, whose ENTER DUNGEON went down as before the ways (25.3.10).
        // The Shaft's Rim's gate is used: its three words are laid at it)
        if (st.kind === 'gate' && W && !(L.rim && RIM_RULES.gateWords)) continue;
        test(st.kind, st.kind, st.x, st.y, st.x, st.y);
        named(st);
      }
      for (const p of L.props) {
        const whose = SPOT_OF[p.kind];
        if (!whose) continue;
        const st = L.stations.find((q) => q.kind === whose);
        // (a person is the size of the wordsmith; a thing has a size of its own)
        if (st) test(st.kind, p.kind === 'mystic' ? 'wordsmith' : (p.kind as 'anvil' | 'forge' | 'tentBack' | 'runeSlab'), p.x, p.y, st.x, st.y, SPOT_PAINTED.has(p.kind) ? townSprite(art, p.kind, p.variant, 0) : null);
      }
    } else {
      if (L.portal && L.portal.state === 1) test('portal', 'portal', L.portal.x, L.portal.y, L.portal.x, L.portal.y);
      // (THE WAYS: the first floor's gate, standing open: the way back to town, walked into; touched where its arch stands, on the room's side of the wall)
      if (wayGate && wayGate.want === 1 && doorTiles(L.floor, wayGate.spot).some((i) => L.explored[i] === 1)) {
        const at = doorMiddle(wayGate.spot);
        const s = wayGate.spot;
        test('through', 'gate', s.alongX ? at.x : at.x - s.out * 0.5, s.alongX ? at.y - s.out * 0.5 : at.y, at.x, at.y);
      }
      // the fallen wordsmith, once it has been seen: pressing it sends the hero to search it
      const b = L.body;
      if (b && b.state === 0 && L.explored[b.ty * L.floor.w + b.tx]) test('body', 'body', b.x, b.y, b.x, b.y);
    }
    return best;
  };

  /** The enemy nearest the line from the hero along (vx, vy), within `reach` and a narrow cone: where a pushed right stick points. */
  const coneTarget = (g: Game, vx: number, vy: number, reach: number): Monster | null => {
    const h = g.hero;
    let best: Monster | null = null;
    let bs = Infinity;
    for (const m of g.monsters) {
      if (m.dead || m.state === 'sleep') continue;
      const dx = m.x - h.x;
      const dy = m.y - h.y;
      const d = Math.hypot(dx, dy);
      if (d > reach || d < 0.01) continue;
      const a = Math.acos(Math.max(-1, Math.min(1, (dx * vx + dy * vy) / d)));
      if (a > 0.38 || !g.sees(h.x, h.y, m.x, m.y)) continue;
      const score = a + d * 0.03;
      if (score < bs) {
        bs = score;
        best = m;
      }
    }
    return best;
  };

  /**
   * A GAME CONTROLLER (engine/gamepad.ts): the pad's sticks and buttons as the game's controls, over
   * whatever the keyboard, the mouse or the screen said. The left stick moves; the right stick aims
   * (pushed: where it points, at an enemy near that line if there is one; let go: the game aims, as
   * on a phone); RT the quick attack, LT the slow one, A the evasive move, X a flask, B use.
   */
  const padControls = (g: Game, dt: number): void => {
    const c = controls;
    const h = g.hero;
    if (pad.left.m > 0) {
      const v = screenDirToWorld(pad.left.x, pad.left.y);
      const l = Math.hypot(v.x, v.y) || 1;
      // (at one speed, as the touch stick)
      c.mx = v.x / l;
      c.my = v.y / l;
    }
    if (lockLevel !== g.level) {
      lock.clear();
      lockLevel = g.level;
    }
    const slow = h.skills[1];
    const slowDef = SKILLS[slow.id];
    const reach = Math.min(slowDef.range > 0 ? slowDef.range : 4, 6);
    let quickAt = { x: h.x + h.fx * 3, y: h.y + h.fy * 3 };
    let slowAt = { x: h.x + h.fx * reach, y: h.y + h.fy * reach };
    if (pad.right.m > 0) {
      const v = screenDirToWorld(pad.right.x, pad.right.y);
      const l = Math.hypot(v.x, v.y) || 1;
      const vx = v.x / l;
      const vy = v.y / l;
      const m = coneTarget(g, vx, vy, 10);
      quickAt = m ? placedAim(g, m, SKILLS[h.skills[0].id].kind) : { x: h.x + vx * 4, y: h.y + vy * 4 };
      slowAt = m ? placedAim(g, m, slowDef.kind) : { x: h.x + vx * reach, y: h.y + vy * reach };
      renderer.lockId = m ? m.id : null;
      // (he turns to where it points, walking or not)
      c.face = true;
    } else {
      const aims = autoTargets(g, lock.update(g, dt), fought);
      if (aims.quick) {
        quickAt = placedAim(g, aims.quick, SKILLS[h.skills[0].id].kind);
        renderer.lockId = aims.quick.id;
      }
      if (aims.slow) slowAt = placedAim(g, aims.slow, slowDef.kind);
    }
    c.aimX = quickAt.x;
    c.aimY = quickAt.y;
    if (pad.down(BTN.RT)) {
      c.fire = true;
      c.approach = false;
    }
    if (pad.down(BTN.LT)) {
      if (padHoldUses < 0) padHoldUses = slow.uses;
      if (slow.uses === padHoldUses) {
        c.cast = true;
        c.castX = slowAt.x;
        c.castY = slowAt.y;
      }
      if (slowDef.channel) {
        c.hold = true;
        c.castX = slowAt.x;
        c.castY = slowAt.y;
      }
    } else padHoldUses = -1;
    if (pad.pressed(BTN.A)) {
      const ml = Math.hypot(c.mx, c.my);
      const dx = ml > 0.01 ? c.mx / ml : h.fx;
      const dy = ml > 0.01 ? c.my / ml : h.fy;
      c.evade = true;
      c.evadeX = h.x + dx * 6;
      c.evadeY = h.y + dy * 6;
    }
    if (pad.pressed(BTN.X)) c.potion = true;
    if (pad.pressed(BTN.B)) c.interact = true;
    // (THE WARLOCK: his pact full, the right bumper changes him, as a tap on him does: game/warlock.ts)
    if (pad.pressed(BTN.RB)) c.change = true;
  };

  const readControls = (g: Game, dt: number): void => {
    const c = controls;
    const h = g.hero;
    const cam = renderer.cam;
    c.mx = 0;
    c.my = 0;
    c.fire = false;
    c.approach = false;
    c.face = false;
    c.cast = false;
    c.hold = false;
    c.evade = false;
    c.potion = false;
    c.change = false;
    c.interact = wantInteract;
    renderer.lockId = null;
    wantInteract = false;
    input.mark = null;
    // (LEDGES AND STAIRS: where the ground is lifted, the place under the pointer is the highest
    // ground that is drawn there: raised floor hides the floor behind it. Tried from the top down.)
    const world = (sx0: number, sy0: number): { x: number; y: number } => {
      const px = toView(sx0);
      const py = toView(sy0);
      const lift = cam.lift;
      if (lift) {
        // (down to SUNKEN floor: where a place on the room's own floor and a place on sunken floor
        // are drawn on one pixel, the room's floor is the one in front: it is tried first)
        for (let up = LEDGE_H; up >= -LEDGE_H; up--) {
          const x = toWorldX(px - cam.ox, py + up - cam.oy);
          const y = toWorldY(px - cam.ox, py + up - cam.oy);
          if (Math.abs(lift(x, y) - up) <= 0.75) return { x, y };
        }
      }
      return { x: toWorldX(px - cam.ox, py - cam.oy), y: toWorldY(px - cam.ox, py - cam.oy) };
    };

    let sx = 0;
    let sy = 0;
    const k = input.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) sy -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) sy += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) sx -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) sx += 1;
    if (input.stick.active) {
      sx = input.stick.dx;
      sy = input.stick.dy;
    }
    const mag = Math.min(1, Math.hypot(sx, sy));
    const moving = mag > 0.18;
    if (moving) {
      const v = screenDirToWorld(sx, sy);
      // THE STICK GOES AT ONE SPEED (the owner, 8 Oct 2026, 22:25: "Also can you change the movement
      // speed so it’s constant no matter where the joystick is in relation to the center"): pushed
      // past the small still middle, the hero goes at full speed whatever the thumb's distance.
      // (Before, the speed grew with it, full only at STICK_RADIUS.)
      const k = input.stick.active ? 1 : mag;
      c.mx = v.x * k;
      c.my = v.y * k;
    }

    // A touch or a click on something that is used by standing next to it sends the hero there.
    // (A monster in front of it is still a monster: that touch is an attack.)
    const poke = input.touchMode ? input.poke : input.lpress;
    const spot = poke && !monsterAt(g, poke.x, poke.y) ? spotAt(g, poke.x, poke.y) : null;
    if (spot) {
      const f = g.level.floor;
      // (the way it walks: over an open stairwell's top step only to the stairs themselves, game/ways.ts errandWalk)
      const walk = errandWalk(g.level, spot.x, spot.y);
      // (THE SHAFT'S RIM, game/rim.ts: its ways are narrower than a tile and run across the grid: the errand's way is found on the
      // level's finer grid, made for the cell he can walk to that is nearest what was touched)
      const fine = g.level.errand;
      if (fine) {
        const to = fineGoal(fine, h.x, h.y, spot.x, spot.y);
        errand = { kind: spot.kind, x: spot.x, y: spot.y, t: 0, level: g.level, flow: flowField(fine.grid, fine.w, fine.h, to.x * fine.k, to.y * fine.k), walk: fine.grid, k: fine.k, w: fine.w, h: fine.h };
      } else errand = { kind: spot.kind, x: spot.x, y: spot.y, t: 0, level: g.level, flow: flowField(walk, f.w, f.h, spot.x, spot.y, Infinity, undefined, g.level.step), walk, k: 1, w: f.w, h: f.h };
      order = null;
      sfx('click');
    } else if (poke) errand = null;
    // THE WARLOCK (game/warlock.ts): a touch or a click on him himself, his pact full, changes him (the owner: “then you tap on
    // the warlock and he transforms”); on a keyboard, R as well. (A touch on him with it short of full is no attack.)
    let onHim = false;
    if (h.cls === 'warlock' && poke && !spot) {
      const hx = toScreen(isoSX(h.x, h.y) + cam.ox);
      const hy = toScreen(isoSY(h.x, h.y) + cam.oy);
      onHim = Math.abs(poke.x - hx) <= 12 && poke.y >= hy - 44 && poke.y <= hy + 6 && !monsterAt(g, poke.x, poke.y);
      if (onHim && (h.pact ?? 0) >= WARLOCK_TUNE.pact.full && h.form !== 'demon') c.change = true;
    }
    if (h.cls === 'warlock' && input.pressed('KeyR')) c.change = true;
    // THE MAGE'S AURA (game/swap_moves.ts, behind SWAP_MOVES): a touch or a click on her turns it on, his words, “a tap on the hero
    // ability called Aura”; on a keyboard, R; on a pad, the right bumper (padControls). A touch on her is no attack.
    if (SWAP_MOVES.on && h.cls === 'mage' && poke && !spot && g.talentTaken('aura')) {
      const hx = toScreen(isoSX(h.x, h.y) + cam.ox);
      const hy = toScreen(isoSY(h.x, h.y) + cam.oy);
      if (Math.abs(poke.x - hx) <= 12 && poke.y >= hy - 44 && poke.y <= hy + 6 && !monsterAt(g, poke.x, poke.y)) {
        c.change = true;
        input.tap = null;
        input.poke = null;
        input.lpress = null;
      }
    }
    if (h.cls === 'mage' && input.pressed('KeyR')) c.change = true;
    // THE BRAWLER (game/veteran.ts): a touch or a click on his globes, or on him, while a combo of his is going, cancels it, and is
    // no attack (his word, 3 Nov 2026: “There needs to be a way to cancel the combo.  How about if you tap the globes?”); on a
    // keyboard, R as well; on a pad, the right bumper (padControls). Generous: a thumb is wide and the globes small.
    if (VETERAN.on && h.cls === 'brawler' && poke && !spot && h.vet && (h.vet.globes.length > 0 || h.vet.move)) {
      const hx = toScreen(isoSX(h.x, h.y) + cam.ox);
      const hy = toScreen(isoSY(h.x, h.y) + cam.oy);
      const r0 = renderer.vetFx.globesAt;
      const r = r0 ? { x: toScreen(r0.x), y: toScreen(r0.y), w: toScreen(r0.w), h: toScreen(r0.h) } : null;
      const onGlobes = !!r && poke.x >= r.x - 10 && poke.x <= r.x + r.w + 10 && poke.y >= r.y - 10 && poke.y <= r.y + r.h + 6;
      const onHimself = Math.abs(poke.x - hx) <= 12 && poke.y >= hy - 44 && poke.y <= hy + 6 && !monsterAt(g, poke.x, poke.y);
      if (onGlobes || onHimself) {
        c.change = true;
        input.tap = null;
        input.poke = null;
        input.lpress = null;
      }
    }
    if (h.cls === 'brawler' && input.pressed('KeyR')) c.change = true;

    if (!input.touchMode) {
      // aim a little below the cursor: characters and shots are drawn above the floor
      const a = world(input.mx, input.my + 8);
      c.aimX = a.x;
      c.aimY = a.y;
      const shift = k.has('ShiftLeft') || k.has('ShiftRight');
      const target = monsterAt(g, input.mx, input.my);
      if (target) {
        c.aimX = target.x;
        c.aimY = target.y;
      }
      // STRIKE'S COMBO (game/defs.ts, COMBO): A CLICK MADE IN THE MIDDLE OF A SWING WAITS ITS TURN, as a
      // tap does on a phone (the touch controls below, `order`), so that two quick clicks are the two
      // swings and not one. Only a click that attacks (on a monster, with Shift, or walking); it is
      // given up when the swing it waited for has landed, after 1.2 seconds, or if its monster dies.
      if (COMBO.on && SKILLS[h.skills[0].id].kind === 'melee') {
        if (input.lpress && (target || moving || shift)) {
          // (a swing already wound up lands without it: it waits for the one after)
          const under = h.windup !== null && h.windup.skill === 0 ? 1 : 0;
          click = { id: target ? target.id : null, x: c.aimX, y: c.aimY, t: 0, uses: h.skills[0].uses + under };
        }
        if (click) {
          const o = click;
          o.t += dt;
          const was = o.id === null ? null : g.monsters.find((m) => m.id === o.id && !m.dead) ?? null;
          if (h.skills[0].uses > o.uses || o.t > 1.2 || (o.id !== null && !was)) click = null;
          else if (!input.lmb) {
            const a = was ?? o;
            c.aimX = a.x;
            c.aimY = a.y;
            c.fire = true;
            c.approach = !!was && !moving;
          }
        }
      } else click = null;
      if (input.lmb) {
        if (target || moving || shift) {
          c.fire = true;
          c.approach = !!target && !moving && !shift;
        } else {
          // open ground: walk toward the cursor
          const g0 = world(input.mx, input.my);
          const dx = g0.x - h.x;
          const dy = g0.y - h.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.4) {
            c.mx = dx / dist;
            c.my = dy / dist;
          }
        }
      }
      if (input.rpress || input.rmb) {
        const p = target ?? world(input.mx, input.my);
        c.cast = true;
        c.castX = p.x;
        c.castY = p.y;
        // (an attack that goes on while held goes on for as long as the button is down, toward the pointer)
        c.hold = input.rmb;
      }
      if (input.pressed('Space')) {
        const p = world(input.mx, input.my);
        c.evade = true;
        c.evadeX = p.x;
        c.evadeY = p.y;
      }
      if (input.pressed('KeyQ')) c.potion = true;
      if (input.pressed('KeyE') || input.pressed('KeyF')) c.interact = true;
    } else if (meta.aim === 'auto' || meta.aim === 'one') {
      // Touch, with everything aimed by the game (the owner, 4 Oct 2026, 21:10: "a third option to
      // the attacks: option which will auto aim everything. So any ability that goes where you
      // tap or hold will auto target an enemy"). Where the right thumb lands does not matter: TAP
      // is the quick attack and HOLD the slow one, each at the enemy game/lock.ts picks
      // (autoTargets: the nearest one awake and in sight, kept until another is clearly nearer;
      // a blade or a slam goes first for one it can reach). A ring marks it. With nothing to aim
      // at, they go the way the hero faces. The hero is not turned for the player, as the 'face'
      // way turns them: they walk and face as the left thumb says. SWIPE goes the way it is swiped.
      if (lockLevel !== g.level) {
        lock.clear();
        lockLevel = g.level;
      }
      const quick = h.skills[0];
      const slow = h.skills[1];
      const melee = SKILLS[quick.id].kind === 'melee';
      const aims = autoTargets(g, lock.update(g, dt), fought);
      c.aimX = h.x + h.fx;
      c.aimY = h.y + h.fy;
      if (aims.quick) renderer.lockId = aims.quick.id;

      // TAP: one use of the quick attack, at the enemy picked (a quick touch right on a monster is
      // a tap too, whichever side of the screen it is on: a newcomer told to "tap" taps the
      // monster). The hero walks into reach first if need be, so the tap is kept as an order until
      // it is carried out, exactly as where the thumb aims.
      const one = meta.aim === 'one';
      const touched = input.tap ?? (input.poke && !spot && monsterAt(g, input.poke.x, input.poke.y) ? input.poke : null);
      // (ONE HAND: the quick attack goes by itself at the enemy picked, once it is in reach, and the hero is not walked to it; a tap
      // throws the slow attack, below)
      // (THE BRAWLER: not while the thumb walks him, for his blows hold him where he stands until they are played out: so he can walk away)
      const vetWalks = VETERAN.on && h.cls === 'brawler' && moving;
      if (one && !order && !vetWalks && aims.quick && (melee ? g.quickReaches(aims.quick) : Math.hypot(aims.quick.x - h.x, aims.quick.y - h.y) <= Math.max(3, SKILLS[quick.id].range || 8))) {
        const a = placedAim(g, aims.quick, SKILLS[quick.id].kind);
        c.aimX = a.x;
        c.aimY = a.y;
        c.fire = true;
        fought = aims.quick.id;
      }
      if (one && touched && !spot) {
        const def = SKILLS[slow.id];
        const reach = Math.min(def.range > 0 ? def.range : 3, 4);
        const p = aims.slow ? placedAim(g, aims.slow, def.kind) : { x: h.x + h.fx * reach, y: h.y + h.fy * reach };
        c.cast = true;
        c.castX = p.x;
        c.castY = p.y;
        if (aims.slow) renderer.lockId = aims.slow.id;
      } else if (touched && !spot) {
        order = { id: aims.quick ? aims.quick.id : null, x: h.x + h.fx * 3, y: h.y + h.fy * 3, t: 0, uses: quick.uses };
        if (aims.quick) fought = aims.quick.id;
      }
      if (order) {
        const o = order;
        o.t += dt;
        // (the one it was for is dead: it goes for whatever is picked now, so a tap is never wasted on the air)
        let target = o.id === null ? null : g.monsters.find((m) => m.id === o.id && !m.dead) ?? null;
        if (!target && o.id !== null && aims.quick) {
          target = aims.quick;
          o.id = target.id;
        }
        if (quick.uses > o.uses || o.t > 3 || (o.id !== null && !target)) order = null;
        else {
          // (her vial is put where the enemy is going, as the ranger's volley: see placedAim)
          const a = target ? placedAim(g, target, SKILLS[quick.id].kind) : { x: h.x + h.fx * 3, y: h.y + h.fy * 3 };
          c.aimX = a.x;
          c.aimY = a.y;
          c.fire = !(melee && target && moving && !g.quickReaches(target));
          c.approach = !!target && !moving;
        }
      }

      // HOLD: the slow attack, once per hold, at the enemy picked: a thing that is placed (the orb)
      // is set on it, a slam lands on it, a beam burns toward it. One that goes on while held is
      // kept going for as long as the thumb is down, and a beam keeps to the enemy as it moves (and
      // goes on to the next when that one falls).
      const aim = input.aim;
      if (aim.active && aim.held) {
        if (holdUses < 0) holdUses = slow.uses;
        const def = SKILLS[slow.id];
        const reach = Math.min(def.range > 0 ? def.range : 3, 4);
        // (a volley is put where the enemy is going: see placedAim)
        const p = aims.slow ? placedAim(g, aims.slow, def.kind) : { x: h.x + h.fx * reach, y: h.y + h.fy * reach };
        if (slow.uses === holdUses) {
          c.cast = true;
          c.castX = p.x;
          c.castY = p.y;
        }
        if (def.channel) {
          c.hold = true;
          if (def.kind === 'beam') {
            c.castX = p.x;
            c.castY = p.y;
          }
        }
        if (aims.slow) renderer.lockId = aims.slow.id;
      } else {
        holdUses = -1;
        sweep = null;
      }
      if (input.flick) {
        const v = screenDirToWorld(input.flick.dx, input.flick.dy);
        c.evade = true;
        c.evadeX = h.x + v.x * 6;
        c.evadeY = h.y + v.y * 6;
      }
    } else if (meta.aim === 'face') {
      // Touch, with attacks going the way the hero faces (the owner's experiment of 4 Oct 2026:
      // game/lock.ts has his words and the rules of the lock). Where the right thumb lands does
      // not matter: TAP is the quick attack, HOLD the slow one, SWIPE the evasive move.
      if (lockLevel !== g.level) {
        lock.clear();
        lockLevel = g.level;
      }
      // A quick touch right on a monster is an attack whichever side of the screen it is on, as
      // it always was (a newcomer told to "tap" taps the monster). It does not AIM the attack:
      // where the thumb lands is not to matter. (LOCK.touchPicks would make it pick that monster
      // out as the one locked onto; it is off until the owner has felt the plain version.)
      const touched = input.tap ?? (input.poke && !spot ? input.poke : null);
      const picked = touched ? monsterAt(g, touched.x, touched.y) : null;
      if (picked && LOCK.touchPicks) lock.pin(picked);
      const target = lock.update(g, dt);
      const slow = h.skills[1];
      // (with nothing locked: a monster standing roughly ahead, else the point straight ahead)
      const ahead = target ? null : aimAhead(g, Math.min(SKILLS[slow.id].range, 4));
      if (target) {
        // in a fight: the hero stays turned toward the enemy locked onto, whichever way they walk
        c.aimX = target.x;
        c.aimY = target.y;
        c.face = true;
        renderer.lockId = target.id;
      } else {
        c.aimX = h.x + h.fx;
        c.aimY = h.y + h.fy;
      }

      // TAP: one use of the quick attack. A tap made in the middle of a swing waits its turn.
      if ((input.tap || picked) && !spot) order = { id: null, x: 0, y: 0, t: 0, uses: h.skills[0].uses };
      if (order) {
        order.t += dt;
        if (h.skills[0].uses > order.uses || order.t > 1.2) order = null;
        else {
          if (ahead) {
            c.aimX = ahead.x;
            c.aimY = ahead.y;
          }
          // (her vial is put where the enemy is going, as the ranger's volley: see placedAim)
          const at = target ?? ahead?.m ?? null;
          if (at) {
            const p = placedAim(g, at, SKILLS[h.skills[0].id].kind);
            c.aimX = p.x;
            c.aimY = p.y;
          }
          c.fire = true;
        }
      }

      // HOLD: the slow attack, once per hold: at the enemy locked onto, else ahead of the hero.
      const aim = input.aim;
      if (aim.active && aim.held) {
        if (holdUses < 0) holdUses = slow.uses;
        const p = (target ? placedAim(g, target, SKILLS[slow.id].kind) : null) ?? ahead ?? { x: h.x + h.fx, y: h.y + h.fy };
        if (slow.uses === holdUses) {
          c.cast = true;
          c.castX = p.x;
          c.castY = p.y;
        }
        holdOn(c, g, slow.uses !== holdUses, p, world(aim.x, aim.y), Math.hypot(aim.x - aim.sx, aim.y - aim.sy));
      } else {
        holdUses = -1;
        sweep = null;
      }
      if (input.flick) {
        const v = screenDirToWorld(input.flick.dx, input.flick.dy);
        c.evade = true;
        c.evadeX = h.x + v.x * 6;
        c.evadeY = h.y + v.y * 6;
      }
    } else {
      // Touch, with attacks going where the thumb lands (the default; the other way is switched
      // on in OPTIONS and in the pause menu). The owner's rule: the ability with the shorter base
      // cooldown is on TAP, the longer one on HOLD (each class lists its quick ability first; a
      // test keeps it that way).
      c.aimX = h.x + h.fx;
      c.aimY = h.y + h.fy;
      const quick = h.skills[0];
      const slow = h.skills[1];
      /** A hero who fights with a blade (the warrior): see nearAssist. */
      const melee = SKILLS[quick.id].kind === 'melee';

      // TAP: one use of the quick ability. A thumb is a blunt pointer and hides what it points
      // at, so a tap gets aim help: the monster under it, else one roughly that way, else the
      // nearest one already fighting. The hero walks into range first if need be, so a tap is
      // remembered as an order until it has been carried out. A tap made mid-swing waits its turn.
      // (The left of the screen belongs to the walking thumb, so a quick touch there is not an
      // attack. But a newcomer told to "tap a monster" taps the monster wherever it stands: a quick
      // touch that lands on one is an attack on it, whichever side of the screen it is on.)
      //
      // A BLADE finds its enemy as the orb does (the owner, having played the mage: "Just give
      // the same targeting that the mage has to the melee attacks as well"). For a shot, any
      // monster the thumb points toward will do: it gets there. For a sword it will not: so one
      // within reach comes before any that the thumb happens to point toward, and the one being
      // fought already before any other.
      let tap = input.tap;
      if (!tap && input.poke && !spot) {
        const q = world(input.poke.x, input.poke.y + 8);
        if (monsterAt(g, input.poke.x, input.poke.y) || g.monsterNear(q.x, q.y, 1.0)) tap = input.poke;
      }
      if (tap && !spot) {
        const p = world(tap.x, tap.y + 8);
        // (the thumb right on a monster means that monster; a thumb that only lands NEAR one, far
        // from the hero, does not outrank an enemy the blade can reach)
        const target = monsterAt(g, tap.x, tap.y) ?? (melee ? g.nearAssist(SKILLS[quick.id].range * quick.r.size * 0.9, fought) : null) ?? g.monsterNear(p.x, p.y, 1.5) ?? g.aimAssist(p.x, p.y);
        order = { id: target ? target.id : null, x: p.x, y: p.y, t: 0, uses: quick.uses };
        if (target) fought = target.id;
      }
      if (order) {
        const o = order;
        o.t += dt;
        const target = o.id === null ? null : g.monsters.find((m) => m.id === o.id && !m.dead) ?? null;
        if (quick.uses > o.uses || o.t > 3 || (o.id !== null && !target)) order = null;
        else {
          const a = target ?? o;
          c.aimX = a.x;
          c.aimY = a.y;
          // A blade out of reach of its enemy does not swing at the air. With the left thumb idle
          // the hero walks into reach by themselves (the rules do that); with the left thumb
          // steering, the blow waits until the hero has got there, and lands the moment they have.
          c.fire = !(melee && target && moving && !g.quickReaches(target));
          c.approach = !!target && !moving;
          // (the mark sits on its body: two fifths of the way up it)
          if (target) input.mark = { x: toScreen(wx(cam, target.x, target.y)), y: toScreen(wy(cam, target.x, target.y) - Math.round(FIGURE_SIZE[figureOf(target)].top * 0.4)) };
        }
      }

      // HOLD: the slow ability, once per hold. If it is still cooling down it goes off the moment
      // it is ready, as long as the thumb stays down. A thing that is PLACED (the trap) goes where
      // the thumb is. A blow struck beside the hero (the slam) lands on the monster under the
      // thumb, else on an enemy near enough to be caught by it, else toward whoever the aim help
      // finds: until Version 11.1 it landed under the thumb, which for a thumb resting on the
      // right of the screen meant to the right of the hero, whoever stood to the left.
      // An attack that goes on while it is held (a beam, a whirlwind) goes on for as long as the
      // thumb stays down. A beam begins toward the monster under the thumb, else one near it, else
      // one the aim help finds that way, else the thumb itself; then it turns as the thumb moves.
      const aim = input.aim;
      if (aim.active && aim.held) {
        if (holdUses < 0) holdUses = slow.uses;
        const w0 = world(aim.x, aim.y);
        let p = w0;
        if (slow.uses === holdUses) {
          const def = SKILLS[slow.id];
          const near = def.kind === 'burst' ? g.nearAssist(def.range + def.radius * slow.r.size * 0.8, fought) : null;
          const on = monsterAt(g, aim.x, aim.y) ?? near ?? g.monsterNear(w0.x, w0.y, 1.2) ?? (def.kind === 'burst' || def.kind === 'beam' ? g.aimAssist(w0.x, w0.y) : null);
          p = on ?? w0;
          c.cast = true;
          c.castX = p.x;
          c.castY = p.y;
        }
        holdOn(c, g, slow.uses !== holdUses, p, w0, Math.hypot(aim.x - aim.sx, aim.y - aim.sy));
      } else {
        holdUses = -1;
        sweep = null;
      }
      if (input.flick) {
        const v = screenDirToWorld(input.flick.dx, input.flick.dy);
        c.evade = true;
        c.evadeX = h.x + v.x * 6;
        c.evadeY = h.y + v.y * 6;
      }
    }

    // The errand: walk to what was touched, then use it. Steering, or doing anything else, calls it off.
    if (errand) {
      const e = errand;
      e.t += dt;
      const d = Math.hypot(e.x - h.x, e.y - h.y);
      if (e.level !== g.level || moving || c.cast || c.evade || e.t > 12) errand = null;
      else if (d < (e.kind === 'portal' ? 1.5 : e.kind === 'body' ? 1.0 : e.kind === 'way' ? 0.4 : e.kind === 'through' ? 0.3 : TUNE.useRange - 0.25)) {
        errand = null;
        c.mx = 0;
        c.my = 0;
        // (THE WAYS: on the waypoint, it is used)
        if (e.kind === 'portal' || e.kind === 'way') c.interact = true;
        // (HAND_IN: beside the one a quest item is for, it is given, by the rules, in place of his panel opening)
        else if (g.handInNear()) c.interact = true;
        // (the body is searched by being walked up to, and a way through is taken by being walked into: there is nothing more to press)
        else if (e.kind !== 'body' && e.kind !== 'through') openStation(e.kind);
      } else {
        const f = g.level.floor;
        const walk = e.walk;
        const ux = (e.x - h.x) / d;
        const uy = (e.y - h.y) / d;
        // with a clear run to the spot beside it, walk straight; otherwise follow the path round what is in the way
        // (a ledge is in the way as a wall is: the way round it is by the stairs)
        // (THE WAYS: a waypoint and a way through are walked onto, not up to: the run must be clear to the spot itself)
        const short = e.kind === 'way' || e.kind === 'through' ? 0 : 1.35;
        // (Version 20.2: the run is clear for his body, not just for a line through his middle: a run
        // that grazed the corner of a pillar's tile caught his shoulder on it, and the path round it
        // and the run past it took turns, a step each, with the hero going nowhere)
        const ex = e.x - ux * short;
        const ey = e.y - uy * short;
        const side = TUNE.heroRadius + 0.05;
        // (on a level's finer grid a cell is open only where his whole body may stand: the one line through his middle says it all)
        const clear = (ox: number, oy: number): boolean => lineOfSight(walk, e.w, e.h, (h.x + ox) * e.k, (h.y + oy) * e.k, (ex + ox) * e.k, (ey + oy) * e.k) && g.walksStraight(h.x + ox, h.y + oy, ex + ox, ey + oy);
        const straight = clear(0, 0) && (e.k > 1 || (clear(-uy * side, ux * side) && clear(uy * side, -ux * side)));
        const v = straight ? { x: ux, y: uy } : e.k > 1 ? fineDir(walk, e.w, e.h, e.k, e.flow, h.x, h.y) : flowDir(e.flow, walk, f.w, f.h, h.x, h.y, undefined, g.level.step);
        if (v.x === 0 && v.y === 0) {
          // on its tile already, or no path the field knows: head straight for it
          v.x = ux;
          v.y = uy;
        }
        c.mx = v.x;
        c.my = v.y;
        c.fire = false;
        c.approach = false;
        input.mark = { x: toScreen(wx(cam, e.x, e.y)), y: toScreen(wy(cam, e.x, e.y) - 14) };
      }
    }
    // (A GAME CONTROLLER, while one is being played with: its sticks and buttons over the rest)
    if (GAMEPAD.on && pad.live()) padControls(g, dt);
  };

  /** Deal with what the rules reported: open town panels, start effects, play sounds. */
  /**
   * THE MASTER RUNE-STONE AND THE WORDSMITH'S RING (art/quest3.ts, QUEST3; the art chat's, the
   * game's own since Version 19.6): its pictures follow the rules of the first levels (game/defs.ts,
   * FIRST_LEVELS). The ring is dark while this hero's is (`Hero.ring`: a hero saved before 19.5 keeps
   * his lit); the stone lies beside the fallen wordsmith while he is unsearched and the ring dark;
   * it is carried while the hero has it (`Hero.quest`). Its two moments come from the rules' events
   * (drain). `__dbg.quest3` takes all of it over, for the films.
   */
  let questByRules = true;
  const questFromRules = (g: Game): void => {
    if (!questByRules) return;
    const v = g.questView();
    QUEST3.dark = v.dark;
    QUEST3.carried = v.carried;
    QUEST3.stone = v.lying ? 'lying' : 'gone';
  };

  const drain = (g: Game): void => {
    if (!g.events.length) return;
    /** What the effects are given besides the rules' own events (the stairwell's placeholder, where it has no film). */
    const more: GameEvent[] = [];
    for (const e of g.events) {
      if (e.t === 'station' && !bot) openStation(e.kind);
      // (ACT 1: a stronghold's altar, beside the inventory: ui/town.ts altarSide)
      if (e.t === 'altar' && !bot) {
        input.eat('KeyE', 'KeyF', 'Enter');
        panels.open = 'altar';
        panels.altar = e.n;
        panels.sel = null;
        panels.pick = null;
        panels.pick2 = null;
        panels.carry = null;
      }
      // (THE FIRST FIVE FLOORS: the stairwell breaking open is played from its film, render/dress.ts; where
      // there is none, the burst of stone and dust it had before, and the ground shaking)
      else if (e.t === 'stairOpens') {
        if (!renderer.dress.stairOpened(g)) more.push({ t: 'burst', x: e.x, y: e.y, r: 2, el: 'phys', style: 'slam' }, { t: 'shake', amount: 6 }, { t: 'sfx', name: 'slam', vol: 0.9 });
      }
      // (words set in the inventory may be moved about before it closes: what came of it is shown then)
      else if (e.t === 'worded' && panels.open !== 'inv') fx.wordJoined(g.hero.x, g.hero.y, e.word, e.name);
      else if (e.t === 'moveOpen') moveToast = { skill: e.skill, t: 0 };
      // (THE MASTER RUNE-STONE: taken up beside the fallen wordsmith; given to the wordsmith, whose ring powers up)
      else if (e.t === 'quest' && questByRules) QUEST3.takenAt = clock;
      else if (e.t === 'ring' && questByRules) QUEST3.givenAt = clock;
      // (THE MELDSTONE taken up: its picture on the screen waits until it has dived into him, art/meld_drops.ts)
      else if (e.t === 'stoneGot') MELD_DROPS.takenAt = clock;
      else if (e.t === 'wordGot') {
        // a new player's first word is the big moment: it is announced large, and the game holds its breath
        const big = !!g.guide && !g.guide.set;
        toast = { word: e.word, t: 0, big };
        if (big) fx.freeze = Math.max(fx.freeze, 0.35);
        // (the word is seen and named before any screen opens for it)
        quiet = 0;
      } else if (e.t === 'endlessOpens') {
        // (ENDLESS MODE'S FANFARE: the splash, then the card; the game waits under both)
        if (ENDLESS_FANFARE.on) {
          fanfare = { at: clock, card: null };
          panels.open = 'endless';
        }
      } else if (e.t === 'quip') {
        // the hero has something to say about a big kill: heard in their own voice (it is drawn by the effects)
        speak(g.hero.cls, g.voice, e.text);
      } else if (e.t === 'bossSay' && e.voice) {
        // (THE BOSSES CALL OUT THEIR BIG MOVES: heard in his own voice; the words are drawn by the effects. game/boss_calls.ts)
        speakBoss(e.voice, e.text);
      } else if (e.t === 'bossIntro') {
        bossCard = { name: e.name, t: 0, secs: e.secs };
        floorCard = null;
      } else if (e.t === 'floorName') {
        // (ENDLESS MODE: an endless level's warning under its level, and up a little longer, to be read)
        floorCard = { name: e.name, level: e.level, warn: e.warn, t: 0, secs: FLOOR_NAMES.secs + (e.warn ? ENDLESS_CARD_MORE : 0) };
        bossCard = null;
      } else if (e.t === 'tag') {
        // one of the town's people has a word for the hero as they come up (drawn by the effects, over whoever said it)
        speak(TOWN_VOICE[e.who][0], TOWN_VOICE[e.who][1], e.text, 0.55);
      } else if (e.t === 'guide') {
        guideLog.push(e.step);
        if (e.step === 'done') {
          // the prompts have been seen through: the next character begins in town
          guideOn = false;
          g.msg('Words are rare. A rune over a monster\'s head means it carries one. The boss always does.', '#b0f0dc');
          writeSave();
        }
      }
    }
    const levelled = g.events.some((e) => e.t === 'levelup');
    // (WORDMELDING's looks, behind a switch that is off: render/melds3.ts, called up by what the rules say happened)
    if (MELD3.on) eventsM3(g.events, g, fx);
    // (BINDING's looks, behind a switch that is off: render/binding3.ts, called up by what the rules say happened)
    if (BINDING3.on) eventsB3(g.events, g, fx);
    // (THE SEVEN NEW WORDS' LOOKS, behind a switch that is off: render/words7.ts, called up by what the rules say happened)
    if (WORDS7_LOOK.on) eventsW7(g.events, g, fx);
    // (HIS THREE NEW WORDS' LOOKS, behind a switch that is off: render/words10.ts, called up by what the rules say happened)
    if (WORDS10_LOOK.on) eventsW10(g.events, g, fx);
    // (THE FIVE VOLATILE MELDS' looks, behind a switch that is off: render/volatile3.ts, called up by what the rules say happened)
    if (VOLATILE3.on) eventsV3(g.events, g, fx);
    // (RUNEDUST AND THE MELDSTONE's moments, behind a switch that is off: render/meld_drops.ts)
    if (MELD_DROPS.on) renderer.meldDrops.see(g.events, clock, g.hero);
    // (THE SOUND CHAT'S SECOND BATCH: the enemies' and the bosses' sounds by name; a floor's fetched as it is come into. Before the
    // effects, so that a recording begun this frame is known to be heard as its stand-ins are sifted below)
    for (const e of g.events) if (e.t === 'rec') {
      if (e.world) worldSound(e.name, e.vol ?? 1, e.or, !!e.exact);
      else sfxNamed(e.name, e.vol ?? 1, e.or, !!e.exact);
    }
    // (THE SHAFT'S RIM: a notch cut in the record stone as he comes home, once however many: game/world_sounds.ts RIM_SOUNDS)
    if (g.events.some((e) => e.t === 'notch')) worldSound('notch', RIM_SOUNDS.notch);
    // (THE FLOORS' SCENE SOUNDS: a blow made in code that stands in for one in a recording, the cage's or the portcullis's, is not
    // sounded while that recording is heard: engine/audio.ts soundHeard)
    const standIn = (e: GameEvent): boolean => e.t === 'sfx' && e.standsFor !== undefined && soundHeard(e.standsFor);
    const seen = more.length ? [...g.events, ...more] : g.events;
    fx.handle(seen.some(standIn) ? seen.filter((e) => !standIn(e)) : seen, (n, v) => sfx(n, v === undefined ? undefined : { vol: v }));
    // (the hero's own voice, the sound chat's: engine/audio.ts heroVoice; and his voice and the combat sounds fetched once he plays)
    for (const e of g.events) if (e.t === 'voice') heroVoice(e.who, e.cry);
    // (and with the floor's enemies' sounds, THE FLOOR'S OWN SCENE SOUNDS, the eighth batch: game/scene_sounds.ts; let go with them)
    if (warmedLevel !== g.level && warmNamed([...soundsOf(new Set(g.monsters.map((m) => m.kind))), ...(g.level.town ? [] : sceneSoundsOf(g.level.floor.depth)), ...ambientWants(g, CASTLE_HALL.on).map((w) => w.a.name)])) warmedLevel = g.level;
    // (and THE TEN NEW WORDS' SOUNDS, the sixth batch: a word's, as it comes into play, so that its first is heard: warmWords)
    if (WORD_SOUNDS.on && warmedLevel === g.level) warmWords(g);
    if (warmedFor !== g.hero.cls) {
      warmedFor = g.hero.cls;
      warmRecorded(g.hero.cls);
    }
    // (the new words' looks, called up by what the rules say happened: render/words3.ts)
    if (WORDS3.on) events3(g.events, g, fx);
    g.events.length = 0;
    if (levelled) fx.celebrate(g.hero.x, g.hero.y);
  };

  /**
   * A GAME CONTROLLER, once a frame before anything reads the input: in play, START pauses, Y opens
   * the inventory and BACK the map (as their keys do), and the D-pad's UP presses the prompt over the
   * attacks; in the menus, the left stick moves a pointer, A presses where it is and B (or START)
   * goes back, as Escape does.
   */
  const padFrame = (dt: number): void => {
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()] : [];
    pad.poll(pads, dt);
    padPrompt = false;
    PAD_USE.live = pad.live();
    if (!pad.live()) {
      padPointer = false;
      return;
    }
    const inPlay = mode === 'play' && !!game && !game.over && panels.open === 'none';
    if (inPlay) {
      padPointer = false;
      if (pad.pressed(BTN.START)) input.press('Escape');
      if (pad.pressed(BTN.Y)) {
        // (while the first dungeon's prompt asks for a word to be put on an attack, the inventory
        // opens at that attack, as a press on its plate does)
        const at = game ? guideAttack(game) : -1;
        if (at >= 0) openInventory(at);
        else input.press('Tab');
      }
      if (pad.pressed(BTN.BACK)) input.press('KeyM');
      if (pad.pressed(BTN.UP)) padPrompt = true;
      return;
    }
    if (!padPointer) {
      pad.px = Math.floor(scr.w / 2);
      pad.py = Math.floor(scr.h / 2);
      padPointer = true;
    }
    pad.steer(dt, scr.w, scr.h);
    input.mx = pad.px;
    input.my = pad.py;
    if (pad.pressed(BTN.A)) input.uiPress = { x: Math.round(pad.px), y: Math.round(pad.py), button: 0 };
    if (pad.pressed(BTN.B) || pad.pressed(BTN.START)) input.press('Escape');
    if (pad.pressed(BTN.Y) && withInventory(panels.open)) input.press('Tab');
    // (BACK, which opened the map, closes it again, as M does)
    if (pad.pressed(BTN.BACK) && panels.open === 'map') input.press('KeyM');
  };

  /** The menus' pointer, while a controller is steering it: a small arrow. */
  const drawPadPointer = (g: CanvasRenderingContext2D, x: number, y: number): void => {
    const rows = ['X....', 'XX...', 'XoX..', 'XooX.', 'XoooX', 'XooXX', 'XXoX.', '...X.'];
    const px = Math.round(x);
    const py = Math.round(y);
    for (let r = 0; r < rows.length; r++) {
      for (let k = 0; k < rows[r].length; k++) {
        const ch = rows[r][k];
        if (ch === '.') continue;
        g.fillStyle = ch === 'X' ? '#0e0c24' : '#7af8f0';
        g.fillRect(px + k, py + r, 1, 1);
      }
    }
  };

  /**
   * A NEW PLACE'S PICTURES (what the play frame did before drawing, each frame, made a function at THE LOADING SCREEN BETWEEN
   * FLOORS so that the loading screen can have it done under it): the floor's own ground, pieces, gates and traps the first time
   * it is reached; the High City's camp, the castle's hall; and the painter set to the new place, its films asked for.
   */
  const placeFrame = (g: Game): void => {
    // (THE TOWN'S PEOPLE BAKED: their pictures asked for where they stand, let go of where they do not)
    folkPictures(g);
    // (THE CRYPT, behind CRYPT: this floor's pictures, made the first time it is reached)
    // (the practice room is no floor of the Crypt: it keeps the vault's stone, as it always had)
    // (THE FIRST FIVE FLOORS: the fifth floor the Fleshmancer's lair, art/floors.ts)
    const crypt = CRYPT.on && g.inDungeon && !g.practice ? floorLook(g.depth) : 0;
    if (crypt !== cryptShown) {
      art.ground = crypt ? lookGround(crypt) : vault.ground;
      art.props = crypt ? lookProps(crypt) : vault.props;
      // (THE FIRST FIVE FLOORS: each floor's own doors and gates, and its traps: art/floors.ts; the other floors' pieces let go of)
      const own = FIRST5.on && crypt >= 1 && crypt <= 5;
      // (THE HEADSMAN'S YARD with its own gate, behind YARD and YARD_GATE: floor 2's doors and gates, the boss's the yard's own)
      // (FLOOR 3, THE BLACK IRON PRISON with its own gate, behind PRISON and PRISON_GATE: art/prison_gate.ts; FLOOR 4, THE BURIED
      // CHAPEL with its bone grille, behind CHAPEL and CHAPEL_GATE: art/chapel_gate.ts; FLOOR 5, THE TEMPLE with its hooked bars,
      // behind LAIR_TEMPLE and LAIR_GATE: art/lair_gate.ts)
      art.gates = own ? (crypt === 2 && YARD.on && YARD_GATE.on ? makeYardGateArt() : crypt === 3 && PRISON.on && PRISON_GATE.on ? makePrisonGateArt() : crypt === 4 && CHAPEL.on && CHAPEL_GATE.on ? makeChapelGateArt() : crypt === 5 && LAIR_TEMPLE.on && LAIR_GATE.on ? makeLairGateArt() : crypt === 1 && TOMB.on && TOMB_GATE.on ? makeTombGateArt() : lookGates(crypt)) : vault.gates;
      art.hazards = own ? lookHazards(crypt, FLOOR_SETS[crypt - 1].traps) : vault.hazards;
      forgetPieces(crypt);
      cryptShown = crypt;
    }
    const campNow = isCamp(g.level);
    if (campNow !== campShown) {
      if (campNow) {
        if (!hallShown && !rimShown) hallTown = art.town;
        cityArt ??= { town: makeTownProps(CITY), props: makeDungeonProps(CITY) };
        art.town = cityArt.town;
        art.props = cityArt.props;
      } else {
        art.town = hallTown;
        art.props = crypt ? lookProps(crypt) : vault.props;
      }
      campShown = campNow;
    }
    // (THE ENDLESS TOWN, game/rim.ts, behind ENDLESS_TOWN: THE SHAFT'S RIM: the town's own things in the rim's stone, art/shaft_town.ts
    // RIM_THEME, as the art chat's pictures have them, made the first time it is reached; its fires the game's own; the towns' kept)
    const rimNow = renderer.rim.on(g.level);
    if (rimNow !== rimShown) {
      if (rimNow) {
        rimArt ??= { town: makeTownProps(RIM_THEME) };
        art.town = rimArt.town;
      } else if (!campNow) art.town = hallTown;
      rimShown = rimNow;
    }
    // (THE FIRST TOWN AS THE CASTLE'S HALL, behind CASTLE_HALL: the town's own things in the castle's stone and timber, its
    // braziers, barrels, urn and pillars; its floor's edges toward the eye in its stone: art/castle_hall.ts, render/castle.ts)
    const hallNow = renderer.castle.on(g.level);
    if (hallNow !== hallShown) {
      if (hallNow) {
        const A = renderer.castle.A();
        art.town = A.town;
        hallEdges ??= edgesOf(CASTLE_THEME);
        art.ground = { ...vault.ground, ...hallEdges };
        const pillar = A.pieces.find((p) => p.name === 'a pillar of the hall')?.frames?.[0] ?? vault.props.pillar;
        art.props = { ...vault.props, brazier: A.props.brazier, barrel: A.props.barrel, urn: A.props.urn, pillar };
      } else {
        art.ground = crypt ? lookGround(crypt) : vault.ground;
        if (!campNow) {
          if (!rimNow) art.town = hallTown;
          art.props = crypt ? lookProps(crypt) : vault.props;
        }
      }
      hallShown = hallNow;
    }
    // (THE PAINTER: a new place: what the last one's heavy pictures took is given back, and its
    // workers ended; this one's are asked for as it is drawn)
    if (g.level !== paintedFor) {
      paintedFor = g.level;
      painter.restart();
      // (and every other figure but this place's own monsters': ACT 1's floors each bring their own kinds)
      art.bestiary.forgetOthers(new Set(g.monsters.map((m) => figureOf(m))));
      // (THE FLOORS' MONSTERS BAKED: told of the new place, the last one's let go of: render/monsters_baked.ts)
      bakedMobs?.newPlace();
      // (and what the kinds' effects kept that the place just left did not touch: render/act1_fx/kept.ts)
      forgetUnusedPictures();
      // (the films this place will want: the fifth floor's cage coming down and going up; on the four
      // above it, its stairwell breaking open where it most likely will, and where next, room allowing)
      const W = g.level.ways;
      if (W?.shaft && !g.level.town) {
        painter.film('shaft:down', true);
        painter.film('shaft:up', true);
      }
      // (EXITS, the art chat's ways: floor 4's wall and cave, floor 5's mouth; the town's stairs, shaft's head and gate's
      // bars, and the cage coming up into it; floor 1's stairs up: render/dress.ts)
      if (EXITS.on && W) {
        if (W.cave) painter.film(`cave:${W.cave.spot.alongX ? 'x' : 'y'}`, true);
        if (W.mouth) painter.film(`mouth:${W.mouth.alongX ? 'x' : 'y'}`, true, true);
        // (FLOOR 3, PRISON_EXIT: the door out the back of his hall, seen shut all through his fight)
        if (W.exit) painter.film(`exit:${W.exit.alongX ? 'x' : 'y'}`, true);
        const gate = W.gate >= 0 ? g.level.doors[W.gate] : null;
        if (g.level.town && gate) {
          if (W.shaft?.state === 'arriving') painter.film('town:arrive', true, true);
          painter.film(`town:ways:${gate.spot.alongX ? 'x' : 'y'}`, true, true);
        }
        if (!g.level.town && g.level.floor.depth === 1 && gate) painter.film(`up:1:${gate.spot.alongX ? 'x' : 'y'}`, true, true);
        // (floors 6 to 10: where it begins, seen as he comes in, before all; its way on, a big film, after the monsters' pictures)
        if (W.a1) {
          const sk = startKey(W.a1);
          if (sk) painter.film(sk, true, true);
          painter.film(onwardKey(W.a1), true);
        }
      }
      const look = g.inDungeon && !g.practice ? floorLook(g.depth) : 0;
      if (W && look >= 1 && look <= 4 && W.stairs.length > 0) {
        painter.film(stairKey(look, W.stairs[0]), true);
        if (W.stairs[1] && !painter.small) painter.film(stairKey(look, W.stairs[1]));
      }
      // (and its three moments, where it is laid with them: render/pieces.ts)
      if (g.level.dress) for (const key of momentKeys(g.level.dress.floor)) painter.film(key);
      // (ACT 2, THE HUSH: its floor's moment around the hero, where it is laid with one: render/act1_pieces.ts)
      for (const m of g.level.act1?.moments ?? []) painter.film(m.key);
      // (ACT 1: what its kinds throw and leave, painted ahead: render/act1_fx/, `films`)
      for (const kind of new Set(g.monsters.map((m) => m.kind))) for (const key of act1Fx(kind)?.films ?? []) painter.film(key, true);
    }
  };
  /**
   * THE LOADING SCREEN AS A GAME BEGINS (25.2.4; his words of 7 Nov 2026, 22:02, when 25.2.3 had left him unable to move for
   * some 15 seconds as he came into the first town: “We can have loading screens”). That wait was one long stall of the first
   * frame: the hero's pictures painted here, frame by frame, before his baked ones (render/baked.ts) had even been asked for,
   * and the town's own pictures made (the castle hall's, the stairs' look). Now, as a game begins (a new hero, one continued,
   * the practice room), the screen says LOADING; his baked pictures are asked for at once and waited for (never painted here
   * when they can be had), the level's own pictures made meanwhile (renderer.prepare); then the world is drawn once under the
   * screen; and the next frame he plays, able to move at once. Off: the game begins as before.
   */
  const loadingFrame = (g: Game, dt: number, cg: CanvasRenderingContext2D): void => {
    const l = loading;
    if (!l) return;
    // (for measuring: this frame's own work, and what it did: loadingLog)
    if (l.frames === 0) {
      loadingLog.push({ level: g.depth, frames: [], ms: 0, slow: [] });
      if (loadingLog.length > 6) loadingLog.shift();
    }
    const log = loadingLog[loadingLog.length - 1];
    const t0 = performance.now();
    let did = '';
    try {
      did = loadingWork(g, dt, cg, l);
    } finally {
      const ms = performance.now() - t0;
      log.ms += ms;
      if (log.frames.length < 400) log.frames.push([l.frames, Math.round(ms * 10) / 10, did]);
    }
  };
  const loadingWork = (g: Game, dt: number, cg: CanvasRenderingContext2D, l: NonNullable<typeof loading>): string => {
    l.t += dt;
    l.frames++;
    // (ENDLESS MODE'S SPLASH WAITS FOR THE LOADING SCREEN, 25.3.2: endless opens as the last floor is beaten and the hero comes
    // to town, so the town's loading screen is up over the splash's first seconds, and its moment was running unseen under it. Its
    // clock is held here until the screen lifts; and the painted picture (the stair with no bottom, about a second to paint:
    // ui/endless_splash_draw.ts) is painted under the screen, not in the dark as the splash comes up.)
    if (fanfare && fanfare.card === null) {
      fanfare.at = clock;
      if (l.frames === 3 && ENDLESS_FANFARE.painted.on) readyEndlessSplash();
    }
    if (l.drawn) {
      // (the world was drawn under the screen last frame: from the next he plays)
      loading = null;
      loadedFor = g.level;
      drawLoading(cg, l.t);
      return 'lift';
    }
    let did = '';
    // (his baked pictures for where he is, asked for as render.ts would on his first frame, and waited for)
    let waiting = false;
    const b = painter.baked;
    if (b && art.heroes.give) {
      // (THE UNIQUE WEAPON IN HIS HAND, art/heroes.ts wornSkin: holding a unique staff or bow, his pictures with it)
      const skin = wornSkin(g.hero.cls, g.hero.gear.mainhand, heavyDrawn(g.hero.cls, g.hero.talents));
      const place: HeroPlace = skin ? (g.level.town ? skin.places.town : skin.places.dungeon) : g.level.town ? 'town' : 'dungeon';
      painter.hero(g.hero.cls, place);
      const grp = b.group(g.hero.cls, place, g.hero.cls === 'brawler' && VETERAN.on);
      waiting = !!grp && !b.settled(grp);
      // (THE WARLOCK'S BOOK, art/heroes.ts TOME_SKINS: while it is on his demon is a group of its own, waited for with him)
      if (g.hero.cls === 'warlock' && TOME_SKINS.on && !g.level.town) {
        painter.hero('warlock', 'demon');
        const dg = b.group('warlock', 'demon', false);
        if (dg && !b.settled(dg)) waiting = true;
      }
    }
    // (and the town's people's, where they stand: render/townsfolk_baked.ts; a place without them lets them go)
    if (folkPictures(g)) waiting = true;
    // (the screen up first, then, while his pictures come, the level's own made: the castle hall's, the stairs')
    if (l.frames === 2) {
      if (LOAD_SLICE.on) {
        // (THE LOADING SCREEN'S WORK IN SLICES: the same, a step at a time, from this frame on: LOAD_SLICE)
        l.steps = loadSteps(g, l);
      } else {
        // (the new place's own pictures first: its floor's ground, pieces and gates; the painter set to it)
        placeFrame(g);
        // (THE FLOORS' MONSTERS BAKED: asked for now, the last place's let go of (placeFrame), before the level's own pictures
        // are made, so that their files are on their way meanwhile)
        mobPictures(g);
        renderer.prepare(g);
        // (the Tinkerer's held move worked out, where her pictures are painted: heroAhead, all at once as it was)
        const ahead = heroAhead(g);
        if (ahead.length) runSteps(ahead, Infinity);
        l.placed = true;
        did = 'place';
      }
    }
    if (l.steps?.length) {
      runSteps(l.steps, LOAD_SLICE.ms);
      did = 'step';
    }
    // (THE FLOORS' MONSTERS BAKED: this place's monsters' pictures waited for: none is painted as he fights. render/monsters_baked.ts)
    if (l.placed && mobPictures(g)) waiting = true;
    // (THE LOADING SCREEN'S WORK IN SLICES: and its steps still to do)
    const late = l.t >= LOADING.most;
    if (l.frames > 2 && l.placed && l.t >= (l.least ?? LOADING.least) && ((!waiting && !l.steps?.length) || late)) {
      // (the most it waits run out with work still to do: the rest of it done now, as before)
      if (l.steps?.length) runSteps(l.steps, Infinity);
      // (the world drawn under the screen; with the work in slices, the open ground's pieces the screen shows asked of the ground's
      // worker, not painted at once: drawn again each frame until they have come, render/outdoor.ts `asking`)
      const asking = LOAD_SLICE.on && !late;
      renderer.underLoading = asking;
      try {
        renderer.draw(cg, scr.w, scr.h, g, fx, clock, 0);
      } finally {
        renderer.underLoading = false;
      }
      if (!asking || !renderer.groundComing()) l.drawn = true;
      did = 'draw';
    }
    drawLoading(cg, l.t);
    return did;
  };
  /**
   * THE LOADING SCREEN'S WORK, AS STEPS (LOAD_SLICE): the new place's own pictures, a builder a step (placeSteps); placeFrame (it
   * finds them made); the floor's monsters asked for; then the level's own, and what the world's first drawing would make, as the
   * renderer has them (render.ts prepareSteps). A step may give back more steps, done next.
   */
  const loadSteps = (g: Game, l: NonNullable<typeof loading>): LoadStep[] => [
    ...placeSteps(g),
    () => {
      placeFrame(g);
      l.placed = true;
    },
    // (THE FLOORS' MONSTERS BAKED: asked for now, the last place's let go of (placeFrame), before the level's own pictures are
    // made, so that their files are on their way meanwhile)
    () => void mobPictures(g),
    () => renderer.prepareSteps(g),
    // (the hero's own work that his pictures here need, where they are painted: heroAhead)
    ...heroAhead(g),
  ];
  /**
   * THE HERO'S OWN WORK AHEAD (the queue's make-tinkerers-art-set-up-in-parts, 12 Nov 2026): THE TINKERER'S HELD MOVE, its keys
   * steadied (some 2.7 s of work: art/tinkerer_art.ts tinkererAhead), a slice a step, where her pictures in this place are painted
   * and not taken from the bake (from the bake they never need it: her art needs only how long the move is). Before, it was done
   * in one go as her art was set up, and the loading screen into town stood still for it (2.2 s here). None for anyone else.
   */
  const heroAhead = (g: Game): LoadStep[] => {
    if (g.hero.cls !== 'tinkerer') return [];
    const place: HeroPlace = g.level.town ? 'town' : 'dungeon';
    const b = painter.baked;
    if (b && art.heroes.give && b.take(g.hero.cls, place, false)) return [];
    return tinkererAhead();
  };
  /**
   * THE NEW PLACE'S OWN PICTURES AHEAD (LOAD_SLICE): each builder placeFrame will call for this place, called a step at a time
   * before it, so that it finds them made (each is kept once made: art/floors.ts, art/crypt.ts, render/castle.ts). The same
   * builders, the same pictures. A place whose pictures are in hand already has no steps here.
   */
  const placeSteps = (g: Game): LoadStep[] => {
    const out: LoadStep[] = [];
    const crypt = CRYPT.on && g.inDungeon && !g.practice ? floorLook(g.depth) : 0;
    if (crypt && crypt !== cryptShown) {
      // (the floor's ground a picture a step: art/floors.ts lookGroundSteps; made at once, 0.35 to 0.56 s)
      out.push(() => lookGroundSteps(crypt));
      out.push(() => void lookProps(crypt));
      if (FIRST5.on && crypt >= 1 && crypt <= 5) {
        // (the look's own pieces, its builder in parts where it has them: art/floors.ts lookPieceSteps; NOT ON A FLOOR DRESSED BY
        // ACT 1 (6 to 20, which take look 4): it lays only spikes, its holes in its own pictures, no doors, no levers, no floor 4
        // dressing, so floor 4's pieces are never drawn there: making them cost about 1.4 s. lookHazards takes them only if drawn)
        if (!g.level.act1) out.push(() => lookPieceSteps(crypt));
        out.push(() => void lookGates(crypt));
        out.push(() => void lookHazards(crypt, FLOOR_SETS[crypt - 1].traps));
      }
    }
    if (isCamp(g.level) && !campShown && !cityArt) {
      let town: typeof art.town | null = null;
      out.push(() => void (town = makeTownProps(CITY)));
      out.push(() => void (cityArt ??= { town: town ?? makeTownProps(CITY), props: makeDungeonProps(CITY) }));
    }
    if (renderer.rim.on(g.level) && !rimShown && !rimArt) out.push(() => void (rimArt ??= { town: makeTownProps(RIM_THEME) }));
    // (THE FIRST TOWN AS THE CASTLE'S HALL: its pictures in parts, render/castle.ts steps)
    if (renderer.castle.on(g.level) && !hallShown) out.push(() => renderer.castle.steps());
    return out;
  };
  /** Steps done, first first, until `ms` thousandths of a second of them are done (at least one); one that gives back more has them done next. */
  const runSteps = (steps: LoadStep[], ms: number): void => {
    const t0 = performance.now();
    const log = loadingLog[loadingLog.length - 1];
    do {
      const step = steps.shift()!;
      const s0 = performance.now();
      const more = step();
      if (more && more.length) steps.unshift(...more);
      // (for measuring: a step over 80 ms, and what it was: loadingLog `slow`)
      const took = performance.now() - s0;
      if (took > 80 && log && log.slow.length < 16) log.slow.push([Math.round(took), String(step).replace(/\s+/g, ' ').slice(0, 90)]);
    } while (steps.length && performance.now() - t0 < ms);
  };
  /**
   * THE WORLD'S SOUNDS (game/world_sounds.ts; the sound chat's fourth batch): each frame of play, his footsteps by the ground, the
   * loops by nearness, the town's people's sounds as they are drawn doing what they do now and then, the owl in the rafters, the
   * ring flaring as the master rune-stone is given; on the Hush floors all of it thin and muffled.
   */
  const worldWas = { level: null as unknown, x: 0, y: 0, step: 0, owl: -1, hoot: 25, given: -1, amb: {} as Record<string, number> };
  /** (ACT 1'S LEVEL MUSIC: how long since a fight was last on, game/level_music.ts) */
  const musicWas = fightWas();
  const worldFrame = (g: Game, dt: number, paused: boolean): void => {
    const W = worldWas;
    const h = g.hero;
    const L = g.level;
    if (W.level !== L) {
      W.level = L;
      W.x = h.x;
      W.y = h.y;
      W.step = 0;
      warmSteps(groundOf(g));
      // (the standout sounds' countdowns begin again in each new place)
      W.amb = {};
    }
    setMuffled(hushFloor(g));
    setLoops(g.over ? {} : loopWants(g, CASTLE_HALL.on));
    // (his steps: as he goes, quicker the faster; none while he is in the air, standing, or the game stands still)
    const moved = Math.hypot(h.x - W.x, h.y - W.y);
    W.x = h.x;
    W.y = h.y;
    const pace = dt > 0 ? moved / dt : 0;
    if (!paused && !g.over && pace > 0.6 && pace < 12 && !h.move) {
      const ground = groundOf(g);
      W.step += (dt * pace) / STEP_EVERY.pace;
      if (W.step >= (ground === 'water' ? STEP_EVERY.water : STEP_EVERY.at)) {
        W.step = 0;
        footstep(ground);
      }
    } else W.step = Math.min(W.step, STEP_EVERY.at * 0.6);
    // (THE STANDOUT SOUNDS NOW AND THEN, the sound chat's eleventh batch: each on its own countdown, as the owl's hoot, the first one
    // too at random from coming into the place; heard only when near enough, the countdown going on all the same: game/world_sounds.ts)
    if (!g.over) {
      for (const { a, vol } of ambientWants(g, CASTLE_HALL.on)) {
        const left = (W.amb[a.name] ??= a.from + Math.random() * (a.to - a.from)) - (paused ? 0 : dt);
        if (left > 0) {
          W.amb[a.name] = left;
          continue;
        }
        W.amb[a.name] = a.from + Math.random() * (a.to - a.from);
        if (vol > 0.02) worldSound(a.name, vol);
      }
    }
    // (the town's people, as they begin what they do now and then: render.ts)
    for (const s of renderer.townSounds) {
      const v = 0.85 * byNearness(Math.hypot(s.x - h.x, s.y - h.y), 3, 13);
      if (v > 0.02) worldSound(s.name, v);
    }
    if (L.town) {
      // (the owl in the rafters: its ruffle as its loop comes to it; a hoot now and then; none at the Shaft's Rim, which has no rafters)
      if (CASTLE_HALL.on && !L.rim) {
        const f = owlFrameAt(clock, 3.1);
        const near = byNearness(Math.hypot(CASTLE_OWL_AT[0] - h.x, CASTLE_OWL_AT[1] - h.y), 4, 16);
        if (f === 12 && W.owl !== 12 && near > 0.02) worldSound('owl_ruffle', 0.7 * near);
        W.owl = f;
        W.hoot -= dt;
        if (W.hoot <= 0) {
          W.hoot = OWL_HOOT.from + Math.random() * (OWL_HOOT.to - OWL_HOOT.from);
          if (near > 0.02) worldSound('owl_hoot', 0.6 * Math.max(0.35, near));
        }
      }
      // (the ring flaring up as the master rune-stone is given)
      if (QUEST3.givenAt >= 0 && QUEST3.givenAt !== W.given) {
        W.given = QUEST3.givenAt;
        worldSound('ring_power', 0.9);
      }
    }
  };

  /** The loading screen: the word, and three marks under it lit one after another. */
  // (THE LOADING SCREEN'S PICTURE, behind LOADING_RING, off: the wordsmith's ring burning in the dark, the word under it:
  // art/loading_ring.ts)
  const drawLoading = (cg: CanvasRenderingContext2D, t: number): void => {
    if (LOADING_RING.on) {
      const s = scr.h >= 180 ? 2 : 1;
      const y = (loadingRing ??= makeLoadingRing()).draw(cg, t, scr.w, scr.h, 8 * s + 8);
      drawText(cg, 'LOADING', Math.round(scr.w / 2), y + 6, THEME.text, { align: 'center', scale: s });
      return;
    }
    cg.fillStyle = THEME.ink;
    cg.fillRect(0, 0, scr.w, scr.h);
    const s = scr.h >= 180 ? 2 : 1;
    const cx = Math.round(scr.w / 2);
    const y = Math.round(scr.h / 2) - 9 * s;
    drawText(cg, 'LOADING', cx, y, THEME.text, { align: 'center', scale: s });
    const lit = Math.floor(t * 3) % 3;
    for (let i = 0; i < 3; i++) {
      cg.fillStyle = i === lit ? THEME.accent : THEME.accentLo;
      cg.fillRect(cx + (i - 1) * 6 * s - s, y + 14 * s, 2 * s, 2 * s);
    }
  };

  const frame = (now: number): void => {
    // (playtests can slow time down to photograph effects that last a fraction of a second)
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)) * dbg.slowmo;
    last = now;
    clock += dt;
    input.oneHand = scr.touch && meta.aim === 'one';
    input.beginFrame();
    if (GAMEPAD.on) padFrame(dt);
    else PAD_USE.live = false;
    const cg = scr.g;
    ui.begin(cg, scr.w, scr.h, input.uiPress, input.mx, input.my, input.touchMode);
    ui.held = input.hold.active ? { x: input.hold.x, y: input.hold.y } : null;
    ui.release = input.uiRelease;

    // (THE TITLE THEME while the title is up; let go of once it closes: engine/audio.ts titleMusic)
    titleMusic(mode === 'title' || !game);
    // (THE WORLD'S SOUNDS: the loops fade away off the title screen)
    if (mode === 'title' || !game) setLoops({});
    // (ACT 1'S LEVEL MUSIC: none on the title screen, and every place's let go of)
    if (mode === 'title' || !game) levelMusic(null, false);
    if (mode === 'title' || !game) {
      // (THE PAINTER: no place is being shown: what the last one's pictures took is given back)
      if (paintedFor) {
        paintedFor = null;
        painter.restart();
      }
      if (confirm && clock - confirm.t >= 5) confirm = null;
      // (a hero who has been picked is making ready on their card: see `entering`. The warp is
      // heard as they begin to go; a press anywhere lets them go at once.)
      if (entering) {
        entering.t += dt;
        if (!entering.heard && entering.t >= entering.long - ENTER_OUT) {
          entering.heard = true;
          sfx('dodge');
        }
        if (titleUi.page !== 'class' || titleLex || input.pressed('Escape')) {
          // (Escape: they stand down, and the cards are as they were)
          entering = null;
          input.eat('Escape');
        } else if (entering.t >= entering.long || (ui.press && entering.t > 0.15)) {
          const cls = entering.cls;
          ui.press = null;
          enter(cls);
        }
      }
      // (while the Lexicon lies open over the menu, the menu does not listen)
      const press = ui.press;
      if (titleLex) ui.press = null;
      // THE HEROES ON THEIR CARDS, sculpted, too heavy to paint here as they are shown.
      // FROM THE BAKE (render/baked.ts, its group `cards`), ALL SIX, and everything a card shows (standing, running, coming to a
      // stand, what a hero does left standing, making ready): asked for as the game starts (below, where the bake is made), so
      // that they are here before the cards are; until they are, the nearest frame painted is shown (art/kit.ts
      // LEFT_TO_PAINTER) and no hero begins anything of their own. His words, 11 Nov 2026: “Then, character screen lags.
      // Selecting a character lags.” Till then the Warrior, the Ranger and the Mage were painted here on their cards until the
      // bake's standing and running had come, and every hero's gestures and making ready always: on his phone, 12 Nov, 3 to 5
      // frames a second on the cards (docs/requests/phone_check.md).
      // WHERE THERE IS NO BAKE (or it will not come), as before: the three new classes by the side painter (its worker started
      // on the start screen, ahead: it takes seconds; while it starts, its frames are waited for too), the others painted here.
      const byPainter: ClassId[] = [];
      const cardsBake = painter.baked;
      let cardsComing = false;
      if (cardsBake || painter.warmGround()) {
        for (const k of playableClasses()) {
          const vet = k === 'brawler' && VETERAN.on;
          if (cardsBake && cardsBake.take(k, 'card', vet)) {
            const grp = cardsBake.group(k, 'card', vet);
            if (grp && !cardsBake.settled(grp)) cardsComing = true;
            byPainter.push(k);
            continue;
          }
          if (k !== 'warlock' && k !== 'tinkerer' && k !== 'brawler') continue;
          if (titleUi.page === 'class') painter.hero(k, 'card');
          byPainter.push(k);
        }
      }
      const res = drawTitle(ui, art, titleArt, clock, TITLE, titleUi, {
        turn: turnLabel(),
        resume: saved ? `${CLASSES[saved.cls].name}, level ${saved.level}, ${ENDLESS.on && (saved.endless ?? 0) > 0 ? endlessName(saved.endless ?? 1) : `dungeon ${saved.depth}`}${MODES.on && saved.mode === 'hardcore' ? ', Hardcore' : ''}` : null,
        note: saved && confirm && !titleUi.practice ? (CARDS3.on ? `Press CONFIRM again to start over. Your saved ${CLASSES[saved.cls].name} will be lost.` : `${input.touchMode ? 'Tap' : 'Choose'} ${CLASSES[confirm.cls].name} again to start over. Your saved ${CLASSES[saved.cls].name} will be lost.`) : null,
        guide: guideOn,
        limit: meta.limit,
        aim: scr.touch ? meta.aim : null,
        muted: isMuted(),
        voice: meta.voice,
        mode: MODES.on && !titleUi.practice ? meta.mode : null,
        speaking: voiceTry && voiceTry.i > 0 && titleUi.page === 'class' ? playableClasses()[voiceTry.i - 1] : null,
        entering: entering ? { cls: entering.cls, t: entering.t } : null,
        tryout: TRYOUT,
        byPainter,
        cardsComing,
      }, titleLook === 'library' ? null : (smithTitle ??= titleLook === 'ring' ? makeRingTitle() : titleLook === 'smith3' ? makeSmith3Title() : titleLook === 'floor' ? makeSmith2Title(SMITH2_CHOSEN) : makeSmithTitle()));
      // the voices being tried out: warrior, ranger, mage, a breath apart
      if (voiceTry && (titleUi.page !== 'class' || titleLex)) voiceTry = null;
      if (voiceTry && clock >= voiceTry.at) {
        if (voiceTry.i >= playableClasses().length) voiceTry = null;
        else {
          const who = playableClasses()[voiceTry.i];
          speak(who, meta.voice, VOICE_SAMPLE[who], 1.4);
          voiceTry = { i: voiceTry.i + 1, at: clock + 1.25 };
        }
      }
      ui.press = press;
      drawText(cg, __BUILD__, scr.w - 3, 2, '#3a3040', { align: 'right', font: 'small' });
      if (titleLex) {
        // (THE LEXICON'S PAGE TURN, as in town: one of the book's tabs tapped)
        if (lexUi.turned) {
          lexUi.turned = false;
          if (WORD_SOUNDS.on) sfxNamed(PAGE_TURN.name, PAGE_TURN.vol, 'click');
          else sfx('click');
        }
        if (drawLexicon(ui, art, meta, lexUi, dt) || input.pressed('Escape')) {
          titleLex = false;
          sfx('click');
        }
      } else {
        if (res.mute) setMuted(!isMuted());
        if (res.limit) flipLimit();
        if (res.aim) flipAim();
        if (res.guide) {
          guideOn = !guideOn;
          // (the switch is the device's: kept as "has been shown the game", or not)
          meta.taught = !guideOn;
          writeSave();
          sfx('click');
        }
        if (res.voice) {
          // the other voice; and each of the three is heard in it, one after another
          meta.voice = meta.voice === 'female' ? 'male' : 'female';
          writeSave();
          voiceTry = { i: 0, at: clock + 0.05 };
          sfx('click');
        }
        if (res.mode) {
          // NORMAL OR HARDCORE for the next hero (game/modes.ts); the cards remember it
          meta.mode = meta.mode === 'hardcore' ? 'normal' : 'hardcore';
          writeSave();
          sfx('click');
        }
        if (res.turn) flipTurn();
        if (res.lexicon) {
          titleLex = true;
          lexUi.pick = null;
          sfx('click');
        } else if (res.resume || (saved && titleUi.page === 'menu' && input.pressed('Enter'))) {
          sfx('click');
          continueRun();
        } else if (res.pick) pickClass(res.pick);
        else if (res.chose) sfx('click');
        else if (entering) {
          // (a hero is making ready: the keys that pick a class or leave the cards wait until they have gone)
        } else if (titleUi.page === 'class') {
          // (CARDS3: a number chooses a card, and Enter confirms it)
          for (let i = 0; i < playableClasses().length; i++) {
            if (!input.pressed(`Digit${i + 1}`)) continue;
            if (CARDS3.on) {
              titleUi.chosen = playableClasses()[i];
              sfx('click');
            } else pickClass(playableClasses()[i]);
          }
          if (CARDS3.on && titleUi.chosen && input.pressed('Enter')) pickClass(titleUi.chosen);
          if (input.pressed('Escape')) titleUi.page = titleUi.practice && titleUi.trial ? 'floors' : titleUi.practice ? 'options' : 'menu';
        } else if (titleUi.page === 'options' && input.pressed('Escape')) titleUi.page = 'menu';
        else if (titleUi.page === 'floors' && input.pressed('Escape')) titleUi.page = 'options';
      }
    } else if (loading) {
      loadingFrame(game, dt, cg);
    } else {
      const g = game;
      if (!g.over) {
        // Tab, or I (or C, or B): the inventory, where words, attacks and gear are.
        if (input.pressed('Tab') || input.pressed('KeyI') || input.pressed('KeyC') || input.pressed('KeyB')) {
          // (beside one of the town's services it is already open: the key closes both)
          if (withInventory(panels.open)) panels.open = 'none';
          else openInventory();
        }
        if (input.pressed('KeyL') && g.hero.pending > 0) panels.open = 'level';
        // (A GAME CONTROLLER: the D-pad's UP presses the prompt over the attacks: LEVEL UP, or else
        // NEW TALENT, which opens the inventory on TALENTS)
        if (padPrompt && panels.open === 'none') {
          if (g.hero.pending > 0) panels.open = 'level';
          else if (g.talentsLeft() > 0) {
            openInventory(-1);
            invUi.page = 'talents';
          }
        }
        // the dungeon map (there is nothing to map in town)
        if (input.pressed('KeyM') && !g.level.town && (panels.open === 'none' || panels.open === 'map')) panels.open = panels.open === 'map' ? 'none' : 'map';
        if (input.pressed('Escape')) panels.open = panels.open === 'none' ? 'pause' : 'none';
        // the key that opened a town panel also closes it (the gate keeps E for "enter")
        else if ((TOWN_PANELS.includes(panels.open) || panels.open === 'altar') && panels.open !== 'gate' && (input.pressed('KeyE') || input.pressed('KeyF'))) {
          panels.open = 'none';
          input.eat('KeyE', 'KeyF');
        }
      }
      if (panels.open === 'level' && g.hero.pending <= 0) panels.open = 'none';
      const paused = panels.open !== 'none' || g.over;
      let gdt = dt;
      if (!paused) {
        // (tests can fast-forward the bot; a person always plays at 1x)
        const steps = bot ? Math.max(1, Math.floor(dbg.speed)) : 1;
        // the instant a heavy blow lands, the game holds almost still (never for the bot: it is on a clock)
        gdt = fx.freeze > 0 && !bot ? dt * 0.06 : dt;
        fx.freeze = Math.max(0, fx.freeze - dt);
        for (let k = 0; k < steps && !g.over; k++) {
          if (dbg.god) g.hero.life = g.hero.d.maxLife;
          if (bot) botStep(g, controls, bot, gdt);
          else readControls(g, gdt);
          g.update(gdt, controls);
          drain(g);
          fx.follow(g.projectiles, gdt * 60);
          // (big and wild, render/wild.ts: what each monster is, for what flies off it when it is hit; and which swing of Strike the hero is in)
          fx.wild.see(g.monsters, g.hero.combo, g);
        }
        // offer the level-up choice at the first quiet moment
        const h = g.hero;
        const busy = g.monsters.some((m) => !m.dead && m.state !== 'sleep' && Math.hypot(m.x - h.x, m.y - h.y) < 10);
        calm = h.pending > 0 && !busy ? calm + dt : 0;
        quiet = busy ? 0 : quiet + dt;
        if (moveToast) {
          moveToast.t += dt;
          if (moveToast.t > 3.4) moveToast = null;
        }
        if (toast) {
          toast.t += dt;
          if (toast.t > (toast.big ? 3.6 : 2.8)) toast = null;
        }
        if (g.offer && (h.words[g.offer] <= 0 || !g.placeable(g.offer))) g.offer = null;
        // (a new player's first word is seen in its light for a moment before the screen opens for it)
        const wait = g.guide && !g.guide.set ? 2.4 : 0.9;
        // (THE MASTER RUNE-STONE: the wordsmith's word waits until his ring has powered up, so that it is seen)
        const powering = QUEST3.on && QUEST3.givenAt >= 0 && clock - QUEST3.givenAt < POWER.done + 0.4;
        if (g.offer && quiet > wait && !powering && !bot && dbg.autoWords && !g.over) {
          // a word was picked up that has somewhere to go: the inventory, with the word in hand
          // (for a new player's first word it is left on its tile, so that the drag can be shown)
          openInventory(-1, g.guide && !g.guide.set ? null : g.offer, true);
        } else if (calm > 0.9 && !bot && dbg.autoLevel) panels.open = 'level';
        // keep the saved run fresh: every few seconds, and whenever a panel closes
        saveT += dt;
        if (!g.over && (saveT > 5 || wasPaused)) {
          saveT = 0;
          writeSave();
        }
      }
      wasPaused = paused;
      // death ends the run: nothing is left to continue, but the Lexicon and stash are kept. A
      // NORMAL hero (game/modes.ts) is not lost: the save becomes the hero as they will wake in town.
      if (g.over && !deathSaved) {
        deathSaved = true;
        // (THE LEVEL SELECT's test hero: the saved run is not his to keep or to end)
        if (g.trial) {
          /* nothing saved, nothing cleared */
        } else if (g.wakes) writeSave();
        else clearSave();
      }
      // what was done inside a panel last frame (a word set, a thing bought) is heard at once
      if (paused) drain(g);
      if (!paused || g.over) fx.update(gdt, dt);
      renderer.goal = errand && errand.level === g.level && errand.kind !== 'portal' && errand.kind !== 'body' && errand.kind !== 'way' && errand.kind !== 'through' ? errand.kind : null;
      fx.hero.x = g.hero.x;
      fx.hero.y = g.hero.y;
      // The inventory takes half the screen: the world is seen, standing still, in the other half,
      // with the hero in the middle of it. (The owner, 5 Oct 2026: "Pause the game when the
      // inventory is open to the right side of the screen and recenter the camera on the player in
      // the left side of the screen.")
      // (Beside one of the town's services nothing of the world is seen: the service has that
      // half. The picture stays where it was, so that the town is not seen sliding back into
      // the middle each time a service is closed.)
      const invOpen = withInventory(panels.open) && !g.over;
      if (invOpen && panels.open === 'inv') {
        const half = gameRect(scr.w, scr.h);
        renderer.view = { x: toView(half.x + half.w / 2), y: toView(half.y + half.h / 2) };
      } else renderer.view = null;
      // (Nothing shakes under a panel. The effects are not stepped while one is open, so a shake
      // caught half way would stand at its last offset, and hold the whole picture a pixel or two
      // off its place for as long as the panel stayed open: seen, now that the inventory leaves
      // half the world in view.)
      if (paused && !g.over) {
        fx.shakeX = 0;
        fx.shakeY = 0;
      }
      questFromRules(g);
      // (THE LOADING SCREEN BETWEEN FLOORS: a level come to in play, by the stairs, a way or the waypoint: the screen up at once,
      // this frame, before its pictures are made; the frames after make them under it (`placeFrame` in loadingFrame), as when a
      // game begins. Up `betweenLeast` at the least.)
      if (LOADING.on && LOADING.between && loadedFor !== null && g.level !== loadedFor && !g.over && !loading) loading = { t: 0, frames: 0, drawn: false, least: LOADING.betweenLeast };
      if (!loading) placeFrame(g);
      renderer.pactHint = GAMEPAD.on && PAD_USE.live ? 'RB: CHANGE' : input.touchMode ? 'TAP HIM' : 'R: CHANGE';
      if (loading) drawLoading(cg, 0);
      else {
        // (THE PICTURE DRAWN BACK on the Colossus's stone: eased toward what is wanted; the world's picture sized in steps of 4 game pixels)
        const want = zoomWanted(g);
        zoom += (want - zoom) * (1 - Math.exp(-dt * COLOSSUS_VIEW.ease));
        if (Math.abs(want - zoom) < 0.004) zoom = want;
        if (zoom >= 0.999) {
          zoom = 1;
          zoomCan = null;
          renderer.draw(cg, scr.w, scr.h, g, fx, clock, paused ? 0 : gdt * 60);
        } else {
          const vw = Math.ceil(scr.w / zoom / 4) * 4;
          const vh = Math.ceil(scr.h / zoom / 4) * 4;
          zoomCan ??= document.createElement('canvas');
          if (zoomCan.width !== vw * RES || zoomCan.height !== vh * RES) {
            zoomCan.width = vw * RES;
            zoomCan.height = vh * RES;
          }
          const zg = zoomCan.getContext('2d', { alpha: false });
          if (zg) {
            zg.setTransform(RES, 0, 0, RES, 0, 0);
            zg.imageSmoothingEnabled = false;
            renderer.draw(zg, vw, vh, g, fx, clock, paused ? 0 : gdt * 60);
            cg.save();
            cg.setTransform(1, 0, 0, 1, 0, 0);
            cg.imageSmoothingEnabled = true;
            cg.imageSmoothingQuality = 'high';
            cg.drawImage(zoomCan, 0, 0, vw * RES, vh * RES, 0, 0, vw * RES * zoom, vh * RES * zoom);
            cg.restore();
          }
        }
      }
      if (WORLD_SOUNDS.on) worldFrame(g, dt, paused);
      // (ACT 1'S LEVEL MUSIC, the tenth batch: the place's walk, its fight's music while a fight is on: game/level_music.ts)
      levelMusic(g.over ? null : musicPlace(g), fightMusic(musicWas, g, paused ? 0 : dt));
      // (THE FIRST FIVE FLOORS: a film's jolts kick the screen, and are heard: render/dress.ts)
      // (THE FLOORS' SCENE SOUNDS, the eighth batch: a moment's own sound, made whole to its film, as its frame 0 is shown; its
      // jolts are in it, so where it is heard the screen is kicked and no blow is made in code on top of it)
      for (const name of renderer.momentSounds()) worldSound(name, MOMENT_VOL, undefined, true);
      // (THE TEN NEW WORDS' SOUNDS: the sounds of moments only the pictures know, a mirror's pane beginning to grow up: render/words7.ts
      // soundsW7. Here and not in the drain, which is left at once on a frame the rules sent nothing)
      if (WORDS7_LOOK.on) for (const name of soundsW7()) if (WORD_SOUNDS.on && name in WORD_SOUND) sfxNamed(name, WORD_SOUND[name as WordSound].vol);
      // (THE LEXICON'S PAGE TURN, the sound chat's sixth batch: as one of its tabs is tapped and its page turns: ui/lexicon.ts; the
      // menus' own click until its recording has come)
      if (lexUi.turned) {
        lexUi.turned = false;
        if (WORD_SOUNDS.on) sfxNamed(PAGE_TURN.name, PAGE_TURN.vol, 'click');
        else sfx('click');
      }
      for (const k of renderer.kicks()) {
        fx.shake = Math.max(fx.shake, k.amount);
        if (!(k.of && soundHeard(k.of))) sfx('slam', { vol: k.vol });
      }
      // (a moment that has cleared a tile: the cart gone off down its rails)
      for (const i of renderer.pieces.freedTiles()) g.freeTile(i);
      // (THE WAYS, game/ways.ts, behind WAYS: the world darkening as he goes down a stairwell or through a gate, and lightening as he comes into the next level)
      const dark = g.curtain();
      if (dark > 0) {
        cg.globalAlpha = dark;
        cg.fillStyle = '#000';
        cg.fillRect(0, 0, scr.w, scr.h);
        cg.globalAlpha = 1;
      }
      // (BOSS_INTRO, FLOOR_NAMES in game/defs.ts: the boss's name and the floor's, across the screen; under the HUD)
      if (floorCard) {
        if (!paused) floorCard.t += dt;
        if (floorCard.t > floorCard.secs) floorCard = null;
        else drawFloorCard(cg, floorCard, scr.w, scr.h);
      }
      if (bossCard) {
        if (!paused) bossCard.t += dt;
        // (and gone with the level he was met on: not carried home to town by a way taken while it still showed)
        if (bossCard.t > bossCard.secs || game.level.town) bossCard = null;
        else drawBossCard(cg, bossCard, scr.w, scr.h);
      }
      // (a hero who has just warped in says their line when they have come together: `arrived`)
      if (arrived && !paused) {
        arrived.t += dt;
        if (arrived.line !== null && arrived.t >= ARRIVAL_SAYS && !g.over) {
          fx.say(arrived.line, lineTime(arrived.line));
          speak(g.hero.cls, g.voice, arrived.line);
          arrived.line = null;
        }
        if (arrived.line === null && arrived.t > 2) arrived = null;
      }

      // the HUD is always drawn, but only listens when nothing is open on top of it
      const press = ui.press;
      if (paused) ui.press = null;
      // (the first dungeon's prompt gives way to whatever is open on top of the game; and it waits
      // while the floor's name is up, which it would cover. The owner, 12 Oct 2026, 07:45: "One thing
      // I noticed is you cant see the warden level introduction.  It gets hidden by the tap to attack
      // pop up". FLOOR_CARD_FIRST, game/defs.ts)
      const banner = paused || (floorCard && FLOOR_CARD_FIRST.on) ? null : guideBanner(g, input.touchMode) ?? questBanner(g) ?? huntBanner(g);
      // (QUEST MARKERS: its line's time runs only while it is seen; the ward-stone's hunt's the same)
      if (banner && banner.hunt) g.huntSeen(dt);
      else if (banner && banner.step === 'speak') g.speakSeen(dt);
      // (a fight is on while something awake can be seen on the screen: the attacks written along
      // the bottom are not buttons then, so that a press meant for a monster is never a press on one)
      const fightOn = !paused && g.monsters.some((m) => {
        if (m.dead || !m.seen || m.state === 'sleep') return false;
        const mx = toScreen(wx(renderer.cam, m.x, m.y));
        const my = toScreen(wy(renderer.cam, m.x, m.y));
        return mx > -16 && mx < scr.w + 16 && my > -8 && my < scr.h + 24;
      });
      const hudIn: HudIn = { banner, toast: paused ? null : toast, moveToast: paused ? null : moveToast, gesture: null, fight: fightOn };
      if (banner && input.touchMode) {
        // on a phone, the gesture the prompt is asking for is shown as a ghost, where it should be made
        const cam = renderer.cam;
        const hero = g.hero;
        let near: Monster | null = null;
        for (const m of g.monsters) if (!m.dead && m.seen && (!near || Math.hypot(m.x - hero.x, m.y - hero.y) < Math.hypot(near.x - hero.x, near.y - hero.y))) near = m;
        const onMonster = (kind: 'tap' | 'hold'): HudIn['gesture'] => {
          if (!near) return null;
          // on the monster if the right thumb can reach it there; otherwise out on the right, where a tap aims itself
          const mx = toScreen(wx(cam, near.x, near.y));
          const my = toScreen(wy(cam, near.x, near.y) - 10);
          const reach = mx >= scr.w * 0.45 && mx <= scr.w - 12 && my >= 60 && my <= scr.h - 50;
          return { kind, x: reach ? mx : Math.round(scr.w * 0.72), y: reach ? my : Math.round(scr.h * 0.56), dx: 0, dy: 0 };
        };
        if (banner.step === 'move') {
          // the walking thumb, pushed the way the dungeon goes: toward the nearest thing in it
          let to: { x: number; y: number } | null = null;
          for (const m of g.monsters) if (!m.dead && (!to || Math.hypot(m.x - hero.x, m.y - hero.y) < Math.hypot(to.x - hero.x, to.y - hero.y))) to = m;
          const tx = to ? to.x : hero.x + 1;
          const ty = to ? to.y : hero.y - 1;
          hudIn.gesture = { kind: 'stick', x: 0, y: 0, dx: toScreen(wx(cam, tx, ty) - wx(cam, hero.x, hero.y)), dy: toScreen(wy(cam, tx, ty) - wy(cam, hero.x, hero.y)) };
        } else if (banner.step === 'fight') {
          const next = banner.lines.find((l) => !l.done);
          if (next && next.id === 'quick') hudIn.gesture = onMonster('tap');
          else if (next && next.id === 'slow') hudIn.gesture = onMonster('hold');
          else if (next && next.id === 'evade') hudIn.gesture = { kind: 'flick', x: 0, y: 0, dx: 1, dy: 0 };
        } else if (banner.step === 'use' && g.guide && g.guide.set) {
          // (the word may be on the swipe: the ranger's first goes on Trap)
          const sk = g.guide.set.skill;
          hudIn.gesture = sk === 2 ? { kind: 'flick', x: 0, y: 0, dx: 1, dy: 0 } : onMonster(sk === 0 ? 'tap' : 'hold');
        }
        else if (banner.step === 'body' && g.level.body) {
          const b = g.level.body;
          hudIn.gesture = { kind: 'tap', x: toScreen(wx(cam, b.x, b.y)), y: toScreen(wy(cam, b.x, b.y) - 4), dx: 0, dy: 0 };
        }
      }
      // (under the inventory the game's own buttons are not drawn: half of them would be cut off by
      // its edge, and none of them is listening)
      // (QUESTS610: a short scene playing: no buttons, black bars across the top and the bottom of the screen, as a film's)
      const inScene = !!g.scene;
      const hud: HudOut = invOpen || inScene ? { inventory: -1, potion: false, interact: false, level: false, pause: false, map: false } : drawHud(ui, g, art, fx, clock, input, hudIn);
      if (inScene) {
        const bar = Math.round(scr.h * 0.11 * g.sceneBars());
        ui.g.fillStyle = '#000';
        ui.g.fillRect(0, 0, scr.w, bar);
        ui.g.fillRect(0, scr.h - bar, scr.w, bar);
      }
      ui.press = press;
      if (hud.map) {
        panels.open = 'map';
        sfx('click');
      }
      if (hud.inventory >= 0) openInventory(hud.inventory < 3 ? hud.inventory : -1);
      if (hud.potion) g.usePotion();
      if (hud.interact) wantInteract = true;
      if (hud.level) panels.open = 'level';
      // (THE SKILL TREES: a talent point waiting: the inventory opens on TALENTS)
      if (hud.talents) {
        openInventory(-1);
        invUi.page = 'talents';
      }
      if (hud.pause) panels.open = 'pause';

      if (panels.open === 'level' && wasOpen !== 'level') levelShownAt = clock;
      if (panels.open === 'map' && wasOpen !== 'map') mapShownAt = clock;
      if (withInventory(panels.open) && !withInventory(wasOpen)) invShownAt = clock;
      if (!withInventory(panels.open) && withInventory(wasOpen)) {
        // the inventory has closed: nothing stays in hand
        resetInvUi(invUi);
        invAuto = false;
        // every attack that came out of it with a new name announces it, once
        g.hero.skills.forEach((s, i) => {
          const was = invWas[i];
          const now = [...s.front, ...s.behind].filter((w): w is WordId => w !== null);
          if (!was || s.r.name === was.name || !now.length) return;
          fx.wordJoined(g.hero.x, g.hero.y, now.find((w) => !was.words.includes(w)) ?? now[0], s.r.name);
        });
        invWas = [];
      }
      wasOpen = panels.open;
      if (g.over) {
        fellFor += dt;
        if (fellFor < FALL_SEEN) {
          // the hero is falling: the screen darkens a little round them as they go down, and a
          // press (not one that was already on its way when the blow fell) brings the words at once
          ui.shade(0.3 * Math.min(1, fellFor / FALL_SEEN));
          if (fellFor > 0.4 && (ui.press || input.pressed('Enter') || input.pressed('Space'))) {
            fellFor = FALL_SEEN;
            ui.press = null;
            input.eat('Enter', 'Space');
          }
        } else if (drawDeath(ui, g) || input.pressed('Enter')) {
          if (g.wakes) wake(g);
          else {
            // straight to the class cards: one more go
            mode = 'title';
            game = null;
            titleUi.page = 'class';
            titleUi.practice = false;
          }
        }
      } else if (panels.open === 'wordsmith' && !TUNE.tradesOpen) openInventory();
      else if (withInventory(panels.open)) {
        // (when it opens by itself, a press already on its way must not land on it)
        if (invAuto && clock - invShownAt < 0.3) ui.press = null;
        // The inventory; and, at one of the town's services, that service in the other half of the screen.
        const half = gameRect(scr.w, scr.h);
        const gate = { enter: false };
        const altar = { open: false };
        const at = panels.open;
        const side: Side | null =
          at === 'vendor'
            ? vendorSide(ui, g, art, panels, invUi, half)
            : at === 'stash'
              ? stashSide(ui, g, art, panels, invUi, half)
              : at === 'lexicon'
                ? lexiconSide(ui, art, meta, g, lexUi, invUi, half)
                : at === 'gate'
                  ? // at the gate, the key that opened it (pressed again) or Enter steps through
                    gateSide(ui, g, art, invUi, half, input.pressed('Enter') || input.pressed('KeyE') || input.pressed('KeyF'), gate, clock)
                  : at === 'wordsmith'
                    ? // (WORDMELDING, behind MELD: his half's second page)
                      meldOpen(g) && panels.meldPage
                      ? meldSide(ui, g, art, meta, panels, invUi, half)
                      : wordsmithSide(ui, g, art, meta, panels, invUi, half)
                    : at === 'stranger'
                      ? // (THE HIGH CITY, THE ROYAL CARDS: his half's second page, ui/royal_cards.ts)
                        cardsOpen(g) && panels.cardPage
                        ? cardsSide(ui, g, art, panels, invUi, half)
                        : gambleSide(ui, g, art, panels, invUi, half)
                      : at === 'altar'
                        ? altarSide(ui, g, art, invUi, half, panels.altar, input.pressed('Enter'), altar)
                        : null;
        if (drawInventory(ui, g, art, invUi, clock, dt, side)) {
          panels.open = 'none';
          sfx('click');
        }
        if (gate.enter) {
          input.eat('KeyE', 'KeyF', 'Enter');
          panels.open = 'none';
          // (THE SHAFT'S RIM: in at its gate's panel is down to the endless level he has reached, as its waypoint takes him)
          if (g.level.rim) g.enterEndless();
          else g.enterDungeon();
        }
        if (altar.open) {
          input.eat('KeyE', 'KeyF', 'Enter');
          if (g.openHold(panels.altar)) panels.open = 'none';
        }
      } else if (panels.open === 'map') {
        // any press closes it, except the press that opened it
        const shut = drawMap(ui, g, clock);
        if (g.level.town || (shut && clock - mapShownAt > 0.2)) panels.open = 'none';
      } else if (panels.open === 'level') drawLevelUp(ui, g, (code) => input.pressed(code), clock - levelShownAt > 0.45);
      else if (panels.open === 'endless') {
        // (ENDLESS MODE'S FANFARE: the splash its seconds, or until a press after `skip`; then the card, until GO ON)
        if (!fanfare) fanfare = { at: clock, card: null };
        const t = clock - fanfare.at;
        if (fanfare.card === null) {
          drawEndlessSplash(cg, t, scr.w, scr.h);
          if (t >= ENDLESS_FANFARE.splash || (t >= ENDLESS_FANFARE.skip && ui.pressIn(0, 0, scr.w, scr.h))) fanfare.card = clock;
        } else if (drawEndlessCard(ui, clock - fanfare.card >= ENDLESS_FANFARE.armed, (code) => input.pressed(code))) {
          panels.open = 'none';
          fanfare = null;
          // (the painted splash's picture let go of, some 5 MB: painted again if it is ever wanted again)
          releaseEndlessSplash();
          sfx('click');
        }
      } else if (panels.open === 'pause') {
        const p = drawPause(ui, isMuted(), turnLabel(), meta.limit, scr.touch ? meta.aim : null, g.practice || g.trial ? 'Leave' : 'End run');
        if (p.resume) panels.open = 'none';
        if (p.mute) setMuted(!isMuted());
        if (p.turn) flipTurn();
        if (p.limit) flipLimit();
        if (p.aim) flipAim();
        if (p.quit) {
          if (!g.practice && !g.trial) clearSave();
          mode = 'title';
          game = null;
          titleUi.page = 'menu';
        }
      }
    }
    if (GAMEPAD.on && padPointer) drawPadPointer(cg, pad.px, pad.py);
    input.endFrame();
    requestAnimationFrame(frame);
  };

  // Test hooks: automated playtests drive the game through these. Not used in normal play.
  const hash = new URLSearchParams(location.hash.slice(1));
  const auto = hash.get('bot') as ClassId | null;
  if (auto && ALL_CLASS_IDS.includes(auto)) {
    saving = false;
    saved = null;
    newRun(auto, Number(hash.get('seed') ?? 1234), false);
    bot = newBot(true);
  }
  const dbg = {
    /** THE HEROES BAKED (render/baked.ts): what has been taken in from the bake, and what failed (null: no bake on this page). */
    baked: () => (painter.baked ? { ...painter.baked.stats, packs: { ...painter.baked.stats.packs } } : null),
    /**
     * THE HEROES' PACKS (render/baked.ts PACKS), for the measures: the switch and the budget; `held`, the packs in hand, the
     * least lately asked for first; `idle`, nothing being unpacked; `all`, every pack unpacked (what he would hold with none
     * let go: set `on` false first); `letGo`, every pack let go.
     */
    packs: { PACKS, held: () => painter.baked?.packsHeld() ?? [], idle: () => painter.baked?.packsIdle() ?? true, all: () => painter.baked?.unpackAll(), letGo: () => painter.baked?.letGoAll() },
    /** FRAMES KEPT IN THEIR SHEETS (engine/px.ts sheetSprite): how many have been cut from their sheets, and where a frame is on its sheet (the playtests: tools/scenarios/sheet_frames.mjs). */
    sheetCuts: () => sheetCuts(),
    sheetWhere: (s: Sprite) => sheetWhere(s),
    /**
     * THE TOWN'S PEOPLE BAKED (render/townsfolk_baked.ts): what has been taken in from their files and what failed (null: none
     * to be had on this page); whether the sculpted four are the town's people here; and the switches (`on`, `letGo`).
     */
    bakedFolk: () => (bakedFolk ? { ...bakedFolk.stats, ready: bakedFolk.ready(), done: bakedFolk.done(), settled: bakedFolk.settled(), shown: townsfolk3Shown() } : null),
    /** The town's people's lists, as their bake fills them (the playtests: tools/scenarios/sheet_frames.mjs). */
    folkLists: () => folkLists(art.folk, smithDark3()),
    townsfolkBaked: TOWNSFOLK_BAKED,
    /**
     * THE FLOORS' MONSTERS BAKED (render/monsters_baked.ts): what has been taken in from their files and what failed (null: none
     * to be had on this page); which of the figures standing here have come whole (null: one that is not taken in on this
     * device, a boss on a phone or one that is not baked; 'no room': one left out of this place for want of room on a phone:
     * each painted as before); and the switch (`monstersBaked.on`: off, the monsters are painted as the game is played, as before; a playtest
     * that throws the art's own switches puts it off first).
     */
    bakedMobs: () => (bakedMobs ? { ...bakedMobs.stats, ms: { ...bakedMobs.stats.ms }, failed: [...bakedMobs.stats.failed], here: game ? Object.fromEntries([...new Set(game.monsters.filter((m) => !m.dead).map((m) => figureOf(m)))].map((f) => [f, !bakedMobs.has(f) ? null : bakedMobs.leftOut(f) ? 'no room' : bakedMobs.done(f)])) : {} } : null),
    monstersBaked: MONSTERS_BAKED,
    /** (for the tests) the failures forgotten: each figure may be asked for once more. */
    bakedMobsAgain: (): void => bakedMobs?.again(),
    /**
     * (for the tests) A FIGURE'S PICTURES IN HAND AGAINST THE GAME'S OWN PAINTING OF THEM: `n` of its places, spread through the
     * order they are wanted, each painted afresh here (a bestiary of its own) and held against the picture the
     * game has there, pixel by pixel and part by part. `fromFiles`: how many of its places hold a picture given from the
     * bake's files (not painted on this page); `unpainted`: how many hold none yet.
     */
    bakedMobsCheck: (figure: MonsterFigure, n = 12): { places: number; fromFiles: number; unpainted: number; checked: number; differ: number; worst: string } => {
      const mine = art.bestiary.of(figure);
      const fresh = makeBestiary();
      const other = fresh.of(figure);
      // (every side it is seen from: floor 18's reflections from eight, as paintOrder numbers them: art/sides.ts heroSides)
      const lists = heroSides(mine).map(framesOf);
      const olists = heroSides(other).map(framesOf);
      const order = paintOrder(mine);
      const out = { places: order.length, fromFiles: 0, unpainted: 0, checked: 0, differ: 0, worst: '' };
      const held: (Sprite | null)[] = order.map(([v, l, i]) => {
        const d = Object.getOwnPropertyDescriptor(lists[v][l], i);
        const sp = d && 'value' in d && d.value ? (d.value as Sprite) : null;
        if (!sp) out.unpainted++;
        else if (bakedMobs?.isBaked(sp)) out.fromFiles++;
        return sp;
      });
      const cv = document.createElement('canvas');
      const cg2 = cv.getContext('2d', { willReadFrequently: true })!;
      const pixels = (img: CanvasImageSource, w: number, h: number): Uint8ClampedArray => {
        cv.width = w;
        cv.height = h;
        cg2.clearRect(0, 0, w, h);
        cg2.drawImage(img, 0, 0);
        return cg2.getImageData(0, 0, w, h).data;
      };
      const step = Math.max(1, Math.floor(order.length / Math.max(1, n)));
      for (let k = 0; k < order.length; k += step) {
        const sp = held[k];
        if (!sp) continue;
        const [v, l, i] = order[k];
        const want = olists[v][l][i];
        out.checked++;
        let bad = 0;
        const { img: _a, ...pa } = sp;
        const { img: _b, ...pb } = want;
        if (JSON.stringify(pa) !== JSON.stringify(pb) || sp.img.width !== want.img.width || sp.img.height !== want.img.height) bad = -1;
        else {
          const a = pixels(sp.img, sp.img.width, sp.img.height).slice();
          const b = pixels(want.img, want.img.width, want.img.height);
          for (let q = 0; q < a.length; q++) if (a[q] !== b[q]) bad++;
        }
        if (bad) {
          out.differ++;
          if (!out.worst) out.worst = `${v},${l},${i}: ${bad < 0 ? 'its parts or its size' : `${bad} values`}`;
        }
      }
      // (the few painted afresh are left to the collector: nothing here may let go of a picture the game might hold too)
      cv.width = 0;
      cv.height = 0;
      return out;
    },
    /** THE QUEST LINE OF FLOORS 1 TO 5 (game/quests15.ts QUESTS15): off until his yes in play; its pictures and playtests switch it on (`quests15.on`). */
    quests15: QUESTS15,
    /** THE RECORDED SOUNDS (engine/audio.ts): how many have come, are coming, failed; the title theme playing. */
    sounds: () => recordedState(),
    /** THE SOUNDS IN DETAIL (engine/audio.ts recordedDetail): which have come and failed, the loops going round, the takes played. */
    soundsDetail: () => recordedDetail(),
    /** ACT 1'S LEVEL MUSIC (engine/audio.ts musicDetail): its place, the walk's and a fight's loudness, the loops started, its files held. */
    music: () => musicDetail(),
    game: () => game,
    /** THE LEVEL SELECT's switch (game/defs.ts LEVEL_SELECT: off until his yes), for the playtests and pictures. */
    levelSelect: LEVEL_SELECT,
    /** THE LEVEL SELECT'S TEST HERO on floor `floor` (as its page's), for the playtests: nothing saved. */
    trial: (cls: ClassId, floor: number, seed = 9) => {
      saving = false;
      saved = null;
      begin(Game.forTrial(cls, seed, floor, meta));
      loading = null;
    },
    /**
     * FLOOR 5'S TEMPLE DOOR (art/temple_door.ts, game/temple_door.ts), for the pictures and the playtests: its switch; give him
     * `n` keys; its state; stand him before it on the mine's side, `back` tiles out, facing it.
     */
    templeDoor: {
      sw: TEMPLE_DOOR,
      keys: (n: number) => {
        const T = game?.level.temple;
        if (T) T.keys = n;
      },
      state: () => {
        const L = game?.level;
        const T = L?.temple;
        return L && T ? { keys: T.keys, chain: [...T.chain], began: T.began, open: L.doors[T.door].open, at: { ...T.at }, time: game?.time } : null;
      },
      standBefore: (back = 2.6) => {
        const g = game;
        const T = g?.level.temple;
        if (!g || !T) return null;
        const m = doorMiddle(g.level.doors[T.door].spot);
        const out = -T.at.temple;
        const h = g.hero;
        if (T.at.alongX) {
          h.x = m.x;
          h.y = m.y + out * back;
        } else {
          h.x = m.x + out * back;
          h.y = m.y;
        }
        h.fx = T.at.alongX ? 0 : -out;
        h.fy = T.at.alongX ? -out : 0;
        return { x: h.x, y: h.y };
      },
      /** Its key-bearers ('keyblade', 'keyflame'): where they are, how they fare, what they do. */
      bearers: () => (game ? game.monsters.filter((m) => m.kind === 'keyblade' || m.kind === 'keyflame').map((m) => ({ id: m.id, kind: m.kind, x: m.x, y: m.y, life: m.life, dead: m.dead, state: m.state, act: m.act ? { id: m.act.id, t: m.act.t } : null })) : []),
      /** One of them brought `dist` tiles before the hero, `side` tiles to his side, facing him and awake (for the films). */
      bearerAt: (kind: string, dist: number, side = 0) => {
        const g = game;
        const m = g?.monsters.find((o) => o.kind === kind && !o.dead);
        if (!g || !m) return null;
        const h = g.hero;
        m.x = h.x + h.fx * dist - h.fy * side;
        m.y = h.y + h.fy * dist + h.fx * side;
        const d = Math.hypot(h.x - m.x, h.y - m.y) || 1;
        m.fx = (h.x - m.x) / d;
        m.fy = (h.y - m.y) / d;
        m.state = 'chase';
        m.cd = 99;
        m.moveCd = undefined;
        m.act = undefined;
        m.gait = { mode: 'stand', t: 0 };
        return { x: m.x, y: m.y };
      },
      /** One of them made to begin its act `id` now ('keyblade:throw', 'keyflame:ring', ...), and to do nothing of its own after it till `hold` seconds have gone. */
      act: (kind: string, id: string, hold = 99) => {
        const g = game;
        const m = g?.monsters.find((o) => o.kind === kind && !o.dead);
        const acts = m ? actsOf(m) : null;
        const i = acts ? acts.findIndex((a) => a.id === id) : -1;
        if (!g || !m || !acts || i < 0) return false;
        g.bosses.startAct(m, acts, i);
        m.cd = hold;
        return true;
      },
      /** One of them still, doing nothing of its own (its wait made long) or let go (0). */
      hold: (kind: string, secs = 99) => {
        const m = game?.monsters.find((o) => o.kind === kind && !o.dead);
        if (m) m.cd = secs;
      },
      /** One of them killed where it stands. */
      kill: (kind: string) => {
        const m = game?.monsters.find((o) => o.kind === kind && !o.dead);
        if (game && m) game.kill(m);
        return !!m;
      },
      /** The keys lying on the floor (their bearers fallen), and the hero brought onto the first. */
      keysLying: () => (game ? game.perils.filter((p) => p.a1 === 'keyblade:key').map((p) => ({ x: p.x, y: p.y, t: p.t })) : []),
    },
    /** (FLOOR 9'S TWO SIDE BOSSES, behind F9_LAIRS: on at his yes of 14 Nov 2026) Each of them, for the films of them in play (tools/scenarios/f9_bosses_film.mjs). */
    /** (THE CENSOR MADE AGAIN, behind CENSOR2: off until his yes) His switch, and its use (his pictures and his size together). */
    censor2: { sw: CENSOR2, use: useCensor2 },
    /** (THE FLESHMANCER BROUGHT UP TO PAR, behind FLESH2: off until his yes) His switch (his fire, his light, his death). */
    fm2: {
      sw: FLESH2,
      use: (on: boolean) => {
        FLESH2.on = on;
      },
    },
    /** (THE MOTH MADE GHOSTLY, behind MOTH2: off until his yes) Her switch, thrown before her floor is come into (her pictures are painted as it says). */
    moth2: {
      sw: MOTH2,
      use: (on: boolean) => {
        MOTH2.on = on;
      },
    },
    f9Bosses: {
      sw: F9_LAIRS,
      /** Where they are, how they fare, what they do ('warchief', 'mistwolf'). */
      list: () => (game ? game.monsters.filter((m) => m.kind === 'warchief' || m.kind === 'mistwolf').map((m) => ({ id: m.id, kind: m.kind, x: m.x, y: m.y, life: m.life, dead: m.dead, state: m.state, act: m.act ? { id: m.act.id, t: m.act.t } : null, piece: m.piece, rage: m.a1?.rage ?? 0 })) : []),
      /** One brought `dist` tiles before the hero, `side` tiles to his side, facing him and awake, still. */
      at: (kind: string, dist: number, side = 0) => {
        const g = game;
        const m = g?.monsters.find((o) => o.kind === kind && !o.dead);
        if (!g || !m) return null;
        const h = g.hero;
        m.x = h.x + h.fx * dist - h.fy * side;
        m.y = h.y + h.fy * dist + h.fx * side;
        const d = Math.hypot(h.x - m.x, h.y - m.y) || 1;
        m.fx = (h.x - m.x) / d;
        m.fy = (h.y - m.y) / d;
        m.state = 'chase';
        m.cd = 99;
        m.moveCd = undefined;
        m.act = undefined;
        m.gait = { mode: 'stand', t: 0 };
        return { x: m.x, y: m.y };
      },
      /** One made to begin its act `id` now ('warchief:slam', 'mistwolf:lunge', ...), and to do nothing of its own after till `hold` seconds have gone. */
      act: (kind: string, id: string, hold = 99) => {
        const g = game;
        const m = g?.monsters.find((o) => o.kind === kind && !o.dead);
        const acts = m ? actsOf(m) : null;
        const i = acts ? acts.findIndex((a) => a.id === id) : -1;
        if (!g || !m || !acts || i < 0) return false;
        g.bosses.startAct(m, acts, i);
        m.cd = hold;
        return true;
      },
      /** One still, doing nothing of its own (its wait made long), or let go (0). */
      hold: (kind: string, secs = 99) => {
        const m = game?.monsters.find((o) => o.kind === kind && !o.dead);
        if (m) m.cd = secs;
      },
      /** One killed where it stands. */
      kill: (kind: string) => {
        const m = game?.monsters.find((o) => o.kind === kind && !o.dead);
        if (game && m) game.kill(m);
        return !!m;
      },
    },
    /** (THE HIGH CITY, behind HIGH_CITY, game/act1.ts: off until his yes) Its switch, for the playtests and pictures. */
    highCity: HIGH_CITY,
    /** (THE HIGH CITY, FLOOR 17) the ebony clock made to chime now, for the films: game/act2/masque_rules.ts. */
    masqueChime: () => game && chimeNow(game.level),
    /** (ACT 2, THE HUSH, behind ACT2, game/act1.ts: off until his yes) Its switch, for the playtests and pictures; with `depth`, the hero taken there at once (floors 11 to 15). */
    act2: (on: boolean, depth = 0) => {
      ACT2.on = on;
      if (game && depth) {
        game.depth = depth;
        game.cleared = Math.max(game.cleared, depth - 1);
        game.wayDepth = Math.max(game.wayDepth, depth);
        game.enterDungeon();
      }
    },
    /** (THE BOSSES CALL OUT THEIR BIG MOVES: behind BOSS_CALLS, game/boss_calls.ts, off until his yes) Its switch, for the films. */
    calls: (on: boolean) => {
      BOSS_CALLS.on = on;
    },
    /**
     * (THE HIGH CITY, FLOOR 16: behind HIGH_CITY, game/act1.ts: off until his yes) Its switch (the Hush's with it), for the playtests
     * and pictures; with `depth`, the hero taken there at once (16 on, as many as are built).
     */
    high: (on: boolean, depth = 0) => {
      HIGH_CITY.on = on;
      if (on) ACT2.on = true;
      if (game && depth) {
        game.depth = depth;
        game.cleared = Math.max(game.cleared, depth - 1);
        game.wayDepth = Math.max(game.wayDepth, depth);
        game.enterDungeon();
      }
    },
    /**
     * ENDLESS MODE (game/endless.ts): the switch, and (with a level) the hero straight onto that endless level (on `floor`, or the
     * floor it would be), as if he had beaten the last floor built and come so far; level 0, the endless levels opened to him in
     * town, as when the last floor is beaten.
     */
    /** (the playtests of the Crypt's own walls, heights and room shapes, Version 25.0) The first five floors' new looks and every wall
     * standing (game/floor_looks.ts, render/walls.ts WHOLE_WALLS) off, or on again: the rules under them are as they were. */
    newLooks: (on: boolean) => {
      useFloorLooks(on);
      WHOLE_WALLS.on = on;
    },
    /** The last floor built (game/act1.ts lastFloor): the playtests go by it. */
    lastFloor: () => lastFloor(),
    /**
     * (THE ENDLESS TOWN, the Shaft's Rim: behind ENDLESS_TOWN, art/shaft_rim.ts, off until his yes) Its switch, for the playtests
     * and pictures; with `level`, the hero set at that endless level and brought home (into it while the switch is on).
     */
    /** (the same) A step one of its round things refused, taken round it; whether a place is out on its tongue or landing (game/rim.ts): for its playtest. */
    roundStep,
    onWayOut,
    /** How high over a service its name is written where the level gives none (render.ts NAME_LIFT). */
    nameLift: (kind: Station) => NAME_LIFT[kind],
    endlessTown: (on: boolean, level = 0) => {
      ENDLESS_TOWN.on = on;
      if (!game || level <= 0) return;
      game.cleared = Math.max(game.cleared, lastFloor());
      game.wayDepth = Math.max(game.wayDepth, lastFloor());
      game.endless = level;
      game.endlessFloor = endlessFloorFor(game.seed, level, 0);
      game.enterTown();
    },
    /** (ENDLESS MODE'S KEY: the tablet's quarters and the landing's portal, game/endless_key.ts, off until his yes) Its switch, for the playtests and pictures. */
    endlessKey: ENDLESS_KEY,
    endless: (on: boolean, level = -1, floor = 0) => {
      ENDLESS.on = on;
      if (!game || level < 0) return;
      game.cleared = Math.max(game.cleared, 15);
      game.wayDepth = Math.max(game.wayDepth, 15);
      game.endless = Math.max(1, level);
      game.endlessFloor = floor || endlessFloorFor(game.seed, game.endless, 0);
      if (level === 0) {
        game.enterTown();
        return;
      }
      game.depth = game.endlessFloor;
      game.inEndless = true;
      game.enterDungeon();
    },
    /** (ACT 2: the walls toward the eye standing whole, seen through round whoever is behind them: render/act2_walls.ts; on at his word) Its switch, for the pictures and playtests: set it before coming onto a floor. */
    act2Walls: ACT2_WALLS,
    /** (THE CITY TOWN CLEARED, art/hub2_camp.ts CITY_TOWN_CLEAR, off until his yes) For the Godot version's recording of it: set it before coming into the camp. */
    cityTownClear: CITY_TOWN_CLEAR,
    /** (THE PRISON'S STORIES, game/stories.ts: floors 1 to 4's rooms of the way laid as their stories; off until his yes) Its switch, for the pictures and playtests: set it before coming onto a floor. */
    stories: STORIES,
    /** (FLOOR 5'S STORY: its pieces' switch, art/lair_story.ts LAIR_STORY, off until his yes) For the pictures and playtests: set it before coming onto floor 5. */
    lairStory: LAIR_STORY,
    /** (RANK II, a mock-up behind RANK2, game/melds.ts) Its switch, for the playtests and pictures. */
    rank2: (on: boolean) => {
      RANK2.on = on;
    },
    /** (VOLATILE'S FIVE MELDS, behind VOLT_MELDS, game/melds.ts, and their looks behind VOLATILE3, render/volatile3.ts; both off) Their switches, for the playtests and pictures: this page only. */
    voltMelds: (on: boolean) => {
      VOLT_MELDS.on = on;
      VOLATILE3.on = on;
      if (on) {
        useMeldArt(art.icons, MELD_RAMP, MELD_GLYPH, VOLT_MELD_IDS);
        for (const w of VOLT_MELD_IDS) WORD_HUE[w] = MELD_RAMP[w][3];
      }
    },
    /** (THE WAYS BETWEEN THE FLOORS, behind EXITS, game/ways.ts; off) Its switch, for the playtests and pictures: set it before a new game or a level is made. */
    exits: EXITS,
    /** (ROOM FOR EVERY WORD, behind WORD_ROOM in ui/inventory.ts) Its switch. */
    wordRoom: WORD_ROOM,
    /** (EVERY WORD ON THE OTHER HALF, behind WORD_HALF in ui/inventory.ts) Its switch. */
    wordHalf: WORD_HALF,
    /** (HIS OWN LEXICON, behind WORD_LEX in ui/inventory.ts) Its switch. */
    wordLex: WORD_LEX,
    /** (A BACK WALL NEVER SEEN THROUGH, render/walls.ts BACK_STAND; NOTHING LEFT UNDRAWN BEHIND A COURTYARD, render/grounds.ts GROUNDS_ALL) Their switches. */
    backStand: BACK_STAND,
    groundsAll: GROUNDS_ALL,
    /** (THE EXITS' NAMES, behind EXIT_LABELS in game/exit_labels.ts) Its switch. */
    exitLabels: EXIT_LABELS,
    /** (THE MUFFLED BELL MADE EASIER TO SEE, behind BELL_MARK in render/bell_mark.ts, on at his word) Its switch: `bellMark.on`. */
    bellMark: BELL_MARK,
    /** (THE STRONGHOLDS' HALLS GIVEN MORE TO THEM, behind HALL_LOOK in game/act1_dress.ts, off until his yes) Its switch: `hallLook.on` (a level made after it is set). */
    hallLook: HALL_LOOK,
    /** (THE STRONGHOLDS' FRONTS, A FLOOR'S OWN EACH, behind OWN_FRONTS in game/act1_dress.ts, off until his yes) Its switch: `ownFronts.on` (a level made after it is set). */
    ownFronts: OWN_FRONTS,
    /** (OWN_FRONTS) Floor `n`'s stronghold front's name. */
    frontName: (n: number): string => FRONT_NAMES[n],
    /** The view leaned off the hero for a picture (render/render.ts PICTURE_LEAN): `pictureLean.y` game pixels up. */
    pictureLean: PICTURE_LEAN,
    /** (A LITTLE HALLWAY INTO EACH STRONGHOLD'S HALL, behind HOLD_HALLWAY in game/act1_layout.ts) Its switch: set it before the floor is made. */
    holdHallway: HOLD_HALLWAY,
    /** (ENEMIES COMING IN UP OUT OF RIFTS, behind ARRIVALS in game/arrivals.ts) Its switch. */
    arrivals: ARRIVALS,
    /** (THE QUEST LINE OF FLOORS 6 TO 10, behind QUESTS610 in game/quests610.ts) Its switch. */
    quests610: QUESTS610,
    pillars: PILLARS,
    /** (game/first5.ts) Floor 1's guttering candles against a wall: off till his yes. */
    candlesByWall: CANDLES_BY_WALL,
    /** (for the scenarios) A frame's controls with nothing pressed. */
    emptyControls,
    /** (FLOOR 15'S STACKS A BLOCK HIGH, behind LOW_STACKS in art/low_stacks.ts) Its switch: set it before the floor is made. */
    lowStacks: LOW_STACKS,
    /** (THE RIVERS FLOWING and the livelier wheel, behind FLOW in art/flowing.ts) Its switch: set it before the floor is made. */
    flow: FLOW,
    /** (THE STACKS' AISLES CLEAR, behind AISLES_CLEAR in game/act2/library.ts) Its switch: set it before the floor is made. */
    aislesClear: AISLES_CLEAR,
    /** (THE SWIPE OVER WATER, behind LEAP_WATER in game/water.ts) Its switch: set it before the floor is made. */
    leapWater: LEAP_WATER,
    /** (EXITS) The painter's keys of this floor's way on and of the piece where it begins (game/ways.ts onwardKey, startKey), or null. */
    wayKeys: () => {
      const a1 = game?.level.ways?.a1;
      return a1 ? { onward: onwardKey(a1), start: startKey(a1) } : null;
    },
    /** The names the level's open exits carry (game/exit_labels.ts). */
    exitNames: () => (game ? exitLabels(game.level).map((e) => e.text) : []),
    /** (THE WALL BESIDE A DOOR, a mock-up behind DOOR_WALLS, render/walls.ts) Its switch. */
    doorWalls: (on: boolean, near = false) => {
      DOOR_WALLS.on = on;
      DOOR_WALLS.near = near;
    },
    /** ACT 1 (and the bosses of floors 2 to 5): the acts one of them has (game/bosses.ts), for the playtests that have it make one over and over. */
    actsOf: (m: { kind: MonsterKind }) => actsOf(m),
    /** The hero who has been picked and is making ready on their card (see `entering`), or null: a playtest that picks a class waits for them to have gone. */
    entering: () => (entering ? { cls: entering.cls, t: entering.t, long: entering.long } : null),
    /** A new character, straight into the town: no prompts. */
    run: (cls: ClassId, seed?: number) => {
      saving = false;
      saved = null;
      newRun(cls, seed, false);
      loading = null;
    },
    /** A new player's first character: in the first dungeon, with its prompts. */
    first: (cls: ClassId, seed?: number) => {
      saving = false;
      saved = null;
      newRun(cls, seed, true);
      loading = null;
    },
    /**
     * THE FIRST LEVELS (game/defs.ts, FIRST_LEVELS; the game's own since Version 19.5): a hero who
     * has been through them, for the playtests that are about something else. The wordsmith's ring
     * lit (for the hero, and on this device), and the level raised to `level` if it is lower, so
     * that the moves and slots of that level are open (all three moves from 5; the second slot in
     * front from 4; behind from 15, two a side from 20, since Version 20.0). No points to spend come
     * with it, so no level-up choice opens.
     */
    seasoned: (level = 10) => {
      if (!game) return;
      const h = game.hero;
      h.ring = true;
      meta.ring = true;
      if (h.level < level) h.level = level;
      game.refresh();
      h.life = h.d.maxLife;
      h.mana = h.d.maxMana;
    },
    /** THE FIRST LEVELS: the NEW MOVE banner showing now (the move that has just opened, and how long it has shown), or null. */
    moveToast: () => (moveToast ? { skill: moveToast.skill, t: moveToast.t } : null),
    /** The inventory, as the HUD opens it. */
    inv: (focus = -1) => openInventory(focus),
    // (ENDLESS MODE'S FANFARE: its switch, and the splash and card shown as endless opens, for pictures)
    fanfare: ENDLESS_FANFARE,
    endlessFanfare: (): void => {
      fanfare = { at: clock, card: null };
      panels.open = 'endless';
    },
    fanfareShown: (): 'splash' | 'card' | null => (fanfare ? (fanfare.card === null ? 'splash' : 'card') : null),
    /** (for the playtest of endless opening behind a loading screen) How far into the splash it is, in seconds; null when no splash is up. */
    fanfareT: (): number | null => (fanfare && fanfare.card === null ? clock - fanfare.at : null),
    /** NORMAL MODE's switch (game/modes.ts), for its pictures and playtests: `modes.on`. */
    modes: MODES,
    /** THE SKILL TREES' switch (game/talents.ts), on since Version 20.1: for their pictures and playtests (`talents.on`). */
    talents: TALENTS,
    /** THE TREES REMADE (game/talents.ts TALENTS2), on with his yes of 17 Oct: `talents2.on`. */
    talents2: TALENTS2,
    /** THE VETERAN (game/veteran.ts), the Brawler made again, on since his yes of 3 Nov 2026 (25.0): `veteran.on` (his tree and his moves). */
    veteran: VETERAN,
    /** QUEST MARKERS (game/quest_marks.ts), on at his yes: `questMarks.on`. */
    questMarks: QUEST_MARKS,
    /** “Speak to the ...” whenever a quest becomes available (game/quest_marks.ts), on at his yes: `speakNew.on`. */
    speakNew: SPEAK_NEW,
    /** THE SMALL OLDER ART NOTES (art/small_notes.ts), each on at his yes: `smallNotes.shadows`, `.masks`, `.mothView`, `.questRune`. */
    smallNotes: SMALL_NOTES,
    /** THE WARRIOR'S NEW TREE, drafted (game/talents.ts WARRIOR_TREE2: his three weapons), off until his yes: `warriorTree2.on`. */
    warriorTree2: WARRIOR_TREE2,
    /** THE WARRIOR'S TWIN AXES SHOWN (render/figure.ts TWIN_AXES_SHOWN), on at his yes of 15 Nov: `twinAxesShown.on`. */
    twinAxesShown: TWIN_AXES_SHOWN,
    /** THE WARRIOR'S CHOP AND CHARGE EACH ITS OWN (render/wild.ts WEAPON_LEAPS), on at his yes of 15 Nov: `weaponLeaps.on`. */
    weaponLeaps: WEAPON_LEAPS,
    /** THE MAGE'S AND THE RANGER'S MOVES TO SWAP, their trees drafted (game/talents.ts SWAP_MOVES), off until his yes: `swapMoves.on`. */
    swapMoves: SWAP_MOVES,
    /** THE LOADING SCREEN as a game begins (LOADING in main.ts), on at his yes: `loading.on` (dbg.run and dbg.first begin without it). */
    loading: LOADING,
    /** THE LOADING SCREEN BETWEEN FLOORS: whether it is up now (and since how long), and, for a playtest begun without it, the level counted as loaded (so that the next is put up between). */
    loadingNow: (): { t: number; frames: number } | null => (loading ? { t: loading.t, frames: loading.frames } : null),
    /** For measuring: the last few loading screens' own frames, each [frame, ms of the game's own work, what it did], and their sum. */
    loadingLog: () => loadingLog.map((e) => ({ level: e.level, ms: Math.round(e.ms), frames: e.frames.slice(), slow: e.slow.slice() })),
    loadedHere: (): void => {
      loadedFor = game ? game.level : null;
    },
    /** (for its pictures and films) The loading screen's own time set, while it is up: what it shows at that moment is drawn on the next frame. */
    loadingAt: (t: number): void => {
      if (loading) loading.t = t;
    },
    /** THE LOADING SCREEN'S PICTURE (art/loading_ring.ts LOADING_RING, the queue's “Paint a nicer loading screen”), off until his yes to its picture: `loadingRing.on`; and what it has cost so far (pictures painted, thousandths of a second drawing). */
    loadingRing: LOADING_RING,
    loadingRingCost: () => (loadingRing ? loadingRing.cost() : null),
    /** FLOOR 20'S RIME SHADE (art/rime_shade.ts RIME_SHADE_ON, the art chat's; game/act1_rules/rshade.ts), off until he has seen it in the game and said yes: `rimeShade.on`. */
    rimeShade: RIME_SHADE_ON,
    /** THE NEW CLASSES' WEAPONS (game/defs.ts NEW_WEAPONS), off until his yes: `newWeapons.on` (the Veteran's wraps, the Warlock's demonic tome, the Tinkerer's wrench; stand-in pictures while `itemsA` is off). */
    newWeapons: NEW_WEAPONS,
    /** THE NEW ITEM PICTURES (art/items_a.ts ITEMS_A, the art chat's), off until his yes: `itemsA.on` (every item's picture by its kind and rarity: art/icons.ts itemPic). */
    itemsA: ITEMS_A,
    /** A GAME CONTROLLER's switch (engine/gamepad.ts), on since Version 20.1; and the pad as read (its pointer). */
    gamepad: GAMEPAD,
    pad: () => ({ connected: pad.connected, live: pad.live(), pointer: padPointer, px: pad.px, py: pad.py }),
    /** Put the pad's menu pointer here (game pixels), for playtests that press a button with it. */
    padAt: (x: number, y: number) => {
      pad.px = x;
      pad.py = y;
    },
    /** MONSTER PACKS: the look of blue and yellow packs (game/defs.ts, PACK_LOOK), on since his yes; its pictures switch it off and on again for themselves: `packLook.on`. */
    packLook: PACK_LOOK,
    /**
     * THE FIRST LEVELS (game/defs.ts, FIRST_LEVELS): a mock-up behind a switch that is off. Its
     * pictures and playtests switch it on (or off again) for themselves; the run made after follows it.
     */
    firstLevels: (on: boolean) => useFirstLevels(on),
    firstLevelsOn: () => FIRST_LEVELS.on,
    /**
     * A third word slot a side, switched on or off (the owner's idea, not in the game: see
     * SLOT_OPENS in game/defs.ts). For pictures of how the menus and the game screen hold it.
     */
    thirdSlots: (on: boolean) => {
      SLOT_OPENS.front.length = 2;
      SLOT_OPENS.behind.length = 2;
      if (on) {
        SLOT_OPENS.front.push(15);
        SLOT_OPENS.behind.push(20);
      }
      if (game) game.refresh();
    },
    /** A piece of gear made to order (playtests of crafting want a white, a blue and a yellow one of a kind they choose). `cls`: rolled as for a hero of that class (with NEW_WEAPONS on, his own weapon may be among them). */
    item: (slot: Slot, rarity: Rarity, ilvl = 5, seed = 1, cls?: ClassId): Item => rollItem(ilvl, new RNG(seed), { slot, rarity, cls }),
    invUi,
    lexUi,
    titleUi,
    guideLog,
    /** Characters some text asked for that the fonts cannot draw (should be empty). */
    missing: (): string[] => [...MISSING_GLYPHS],
    /** Start the practice room (playtests photograph effects there). */
    practice: (cls: ClassId, seed?: number, hall?: Hall) => {
      saving = false;
      startPractice(cls, seed, hall);
    },
    bot: (on: boolean) => {
      saving = false;
      bot = on ? newBot(true) : null;
    },
    /** Tests of saving itself switch it back on. */
    saving: (on: boolean) => {
      saving = on;
      if (on) {
        const f = readSave();
        saved = f.run;
        // (a run already under way keeps the Lexicon it was started with)
        if (!game) {
          meta = f.meta;
          guideOn = !meta.taught;
        }
      } else saved = null;
    },
    meta: () => meta,
    // ('vendor' opens the armourer's: for the playtests that only want a vendor's screen)
    open: (kind: Station | 'vendor') => openStation(kind === 'vendor' ? 'armourer' : kind),
    save: () => writeSave(),
    toTitle: () => {
      mode = 'title';
      game = null;
      titleUi.page = 'menu';
      titleLex = false;
    },
    /** Which start screen is shown: the library and the dream, or the wordsmith at his forge table (not yet approved by the owner). */
    titleLook: (look: 'library' | 'smith' | 'floor' | 'smith3' | 'ring', take?: SmithTake) => {
      titleLook = look;
      // (each picture is painted when it is first shown: a change of look, or of the first painting's moment, paints afresh)
      smithTitle = look === 'smith' && take ? makeSmithTitle(take) : null;
    },
    /** The start screen's page: the menu, the options or the class cards. */
    titlePage: (page: 'menu' | 'options' | 'class' | 'floors') => {
      titleUi.page = page;
    },
    /** Switch between cooldowns and mana, as the options do. */
    flipLimit: () => flipLimit(),
    /** Touch: how attacks are aimed ('tap', 'auto' or 'face'): set it, as the options' switch does. */
    setAim: (aim: AimMode) => {
      if (meta.aim !== aim) setAim(aim);
    },
    /** Touch: the enemy the hero is locked onto. */
    lock,
    panels,
    fx,
    /** Keep the hero alive (for screenshots of long fights). */
    god: false,
    /** (THE SWAMP COLOSSUS, game/colossus_fight.ts) its switch, for its test pages: on before floor 10 is laid. */
    colossus: COLOSSUS,
    /** (THE SWAMP COLOSSUS'S PHASE 2 GAZE AIMED AT THE HERO, game/colossus_fight.ts) its switch (on: his yes of 12 Nov), for its pictures. */
    gaze2: GAZE2_AIMED,
    /** (SPLITTING AND BINDING, game/items.ts) their switch, for their test pages. */
    itemWords: ITEM_WORDS,
    /** (UNIQUE ITEMS, game/uniques.ts) their switch, for their test pages (a unique is made and put in his bag by Game.giveUnique). */
    uniques: UNIQUES,
    /** (THE UNIQUE ITEMS' OWN PICTURES, art/items_unique.ts, the art chat's) their switch, off until his yes: `uniqueArt.on`. */
    uniqueArt: UNIQUE_ART,
    /** (WHAT THE UNIQUE ITEMS SHOW IN PLAY, render/unique_play.ts, the art chat's) their switches, each off until his yes: `uniquePlay.tome`, `.risen`, `.fourth`. */
    uniquePlay: UNIQUE_PLAY,
    /** (UNIQUE ITEMS, SET 1: the battle axe's and the warhammer's, game/uniques.ts SET1 and render/set1_fx.ts SET1_LOOK) their switches, off until his yes: `set1.on`, `set1Look.on`. */
    set1: SET1,
    set1Look: SET1_LOOK,
    /** (THE MAGE'S UNIQUE STAVES IN HER HANDS, art/staff_skins.ts) their switch, on at his yes (14 Nov 2026): `staffSkins.on`. */
    staffSkins: STAFF_SKINS,
    /** (THE RANGER'S UNIQUE BOWS IN HIS HAND, art/bow_skins.ts) their switch, on at his yes (14 Nov 2026): `bowSkins.on`. */
    bowSkins: BOW_SKINS,
    /** (THE TINKERER'S UNIQUE WRENCHES IN HER HAND, art/wrench_skins.ts) their switch, on at his yes (14 Nov 2026): `wrenchSkins.on`. */
    wrenchSkins: WRENCH_SKINS,
    /** (THE WARRIOR'S UNIQUE WEAPONS IN HIS HANDS, art/sword_skins.ts, art/heavy_skins.ts) their switch, on at his yes (14 Nov 2026): `warriorSkins.on`. */
    warriorSkins: WARRIOR_SKINS,
    /** (THE BRAWLER'S UNIQUE WRAPS ON HIS FISTS, art/wrap_skins.ts) their switch, on at his yes (15 Nov 2026): `wrapSkins.on`. */
    wrapSkins: WRAP_SKINS,
    /** (THE WARLOCK'S UNIQUE TOMES AT HIS HIP, art/tome_skins.ts) their switch, on at his yes (15 Nov 2026): `tomeSkins.on`. */
    tomeSkins: TOME_SKINS,
    /** (A UNIQUE'S PIPS, ui/panels.ts) which of its lines they count and their colour, for pictures of each: `uniquePips.count`, `.colour`, `.free`. */
    uniquePips: UNIQUE_PIPS,
    /** Game steps per frame while the test bot plays. */
    speed: 1,
    /** Time runs this much slower than real (1 = normal). */
    slowmo: 1,
    /** Heavy frames left to the side painter while the world is drawn (art/kit.ts HEAVY): a film made frame by frame turns it off, so every frame is painted when shown. */
    paintDefer: PAINT_DEFER,
    /** The world's painter (its `skip` set leaves parts of the picture out, for measuring). */
    renderer,
    /** (ART_TWEAKS, art/tweaks.ts: mock-ups, all off) the art review's small tweaks, each turned on for a picture */
    tweaks: ART_TWEAKS,
    /** How many frames of art have been painted so far, and how long that took in all (art/kit.ts). */
    painting: PAINTING,
    /** How many times a frame not painted yet was shown as the nearest of its list that is (art/kit.ts HEAVY.deferred; LEFT_TO_PAINTER). */
    stoodIn: () => HEAVY.deferred,
    /** THE PAINTER (render/painter.ts): whether there is one, and what it has done. */
    painter,
    /** (FLOOR 20) How much the Moth's effects' pictures hold now, bytes (render/act1_fx/moth.ts MADE_MOST). */
    mothFx: mothFxBytes,
    /** THE FOREST AS A FEW PICTURES (render/tops_cache.ts): its switch (renderer.topsCache has what it did). */
    topsCache: TOPS_CACHE,
    /** (LONGER, floor 7) THE LEDGE ROAD'S LOOKOUTS' LOOK's switch (game/longer_floors.ts), for the Godot port's recording of their views. */
    lookoutArt: LOOKOUT_ART,
    /** (A FLOOR LAID NEW ON EACH VISIT, the Godot port: tools/godot_new_floors.mjs) the map-maker's switches the Godot game lays its floors
     * with (game/open_rooms.ts, longer_floors.ts, levels2.ts, cell_row_way.ts), put on for the recording of another laying of a floor. */
    mapSwitches: { openRooms: OPEN_ROOMS, longer: LONGER, levels2: LEVELS2, cellRow: CELL_ROW },
    /** THE NEXT VERSION'S LOOKS, each off until he has seen it (his pictures: tools/scenarios/looks_next.mjs). */
    looks: { BODIES, ALTAR_GOES, DRESS_EDGES, PINE_PATH, F8F9_FIX, F9_LAIRS },
    /** The level-up choice opens by itself in a quiet moment. Tests that need an uninterrupted fight switch this off. */
    autoLevel: true,
    /** The inventory opens by itself for a new word that has somewhere to go. Likewise. */
    autoWords: true,
    input,
    ui,
    screen: scr,
    /** (EVEN_PIXELS, engine/screen.ts) Switched on or off, the screen sized again: for pictures. */
    evenPixels: (on: boolean) => {
      EVEN_PIXELS.on = on;
      window.dispatchEvent(new Event('resize'));
    },
    cam: () => renderer.cam,
    /** The map-maker's switches for terraces and sunken floor (game/dungeon.ts): pictures of what is not yet in the game switch it on. */
    relief: RELIEF,
    /** THE MIX (game/dungeon.ts, MIX): ON in the game since Version 18.9; playtests that lay a dungeon without it (or with it) set it for themselves and put it back. */
    mix: MIX,
    /** DOORS AND GATES (game/doors.ts): the map-maker's switch for them, and the share of rooms that have a door. Playtests that change them put them back. */
    doors: DOORS,
    /** THE SKELETON ON THE HEROES' BONES (art/monster_bones3.ts), a mock-up: its switch. OFF in the game: a playtest that photographs it sets it for itself. */
    skeleton3: SKELETON3,
    /** THE BONE ARCHER ON THE HEROES' BONES (art/monster_bones3.ts), a mock-up: its switch. OFF in the game: a playtest that photographs it sets it for itself. */
    archer3: ARCHER3,
    /** THE TRAPS (game/traps.ts, TRAPS): ON in the game since the owner's yes (8 Oct 2026, 11:36); playtests that lay a dungeon without them set it for themselves and put it back. */
    traps: TRAPS,
    /** THE NEW WORDS (render/words3.ts): how the eight words he chose on 8 Oct look at work, a mock-up behind a switch that is off; its playtest switches it on for its own page. */
    words3: demo3(fx, () => game),
    /** WORDMELDING's looks (render/melds3.ts): the ten melded words at work, behind a switch that is off; its playtest switches it on for its own page. */
    melds3: demoM3(fx, () => game, () => {
      // (the melded words' colours and runes, as drawn there, in place of the placeholders: for this page only)
      useMeldArt(art.icons, MELD_RAMP, MELD_GLYPH);
      for (const w of MELD_IDS) WORD_HUE[w] = MELD_RAMP[w][3];
    }),
    /** BINDING's looks (render/binding3.ts): its bands of written words at work, a mock-up behind a switch that is off; its playtest switches it on for its own page. */
    binding3: demoB3(fx, () => game),
    /** THE SEVEN NEW WORDS' LOOKS (render/words7.ts): a mock-up behind a switch that is off; its playtest switches it on for its own page. */
    words7: demoW7(fx, () => game),
    /** HIS THREE NEW WORDS' LOOKS (render/words10.ts): a mock-up behind a switch that is off; its playtest switches it on for its own page. */
    words10: demoW10(fx, () => game),
    /** THE LEXICON'S 28 WORDS (ui/lexicon28.ts): the art chat's ways to lay out its stones, behind LEX28 ('rows', the game's own). */
    lex28: demoLex28(() => meta),
    /** THE FIVE VOLATILE MELDS' looks (render/volatile3.ts): Demolition, Powderkeg, Shatter, Chain Reaction and Rupture at work, a mock-up behind a switch that is off; its playtest switches it on for its own page. */
    volatile3: demoV3(fx, () => game),
    /** THE EIGHT MELDS ACROSS THE GROUPS' LOOKS (render/melds8.ts): a mock-up behind a switch that is off; its playtest switches it on for its own page and sends their moments by hand (the rules are the main chat's, on its branch melds8). */
    melds8: { switch: MELDS8_LOOK, look: M8_LOOK, moment: (e: Omit<M8Event, 't'>) => fx.melds8.moment({ t: 'meld8', ...e } as M8Event) },
    /** ARCS KEEP JUMPING (game/defs.ts ARC_CHAIN): on since his yes; its film switches it off and on. */
    arcChain: ARC_CHAIN,
    /** EVERY WORD ON A DUNGEON (game/foe_melds.ts, FOE_WORDS) and the one-line meld card (game/items.ts, MELD_LINE): OFF in the game until his yes; their pictures switch them on for themselves. */
    foeWords: FOE_WORDS,
    /** (its numbers, for the films only: the eight new melds' film makes Shiver's critical sure, to show its freeze) */
    foeTune: FOE_TUNE,
    meldLine: MELD_LINE,
    /** STRIKE'S COMBO (game/defs.ts, COMBO): OFF in the game until the owner has said yes to it; the pictures of it and its playtests switch it on for themselves. */
    combo: COMBO,
    /** STRIKE'S COMBO MENDED (art/moves3.ts, COMBO_MENDS): ON since Version 19.2, on his yes; pictures of the swings as they were before switch it off and paint the heroes again (true: the mended, the game's own, back). */
    comboMends: (on: boolean) => {
      useComboMends(on);
      art.heroes = makeHeroArt3();
    },
    /**
     * THE TOWN'S FOUR PEOPLE SCULPTED, AT THIRTY A SECOND (art/townsfolk3.ts, TOWNSFOLK3: on since his yes of 11 Nov 2026, wherever
     * their frames baked to files are to be had). For the pictures and films of them: `on`, the sculpted four or the town's people as
     * they were; `heavy` off, every frame painted as it is asked for, on any page (no files wanted; slow); on, from the files.
     */
    townsfolk3: (on: boolean, heavy = true, mysticHead = MYSTIC_HEAD.take) => {
      // (the files' pictures in hand were given into the lists about to be left: let go first; asked for again by the place if wanted)
      bakedFolk?.letGo();
      bakedFolk?.again();
      TOWNSFOLK3.on = on;
      TOWNSFOLK3_HEAVY.on = heavy;
      TOWNSFOLK3_FILES.had = BakedTownsfolk.toBeHad();
      // (which take of the mystic's head, while he picks: dev/sculpt_townsfolk.ts MYSTIC_HEAD)
      MYSTIC_HEAD.take = mysticHead;
      art.folk = makeTownsfolk();
    },
    /** THE WORDSMITH ON BONES AND HIS RING MADE NEW (art/smith3.ts, SMITH3): a mock-up behind a switch that is off; its pictures switch it on and paint the town's people again. */
    smith3: (on: boolean) => {
      SMITH3.on = on;
      bakedFolk?.letGo();
      art.folk = makeTownsfolk();
      art.town = makeTownProps();
      hallTown = art.town;
      cityArt = null;
      campShown = false;
      hallShown = false;
    },
    /** The clock the town's things go by (seconds, slowed with `slowmo`): a playtest can wait for the moment someone acts. */
    clock: () => clock,
    /** ... and put on by so much (with `slowmo` 0 the clock stands still but for this: a film of the town made a frame at a time, tools/scenarios/townsfolk3_film.mjs). */
    clockBy: (dt: number) => {
      clock += dt;
    },
    /**
     * THE MASTER RUNE-STONE (art/quest3.ts, QUEST3): a mock-up behind a switch that is off; its films
     * set what the rules will one day say. `on`; the ring `dark`; `give`: the stone is given now;
     * `take`: it is taken up now from beside the fallen wordsmith (and carried); `lying`: it lies there.
     */
    quest3: (o: { on?: boolean; dark?: boolean; give?: boolean; take?: boolean; lying?: boolean; carried?: boolean; rules?: boolean }) => {
      // (the films set it by hand; `rules: true` gives it back to the rules)
      questByRules = o.rules === true;
      if (o.on !== undefined) QUEST3.on = o.on;
      if (o.dark !== undefined) QUEST3.dark = o.dark;
      if (o.give) {
        QUEST3.givenAt = clock;
        QUEST3.carried = false;
      }
      if (o.take) {
        QUEST3.takenAt = clock;
        QUEST3.stone = 'gone';
        QUEST3.carried = true;
        // (for the pictures only: the fallen wordsmith is then searched, as the rules will have it)
        if (game?.level.body) game.level.body.state = 1;
      }
      if (o.lying) {
        QUEST3.stone = 'lying';
        QUEST3.takenAt = -1;
      }
      if (o.carried !== undefined) QUEST3.carried = o.carried;
      return { ...QUEST3 };
    },
    /** THE RANGER'S NEW STANCES AND MOVES (art/moves3.ts, RANGER_STANCES, with game/defs.ts RANGER_ARROW): ON since Version 19.4, on his yes; pictures of him as he was before switch them off and paint the heroes again (true: the new, the game's own, back). */
    /**
     * THE MONSTERS' ATTACKS (Version 19.8; game/defs.ts MONSTER_ATTACKS, with the art chat's pictures of
     * the new moves): on and off for playtests and films, and the monsters painted again. `monsterAttacks()`
     * says whether they are on.
     */
    /**
     * THE FLOORS' MORE ACTION (game/defs.ts ACTION_F1 to ACTION_F4, the art chat's, on since Version 25.0 at his “Switch them all on
     * (Recommended)”): off for the playtests of the monsters' moves as they were before it, and on again; the monsters painted again.
     */
    /** EVERYONE'S OWN MOVES (game/defs.ts OWN_MOVES, his pick of 28 Oct 2026): off for the playtests of Version 12's rule, both attacks the weapon's, and on again. */
    ownMoves: (on: boolean) => {
      OWN_MOVES.on = on;
    },
    floorAction: (on: boolean) => {
      useActionF1(on);
      useActionF2(on);
      useActionF3(on);
      useActionF4(on);
      art.bestiary = makeBestiary();
    },
    monsterAttacks: (on?: boolean): boolean => {
      if (on !== undefined) {
        useMonsterAttacks(on);
        art.bestiary = makeBestiary();
      }
      return MONSTER_ATTACKS.on;
    },
    /**
     * THE NEW MONSTERS (Version 19.9; game/defs.ts NEW_MONSTERS, with their pictures and the rings that
     * tell blue and yellow packs apart): on and off for playtests and films, and the monsters painted
     * again. `newMonsters()` says whether they are on. (A dungeon laid before keeps the packs it has.)
     */
    newMonsters: (on?: boolean): boolean => {
      if (on !== undefined) {
        useNewMonsters(on);
        art.bestiary = makeBestiary();
      }
      return NEW_MONSTERS.on;
    },
    rangerStances: (on: boolean) => {
      useRangerStances(on);
      art.heroes = makeHeroArt3();
    },
    /** THE MAGE'S STANCES (art/moves3.ts, MAGE_STANCES; the game's own since Version 19.7): playtests take them out and put them back, and the heroes are painted again (false: as she was before). */
    mageStances: (on: boolean) => {
      useMageStances(on);
      art.heroes = makeHeroArt3();
    },
    /** BIG AND WILD (art/moves3.ts, WILD; render/wild.ts; the game's own since Version 19.7): playtests take it out and put it back, and the heroes are painted again (false: as they were). */
    wild: (on: boolean) => {
      useWild(on);
      art.heroes = makeHeroArt3();
    },
    /** THE WARRIOR'S DIVING THRUST (art/heroes3.ts THRUST) in place of his leap, on or off. For films. */
    thrust: (on: boolean) => {
      THRUST.on = on;
      art.heroes = makeHeroArt3();
    },
    /**
     * THE TINKERER'S GOLEM'S ROCKET JUMP AND ITS RUN (art/golem_rocket_fx.ts GOLEM_ROCKET, the art chat's; game/game.ts stepRocket;
     * render/render.ts and render/tinkerer_fx.ts lay its pieces), on or off: off until he has seen them in the game and said yes.
     * For playtests and films.
     */
    golemRocket: (on: boolean) => {
      GOLEM_ROCKET.on = on;
    },
    /** For films of a hero's habits: the hero does one of the two things they do when left standing (1 or 2) now, whatever the wait. */
    habit: (which: 1 | 2) => renderer.figure.play(which),
    /**
     * THE CRYPT (art/crypt.ts; game/dungeon.ts, CRYPT_LITTER): its floors less finished the deeper
     * they go, on or off (both switches; a dungeon made after has the litter of it). For pictures.
     */
    crypt: (on: boolean) => {
      CRYPT.on = on;
      CRYPT_LITTER.on = on;
    },
    /**
     * THE CRYPT'S LAYOUT (game/dungeon.ts, CRYPT_LAYOUT, off): its cell blocks and their rows of
     * cells, and its floors opening up the deeper they go, on or off (a dungeon made after is laid
     * so). For pictures.
     */
    cryptLayout: (on: boolean) => {
      CRYPT_LAYOUT.on = on;
    },
    /**
     * THE WAYS (game/ways.ts, WAYS, off): the gate in town to the first floor, the stairwell down
     * from every floor, the waypoints to town and back, on or off (a level made after has them).
     * For pictures and films.
     */
    ways: (on: boolean) => {
      WAYS.on = on;
    },
    /** (WORDMELDING, game/melds.ts) melding switched on or off, for pictures and playtests */
    meld: (on: boolean) => {
      MELD.on = on;
    },
    /** (RUNEDUST AND THE MELDSTONE DRAWN, art/meld_drops.ts) their new pictures switched on or off, for pictures and films */
    meldDrops: (on: boolean) => useMeldDrops(on),
    /** (HAND_IN, game/defs.ts) quest items given by using the one they are for, for pictures and playtests */
    handIn: (on: boolean) => {
      HAND_IN.on = on;
    },
    /** (BOSS_INTRO, FLOOR_NAMES in game/defs.ts) the boss's entrance and the floors' names, for pictures */
    bossIntro: (on: boolean) => {
      BOSS_INTRO.on = on;
    },
    floorNames: (on: boolean) => {
      FLOOR_NAMES.on = on;
    },
    /** (FLOOR_CARD_FIRST in game/defs.ts) the first dungeon's prompt waiting while the floor's name is up */
    floorCardFirst: (on: boolean) => {
      FLOOR_CARD_FIRST.on = on;
    },
    /** (THE CRYPT) Where a picture puts the stairwell down and the waypoint on the level the hero is on (art/crypt.ts, CryptMarks). */
    cryptMarks: (m: Partial<CryptMarks>) => {
      CRYPT.marks = { level: game ? game.level : null, stair: m.stair ?? null, way: m.way ?? null };
    },
    /**
     * THE WALLS' LOOK (art/ground.ts): set it, and the floor and walls are painted again. For
     * playtests that photograph a look, who put back the one they found; the game's own is
     * whatever `WALL_LOOK` starts as. `wallLook()` says which is in force.
     */
    walls: (look: Partial<WallLook>) => {
      setWallLook(look);
      art.ground = makeGroundArt();
      // (the Crypt's floors are painted again too, the next time each is reached)
      vault.ground = art.ground;
      forgetCrypt();
      cryptShown = 0;
      // (a gate's post is as tall as the walls, and it fades as they do)
      art.gates = makeGateArt();
    },
    wallLook: (): WallLook => ({ ...WALL_LOOK }),
    wallLooks: { blocks: WALLS_BLOCKS, fading: WALLS_FADING },
    /** Where a world point is on screen, in game pixels (playtests press things in the world). */
    at: (x: number, y: number) => ({ x: toScreen(wx(renderer.cam, x, y)), y: toScreen(wy(renderer.cam, x, y)) }),
    /** THE PICTURE DRAWN BACK (the Colossus's stone): the screen's game pixels to one of the world's now (1: as ever). */
    zoom: () => zoom,
    errand: () => (errand ? errand.kind : null),
    /** What a touch or a click at a screen point (game pixels) would send the hero to use, if anything. */
    spot: (x: number, y: number) => (game ? (spotAt(game, x, y)?.kind ?? null) : null),
  };
  (window as unknown as Record<string, unknown>).__dbg = dbg;
  (window as unknown as Record<string, unknown>).__ready = true;

  // THE UNIQUE ITEMS TRIED (for the owner to play before they go live, and to tune their numbers: his pick of 11 Nov 2026, “Start
  // with these, tune in play (Recommended)”): `#try=uniques` (or a page built so: tools/uniques_try_page.mjs). For this page only:
  // UNIQUES on (they drop at the odds as built, the stranger may sell one, each does what it does) and UNIQUE_ART on (each its own
  // bag picture); and a test hero of the level select, or the practice room's, is handed every unique he could find
  // (Game.giftUniques). A hero begun the ordinary way finds them only as the game gives them. The game itself is untouched.
  // AND WHAT THEY SHOW IN PLAY (render/unique_play.ts UNIQUE_PLAY, every switch: the Tome, the risen elite, the fourth globe, the
  // Drowned Arm, the Queen's Talons, the Sticky Wrench, the Windcutter, the Moth's Wing, the Crier's Hush, the beam on a unique
  // dropped), each with his yes to its picture; as the three were put on this page at his word of 12 Nov 2026, by 05:44: “Yes, put
  // them on (Recommended)”.
  if ((hash.get('try') ?? (typeof __TRY__ === 'string' ? __TRY__ : '')) === 'uniques') {
    UNIQUES.on = true;
    UNIQUE_ART.on = true;
    TRY_UNIQUES.on = true;
    for (const k of Object.keys(UNIQUE_PLAY) as (keyof typeof UNIQUE_PLAY)[]) UNIQUE_PLAY[k] = true;
    // (AND HIS LEVELING UNIQUES AND POISON DAMAGE, both off in the game until his yes: his “Yes, build it now (Recommended)” of 12 Nov
    // 2026, offered as: built behind a switch that stays off, then a test page for you)
    LEVEL_UNIQUES.on = true;
    POISON_DMG.on = true;
  }

  // THE SWAMP COLOSSUS TRIED (his fight in his own pictures, for the owner to play before it goes live): `#try=colossus` (or a page
  // built so: tools/build.mjs --try colossus) [&hero=mage]
  // [&god=0]: his switch on for this page only, a seasoned hero (level 28) on floor 10 at the landing across from his stone, nothing
  // saved, the hero not to be killed unless `god=0`.
  if ((hash.get('try') ?? (typeof __TRY__ === 'string' ? __TRY__ : '')) === 'colossus') {
    const cls = hash.get('hero') as ClassId | null;
    COLOSSUS.on = true;
    dbg.saving(false);
    // (the level select's test hero for floor 10: his level, his points spent, a full set of gear of the floor, and every word that can
    // be found down to it in his pouch, to set in his attacks: his 9 Nov 07:21, “You didn’t give me any words in the test page so I don’t
    // do any damage so I can’t kill him”)
    saving = false;
    saved = null;
    begin(Game.forTrial(cls && ALL_CLASS_IDS.includes(cls) ? cls : 'warrior', 9, 10, meta));
    loading = null;
    dbg.god = hash.get('god') !== '0';
    const g = game as Game | null;
    if (g) {
      const at = g.level.land?.landing;
      if (at) {
        g.hero.x = at.x;
        g.hero.y = at.y;
      }
      // (all three pieces of the ward-stone in hand, to set into the pillars of his phase 3, or the pillars broken by blows)
      g.hero.pieces = 7;
    }
  }

  // When the page is replaced by a newer version while someone is playing, hand the run across
  // and carry straight on (in town) instead of dropping them at the title screen.
  try {
    if (hot && typeof hot.snapshot === 'function') hot.snapshot(() => ({ run: saving && game && !game.over && mode === 'play' ? (game.practice || game.trial ? saved : game.save()) : null, meta: saving ? meta : null }));
  } catch {
    /* the hook is optional */
  }
  const handed = carried && typeof carried === 'object' ? (carried as { run?: RunSave | null; meta?: Meta | null }) : null;
  if (handed && saving && !game) {
    if (handed.meta) {
      meta = cleanMeta(handed.meta);
      guideOn = !meta.taught;
    }
    if (validRun(handed.run)) {
      saved = handed.run as RunSave;
      continueRun();
    }
  }
  requestAnimationFrame(frame);
}

function boot(): void {
  const hot = (window as unknown as { claude?: { hot?: HotHook } }).claude?.hot;
  let started = false;
  const go = (data: unknown): void => {
    if (started) return;
    started = true;
    start(data, hot);
  };
  try {
    if (hot && typeof hot.ready === 'function') {
      hot.ready(go);
      // never wait on the hook for long: a game that does not start is worse than a lost hand-over
      setTimeout(() => go(hot.data ?? null), 1500);
    } else go(hot ? hot.data ?? null : null);
  } catch {
    go(null);
  }
}

// (THE NEW ENEMY MOVES, FLOORS 5 TO 19: his “Yes, switch them on (Recommended)”, 2 Nov 2026: on as the game starts, in the painter's
// worker too, before any of their pictures is made. game/enemy_moves.ts)
useEnemyMoves(ENEMY_MOVES.on);
// (THE FIRST FIVE FLOORS' NEW LOOKS, floors 3 to 5: his “Yes, switch them on (Recommended)”, 2 Nov 2026, 18:11: game/floor_looks.ts)
useFloorLooks(FLOOR_LOOKS.on);
// (THE ONE RELEASE, ALL OF IT: the High City, floors 16 to 20, his “All of it in this one”, 2 Nov 2026: game/all_of_it.ts)
useAllOfIt(ALL_OF_IT.on);
// (A SWITCH PUT ON HERE IS PUT ON IN THE FLOORS' MONSTERS' BAKE TOO, src/dev/bake_monsters_page.ts, in the same words: its pictures
// are the game's only if they are painted with the game's switches. tests/monsters_baked.test.ts holds the two to each other.)

// (THE PAINTER: the same script, started as the painter's worker, paints and does nothing else)
if ((globalThis as { __PAINT_WORKER__?: boolean }).__PAINT_WORKER__) paintWorkerMain();
else boot();
