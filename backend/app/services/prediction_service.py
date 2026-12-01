"""Load the trained model and generate symptom-based predictions."""

from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from backend.ml.symptom_config import SYMPTOMS


MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "models"
    / "symptom_model.joblib"
)

EMPTY_SYMPTOMS_MESSAGE = "Please enter at least one symptom"

PREDICTION_ERROR_MESSAGE = (
    "Unable to predict conditions at this time"
)


class PredictionError(Exception):
    """Raised when condition predictions cannot be generated."""


class SymptomValidationError(ValueError):
    """Raised when the supplied symptoms are invalid."""


@lru_cache(maxsize=1)
def load_model():
    """Load and cache the locally trained model artifact."""

    if not MODEL_PATH.exists():
        raise PredictionError(PREDICTION_ERROR_MESSAGE)

    try:
        artifact = joblib.load(MODEL_PATH)

        if artifact["symptoms"] != SYMPTOMS:
            raise ValueError("Model feature configuration mismatch")

        model = artifact["model"]

        if not callable(getattr(model, "predict_proba", None)):
            raise ValueError("Invalid model artifact")

        if len(model.classes_) < 3:
            raise ValueError("Insufficient model classes")

        return model

    except Exception as exc:
        raise PredictionError(
            PREDICTION_ERROR_MESSAGE
        ) from exc


def normalize_symptoms(symptoms: list[str]) -> list[str]:
    """Normalize symptom names and remove duplicate values."""

    normalized = []

    for symptom in symptoms:
        value = "_".join(
            symptom.strip().lower().split()
        )

        if value and value not in normalized:
            normalized.append(value)

    if not normalized:
        raise SymptomValidationError(
            EMPTY_SYMPTOMS_MESSAGE
        )

    unsupported = [
        symptom
        for symptom in normalized
        if symptom not in SYMPTOMS
    ]

    if unsupported:
        raise SymptomValidationError(
            "Unsupported symptoms: "
            + ", ".join(unsupported)
        )

    return normalized


def encode_symptoms(symptoms: list[str]) -> pd.DataFrame:
    """Convert symptoms into the model's binary feature format."""

    selected = set(symptoms)

    features = {
        symptom: int(symptom in selected)
        for symptom in SYMPTOMS
    }

    return pd.DataFrame(
        [features],
        columns=SYMPTOMS,
    )


def predict_conditions(symptoms: list[str]) -> list[dict]:
    """Return the three highest-scoring potential conditions."""

    normalized = normalize_symptoms(symptoms)

    features = encode_symptoms(normalized)

    try:
        model = load_model()

        probabilities = np.asarray(
            model.predict_proba(features)[0],
            dtype=float,
        )

        if (
            len(probabilities) != len(model.classes_)
            or len(probabilities) < 3
            or not np.isfinite(probabilities).all()
            or np.any(probabilities < 0)
            or np.any(probabilities > 1)
            or not np.isclose(probabilities.sum(), 1.0)
        ):
            raise PredictionError(
                PREDICTION_ERROR_MESSAGE
            )

        top_indices = np.argsort(
            -probabilities,
            kind="stable",
        )[:3]

        results = [
            {
                "condition": str(model.classes_[index]),
                "confidence": round(
                    float(probabilities[index]) * 100,
                    2,
                ),
            }
            for index in top_indices
        ]

        return results

    except Exception as exc:
        raise PredictionError(
            PREDICTION_ERROR_MESSAGE
        ) from exc
