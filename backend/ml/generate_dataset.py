"""Generate a reproducible mock symptom-condition dataset."""

from pathlib import Path

import numpy as np
import pandas as pd

from backend.ml.symptom_config import (
    CONDITION_PROFILES,
    RANDOM_SEED,
    SAMPLES_PER_CONDITION,
    SYMPTOMS,
)


DATA_PATH = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "symptom_dataset.csv"
)


def generate_dataset(
    samples_per_condition: int = SAMPLES_PER_CONDITION,
    seed: int = RANDOM_SEED,
) -> pd.DataFrame:
    """Generate balanced synthetic records for all conditions."""

    if samples_per_condition <= 0:
        raise ValueError("Samples per condition must be positive")

    rng = np.random.default_rng(seed)
    records = []

    for condition, profile in CONDITION_PROFILES.items():
        primary = set(profile["primary"])
        secondary = set(profile["secondary"])

        for _ in range(samples_per_condition):
            record = {}

            for symptom in SYMPTOMS:
                if symptom in primary:
                    probability = 0.80
                elif symptom in secondary:
                    probability = 0.35
                else:
                    probability = 0.02

                record[symptom] = int(
                    rng.random() < probability
                )

            # Ensure every synthetic record has at least one symptom.
            if not any(record.values()):
                selected = str(rng.choice(profile["primary"]))
                record[selected] = 1

            record["condition"] = condition
            records.append(record)

    dataset = pd.DataFrame(
        records,
        columns=[*SYMPTOMS, "condition"],
    )

    return dataset.sample(
        frac=1,
        random_state=seed,
    ).reset_index(drop=True)


def main() -> None:
    """Generate, validate and save the dataset."""

    dataset = generate_dataset()

    assert not dataset.isnull().any().any(), (
        "Dataset contains missing values"
    )

    assert dataset[SYMPTOMS].isin([0, 1]).all().all(), (
        "Symptom features must be binary"
    )

    assert (dataset[SYMPTOMS].sum(axis=1) > 0).all(), (
        "A record contains no symptoms"
    )

    DATA_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    dataset.to_csv(DATA_PATH, index=False)

    print("Dataset generated successfully")
    print(f"Saved to: {DATA_PATH}")
    print(f"Total records: {len(dataset)}")
    print(f"Symptom features: {len(SYMPTOMS)}")
    print(f"Health conditions: {dataset['condition'].nunique()}")
    print(f"Missing values: {dataset.isnull().sum().sum()}")
    print(f"Duplicate records: {dataset.duplicated().sum()}")

    print("\nClass distribution:")
    print(dataset["condition"].value_counts().sort_index())

    print("\nFirst five records:")
    print(dataset.head().to_string(index=False))


if __name__ == "__main__":
    main()
