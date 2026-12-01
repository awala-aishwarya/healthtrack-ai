"""Automated API tests for HealthTrack AI."""

import pytest

from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.services import prediction_service
from backend.ml.symptom_config import SYMPTOMS


client = TestClient(app)


def test_health_endpoint():
    """Verify backend availability."""

    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_supported_symptoms():
    """Verify the supported symptom vocabulary."""

    response = client.get("/api/symptoms")

    assert response.status_code == 200

    symptoms = response.json()["symptoms"]

    assert len(symptoms) == 30
    assert {item["id"] for item in symptoms} == set(SYMPTOMS)

    assert all(item["label"] for item in symptoms)


@pytest.mark.parametrize(
    "symptoms",
    [
        ["fever", "cough", "fatigue"],
        ["headache", "light sensitivity", "nausea"],
        ["sneezing", "itchy eyes", "runny nose"],
        ["fever"],
    ],
)
def test_successful_prediction(symptoms):
    """Verify three ranked predictions for valid inputs."""

    response = client.post(
        "/api/predict",
        json={"symptoms": symptoms},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert len(data["predictions"]) == 3

    predictions = data["predictions"]

    scores = [
        item["confidence"]
        for item in predictions
    ]

    assert all(0 <= score <= 100 for score in scores)
    assert scores == sorted(scores, reverse=True)

    assert len({
        item["condition"]
        for item in predictions
    }) == 3

    assert sum(scores) <= 100.02
    assert "synthetic data" in data["disclaimer"]


@pytest.mark.parametrize(
    "payload",
    [
        {"symptoms": []},
        {"symptoms": ["", "   "]},
        {},
    ],
)
def test_empty_symptoms(payload):
    """Verify the exact required empty-input message."""

    response = client.post(
        "/api/predict",
        json=payload,
    )

    assert response.status_code == 400

    assert response.json() == {
        "success": False,
        "message": "Please enter at least one symptom",
    }


def test_unsupported_symptoms():
    """Reject unsupported symptom values."""

    response = client.post(
        "/api/predict",
        json={"symptoms": ["unknown_symptom"]},
    )

    assert response.status_code == 400
    assert response.json()["success"] is False

    assert response.json()["message"] == (
        "Unsupported symptoms: unknown_symptom"
    )


def test_symptom_normalization():
    """Verify case normalization and duplicate removal."""

    response = client.post(
        "/api/predict",
        json={
            "symptoms": [
                " Fever ",
                "FEVER",
                "Runny Nose",
                "cough",
            ]
        },
    )

    assert response.status_code == 200

    assert response.json()["symptoms"] == [
        "fever",
        "runny_nose",
        "cough",
    ]


@pytest.mark.parametrize(
    "payload",
    [
        {"symptoms": "fever"},
        {"symptoms": None},
        {"symptoms": [123]},
        {"symptoms": ["fever"] * 31},
        {"symptoms": ["x" * 81]},
        {"symptoms": ["fever"], "extra": True},
    ],
)
def test_invalid_request(payload):
    """Reject malformed and oversized symptom inputs."""

    response = client.post(
        "/api/predict",
        json=payload,
    )

    assert response.status_code == 422
    assert response.json()["success"] is False


def test_missing_model(monkeypatch, tmp_path):
    """Simulate a missing model without modifying real files."""

    prediction_service.load_model.cache_clear()

    monkeypatch.setattr(
        prediction_service,
        "MODEL_PATH",
        tmp_path / "missing_model.joblib",
    )

    try:
        response = client.post(
            "/api/predict",
            json={"symptoms": ["fever"]},
        )

        assert response.status_code == 503

        assert response.json() == {
            "success": False,
            "message": (
                "Unable to predict conditions at this time"
            ),
        }

    finally:
        prediction_service.load_model.cache_clear()


def test_model_inference_failure(monkeypatch):
    """Simulate a failure during model inference."""

    class BrokenModel:

        def predict_proba(self, features):
            raise RuntimeError("Simulated inference failure")

    monkeypatch.setattr(
        prediction_service,
        "load_model",
        lambda: BrokenModel(),
    )

    response = client.post(
        "/api/predict",
        json={"symptoms": ["fever", "cough"]},
    )

    assert response.status_code == 503

    assert response.json() == {
        "success": False,
        "message": (
            "Unable to predict conditions at this time"
        ),
    }

    assert "RuntimeError" not in response.text
    assert "Simulated inference failure" not in response.text


def test_allowed_cors_origin():
    """Verify access from the local React frontend."""

    response = client.options(
        "/api/predict",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == "http://localhost:5173"


def test_disallowed_cors_origin():
    """Verify that an unknown origin is not authorized."""

    response = client.options(
        "/api/predict",
        headers={
            "Origin": "https://untrusted.example",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.status_code == 400

    assert "access-control-allow-origin" not in response.headers
