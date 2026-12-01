"""Train and evaluate the HealthTrack AI classifier."""

import json
from pathlib import Path

import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)

from backend.ml.symptom_config import (
    SYMPTOMS,
    CONDITION_PROFILES,
    RANDOM_SEED,
)


BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "data" / "symptom_dataset.csv"
MODEL_PATH = BASE_DIR / "models" / "symptom_model.joblib"
METRICS_PATH = BASE_DIR / "models" / "metrics.json"


def load_dataset() -> pd.DataFrame:
    """Load and validate the synthetic dataset."""

    if not DATA_PATH.exists():
        raise FileNotFoundError(
            "Dataset not found. Run generate_dataset first."
        )

    dataset = pd.read_csv(DATA_PATH)

    required_columns = [*SYMPTOMS, "condition"]

    if not set(required_columns).issubset(dataset.columns):
        raise ValueError("Dataset columns are invalid")

    if dataset[required_columns].isnull().any().any():
        raise ValueError("Dataset contains missing values")

    if not dataset[SYMPTOMS].isin([0, 1]).all().all():
        raise ValueError("Symptom features must be binary")

    if not (dataset[SYMPTOMS].sum(axis=1) > 0).all():
        raise ValueError("Dataset contains empty symptom records")

    if set(dataset["condition"]) != set(CONDITION_PROFILES):
        raise ValueError("Dataset condition labels are invalid")

    return dataset[required_columns]


def prepare_data(dataset: pd.DataFrame):
    """Remove duplicates and create a leakage-safe split."""

    original_count = len(dataset)

    dataset = dataset.drop_duplicates().reset_index(drop=True)

    X = dataset[SYMPTOMS].astype(int)
    y = dataset["condition"]

    # Identical symptom vectors receive the same group ID.
    groups = pd.util.hash_pandas_object(
        X,
        index=False,
    ).to_numpy()

    splitter = StratifiedGroupKFold(
        n_splits=5,
        shuffle=True,
        random_state=RANDOM_SEED,
    )

    train_indices, test_indices = next(
        splitter.split(X, y, groups=groups)
    )

    X_train = X.iloc[train_indices]
    X_test = X.iloc[test_indices]

    y_train = y.iloc[train_indices]
    y_test = y.iloc[test_indices]

    train_groups = set(groups[train_indices])
    test_groups = set(groups[test_indices])

    if train_groups.intersection(test_groups):
        raise ValueError("Data leakage detected")

    expected_classes = set(CONDITION_PROFILES)

    if (
        set(y_train) != expected_classes
        or set(y_test) != expected_classes
    ):
        raise ValueError(
            "Training or testing split is missing conditions"
        )

    print("\nData preprocessing:")
    print(f"Original records: {original_count}")
    print(f"Duplicates removed: {original_count - len(dataset)}")
    print(f"Records after cleaning: {len(dataset)}")
    print(f"Unique symptom combinations: {len(set(groups))}")
    print(f"Training samples: {len(X_train)}")
    print(f"Testing samples: {len(X_test)}")
    print("Data leakage check: PASSED")

    return X_train, X_test, y_train, y_test


def train_model(X_train, y_train):
    """Train a multiclass Random Forest classifier."""

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=RANDOM_SEED,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    return model


def evaluate_model(model, X_test, y_test) -> dict:
    """Evaluate the model on held-out synthetic records."""

    predictions = model.predict(X_test)

    metrics = {
        "accuracy": float(
            accuracy_score(y_test, predictions)
        ),
        "precision_macro": float(
            precision_score(
                y_test,
                predictions,
                average="macro",
                zero_division=0,
            )
        ),
        "recall_macro": float(
            recall_score(
                y_test,
                predictions,
                average="macro",
                zero_division=0,
            )
        ),
        "f1_macro": float(
            f1_score(
                y_test,
                predictions,
                average="macro",
                zero_division=0,
            )
        ),
        "classification_report": classification_report(
            y_test,
            predictions,
            output_dict=True,
            zero_division=0,
        ),
        "confusion_matrix": confusion_matrix(
            y_test,
            predictions,
            labels=model.classes_,
        ).tolist(),
        "classes": model.classes_.tolist(),
    }

    print("\nModel evaluation:")
    print(f"Accuracy: {metrics['accuracy']:.4f}")
    print(f"Macro Precision: {metrics['precision_macro']:.4f}")
    print(f"Macro Recall: {metrics['recall_macro']:.4f}")
    print(f"Macro F1-score: {metrics['f1_macro']:.4f}")

    print("\nClassification report:")
    print(
        classification_report(
            y_test,
            predictions,
            zero_division=0,
        )
    )

    return metrics


def main() -> None:
    """Run the complete model training pipeline."""

    print("HealthTrack AI - Model Training")

    dataset = load_dataset()

    X_train, X_test, y_train, y_test = prepare_data(
        dataset
    )

    print("\nTraining Random Forest classifier...")

    model = train_model(X_train, y_train)

    print("Model training completed successfully")

    metrics = evaluate_model(
        model,
        X_test,
        y_test,
    )

    metrics["training_samples"] = len(X_train)
    metrics["testing_samples"] = len(X_test)
    metrics["feature_count"] = len(SYMPTOMS)
    metrics["random_seed"] = RANDOM_SEED
    metrics["dataset_type"] = "synthetic"
    metrics["data_leakage_check"] = "passed"

    MODEL_PATH.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    artifact = {
        "model": model,
        "symptoms": SYMPTOMS,
        "model_name": "Random Forest Classifier",
        "dataset_type": "synthetic",
    }

    joblib.dump(artifact, MODEL_PATH)

    with METRICS_PATH.open(
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(metrics, file, indent=4)

    print(f"\nModel saved to: {MODEL_PATH}")
    print(f"Evaluation metrics saved to: {METRICS_PATH}")
    print("\nTraining pipeline completed successfully")


if __name__ == "__main__":
    main()
