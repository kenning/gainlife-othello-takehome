# Gain Life Othello take-home

## Installation

`npm i`

## Run the app

`npm start`

## Run unit tests for othello rules engine

`npm test`

## Features beyond spec
1. Can choose between different LLM's, could expand to more
2. LLM control over white can be turned on and off mid-game
3. `npm test` runs various tests with very pleasant and visible test cases in console
4. `parse_conversations.py` can be dropped into `~/.claude/projects/<project name>` and run 
	to export conversations with claude that happened in this folder.
5. Chats with claude code can be viewed in the `claude_conversations/` folder.

## Prompt engineering notes:

**Note: prompts and full responses can be seen in the browser console.**

1. First, basic prompt portrayed the board state like this:
```
You are playing Othello as white. The board state is (row,col format):
(0,0):empty (0,1):empty (0,2):empty (0,3):empty (0,4):empty (0,5):empty (0,6):empty (0,7):empty
(1,0):empty (1,1):empty (1,2):empty (1,3):empty (1,4):empty (1,5):empty (1,6):empty (1,7):empty
...etc
```
...and models often did not provide valid moves, especially on worse/cheaper models. 

I updated the board display to this syntax:
 012345678
0.........
1.........
2.........
3...WB....
4...BW....
...etc

And provided all valid moves, which allowed the LLM to respond with valid moves almost all of 
the time (90%+).

Additionally it helped to get the row/column ordering consistent. (In getLLMMove(), valid moves 
strings, prompt, and regex all need to have the same ordering: row, then column.)

## Things I would do differently if this was a serious project:
1. Commit much more often. This project is extremely small and claude code can practically one-shot 
	the whole thing, as well as detecting and fixing most errors (especially because claude has a
	good understanding of othello and a fantastic understanding of react-typescript apps). But for
	a serious project I would move much more incrementally, test often and write a lot more tests.
2. Write it in next.js and have the API key in a 'use server' block of code. If the company doesn't
	use next.js then I would have LLM calls in the backend instead and pass my key via a .env file.
3. Make a timeout handler for when the LLM call is taking too long.
4. Make the styling not horrible; use tailwind or just actually make some more css classes
5. Organize the project better, separating llmService, othelloRulesEngine + test
6. Set up prettier and a git hook (extremely overkill for this)
7. Look more closely at unit tests to verify they are solid
8. Learn how to actually be good at othello, or talk to someone who is, so I could confirm that
	certain models are actually good or bad players (relatively). 