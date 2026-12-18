# Python

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## python-idioms (7 PRs)

Use Python's built-in idioms for resource lifetime, control flow and parsing so the intended operation is explicit.

- Print a formatted exception then `sys.exit(1)` → `raise SystemExit(f"Failed to invoke command: {e}")`. [Review](https://github.com/coreos/coreos-assembler/pull/2887#discussion_r891726090)
- Read a key file and leave cleanup to garbage collection → read it inside `with open(...)`. [Review](https://github.com/osbuild/osbuild/pull/1343#discussion_r1264192285)
