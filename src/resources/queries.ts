import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { getEnvId } from "../lib/config.js";

export const queriesResource = new Command("queries").description(
  "Run HogQL queries against PostHog data",
);

queriesResource
  .command("run")
  .description("Execute a HogQL query")
  .requiredOption("--query <hogql>", "HogQL query string")
  .option("--limit <n>", "Max rows to return", "100")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText(
    "after",
    `\nExamples:
  posthog-cli queries run --query "SELECT event, count() FROM events GROUP BY event ORDER BY count() DESC LIMIT 10" --json
  posthog-cli queries run --query "SELECT properties.\\$browser, count() FROM events WHERE event='\\$pageview' GROUP BY properties.\\$browser" --json`,
  )
  .action(async (opts) => {
    try {
      const envId = getEnvId();
      const data = (await client.post(`/api/environments/${envId}/query/`, {
        query: {
          kind: "HogQLQuery",
          query: opts.query,
        },
      })) as { results?: unknown[][]; columns?: string[] };

      if (data.results && data.columns) {
        const rows = data.results.map((row) => {
          const obj: Record<string, unknown> = {};
          data.columns!.forEach((col, i) => {
            obj[col] = row[i];
          });
          return obj;
        });
        output(rows, { json: opts.json, format: opts.format });
      } else {
        output(data, { json: opts.json, format: opts.format });
      }
    } catch (err) {
      handleError(err, opts.json);
    }
  });

queriesResource
  .command("events")
  .description("Query events with a simplified interface")
  .option("--event <name>", "Event name filter (e.g. $pageview)")
  .option("--date-from <date>", "Start date (e.g. -7d, -30d, 2024-01-01)", "-7d")
  .option("--date-to <date>", "End date")
  .option("--limit <n>", "Max rows", "100")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const envId = getEnvId();
      let where = "";
      if (opts.event) where = `WHERE event = '${opts.event}'`;

      const query = `SELECT event, person_id, timestamp, properties FROM events ${where} ORDER BY timestamp DESC LIMIT ${opts.limit}`;

      const data = (await client.post(`/api/environments/${envId}/query/`, {
        query: {
          kind: "HogQLQuery",
          query,
          limit: Number(opts.limit),
        },
      })) as { results?: unknown[][]; columns?: string[] };

      if (data.results && data.columns) {
        const rows = data.results.map((row) => {
          const obj: Record<string, unknown> = {};
          data.columns!.forEach((col, i) => {
            obj[col] = row[i];
          });
          return obj;
        });
        output(rows, { json: opts.json, format: opts.format });
      } else {
        output(data, { json: opts.json, format: opts.format });
      }
    } catch (err) {
      handleError(err, opts.json);
    }
  });

queriesResource
  .command("trends")
  .description("Run a trends query (pageviews, events over time, etc.)")
  .requiredOption("--event <name>", "Event name (e.g. $pageview)")
  .option("--date-from <date>", "Start date", "-30d")
  .option("--date-to <date>", "End date")
  .option("--interval <i>", "Interval: hour, day, week, month", "day")
  .option("--math <type>", "Math: total, dau, weekly_active, monthly_active", "total")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const envId = getEnvId();
      const mathMap: Record<string, string> = {
        total: "total",
        dau: "dau",
        weekly_active: "weekly_active",
        monthly_active: "monthly_active",
      };
      const data = await client.post(`/api/environments/${envId}/query/`, {
        query: {
          kind: "InsightVizNode",
          source: {
            kind: "TrendsQuery",
            series: [
              {
                kind: "EventsNode",
                event: opts.event,
                math: mathMap[opts.math] ?? "total",
              },
            ],
            interval: opts.interval,
            dateRange: {
              date_from: opts.dateFrom,
              ...(opts.dateTo && { date_to: opts.dateTo }),
            },
          },
        },
      });
      output(data, { json: opts.json, format: opts.format });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

queriesResource
  .command("funnels")
  .description("Run a funnel query")
  .requiredOption("--events <names>", "Comma-separated event names for funnel steps")
  .option("--date-from <date>", "Start date", "-30d")
  .option("--date-to <date>", "End date")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const envId = getEnvId();
      const events = opts.events.split(",").map((e: string) => ({
        kind: "EventsNode",
        event: e.trim(),
      }));
      const data = await client.post(`/api/environments/${envId}/query/`, {
        query: {
          kind: "InsightVizNode",
          source: {
            kind: "FunnelsQuery",
            series: events,
            dateRange: {
              date_from: opts.dateFrom,
              ...(opts.dateTo && { date_to: opts.dateTo }),
            },
          },
        },
      });
      output(data, { json: opts.json, format: opts.format });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
