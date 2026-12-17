// PreToolUse hook: stops Claude creating loose files at the top level of the home folder,
// where they get lost. Dotfiles (.bigqueryrc, .gitconfig), subfolders (~/.config/..., ~/projects/...)
// and files that already exist are left to the normal permission rules. Any error: allow.
// Covers Claude's file tools only; files made by shell commands are covered by the written rule.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, resolve } from "node:path";

try {
  const win = process.platform === "win32";
  const input = JSON.parse(readFileSync(0, "utf8"));
  let file = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  if (file) {
    if (file.startsWith("~/")) file = homedir() + file.slice(1);
    if (win) file = file.replace(/^\/([a-zA-Z])\//, "$1:/"); // Git Bash path: /c/Users/...
    file = resolve(input.cwd ?? ".", file);
    const real = (p) => {
      try { p = realpathSync(p); } catch {}
      return process.platform === "linux" ? p : p.toLowerCase();
    };
    if (real(dirname(file)) === real(homedir()) && !basename(file).startsWith(".") && !existsSync(file)) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason:
            "Loose files in the home folder get lost. Save it in the project's folder, or in " +
            "~/projects/general-tasks for one-off work, and tell the user the path. If a tool can " +
            "only read this file from the home folder, explain that and let the user create it.",
        },
      }));
    }
  }
} catch {}
