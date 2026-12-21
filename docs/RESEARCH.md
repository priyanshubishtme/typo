# Research notes

This page records what this project borrowed from well-known typing sites and
what it chose to do differently. Only ideas, learning flow and metric
definitions were studied. No text, layout, art, code or audio was copied.

## Typing test

Borrowed ideas:
- A short setup before the test: mode, level and time. The clock starts on the first key.
- Standard metrics, shown together: WPM, raw WPM, accuracy, consistency, errors, plus a per-second graph (Monkeytype-style).
- WPM counts correct characters divided by five, then divided by minutes, with only full, correct words earning credit.
- Accuracy counts correct presses over all presses. Backspace fixes the text but does not erase a miss.
- Consistency compares each second's speed with your own average, so it measures rhythm, not raw speed.
- A personal-best table, a weak-key line and slow letter pairs after each run.

Our choices:
- Six modes: Words, Sentences, Paragraphs, Quotes, Code and Custom text.
- Three levels: Soft (lowercase, plain words), Easy (capitals and common marks), Hard (numbers, symbols, quotes).
- Five times: 15 s, 30 s, 1 min, 3 min, 5 min. Custom text ends at the time limit or the last character.
- A grading line after each run uses accuracy first, then rhythm. It never shames.

## Course

Borrowed ideas:
- Placement test, then short lessons in key groups (TypingClub and typing.com both use small steps with a clear pass bar).
- A demo that shows the next key and the finger for it (TypingMaster's guiding hand idea, drawn here as a flat keyboard).
- Guided practice where wrong keys wait for you, then a challenge with a 95% accuracy bar.
- Review built from your own weak keys, not from a fixed list.

Our choices:
- Each of the seven lessons restores one station system, so progress is visible on the home screen.
- Lessons share their key groups with the story chapters (home row includes `g h`), so the two never disagree.

## Arcade

Borrowed ideas:
- TypingClub's panda boss: correct keys push the boss down, misses let it rise.
- Balloon-style crossing: the progress across the screen is the lesson, and a wrong or late key costs a balloon. We keep three balloons and show them.
- Typing Master's idea that games should train a skill: speed, accuracy, endurance, weak keys, numbers or symbols.

Our games (eight, each skilling one thing):
1. Static swarm — accuracy (95% bar), round creatures pop one per word.
2. Static panda — boss fight. Right keys push it down, misses let it rise. Eight misses and it wins.
3. Balloon post — balance on a crossing. Each word has its own timer. A wrong or late word pops one of three balloons.
4. Night express — burst speed against a clock.
5. Diner rush — endurance. Fill the heat bar with at least 90% accuracy.
6. Key keeper — weak keys from your own stats.
7. Orbit lock — numbers and symbols. Three misses ends the run.
8. Grid lock — a 4×4 number grid (sudoku rule: 1–4 once per row, column and 2×2 box). Type the missing digits in reading order. Every grid has one answer; a test checks this.

Choices that keep games fair:
- Every game shows what ends the run before you start.
- Fails use simple words and state the rule again, with a *Try again* button.
- Levels adapt from your last run of the same game: go up after 95% accuracy and a working pace, go down after a weak run. You can always replay.

## Story

Borrowed ideas: none of the story itself. The structure follows the brief:
a place, a plot, dialogue, key-safe practice, one game, a reward, a kind
fail, and a clue chain that lets the player work out the ending before the
characters say it. See `STORY.md`.

## What was not done

- No accounts, no network calls, no analytics. Progress stays in `localStorage` under `typo.radio.1`.
- No third-party art or sound. The pixel scenes, keyboard, characters and audio are made in code. Two background art files came from image generation (see `docs/CREDITS.md`).
