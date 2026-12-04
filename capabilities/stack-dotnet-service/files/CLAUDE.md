<!-- seed:stack-dotnet-service -->
## .NET services

- **Stay on a supported LTS.** Target the current LTS framework and pin the
  SDK in `global.json`. An out-of-support framework gets no security patches,
  so moving off one is scheduled work, not a someday.
- **One version per package, warnings are bugs.** Package versions live in
  `Directory.Packages.props`; `TreatWarningsAsErrors` lives in
  `Directory.Build.props`. Third-party analyzer warnings usually mean a
  parameter or attribute is silently ignored at runtime.
- **JSON goes through a source-generated `JsonSerializerContext`.** Add a
  `[JsonSerializable]` line for every type a route takes or returns. Under the
  slim builder or trimming, a missing one fails at runtime, not at build.
  Log through `[LoggerMessage]` methods, never with personal data.
- **One place maps exceptions to status codes.** Services throw typed
  exceptions for caller errors (400, 401, 403, 404). A stock
  `InvalidOperationException` for bad input becomes a 500 and can leak a
  stack trace.
- **Tests run on xunit v3 and Microsoft.Testing.Platform**, with the test
  runner set in `global.json`. Integration tests use a real database through
  Testcontainers, because in-memory providers skip constraints, transactions
  and row-level security.
- **Migrations only move forward.** Never edit one that has run anywhere;
  add a new one. DbUp journals scripts by name, so a rename or a namespace
  that doesn't match its folder re-runs or reorders scripts.
- **Images are built from the commit CI tested.** Use a multi-stage
  Dockerfile, run as a non-root user, and tag with the version and the
  commit SHA, never `latest` alone.
- **Secrets come from user-secrets locally and the environment or a secret
  store in production**, never from a committed `appsettings*.json`.
<!-- /seed:stack-dotnet-service -->
