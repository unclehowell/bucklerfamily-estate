from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "archaeology" / "index.html"


class DoccoTwoLlandoughResearchTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = PAGE.read_text(encoding="utf-8")

    def test_each_located_source_is_linked(self):
        for url in (
            "chs00021CHSNewsletterSeptember1978_0.pdf#page=2",
            "chs07445StMaryChurchStHilaryLlandoughBeaupresurvey1984_0.pdf#page=3",
            "chs02627ParishchurchofLlandoughbooklet1985_0.pdf",
        ):
            with self.subTest(url=url):
                self.assertIn(url, self.html)

    def test_archaeology_and_source_distinction_is_preserved(self):
        for phrase in (
            "Llandough Fawr",
            "Llandough Fach",
            "not a contemporary record of a fifth-century foundation",
            "two different places",
            "does not establish that an institutional community physically transferred",
            "cannot be proved",
            "does not prove the Cowbridge-to-Penarth sequence",
            "does not yet establish the medieval source chain",
            "first monastery in Wales",
        ):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase, self.html)

    def test_existing_catalogue_records_remain_distinct(self):
        self.assertIn("/evidence/ev-0645-local-history-book-llandough-penarth-pp64-65/", self.html)
        self.assertIn("/evidence/ev-0647-lewis-topographical-dictionary-wales-1849-llandough-llan-doche-penarth/", self.html)

    def test_roman_villa_and_monastic_cemetery_are_not_conflated(self):
        self.assertIn("separate Roman villa excavation south of the church", self.html)
        self.assertIn("excavation immediately north of St Dochdwy's Church", self.html)


if __name__ == "__main__":
    unittest.main()
