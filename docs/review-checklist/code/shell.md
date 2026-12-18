# Shell

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## shell-readable (23 PRs)

Keep command sequences and argument ownership visible rather than relying on shell side effects.

- Mutate global `$@` to build arguments → collect them in a shared array. [Review](https://github.com/coreos/coreos-assembler/pull/3040#discussion_r953151850)
- Chain a multi-line `RUN` with continuations and `&&` → use a `RUN` heredoc. [Review](https://github.com/bootc-dev/bootc/pull/1768#discussion_r2540106915)

## shell-strict (20 PRs)

Handle unexpected states explicitly and quote values meant to stay one argument.

- Exit successfully on an unexpected reboot count → use `case` and fail outside the expected counts. [Review](https://github.com/bootc-dev/bootc/pull/1642#discussion_r2382531485)
- Expand `${attr}` unquoted for `setfattr -x` → pass `"${attr}"`. [Review](https://github.com/openshift/okd-machine-os/pull/107#discussion_r597162707)
