# Avalon Table Helper

A local helper for playing The Resistance: Avalon with friends. One device sits on the table and tracks seats, leaders, team votes, and quest results. Hidden roles and quest cards stay in the physical game.

This project is AI-Native. It was designed and built with AI assistance. Its purpose is to help during a friendly game, not to replace the board game or to run as a public online service.

## Avalon rules used here

Avalon is a hidden-role game for 5 to 10 players. Players are either Good or Evil. This helper follows the public table flow:

- The leader proposes a team. Team size depends on player count and quest number.
- Every player votes to approve or reject the team. A majority is required. A tie is a rejection.
- If a team is rejected, the next leader proposes again.
- If five teams are rejected in a row on the same quest, Evil wins the whole game immediately.
- If a team is approved, the chosen players play quest cards in secret. Good must play Success. Evil may play Fail.
- A quest fails when it has enough Fail cards. Most quests fail on 1 Fail. With 7 or more players, quest 4 needs 2 Fails.
- Good wins after 3 successful quests, unless the Assassin correctly names Merlin. Evil wins after 3 failed quests.

The helper does not deal roles, collect secret quest cards, or decide the assassin result. After three successful quests, it only asks the table to record whether Good or Evil won.

Quest team sizes:

| Players | Quest 1 | Quest 2 | Quest 3 | Quest 4 | Quest 5 |
| --- | --- | --- | --- | --- | --- |
| 5 | 2 | 3 | 2 | 3 | 3 |
| 6 | 2 | 3 | 4 | 3 | 4 |
| 7 | 2 | 3 | 3 | 4 | 4 |
| 8-10 | 3 | 4 | 4 | 5 | 5 |

## How to run

The helper is a local web page plus a small Python server. The server speaks the host lines and, if enabled, posts the public log to Discord.

1. Install the speech dependency once:

```bash
python3 -m venv .venv
.venv/bin/pip install edge-tts
```

2. Optional: create `.env` in the project folder if you want Discord logging:

```bash
discord_webhook=https://discord.com/api/webhooks/...
```

Do not commit `.env`.

3. Start the server:

```bash
.venv/bin/python server.py
```

4. Open [http://127.0.0.1:8765/index.html](http://127.0.0.1:8765/index.html).

Opening `index.html` directly will not use the HiuMaan or Samantha host, and Discord logging will not work.

## How to use

1. Add 5 to 10 player names in clockwise seat order.
2. Optionally shuffle seats, pick the first leader, and choose clockwise or anti-clockwise rotation.
3. Tick the optional roles in this game: Percival, Morgana, Mordred, and Oberon. The night host skips lines for roles that are not selected.
4. Optionally tick **Send to Discord**.
5. Start the game. The night host reads the eye-opening script. Language cannot be switched while the host is speaking.
6. The leader taps the required number of players, then the table records the public vote.
7. If the team is approved, collect the physical quest cards and enter only the number of Fail cards.
8. Use Undo if a tap was wrong. Undo does not delete a message already sent to Discord.
9. After three successful quests, record the assassin result manually.

The interface can switch between Traditional Chinese and English. Chinese hosting uses Cantonese. English hosting uses Samantha.

## Main features

**Seat circle.** Players are placed around a circle in seat order. The current leader is marked, and an arrow shows who leads next.

**Leader order.** The first leader is chosen at setup. After that, leadership follows the chosen direction. A random first leader is also available.

**Public record.** Each proposal stores the leader, the team, who approved, who rejected, and the quest result. The newest entry stays at the bottom of the history panel.

**Night host.** Before the first quest, the host reads the opening script. Lines for Oberon, Mordred, Percival, and Morgana are included only when those roles are selected. After an eyes-open line, the host counts down. After an eyes-close line, it waits silently.

**Voice.** Cantonese lines are synthesized with Microsoft HiuMaan through `edge-tts`. English lines are spoken with the macOS Samantha voice. Both need the local server.

**Discord log.** When the toggle is on, the browser sends only the public result to the local server. The server reads the webhook URL from `.env` and posts it to Discord. An approved team is not posted until the quest result is entered, so the channel does not get a duplicate "in progress" message.

## Future

Possible later work, not in this version:

- A Discord Activity or Discord SDK version that can run as a fuller game inside Discord
- Optional Avalon roles and expansions beyond the current night-script checkboxes, such as the Lady of the Lake
- Private role reveal on each player's own device
- A room code so friends can follow the public log without watching the table device

## License

This is an AI-Native project. Parts of the source were generated or edited with AI assistance, then reviewed for this table helper.

It is released under the [AI Software License](https://github.com/AI-Software-License/AI-Software-License): a permissive, MIT-like license for AI-assisted projects. The software is provided as is, without warranty. It may be incomplete, and it is meant for private games with friends.

Avalon and The Resistance are the property of their respective rights holders. This helper is unofficial and is not affiliated with them.
