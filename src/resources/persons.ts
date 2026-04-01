import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { envPath } from "../lib/config.js";

export const personsResource = new Command("persons").description("Manage PostHog persons");

personsResource
  .command("list")
  .description("List persons")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--search <q>", "Search by email, name, or distinct ID")
  .option("--properties <json>", "Filter by properties (JSON array)")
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
      if (opts.properties) params.properties = opts.properties;
      const data = (await client.get(envPath("persons/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

personsResource
  .command("get")
  .description("Get a person by ID")
  .argument("<id>", "Person ID (UUID)")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(envPath(`persons/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

personsResource
  .command("delete")
  .description("Delete a person")
  .argument("<id>", "Person ID (UUID)")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      await client.delete(envPath(`persons/${id}/`));
      output({ deleted: true, id }, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

personsResource
  .command("properties")
  .description("List all person property keys")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const data = await client.get(envPath("persons/properties/"));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
