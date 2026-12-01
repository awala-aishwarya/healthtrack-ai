"""Synthetic symptom vocabulary and condition profiles.

These profiles are illustrative and are not clinical diagnostic rules.
"""

SYMPTOMS = [
    "fever",
    "cough",
    "sore_throat",
    "runny_nose",
    "sneezing",
    "nasal_congestion",
    "headache",
    "fatigue",
    "body_aches",
    "chills",
    "itchy_eyes",
    "watery_eyes",
    "nausea",
    "vomiting",
    "diarrhea",
    "abdominal_pain",
    "loss_of_appetite",
    "light_sensitivity",
    "sound_sensitivity",
    "dizziness",
    "heartburn",
    "acid_regurgitation",
    "bloating",
    "facial_pain",
    "mucus_production",
    "painful_urination",
    "frequent_urination",
    "urinary_urgency",
    "neck_pain",
    "muscle_tension",
]

CONDITION_PROFILES = {
    "Common Cold": {
        "primary": [
            "runny_nose",
            "sneezing",
            "nasal_congestion",
            "sore_throat",
        ],
        "secondary": [
            "cough",
            "headache",
            "fatigue",
        ],
    },
    "Influenza": {
        "primary": [
            "fever",
            "body_aches",
            "fatigue",
            "chills",
        ],
        "secondary": [
            "cough",
            "headache",
            "sore_throat",
            "loss_of_appetite",
        ],
    },
    "Allergic Rhinitis": {
        "primary": [
            "sneezing",
            "itchy_eyes",
            "watery_eyes",
            "runny_nose",
        ],
        "secondary": [
            "nasal_congestion",
            "cough",
            "headache",
        ],
    },
    "Migraine": {
        "primary": [
            "headache",
            "light_sensitivity",
            "sound_sensitivity",
            "nausea",
        ],
        "secondary": [
            "vomiting",
            "dizziness",
            "fatigue",
        ],
    },
    "Gastroenteritis": {
        "primary": [
            "diarrhea",
            "vomiting",
            "abdominal_pain",
            "nausea",
        ],
        "secondary": [
            "fever",
            "fatigue",
            "loss_of_appetite",
            "chills",
        ],
    },
    "Acid Reflux": {
        "primary": [
            "heartburn",
            "acid_regurgitation",
        ],
        "secondary": [
            "bloating",
            "nausea",
            "cough",
            "sore_throat",
            "abdominal_pain",
        ],
    },
    "Sinusitis": {
        "primary": [
            "facial_pain",
            "nasal_congestion",
            "headache",
        ],
        "secondary": [
            "runny_nose",
            "fever",
            "fatigue",
            "cough",
            "mucus_production",
        ],
    },
    "Bronchitis": {
        "primary": [
            "cough",
            "mucus_production",
        ],
        "secondary": [
            "fatigue",
            "fever",
            "sore_throat",
            "body_aches",
        ],
    },
    "Urinary Tract Infection": {
        "primary": [
            "painful_urination",
            "frequent_urination",
            "urinary_urgency",
        ],
        "secondary": [
            "abdominal_pain",
            "fatigue",
            "fever",
        ],
    },
    "Tension Headache": {
        "primary": [
            "headache",
            "neck_pain",
            "muscle_tension",
        ],
        "secondary": [
            "fatigue",
            "light_sensitivity",
        ],
    },
}

RANDOM_SEED = 42
SAMPLES_PER_CONDITION = 300
