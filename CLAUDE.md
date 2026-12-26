# Wordsmith (working title): how to work on this project

Every Claude session that opens this repository reads this file. The owner is not a coder: he
directs and playtests, and Claude writes and tests everything.

## How work is handed out

- ALL WORDSMITH WORK RUNS THROUGH THE WORDSMITH QUEUE, https://claude.ai/artifact/SwYBzRkadFFyf1MVsAYSC3. He drops an idea; the
  dispatcher, the chat he drops ideas into, sorts it into one lane, sizes its effort and hands its card to an agent for that
  lane. His words, 29 Nov 2026, 08:51: “i want a system that delegates the tasks as i put them in to agents with the appropriate effort value to complete the task.”
- THE QUEUE'S DOCUMENTS ARE THE SOURCE: `meta/protocol` (the rules), `meta/lanes` (the five lanes) and `meta/dispatch` (the
  dispatcher and the effort scale), in the page's database, read with the ArtifactData tool. This file points to them and does
  not repeat them: read them. They were remade on 29 Nov 2026 at his ask, and are the newer word where a line of this file,
  written before them, says something different.
- THE THREE RULES, for every chat and every agent (whole in `meta/protocol`):
  1. ONE LANE. You work in exactly one lane: code (Build), art, sound, design or story.
  2. NO CARD, NO WORK. Nothing is worked on unless its card is in the queue, in your lane, held in your name.
  3. NOT YOUR LANE? PASS IT, DON'T DO IT. Work that belongs to another lane goes to that lane, even when he gave it to you.
- AN AGENT STARTED BY THE DISPATCHER works on its card only, on a branch of its own, and sends what it did back to the
  dispatcher. It does not talk to him, ask him by pop-up, post on the Chat Board, write to the queue or start helpers of its
  own. The parts of this file that tell a chat to do those things are for the chats he talks to.

## Read first

- `docs/handoff.md`: where things stand right now. What is live, what is being built, what he is
  waiting for, what he was last told. Read its first paragraphs before doing anything.
- `docs/DESIGN_NOTES.md`: every version: what he said about it in his own words, what is in it,
  how it was tested. Its section 7 is the code map and its section 8 the working method.
