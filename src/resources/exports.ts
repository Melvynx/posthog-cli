import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { envPath } from "../lib/config.js";

export const exportsResource = new Command("exports").description("Manage PostHog exports");

exportsResource
  .command("list")
  .description("List all exports")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--fields <cols>", "Comma-separated columns to display")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const data = (await client.get(envPath("exports/"), {
        limit: opts.limit,
        offset: opts.offset,
      })) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

exportsResource
  .command("create")
  .description("Create a new export")
  .option("--dashboard <id>", "Dashboard ID to export")
  .option("--insight <id>", "Insight ID to export")
  .requiredOption("--format-type <type>", "Export format: image/png, application/pdf, text/csv")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = {
        export_format: opts.formatType,
      };
      if (opts.dashboard) body.dashboard = Number(opts.dashboard);
      if (opts.insight) body.insight = Number(opts.insight);
      const data = await client.post(envPath("exports/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
