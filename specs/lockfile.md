# Lockfile draft

Status is proposed. No lockfile is generated yet.

axiom.lock will have a format version independent of package versions.
It will record immutable Git commits, source identities and dependency edges.
Serialization must use deterministic ordering and atomic file replacement.
Locked installs must fail if the requested graph needs a lockfile change.
Offline installs must fail when required source is absent from the cache.
Editable path dependencies are not immutable snapshots.

Exact serialization and package identity rules remain open.
