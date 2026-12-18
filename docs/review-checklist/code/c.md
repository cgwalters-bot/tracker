# C

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## c-modern-style (35 PRs)

Use the language's direct idioms where the API does not require a special convention.

- Decrement the count by hand while iterating → use a counted `for` loop. [Review](https://github.com/coreos/rpm-ostree/pull/4271#discussion_r1199308990)
- Use `gboolean` for a private predicate → consider `bool` where no GLib interface requires it. [Review](https://github.com/coreos/rpm-ostree/pull/3757#discussion_r894816746)

## c-autocleanup (30 PRs)

Tie owned allocations to scope so every return path releases them.

- Allocate a character buffer with `new char[…]` → use `g_autofree` with `g_malloc`. [Review](https://github.com/coreos/rpm-ostree/pull/4937#discussion_r1581188118)
- Store an owned string list in plain `gchar **` → declare it `g_auto(GStrv)`. [Review](https://github.com/ostreedev/ostree/pull/2605#discussion_r879399430)

## c-error-convention (23 PRs)

Follow the function's error convention so callers receive both a failure signal and its cause.

- Boolean result plus a `GVariant` output parameter → return `GVariant *` or `NULL` on error. [Review](https://github.com/coreos/rpm-ostree/pull/2459#discussion_r562288496)
- Return bare `FALSE` after `setns` fails → set the error with `glnx_throw_errno_prefix`. [Review](https://github.com/ostreedev/ostree/pull/3358#discussion_r1890694352)
