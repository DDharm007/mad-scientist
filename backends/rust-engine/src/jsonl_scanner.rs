//! Streaming JSONL scanner enforcing record-size limits and identifying corrupted lines.

use std::fs::File;
use std::io::{BufRead, BufReader};
use std::path::Path;

pub const MAX_RECORD_BYTES: usize = 64 * 1024;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct JsonlScanSummary {
    pub total_lines: usize,
    pub valid_records: usize,
    pub corrupted_lines: Vec<usize>,
    pub oversized_lines: Vec<usize>,
    pub confirmed_count: usize,
    pub refuted_count: usize,
    pub partial_count: usize,
    pub inconclusive_count: usize,
}

fn looks_like_json_object(trimmed: &str) -> bool {
    if !(trimmed.starts_with('{') && trimmed.ends_with('}')) {
        return false;
    }
    let mut depth: i32 = 0;
    let mut in_string = false;
    let mut escape = false;
    for ch in trimmed.chars() {
        if escape {
            escape = false;
            continue;
        }
        if ch == '\\' && in_string {
            escape = true;
            continue;
        }
        if ch == '"' {
            in_string = !in_string;
            continue;
        }
        if !in_string {
            if ch == '{' {
                depth += 1;
            } else if ch == '}' {
                depth -= 1;
                if depth < 0 {
                    return false;
                }
            }
        }
    }
    depth == 0 && !in_string
}

pub fn scan_jsonl_str(content: &str, max_record_bytes: usize) -> JsonlScanSummary {
    let mut summary = JsonlScanSummary {
        total_lines: 0,
        valid_records: 0,
        corrupted_lines: Vec::new(),
        oversized_lines: Vec::new(),
        confirmed_count: 0,
        refuted_count: 0,
        partial_count: 0,
        inconclusive_count: 0,
    };

    for (idx, raw_line) in content.lines().enumerate() {
        let trimmed = raw_line.trim();
        if trimmed.is_empty() {
            continue;
        }
        summary.total_lines += 1;
        let line_no = idx + 1;
        if trimmed.len() > max_record_bytes {
            summary.oversized_lines.push(line_no);
            continue;
        }
        if !looks_like_json_object(trimmed) {
            summary.corrupted_lines.push(line_no);
            continue;
        }
        summary.valid_records += 1;
        if trimmed.contains("\"conclusion\":\"confirmed\"") || trimmed.contains("\"conclusion\": \"confirmed\"") {
            summary.confirmed_count += 1;
        } else if trimmed.contains("\"conclusion\":\"refuted\"") || trimmed.contains("\"conclusion\": \"refuted\"") {
            summary.refuted_count += 1;
        } else if trimmed.contains("\"conclusion\":\"partial\"") || trimmed.contains("\"conclusion\": \"partial\"") {
            summary.partial_count += 1;
        } else if trimmed.contains("\"conclusion\":\"inconclusive\"") || trimmed.contains("\"conclusion\": \"inconclusive\"") {
            summary.inconclusive_count += 1;
        }
    }
    summary
}

pub fn scan_jsonl_file(path: &Path, max_record_bytes: usize) -> Result<JsonlScanSummary, String> {
    let file = File::open(path).map_err(|e| format!("Failed to open {}: {e}", path.display()))?;
    let reader = BufReader::new(file);
    let mut buffer = String::new();
    for line in reader.lines() {
        let l = line.map_err(|e| format!("Read error in {}: {e}", path.display()))?;
        buffer.push_str(&l);
        buffer.push('\n');
    }
    Ok(scan_jsonl_str(&buffer, max_record_bytes))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scans_valid_corrupted_and_oversized_records() {
        let sample = concat!(
            "{\"id\":\"EXP-001\",\"conclusion\":\"confirmed\"}\n",
            "{broken json\n",
            "{\"id\":\"EXP-002\",\"conclusion\":\"refuted\"}\n",
            "{\"id\":\"EXP-003\",\"note\":\"",
            "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
            "\"}\n"
        );
        let summary = scan_jsonl_str(sample, 60);
        assert_eq!(summary.total_lines, 4);
        assert_eq!(summary.valid_records, 2);
        assert_eq!(summary.corrupted_lines, vec![2]);
        assert_eq!(summary.oversized_lines, vec![4]);
        assert_eq!(summary.confirmed_count, 1);
        assert_eq!(summary.refuted_count, 1);
    }
}
