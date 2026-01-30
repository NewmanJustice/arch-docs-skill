#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

const SKILL_NAME = 'arch-docs.skill';

const commands = {
  install: installSkill,
  uninstall: uninstallSkill,
  help: showHelp,
};

function getSkillSource() {
  return path.join(__dirname, '..', 'skill', SKILL_NAME);
}

function getLocalSkillDir() {
  return path.join(process.cwd(), '.agents', 'skills');
}

function getGlobalSkillDir() {
  // Claude Code global skills directory
  const platform = os.platform();
  if (platform === 'win32') {
    return path.join(os.homedir(), 'AppData', 'Local', 'claude-code', 'skills');
  }
  return path.join(os.homedir(), '.config', 'claude-code', 'skills');
}

function installSkill(args) {
  const isGlobal = args.includes('--global') || args.includes('-g');
  const targetDir = isGlobal ? getGlobalSkillDir() : getLocalSkillDir();
  const targetPath = path.join(targetDir, SKILL_NAME);
  const sourcePath = getSkillSource();

  if (!fs.existsSync(sourcePath)) {
    console.error(`Error: Skill file not found at ${sourcePath}`);
    process.exit(1);
  }

  // Create target directory if it doesn't exist
  fs.mkdirSync(targetDir, { recursive: true });

  // Copy the skill file
  fs.copyFileSync(sourcePath, targetPath);

  const location = isGlobal ? 'globally' : `locally to ${targetDir}`;
  console.log(`Installed arch-docs skill ${location}`);
  console.log(`  ${targetPath}`);
}

function uninstallSkill(args) {
  const isGlobal = args.includes('--global') || args.includes('-g');
  const targetDir = isGlobal ? getGlobalSkillDir() : getLocalSkillDir();
  const targetPath = path.join(targetDir, SKILL_NAME);

  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
    console.log(`Uninstalled arch-docs skill from ${targetPath}`);
  } else {
    console.log(`Skill not found at ${targetPath}`);
  }
}

function showHelp() {
  console.log(`
arch-docs-skill - Claude Code skill for architecture documentation

Usage:
  npx arch-docs-skill <command> [options]

Commands:
  install     Install the skill to .agents/skills/
  uninstall   Remove the skill
  help        Show this help message

Options:
  --global, -g   Install/uninstall globally (~/.config/claude-code/skills/)
                 Default is local (./.agents/skills/)

Examples:
  npx arch-docs-skill install          # Install to current project
  npx arch-docs-skill install --global # Install globally
  npx arch-docs-skill uninstall        # Remove from current project
`);
}

// Main
const args = process.argv.slice(2);
const command = args[0] || 'help';

if (commands[command]) {
  commands[command](args.slice(1));
} else {
  console.error(`Unknown command: ${command}`);
  showHelp();
  process.exit(1);
}
