// Ink (through is-in-ci) draws nothing but the last frame when CI or a CI_*
// variable is set, which leaves an interactive game blank in a terminal
// started from such an environment. Sea Trader is only ever played in a
// terminal, so it tells Ink it is not in CI. Imported first in cli.tsx, before
// Ink reads the environment.
if (process.stdout.isTTY) process.env["CI"] = "false";

export {};
