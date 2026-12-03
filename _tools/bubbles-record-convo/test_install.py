"""Run: python3 -I _tools/bubbles-record-convo/test_install.py"""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("install", Path(__file__).resolve().parent / "install.py")
install = importlib.util.module_from_spec(spec)
spec.loader.exec_module(install)

PAGE = """<!doctype html>
<html>
  <head>
    <title>Bubbles</title>
    <script type="module" crossorigin src="./assets/main-abc.js"></script>
    <link rel="modulepreload" crossorigin href="./assets/app-def.js">
  </head>
  <body><div id="root"></div></body>
</html>
"""
TAG = '    <script src="./record-convo.js?v=1234567890"></script>\n'


class WithTag(unittest.TestCase):
    def test_the_tag_goes_right_before_bubbles_own_script(self):
        out = install.with_tag(PAGE, "1234567890")
        self.assertIn(TAG + '    <script type="module" crossorigin src="./assets/main-abc.js">', out)
        self.assertEqual(out.replace(TAG, ""), PAGE)

    def test_running_it_again_changes_nothing(self):
        once = install.with_tag(PAGE, "1234567890")
        self.assertEqual(install.with_tag(once, "1234567890"), once)

    def test_a_new_version_replaces_the_old_tag(self):
        old = install.with_tag(PAGE, "aaaaaaaaaa")
        new = install.with_tag(old, "bbbbbbbbbb")
        self.assertEqual(new.count("record-convo.js"), 1)
        self.assertIn("?v=bbbbbbbbbb", new)

    def test_a_fresh_publish_of_bubbles_gets_it_back(self):
        fresh = PAGE.replace("main-abc.js", "main-xyz.js")
        out = install.with_tag(fresh, "1234567890")
        self.assertIn(TAG + '    <script type="module" crossorigin src="./assets/main-xyz.js">', out)

    def test_a_page_that_is_not_bubbles_is_refused(self):
        with self.assertRaises(SystemExit):
            install.with_tag("<html><head></head><body></body></html>", "1")


if __name__ == "__main__":
    unittest.main()
