# Good first issues

Scoped starter tasks for new contributors. Each one should land with a test.
Comment on the issue before starting so two people do not duplicate work, and check the current [open `good first issue` list](https://github.com/Aderali06/stocklint/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) for up-to-date assignment status.

## Profile and data tasks (no engine code)

1. **Add an Artgrid profile** ([#60](https://github.com/Aderali06/stocklint/issues/60)): add `profiles/artgrid.json` following the shape of existing video profiles, with limits verified against Artgrid's official contributor pages (leave unverified limits `null`), `sources`, `lastVerified`, valid/invalid example batches under `examples/`, and tests.
2. **Add a PantherMedia profile** ([#59](https://github.com/Aderali06/stocklint/issues/59)): add `profiles/panthermedia.json` following existing profiles, with limits verified against PantherMedia's official contributor pages (`null` if unverified), `sources`, `lastVerified`, valid/invalid example batches under `examples/`, and tests.
3. **Add a PIXTA profile** ([#58](https://github.com/Aderali06/stocklint/issues/58)): add `profiles/pixta.json` following existing profiles, with limits verified against PIXTA's official contributor pages (`null` if unverified), `sources`, `lastVerified`, valid/invalid example batches under `examples/`, and tests.
4. **In progress / check assignees first**: **Add a Motion Array profile** ([#48](https://github.com/Aderali06/stocklint/issues/48)) and **Translate the README to Portuguese** ([#63](https://github.com/Aderali06/stocklint/issues/63)) are open starter tasks currently assigned on the tracker.

## Small code tasks

5. **Watch mode** ([#12](https://github.com/Aderali06/stocklint/issues/12)): re-run checks when files in the batch folder change, with unit tests.
6. **Video duration guidance** ([#14](https://github.com/Aderali06/stocklint/issues/14)): warn when a clip is shorter or longer than a profile's verified duration range, with tests.

*(Larger feature task, `help wanted`: **Add `stocklint convert`** ([#55](https://github.com/Aderali06/stocklint/issues/55)) to generate per-platform CSVs from one master CSV; propose a design on the issue before starting.)*

## Fixture tasks

Earlier standalone fixture tasks have been completed. Today, generated fixtures live alongside each new profile task above ([#58](https://github.com/Aderali06/stocklint/issues/58), [#59](https://github.com/Aderali06/stocklint/issues/59), [#60](https://github.com/Aderali06/stocklint/issues/60)): add small generated assets via `scripts/make-examples.mjs` for both valid and invalid example batches under `examples/`, and cover them with a test in `test/check.test.js`.
