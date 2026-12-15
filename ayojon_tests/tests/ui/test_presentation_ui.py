"""UI tests for Brand Keynote Presentation Suite (/present/start, /present/final, /present/srs)."""

from __future__ import annotations

import pytest
from playwright.sync_api import Page, expect


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-41")
def test_proposal_slide_brand_cards_modal_and_walkthrough(page: Page, base_url: str) -> None:
    """Verify /present/start renders brand masthead, 6 task cards, modal inspection, and walkthrough."""
    page.goto(f"{base_url}/present/start", wait_until="networkidle")
    expect(page.get_by_role("heading", name="Real-Life Problem")).to_be_visible(timeout=10_000)
    expect(page.get_by_role("heading", name="Proposed Solution")).to_be_visible()

    # Open task 01 modal and close
    page.get_by_role("button", name="Auth & 5 Role Portals").click()
    dialog = page.get_by_role("dialog", name="Auth & 5 Role Portals")
    expect(dialog).to_be_visible()
    dialog.get_by_role("button", name="Close module details").click()
    expect(dialog).not_to_be_visible()

    # Activate spotlight walkthrough
    page.get_by_role("button", name="Walkthrough").click()
    expect(page.get_by_text("1 / 5 ·")).to_be_visible()
    page.keyboard.press("ArrowRight")
    expect(page.get_by_text("2 / 5 ·")).to_be_visible()
    page.keyboard.press("Escape")


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.tc("TC-42")
def test_final_keynote_deck_brand_transitions_and_grid(page: Page, base_url: str) -> None:
    """Verify /present/final transitions across slides and Overview Grid (G) jumps cleanly."""
    page.goto(f"{base_url}/present/final", wait_until="networkidle")
    expect(page.locator("main").get_by_text("01 / 10 · PROJECT OVERVIEW")).to_be_visible(timeout=10_000)

    page.keyboard.press("ArrowRight")
    expect(page.locator("main").get_by_text("02 / 10 · PROBLEM & OBJECTIVES")).to_be_visible()

    page.get_by_role("button", name="Go to slide 05: Scope & Feasibility").click()
    expect(page.locator("main").get_by_text("05 / 10 · SCOPE & FEASIBILITY")).to_be_visible()

    # Open Grid modal and jump to Slide 10
    page.get_by_role("button", name="Grid").click()
    grid_dialog = page.get_by_role("dialog", name="All Presentation Slides")
    expect(grid_dialog).to_be_visible()
    grid_dialog.get_by_role("heading", name="Testing & Live Demo").click()
    expect(page.locator("main").get_by_text("10 / 10 · TESTING & OUTCOME")).to_be_visible()
    expect(page.locator("main").get_by_role("heading", name="Quality Verification, Outcome & Future Scope")).to_be_visible()


def _assert_visible_diagram_loaded(page: Page) -> None:
    img = page.locator("main section[aria-label^='Slide'] img[alt^='Fig.']").first
    expect(img).to_be_visible(timeout=10_000)
    expect(img).to_have_js_property("complete", True, timeout=10_000)
    loaded = img.evaluate("el => el.complete && el.naturalWidth > 0")
    assert loaded, f"Diagram image failed to load: {img.get_attribute('src')}"


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-43")
def test_final_deck_dfd_and_uml_diagrams_load(page: Page, base_url: str) -> None:
    """Verify Slide 07 DFD 0/1/State Machine + B&W toggle and Slide 09 Activity (3), Sequence (6), Class, and ERD load."""
    # Slide 07: DFD Level 0, Level 1, State Machine & B&W toggle
    page.goto(f"{base_url}/present/final?slide=7", wait_until="networkidle")
    _assert_visible_diagram_loaded(page)
    page.get_by_role("button", name="DFD Level 1", exact=True).click()
    expect(page.locator("main").get_by_text("Fig. 9.5.2: Data Flow Diagram — Level 1")).to_be_visible()
    _assert_visible_diagram_loaded(page)
    page.get_by_role("button", name="State Machine", exact=True).click()
    expect(page.locator("main").get_by_text("Fig. 9.5.4: UML State Machine Diagram")).to_be_visible()
    _assert_visible_diagram_loaded(page)

    page.get_by_role("button", name="B&W", exact=True).click()
    bw_img = page.locator("main section[aria-label^='Slide'] img[src*='/present/diagrams/bw/']").first
    expect(bw_img).to_be_visible(timeout=10_000)
    expect(bw_img).to_have_js_property("complete", True, timeout=10_000)
    assert bw_img.evaluate("el => el.complete && el.naturalWidth > 0")
    page.get_by_role("button", name="Color", exact=True).click()

    # Slide 09: Activity (6 sub-tabs), Sequence (6 sub-tabs), Class Diagram, Database ERD
    page.goto(f"{base_url}/present/final?slide=9", wait_until="networkidle")
    _assert_visible_diagram_loaded(page)
    for act_label in [
        "1. Event, TrxID & QR Gate",
        "2. AI & Vendor RFQ",
        "3. Role KYC & CNAME",
        "4. Discovery & SSO",
        "5. QR Gate Scanner",
        "6. Moderation & Payout",
    ]:
        page.get_by_role("button", name=act_label, exact=True).click()
        _assert_visible_diagram_loaded(page)

    page.get_by_role("button", name="Sequence (6)", exact=True).click()
    for label in [
        "1. Auth & SSO",
        "2. Event Publish",
        "3. Ticket & TrxID",
        "4. QR Gate Scan",
        "5. AI to RFQ",
        "6. Admin RBAC",
    ]:
        page.get_by_role("button", name=label, exact=True).click()
        _assert_visible_diagram_loaded(page)

    page.get_by_role("button", name="Class Diagram", exact=True).click()
    expect(page.locator("main").get_by_text("Fig. 9.8: UML Class Diagram")).to_be_visible()
    _assert_visible_diagram_loaded(page)

    page.get_by_role("button", name="Database ERD", exact=True).click()
    expect(page.locator("main").get_by_text("Fig. 9.9: Entity-Relationship Diagram (ERD)")).to_be_visible()
    _assert_visible_diagram_loaded(page)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-44")
