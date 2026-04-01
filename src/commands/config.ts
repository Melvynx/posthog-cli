import { Command } from "commander";
import { client } from "../lib/client.js";
import { log } from "../lib/logger.js";
import { handleError } from "../lib/errors.js";
import { setEnvId, ENV_PATH, getEnvId } from "../lib/config.js";
import { output } from "../lib/output.js";
import { existsSync } from "fs";

export const configCommand = new Command("config").description("Manage CLI configuration");

configCommand
  .command("set-env")
  .description("Set the PostHog environment/project ID")
  .argument("<id>", "Environment/project ID")
  .addHelpText("after", "\nExample:\n  posthog-cli config set-env 24134")
  .action((id: string) => {
    setEnvId(id);
    log.success(`Environment ID set to ${id}`);
  });

configCommand
  .command("show")
  .description("Show current configuration")
  .option("--json", "Output as JSON")
  .action((opts: { json?: boolean }) => {
    let envId = "(not set)";
    try {
      envId = getEnvId();
    } catch {}
    output(
      { environment_id: envId, env_path: ENV_PATH, env_file_exists: existsSync(ENV_PATH) },
      { json: opts.json },
    );
  });

configCommand
  .command("list-projects")
  .description("List all available projects/environments")
  .option("--json", "Output as JSON")
  .action(async (opts: { json?: boolean }) => {
    try {
      const me = (await client.get("/api/users/@me/")) as {
        organization?: { teams: Array<{ id: number; name: string; api_token: string }> };
      };
      const teams =
        me?.organization?.teams?.map((t) => ({
          id: t.id,
          name: t.name,
        })) ?? [];
      output(teams, { json: opts.json });
    } catch (err) {
      handleError(err, opts.json);
    }
  });
