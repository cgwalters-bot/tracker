# Image-based OS projects

> This text is LLM generated.

Counts are distinct training PRs labelled with the named [taxonomy tag](taxonomy.md), not counts for each specific rewrite. Examples contrast the reviewed change with the requested revision, not necessarily the merged result.

## os-image-layout (50 PRs)

Use canonical image paths so code refers to the shipped object rather than a compatibility alias.

- Source `/etc/os-release` by default → prefer `/usr/lib/os-release` in this image context. [Review](https://github.com/openshift/os/pull/456#discussion_r533767950)
- Open `lib/modules` → use the canonical `usr/lib/modules`. [Review](https://github.com/bootc-dev/bootc/pull/381#discussion_r1518150074)

## os-prefer-systemd (63 PRs)

Express unit dependencies in systemd so the service manager owns ordering and activation.

- Install a `.wants` symlink manually → declare `Wants=` in the service. [Review](https://github.com/bootc-dev/bootc/pull/1052#discussion_r1925923817)
- Check `systemctl is-active` in a script → tie the unit to `nm-initrd.service` with `WantedBy=`. [Review](https://github.com/coreos/fedora-coreos-config/pull/2355#discussion_r1161795182)
