//! Native Rust adaptive persistence decision engine mirroring `@mad-scientist/core`.

#[derive(Debug, Clone)]
pub struct PersistenceInput {
    pub experiments_run: u32,
    pub max_experiments: u32,
    pub consecutive_failures: u32,
    pub open_critical: u32,
    pub open_high: u32,
    pub open_low_or_medium: u32,
    pub evidence_strength: f64,
    pub expected_marginal_gain: f64,
    pub regression_risk: f64,
    pub acceptance_criteria_met: bool,
    pub external_blocker: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PersistenceDecision {
    pub action: &'static str,
    pub stopping_reason: Option<&'static str>,
    pub remaining_budget: u32,
    pub rationale: String,
}

pub fn decide(state: &PersistenceInput) -> PersistenceDecision {
    let remaining = state.max_experiments.saturating_sub(state.experiments_run);

    if let Some(blocker) = &state.external_blocker {
        if !blocker.trim().is_empty() {
            return PersistenceDecision {
                action: "stop",
                stopping_reason: Some("blocked_external"),
                remaining_budget: remaining,
                rationale: format!("External blocker encountered: {blocker}"),
            };
        }
    }

    if remaining == 0 {
        return PersistenceDecision {
            action: "stop",
            stopping_reason: Some("budget_exhausted"),
            remaining_budget: 0,
            rationale: format!(
                "Experiment budget exhausted ({}/{}).",
                state.experiments_run, state.max_experiments
            ),
        };
    }

    let has_blocking = state.open_critical > 0 || state.open_high > 0;

    if !has_blocking && state.acceptance_criteria_met && state.evidence_strength >= 0.75 {
        if state.open_low_or_medium == 0 || state.expected_marginal_gain < 0.25 {
            let reason = if state.open_low_or_medium == 0 {
                "verified_complete"
            } else {
                "diminishing_returns"
            };
            return PersistenceDecision {
                action: "stop",
                stopping_reason: Some(reason),
                remaining_budget: remaining,
                rationale: "Acceptance criteria met with strong evidence.".to_string(),
            };
        }
    }

    if state.regression_risk >= 0.8 && !has_blocking {
        return PersistenceDecision {
            action: "stop",
            stopping_reason: Some("high_regression_risk"),
            remaining_budget: remaining,
            rationale: format!("Regression risk ({:.2}) exceeds safe threshold.", state.regression_risk),
        };
    }

    if state.consecutive_failures >= 2 {
        return PersistenceDecision {
            action: "pivot",
            stopping_reason: None,
            remaining_budget: remaining,
            rationale: format!(
                "{} consecutive failures detected; formulate alternative hypotheses.",
                state.consecutive_failures
            ),
        };
    }

    if !has_blocking && state.acceptance_criteria_met && state.evidence_strength < 0.75 {
        return PersistenceDecision {
            action: "verify",
            stopping_reason: None,
            remaining_budget: remaining,
            rationale: format!(
                "Evidence strength ({:.2}) below 0.75; run verification checks.",
                state.evidence_strength
            ),
        };
    }

    if !has_blocking && state.expected_marginal_gain < 0.2 {
        return PersistenceDecision {
            action: "stop",
            stopping_reason: Some("diminishing_returns"),
            remaining_budget: remaining,
            rationale: format!(
                "Marginal gain ({:.2}) does not justify another cycle.",
                state.expected_marginal_gain
            ),
        };
    }

    PersistenceDecision {
        action: "continue",
        stopping_reason: None,
        remaining_budget: remaining,
        rationale: format!("Proceed with next scoped experiment ({remaining} left)."),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stops_verified_complete_and_pivots_on_repeats() {
        let done = decide(&PersistenceInput {
            experiments_run: 3,
            max_experiments: 8,
            consecutive_failures: 0,
            open_critical: 0,
            open_high: 0,
            open_low_or_medium: 0,
            evidence_strength: 0.92,
            expected_marginal_gain: 0.1,
            regression_risk: 0.1,
            acceptance_criteria_met: true,
            external_blocker: None,
        });
        assert_eq!(done.action, "stop");
        assert_eq!(done.stopping_reason, Some("verified_complete"));

        let pivot = decide(&PersistenceInput {
            experiments_run: 2,
            max_experiments: 8,
            consecutive_failures: 2,
            open_critical: 0,
            open_high: 1,
            open_low_or_medium: 0,
            evidence_strength: 0.3,
            expected_marginal_gain: 0.7,
            regression_risk: 0.2,
            acceptance_criteria_met: false,
            external_blocker: None,
        });
        assert_eq!(pivot.action, "pivot");
    }
}