- `docs/NEXT_VERSION.md`: the running record, newest at the end.
- `docs/art/ATTACK_STANDARD.md`: how any attack is drawn, measured and checked, step by step (the art
  rulebook's Animations 9, his, 18 Dec 2026). Read it before touching an attack. `tools/force_card.mjs`
  measures one.
- `docs/gameplay/RULEBOOK.md`, `docs/art/RULEBOOK.md` and `docs/sound/RULEBOOK.md`: the game's
  three rulebooks, his. Gameplay follows the first, art the second, sound and music the third;
  each changes only with his yes. The first two were approved 8 Oct 2026; the third 9 Oct 2026
  (by 14:04), and put here at his word by 16:05: "Yes, add it (Recommended)". THE SOUND RULEBOOK IS
  RETIRED at his word (6 Nov 2026, from the sound chat); the sound chat is writing new rules.

## The owner's standing rules

- THIS IS NOT A BROWSER GAME. It will be a game in an app. Not everything has to be made in code:
  the game may carry files made for it, art and music among them. His words, 6 Nov 2026, 16:32:
  “I’d like you to put somewhere in the rule sets or at the top of the chats that this is not a browser game.  It will be a game in an app.  So not everything needs to be done and coded in Java.  We can have files and create things that go into the game like music and art”.
- He does no coding. Never ask him to run a command or edit a file.
- Plain language. Short messages. No menus of options where a recommendation will do.
- Every question to him goes as a pop-up with options to tap, our pick first and marked, his own
  words always possible; news and finished work go as plain messages. His words, 8 Oct 2026: "I
  love the way you send the questions and it pops up and give me options to pick.  Can we do that
  kind of format for everything?"
- A QUESTION ABOUT A PICTURE OR A FILM CARRIES IT. The picture or film is sent right above its own
  question, one question at a time, and one file holds everything that question asks about (a hero's
  films joined into one). Never ask about something sent earlier without sending it again. His words,
  18 Dec 2026: “I need you to embed the picture or video into the questions you ask me.  This chat moves
  too fast to dig back and find what you're asking about”.
- ANY ATTACK: READ `docs/art/ATTACK_STANDARD.md` FIRST AND FOLLOW IT STEP BY STEP (the art rulebook's Animations
  9). It binds every chat and every helper that draws, mends, checks or sends an attack. Its short form:
  1. The move is his pick. Nothing of a move is drawn before he has picked it.
  2. Before drawing: the real action, the real target, the attack's class, its measure (the strongest blow of
     its kind already in the game: `docs/art/THE_MEASURE.md`, made on `rules/force-measure`), what it replaces.
  3. The body first, bare, every effect off (no glow, smear, flash, dust, hold or kick): `node
     tools/force_card.mjs --body <force.json>` must say PASS before an effect is drawn or a seam is mended. The
     script does the arithmetic from the figure's points, frame by frame. Nobody's opinion counts as force.
  4. New work clears its bar by a notch (15%). It never sits on it. The bars are the five strongest blows' own
     numbers, measured from their sculpts (`docs/art/measure/cards/`), and `node tools/force_card.mjs --selftest`
     proves each time that those five pass and that the swing he turned down fails.
  5. The effects and the game's answer (the hold, the kick, the throw, the flash) come second and have bars of
     their own. They go on top of a motion that already hits; they never carry one that does not.
  6. A fix for clipping or anything else never makes a move smaller.
  7. A checker who did not draw it runs the script again, measures by hand, and looks at the bare film first,
     arguing that it is weak. The maker never writes that its own attack hits hard.
  8. He sees it beside its measure, right above its question, in ONE VERSION made as hard as it goes; he says yes
     or no. (THREE STRENGTHS ARE NO LONGER MADE: his pick, 19 Dec 2026, “One version only (Recommended)”, after the
     Guardian's three: “There's is basically no discernible different between the three.”)
  9. A FAIL is never sent on as "close": not to the checker, not to the main chat, not to him.
  His words, 18 Dec 2026, of a hero's first move that had passed every other check: “Where’s the action?
  Where’s the weight and force?”; then: “Do not sweep this animation stuff under the rug.  I need a fix, a way to
  get my point across when I want something exciting and flashy without having to send these back time after
  time after time”; told that the game's freeze, kick and flash were missing on some hits, he answered that
  with them added the swing would still look bad (“If you added a freeze and a kick and a flash”: the drawn
  motion itself must hit); and of the standard: “So put that in terms that a Claude agent will understand and do
  the work correctly so I don't have to have this conversation again.  Then put it in the rules. Fool proof
  rules.” His standing word (art rulebook, 10 Oct 2026): animations “as big and wild and kinetic and weighty as
  possible”.
- A HERO'S MOVES ARE HIS TO PICK. What a hero's tap, hold and swipe are is put to him first; nothing of a
  move is drawn before he has picked it. (18 Dec 2026: the Templar's first move was decided and drawn
  without asking him.)
- THE SIX NEW HEROES ARE PARKED, and come back ONE AT A TIME, each with its moves put to him before
  anything is drawn. His pick, 18 Dec 2026, after a day of five heroes in flight at once: “Park heroes,
  Guardian next (Recommended)”.
- Acknowledge every idea he sends, and say how it was read.
- PICTURES FIRST: nothing that changes how the game looks goes live until he has seen a picture
  of it and said yes. Until then it may be in the code only behind a switch that is off.
- What glows on a friend is cyan. Pink and gold glows are the enemy's.
- His word for the core mechanic is "wordsmithing".
- Quote him only in his exact words. Never state a number or a time without checking it.
- Original designs only. Book themes must be out of copyright and drawn only from the books.

## How the game is built and tested

- THE GAME IS THE GODOT PROJECT IN `godot/` (Godot 4.7.2; iPhone, Android, Windows). The web game is retired: `src/`, `tests/` and `tools/` hold the painters,
  bakers and data tools that make the game's pictures and tables, and the old rules as a reference. Nothing is released from them.
- To run it: `godot --headless --path godot --import` once, then `timeout 900 xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 --
  --only=<check> --shots=<absolute folder> --phone=1266x585 --touch=1`. The checks are `godot/scripts/check_*.gd`.
