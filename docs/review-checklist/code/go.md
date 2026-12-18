# Go

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## go-idioms (17 PRs)

Use Go's declaration and I/O conventions so callers can compose ordinary operations.

- Assign to a predeclared `infos` → use `infos, err := img.LayerInfosForCopy(ctx)`. [Review](https://github.com/podman-container-tools/skopeo/pull/1802#discussion_r1020253247)
- Have the caller manage inline chunks and prefixes → return a writer suitable for `io.Copy`. [Review](https://github.com/podman-container-tools/container-libs/pull/651#discussion_r3040339293)
