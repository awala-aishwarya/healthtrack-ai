# HealthTrack AI

An intelligent symptom assessment application that uses machine learning to suggest potential health conditions based on user-selected symptoms.

HealthTrack AI was developed as part of the AidenAI AI/ML technical assessment. It demonstrates an end-to-end machine learning workflow, REST API development, responsive frontend engineering, input validation, error handling, and persistent browser-local storage.

> **Medical Disclaimer:** This application is an educational prototype trained on synthetic data. It does not provide medical diagnoses. Model confidence scores are not clinically validated probabilities.

## 1. Features

- Interactive symptom selection from 30 supported symptoms.
- Search, select, remove, and clear symptoms.
- Input validation requiring at least one symptom.
- Random Forest-based condition prediction.
- Three ranked potential conditions with confidence scores.
- Dedicated prediction results page.
- Visual confidence indicators.
- Optional saving of assessments using browser localStorage.
- View and delete previously saved assessments.
- Graceful prediction failure handling.
- Responsive desktop and mobile layouts.
- REST API documentation through Swagger UI.

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, Lucide React |
| Routing | React Router |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Machine Learning | scikit-learn, Random Forest |
| Data Processing | Pandas, NumPy |
| Model Persistence | Joblib |
| Assessment Storage | Browser localStorage |
| Testing | Pytest, FastAPI TestClient, HTTPX |
| Version Control | Git, GitHub |

## 3. System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Symptom Checker]
    B --> C[Input Validation]
    C --> D[FastAPI REST API]
    D --> E[Symptom Normalization]
    E --> F[Binary Feature Encoding]
    F --> G[Random Forest Model]
    G --> H[Rank Top Three Conditions]
    H --> I[JSON API Response]
    I --> J[Prediction Results Page]
    J --> K[Optional Save Results]
    K --> L[Browser localStorage]
    L --> M[Saved Results Page]
    G -->|Model Failure| N[Graceful Error Response]
    N --> B
```

The frontend and backend are separated to maintain clear responsibilities.

The frontend manages symptom selection, navigation, validation feedback, prediction presentation, and saved assessments.

The backend handles request validation, symptom normalization, feature encoding, model inference, and structured API responses.

## 4. Project Structure

```text
healthtrack-ai/
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   └── prediction_service.py
│   │   ├── main.py
│   │   └── schemas.py
│   ├── data/
│   │   └── symptom_dataset.csv
│   ├── ml/
│   │   ├── symptom_config.py
│   │   ├── generate_dataset.py
│   │   └── train_model.py
│   ├── models/
│   │   ├── metrics.json
│   │   └── symptom_model.joblib
│   ├── tests/
│   │   └── test_api.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

The structure above highlights the main implementation files.

The trained Joblib model is generated locally and excluded from version control. Follow the training instructions below before starting the backend.

## 5. Dataset

The application uses a reproducible synthetic symptom-condition dataset rather than real patient records.

### Dataset characteristics

| Attribute | Value |
|---|---:|
| Generated records | 3,000 |
| Symptom features | 30 |
| Condition classes | 10 |
| Initial samples per condition | 300 |
| Missing values | 0 |
| Exact duplicate rows removed | 1,301 |
| Records after deduplication | 1,699 |
| Unique symptom feature vectors | 1,681 |
| Random seed | 42 |

Each symptom is represented as a binary feature:

- `1`: Symptom present.
- `0`: Symptom absent.

Synthetic samples are generated using condition-specific primary and secondary symptom profiles with controlled randomness.

Primary symptoms have a higher generation probability than secondary symptoms. A small probability is assigned to unrelated symptoms to introduce variability.

Every generated sample contains at least one symptom.

### Supported conditions

1. Common Cold
2. Influenza
3. Allergic Rhinitis
4. Migraine
5. Gastroenteritis
6. Acid Reflux
7. Sinusitis
8. Bronchitis
9. Urinary Tract Infection
10. Tension Headache

These condition profiles are illustrative and are not derived from clinically validated patient data.

## 6. Machine Learning Approach

### Model selection

A Random Forest classifier was selected because it:

- Works effectively with structured binary features.
- Captures nonlinear relationships between symptoms.
- Supports multiclass classification.
- Provides class probability estimates through `predict_proba()`.
- Requires relatively little preprocessing.
- Is suitable for a lightweight educational ML application.