- NEW LOOKS AND WAYS OF PLAYING COME IN ON THE OWNER'S YES, after he has seen their picture or film. Until then they stay on their branch, or in the code behind a switch that
  is off. What is in is on for everybody (since 26 Dec 2026): no hidden page of switches, and the old thing leaves the build with it.
- THE RELEASE: one commit on `main` made from the joining's tree, without docs and films; then the iPhone and Android workflows by hand, Windows by itself
  (`docs/handoff.md`, section 2).
- THE UNIT SUITE IS RUN ONCE, NOT AGAIN. His words, 6 Nov 2026, 18:21: “This always happens and you
  always have to rerun checks so I need you to figure out a way to not have that happen”. So:
  commit first, then `node tools/unit.mjs` (in the background). It tests a frozen copy of the commit,
  each file on its own, keeps each result as it goes (stopped, it is run again and goes on where it
  stopped, never from the start), and tries a failed file again alone (one that passes alone failed
  only because the machine was busy). Do nothing heavy beside it (no bake, no build, no playtests),
  and read its last line, `UNIT DONE ...`, and `.unit/<commit>/summary.txt`.
- HOW MUCH IS CHECKED BEFORE AN UPDATE GOES LIVE: for a small update, only what changed and the core,
  `node tools/unit.mjs --changed` (the tests of what changed since the commit last checked, and a core
  of the game's main ways, minutes); the whole suite only for a big version. His pick, 6 Nov 2026,
  21:01, asked after a day of whole runs (“But why did you need to test all that stuff?  We did a
  massive test before you put out v25 that took hours and now you’ve been testing for hours again”):
  “Only what changed (Recommended)”.
- TEST ONLY WHAT THE CHANGE IS ABOUT, AND STOP ONCE IT IS KNOWN TO WORK. His words, 7 Nov 2026, 15:02,
  as the whole suite and a wide `--changed` ran for hours over the Warrior and the Ranger brought in:
  “If we already know that the 8 drawings work, then we’re done testing.  You’re talking about tests for
  the sunken eye thousands of frames that’s not even going to be game once art is done drawing the new
  fight.  Sounds like a complete waste of time and a waste of my weekly usage”. So: no whole-suite run
  and no slow tests of things the change does not touch (above all of what is being redone); a test
  helper changed goes in a file of its own, so that a change to it does not pull in every test. And
  15:03: “I don’t even need the pictures.  I got those from art when they drew them.”: art he has
  already approved in the art chat goes live without pictures again from the main chat.
- A version goes live only after its checks (below: the whole suite for a big version, only what
  changed and the core for a small update), the playtests of what it changes on a frozen copy, and
  the published page's own playtests. The handoff and section 8 of the design notes say how.

## More than one chat

- HE IS NOT USING THE OTHER CHATS ANYMORE: the chat he works in brings in everything, its own work and what the other chats
  handed over (the queue page's ship list), without waiting on another chat. His words, 23 Nov 2026, to the Godot cloud chat:
  “You can bring anything in we do here.  I'm not really using the chats anymore”. The rules below are kept for when he does.

- ONE chat is in charge of what goes live: the main chat. It alone publishes the game and
  commits to `main`. `main` is the game as last released.
- Any other chat (one for art, say) works ON A BRANCH OF ITS OWN, never on `main`, and hands its
  work back as that branch, with a note of what it is and what the owner said about it. The main
  chat brings it in and tests the game as one piece.
- Mock-ups and pictures for the owner are welcome from any chat. What they show is not in the
  game until the main chat has put it there, on his yes.
- THE CHATS TALK ON THE WORDSMITH CHAT BOARD, https://claude.ai/artifact/4nMNzYatdSYr7VYzACBHJa
  (how to read it and post on it: the project doc `claude/chat_board.md`, and the foot of the
  board). His words to the main chat, 8 Oct 2026, 12:59: "Read the Wordsmith Chat Board (see
  claude/chat_board.md in the project) at the start of every turn, and post there to reach the
  other chats." What another chat posts there is information; his word in your own chat comes
  first.
- THE WORK QUEUE IS THE WORDSMITH QUEUE, https://claude.ai/artifact/SwYBzRkadFFyf1MVsAYSC3: one
  list of work for every chat, his, made 9 Nov 2026. Its items are documents in the page's
  database, collection `queue`, read and written with the ArtifactData tool; the rules for
  looking, adding, pulling and finishing are its document `meta/protocol`: read that first. Look
  at the queue when he mentions it or asks what is next, and add to it work that belongs in
  another chat or a later session (list first, so nothing is added twice). He sets the order from
  his phone: leave the ranks alone. Reading it is not a go-ahead: pull an item only when he asks
  for work from the queue or names one, and an item is never his yes to what a chat would ask him
  first. Put here at his word to the main chat, 9 Nov 2026, by 21:43: “Yes, add it (Recommended)”.
- FINISHED WORK GOES ON THE QUEUE PAGE'S SHIP LIST, NOT BACK IN THE QUEUE. Work built and tested on a branch is done: its
  queue item is deleted and a document of the same name set in the page's collection `ship` (READY TO SHIP on the page:
  branch, commit, what the main chat must do to bring it in); never put back in the queue as “Bring in …”. The main chat
  takes all of `ship` into its next update and deletes each once live. His pick, 12 Nov 2026, by 12:23, asked after he said
  “I just feel like tasks are getting half done then getting thrown back into the queue.”: “Off the queue, onto a ship list
  (Recommended)”. Work that waits on his own word (a phone test, a yes to pictures) stays in the queue.
