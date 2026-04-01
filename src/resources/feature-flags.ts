import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { projectPath } from "../lib/config.js";

export const featureFlagsResource = new Command("feature-flags").description(
  "Manage PostHog feature flags",
);

featureFlagsResource
  .command("list")
  .description("List all feature flags")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--search <q>", "Search by name or key")
  .option("--active", "Only show active flags")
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
      if (opts.active) params.active = "true";
      const data = (await client.get(projectPath("feature_flags/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

featureFlagsResource
  .command("get")
  .description("Get a feature flag by ID")
  .argument("<id>", "Feature flag ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(projectPath(`feature_flags/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

featureFlagsResource
  .command("create")
  .description("Create a new feature flag")
  .requiredOption("--key <key>", "Flag key (unique identifier)")
  .requiredOption("--name <name>", "Human-readable name")
  .option("--description <desc>", "Description")
  .option("--active", "Set flag as active immediately")
  .option("--rollout-percentage <n>", "Rollout percentage (0-100)")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = {
        key: opts.key,
        name: opts.name,
        active: opts.active ?? false,
      };
      if (opts.description) body.description = opts.description;
      if (opts.rolloutPercentage) {
        body.filters = {
          groups: [
            {
              rollout_percentage: Number(opts.rolloutPercentage),
            },
          ],
        };
      }
      const data = await client.post(projectPath("feature_flags/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

featureFlagsResource
  .command("update")
  .description("Update a feature flag")
  .argument("<id>", "Feature flag ID")
  .option("--name <name>", "New name")
  .option("--description <desc>", "New description")
  .option("--active <bool>", "Enable/disable")
  .option("--rollout-percentage <n>", "Rollout percentage (0-100)")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const body: Record<string, unknown> = {};
      if (opts.name) body.name = opts.name;
      if (opts.description) body.description = opts.description;
      if (opts.active !== undefined) body.active = opts.active === "true";
      if (opts.rolloutPercentage) {
        body.filters = {
          groups: [{ rollout_percentage: Number(opts.rolloutPercentage) }],
        };
      }
      const data = await client.patch(projectPath(`feature_flags/${id}/`), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

featureFlagsResource
  .command("delete")
  .description("Delete a feature flag")
  .argument("<id>", "Feature flag ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      await client.delete(projectPath(`feature_flags/${id}/`));
      output({ deleted: true, id }, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
