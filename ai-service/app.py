import math
import os
from flask import Flask, request, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

WEIGHTS = {
    "study_habit": 0.25,
    "sleep_time": 0.20,
    "cleanliness": 0.20,
    "social_preference": 0.20,
    "hobbies": 0.15,
}


def parse_hobbies(raw):
    if not raw:
        return set()
    return {h.strip().lower() for h in str(raw).split(",") if h.strip()}


def score_candidate(me, other):
    # Study habit
    if me.get("study_habit") and other.get("study_habit"):
        study_score = 98 if me["study_habit"] == other["study_habit"] else 72
    else:
        study_score = 75

    # Sleep schedule
    if me.get("sleep_time") and other.get("sleep_time"):
        sleep_score = 96 if me["sleep_time"] == other["sleep_time"] else 66
    else:
        sleep_score = 75

    # Cleanliness (1-5)
    if me.get("cleanliness_level") and other.get("cleanliness_level"):
        diff = abs(float(me["cleanliness_level"]) - float(other["cleanliness_level"]))
        clean_score = max(35, round(100 - diff * 16))
    else:
        clean_score = 80

    # Social preference
    if me.get("social_preference") and other.get("social_preference"):
        if me["social_preference"] == other["social_preference"]:
            social_score = 95
        elif "Ambivert" in (me["social_preference"], other["social_preference"]):
            social_score = 84
        else:
            social_score = 68
    else:
        social_score = 75

    # Hobbies cosine-like overlap
    my_h = parse_hobbies(me.get("hobbies"))
    other_h = parse_hobbies(other.get("hobbies"))
    shared = sorted(my_h & other_h)
    if my_h and other_h:
        cosine = len(shared) / math.sqrt(len(my_h) * len(other_h))
        hobby_score = min(98, round(55 + cosine * 43))
    else:
        hobby_score = 65

    total = round(
        study_score * WEIGHTS["study_habit"]
        + sleep_score * WEIGHTS["sleep_time"]
        + clean_score * WEIGHTS["cleanliness"]
        + social_score * WEIGHTS["social_preference"]
        + hobby_score * WEIGHTS["hobbies"]
    )

    reasons = []
    conflicts = []
    if study_score >= 90:
        reasons.append(f"Matching study style ({other.get('study_habit')})")
    if sleep_score >= 90:
        reasons.append(f"Aligned sleep schedule ({other.get('sleep_time')})")
    if clean_score >= 85 and other.get("cleanliness_level"):
        reasons.append(f"Compatible cleanliness ({other.get('cleanliness_level')}/5)")
    if shared:
        reasons.append(f"Shared interests: {', '.join(shared)}")
    if not reasons:
        reasons.append("Balanced lifestyle compatibility")

    if (
        me.get("smoking_preference")
        and other.get("smoking_preference")
        and me["smoking_preference"] != other["smoking_preference"]
    ):
        conflicts.append(f"Smoking preference differs ({other['smoking_preference']})")
        total = max(30, total - 12)

    if me.get("sleep_time") and other.get("sleep_time") and me["sleep_time"] != other["sleep_time"]:
        conflicts.append(f"Different sleep schedule ({other['sleep_time']})")

    if (
        me.get("noise_tolerance")
        and other.get("noise_tolerance")
        and me["noise_tolerance"] != other["noise_tolerance"]
    ):
        conflicts.append(f"Noise tolerance: {other['noise_tolerance']}")

    return {
        "id": other["id"],
        "score": total,
        "breakdown": {
            "Study Habits": study_score,
            "Sleep Schedule": sleep_score,
            "Cleanliness": clean_score,
            "Social Preferences": social_score,
            "Hobbies & Interests": hobby_score,
        },
        "reasons": reasons,
        "conflicts": conflicts,
    }


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"success": True, "service": "ResMate AI Matching Service"})


@app.route("/match", methods=["POST"])
def match():
    data = request.get_json(silent=True) or {}
    me = data.get("me") or {}
    candidates = data.get("candidates") or []
    results = [score_candidate(me, c) for c in candidates]
    return jsonify({"success": True, "results": results})


if __name__ == "__main__":
    port = int(os.getenv("AI_PORT", 5001))
    app.run(host="0.0.0.0", port=port)
