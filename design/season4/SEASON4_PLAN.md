# Season 4: Rise of the Deep (plan, as decided by Gary)

Starts 15 February 2027 (six weeks). The update must reach Google Play by about 1 February.

## Decided by Gary (15 Dec 2026)
- Theme: Viking raiders sail down from the frozen north as the deep wakes up. Winter seas: drifting ice, snowy islands, northern lights at night.
- Everything combined into one season, released in two parts:
  - 15 Feb (launch): winter seas, three longships, the Kraken Queen and her young, the World Serpent, create your captain, fleet wars, season pass, Season 4 Google Play leaderboard.
  - About 1 Mar (mid-season update): your own island (permanent, kept after Season 4) and the sunken city with diving bells.
  - CHANGED 15 Dec: Gary wants ONE update with everything (no separate mid-season update). Work down the design list (your own island, create your captain, Season 4 pass rewards), then build it all.
- Longships: Karvi (throwing axes), Snekkja (spears), Drakkar (dragon head, archers). Norse crews with nose-guard helmets (no horns), round shields.
- Season ships: on sale only during their own season first, then added to the normal shipyard for good from the next season. Bought ships are kept forever. So the Season 3 canoes go on sale permanently when Season 4 starts, and the longships do the same from Season 5.
- Monsters come back as surprises in later seasons: Te Wheke sometimes rises instead of the kraken; the Giant Clam, Reef Serpent and Storm Bird sometimes surface in the hourly sea-monster windows (same rewards as Season 3: 1,500 gold + 600 XP, and the pearl); Season 4's monsters join the list when Season 4 ends. Santa's Evil Helper stays Christmas only. Suggested rate about 1 in 5 appearances (Gary can change it).
- Rule: every monster must look like a real, beastly monster, never childish. The Kraken Queen and World Serpent should be sculpted models (Meshy, made by Gary from Meshy_prompts.txt), fitted with tools/prepare_model.py plus the colour comparison. Code-built versions (beasts.js) are the fallback.
- World Serpent size approved by Gary on 15 Dec at 65% ("absolutely perfect"); no spines or membrane on its back.
- Viking longships (karvi, snekkja, drakkar) approved by Gary on 15 Dec "as it is", no design changes.

## Design files (this folder; nothing used by the game yet)
- longships.js: the three longships and Norse crews (approved for direction; pictures sent 15 Dec).
- monsters.js: first monster round (rejected as too childish).
- beasts.js: second monster round (beast versions, fallback if no Meshy models).
- preview.py: takes the design pictures inside the real game.

## Still to design (pictures to Gary before anything goes in)
- Winter look: drifting ice, snowy islands, northern lights.
- Sunken city and diving bells: first design done 15 Dec (design/season4/sunken.js), "epic, like the lost city"; Gary chose "dive and explore" (15 Dec): sail onto the glow by the bell barge, tap DIVE, the bell goes down, steer it round the city (drag on the left, GRAB and RISE buttons), find treasure chests before the air runs out, RISE to come back up with the haul. Air, depth, chest count and rewards in the pictures are examples, still to be decided. Gary approved the Sunken City and dive design on 15 Dec ("publish it") as shown.
- Your own island (harbour, defences, lighthouse, treasure vault). First design done 15 Dec (design/season4/island.js): three stages, Castaway Camp -> Harbour Town -> Sea Fortress, flies the player's own flag and emblem, turns snowy in Season 4. What each building does and the prices are suggestions, still Gary's to decide. CHANGED 15 Dec: Gary wants the island FULLY CUSTOMISABLE: players first buy the bare island with gold (his choice: gold, not real money), then earn more gold to buy buildings, defences and decorations they place anywhere they like (build mode: drag to move, turn, tick to build), plus upgrades (island size, vault, cannon towers, lighthouse, roof colours). Items so far: house, hut, tavern, market stall, windmill, statue, garden, palm, campfire, vault, lighthouse, keep, cannon tower, stone wall, cannon, jetty, shipyard, flag. All prices in the pictures are examples. 15 Dec pm: made more detailed and realistic at Gary's request (limestone blocks, plaster, clay roof tiles, cobbled paths, framed windows with shutters, doors, chimneys, battlements, balcony, lattice windmill sails, fruit stalls, fences, grass tufts; buildings stand on the ground). Gary 15 Dec: "much better" - approved.
- Create your captain.
- Season 4 pass rewards. First design done 16 Dec (season4pass.js, pass_ui.py): 20 steps x 300 XP, free + pass tracks. Pass: ice shot, fur-collar coat, title Kraken Slayer, raven pet, Viking longhouse, frost wake, jarl's helm (no horns), dragon figurehead, raven sails, Kraken arm trophy, golden Kraken Queen statue, gold. Free: gold, ice lanterns, rune stone, two extra Sunken City dives. All suggestions; price shown is today's €3.99. Waiting for Gary.
- Fleet Wars: first design done 16 Dec (fleetwars.js, fleetwars_ui.py). Builds on the existing fleets and port battles: each week two fleets are matched for a one-hour war at the Frozen Fort (made bigger 16 Dec at Gary's request: outer wall with 10 towers and two sea gates, inner citadel with 4 towers and a great keep, barracks, lighthouse, 12 gun batteries; a sea fort ringed by glowing buoys in the holding fleet's colour). Points: sink an enemy fleet ship +50, hold the fort ring +10 every 10 s, hit the enemy's fort +5; winning a war gives the fleet +300 season points. Season standings; top 3 fleets at season end win a war banner, gold for every member and a Fleet Fort for their islands. Times, points and rewards are suggestions for Gary.
- Create your captain: Gary 16 Dec wants players to choose MALE or FEMALE when creating a pirate (toggle added on the creator screen; women captains get long hair over the shoulders).
