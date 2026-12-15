"""Optional checks for the actual offline HTML using Playwright."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
CFG = json.loads((ROOT / "atlas.json").read_text(encoding="utf-8"))


def open_at(page, address):
    page.goto(address, wait_until="load", timeout=45000)
    page.wait_for_selector('html[data-opened="yes"]', state="attached", timeout=15000)
    expect(page.locator("#opening")).to_have_count(0)
    if page.evaluate("document.documentElement.scrollWidth > innerWidth + 2"):
        raise AssertionError("Unexpected horizontal page overflow")


def run(page, uri, desktop):
    open_at(page, uri)
    if desktop:
        page.locator('#bar [data-act="tab:T"]').click()
        entry = page.locator('#index [data-tip="tradition_formation_fighting"]')
        entry.click()
        page.mouse.move(1, 1)
        entry.hover()
        expect(page.locator("#tip")).to_contain_text("兵士克制效率")
        expect(page.locator("#tip")).to_contain_text("-15%")
        page.locator('#tip [data-act="sample:shooting"]').click()
        expect(page.locator("#sheet")).to_contain_text("供货 5 单位")
        page.keyboard.press("Escape")
    open_at(page, uri + "#italian/tradition_hill_dwellers/detail/1")
    cost = page.locator("#cost .value")
    expect(cost).to_have_text("2000 威望")
    page.locator('[data-cost$="/2"]').click()
    expect(cost).to_have_text("5000 威望")
    page.locator('[data-disc="20"]').click()
    expect(cost).to_have_text("4000 威望")
    open_at(page, uri + "#italian/heritage_arabic/detail/1")
    page.locator('.stock [data-pro="building"]').select_option("曼荼罗寺庙群")
    page.locator(".stock [data-pro=level][value=IV]").click()
    expect(page.locator(".stock .total").first).to_contain_text("+4")
    page.locator(".stock .steppers select").first.select_option("0")
    expect(page.locator(".stock .total").first).to_contain_text("0 单位")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("html", nargs="?", type=Path, default=ROOT / "dist" / CFG["file"])
    parser.add_argument("--channel", default="chrome", help="chrome, msedge or chromium")
    args = parser.parse_args()
    uri = args.html.resolve().as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        for w, h in [(1440, 1000), (390, 844)]:
            issues = []
            page = browser.new_page(viewport={"width": w, "height": h}, offline=True)
            page.set_default_timeout(9000)
            page.on("pageerror", lambda error: issues.append(str(error)))
            page.on(
                "console", lambda msg: issues.append(msg.text[:220]) if msg.type == "error" else None
            )
            page.on(
                "request",
                lambda req: issues.append(req.url[:180])
                if req.url.startswith(("http:", "https:"))
                or (req.url.startswith("file:") and req.resource_type != "document")
                else None,
            )
            run(page, uri, w > 800)
            expect(page.locator(".rawphoto, .galleryLink")).to_have_count(0)
            if issues:
                raise AssertionError(issues[:5])
            print(f"OK {w}x{h} offline")
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
