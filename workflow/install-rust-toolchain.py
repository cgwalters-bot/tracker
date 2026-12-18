#!/usr/bin/python3
"""Install the caller's Rust pin in the agent home, before checkout."""

import os

# Bound downloads to five minutes so a stalled mirror doesn't consume the run.
os.execvp("timeout", [
    "timeout", "--kill-after=5s", "300s", "rustup", "toolchain", "install",
    os.environ["RUSTUP_TOOLCHAIN"], "--profile", "minimal",
    "--component", "clippy", "--component", "rustfmt", "--no-self-update",
])
