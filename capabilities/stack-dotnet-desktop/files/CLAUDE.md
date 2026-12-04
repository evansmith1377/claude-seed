<!-- seed:stack-dotnet-desktop -->
## Windows desktop (.NET)

- **Stay on a supported LTS**, pin the SDK in `global.json`, and build
  release jobs on a pinned runner image (`windows-2025`, not
  `windows-latest`), so a runner bump can't change a release built from the
  same commit.
- **Formatting and analyzers are gates.** CI runs `dotnet format
  --verify-no-changes` against `.editorconfig`, and analyzer warnings in
  touched files get fixed, not suppressed.
- **Mutable state lives under `%LocalAppData%\<App>`**, never beside the
  executable or relative to the working directory. Installers and updaters
  replace the install folder, and anything stored there goes with it.
- **The UI thread never waits on I/O.** Long work runs on a task with a
  cancellation token. A collection bound to the UI and changed from a
  background thread needs synchronization.
- **Logic is testable without a window.** View models and services take
  their dependencies through constructors, so tests build them with fakes
  and never start the UI framework.
- **CI computes the version** from tags or a workflow input, not from a
  hand-edited `<Version>`. Releases publish a SHA256 and an SBOM. A signing
  step stays wired in, gated on its secret, so adding a certificate is a
  secret and not a workflow change.
- **Updates apply after the app exits**, never mid-session. Declare per-monitor
  DPI awareness and `asInvoker` in the manifest so the app never
  auto-elevates.
<!-- /seed:stack-dotnet-desktop -->
