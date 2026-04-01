#!/usr/bin/env bun
import { Command } from "commander";
import { globalFlags } from "./lib/config.js";
import { authCommand } from "./commands/auth.js";
import { configCommand } from "./commands/config.js";
import { dashboardsResource } from "./resources/dashboards.js";
import { insightsResource } from "./resources/insights.js";
import { eventsResource } from "./resources/events.js";
import { personsResource } from "./resources/persons.js";
import { featureFlagsResource } from "./resources/feature-flags.js";
import { queriesResource } from "./resources/queries.js";
import { annotationsResource } from "./resources/annotations.js";
import { actionsResource } from "./resources/actions.js";
import { cohortsResource } from "./resources/cohorts.js";
import { exportsResource } from "./resources/exports.js";

const program = new Command();

program
  .name("posthog-cli")
  .description("CLI for the PostHog analytics API")
  .version("0.1.0")
  .option("--json", "Output as JSON", false)
  .option("--format <fmt>", "Output format: text, json, csv, yaml", "text")
  .option("--verbose", "Enable debug logging", false)
  .option("--no-color", "Disable colored output")
  .option("--no-header", "Omit table/csv headers (for piping)")
  .option("--env <id>", "PostHog environment/project ID override")
  .hook("preAction", (_thisCmd, actionCmd) => {
    const root = actionCmd.optsWithGlobals();
    globalFlags.json = root.json ?? false;
    globalFlags.format = root.format ?? "text";
    globalFlags.verbose = root.verbose ?? false;
    globalFlags.noColor = root.color === false;
    globalFlags.noHeader = root.header === false;
    globalFlags.env = root.env ?? "";
  });

program.addCommand(authCommand);
program.addCommand(configCommand);
program.addCommand(dashboardsResource);
program.addCommand(insightsResource);
program.addCommand(eventsResource);
program.addCommand(personsResource);
program.addCommand(featureFlagsResource);
program.addCommand(queriesResource);
program.addCommand(annotationsResource);
program.addCommand(actionsResource);
program.addCommand(cohortsResource);
program.addCommand(exportsResource);

program.parse();
