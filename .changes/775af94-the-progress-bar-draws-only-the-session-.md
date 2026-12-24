bump: patch

The progress bar draws only the session's own job list, so a second session in the same folder no longer shows another session's work. Job lists under long paths no longer share one progress record. On Linux and macOS a wipe under $env:TEMP asks first, as on Windows.
