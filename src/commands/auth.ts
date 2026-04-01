import { Command } from "commander";
import { getToken, setToken, removeToken, hasToken, maskToken } from "../lib/auth.js";
import { client } from "../lib/client.js";
import { log } from "../lib/logger.js";
import { handleError } from "../lib/errors.js";
import { setEnvId } from "../lib/config.js";

export const authCommand = new Command("auth").description("Manage API authentication");

authCommand
  .command("set")
  .description("Save your PostHog personal API key and auto-detect environment")
  .argument("<token>", "Your PostHog personal API key (phx_...)")
  .option("--env <id>", "Manually set environment ID instead of auto-detecting")
  .addHelpText("after", "\nExample:\n  posthog-cli auth set phx_abc123\n  posthog-cli auth set phx_abc123 --env 12345")
  .action(async (token: string, opts: { env?: string }) => {
    setToken(token);
    log.success("Token saved securely");

    if (opts.env) {
      setEnvId(opts.env);
      log.success(`Environment ID set to ${opts.env}`);
      return;
    }

    try {
      log.info("Auto-detecting environment...");
      const me = (await client.get("/api/users/@me/")) as {
        team?: { id: number; name: string };
        first_name?: string;
      };
      if (me?.team?.id) {
        setEnvId(String(me.team.id));
        log.success(`Environment set to "${me.team.name}" (${me.team.id})`);
      }
    } catch {
      log.warn("Could not auto-detect environment. Set manually: posthog-cli config set-env <id>");
    }
  });

authCommand
  .command("show")
  .description("Display current token (masked by default)")
  .option("--raw", "Show the full unmasked token")
  .action((opts: { raw?: boolean }) => {
    if (!hasToken()) {
      log.warn("No token configured. Run: posthog-cli auth set <token>");
      return;
    }
    const token = getToken();
    console.log(opts.raw ? token : `Token: ${maskToken(token)}`);
  });

authCommand
  .command("remove")
  .description("Delete the saved token")
  .action(() => {
    removeToken();
    log.success("Token removed");
  });

authCommand
  .command("test")
  .description("Verify your token works by making a test API call")
  .action(async () => {
    try {
      const me = (await client.get("/api/users/@me/")) as {
        first_name?: string;
        email?: string;
        team?: { id: number; name: string };
      };
      log.success(`Authenticated as ${me.first_name} (${me.email})`);
      if (me.team) {
        log.info(`Active project: ${me.team.name} (${me.team.id})`);
      }
    } catch (err) {
      handleError(err);
    }
  });
