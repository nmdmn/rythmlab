# Euclidean Rhythm Lab

Planning package for a locally hosted shared-cycle multilayer Euclidean groove sequencer. No application is implemented yet.
Start with [AGENTS.md](AGENTS.md), [PLAN.md](PLAN.md) and the [product contract](plan/product-spec.md).
The supplied template workflow, license and local link checker are retained.

## Proposed local workflow (not yet runnable)

After Phase 0 and implementation, from `source/`:

```sh
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. Proposed validation: `npm run typecheck`, `npm test`,
`npm run build`, `npm run test:e2e` (from Phase 4), and `npm run preview` for the local build.
Exact Node/npm versions, scripts and setup must be verified and documented during initiation.
No backend, accounts or environment secrets required. Runtime should work without internet access.

## Layout

- `source/`: application and tests after implementation; currently template tooling only.
- `plan/`: phase specifications, product contract, shared wheel UI contract and archived legacy prototype.
- `_shared/`, `_templates/`: original workflow contracts and starters.
- `worktrees/`: workspace onboarding contract; no actual checkout yet.

## License

[Provided MIT license](LICENSE) is preserved. Operator must confirm project license and attribution in Phase 0.

## OpenCode initiation

Open the extracted project root in OpenCode. Assign Phase 0 explicitly. Read AGENTS.md first,
follow bootstrap and safety contracts, confirm pending decisions, then stop at the phase gate.
No automatic merge or next-phase execution is authorized by this package.
