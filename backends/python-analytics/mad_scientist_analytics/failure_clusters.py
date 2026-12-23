"""Token-overlap (Jaccard) failure clustering to expose recurring failure modes."""

from __future__ import annotations

import re
from collections import Counter
from typing import Dict, List, Mapping, Set


STOPWORDS = frozenset(
    {"the", "a", "an", "in", "on", "of", "to", "for", "and", "or", "is", "was", "with", "at", "by", "from"}
)


def tokenize(text: str) -> Set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return {w for w in words if len(w) > 2 and w not in STOPWORDS}


def jaccard_similarity(a: Set[str], b: Set[str]) -> float:
    if not a and not b:
        return 1.0
    union = a | b
    if not union:
        return 0.0
    return len(a & b) / len(union)


def cluster_failures(
    records: List[Mapping[str, str]],
    similarity_threshold: float = 0.35,
) -> Dict[str, object]:
    """Group failure records into recurring symptom clusters using Jaccard similarity."""
    clusters: List[Dict[str, object]] = []
    category_counts: Counter[str] = Counter()

    for rec in records:
        category = rec.get("category", "unknown")
        symptom = rec.get("symptom", "")
        rec_id = rec.get("id", "unknown")
        category_counts[category] += 1
        tokens = tokenize(f"{category} {symptom}")

        best_idx = -1
        best_sim = 0.0
        for i, cluster in enumerate(clusters):
            centroid: Set[str] = cluster["_tokens"]  # type: ignore[assignment]
            sim = jaccard_similarity(tokens, centroid)
            if sim >= similarity_threshold and sim > best_sim:
                best_sim = sim
                best_idx = i

        if best_idx >= 0:
            target = clusters[best_idx]
            target["ids"].append(rec_id)  # type: ignore[attr-defined]
            target["symptoms"].append(symptom)  # type: ignore[attr-defined]
            target["_tokens"] = target["_tokens"] | tokens  # type: ignore[operator]
        else:
            clusters.append(
                {
                    "clusterId": f"CL-{len(clusters) + 1:03d}",
                    "dominantCategory": category,
                    "ids": [rec_id],
                    "symptoms": [symptom],
                    "_tokens": tokens,
                }
            )

    cleaned = [
        {
            "clusterId": c["clusterId"],
            "dominantCategory": c["dominantCategory"],
            "count": len(c["ids"]),  # type: ignore[arg-type]
            "ids": c["ids"],
            "representativeSymptom": c["symptoms"][0],  # type: ignore[index]
        }
        for c in clusters
    ]
    cleaned.sort(key=lambda item: int(item["count"]), reverse=True)  # type: ignore[arg-type]

    return {
        "totalFailures": len(records),
        "clusterCount": len(cleaned),
        "categoryCounts": dict(category_counts),
        "clusters": cleaned,
    }
