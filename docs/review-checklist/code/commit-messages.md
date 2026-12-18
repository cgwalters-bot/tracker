# Commit messages

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## commit-split (109 PRs)

Separate independently useful preparation and fixes so each change can be reviewed on its merits.

- Introduce an RPM metadata parser inside a larger change → land the parser in a preparatory PR. [Review](https://github.com/coreos/bootupd/pull/420#discussion_r1063410423)
- Bundle a duplicate-first-package fix with refactoring → split the fix into a prep commit. [Review](https://github.com/ostreedev/ostree-rs-ext/pull/456#discussion_r1180747811)

## commit-message (75 PRs)

State the scope and reason in the commit message so history explains what actually changed.

- “disable xattr by default” → qualify the default as applying to Fedora. [Review](https://github.com/dracut-ng/dracut/pull/1987#discussion_r2661996330)
- Mention only part of a dependency update → mention the `rustix` bump for consumers using both crates. [Review](https://github.com/sunfishcode/cap-std/pull/231#discussion_r796762069)
