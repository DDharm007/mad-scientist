//! Native secret pattern scanner detecting credential leaks before persistence.

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SecretFinding {
    pub rule: &'static str,
    pub line: usize,
}

fn has_prefixed_token(line: &str, prefix: &str, min_tail_len: usize) -> bool {
    let mut search = line;
    while let Some(idx) = search.find(prefix) {
        let tail = &search[idx + prefix.len()..];
        let count = tail
            .chars()
            .take_while(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
            .count();
        if count >= min_tail_len {
            return true;
        }
        search = &tail[..];
    }
    false
}

pub fn scan_text(content: &str) -> Vec<SecretFinding> {
    let mut findings = Vec::new();
    for (idx, line) in content.lines().enumerate() {
        let line_no = idx + 1;
        if line.contains("BEGIN ") && line.contains("PRIVATE KEY") {
            findings.push(SecretFinding { rule: "private_key_block", line: line_no });
        }
        if has_prefixed_token(line, "sk-", 16) {
            findings.push(SecretFinding { rule: "openai_like_key", line: line_no });
        }
        if has_prefixed_token(line, "ghp_", 20) || has_prefixed_token(line, "github_pat_", 22) {
            findings.push(SecretFinding { rule: "github_token", line: line_no });
        }
        if has_prefixed_token(line, "AKIA", 16) {
            findings.push(SecretFinding { rule: "aws_access_key", line: line_no });
        }
        if has_prefixed_token(line, "AIza", 30) {
            findings.push(SecretFinding { rule: "google_api_key", line: line_no });
        }
        let lower = line.to_lowercase();
        if lower.contains("bearer ") {
            if let Some(pos) = lower.find("bearer ") {
                let tail = &line[pos + 7..];
                let token_len = tail
                    .chars()
                    .take_while(|c| c.is_ascii_alphanumeric() || "._~+/=-".contains(*c))
                    .count();
                if token_len >= 16 {
                    findings.push(SecretFinding { rule: "bearer_token", line: line_no });
                }
            }
        }
    }
    findings
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_provider_keys_and_ignores_clean_text() {
        let sample = "ok line\nkey=sk-1234567890abcdefghijklmnop\nAuthorization: Bearer abcdefghijklmnopqrstuvwxyz\n";
        let findings = scan_text(sample);
        assert_eq!(findings.len(), 2);
        assert_eq!(findings[0].rule, "openai_like_key");
        assert_eq!(findings[0].line, 2);
        assert_eq!(findings[1].rule, "bearer_token");
        assert_eq!(findings[1].line, 3);
        assert!(scan_text("Clean diagnostic log: build exit 0").is_empty());
    }
}
