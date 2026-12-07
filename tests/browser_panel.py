"""Verificación de interfaz en Chromium contra una instancia HTTP de la demo."""

import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def verify(url: str, screenshot_dir: Path, chromium: str | None) -> None:
    screenshot_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=chromium)
        page = browser.new_page(viewport={"width": 1440, "height": 1250})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        response = page.goto(url)
        assert response is not None and response.ok
        expect(page.get_by_role("heading", name="Panel de alerta temprana")).to_be_visible()
        expect(page.locator("#rows tr")).to_have_count(8)
        expect(page.locator("#summary strong").first).to_have_text("4")
        page.screenshot(path=screenshot_dir / "panel-es.png", full_page=True)

        page.locator('[name="temperature-limit"]').fill("37")
        page.get_by_role("button", name="Aplicar umbrales").click()
        expect(page.locator("#summary strong").first).to_have_text("2")
        page.locator("#source").select_option("B")
        page.locator('[name="from"]').fill("2026-12-04")
        page.locator('[name="to"]').fill("2026-12-06")
        page.locator("#status").select_option("triggered")
        expect(page.locator("#rows tr")).to_have_count(1)
        expect(page.locator("#rows")).to_contain_text("2026-12-06")
        with page.expect_download() as download:
            page.get_by_role("button", name="Exportar CSV").click()
        csv = download.value.path().read_text().splitlines()
        assert len(csv) == 2 and '"demo"' in csv[1] and '"2026-12-06"' in csv[1]

        page.locator('[name="to"]').fill("2026-12-03")
        expect(page.locator("#results")).to_contain_text("fecha inicial")
        expect(page.locator("#export")).to_be_disabled()
        page.get_by_role("button", name="Limpiar").click()
        expect(page.locator("#rows tr")).to_have_count(8)
        page.get_by_role("button", name="Read in English").click()
        expect(page.get_by_role("heading", name="Early warning dashboard")).to_be_visible()
        for width in (768, 390):
            page.set_viewport_size({"width": width, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth") == width
            expect(page.get_by_role("button", name="Apply thresholds")).to_be_visible()
        page.screenshot(path=screenshot_dir / "panel-en-mobile.png", full_page=True)
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url")
    parser.add_argument("screenshot_dir", type=Path)
    parser.add_argument("--chromium")
    args = parser.parse_args()
    verify(args.url, args.screenshot_dir, args.chromium)
