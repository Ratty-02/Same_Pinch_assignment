import asyncio
import os
import random
import secrets
import time
from collections import Counter

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from game import PROMPTS, make_tables, nickname, normalize, score

ANSWER_SECS = float(os.getenv("ANSWER_SECS", 15))
REVEAL_SECS = float(os.getenv("REVEAL_SECS", 6))  # reading time after the cards
REVEAL_INTRO = 2.6  # heartbeat before the first card
VOTE_SECS = float(os.getenv("VOTE_SECS", 10))
BREAK_SECS = float(os.getenv("BREAK_SECS", 8))
ROUNDS = 8

app = FastAPI()
app.mount("/static", StaticFiles(directory=os.path.join(os.path.dirname(__file__), "static")), name="static")
rooms = {}


class Player:
    def __init__(self, name, ws=None, bot=False):
        self.id = secrets.token_hex(4)
        self.token = secrets.token_hex(8)
        self.name, self.ws, self.bot = name, ws, bot
        self.reset()

    def reset(self):
        self.score = self.calls = self.game_calls = 0
        self.time = 0.0
        self.words = []  # (typed word, key) for the whole game
        self.challenged = False
        self.matches = Counter()


class Room:
    def __init__(self, code):
        self.code = code
        self.players = {}
        self.host = None
        self.task = None
        self.deck = []  # kept across games in this room, so questions don't repeat until all are used
        self.reset()

    def reset(self):
        self.phase = "lobby"
        self.stage = self.round = 0
        self.tables, self.advanced = [], []
        self.prompt, self.ends = "", 0
        for p in self.players.values():
            p.reset()

    def table_of(self, pid):
        return next((t for t in self.tables if pid in t["ids"]), None)

    def ranked(self, ids):
        def key(i):
            p = self.players[i]
            return (-p.score, p.bot, -p.calls, p.time)  # a person wins a points tie
        return sorted(ids, key=key)

    def board(self, table):
        return [{"name": self.players[i].name, "score": self.players[i].score, "bot": self.players[i].bot} for i in self.ranked(table["ids"])]

    def view(self, p):
        name = lambda i: self.players[i].name if i in self.players else ""
        table = self.table_of(p.id)
        data = {
            "type": "state", "code": self.code, "phase": self.phase, "stage": self.stage,
            "round": self.round, "rounds": ROUNDS, "prompt": self.prompt,
            "left": max(0, round(self.ends - time.time())), "total": ANSWER_SECS,
            "you": {"id": p.id, "token": p.token, "name": p.name, "host": p.id == self.host,
                    "playing": bool(table), "submitted": bool(table) and p.id in table["answers"],
                    "canChallenge": not p.challenged},
            "players": [{"name": x.name, "online": x.bot or x.ws is not None, "bot": x.bot}
                        for x in self.players.values()],
            "boards": [self.board(t) for t in ([table] if table else self.tables)],
            "mates": [{"id": i, "name": name(i)} for i in table["ids"] if i != p.id] if table else [],
            "advanced": [name(i) for i in self.advanced],
        }
        table = table or (self.tables[0] if len(self.tables) == 1 else None)
        if self.phase == "reveal" and table:
            points = score(table["answers"])
            data["reveal"] = [{"name": name(i), "word": a["word"], "key": a["key"], "pick": name(a["pick"]),
                               "points": points[i][0]} for i, a in table["answers"].items()]
            v = table["vote"]
            if v:
                words = {x["key"]: x["word"] for x in table["answers"].values()}
                data["vote"] = {"a": words.get(v["a"], v["a"]), "b": words.get(v["b"], v["b"]), "canVote": p.id in v["voters"] and p.id not in v["votes"]}
        if self.phase == "done":
            data["champion"] = name(self.ranked(self.tables[0]["ids"])[0])
            data["twin"] = name(p.matches.most_common(1)[0][0]) if p.matches else ""
            data["nickname"], data["nickInfo"] = nickname(p.words, p.game_calls, max(p.matches.values(), default=0))
            data["words"] = list(dict.fromkeys(w for w, _ in p.words))
        return data

    async def send(self, p):
        if p.ws:
            try:
                await p.ws.send_json(self.view(p))
            except Exception:
                p.ws = None

    async def broadcast(self):
        for p in list(self.players.values()):
            await self.send(p)

    def submit(self, pid, word, pick, elapsed, timed_out=False):
        table = self.table_of(pid)
        if self.phase != "answer" or not table or pid in table["answers"]:
            return None
        p = self.players[pid]
        word = " ".join(str(word).replace("\u2019", "'").split())[:30]
        key = normalize(word)
        if not key or not word.isascii() or len(word.split()) > 3:
            return "Use 1 to 3 words in English letters"
        if pick == pid or pick not in table["ids"]:
            if not timed_out:
                return "Pick a colleague"
            pick = None
        p.words.append((word, key))
        table["answers"][pid] = {"word": word, "key": key, "pick": pick, "time": elapsed}
        return None

    def play_bots(self):
        pool = PROMPTS[self.prompt].split()
        for table in self.tables:
            for pid in table["ids"]:
                p = self.players[pid]
                if not p.bot:
                    continue
                options = pool
                weights = [5, 4, 3, 2, 1][:len(options)]
                word = random.choices(options, weights)[0]
                pick = random.choice([i for i in table["ids"] if i != pid])
                self.submit(pid, word, pick, ANSWER_SECS * random.uniform(0.2, 0.8))

    def waiting(self):
        if all(self.players[i].bot for t in self.tables for i in t["ids"]):
            return False
        online = [(t, i) for t in self.tables for i in t["ids"] if self.players[i].ws]
        return not online or any(i not in t["answers"] for t, i in online)

    async def challenge(self, p, a, b):
        table = self.table_of(p.id)
        if self.phase != "reveal" or not table or table["vote"] or p.challenged:
            return "Challenge not available"
        keys = {x["key"] for x in table["answers"].values()}
        if a == b or a not in keys or b not in keys:
            return "Pick two different answers"
        voters = [i for i in table["ids"] if self.players[i].ws
                  and table["answers"].get(i, {}).get("key") not in (a, b)]
        if not voters:
            return "No neutral player to vote"
        p.challenged = True
        table["vote"] = {"a": a, "b": b, "voters": voters, "votes": {}, "ends": time.time() + VOTE_SECS}
        self.ends = max(self.ends, table["vote"]["ends"])
        await self.broadcast()
        return None

    def resolve_votes(self):
        changed = False
        for table in self.tables:
            v = table["vote"]
            if not v or (len(v["votes"]) < len(v["voters"]) and time.time() < v["ends"]):
                continue
            if sum(v["votes"].values()) > len(v["voters"]) / 2:
                for x in table["answers"].values():
                    if x["key"] == v["b"]:
                        x["key"] = v["a"]
            table["vote"] = None
            changed = True
        return changed

    async def run(self):
        ids = list(self.players)
        while True:
            self.stage += 1
            self.tables = make_tables(ids)
            for i in ids:
                self.players[i].score = self.players[i].calls = 0
                self.players[i].time = 0.0
                self.players[i].challenged = False
            for self.round in range(1, ROUNDS + 1):
                await self.play_round()
            if len(self.tables) == 1:
                break
            ids = [i for t in self.tables for i in self.ranked(t["ids"])[:2]]
            self.advanced, self.phase, self.ends = ids, "break", time.time() + BREAK_SECS
            await self.broadcast()
            await asyncio.sleep(BREAK_SECS)
        self.phase = "done"
        await self.broadcast()

    async def play_round(self):
        if not self.deck:
            last = self.prompt
            self.deck = random.sample(list(PROMPTS), len(PROMPTS))
            if self.deck[-1] == last:  # don't show the same question twice in a row
                self.deck.insert(0, self.deck.pop())
        self.prompt = self.deck.pop()
        for t in self.tables:
            t["answers"], t["vote"], t["drafts"] = {}, None, {}
        self.phase, self.ends = "answer", time.time() + ANSWER_SECS
        self.play_bots()
        await self.broadcast()
        while time.time() < self.ends and self.waiting():
            await asyncio.sleep(0.2)
        self.ends = min(self.ends, time.time())  # everyone has answered: the clock stops now
        for t in self.tables:
            for pid, (word, pick) in t["drafts"].items():
                self.submit(pid, word, pick, ANSWER_SECS, timed_out=True)
        cards = max(len(t["ids"]) for t in self.tables)
        self.phase, self.ends = "reveal", time.time() + REVEAL_INTRO + 0.8 * cards + REVEAL_SECS
        await self.broadcast()
        while time.time() < self.ends or any(t["vote"] for t in self.tables):
            await asyncio.sleep(0.2)
            if self.resolve_votes():
                self.ends = max(self.ends, time.time() + 4)
                await self.broadcast()
        for t in self.tables:
            points = score(t["answers"])
            for i in t["ids"]:
                p = self.players[i]
                p.time += t["answers"].get(i, {}).get("time", ANSWER_SECS)
                if i in points:
                    gained, correct, same = points[i]
                    p.score += gained
                    p.calls += correct
                    p.game_calls += correct
                    p.matches.update(same)