### Training pipeline

1. Load the generated symptom dataset.
2. Validate feature columns, labels, binary values, and missing values.
3. Remove exact duplicate records.
4. Group identical symptom feature vectors.
5. Create a stratified, group-aware training and testing split.
6. Train the Random Forest classifier.
7. Evaluate the model on the held-out test set.
8. Save the trained model and evaluation metrics.

### Leakage prevention

Identical symptom feature vectors are assigned to the same group before splitting.

`StratifiedGroupKFold` is used to create the held-out split while maintaining class representation and preventing identical feature vectors from appearing in both training and testing sets.

The training script verifies that no feature groups overlap between the two sets.

### Model configuration

| Parameter | Value |
|---|---|
| Algorithm | RandomForestClassifier |
| Number of estimators | 200 |
| Maximum depth | 15 |
| Minimum samples per leaf | 2 |
| Class weight | balanced |
| Random state | 42 |
| Parallel processing | n_jobs=-1 |

### Evaluation results

| Metric | Actual result |
|---|---:|
| Training records | 1,359 |
| Testing records | 340 |
| Accuracy | 92.65% |
| Macro Precision | 92.71% |
| Macro Recall | 92.49% |
| Macro F1-score | 92.51% |
| Feature group overlap | None |

Detailed classification metrics and the confusion matrix are available in `backend/models/metrics.json`.

These metrics measure performance on a held-out synthetic dataset. They do not establish clinical accuracy or real-world diagnostic reliability.

## 7. Prediction Workflow

The prediction service performs the following operations:

1. Accepts selected symptoms.
2. Normalizes symptom names.
3. Removes duplicate symptom entries.
4. Rejects empty or unsupported symptoms.
5. Encodes the selected symptoms into an ordered binary feature vector.
6. Loads the trained Random Forest model.
7. Calculates class probabilities.
8. Validates the prediction output.
9. Ranks conditions by descending model confidence.
10. Returns the three highest-ranked conditions.

The confidence scores are converted into percentages and rounded to two decimal places.

Only the top three conditions are displayed. Their scores are not artificially normalized to total 100%.

The trained model is loaded lazily and cached to avoid repeatedly loading the model from disk.

## 8. Installation and Setup

### Prerequisites

- Python 3.12
- Node.js compatible with the installed Vite version
- npm
- Git

Development and testing were performed using:

- Windows 11
- Python 3.12.1
- Node.js 24.15.0
- npm 11.12.1

### Step 1: Obtain the repository

Clone or download this repository and open its root directory.

```powershell
cd healthtrack-ai
```

### Step 2: Create a Python virtual environment

```powershell
py -3.12 -m venv venv
```

Activate the environment on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use a process-scoped execution policy:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\venv\Scripts\Activate.ps1
```

For Linux or macOS:

```bash
python3.12 -m venv venv
source venv/bin/activate
```

### Step 3: Install backend dependencies

From the project root:

```bash
python -m pip install -r backend/requirements.txt
```

### Step 4: Generate the synthetic dataset

```bash
python -m backend.ml.generate_dataset
```

This creates the reproducible dataset at:

```text
backend/data/symptom_dataset.csv
```

### Step 5: Train the machine learning model

```bash
python -m backend.ml.train_model
```

This generates:

```text
backend/models/symptom_model.joblib
backend/models/metrics.json
```

The training step is required because the generated model artifact is excluded from Git.

### Step 6: Start the backend

From the project root:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

http://127.0.0.1:8000

Swagger API documentation:

http://127.0.0.1:8000/docs

### Step 7: Install frontend dependencies

Open a separate terminal:

```bash
cd frontend
npm ci
```

### Step 8: Start the frontend

```bash
npm run dev -- --port 5173 --strictPort
```

Open:

http://localhost:5173/

Keep both the frontend and backend servers running.

The frontend uses `http://127.0.0.1:8000` as its default API base URL.

An alternative API base URL can be configured using the `VITE_API_BASE_URL` environment variable.

## 9. API Documentation

### Available endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check API availability |
| GET | /api/symptoms | Retrieve supported symptoms |
| POST | /api/predict | Predict potential conditions |

### Health endpoint

Example response:

```json
{
  "status": "ok",
  "service": "HealthTrack AI"
}
```

This endpoint checks API liveness, not model readiness.

