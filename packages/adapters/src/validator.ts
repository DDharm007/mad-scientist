import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { RESOURCE_LIMITS } from '@mad-scientist/core';

export interface SkillValidationIssue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  file?: string;
}

export interface SkillValidationResult {
  valid: boolean;
  lineCount: number;
  frontmatter: Record<string, string>;
  issues: SkillValidationIssue[];
}

export function parseFrontmatter(markdown: string): {
  found: boolean;
  fields: Record<string, string>;
  body: string;
} {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { found: false, fields: {}, body: normalized };
  }
  const endMarker = normalized.indexOf('\n---\n', 4);
  if (endMarker === -1) {
    return { found: false, fields: {}, body: normalized };
  }
  const yamlBlock = normalized.slice(4, endMarker);
  const body = normalized.slice(endMarker + 5);
  const fields: Record<string, string> = {};

  const lines = yamlBlock.split('\n');
  let currentKey = '';
  for (const line of lines) {
    const keyMatch = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
    if (keyMatch) {
      currentKey = keyMatch[1]!;
      const value = keyMatch[2]!.trim();
      fields[currentKey] = value === '>-' || value === '|' ? '' : value.replace(/^["']|["']$/g, '');
    } else if (currentKey && (line.startsWith('  ') || line.startsWith('\t'))) {
      const piece = line.trim();
      if (piece) {
        fields[currentKey] = fields[currentKey] ? `${fields[currentKey]} ${piece}` : piece;
      }
    }
  }

  return { found: true, fields, body };
}

export function validateSkillBundle(skillDir: string): SkillValidationResult {
  const issues: SkillValidationIssue[] = [];
  const skillFile = path.join(skillDir, 'SKILL.md');

  if (!existsSync(skillFile)) {
    return {
      valid: false,
      lineCount: 0,
      frontmatter: {},
      issues: [{ level: 'error', code: 'missing_skill_md', message: `Missing SKILL.md at ${skillFile}` }],
    };
  }

  const content = readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n');
  const lineCount = content.split('\n').length;
  const parsed = parseFrontmatter(content);

  if (!parsed.found) {
    issues.push({
      level: 'error',
      code: 'missing_frontmatter',
      message: 'SKILL.md must begin with valid YAML frontmatter delimited by ---.',
      file: skillFile,
    });
  } else {
    const name = parsed.fields.name ?? '';
    if (!/^[a-z0-9-]+$/.test(name) || name.length > 64) {
      issues.push({
        level: 'error',
        code: 'invalid_name',
        message: `Skill name "${name}" must match /^[a-z0-9-]+$/ and be <= 64 characters.`,
        file: skillFile,
      });
    }
    const description = parsed.fields.description ?? '';
    if (description.length < 10 || description.length > 1024) {
      issues.push({
        level: 'error',
        code: 'invalid_description',
        message: `Skill description length (${description.length}) must be between 10 and 1024 characters.`,
        file: skillFile,
      });
    }
  }

  if (lineCount > RESOURCE_LIMITS.MAX_SKILL_LINES) {
    issues.push({
      level: 'error',
      code: 'skill_too_long',
      message: `SKILL.md has ${lineCount} lines (exceeds recommended limit of ${RESOURCE_LIMITS.MAX_SKILL_LINES}).`,
      file: skillFile,
    });
  }

  // Validate relative markdown links in SKILL.md
  const linkRegex = /\]\((\.[^)#\s]+)(?:#[^)]*)?\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(parsed.body)) !== null) {
    const relTarget = match[1]!;
    const resolved = path.resolve(skillDir, relTarget);
    if (!existsSync(resolved)) {
      issues.push({
        level: 'error',
        code: 'broken_link',
        message: `Broken relative link in SKILL.md: ${relTarget}`,
        file: skillFile,
      });
    }
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    lineCount,
    frontmatter: parsed.fields,
    issues,
  };
}
