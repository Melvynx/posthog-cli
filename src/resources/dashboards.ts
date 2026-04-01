import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { envPath } from "../lib/config.js";

export const dashboardsResource = new Command("dashboards").description(
  "Manage PostHog dashboards",
);

dashboardsResource
  .command("list")
  .description("List all dashboards")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--fields <cols>", "Comma-separated columns to display")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (opts) => {
    try {
      const data = (await client.get(envPath("dashboards/"), {
        limit: opts.limit,
        offset: opts.offset,
      })) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("get")
  .description("Get a dashboard by ID")
  .argument("<id>", "Dashboard ID")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .action(async (id, opts) => {
    try {
      const data = await client.get(envPath(`dashboards/${id}/`));
      output(data, { json: opts.json, format: opts.format });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("create")
  .description("Create a new dashboard")
  .requiredOption("--name <name>", "Dashboard name")
  .option("--description <desc>", "Dashboard description")
  .option("--pinned", "Pin the dashboard")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = { name: opts.name };
      if (opts.description) body.description = opts.description;
      if (opts.pinned) body.pinned = true;
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.post(envPath("dashboards/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("update")
  .description("Update a dashboard")
  .argument("<id>", "Dashboard ID")
  .option("--name <name>", "New name")
  .option("--description <desc>", "New description")
  .option("--pinned <bool>", "Pin/unpin")
  .option("--tags <tags>", "Comma-separated tags")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const body: Record<string, unknown> = {};
      if (opts.name) body.name = opts.name;
      if (opts.description) body.description = opts.description;
      if (opts.pinned !== undefined) body.pinned = opts.pinned === "true";
      if (opts.tags) body.tags = opts.tags.split(",").map((t: string) => t.trim());
      const data = await client.patch(envPath(`dashboards/${id}/`), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("delete")
  .description("Soft-delete a dashboard (sets deleted=true)")
  .argument("<id>", "Dashboard ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.patch(envPath(`dashboards/${id}/`), { deleted: true });
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("sharing")
  .description("Get sharing configuration for a dashboard")
  .argument("<id>", "Dashboard ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(envPath(`dashboards/${id}/sharing/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

dashboardsResource
  .command("copy-tile")
  .description("Copy a tile from one dashboard to another")
  .argument("<target-dashboard-id>", "Target dashboard ID")
  .requiredOption("--from <id>", "Source dashboard ID")
  .requiredOption("--tile <id>", "Tile ID to copy")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.post(envPath(`dashboards/${id}/copy_tile/`), {
        fromDashboardId: Number(opts.from),
        tileId: Number(opts.tile),
      });
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
