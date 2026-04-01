import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { envPath } from "../lib/config.js";

export const insightsResource = new Command("insights").description("Manage PostHog insights");

insightsResource
  .command("list")
  .description("List all insights")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--saved", "Only show saved insights")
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
      if (opts.saved) params.saved = "true";
      if (opts.search) params.search = opts.search;
      const data = (await client.get(envPath("insights/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

insightsResource
  .command("get")
  .description("Get an insight by ID")
  .argument("<id>", "Insight ID")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (id, opts) => {
    try {
      const data = await client.get(envPath(`insights/${id}/`));
      output(data, { json: opts.json, format: opts.format });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

insightsResource
  .command("create")
  .description("Create a new insight")
  .requiredOption("--name <name>", "Insight name")
  .option("--description <desc>", "Description")
  .option("--query <json>", "Query JSON (InsightVizNode format)")
  .option("--dashboard <id>", "Dashboard ID to add to")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = { name: opts.name, saved: true };
      if (opts.description) body.description = opts.description;
      if (opts.query) body.query = JSON.parse(opts.query);
      if (opts.dashboard) body.dashboards = [Number(opts.dashboard)];
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.post(envPath("insights/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

insightsResource
  .command("update")
  .description("Update an insight")
  .argument("<id>", "Insight ID")
  .option("--name <name>", "New name")
  .option("--description <desc>", "New description")
  .option("--query <json>", "New query JSON")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const body: Record<string, unknown> = {};
      if (opts.name) body.name = opts.name;
      if (opts.description) body.description = opts.description;
      if (opts.query) body.query = JSON.parse(opts.query);
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.patch(envPath(`insights/${id}/`), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

insightsResource
  .command("delete")
  .description("Soft-delete an insight")
  .argument("<id>", "Insight ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.patch(envPath(`insights/${id}/`), { deleted: true });
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

insightsResource
  .command("activity")
  .description("Get activity log for an insight")
  .argument("<id>", "Insight ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = (await client.get(envPath(`insights/${id}/activity/`))) as { results: unknown[] };
      output(data.results, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
