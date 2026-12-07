# Validation tools — check local documentation links

## Inputs

- Working (this run): workspace Markdown files under `../../`.
- Reference (every run): `links.py`.
- Reference (every run): `LICENSE` for the upstream tool notice.

Do NOT load: real checkouts under worktrees, archived content or project secrets.

## Process

1. From the workspace root, run
   `python3 -I source/_tools/links.py . --skip worktrees`.
2. Run `python3 -I -m unittest discover -s source/_tools -p 'test_*.py'`
   from the workspace root to check the checker's regression fixtures.
3. Fix broken relative links and contract inputs, then repeat. This checks paths,
   not Markdown heading anchors, outside consumers, or truth of documented claims.
4. Templates are skipped because they contain placeholders; manually inspect their
   actual non-placeholder references. The explicit `.` is required for this nested
   tool location.

## Outputs

- A console report of checked files, links/inputs and broken paths; exit 0 means no
  broken paths found. Store the observed result in the current phase or maintenance record.

## Check

A person reviews exit status and diagnostics alongside the template-reference and
external-consumer review. The command alone does not advance a phase.
