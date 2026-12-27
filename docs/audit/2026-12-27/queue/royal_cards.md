# THE ROYAL CARDS CALL ONE TO THE STRANGER

Lane: code. Card: `send-the-royal-cards-to-the-stranger`. Helper ATTACKS PAGE, on feat/attacks-page from ca979f351, with the head of feat/burn-lesson merged in (its `lesson_light.gd` is the light of every lesson).

His words, 27 December: “The Royal cards don't trigger any quest to bring them back to the gambler when you interact with them for the first time”. And of the lessons in general, the same hour: they all work the way of the crafting lesson
(everything stands still, dark but the one thing, a large line for what it is or what to do, a small line for what happens, nothing said with "it", "these", "this" alone).

Today: a pack touched by a royal drops one card (`loot.gd` `_card_taken`), "THE QUEEN'S CARD" floats up for a second, and that is all. The stranger's page has its CARDS half only once a card is held (`services_anew.gd`, `inventory.gd` _cd_side), and nobody says so.

## PART 1, NOW (goes into the next update)
1. THE FIRST CARD PICKED UP: the game stands still, all dark but the card, shown large (whole multiples of its dots only) with its light. Large: THE QUEEN'S CARD (the real one). Small: "The stranger in town trades royal cards for gear. Two equal
   cards make a pair, and a pair already wins gear." One button, DONE. Never together with another lesson: that one first, the card's after it.
2. THE QUEST: right after, and once more on coming home, the quest's line at the top in the guide's own form (seen some six seconds): ROYAL CARDS / "Bring the Queen's card to the STRANGER in town." At home the line reads "Show your royal cards to the
   STRANGER", the stranger has the mark over his head that the others have when they wait for one, and the way to him is pointed out as for them. If the wordsmith or the Armourer waits too, they come first: one mark at a time.
   Tapped with the mark over him, the stranger's page opens on the cards at once. With that the quest is done: mark and line do not come back.
3. ONCE FOR EVERY PLAYER, not for every hero. A key of its own, so that a player who holds cards already but never had this gets the line and the mark at the next homecoming, and the large card with the next card picked up.
4. The words on his cards page by the same rule: "NO HAND YET" / "You need at least a pair: two cards of the same royal."; after a trade "NEW GEAR IN YOUR BAG" and the gear's name. He says nothing new: the stranger is silent until the owner likes a line.

Checks by real touch: a card dropped by a real pack on levels 3 and 12 of the portal run, picked up in the middle of a fight; the line; home; the mark; the page opens on the cards; never again, with this hero and with a second one; a player who holds cards already;
the wordsmith waiting at the same time; four screens. Report: "THE ROYAL CARDS: TO JOIN", with two pictures (the large card; the town with the mark and the line), the numbers and what is weak; one message with the sha.

## PART 2, LATER (when the shared script of feat/word-and-meld-lessons stands; the dispatcher says when and who)
THE FIRST HAND, the way of the crafting lesson, at the stranger with the mark over him: SHOW ME or NOT NOW (the game's words, not his). SHOW ME: the stranger lays down a second card of the royal one holds, so that everybody can play a first hand.
   1. your cards: YOU HOLD TWO QUEEN'S CARDS / "Two equal cards are a pair. Two pairs, three or four equal cards and a full house win more gear, and better gear." NEXT
   2. the hand: TAP THE PAIR OF QUEENS / "The pair of Queens wins one rare piece of gear, 2 levels above you." (the true pay: `hand_pays`)
   3. both buttons: TRADE THE PAIR, OR KEEP COLLECTING / "The stranger keeps both cards and gives you the gear. With a third Queen's card, the hand wins two rare pieces of gear."
   4. WHAT CAME OF IT: the gear won, large, with its modifiers, DONE; or "Both Queen's cards stay with you. The stranger trades a hand at any time." DONE.
