"""Request and response schemas for the HealthTrack AI API."""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


SymptomText = Annotated[
    str,
    Field(max_length=80),
]


class PredictionRequest(BaseModel):
    """Symptoms submitted by the user."""

    model_config = ConfigDict(extra="forbid")

    symptoms: list[SymptomText] = Field(
        default_factory=list,
        max_length=30,
    )


class ConditionPrediction(BaseModel):
    """A potential condition and its model confidence."""

    condition: str

    confidence: float = Field(
        ge=0,
        le=100,
    )


class PredictionResponse(BaseModel):
    """Successful prediction response."""

    success: bool = True

    symptoms: list[str]

    predictions: list[ConditionPrediction] = Field(
        min_length=3,
        max_length=3,
    )

    disclaimer: str


class SymptomItem(BaseModel):
    """A supported symptom and its display label."""

    id: str
    label: str


class SymptomsResponse(BaseModel):
    """Available symptoms for the frontend."""

    symptoms: list[SymptomItem]


class HealthResponse(BaseModel):
    """Backend health status."""

    status: str
    service: str
