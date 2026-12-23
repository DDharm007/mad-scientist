"""Optional pure-stdlib Python scientific analytics engine for Mad Scientist."""

from .bayesian import update_hypothesis_confidence
from .benchmark_stats import compute_weighted_score, summarize_samples, compare_trials
from .failure_clusters import cluster_failures

__version__ = "1.0.0"
__all__ = [
    "update_hypothesis_confidence",
    "compute_weighted_score",
    "summarize_samples",
    "compare_trials",
    "cluster_failures",
]
