<!-- seed:stack-windows-automation -->
## Unattended Windows automation

- **Report, never guess.** A run that can't read or verify something says
  so, exits non-zero and leaves a signal the owner will see (an email, a
  toast, a file in the folder they check). It never fills in a value. Nobody
  watches these runs, so a silent fallback is a wrong result that persists.
- **Every run is idempotent and every write is atomic** (write to a temp
  file, then rename). A run killed halfway, then run again, must end in the
  same state.
- **A `--dry-run` writes nothing and logs what it would do.** Use it to check
  any change to what the tool touches before running it for real.
- **Secrets live in Windows Credential Manager**, never in a config file,
  log, argument list or commit.
- **Standard library first.** A dependency must be worth the install step on
  a bare machine. Ship as one folder or one executable.
- **Paths are absolute or derived.** Never resolve against the working
  directory, which Task Scheduler sets to `System32`. Logs go under
  `%LOCALAPPDATA%\<tool>\logs` and rotate.
- **Destructive operations log every file they touch.** Never widen a
  delete path or pattern without saying so. Skip a file that is still
  growing.
- **A local web UI binds to 127.0.0.1**, checks the `Host` header and requires
  a token on every state-changing request. Without them, any web page in the
  browser can drive it.
- **Keep Windows-only calls behind a seam** so the tests run on any OS.
<!-- /seed:stack-windows-automation -->
