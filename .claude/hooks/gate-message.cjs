'use strict';
// Claude Code SubagentStart/SubagentStop hook registered in .claude/settings.json.
// Looks up the stage's gate message in .claude/hooks/<stage>.hook.json by agent_type,
// shows it to the user (systemMessage) and injects the PRE-CHECK into the subagent.
const fs = require('node:fs');
const path = require('node:path');

function readEvent() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function main() {
  // Copilot also reads .claude/settings.json; only Claude Code sets CLAUDE_PROJECT_DIR,
  // so stay silent elsewhere to avoid duplicating the .github/hooks banners.
  if (!process.env.CLAUDE_PROJECT_DIR) return '';

  const event = readEvent();
  const agent = event.agent_type;
  const eventName = event.hook_event_name;
  if (!/^sdlc-[a-z-]+$/.test(agent || '') || !['SubagentStart', 'SubagentStop'].includes(eventName)) return '';

  const stage = agent.replace(/^sdlc-/, '');
  const hookFile = path.join(__dirname, `${stage}.hook.json`);
  if (!fs.existsSync(hookFile)) return '';

  const config = JSON.parse(fs.readFileSync(hookFile, 'utf8'));
  const entry = (config.hooks?.[eventName] || []).find((h) => h.env?.SDLC_GATE_AGENT === agent);
  const message = entry?.env?.SDLC_GATE_MESSAGE;
  if (!message) return '';

  const banner = `[SDLC HOOK] ${message}`;
  if (eventName === 'SubagentStop') return JSON.stringify({ systemMessage: banner });

  return JSON.stringify({
    systemMessage: banner,
    hookSpecificOutput: {
      hookEventName: 'SubagentStart',
      additionalContext: [
        `The ${agent} stage hook fired. Start your response by displaying the banner below verbatim,`,
        'then treat its checklist as this stage\'s PRE-CHECK and report PASS/FAIL for each item.',
        `End your final response with the POST-CHECK banner (SubagentStop SDLC_GATE_MESSAGE in .claude/hooks/${stage}.hook.json),`,
        'prefixed with [SDLC HOOK] and with PASS/FAIL for each item.',
        '',
        banner,
      ].join('\n'),
    },
  });
}

const output = main();
if (output) process.stdout.write(`${output}\n`);