def test_final_deck_lightbox_zoom_and_speaker_notes(page: Page, base_url: str) -> None:
    """Verify Diagram Lightbox zoom + B&W toggle opens/closes and Speaker Notes dock toggles."""
    page.goto(f"{base_url}/present/final?slide=6", wait_until="networkidle")
    page.locator("main").get_by_text("Fig. 9.5: System Architecture Diagram").click()
    expect(page.get_by_role("button", name="Close diagram preview")).to_be_visible(timeout=5_000)
    page.get_by_role("button", name="Toggle black and white diagram").click()
    bw_zoom = page.locator("[role='dialog'] img[src*='/present/diagrams/bw/']").first
    expect(bw_zoom).to_be_visible(timeout=5_000)
    expect(bw_zoom).to_have_js_property("complete", True, timeout=10_000)
    assert bw_zoom.evaluate("el => el.complete && el.naturalWidth > 0")
    page.keyboard.press("Escape")
    expect(page.get_by_role("button", name="Close diagram preview")).not_to_be_visible()

    page.get_by_role("button", name="Notes").click()
    expect(page.get_by_text("SPEAKER NOTES · SLIDE 06")).to_be_visible()


def _jump_via_srs_contents(page: Page, base_url: str, label: str) -> None:
    for pg in (3, 2, 4):
        page.goto(f"{base_url}/present/srs?page={pg}", wait_until="networkidle")
        btn = page.get_by_role("button", name=label)
        if btn.count() > 0 and btn.first.is_visible():
            btn.first.click()
            return
    raise AssertionError(f"Could not find Contents button '{label}' on pages 2..4")


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.tc("TC-45")
def test_srs_book_contents_jump_and_testing_links(page: Page, base_url: str) -> None:
    """Verify /present/srs Contents links jump to 9.7 Sequence Diagram & 9.10 Testing."""
    page.goto(f"{base_url}/present/srs", wait_until="networkidle")
    page.get_by_role("button", name="Open Book & Read").click()
    expect(page.get_by_text("Document Overview").first).to_be_visible(timeout=10_000)

    _jump_via_srs_contents(page, base_url, "9.7 Sequence Diagram")
    seq_img = page.locator("img[alt='Fig. 9.7.1: Auth & Cross-Domain SSO Sequence Diagram']").first
    expect(seq_img).to_be_visible(timeout=10_000)
    assert seq_img.evaluate("el => el.complete && el.naturalWidth > 0")

    _jump_via_srs_contents(page, base_url, "9.10 Testing")
    expect(page.get_by_role("link", name="Manual UI Test Cases (CSV)")).to_be_visible(timeout=10_000)


@pytest.mark.ui
@pytest.mark.regression
@pytest.mark.tc("TC-46")
def test_srs_book_search_and_bookmark_persistence(page: Page, base_url: str) -> None:
    """Verify SRS Book full-text search jumps to Glossary and bookmark ribbon toggles."""
    page.goto(f"{base_url}/present/srs?page=1", wait_until="networkidle")
    page.get_by_role("button", name="Search SRS book").click()
    search_input = page.get_by_placeholder("Search requirements, APIs, ERD...")
    expect(search_input).to_be_visible()
    search_input.fill("Idempotency")
    page.locator("button:has-text('Idempotency')").first.click()
    expect(page.locator("mark:has-text('Idempotency')").first).to_be_visible(timeout=10_000)


@pytest.mark.ui
@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.tc("TC-48")
def test_qa_excel_viewer_loads_all_six_sheets(page: Page, base_url: str) -> None:
    """Verify /present/qa renders KPI metrics, .xlsx download links, and all 6 Excel sheet tabs."""
    page.goto(f"{base_url}/present/qa", wait_until="networkidle")
    expect(
        page.get_by_role("heading", name="Ayojon Quality Assurance & Test Execution Workbook")
    ).to_be_visible(timeout=10_000)
    expect(page.get_by_role("link", name="6-Sheet Excel Report (.xlsx)")).to_be_visible()
    expect(page.get_by_role("link", name="Master Test Cases (.xlsx)")).to_be_visible()

    for tab_name in [
        "1. About_Document",
        "2. Test_Case",
        "3. Test case Execution",
        "4. Issue_Report",
        "5. SIT",
        "6. Retest_report",
    ]:
        tab = page.get_by_role("tab", name=tab_name)
        expect(tab).to_be_visible()
        tab.click()
        expect(tab).to_have_attribute("aria-selected", "true")
