# Core examples

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## reuse-existing-helper (209 PRs)

Reuse an existing helper when it already implements the behavior; two implementations can drift.

- Special-case `ImageError::NotFound` → call `get_directory_opt`. [Review](https://github.com/bootc-dev/bootc/pull/1485#discussion_r2285634633)
- Scan `.conf` extensions locally → filter the output of `read_tmpfiles()`. [Review](https://github.com/bootc-dev/bootc/pull/1570#discussion_r2316405320)

## remove-dead-code (200 PRs)

Remove redundant settings and code so readers can tell what actually controls behavior.

- Repeat the store in `--storage-opt` → inherit the environment setting. [Review](https://github.com/bootc-dev/bcvk/pull/166#discussion_r2581901241)
- Repeat `become: true` on a task → rely on the playbook setting. [Review](https://github.com/containers/ai-lab-recipes/pull/428#discussion_r1589733376)

## dedupe-code (169 PRs)

Give repeated logic one owner so a fix applies to every caller.

- Repeat the manifest existence test → hoist the common `-f` check. [Review](https://github.com/coreos/coreos-assembler/pull/3532#discussion_r1265556992)
- Rebuild kernel paths again → return them from `find_kernel`. [Review](https://github.com/bootc-dev/bootc/pull/1960#discussion_r2738864747)

## right-layer (172 PRs)

Put policy and conversions in the component that owns the data; callers should not need its internals.

- Free function converting `ImageReference` → method on `ImageReference`. [Review](https://github.com/bootc-dev/bootc/pull/1601#discussion_r2607940555)
- Convert a missing index into an error at the call site → convert it in `read_index()`. [Review](https://github.com/bootc-dev/ocidir-rs/pull/28#discussion_r1796999409)

## add-tests (182 PRs)

Exercise the behavior the patch changes so a regression is visible, not just a successful command.

- Untested deployment config parsing → exercise the parser against a `Dir`. [Review](https://github.com/bootc-dev/bootc/pull/1915#discussion_r2718307244)
- New image policy predicate → add cases in `policy_eval_test.go`. [Review](https://github.com/containers/image/pull/2035#discussion_r1261255039)

## comment-why (138 PRs)

Explain the constraint behind surprising code; keep the explanation accurate as the code changes.

- Unexplained `--test-threads=1` → note that the tests can mutate the live system. [Review](https://github.com/bootc-dev/bootc/pull/1355#discussion_r2130125020)
- Comment asks about efivars → ask whether the actual mountpoint exists on the host. [Review](https://github.com/bootc-dev/bootc/pull/344#discussion_r1489775606)

## efficiency (136 PRs)

Avoid work whose result the caller does not need, especially on a common path.

- `ok_or(anyhow!(…))` → construct the error lazily with `ok_or_else`. [Review](https://github.com/bootc-dev/bootc/pull/1649#discussion_r2379014141)
- List filesystems to find `/` → query `inspect_filesystem("/")`. [Review](https://github.com/bootc-dev/bootc/pull/1828#discussion_r2590371104)

## detect-not-hardcode (126 PRs)

Read the effective configuration rather than assuming the layout of the developer's machine.

- Guess kernel files by prefix → read the boot entry's `linux` and `initrd` keys. [Review](https://github.com/bootc-dev/bootc/pull/2040#discussion_r2883527780)
- Probe a default storage path → query Podman's `.graphRoot`. [Review](https://github.com/bootc-dev/bootc/pull/1934#discussion_r2709694836)

## clear-naming (124 PRs)

Name the distinguishing behavior so readers know what a call promises.

- `stat_eq` → `eq_ignore_mtime`. [Review](https://github.com/bootc-dev/bootc/pull/1485#discussion_r2266782163)
- `parse_metadata` → `parse_rpm_metadata`. [Review](https://github.com/coreos/bootupd/pull/420#discussion_r1063410423)

## ci-design (112 PRs)

Keep expensive coverage proportionate and CI steps reproducible outside the service.

- Unspecified migration CI job → periodic coverage plus an opt-in end-to-end job. [Review](https://github.com/openshift/enhancements/pull/1064#discussion_r831432238)
- Test logic embedded in workflow YAML → move it to a runnable test script. [Review](https://github.com/coreos/bootupd/pull/938#discussion_r2231340791)

## api-surface (87 PRs)

Expose a deliberate, supported interface rather than incidental representation.

- Mark a getter public only in C → also export it in `libostree-devel.sym`. [Review](https://github.com/ostreedev/ostree/pull/3310#discussion_r1941772717)
- Public reader and future fields → return the pair from a function instead. [Review](https://github.com/bootc-dev/containers-image-proxy-rs/pull/114#discussion_r2718226110)

## cli-design (85 PRs)

Make command syntax tell users which operation and arguments they are selecting.

- Forward trailing arguments implicitly → require `--` before arguments for ukify. [Review](https://github.com/bootc-dev/bootc/pull/1960#discussion_r2738869528)
- Set the root default inside the implementation → declare `/` as the option default. [Review](https://github.com/bootc-dev/bootc/pull/1825#discussion_r2586448904)

## error-no-swallow (75 PRs)

Handle only the failure you expect; turning all errors into absence hides real failures.

- Translate every open failure to `ErrNoBuildsFound` → translate only `ENOENT`. [Review](https://github.com/coreos/coreos-assembler/pull/2301#discussion_r673132773)
- Continue after retrieving an fd → return `FALSE` if retrieval returns a negative fd. [Review](https://github.com/coreos/rpm-ostree/pull/2905#discussion_r690418665)

## named-constants (72 PRs)

Name repeated literals so the contract is visible and can be changed in one place.

- Embed the search path at each use → share a constant or `set_default_path()`. [Review](https://github.com/bootc-dev/bootc/pull/1911#discussion_r2987686090)
- Repeat the ZFS version in the URL → use one `ARG ZFS_VERSION`. [Review](https://github.com/coreos/layering-examples/pull/43#discussion_r1025178580)

## follow-project-convention (62 PRs)

Match the surrounding code's conventions so an ordinary operation does not look exceptional.

- Qualify `anyhow::Result` in the signature → import `Result` as neighboring code does. [Review](https://github.com/coreos/rpm-ostree/pull/2362#discussion_r556604339)
- Emit a warning for a debugging observation → use `dbg!` while developing or retain a debug trace. [Review](https://github.com/bootc-dev/bootc/pull/1314#discussion_r2086568424)

## avoid-races (59 PRs)

Avoid depending on timing: publish updates atomically, coordinate shutdown and give retries an explicit limit.

- Write boot artifacts directly → write atomically and sync. [Review](https://github.com/bootc-dev/bootc/pull/1314#discussion_r2211629693)
- Search tags after pushing an image → take the digest from `podman push --digestfile`. [Review](https://github.com/coreos/coreos-assembler/pull/2887#discussion_r890686267)

## run-formatter (58 PRs)

Apply the project's formatting and naming style so review can focus on behavior.

- Camel-case a C struct member → use the project's `snake_case`. [Review](https://github.com/composefs/composefs/pull/269#discussion_r1537720284)
- `if ( !data )` → GNU-style `if (!data)`. [Review](https://github.com/ostreedev/ostree/pull/2614#discussion_r879653943)

## user-facing-messages (57 PRs)

Say what happened in terms meaningful to the user; do not warn about expected states.

- Drop the initramfs networking message → report that no network configuration was found in `/sysroot`. [Review](https://github.com/coreos/fedora-coreos-config/pull/1045#discussion_r646825258)
- Warn about an absent optional config file → log it at debug level. [Review](https://github.com/rpm-software-management/librhsm/pull/10#discussion_r1223090933)

## dependency-weight (55 PRs)

Prefer a dependency the project already maintains when it meets the need.

- Add another use of `nix` → use the project's more common `rustix`. [Review](https://github.com/bootc-dev/bootc/pull/1154#discussion_r1976470992)
- Introduce `sha2` → stay with OpenSSL to retain the project's verification path. [Review](https://github.com/coreos/rpm-ostree/pull/3165#discussion_r742018023)

## error-propagate (53 PRs)

Return a fallible operation's error to the caller instead of panicking or carrying on.

- Unwrap the first backing device → return an error naming the destination if none exists. [Review](https://github.com/coreos/bootupd/pull/820#discussion_r1922598912)
- Print a directory-entry error and continue → propagate it with `c?.path()`. [Review](https://github.com/coreos/rpm-ostree/pull/2372#discussion_r555904571)

## reduce-nesting (45 PRs)

Exit a branch once its outcome is known so the main path is easy to follow.

- Track `found_match` across recursion → return on a match, then return false after the loop. [Review](https://github.com/coreos/rpm-ostree/pull/2616#discussion_r582975688)
- Nest work under `d_type == DT_LNK` → continue early for non-links. [Review](https://github.com/ostreedev/ostree/pull/2844#discussion_r1159085850)

## fd-relative-fs (40 PRs)

Resolve paths relative to the intended directory handle, not an implicit process root.

- Absolute `/usr/bin/kernel-install` under cap-std → use a relative path. [Review](https://github.com/coreos/rpm-ostree/pull/3689#discussion_r874963478)
- Interpolate the root into every argument → set `cwd_dir` from the root handle and pass relative names. [Review](https://github.com/bootc-dev/bootc/pull/1960#discussion_r2738878149)

## untrusted-input (26 PRs)

Validate external data before relying on its contents, lengths or offsets; internal assumptions may not hold at a parser boundary.

- Subtract the actual size from storage size directly → use `checked_sub`. [Review](https://github.com/composefs/composefs-rs/pull/222#discussion_r2771521490)
- Compute remaining page space by subtraction → check the subtraction against the page size. [Review](https://github.com/coreos/rpm-ostree/pull/3165#discussion_r742044251)

## error-context (25 PRs)

Preserve the underlying error and name the input so a failure can be diagnosed.

- Format an image-stream creation error alone → include the stream name and wrap the cause with `%w`. [Review](https://github.com/openshift/machine-config-operator/pull/3007#discussion_r828453216)
- Replace a schema error with a generic message → wrap the original with the schema context. [Review](https://github.com/coreos/coreos-assembler/pull/2301#discussion_r673124542)

## hermetic-tests (24 PRs)

Give tests an isolated root or machine so results do not depend on or modify the host.

- Require a booted deployment to exercise config logic → test against a directory handle. [Review](https://github.com/bootc-dev/bootc/pull/1915#discussion_r2718307244)
- Change host packet filtering for a test → use an isolated test VM. [Review](https://github.com/ostreedev/ostree/pull/2843#discussion_r1355029655)

## secure-files (22 PRs)

Choose runtime locations and permissions for the intended users, not convenient shared defaults.

- Predictable proxy socket in `/tmp` → use a runtime location under `/run`. [Review](https://github.com/bootc-dev/podman-bootc/pull/95#discussion_r2150802865)
- Create a private overlay directory with mode `0755` → use `0700`. [Review](https://github.com/ostreedev/ostree/pull/3120#discussion_r1428120997)

## assert-invariants (21 PRs)

Assert internal invariants directly so a programming error is not mistaken for a normal outcome.

- Silently skip a null internal path → assert `path != NULL`. [Review](https://github.com/coreos/rpm-ostree/pull/2809#discussion_r629347465)
- Compare a refspec's C string with `""` → assert `!r.is_empty()`. [Review](https://github.com/coreos/rpm-ostree/pull/3545#discussion_r839906733)

## prefer-library-call (20 PRs)

Use a system or library operation when a subprocess adds no useful behavior.

- Spawn `kill` and stringify the PID → call `rustix::process::kill_process`. [Review](https://github.com/bootc-dev/bcvk/pull/259#discussion_r3209345702)
- Convert Unix mode bits through a permissions wrapper → apply them with `rustix::fs::fchmodat`. [Review](https://github.com/bootc-dev/bootc/pull/1485#discussion_r2285627524)

## error-log-xor-propagate (15 PRs)

Leave user output to the CLI; a library caller must control where diagnostics go.

- Print partition counts with `println!` → emit a debug trace. [Review](https://github.com/ostreedev/ostree-rs-ext/pull/456#discussion_r1188708659)
- Print dry-run status in library code → move the message to the CLI. [Review](https://github.com/bootc-dev/bootc/pull/2040#discussion_r2883546066)

## no-binaries-in-git (9 PRs)

Keep generated binaries out of the source tree so they cannot be mistaken for source inputs.

- Copy the cross-built executable into the crate directory → leave it in `target/`. [Review](https://github.com/bootc-dev/bcvk/pull/259#discussion_r3427837224)
- Check in a binary tar fixture → generate it with a script or `tar`. [Review](https://github.com/composefs/tar-rs/pull/298#discussion_r1968644261)
