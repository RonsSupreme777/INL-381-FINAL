"""
INL Student Progress Tracker — Risk Level Predictor
====================================================
Phase 2: Train a Logistic Regression model to predict Risk_Level
         (0 = Low Risk, 1 = High Risk)

Features used:
  - Attendance_Percentage  (0-100)   "Attendance"
  - Assignment_Average     (0-100)   "Marks"
  - Late_Submissions       (0-6)     "Late Submissions"

Run from anywhere:
    python train_model.py

Outputs (written next to this script):
  - risk_model.pkl          the trained pipeline, ready for predict.py
  - model_evaluation.png    confusion matrix + coefficients + CV scores
"""

import os
import pandas as pd
import numpy as np
import joblib
import warnings
warnings.filterwarnings('ignore')

from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    roc_auc_score,
    ConfusionMatrixDisplay,
)
import matplotlib
matplotlib.use('Agg')           # non-interactive backend (no display needed)
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches

# ──────────────────────────────────────────────────────────────
# PATHS — everything is resolved relative to THIS file so the
# script runs identically on a laptop or on the backend server.
# ──────────────────────────────────────────────────────────────
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH  = os.path.join(SCRIPT_DIR, 'data', 'balanced_student_dataset.csv')
MODEL_PATH = os.path.join(SCRIPT_DIR, 'risk_model.pkl')
CHART_PATH = os.path.join(SCRIPT_DIR, 'model_evaluation.png')

# ──────────────────────────────────────────────────────────────
# 1. LOAD DATA
# ──────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 1 — LOADING DATA")
print("=" * 60)

if not os.path.exists(DATA_PATH):
    raise FileNotFoundError(
        f"Could not find the dataset at:\n  {DATA_PATH}\n"
        "Drop the Phase-1 'balanced_student_dataset.csv' into the ml/data/ folder."
    )

df = pd.read_csv(DATA_PATH)

print(f"\nDataset    : {DATA_PATH}")
print(f"Rows loaded : {len(df)}")
print(f"Columns     : {list(df.columns)}")
print(f"\nClass distribution (Risk_Level):")
counts = df['Risk_Level'].value_counts().sort_index()
for label, count in counts.items():
    name = "Low Risk (0)" if label == 0 else "High Risk (1)"
    print(f"  {name}: {count} students ({count/len(df)*100:.1f}%)")

print("\nFeature summary:")
features = ['Attendance_Percentage', 'Assignment_Average', 'Late_Submissions']
print(df[features + ['Risk_Level']].describe().round(2).to_string())

# ──────────────────────────────────────────────────────────────
# 2. PREPARE DATA
# ──────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 2 — PREPARING DATA")
print("=" * 60)

X = df[features]
y = df['Risk_Level']

# Stratified split → preserves class ratio in both train and test sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

print(f"\nTraining set : {len(X_train)} samples")
print(f"Test set     : {len(X_test)} samples")
print(f"Train class split → Low: {sum(y_train==0)}, High: {sum(y_train==1)}")
print(f"Test class split  → Low: {sum(y_test==0)}, High: {sum(y_test==1)}")

# ──────────────────────────────────────────────────────────────
# 3. BUILD PIPELINE (Scaler + Model)
# ──────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 3 — BUILDING MODEL PIPELINE")
print("=" * 60)
print("""
Pipeline design:
  [1] StandardScaler  → rescales each feature to mean=0, std=1.
                        Critical for Logistic Regression because features
                        on different scales (0-100 vs 0-6) would otherwise
                        bias the coefficients.

  [2] LogisticRegression (C=1.0, class_weight='balanced')
      - class_weight='balanced' → compensates for any class imbalance
      - solver='lbfgs', max_iter=1000 → reliable convergence
""")

pipeline = Pipeline([
    ('scaler',  StandardScaler()),
    ('model',   LogisticRegression(
                    C=1.0,
                    class_weight='balanced',
                    solver='lbfgs',
                    max_iter=1000,
                    random_state=42
                )),
])

# ──────────────────────────────────────────────────────────────
# 4. CROSS-VALIDATION (before final fit)
# ──────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 4 — CROSS-VALIDATION (5-Fold Stratified)")
print("=" * 60)

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
cv_accuracy = cross_val_score(pipeline, X, y, cv=cv, scoring='accuracy')
cv_roc_auc  = cross_val_score(pipeline, X, y, cv=cv, scoring='roc_auc')
cv_f1       = cross_val_score(pipeline, X, y, cv=cv, scoring='f1')

print(f"  Accuracy  : {cv_accuracy.mean():.4f} ± {cv_accuracy.std():.4f}  (folds: {[f'{v:.3f}' for v in cv_accuracy]})")
print(f"  ROC-AUC   : {cv_roc_auc.mean():.4f} ± {cv_roc_auc.std():.4f}  (folds: {[f'{v:.3f}' for v in cv_roc_auc]})")
print(f"  F1-Score  : {cv_f1.mean():.4f} ± {cv_f1.std():.4f}  (folds: {[f'{v:.3f}' for v in cv_f1]})")

# ──────────────────────────────────────────────────────────────
# 5. TRAIN FINAL MODEL
# ──────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 5 — TRAINING FINAL MODEL ON TRAINING SET")
print("=" * 60)

pipeline.fit(X_train, y_train)
print("\nModel trained successfully.")

model = pipeline.named_steps['model']
coefs = model.coef_[0]

print("\nFeature Importance (standardised coefficients):")
print("  POSITIVE → increases High Risk probability")
print("  NEGATIVE → decreases High Risk probability\n")
for feat, coef in sorted(zip(features, coefs), key=lambda x: abs(x[1]), reverse=True):
    direction = "increases risk" if coef > 0 else "decreases risk"
    bar = "#" * int(abs(coef) * 5)
    print(f"  {feat:<26} {coef:+.4f}  {direction}  {bar}")

