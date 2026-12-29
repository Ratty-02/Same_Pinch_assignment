# Same Pinch

Type one answer to a prompt, then pick the colleague you think typed the same.

## Rules
- Exactly two match: 3 points each. Three or more: 1 point. No match: 0.
- Correctly naming a match: +2.
- 8 rounds per stage. Up to 8 players make one table; larger groups are split and the top 2 of each table advance.
- Ties: more correct picks, then faster answers.
- Words can be reused as often as you like.
- The clock stops once everyone has answered, then the results show.
- The finish: the winner is revealed first, then a nickname made from your answers, then your office twin.
- A typed answer counts when time runs out, even if it was not locked in.
- Bots fill seats. They score, advance and can win like anyone else. A person ranks above a bot on equal points.
- Each player gets one challenge per stage.

## Run
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000

Open http://localhost:8000. Phones on the same Wi-Fi use http://<your-laptop-ip>:8000.

## Deploy (Render, free)
New Web Service from the GitHub repo, instance type Free.
- Build: `pip install -r requirements.txt`
- Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`

A free service sleeps after 15 idle minutes, so the first load can take about a minute.

## Choices
- The matching core is from the board game Blank Slate. Picking your match, the office twin and the tournament are additions.
- Synonyms: clean-up, then a small alias list, then a challenge voted only by players in neither answer. No AI matching, to avoid cost, delay and related words being merged.
- Different names merge, categories do not (Coke is not "cold drink").
- The server holds all answers until the reveal.
- State is in memory: a restart ends live games.
