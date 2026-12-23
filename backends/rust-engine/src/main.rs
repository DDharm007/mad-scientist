use std::env;
use std::fs;
use std::path::Path;
use std::process;

use mad_scientist_engine::fingerprint::compute_experiment_fingerprint;
use mad_scientist_engine::jsonl_scanner::{scan_jsonl_file, MAX_RECORD_BYTES};
use mad_scientist_engine::persistence::{decide, PersistenceInput};
use mad_scientist_engine::secret_scanner::scan_text;

fn json_escape(s: &str) -> String {
    s.replace('\\', "\\\\").replace('"', "\\\"").replace('\n', "\\n")
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() < 2 {
        eprintln!("Usage: mad-scientist-engine <fingerprint|scan-jsonl|scan-secrets|decide|version>");
        process::exit(1);
    }

    match args[1].as_str() {
        "version" => {
            println!("{{\"engine\":\"mad-scientist-engine\",\"lang\":\"rust\",\"version\":\"1.0.0\"}}");
        }
        "fingerprint" => {
            if args.len() < 5 {
                eprintln!("Usage: fingerprint <scope> <hypothesis> <strategy>");
                process::exit(1);
            }
            let fp = compute_experiment_fingerprint(&args[2], &args[3], &args[4]);
            println!("{{\"fingerprint\":\"{fp}\"}}");
        }
        "scan-jsonl" => {
            if args.len() < 3 {
                eprintln!("Usage: scan-jsonl <path>");
                process::exit(1);
            }
            match scan_jsonl_file(Path::new(&args[2]), MAX_RECORD_BYTES) {
                Ok(s) => {
                    let corrupted = s.corrupted_lines.iter().map(|n| n.to_string()).collect::<Vec<_>>().join(",");
                    let oversized = s.oversized_lines.iter().map(|n| n.to_string()).collect::<Vec<_>>().join(",");
                    println!(
                        "{{\"totalLines\":{},\"validRecords\":{},\"corruptedLines\":[{}],\"oversizedLines\":[{}],\"confirmed\":{},\"refuted\":{},\"partial\":{},\"inconclusive\":{}}}",
                        s.total_lines, s.valid_records, corrupted, oversized,
                        s.confirmed_count, s.refuted_count, s.partial_count, s.inconclusive_count
                    );
                }
                Err(err) => {
                    eprintln!("{err}");
                    process::exit(1);
                }
            }
        }
        "scan-secrets" => {
            if args.len() < 3 {
                eprintln!("Usage: scan-secrets <path>");
                process::exit(1);
            }
            match fs::read_to_string(&args[2]) {
                Ok(text) => {
                    let findings = scan_text(&text);
                    let items = findings
                        .iter()
                        .map(|f| format!("{{\"rule\":\"{}\",\"line\":{}}}", f.rule, f.line))
                        .collect::<Vec<_>>()
                        .join(",");
                    println!("{{\"hasSecrets\":{},\"findings\":[{}]}}", !findings.is_empty(), items);
                }
                Err(err) => {
                    eprintln!("Failed to read {}: {err}", args[2]);
                    process::exit(1);
                }
            }
        }
        "decide" => {
            if args.len() < 12 {
                eprintln!("Usage: decide <run> <max> <fails> <crit> <high> <lowmed> <evidence> <gain> <risk> <met:true|false>");
                process::exit(1);
            }
            let input = PersistenceInput {
                experiments_run: args[2].parse().unwrap_or(0),
                max_experiments: args[3].parse().unwrap_or(12),
                consecutive_failures: args[4].parse().unwrap_or(0),
                open_critical: args[5].parse().unwrap_or(0),
                open_high: args[6].parse().unwrap_or(0),
                open_low_or_medium: args[7].parse().unwrap_or(0),
                evidence_strength: args[8].parse().unwrap_or(0.0),
                expected_marginal_gain: args[9].parse().unwrap_or(0.0),
                regression_risk: args[10].parse().unwrap_or(0.0),
                acceptance_criteria_met: args[11] == "true",
                external_blocker: None,
            };
            let d = decide(&input);
            let reason = match d.stopping_reason {
                Some(r) => format!("\"{r}\""),
                None => "null".to_string(),
            };
            println!(
                "{{\"action\":\"{}\",\"stoppingReason\":{},\"remainingBudget\":{},\"rationale\":\"{}\"}}",
                d.action,
                reason,
                d.remaining_budget,
                json_escape(&d.rationale)
            );
        }
        other => {
            eprintln!("Unknown subcommand: {other}");
            process::exit(1);
        }
    }
}
