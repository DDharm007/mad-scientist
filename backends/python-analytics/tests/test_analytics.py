from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from mad_scientist_analytics.bayesian import update_hypothesis_confidence
from mad_scientist_analytics.benchmark_stats import (
    compare_trials,
    compute_weighted_score,
    summarize_samples,
)
from mad_scientist_analytics.failure_clusters import cluster_failures
from mad_scientist_analytics.cli import main as cli_main


class TestBayesianConfidence(unittest.TestCase):
    def test_supporting_and_contradictory_evidence(self) -> None:
        strengthened = update_hypothesis_confidence(0.4, [3.0, 2.0])
        self.assertGreater(strengthened["posterior"], 0.75)
        self.assertEqual(strengthened["calibrationTier"], "experimentally_supported")

        weakened = update_hypothesis_confidence(0.7, [0.1])
        self.assertLess(weakened["posterior"], 0.25)

    def test_rejects_non_positive_likelihood_ratio(self) -> None:
        with self.assertRaises(ValueError):
            update_hypothesis_confidence(0.5, [0.0])


class TestBenchmarkStats(unittest.TestCase):
    def test_matches_solstice_stays_weighted_totals(self) -> None:
        baseline = compute_weighted_score(
            {
                "functional_completeness": 100,
                "visual_quality": 74,
                "interaction_correctness": 100,
                "code_quality": 88,
                "responsive_behaviour": 86,
                "accessibility": 76,
                "performance": 96,
                "reliability": 100,
            }
        )
        mad_sci = compute_weighted_score(
            {
                "functional_completeness": 100,
                "visual_quality": 86,
                "interaction_correctness": 100,
                "code_quality": 96,
                "responsive_behaviour": 94,
                "accessibility": 88,
                "performance": 93,
                "reliability": 88,
            }
        )
        self.assertEqual(baseline["weightedTotal"], 90.2)
        self.assertEqual(mad_sci["weightedTotal"], 94.45)

    def test_uncertainty_notes_n1_vs_multi_trial(self) -> None:
        s1 = summarize_samples([94.45])
        self.assertIsNone(s1["ci95HalfWidth"])
        self.assertIn("N=1", str(s1["uncertaintyNote"]))

        cmp_res = compare_trials([90.2, 89.8, 90.6], [94.45, 93.9, 94.8])
        self.assertEqual(cmp_res["direction"], "treatment_higher")
        self.assertIsNotNone(cmp_res["treatment"]["ci95HalfWidth"])


class TestFailureClusters(unittest.TestCase):
    def test_clusters_recurring_symptoms(self) -> None:
        records = [
            {"id": "FAIL-001", "category": "edge_case", "symptom": "NaN total booking price on invalid date"},
            {"id": "FAIL-002", "category": "edge_case", "symptom": "NaN total booking price on empty date"},
            {"id": "FAIL-003", "category": "security", "symptom": "Path traversal outside workspace root"},
        ]
        res = cluster_failures(records, similarity_threshold=0.35)
        self.assertEqual(res["totalFailures"], 3)
        self.assertEqual(res["clusterCount"], 2)
        self.assertEqual(res["clusters"][0]["count"], 2)


class TestCli(unittest.TestCase):
    def test_version_exit_zero(self) -> None:
        self.assertEqual(cli_main(["version"]), 0)


if __name__ == "__main__":
    unittest.main()
