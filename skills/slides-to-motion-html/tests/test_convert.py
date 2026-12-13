"""Run with python -m unittest discover -s skills/slides-to-motion-html/tests."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from reflow import validate_layout
from convert import check


def sample(path):
    writer = PdfWriter()
    page = writer.add_blank_page(600, 400)
    font = DictionaryObject({
        NameObject("/Type"): NameObject("/Font"),
        NameObject("/Subtype"): NameObject("/Type1"),
        NameObject("/BaseFont"): NameObject("/Helvetica"),
    })
    page[NameObject("/Resources")] = DictionaryObject({
        NameObject("/Font"): DictionaryObject({NameObject("/F"): writer._add_object(font)})
    })
    stream = DecodedStreamObject()
    stream.set_data(b"BT /F 21 Tf 25 220 Td (Pilot 42% </script> & notes) Tj 0 -45 Td (Next line) Tj ET")
    page[NameObject("/Contents")] = writer._add_object(stream)
    writer.add_blank_page(400, 600)
    writer.write(str(path))


class Conversion(unittest.TestCase):
    def test_mixed_pages_from_external_cwd(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = Path(tmp) / "sample deck.pdf"
            sample(src)
            out = src.with_suffix(".motion.html")
            plan = src.with_suffix(".json")
            plan.write_text(json.dumps({"1": {"layout": {"blocks": [
                {"ids": [1, 2], "role": "title", "box": [5, 8, 90, 72]}
            ]}}}), encoding="utf-8")
            cmd = [sys.executable, str(ROOT/"scripts/convert.py"), src.name, "--plan", plan.name]
            subprocess.run(cmd, cwd=tmp, check=True)
            body = out.read_text(encoding="utf-8")
            self.assertIn(r"\u003c/script\u003e", body)
            self.assertNotIn("Pilot 42% </script>", body)
            verify = [sys.executable, str(ROOT/"scripts/verify.py"), src.name, out.name]
            subprocess.run(verify, cwd=tmp, check=True)
            self.assertNotEqual(subprocess.run(cmd, cwd=tmp, capture_output=True).returncode, 0)
            self.assertEqual(out.read_text(encoding="utf-8"), body)
            out.write_text(body+"changed", encoding="utf-8")
            self.assertNotEqual(subprocess.run(verify, cwd=tmp, capture_output=True).returncode, 0)

    def test_invalid_plans(self):
        for spec in ({"regions": [[10,0,99,3]]}, {"cuts": [55,20], "effect":"rows"},
                     {"paths": [True]}, {"new_title":"other"}):
            with self.assertRaises(ValueError):
                check({"1":spec}, 1)

    def test_reflow_requires_all_source_paragraphs(self):
        plan = json.loads((ROOT/"examples/plan.json").read_text(encoding="utf-8"))
        validate_layout(plan["1"]["layout"], 3, 1)
        for ids in ([1], [1,1], [1,3], [1,True]):
            with self.assertRaises(ValueError):
                validate_layout({"blocks":[{"ids":ids, "box":[0,0,40,60]}]}, 2, 1)
        with self.assertRaises(ValueError):
            validate_layout({"blocks":[{"ids":[1], "box":[0,0,40,60]},
                                       {"ids":[2], "box":[35,34,20,20]}]}, 2, 1)
