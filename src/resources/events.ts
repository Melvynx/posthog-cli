import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { envPath } from "../lib/config.js";

export const eventsResource = new Command("events").description("Query PostHog events");

eventsResource
  .command("list")
  .description("List recent events")
  .option("--limit <n>", "Max results", "20")
  .option("--event <name>", "Filter by event name (e.g. $pageview)")
  .option("--person-id <id>", "Filter by person ID")
  .option("--after <date>", "Events after this date (ISO format)")
  .option("--before <date>", "Events before this date (ISO format)")
  .option("--properties <json>", "Filter by properties (JSON array)")
  .option("--fields <cols>", "Comma-separated columns to display")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const params: Record<string, string> = {
        limit: opts.limit,
        orderBy: '["-timestamp"]',
      };
      if (opts.event) params.event = opts.event;
      if (opts.personId) params.person_id = opts.personId;
      if (opts.after) params.after = opts.after;
      if (opts.before) params.before = opts.before;
      if (opts.properties) params.properties = opts.properties;
      const data = (await client.get(envPath("events/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

eventsResource
  .command("get")
  .description("Get a single event by ID")
  .argument("<id>", "Event ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(envPath(`events/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

eventsResource
  .command("values")
  .description("Get property values for an event")
  .requiredOption("--event <name>", "Event name (e.g. $pageview)")
  .requiredOption("--property <key>", "Property key to get values for")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const data = await client.get(envPath("events/values/"), {
        event_name: opts.event,
        key: opts.property,
      });
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
