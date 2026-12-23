"""JSON CLI entrypoint for the optional Python scientific analytics engine."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from . import __version__
from .bayesian import update_hypothesis_confidence
from .benchmark_stats import compare_trials
from .failure_clusters import cluster_failures


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="mad-scientist-analytics",
        description="Optional Python scientific analytics engine for Mad Scientist.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("version", help="Print engine version metadata as JSON.")

    bay = sub.add_parser("bayesian", help="Update hypothesis confidence via Bayesian log-odds.")
    bay.add_argument("--prior", type=float, required=True)
    bay.add_argument("--lr", type=float, nargs="+", required=True, help="One or more likelihood ratios (> 0).")

    cmp_cmd = sub.add_parser("compare", help="Compare baseline vs treatment numeric score samples.")
    cmp_cmd.add_argument("--baseline", type=float, nargs="+", required=True)
    cmp_cmd.add_argument("--treatment", type=float, nargs="+", required=True)

    cl = sub.add_parser("clusters", help="Cluster failure records from a JSON file.")
    cl.add_argument("--input", type=Path, required=True)
    cl.add_argument("--threshold", type=float, default=0.35)

    args = parser.parse_args(argv)

    if args.command == "version":
        print(json.dumps({"engine": "mad-scientist-analytics", "lang": "python", "version": __version__}))
        return 0
    if args.command == "bayesian":
        print(json.dumps(update_hypothesis_confidence(args.prior, args.lr)))
        return 0
    if args.command == "compare":
        print(json.dumps(compare_trials(args.baseline, args.treatment)))
        return 0
    if args.command == "clusters":
        data = json.loads(args.input.read_text(encoding="utf-8"))
        print(json.dumps(cluster_failures(data, args.threshold)))
        return 0
    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
