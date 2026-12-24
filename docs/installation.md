# Installation Guide

MAD SCIENTIST is **skill-first**. Start with the pure Markdown skill (zero runtime dependencies) — install the optional Node.js CLI only if you want persistent `.mad-scientist/` records and terminal dashboards.

## Option 1 — Pure Skill (Recommended Start, Zero Runtime)

Copy `skills/mad-scientist/` into your project or agent's skill directory:

```bash
git clone --depth 1 https://github.com/DDharm007/mad-scientist.git /tmp/mad-scientist
```

Then place `skills/mad-scientist/` into the path for your AI coding agent:

| Agent | Project Skill Location | Optional Pointer Rule File |
| :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/mad-scientist/` | `CLAUDE.md` |
| **OpenAI Codex** | `.agents/skills/mad-scientist/` | `AGENTS.md` |
| **Google Antigravity** | `.agents/skills/mad-scientist/` | `GEMINI.md` |
| **Cursor** | `.cursor/skills/mad-scientist/` | `.cursor/rules/mad-scientist.mdc` |
| **Windsurf** | `.windsurf/skills/mad-scientist/` | `.windsurf/rules/mad-scientist.md` |
| **Universal / Other** | `skills/mad-scientist/` | `AGENTS.md` |

No `npm install`, Python, Rust, Docker, or API keys are required.

---

## Option 2 — Optional CLI Installer (Node.js `>= 20`)

Build or install the optional `mad-scientist` CLI from the repository:

```bash
git clone https://github.com/DDharm007/mad-scientist.git
cd mad-scientist
npm install
npm run build
```

Run the installer against any target workspace:

```bash
# Auto-detect agents or pick interactively
node packages/cli/dist/bin.js install --target /path/to/your-project

# Explicit platform install
node packages/cli/dist/bin.js install --agent claude-code,cursor --target /path/to/your-project

# Install for all supported platforms
node packages/cli/dist/bin.js install --agent all --target /path/to/your-project
```

The installer merges pointer rules using `<!-- MAD-SCIENTIST:START -->` / `<!-- MAD-SCIENTIST:END -->` blocks so your existing `CLAUDE.md`, `AGENTS.md`, or `GEMINI.md` content is **never overwritten**.

---

## Verifying Your Installation

```bash
node packages/cli/dist/bin.js doctor --dir /path/to/your-project
```

For clean uninstallation (preserving your own rule content):

```bash
node packages/cli/dist/bin.js uninstall --agent all --target /path/to/your-project
```