### Prediction endpoint

Request:

```json
{
  "symptoms": ["fever", "cough", "fatigue"]
}
```

Actual verified response:

```json
{
  "success": true,
  "symptoms": ["fever", "cough", "fatigue"],
  "predictions": [
    {
      "condition": "Bronchitis",
      "confidence": 46.04
    },
    {
      "condition": "Influenza",
      "confidence": 12.83
    },
    {
      "condition": "Sinusitis",
      "confidence": 9.11
    }
  ],
  "disclaimer": "These suggestions are generated by a machine learning model trained on synthetic data. Confidence scores are not clinically validated probabilities. This application does not provide medical diagnoses. Consult a qualified healthcare professional for medical advice."
}
```

### Empty symptom validation

Request:

```json
{
  "symptoms": []
}
```

HTTP status: `400 Bad Request`

Response:

```json
{
  "success": false,
  "message": "Please enter at least one symptom"
}
```

### Model failure

HTTP status: `503 Service Unavailable`

Response:

```json
{
  "success": false,
  "message": "Unable to predict conditions at this time"
}
```

### Error handling

| HTTP status | Description |
|---|---|
| 200 | Successful request |
| 400 | Empty or unsupported symptoms |
| 422 | Invalid request structure |
| 503 | Model unavailable or inference failure |
| 500 | Unexpected server error |

The frontend displays user-friendly errors without exposing internal exception details.

## 10. Example Predictions

The following outputs were observed during application testing.

| Selected symptoms | First prediction | Second prediction | Third prediction |
|---|---|---|---|
| Fever, Cough, Fatigue | Bronchitis (46.04%) | Influenza (12.83%) | Sinusitis (9.11%) |
| Neck Pain, Facial Pain, Sound Sensitivity | Tension Headache (50.34%) | Sinusitis (19.84%) | Migraine (17.49%) |
| Chills, Sneezing, Cough | Common Cold (25.98%) | Allergic Rhinitis (20.28%) | Influenza (15.32%) |
| Runny Nose, Nasal Congestion, Body Aches | Common Cold (25.51%) | Allergic Rhinitis (20.03%) | Bronchitis (17.85%) |

These are synthetic-model outputs and should not be interpreted as medical recommendations.

## 11. Saving Assessments

Users can optionally save prediction results from the dedicated results page.

Saved assessments contain:

- Selected symptoms.
- Predicted conditions.
- Model confidence scores.
- Unique assessment identifier.
- Saved date and time.
- Medical disclaimer.

Assessments are stored using browser localStorage.

The application supports viewing previously saved assessments, individual deletion, clearing all saved assessments, and duplicate prevention.

No account registration or external database is required.

Browser-local storage is not encrypted by this application. Users should avoid saving sensitive personal health information on shared devices.

## 12. Testing and Verification

### Automated backend tests

Run from the project root with the virtual environment activated:

```bash
python -m pytest backend/tests -v
```

Latest observed result:

```text
21 passed, 1 warning in 5.43s
```

### Test coverage

| Test category | Number of tests |
|---|---:|
| Health endpoint | 1 |
| Supported symptoms | 1 |
| Successful predictions | 4 |
| Empty symptom validation | 3 |
| Unsupported symptoms | 1 |
| Symptom normalization | 1 |
| Invalid request validation | 6 |
| Missing model handling | 1 |
| Model inference failure | 1 |
| CORS validation | 2 |
| Total | 21 |

### Frontend verification

From the frontend directory:

```bash
npm run lint
npm run build
```

Latest observed results:

- ESLint: zero errors and zero warnings.
- TypeScript compilation: successful.
- Production build: successful.
- Build duration: 1.20 seconds.

### Manual application verification

The following behaviours were verified during development:

- Symptom selection and submission.
- Empty input validation.
- Dynamic prediction results for different symptom combinations.
- Display of three ranked conditions and confidence scores.
- Saving and displaying assessments.
- Graceful model failure handling.
- Successful prediction after model restoration.
- Desktop and mobile-emulated layouts.
- Medical disclaimer presentation.

### Failure and recovery testing

The trained model artifact was temporarily renamed, and the backend was restarted.

Submitting a valid assessment produced:

```text
503 Service Unavailable
```

The frontend displayed:

```text
Unable to predict conditions at this time
```

The application remained responsive and retained the selected symptoms.

