'use strict';
// Copilot subagentStart/subagentStop hook: shows the SDLC stage-gate banner in the chat
// timeline (progress line) and injects the PRE-CHECK into the stage agent's context.
// Config comes from the hook entry's env: SDLC_GATE_AGENT, SDLC_GATE_PHASE, SDLC_GATE_MESSAGE.
const fs = require('node:fs');

function readEvent() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function main() {
  const { SDLC_GATE_AGENT: agent, SDLC_GATE_PHASE: phase, SDLC_GATE_MESSAGE: message } = process.env;
  const event = readEvent();
  const names = [event.agentName, event.agent_name, event.agentType, event.agent_type, event.agentDisplayName];

  // subagentStop has no matcher filter, so ignore events for other agents.
  if (!agent || !message || !names.includes(agent)) {
    return '{}';
  }

  const banner = `[SDLC HOOK] ${message}`;
  const lines = [JSON.stringify({ type: 'progress', message: banner })];

  if (phase === 'pre') {
    const hookFile = `.github/hooks/${agent.replace(/^sdlc-/, '')}.hook.json`;
    lines.push(JSON.stringify({
      additionalContext: [
        `The ${agent} stage hook fired. Start your response by displaying the banner below verbatim,`,
        'then treat its checklist as this stage\'s PRE-CHECK and report PASS/FAIL for each item.',
        `End your final response with the POST-CHECK banner (subagentStop SDLC_GATE_MESSAGE in ${hookFile}),`,
        'prefixed with [SDLC HOOK] and with PASS/FAIL for each item.',
        '',
        banner,
      ].join('\n'),
    }));
  } else {
    lines.push('{}');
  }
  return lines.join('\n');
}

process.stdout.write(`${main()}\n`);
