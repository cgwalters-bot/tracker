# Code review checklist

> This text is LLM generated.

Use this list when a change touches the behavior in question. Flag a concrete consequence or a simpler replacement; a high PR count is not a reason to request churn. Counts are distinct training PRs for the corresponding [taxonomy tag](taxonomy.md); follow a count for examples.

- Reuse an existing helper when it already implements the behavior; two implementations can drift. [209 PRs](core-examples.md#reuse-existing-helper-209-prs).
- Remove redundant settings and code so readers can tell what actually controls behavior. [200 PRs](core-examples.md#remove-dead-code-200-prs).
- Give repeated logic one owner so a fix applies to every caller. [169 PRs](core-examples.md#dedupe-code-169-prs).
- Put policy and conversions in the component that owns the data; callers should not need its internals. [172 PRs](core-examples.md#right-layer-172-prs).
- Exercise the behavior the patch changes so a regression is visible, not just a successful command. [182 PRs](core-examples.md#add-tests-182-prs).
- Explain the constraint behind surprising code; keep the explanation accurate as the code changes. [138 PRs](core-examples.md#comment-why-138-prs).
- Avoid work whose result the caller does not need, especially on a common path. [136 PRs](core-examples.md#efficiency-136-prs).
- Read the effective configuration rather than assuming the layout of the developer's machine. [126 PRs](core-examples.md#detect-not-hardcode-126-prs).
- Name the distinguishing behavior so readers know what a call promises. [124 PRs](core-examples.md#clear-naming-124-prs).
- Keep expensive coverage proportionate and CI steps reproducible outside the service. [112 PRs](core-examples.md#ci-design-112-prs).
- Expose a deliberate, supported interface rather than incidental representation. [87 PRs](core-examples.md#api-surface-87-prs).
- Make command syntax tell users which operation and arguments they are selecting. [85 PRs](core-examples.md#cli-design-85-prs).
- Handle only the failure you expect; turning all errors into absence hides real failures. [75 PRs](core-examples.md#error-no-swallow-75-prs).
- Name repeated literals so the contract is visible and can be changed in one place. [72 PRs](core-examples.md#named-constants-72-prs).
- Match the surrounding code's conventions so an ordinary operation does not look exceptional. [62 PRs](core-examples.md#follow-project-convention-62-prs).
- Avoid depending on timing: publish updates atomically, coordinate shutdown and give retries an explicit limit. [59 PRs](core-examples.md#avoid-races-59-prs).
- Apply the project's formatting and naming style so review can focus on behavior. [58 PRs](core-examples.md#run-formatter-58-prs).
- Say what happened in terms meaningful to the user; do not warn about expected states. [57 PRs](core-examples.md#user-facing-messages-57-prs).
- Prefer a dependency the project already maintains when it meets the need. [55 PRs](core-examples.md#dependency-weight-55-prs).
- Return a fallible operation's error to the caller instead of panicking or carrying on. [53 PRs](core-examples.md#error-propagate-53-prs).
- Exit a branch once its outcome is known so the main path is easy to follow. [45 PRs](core-examples.md#reduce-nesting-45-prs).
- Resolve paths relative to the intended directory handle, not an implicit process root. [40 PRs](core-examples.md#fd-relative-fs-40-prs).
- Validate external data before relying on its contents, lengths or offsets; internal assumptions may not hold at a parser boundary. [26 PRs](core-examples.md#untrusted-input-26-prs).
- Preserve the underlying error and name the input so a failure can be diagnosed. [25 PRs](core-examples.md#error-context-25-prs).
- Give tests an isolated root or machine so results do not depend on or modify the host. [24 PRs](core-examples.md#hermetic-tests-24-prs).
- Choose runtime locations and permissions for the intended users, not convenient shared defaults. [22 PRs](core-examples.md#secure-files-22-prs).
- Assert internal invariants directly so a programming error is not mistaken for a normal outcome. [21 PRs](core-examples.md#assert-invariants-21-prs).
- Use a system or library operation when a subprocess adds no useful behavior. [20 PRs](core-examples.md#prefer-library-call-20-prs).
- Leave user output to the CLI; a library caller must control where diagnostics go. [15 PRs](core-examples.md#error-log-xor-propagate-15-prs).
- Keep generated binaries out of the source tree so they cannot be mistaken for source inputs. [9 PRs](core-examples.md#no-binaries-in-git-9-prs).

## Appendices

[Rust](rust.md), [C](c.md), [Shell](shell.md), [Go](go.md), [Python](python.md), [Documentation](docs.md), [Commit messages](commit-messages.md), [Image-based OS projects](project-specific.md).
