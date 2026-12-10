import { Command } from "commander";
import { getToken, setToken, removeToken, hasToken, maskToken } from "../lib/auth.js";
import { client } from "../lib/client.js";
import { log } from "../lib/logger.js";
import { handleError } from "../lib/errors.js";
import { setEnvId, getEnvId, envPath } from "../lib/config.js";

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
  .command("reconnect")
  .description("Read a new personal API key from the clipboard (or stdin), save it and test it, never printing it")
  .option("--stdin", "Read the key from stdin instead of the clipboard (pbpaste)")
  .addHelpText(
    "after",
    "\nCopy a phx_ key from https://eu.posthog.com/settings/user-api-keys, then:\n  posthog-cli auth reconnect\n  pbpaste | posthog-cli auth reconnect --stdin",
  )
  .action(async (opts: { stdin?: boolean }) => {
    const raw = opts.stdin
      ? await new Response(Bun.stdin.stream()).text()
      : await new Response(Bun.spawn(["pbpaste"], { stdout: "pipe" }).stdout).text();
    const token = raw.trim();
    if (!/^phx_[A-Za-z0-9_-]{20,}$/.test(token)) {
      log.error(`KO: no PostHog personal key (phx_...) in ${opts.stdin ? "stdin" : "the clipboard"}. Copy it again.`);
      process.exit(1);
    }

    const previous = hasToken() ? getToken() : null;
    setToken(token);
    try {
      const me = (await client.get("/api/users/@me/")) as { email?: string; team?: { id: number; name: string } };
      let envId: string | null = null;
      try {
        envId = getEnvId();
      } catch {
        if (me?.team?.id) {
          setEnvId(String(me.team.id));
          envId = String(me.team.id);
        }
      }
      if (envId) {
        await client.post(envPath("query/"), { query: { kind: "HogQLQuery", query: "SELECT 1" } });
      }
      log.success(`OK: new key saved, authenticated as ${me.email}${envId ? `, HogQL works on project ${envId}` : ""}`);
    } catch (err) {
      if (previous) setToken(previous);
      else removeToken();
      log.error(`KO: the new key was rejected${previous ? ", previous key restored" : ""}.`);
      handleError(err);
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
