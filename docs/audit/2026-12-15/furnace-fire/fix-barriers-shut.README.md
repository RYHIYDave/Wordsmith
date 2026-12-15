1. Floor 19's portcullises, while slammed down, and floor 1's cave-in behind him are now invisible walls like floor 3's fire: nothing leaps, blinks, shoots or sees through them.
2. Today the Warrior, Mage, Warlock and Tinkerer can leap a slammed portcullis and so skip the 4.5 seconds it cuts the hall in two; nobody can leap the cave-in, as there is no ground beyond it.
3. Tried with all six heroes, every carrying move at three angles: none crosses either barrier, none ends where he may not stand, and the portcullis wound up again leaves its tiles as before.
4. Nothing drawn changes: the pictures before and after are the same but for a few pixels of the small map (keep) and the moving dust and light (cave).
5. Apply with `git am fix-barriers-shut.patch` on release/15-dec at d7d7db0d7 (begun on 85a7ff4bc, re-made for d7d7db0d7 after the fire wall came in there); `--caveshut=0` and `--portshut=0` turn each off for a run.
