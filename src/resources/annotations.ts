import { Command } from "commander";
import { client } from "../lib/client.js";
import { output } from "../lib/output.js";
import { handleError } from "../lib/errors.js";
import { projectPath } from "../lib/config.js";

export const annotationsResource = new Command("annotations").description(
  "Manage PostHog annotations",
);

annotationsResource
  .command("list")
  .description("List all annotations")
  .option("--limit <n>", "Max results", "20")
  .option("--offset <n>", "Offset for pagination", "0")
  .option("--search <q>", "Search annotations")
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
      const data = (await client.get(projectPath("annotations/"), params)) as { results: unknown[] };
      output(data.results, { json: opts.json, format: opts.format, fields: opts.fields?.split(",") });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

annotationsResource
  .command("get")
  .description("Get an annotation by ID")
  .argument("<id>", "Annotation ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const data = await client.get(projectPath(`annotations/${id}/`));
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

annotationsResource
  .command("create")
  .description("Create an annotation")
  .requiredOption("--content <text>", "Annotation content")
  .requiredOption("--date <date>", "Date for the annotation (ISO format)")
  .option("--scope <scope>", "Scope: organization or project", "project")
  .option("--dashboard <id>", "Dashboard ID to attach to")
  .option("--json", "Output as JSON")
  .action(async (opts) => {
    try {
      const body: Record<string, unknown> = {
        content: opts.content,
        date_marker: opts.date,
        scope: opts.scope,
      };
      if (opts.dashboard) body.dashboard_item = Number(opts.dashboard);
      const data = await client.post(projectPath("annotations/"), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

annotationsResource
  .command("update")
  .description("Update an annotation")
  .argument("<id>", "Annotation ID")
  .option("--content <text>", "New content")
  .option("--date <date>", "New date")
  .option("--scope <scope>", "New scope: organization or project")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      const body: Record<string, unknown> = {};
      if (opts.content) body.content = opts.content;
      if (opts.date) body.date_marker = opts.date;
      if (opts.scope) body.scope = opts.scope;
      const data = await client.patch(projectPath(`annotations/${id}/`), body);
      output(data, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });

annotationsResource
  .command("delete")
  .description("Delete an annotation")
  .argument("<id>", "Annotation ID")
  .option("--json", "Output as JSON")
  .action(async (id, opts) => {
    try {
      await client.delete(projectPath(`annotations/${id}/`));
      output({ deleted: true, id }, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
