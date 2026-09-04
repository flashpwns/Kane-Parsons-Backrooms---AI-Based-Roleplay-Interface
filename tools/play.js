#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const { createSession, createOpenAIResponsesGenerator, runAIGameTurn } = require("../index.js");

function readJson(file) { return JSON.parse(fs.readFileSync(file, "utf8")); }

async function main() {
  const directory = path.resolve(process.argv[2] || path.join(__dirname, "..", "examples", "threshold-survey"));
  const world_pack = readJson(path.join(directory, "manifest.json"));
  const scenario = readJson(path.join(directory, "scenario.json"));
  const observer = scenario.observers[0]?.id;
  const permissions = (world_pack.execution_rules ?? []).map((rule) => ({ observer_id: observer, permission: rule.intent }));
  const created = createSession({ world_pack, scenario, startup: { profile: { id: "field-operator" }, player: { observer_id: observer, role: "operator" }, permissions } });
  if (!created.ok) throw new Error(JSON.stringify(created.error));
  let session = created.session;
  const generate = createOpenAIResponsesGenerator();
  const terminal = readline.createInterface({ input: stdin, output: stdout });

  stdout.write("CUSTODIAN // THRESHOLD SURVEY\nDescribe an in-world action. Type /quit to stop.\n\n");
  try {
    while (true) {
      const player_input = (await terminal.question("> ")).trim();
      if (!player_input) continue;
      if (player_input === "/quit" || player_input === "/exit") break;
      const result = await runAIGameTurn({ session, observer, player_input, generate });
      if (!result.ok) {
        stdout.write(`[SYSTEM] ${result.error.details?.reason ?? result.error.code}\n\n`);
        continue;
      }
      session = result.session;
      stdout.write(`\n${result.turn.environment}\n`);
      for (const line of result.turn.dialogue) stdout.write(`${line.speaker}: ${line.text}\n`);
      stdout.write(`\n[ACTION: ${result.turn.selected_action} // ${result.turn.action_outcome}]\n\n`);
    }
  } finally {
    terminal.close();
  }
}

main().catch((error) => { console.error(`[FATAL] ${error.message}`); process.exitCode = 1; });
