"""Bayesian log-odds confidence calibration for scientific hypotheses."""

from __future__ import annotations

import math
from typing import Dict, List


def _clamp_prob(p: float) -> float:
    return min(0.9999, max(0.0001, float(p)))


def _interpret_confidence(p: float) -> str:
    if p <= 0.25:
        return "speculative"
    if p <= 0.50:
        return "plausible"
    if p <= 0.75:
        return "strong_circumstantial"
    if p <= 0.90:
        return "experimentally_supported"
    return "independently_reproduced"


def update_hypothesis_confidence(
    prior: float,
    likelihood_ratios: List[float],
) -> Dict[str, object]:
    """Update a hypothesis confidence prior using Bayesian log-odds likelihood ratios.

    Each likelihood ratio `LR = P(E | H) / P(E | ~H)`:
    - LR > 1.0 strengthens the hypothesis (e.g., 3.0 = moderate supporting test)
    - LR = 1.0 is uninformative
    - LR < 1.0 weakens the hypothesis (e.g., 0.2 = contradictory observation)
    """
    p0 = _clamp_prob(prior)
    log_odds = math.log(p0 / (1.0 - p0))

    for lr in likelihood_ratios:
        if lr <= 0:
            raise ValueError(f"Likelihood ratio must be > 0, got {lr}")
        log_odds += math.log(lr)

    # Numerically stable sigmoid
    if log_odds >= 0:
        z = math.exp(-log_odds)
        posterior = 1.0 / (1.0 + z)
    else:
        z = math.exp(log_odds)
        posterior = z / (1.0 + z)

    posterior = round(min(1.0, max(0.0, posterior)), 4)
    delta = round(posterior - prior, 4)

    return {
        "prior": round(prior, 4),
        "posterior": posterior,
        "delta": delta,
        "evidenceCount": len(likelihood_ratios),
        "calibrationTier": _interpret_confidence(posterior),
    }