@app.get("/")
def index():
    return FileResponse(os.path.join(os.path.dirname(__file__), "static", "index.html"))


def join(msg, ws):
    name = " ".join(str(msg.get("name", "")).split())[:16]
    if not name:
        return None, None, "Enter your name"
    if msg["type"] == "create":
        code = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ", k=4))
        while code in rooms:
            code = "".join(random.choices("ABCDEFGHJKLMNPQRSTUVWXYZ", k=4))
        room = rooms[code] = Room(code)
    else:
        room = rooms.get(str(msg.get("code", "")).upper())
        if not room:
            return None, None, "No game with that code"
    old = next((p for p in room.players.values() if p.name.lower() == name.lower()), None)
    if old:
        if old.bot or (old.ws and msg.get("token") != old.token):
            return None, None, "That name is taken"
        old.ws = ws
        return room, old, None
    if room.phase != "lobby":
        return None, None, "Game already started"
    p = Player(name, ws)
    room.players[p.id] = p
    room.host = room.host or p.id
    return room, p, None


async def pass_host(room, pid):
    if room.phase == "lobby":
        await room.broadcast()
    await asyncio.sleep(30)
    old = room.players.get(pid)
    heir = next((x for x in room.players.values() if x.ws), None)
    if room.host == pid and heir and not (old and old.ws):
        room.host = heir.id
        await room.broadcast()


