import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { projectPath } from "../lib/config.js";

export const cohortsResource = new Command("cohorts").description("Manage PostHog cohorts");

cohortsResource
  .command("list")
  .description("List all cohorts")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--fields <cols>", "Comma-separated columns to display")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const data = (await client.get(projectPath("cohorts/"), {
        limit: opts.limit,
        offset: opts.offset,
      })) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

cohortsResource
  .command("get")
  .description("Get a cohort by ID")
  .argument("<id>", "Cohort ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(projectPath(`cohorts/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

cohortsResource
  .command("create")
  .description("Create a new cohort")
  .requiredOption("--name <name>", "Cohort name")
  .option("--description <desc>", "Description")
  .option("--groups <json>", "Groups JSON (filter definition)")
  .option("--is-static", "Create a static cohort")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = { name: opts.name };
      if (opts.description) body.description = opts.description;
      if (opts.groups) body.groups = JSON.parse(opts.groups);
      if (opts.isStatic) body.is_static = true;
      const data = await client.post(projectPath("cohorts/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

cohortsResource
  .command("delete")
  .description("Delete a cohort")
  .argument("<id>", "Cohort ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      await client.delete(projectPath(`cohorts/${id}/`));
      output({ deleted: true, id }, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
