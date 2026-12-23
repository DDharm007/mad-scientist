"""Benchmark statistics and honest uncertainty reporting."""

from __future__ import annotations

import math
import statistics
from typing import Dict, List, Mapping


DEFAULT_RUBRIC_WEIGHTS: Dict[str, float] = {
    "functional_completeness": 0.25,
    "visual_quality": 0.20,
    "interaction_correctness": 0.15,
    "code_quality": 0.15,
    "responsive_behaviour": 0.10,
    "accessibility": 0.05,
    "performance": 0.05,
    "reliability": 0.05,
}


def compute_weighted_score(
    scores: Mapping[str, float],
    weights: Mapping[str, float] = DEFAULT_RUBRIC_WEIGHTS,
) -> Dict[str, object]:
    weight_sum = sum(weights.values())
    if not math.isclose(weight_sum, 1.0, abs_tol=1e-6):
        raise ValueError(f"Rubric weights must sum to 1.0, got {weight_sum}")

    contributions: Dict[str, float] = {}
    total = 0.0
    for key, w in weights.items():
        if key not in scores:
            raise KeyError(f"Missing rubric metric: {key}")
        raw = float(scores[key])
        if raw < 0 or raw > 100:
            raise ValueError(f"Score for {key} must be in [0, 100], got {raw}")
        contrib = round(raw * w, 4)
        contributions[key] = contrib
        total += contrib

    return {
        "weightedTotal": round(total, 2),
        "contributions": contributions,
    }


def summarize_samples(samples: List[float]) -> Dict[str, object]:
    if not samples:
        raise ValueError("samples must be non-empty")
    n = len(samples)
    mean = statistics.fmean(samples)
    median = statistics.median(samples)
    stdev = statistics.stdev(samples) if n >= 2 else 0.0
    ci95_half = (1.96 * stdev / math.sqrt(n)) if n >= 2 else None

    return {
        "n": n,
        "mean": round(mean, 4),
        "median": round(median, 4),
        "min": round(min(samples), 4),
        "max": round(max(samples), 4),
        "stdev": round(stdev, 4),
        "ci95HalfWidth": round(ci95_half, 4) if ci95_half is not None else None,
        "uncertaintyNote": (
            "N=1 single trial cannot quantify run-to-run variance."
            if n == 1
            else f"Computed across {n} independent samples."
        ),
    }


def compare_trials(baseline: List[float], treatment: List[float]) -> Dict[str, object]:
    base_stats = summarize_samples(baseline)
    treat_stats = summarize_samples(treatment)
    delta = round(float(treat_stats["mean"]) - float(base_stats["mean"]), 2)
    return {
        "baseline": base_stats,
        "treatment": treat_stats,
        "meanDelta": delta,
        "direction": "treatment_higher" if delta > 0 else "baseline_higher" if delta < 0 else "tie",
    }
