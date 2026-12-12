See [README.md](README.md) for the repository's purpose and usage.

The CI [`shrink` check](.github/workflows/ci.yml) allows no net line growth across `Justfile`, `.sh`, and `.cjs` files combined (except `workflow/soak.cjs` and `workflow/buildroot-probe.cjs`).
