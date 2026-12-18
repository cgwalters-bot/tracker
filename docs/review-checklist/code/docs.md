# Documentation

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## docs-update (122 PRs)

Document the actual behavior where users or callers look for it; a generic description can promise too much.

- Describe an option as “Show verbose output” → specify that it includes additional human-readable fields. [Review](https://github.com/bootc-dev/bootc/pull/1399#discussion_r2193480396)
- Leave the comparison contract implicit → document that equality ignores mtime. [Review](https://github.com/bootc-dev/bootc/pull/1485#discussion_r2266782163)

## typo (59 PRs)

Correct misspellings in prose and identifiers so readers can recognize and search for the intended term.

- “in it's own directory” → “in its own directory”. [Review](https://github.com/CentOS/centos-bootc/pull/245#discussion_r1475399178)
- `InteruptHandler` → `InterruptHandler`. [Review](https://github.com/openshift/machine-config-operator/pull/2395#discussion_r578710561)