@app.websocket("/ws")
async def socket(ws: WebSocket):
    await ws.accept()
    room = player = None
    try:
        while True:
            msg = await ws.receive_json()
            if not isinstance(msg, dict):
                continue
            kind, error = msg.get("type"), None
            if kind in ("create", "join") and not player:
                room, player, error = join(msg, ws)
                if player:
                    await room.broadcast()
            elif not player:
                continue
            elif kind == "bot" and player.id == room.host and room.phase == "lobby":
                n = 1
                while any(x.name == f"Bot {n}" for x in room.players.values()):
                    n += 1
                bot = Player(f"Bot {n}", bot=True)
                room.players[bot.id] = bot
                await room.broadcast()
            elif kind == "start" and player.id == room.host and room.phase == "lobby":
                room.players = {i: x for i, x in room.players.items() if x.bot or x.ws}
                if len(room.players) < 3:
                    error = "Need at least 3 players"
                    await room.broadcast()
                else:
                    room.phase = "starting"
                    room.task = asyncio.create_task(room.run())
            elif kind == "again" and player.id == room.host and room.phase == "done":
                room.reset()
                await room.broadcast()
            elif kind == "leave" and player and room.phase in ("lobby", "done"):
                room.players.pop(player.id, None)
                if room.host == player.id:
                    room.host = next((i for i, x in room.players.items() if x.ws), None)
                player = None
                await room.broadcast()
            elif kind == "answer":
                elapsed = ANSWER_SECS - (room.ends - time.time())
                error = room.submit(player.id, msg.get("word", ""), msg.get("pick"), elapsed)
                if not error:
                    await room.send(player)
            elif kind == "draft":
                table = room.table_of(player.id)
                if room.phase == "answer" and table:
                    table["drafts"][player.id] = (str(msg.get("word", "")), str(msg.get("pick", "")))
            elif kind == "challenge":
                error = await room.challenge(player, msg.get("a"), msg.get("b"))
            elif kind == "vote":
                table = room.table_of(player.id)
                v = table and table["vote"]
                if v and player.id in v["voters"]:
                    v["votes"][player.id] = bool(msg.get("yes"))
                    await room.send(player)
            if error:
                await ws.send_json({"type": "error", "message": error, "fatal": not player})
    except (WebSocketDisconnect, ValueError):
        pass
    finally:
        if player and player.ws is ws:
            player.ws = None
            room.handover = asyncio.create_task(pass_host(room, player.id))