# ──────────────────────────────────────────────────────────────
# 6. EVALUATE ON TEST SET
# ──────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 6 — EVALUATION ON HELD-OUT TEST SET")
print("=" * 60)

y_pred      = pipeline.predict(X_test)
y_pred_prob = pipeline.predict_proba(X_test)[:, 1]

accuracy = accuracy_score(y_test, y_pred)
roc_auc  = roc_auc_score(y_test, y_pred_prob)

print(f"\n  Test Accuracy  : {accuracy:.4f} ({accuracy*100:.1f}%)")
print(f"  ROC-AUC Score  : {roc_auc:.4f}")
print(f"\n  Target benchmark: Accuracy >= 75%, ROC-AUC >= 0.70")
print(f"  Accuracy  -> {'PASS' if accuracy >= 0.75 else 'BELOW TARGET'}")
print(f"  ROC-AUC   -> {'PASS' if roc_auc  >= 0.70 else 'BELOW TARGET'}")

print("\nDetailed Classification Report:")
print(classification_report(y_test, y_pred, target_names=['Low Risk (0)', 'High Risk (1)']))

cm = confusion_matrix(y_test, y_pred)
print("Confusion Matrix:")
print(f"  True Negatives  (correctly Low Risk)        : {cm[0,0]}")
print(f"  False Positives (wrongly called High Risk)  : {cm[0,1]}")
print(f"  False Negatives (missed High Risk students) : {cm[1,0]}  <- most important to minimise")
print(f"  True Positives  (correctly caught High Risk): {cm[1,1]}")

# ──────────────────────────────────────────────────────────────
# 7. VISUALISATIONS
# ──────────────────────────────────────────────────────────────
fig, axes = plt.subplots(1, 3, figsize=(16, 5))
fig.suptitle('INL Risk Level Predictor — Model Evaluation', fontsize=14, fontweight='bold', y=1.02)

disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=['Low Risk', 'High Risk'])
disp.plot(ax=axes[0], colorbar=False, cmap='Blues')
axes[0].set_title('Confusion Matrix\n(Test Set)', fontweight='bold')

colors = ['#EF4444' if c > 0 else '#22C55E' for c in coefs]
bars = axes[1].barh(features, coefs, color=colors, edgecolor='white', height=0.5)
axes[1].axvline(0, color='black', linewidth=0.8)
axes[1].set_title('Feature Coefficients\n(standardised)', fontweight='bold')
axes[1].set_xlabel('Coefficient value')
for bar, val in zip(bars, coefs):
    axes[1].text(val + (0.02 if val >= 0 else -0.02), bar.get_y() + bar.get_height()/2,
                 f'{val:+.3f}', va='center', ha='left' if val >= 0 else 'right', fontsize=9)
axes[1].legend(handles=[
    mpatches.Patch(color='#EF4444', label='Increases risk'),
    mpatches.Patch(color='#22C55E', label='Decreases risk'),
], fontsize=8)

metrics = {'Accuracy': cv_accuracy, 'ROC-AUC': cv_roc_auc, 'F1-Score': cv_f1}
bp = axes[2].boxplot(metrics.values(), labels=metrics.keys(), patch_artist=True,
                     medianprops=dict(color='white', linewidth=2))
for patch, color in zip(bp['boxes'], ['#3B82F6', '#8B5CF6', '#F59E0B']):
    patch.set_facecolor(color); patch.set_alpha(0.7)
axes[2].set_ylim(0, 1.05)
axes[2].set_title('5-Fold Cross-Validation\nScore Distribution', fontweight='bold')
axes[2].set_ylabel('Score')
axes[2].axhline(0.75, color='red', linestyle='--', linewidth=0.8, label='75% benchmark')
axes[2].legend(fontsize=8)

plt.tight_layout()
plt.savefig(CHART_PATH, dpi=150, bbox_inches='tight')
plt.close()
print(f"\nEvaluation chart saved -> {CHART_PATH}")

# ──────────────────────────────────────────────────────────────
# 8. EXPORT MODEL
# ──────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("STEP 7 — EXPORTING MODEL")
print("=" * 60)

joblib.dump(pipeline, MODEL_PATH)
print(f"\nModel saved to: {MODEL_PATH}")

# Verify by reloading and running a quick smoke test
loaded_model = joblib.load(MODEL_PATH)
test_students = pd.DataFrame({
    'Attendance_Percentage': [95, 40, 75],
    'Assignment_Average'   : [88, 35, 55],
    'Late_Submissions'     : [0,  6,  3],
})
labels = {0: 'Low Risk', 1: 'High Risk'}
preds  = loaded_model.predict(test_students)
probs  = loaded_model.predict_proba(test_students)[:, 1]

print("\nSmoke test — 3 representative students:")
print(f"  {'Attendance':>10} {'Avg Mark':>8} {'Late Sub':>8} {'Prediction':>12} {'Confidence':>11}")
print("  " + "-" * 55)
for i, (_, row) in enumerate(test_students.iterrows()):
    conf = probs[i] if preds[i] == 1 else 1 - probs[i]
    print(f"  {row.Attendance_Percentage:>10.0f} {row.Assignment_Average:>8.0f} "
          f"{row.Late_Submissions:>8.0f} {labels[preds[i]]:>12}  {conf*100:>9.1f}%")

print("\n" + "=" * 60)
print("  ALL STEPS COMPLETE")
print(f"  Model file : risk_model.pkl")
print(f"  Chart file : model_evaluation.png")
print("=" * 60)