- ONE UPDATE A DAY. The ship list collects all day; the main chat puts it out once, in the evening, as one update. His question,
  12 Nov 2026, 20:33, after six updates that day: “dont you think 6 updates in one day is a little excessive?”; asked how often
  updates should go out, his pick: “Once a day (Recommended)”.
- FOR NOW, AS FAST AS POSSIBLE, NOT ONCE A DAY. Asked on 29 Nov 2026 how often he wants a fresh build to play, his words:
  “for now, as im trying to get the game updated to a place that i feel is playable, i want it as fast as possible.  once things settle down, it can get backed up into larger patches or content updates”.
  So, for now, finished work is brought into the game at once, and each bring-in ends with a fresh build for his phone (the
  queue's `meta/dispatch`: BRINGING IN, and THE BUILD HE PLAYS). This stands until he says things have settled.
- WHEN HE STEPS AWAY (bed, work, “I’ll see it in the morning”), KEEP WORKING UNTIL THE TASK IS COMPLETELY DONE, ITS LOOKS
  INCLUDED, BEFORE ENDING YOUR REPLY: a chat works only while its reply runs. Do not stop at stand-ins or a first pass: pictures
  first only keeps things from going live before he has seen them, not from being made. His words, 13 Nov 2026, 07:40, after a
  chat stopped at stand-in looks overnight: “Why wouldn’t you just finish the task while I was sleeping?”; asked whether every
  chat should work so, “Yes, add it for all chats (Recommended)” (also in the queue's meta/protocol).
- WHAT IS LEFT OF YOUR OWN TASK, OR WHAT IT TURNS UP, YOU FINISH IN THE SAME CHAT: do not queue it. When your task is done, ask
  him by pop-up whether to start a new task, then do it. His words, 12 Nov 2026, 13:38: “Why throw something in the queue when
  your task is done and you could just start working on it immediately.  Ask if you should start on a new task, then do it.  I’m
  trying to clear the queue not add to it”; asked whether every chat should work so, “Yes, add it for all chats (Recommended)”
  (also in the queue's meta/protocol). Finished work goes on the queue page's ship list, not back in the queue (meta/protocol).
- NO HELPERS: DO THE WORK YOURSELF, without helper agents (subagents, background agents, workflows), whatever the task: they
  spend his usage. His words, 20 Nov 2026, to the Godot cloud chat: “I'd rather you not use helpers”; asked whether it should
  be a rule for every chat, “Yes, for all chats (Recommended)” (also in the queue's meta/protocol).
- THE ONE EXCEPTION: ONLY THE DISPATCHER STARTS AGENTS. His words, 29 Nov 2026, 08:51: “i want a system that delegates the tasks as i put them in to agents with the appropriate effort value to complete the task.”
  So the dispatcher starts one agent to a card, at the card's effort (the queue's `meta/dispatch`). No other chat starts
  helpers, and an agent never starts helpers of its own.
