import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { resolveWithinRoot } from '@mad-scientist/core';
import {
  MARKER_END,
  MARKER_START,
  PLATFORM_CAPABILITIES,
  renderRuleBlock,
} from './registry.js';
import type { PlatformId } from './types.js';

export interface InstallResult {
  platform: PlatformId;
  skillTargetDir: string;
  ruleFilePath: string;
  action: 'installed' | 'updated';
}

export interface UninstallResult {
  platform: PlatformId;
  removedSkillDir: boolean;
  updatedRuleFile: boolean;
  deletedRuleFile: boolean;
}

const STANDALONE_RULE_FORMATS = new Set(['cursor-mdc', 'windsurf-md']);

function upsertMarkedBlock(existing: string, newBlock: string): string {
  const startIdx = existing.indexOf(MARKER_START);
  const endIdx = existing.indexOf(MARKER_END);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = existing.slice(0, startIdx).trimEnd();
    const after = existing.slice(endIdx + MARKER_END.length).trimStart();
    const parts = [before, newBlock.trim(), after].filter((p) => p.length > 0);
    return `${parts.join('\n\n')}\n`;
  }

  const trimmed = existing.trimEnd();
  return trimmed.length > 0 ? `${trimmed}\n\n${newBlock.trim()}\n` : `${newBlock.trim()}\n`;
}

function stripMarkedBlock(existing: string): { remaining: string; changed: boolean } {
  const startIdx = existing.indexOf(MARKER_START);
  const endIdx = existing.indexOf(MARKER_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return { remaining: existing, changed: false };
  }
  const before = existing.slice(0, startIdx).trimEnd();
  const after = existing.slice(endIdx + MARKER_END.length).trimStart();
  const combined = [before, after].filter((p) => p.length > 0).join('\n\n');
  return {
    remaining: combined.length > 0 ? `${combined}\n` : '',
    changed: true,
  };
}

export function installPlatformAdapter(options: {
  platform: PlatformId;
  skillSourceDir: string;
  targetWorkspace: string;
}): InstallResult {
  const { platform, skillSourceDir, targetWorkspace } = options;
  if (!existsSync(path.join(skillSourceDir, 'SKILL.md'))) {
    throw new Error(`Invalid skill source directory (missing SKILL.md): ${skillSourceDir}`);
  }

  const cap = PLATFORM_CAPABILITIES[platform];
  const skillTargetDir = resolveWithinRoot(targetWorkspace, cap.skillInstallRelPath);
  const ruleFilePath = resolveWithinRoot(targetWorkspace, cap.ruleFileRelPath);

  const existed = existsSync(skillTargetDir);
  mkdirSync(path.dirname(skillTargetDir), { recursive: true });
  if (path.resolve(skillSourceDir) !== path.resolve(skillTargetDir)) {
    rmSync(skillTargetDir, { recursive: true, force: true });
    cpSync(skillSourceDir, skillTargetDir, { recursive: true });
  }

  mkdirSync(path.dirname(ruleFilePath), { recursive: true });
  const ruleBlock = renderRuleBlock(platform);

  if (STANDALONE_RULE_FORMATS.has(cap.ruleFormat)) {
    writeFileSync(ruleFilePath, ruleBlock, 'utf8');
  } else {
    const existingRule = existsSync(ruleFilePath) ? readFileSync(ruleFilePath, 'utf8') : '';
    const merged = upsertMarkedBlock(existingRule, ruleBlock);
    writeFileSync(ruleFilePath, merged, 'utf8');
  }

  return {
    platform,
    skillTargetDir,
    ruleFilePath,
    action: existed ? 'updated' : 'installed',
  };
}

export function uninstallPlatformAdapter(options: {
  platform: PlatformId;
  targetWorkspace: string;
}): UninstallResult {
  const { platform, targetWorkspace } = options;
  const cap = PLATFORM_CAPABILITIES[platform];
  const skillTargetDir = resolveWithinRoot(targetWorkspace, cap.skillInstallRelPath);
  const ruleFilePath = resolveWithinRoot(targetWorkspace, cap.ruleFileRelPath);

  let removedSkillDir = false;
  if (existsSync(skillTargetDir)) {
    rmSync(skillTargetDir, { recursive: true, force: true });
    removedSkillDir = true;
  }

  let updatedRuleFile = false;
  let deletedRuleFile = false;
  if (existsSync(ruleFilePath)) {
    if (STANDALONE_RULE_FORMATS.has(cap.ruleFormat)) {
      const text = readFileSync(ruleFilePath, 'utf8');
      if (text.includes(MARKER_START)) {
        rmSync(ruleFilePath, { force: true });
        deletedRuleFile = true;
      }
    } else {
      const existing = readFileSync(ruleFilePath, 'utf8');
      const { remaining, changed } = stripMarkedBlock(existing);
      if (changed) {
        if (remaining.trim().length === 0) {
          rmSync(ruleFilePath, { force: true });
          deletedRuleFile = true;
        } else {
          writeFileSync(ruleFilePath, remaining, 'utf8');
          updatedRuleFile = true;
        }
      }
    }
  }

  return { platform, removedSkillDir, updatedRuleFile, deletedRuleFile };
}
