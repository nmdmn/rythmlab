"""Regression tests for the bundled documentation link checker."""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


CHECKER = Path(__file__).with_name("links.py")


class LinkCheckerTests(unittest.TestCase):
    def run_checker(self, files, *args):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name, content in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content, encoding="utf-8")
            return subprocess.run(
                [sys.executable, "-I", str(CHECKER), str(root), *args],
                capture_output=True,
                text=True,
                check=False,
            )

    def test_existing_link_and_import_pass(self):
        result = self.run_checker(
            {"AGENTS.md": "# Entry\n[Contract](CONTEXT.md)\n",
             "CONTEXT.md": "# Contract\n", "CLAUDE.md": "@AGENTS.md\n"}
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("0 broken", result.stdout)

    def test_missing_link_fails(self):
        result = self.run_checker({"entry.md": "# Entry\n[Missing](missing.md)\n"})
        self.assertEqual(result.returncode, 1)
        self.assertIn("entry.md: missing.md", result.stdout)

    def test_missing_reference_input_fails(self):
        result = self.run_checker(
            {"CONTEXT.md": "# Contract\n## Inputs\n"
             "- Reference (every run): `missing.md`.\n"}
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("input `missing.md`", result.stdout)

    def test_working_output_may_not_exist_yet(self):
        result = self.run_checker(
            {"CONTEXT.md": "# Contract\n## Inputs\n"
             "- Working (this run): `output/draft.md`.\n",
             "output/.gitkeep": ""}
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_templates_and_worktrees_are_skipped(self):
        result = self.run_checker(
            {"entry.md": "# Entry\n",
             "_templates/phase.md": "[Placeholder](missing.md)\n",
             "worktrees/other/README.md": "[Private](absent.md)\n"},
            "--skip", "worktrees",
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("1 files", result.stdout)

    def test_fenced_example_is_not_a_live_link(self):
        result = self.run_checker(
            {"entry.md": "# Entry\n```\n[Example](missing.md)\n```\n"}
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
