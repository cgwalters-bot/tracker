# Rust

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## rust-types (103 PRs)

Express intent in the type or declaration so later uses do not need conversions or guesswork.

- Cast a value from the data array to `u64` → give the first array literal a `u64` suffix. [Review](https://github.com/bootc-dev/bootc/pull/1397#discussion_r2193180348)
- Declare fixed path strings `static` → use `const`. [Review](https://github.com/coreos/rpm-ostree/pull/4697#discussion_r1414466296)

## rust-combinators (62 PRs)

Use a combinator when it says directly how optional or iterated values are transformed.

- Match an optional gid and parse the `Some` arm → `map` the parser and `transpose()?`. [Review](https://github.com/coreos/rpm-ostree/pull/3778#discussion_r924816554)
- Push optional deletions in nested loops → `chain().flatten().collect()`. [Review](https://github.com/bootc-dev/bootc/pull/2105#discussion_r3033297473)

## rust-std-helpers (62 PRs)

Prefer standard parsing and collection methods; their boundary behavior is already defined.

- Inspect the first and last quote bytes and slice → use `strip_prefix` and `strip_suffix`. [Review](https://github.com/bootc-dev/bootc/pull/1476#discussion_r2248482836)
- Iterate over `splitn(2, …)` to get two fields → destructure the result of `split_once`. [Review](https://github.com/bootc-dev/bootc/pull/1146#discussion_r1971868488)

## rust-utf8 (28 PRs)

Make the path encoding contract explicit so lossy conversion does not change comparisons.

- Accept bind paths as `&str` → accept `AsRef<Utf8Path>` (or `AsRef<Path>` if unrestricted). [Review](https://github.com/bootc-dev/bootc/pull/1816#discussion_r2737822775)
- Compare parents through `to_string_lossy()` → use UTF-8 path types when that encoding is required. [Review](https://github.com/coreos/bootupd/pull/669#discussion_r1659249376)

## rust-async (7 PRs)

Ask whether an async interface is needed. Where it is, keep blocking work off the runtime and preserve state across cancellation.

- `async fn from_state` with no `await` → consider a synchronous function here. [Review](https://github.com/bootc-dev/bootc/pull/860#discussion_r1826249108)
- Recreate a stateful line read inside `select!` → keep the line reader across selections. [Review](https://github.com/containers/conmon-rs/pull/317#discussion_r847341528)