After restoring the model and restarting the backend, the same prediction request returned:

```text
200 OK
```

The original prediction scores were restored.

### Known testing warning

The automated test suite produces a Starlette deprecation warning related to HTTPX usage with TestClient.

All 21 tests pass. The working dependency configuration was retained to avoid introducing unnecessary compatibility changes before submission.

## 13. Security and Correctness

- Backend request validation using Pydantic.
- Rejection of unsupported and empty symptom inputs.
- Validation of model output and confidence values.
- Restricted CORS configuration for local frontend origins.
- Structured error responses.
- No database credentials or external API keys required.
- No authentication or collection of patient identities.
- Optional browser-local assessment storage.
- Generated model files and virtual environments excluded from Git.

The Joblib artifact should only be loaded from a trusted source. The recommended approach is to generate it locally using the included training script.

## 14. Key Technical Decisions

| Decision | Rationale |
|---|---|
| Random Forest | Suitable for structured binary symptom features and multiclass prediction |
| Synthetic dataset | Meets the mock-data requirement without using private patient records |
| Group-aware splitting | Prevents identical feature vectors from crossing training and testing sets |
| FastAPI | Provides request validation, structured responses, and interactive API documentation |
| React and TypeScript | Supports reusable UI components and typed API integration |
| Lazy model loading | Avoids repeated model loading and enables graceful inference failure handling |
| localStorage | Meets the saving requirement without unnecessary database infrastructure |
| Top-three predictions | Provides multiple ranked potential conditions as required |
| Separate frontend and backend | Improves maintainability and separation of responsibilities |

## 15. Assignment Requirement Coverage

| Priority | Requirement | Implementation |
|---|---|---|
| Must | Symptom input form | Interactive symptom checker |
| Must | At least one symptom validation | Frontend and backend validation |
| Must | Required validation message | Exact specified message |
| Must | ML model trained on mock data | Random Forest and synthetic dataset |
| Must | Conditions with confidence scores | Ranked model predictions |
| Should | Dedicated results page | Prediction results route |
| Should | At least three potential conditions | Three ranked predictions |
| Should | Save results | Browser localStorage |
| Should | Graceful model failure | Structured API error and frontend feedback |
| Could | README documentation | Included |
| Could | Setup and training instructions | Included |
| Could | Example inputs and outputs | Included |

## 16. AI Usage Disclosure

ChatGPT by OpenAI was used as an AI-assisted development tool throughout this project.

### Areas of AI assistance

- Project planning and architecture.
- Synthetic dataset generation logic.
- Machine learning training and evaluation code.
- FastAPI endpoint implementation.
- React and TypeScript component development.
- Responsive UI design.
- Browser-local storage implementation.
- Automated test development.
- Debugging and lint error resolution.
- Documentation preparation.

### Verification and developer involvement

AI-generated suggestions and code were integrated into the local project and verified through actual execution.

The development process included:

- Running dataset generation and inspecting dataset statistics.
- Executing model training and checking actual evaluation metrics.
- Verifying feature-group separation.
- Testing API responses and input validation.
- Running all 21 automated backend tests.
- Correcting frontend error handling to satisfy ESLint.
- Running TypeScript compilation and production builds.
- Manually testing multiple symptom combinations.
- Verifying saved assessment functionality.
- Simulating model failure and confirming successful recovery.
- Checking responsive layouts using browser mobile emulation.
- Refining the medical disclaimer.
- Maintaining incremental Git commits.

The reported metrics, test results, and prediction examples are based on observed local execution rather than fabricated or estimated results.

ChatGPT was used during development only. The application's runtime prediction system uses the locally trained Random Forest model and does not require an LLM API.

## 17. Limitations

- The dataset is synthetic and does not represent real clinical populations.
- Only 30 predefined symptoms and 10 condition classes are supported.
- The model does not consider age, medical history, symptom duration, or severity.
- Model confidence scores are not clinically calibrated probabilities.
- Unrepresented conditions cannot be predicted reliably.
- Saved assessments are limited to the current browser.
- The application is not intended for clinical or production healthcare use.

## 18. Author

**Awala Aishwarya**

B.Tech — Computer Science and Engineering
Artificial Intelligence and Machine Learning


---

HealthTrack AI is an educational machine learning prototype, not a substitute for professional medical advice, diagnosis, or treatment.
