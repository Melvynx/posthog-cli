import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { projectPath } from "../lib/config.js";

export const actionsResource = new Command("actions").description("Manage PostHog actions");

actionsResource
  .command("list")
  .description("List all actions")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--search <q>", "Search by name")
  .option("--fields <cols>", "Comma-separated columns to display")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const params: Record<string, string> = {
        limit: opts.limit,
        offset: opts.offset,
      };
      if (opts.search) params.search = opts.search;
      const data = (await client.get(projectPath("actions/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

actionsResource
  .command("get")
  .description("Get an action by ID")
  .argument("<id>", "Action ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(projectPath(`actions/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

actionsResource
  .command("create")
  .description("Create a new action")
  .requiredOption("--name <name>", "Action name")
  .option("--description <desc>", "Description")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = { name: opts.name };
      if (opts.description) body.description = opts.description;
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.post(projectPath("actions/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

actionsResource
  .command("update")
  .description("Update an action")
  .argument("<id>", "Action ID")
  .option("--name <name>", "New name")
  .option("--description <desc>", "New description")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const body: Record<string, unknown> = {};
      if (opts.name) body.name = opts.name;
      if (opts.description) body.description = opts.description;
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.patch(projectPath(`actions/${id}/`), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

actionsResource
  .command("delete")
  .description("Delete an action")
  .argument("<id>", "Action ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      await client.delete(projectPath(`actions/${id}/`));
      output({ deleted: true, id }, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
