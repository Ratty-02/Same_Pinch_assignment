import math
import random
import re
from collections import Counter

PROMPTS = {
    "Something to drink at 4 pm": "tea coffee coke water juice",
    "Something missing from the office fridge": "milk water lunch cake juice",
    "A snack for a long meeting": "samosa biscuit chips vadapav sandwich",
    "Something you lose at work": "pen charger bottle key patience",
    "A reason for being late": "traffic alarm rain sleep bus",
    "Something on every desk": "laptop bottle pen phone mouse",
    "The worst day of the week": "monday tuesday sunday friday wednesday",
    "Something that always stops working": "wifi printer ac lift mouse",
    "A word heard in every meeting": "sync update deadline mute agenda",
    "Something you do on mute": "eat yawn talk sleep laugh",
    "A food that smells up the office": "fish egg maggi pickle onion",
    "Something in your bag": "charger wallet bottle key laptop",
    "Best thing about Friday": "weekend party sleep freedom salary",
    "An excuse to leave early": "doctor family headache train function",
    "Something people borrow and never return": "pen charger money book umbrella",
    "A team outing destination": "goa resort cafe lonavala farm",
    "Something you check too often": "phone time email instagram salary",
    "The boss's favourite word": "urgent asap deadline quick focus",
    "A pizza topping": "cheese paneer onion corn mushroom",
    "Something you need on Monday morning": "coffee tea sleep holiday motivation",
    "A sound that annoys everyone": "alarm typing ringtone chewing notification",
    "Something in a meeting room": "projector whiteboard table chair marker",
    "A lunch everyone likes": "biryani pizza thali dosa paneer",
    "Something you say on a bad call": "hello audible mute network repeat",
    "Something you eat at your desk": "biscuit chips lunch fruit nuts",
    "A festival the office celebrates best": "diwali navratri holi christmas uttarayan",
    "Something that runs out first": "coffee milk tissue patience sugar",
    "The first thing you open at work": "email slack laptop whatsapp calendar",
    "A reason to skip the gym": "work sleep rain tired traffic",
    "Something you forget at home": "charger lunch wallet id keys",
    "A monsoon snack": "pakora bhajiya maggi corn tea",
    "Something that makes a meeting longer": "questions lag ppt argument boss",
    "A common email phrase": "regards asap noted thanks attached",
    "Something on the office wall": "clock poster calendar whiteboard tv",
    "A weekend plan": "sleep movie trip family cricket",
    "Something you charge every day": "phone laptop watch earbuds mouse",
    "An ice cream flavour": "vanilla chocolate mango kulfi butterscotch",
    "A sport for the office tournament": "cricket carrom chess badminton football",
    "Something cold you want in May": "coke icecream water juice lassi",
    "What you do after lunch": "sleep walk work chai gossip",
}

ALIASES = {
    "tea": "chai chaay cha",
    "coffee": "kaapi",
    "coke": "cocacola",
    "cold drink": "softdrink",
    "phone": "mobile cellphone smartphone mobilephone",
    "ac": "airconditioner",
    "fridge": "refrigerator",
    "lift": "elevator",
    "maggi": "maggie",
    "biscuit": "cookie",
    "vadapav": "wadapav vadapau",
    "wifi": "wi-fi",
}


def base(word):
    key = re.sub(r"[^a-z0-9]", "", word.lower())
    if len(key) > 4:
        key = re.sub(r"(ie|ies)$", "y", key)
        key = re.sub(r"(?<=[a-z]{2}[^h])oes$", "o", key)
    if len(key) <= 3 or key.endswith("ss") and not key.endswith("sses"):
        return key
    key, found = re.subn(r"(tch|nch|wich|sh|ss|x)es$", r"\1", key)
    return key if found else key.removesuffix("s")


LOOKUP = {base(a): base(k) for k, v in ALIASES.items() for a in v.split()}


def normalize(word):
    key = base(word)
    return LOOKUP.get(key, key)


def make_tables(ids, size=8):
    ids = random.sample(ids, len(ids))
    count = math.ceil(len(ids) / size)
    return [{"ids": ids[i::count], "answers": {}, "vote": None} for i in range(count)]


def score(answers):
    result = {}
    for pid, a in answers.items():
        same = [o for o, b in answers.items() if o != pid and b["key"] == a["key"]]
        points = 3 if len(same) == 1 else 1 if same else 0
        correct = a["pick"] in same
        result[pid] = (points + 2 * correct, correct, same)
    return result


def nickname(words, calls, matched):
    """words: (typed word, its key) pairs from the whole game."""
    if not words:
        return "The Lone Wolf", "You never got to type a word."
    top, times = Counter(k for _, k in words).most_common(1)[0]
    noun = next(w for w, k in reversed(words) if k == top).title()
    adj = "Mind-Reading" if calls >= 3 else "Loyal" if matched >= 2 else "Lone" if calls == 0 else "Wild"
    info = (f"You typed {noun.lower()} {times} {'time' if times == 1 else 'times'} "
            f"and made {calls} correct {'pick' if calls == 1 else 'picks'}.")
    return f"The {adj} {noun}", info
