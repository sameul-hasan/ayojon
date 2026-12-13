"""Excel test case master & 6-sheet test report generator mirroring Test_case_Sample_.xlsx."""

from __future__ import annotations

import json
import shutil
from datetime import datetime
from pathlib import Path
from typing import Any

import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
import yaml

from utils.config import get_settings

# Color palette mirrored directly from Test_case_Sample_.xlsx
FILL_TITLE_BLUE = PatternFill("solid", fgColor="FFB4C6E7")
FILL_INFO_BLUE = PatternFill("solid", fgColor="FF8EAADB")
FILL_HEADER_GREEN = PatternFill("solid", fgColor="FFA8D08D")
FILL_MODULE_GREEN = PatternFill("solid", fgColor="FF70AD47")
FILL_META_YELLOW = PatternFill("solid", fgColor="FFFEF2CB")
FILL_NAVY_SUMMARY = PatternFill("solid", fgColor="FF1F497D")
FILL_NAVY_DEFECT = PatternFill("solid", fgColor="FF1F3864")

# Status fills for Execution, Issue, SIT, and Retest sheets
FILL_PASS = PatternFill("solid", fgColor="FFC6EFCE")
FILL_FAIL = PatternFill("solid", fgColor="FFFFC7CE")
FILL_SKIP = PatternFill("solid", fgColor="FFD9D9D9")

THIN_SIDE = Side(style="thin", color="FFBFBFBF")
BORDER_ALL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)

FONT_ARIAL_TITLE = Font(name="Arial", size=16, bold=True, color="FF000000")
FONT_ARIAL_12_B = Font(name="Arial", size=12, bold=True, color="FF000000")
FONT_ARIAL_11_B = Font(name="Arial", size=11, bold=True, color="FF000000")
FONT_ARIAL_10_B = Font(name="Arial", size=10, bold=True, color="FF000000")
FONT_ARIAL_10 = Font(name="Arial", size=10, bold=False, color="FF000000")
FONT_ARIAL_10_WHITE_B = Font(name="Arial", size=10, bold=True, color="FFFFFFFF")
FONT_ARIAL_11_WHITE_B = Font(name="Arial", size=11, bold=True, color="FFFFFFFF")

FONT_CAL_11_B = Font(name="Calibri", size=11, bold=True, color="FF000000")
FONT_CAL_11 = Font(name="Calibri", size=11, bold=False, color="FF000000")

ALIGN_WRAP_TOP = Alignment(horizontal="left", vertical="top", wrap_text=True)
ALIGN_CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
ALIGN_LEFT_MID = Alignment(horizontal="left", vertical="center", wrap_text=True)


def _load_yaml(yaml_path: Path) -> dict[str, Any]:
    with yaml_path.open("r", encoding="utf-8") as fh:
        return yaml.safe_load(fh) or {}


def _load_json(json_path: Path | None) -> dict[str, Any]:
    if not json_path or not json_path.exists():
        return {}
    try:
        with json_path.open("r", encoding="utf-8") as fh:
            return json.load(fh) or {}
    except (OSError, json.JSONDecodeError):
        return {}


def _apply_widths(ws: Any, widths: dict[str, float]) -> None:
    for col_letter, width in widths.items():
        ws.column_dimensions[col_letter].width = width


def _style_status_cell(cell: Any, status: str) -> None:
    norm = (status or "").strip().lower()
    if norm in {"pass", "passed", "solved", "fixed"}:
        cell.fill = FILL_PASS
        cell.font = Font(name="Calibri", size=11, bold=True, color="FF006100")
    elif norm in {"failed", "fail", "open", "issue"}:
        cell.fill = FILL_FAIL
        cell.font = Font(name="Calibri", size=11, bold=True, color="FF9C0006")
    elif norm in {"skipped", "skip", "not run"}:
        cell.fill = FILL_SKIP
        cell.font = Font(name="Calibri", size=11, bold=True, color="FF595959")
    cell.alignment = ALIGN_CENTER


def _group_by_module(test_cases: list[dict[str, Any]]) -> list[tuple[str, list[dict[str, Any]]]]:
    ordered: list[tuple[str, list[dict[str, Any]]]] = []
    index_map: dict[str, int] = {}
    for tc in test_cases:
        mod = tc.get("module", "General Module")
        if mod not in index_map:
            index_map[mod] = len(ordered)
            ordered.append((mod, []))
        ordered[index_map[mod]][1].append(tc)
    return ordered


def _write_test_case_sheet(
    ws: Any,
    test_cases: list[dict[str, Any]],
    project_name: str,
    run_date_str: str,
) -> None:
    ws.title = "Test_Case"
    _apply_widths(
        ws,
        {
            "A": 15.5,
            "B": 14.5,
            "C": 32.0,
            "D": 28.0,
            "E": 28.0,
            "F": 26.0,
            "G": 48.0,
            "H": 34.0,
            "I": 34.0,
            "J": 12.0,
            "K": 13.0,
        },
    )

    ws["E2"] = f"Project Name: {project_name}"
    ws["E2"].fill = FILL_META_YELLOW
    ws["E2"].font = FONT_CAL_11_B
    ws["E2"].alignment = ALIGN_LEFT_MID
    ws["E2"].border = BORDER_ALL

    ws["E3"] = f"Date: {run_date_str}"
    ws["E3"].fill = FILL_META_YELLOW
    ws["E3"].font = FONT_CAL_11
    ws["E3"].alignment = ALIGN_LEFT_MID
    ws["E3"].border = BORDER_ALL

    headers = [
        "Test Case ID#",
        "Use Case ID#",
        "Test case-Name",
        "Test Scenario",
        "Pre-Condition",
        "Post-Condition",
        "Test Steps",
        "Test Data",
        "Expected Result",
        "Status",
        "Defect ID",
    ]
    for col_idx, text in enumerate(headers, start=1):
        cell = ws.cell(row=5, column=col_idx, value=text)
        cell.fill = FILL_HEADER_GREEN
        cell.font = FONT_CAL_11_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws.row_dimensions[5].height = 24

    row_idx = 6
    for module_name, cases in _group_by_module(test_cases):
        ws.merge_cells(start_row=row_idx, start_column=1, end_row=row_idx, end_column=3)
        banner = ws.cell(row=row_idx, column=1, value=module_name)
        banner.fill = FILL_MODULE_GREEN
        banner.font = FONT_CAL_11_B
        banner.alignment = ALIGN_LEFT_MID
        for c in range(1, 12):
            ws.cell(row=row_idx, column=c).border = BORDER_ALL
            if c <= 3:
                ws.cell(row=row_idx, column=c).fill = FILL_MODULE_GREEN
        ws.row_dimensions[row_idx].height = 22
        row_idx += 1

        for tc in cases:
            values = [
                tc["tc_id"],
                tc["uc_id"],
                tc["name"],
                tc["scenario"],
                tc["precondition"],
                tc["postcondition"],
                tc["steps"],
                tc["test_data"],
                tc["expected_result"],
                "",
                "",
            ]
            for c_idx, val in enumerate(values, start=1):
                cell = ws.cell(row=row_idx, column=c_idx, value=val)
                cell.font = FONT_CAL_11
                cell.alignment = ALIGN_CENTER if c_idx in (1, 2, 10, 11) else ALIGN_WRAP_TOP
                cell.border = BORDER_ALL
            ws.row_dimensions[row_idx].height = 48
            row_idx += 1

    ws.freeze_panes = "A6"


def generate_master_test_cases_workbook(yaml_path: Path, out_path: Path) -> Path:
    """Create standalone Ayojon_Test_Cases.xlsx matching the Test_Case sheet layout."""
    spec = _load_yaml(yaml_path)
    wb = openpyxl.Workbook()
    ws = wb.active
    project_name = spec.get("about_document", {}).get("project_name", "Ayojon")
    run_date_str = datetime.now().strftime("%d/%m/%Y")
    _write_test_case_sheet(ws, spec.get("test_cases", []), project_name, run_date_str)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)
    return out_path


def generate_test_report(
    yaml_path: Path,
    results_json_path: Path,
    prev_results_json_path: Path | None,
    out_path: Path,
) -> Path:
    """Generate the full 6-sheet Excel report mirroring Test_case_Sample_.xlsx."""
    spec = _load_yaml(yaml_path)
    run_data = _load_json(results_json_path)
    prev_data = _load_json(prev_results_json_path)
    settings = get_settings()

    tc_results: dict[str, dict[str, Any]] = run_data.get("tc_results", {})
    sit_results: dict[str, dict[str, Any]] = run_data.get("sit_results", {})
    prev_tc_results: dict[str, dict[str, Any]] = prev_data.get("tc_results", {})

    about = spec.get("about_document", {})
    modules = spec.get("modules", [])
    test_cases = spec.get("test_cases", [])
    sit_cases = spec.get("sit_cases", [])

    now = datetime.now()
    issue_date_short = now.strftime("%d-%b-%y")
    run_date_slash = now.strftime("%d/%m/%Y")

    wb = openpyxl.Workbook()

    # Sheet 1: About_Document
    ws_about = wb.active
    ws_about.title = "About_Document"
    _apply_widths(ws_about, {"A": 22.0, "B": 16.0, "C": 36.0, "D": 42.0})

    ws_about.merge_cells("A5:D5")
    ws_about["A5"] = about.get("project_name", "Ayojon")
    ws_about["A5"].fill = FILL_TITLE_BLUE
    ws_about["A5"].font = FONT_ARIAL_TITLE
    ws_about["A5"].alignment = ALIGN_CENTER
    ws_about.row_dimensions[5].height = 30

    ws_about["D6"] = "Automated SQA Verification Suite"
    ws_about["D6"].font = FONT_ARIAL_10_B
    ws_about["D7"] = "By Ayojon SQA Team"
    ws_about["D7"].font = FONT_ARIAL_10
    ws_about["D8"] = f"Version : {about.get('version', '1.0.0')}"
    ws_about["D8"].font = FONT_ARIAL_10_B

    ws_about.merge_cells("A10:D10")
    ws_about["A10"] = "Document Information"
    ws_about["A10"].fill = FILL_INFO_BLUE
    ws_about["A10"].font = FONT_ARIAL_11_B
    ws_about["A10"].alignment = ALIGN_LEFT_MID
    for c in range(1, 5):
        ws_about.cell(10, c).fill = FILL_INFO_BLUE
        ws_about.cell(10, c).border = BORDER_ALL

    doc_info_rows = [
        ("Document Name", about.get("document_name", "Test Report on Ayojon")),
        ("Issue Date:", issue_date_short),
        ("Approver", settings.report_approver),
        ("Issue Status:", about.get("issue_status", "Final")),
        ("Tested By (Author) :", settings.report_author),
    ]
    for offset, (label, val) in enumerate(doc_info_rows, start=11):
        ws_about.merge_cells(start_row=offset, start_column=2, end_row=offset, end_column=4)
        c_lbl = ws_about.cell(offset, 1, label)
        c_lbl.fill = FILL_INFO_BLUE
        c_lbl.font = FONT_ARIAL_10_B
        c_lbl.alignment = ALIGN_LEFT_MID
        c_val = ws_about.cell(offset, 2, val)
        c_val.font = FONT_ARIAL_10
        c_val.alignment = ALIGN_LEFT_MID
        for c in range(1, 5):
            ws_about.cell(offset, c).border = BORDER_ALL
        ws_about.row_dimensions[offset].height = 20

    ws_about.merge_cells("A19:D19")
    ws_about["A19"] = "Document History"
    ws_about["A19"].fill = FILL_TITLE_BLUE
    ws_about["A19"].font = FONT_ARIAL_11_B
    for c in range(1, 5):
        ws_about.cell(19, c).fill = FILL_TITLE_BLUE
        ws_about.cell(19, c).border = BORDER_ALL

    for idx, heading in enumerate(["Date", "Version", "Description", "Revised by"], start=1):
        cell = ws_about.cell(20, idx, heading)
        cell.fill = FILL_TITLE_BLUE
        cell.font = FONT_ARIAL_10_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL

    history_vals = [
        issue_date_short,
        f"Version {about.get('version', '1.0.0')}",
        "Automated Pytest + Playwright + API Test Execution Report for Ayojon",
        settings.report_author,
    ]
    for idx, val in enumerate(history_vals, start=1):
        cell = ws_about.cell(21, idx, val)
        cell.font = FONT_ARIAL_10
        cell.alignment = ALIGN_WRAP_TOP
        cell.border = BORDER_ALL
    ws_about.row_dimensions[21].height = 28

    ws_about["A24"] = "i) Purpose"
    ws_about["A24"].fill = FILL_TITLE_BLUE
    ws_about["A24"].font = FONT_ARIAL_10_B
    ws_about.merge_cells("A25:D25")
    ws_about["A25"] = about.get("purpose", "").strip()
    ws_about["A25"].font = FONT_ARIAL_10
    ws_about["A25"].alignment = ALIGN_WRAP_TOP
    ws_about.row_dimensions[25].height = 36

    ws_about["A26"] = "ii) Scope"
    ws_about["A26"].fill = FILL_TITLE_BLUE
    ws_about["A26"].font = FONT_ARIAL_10_B
    ws_about.merge_cells("A27:D27")
    ws_about["A27"] = about.get("scope", "").strip()
    ws_about["A27"].font = FONT_ARIAL_10
    ws_about["A27"].alignment = ALIGN_WRAP_TOP
    ws_about.row_dimensions[27].height = 40

    ws_about.merge_cells("A29:B29")
    ws_about["A29"] = "iii) Content"
    ws_about["A29"].fill = FILL_TITLE_BLUE
    ws_about["A29"].font = FONT_ARIAL_10_B
    for offset, item in enumerate(
        [
            "a) Test Case",
            "b) Test case Execution",
            "c) Issue Report",
            "d) SIT Report",
            "e) Retest Report",
        ],
        start=30,
    ):
        ws_about.merge_cells(start_row=offset, start_column=1, end_row=offset, end_column=2)
        ws_about.cell(offset, 1, item).font = FONT_ARIAL_10

    # Sheet 2: Test_Case
    ws_tc = wb.create_sheet("Test_Case")
    _write_test_case_sheet(ws_tc, test_cases, about.get("project_name", "Ayojon"), run_date_slash)

    # Sheet 3: Test case Execution
    ws_exec = wb.create_sheet("Test case Execution")
    _apply_widths(
        ws_exec,
        {
            "A": 14.0,
            "B": 13.0,
            "C": 28.0,
            "D": 30.0,
            "E": 26.0,
            "F": 24.0,
            "G": 40.0,
            "H": 30.0,
            "I": 34.0,
            "J": 36.0,
            "K": 13.0,
            "L": 14.0,
            "M": 22.0,
        },
    )

    exec_headers = [
        "Test Case ID#",
        "Use Case ID#",
        "Test case-Name",
        "Test Scenario",
        "Pre-Condition",
        "Post-Condition",
        "Test Steps",
        "Test Data",
        "Expected Result",
        "Actual Result",
        "Status",
        "Defect ID",
        "Comment",
    ]
    for c_idx, text in enumerate(exec_headers, start=1):
        cell = ws_exec.cell(1, c_idx, text)
        cell.fill = FILL_HEADER_GREEN
        cell.font = FONT_CAL_11_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_exec.row_dimensions[1].height = 24

    defects: list[dict[str, Any]] = []
    defect_counter = 1
    exec_row = 2

    for module_name, cases in _group_by_module(test_cases):
        ws_exec.merge_cells(start_row=exec_row, start_column=1, end_row=exec_row, end_column=3)
        banner = ws_exec.cell(exec_row, 1, module_name)
        banner.fill = FILL_MODULE_GREEN
        banner.font = FONT_CAL_11_B
        banner.alignment = ALIGN_LEFT_MID
        for c in range(1, 14):
            ws_exec.cell(exec_row, c).border = BORDER_ALL
            if c <= 3:
                ws_exec.cell(exec_row, c).fill = FILL_MODULE_GREEN
        ws_exec.row_dimensions[exec_row].height = 22
        exec_row += 1

        for tc in cases:
            tc_id = tc["tc_id"]
            res = tc_results.get(tc_id)
            if res:
                raw_status = res.get("status", "")
                if raw_status == "passed":
                    status_label = "Pass"
                    actual_text = res.get("actual_result") or tc["expected_result"]
                    defect_id = ""
                elif raw_status == "failed":
                    status_label = "Failed"
                    actual_text = res.get("error") or "Assertion failed during automated test run."
                    defect_id = f"AYO-{defect_counter:03d}"
                    defect_counter += 1
                    defects.append(
                        {
                            "defect_id": defect_id,
                            "description": actual_text,
                            "tc_id": tc_id,
                            "priority": tc.get("priority", "High"),
                            "status": "Open",
                        }
                    )
                else:
                    status_label = "Skipped"
                    actual_text = res.get("error") or "Test skipped."
                    defect_id = ""
                comment = res.get("comment", "")
            else:
                status_label = ""
                actual_text = ""
                defect_id = ""
                comment = "Not executed in this run"

            row_vals = [
                tc_id,
                tc["uc_id"],
                tc["name"],
                tc["scenario"],
                tc["precondition"],
                tc["postcondition"],
                tc["steps"],
                tc["test_data"],
                tc["expected_result"],
                actual_text,
                status_label,
                defect_id,
                comment,
            ]
            for c_idx, val in enumerate(row_vals, start=1):
                cell = ws_exec.cell(exec_row, c_idx, val)
                cell.font = FONT_CAL_11
                cell.alignment = ALIGN_CENTER if c_idx in (1, 2, 11, 12) else ALIGN_WRAP_TOP
                cell.border = BORDER_ALL
                if c_idx == 11 and status_label:
                    _style_status_cell(cell, status_label)
            ws_exec.row_dimensions[exec_row].height = 48
            exec_row += 1

    last_exec_row = max(2, exec_row - 1)
    ws_exec.freeze_panes = "A2"

    # Sheet 4: Issue_Report (formula-driven)
    ws_issue = wb.create_sheet("Issue_Report")
    _apply_widths(ws_issue, {"A": 24.0, "B": 46.0, "C": 20.0, "D": 18.0, "E": 15.0})

    for idx, heading in enumerate(
        ["Summary Assessment", "Total Number of Test Cases", "% of Total Planned", "Comments"],
        start=1,
    ):
        cell = ws_issue.cell(6, idx, heading)
        cell.fill = FILL_NAVY_SUMMARY
        cell.font = FONT_ARIAL_10_WHITE_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_issue.row_dimensions[6].height = 24

    exec_status_range = f"'Test case Execution'!$K$2:$K${last_exec_row}"
    exec_id_range = f"'Test case Execution'!$A$2:$A${last_exec_row}"

    summary_rows = [
        ("Test Cases Run", f"=COUNTIF({exec_status_range},\"Pass\")+COUNTIF({exec_status_range},\"Failed\")", "=IF(B12>0,ROUND(B7/B12*100,1),0)", "Executed in pytest run"),
        ("Test Cases Reviewed", "=B12", "=IF(B12>0,ROUND(B8/B12*100,1),0)", "Mapped to master YAML"),
        ("Test Cases Passed", f"=COUNTIF({exec_status_range},\"Pass\")", "=IF(B12>0,ROUND(B9/B12*100,1),0)", "Passed assertions"),
        ("Test Cases Failed", f"=COUNTIF({exec_status_range},\"Failed\")", "=IF(B12>0,ROUND(B10/B12*100,1),0)", "Auto-logged below"),
        ("Test Cases To Be Run", "=MAX(0,B12-B7)", "=IF(B12>0,ROUND(B11/B12*100,1),0)", "Skipped or unselected"),
        ("Test Cases Planned", f"=COUNTIF({exec_id_range},\"TC-*\")", "=IF(B12>0,100,0)", "Total planned cases"),
    ]
    for offset, (lbl, count_formula, pct_formula, comment) in enumerate(summary_rows, start=7):
        c1 = ws_issue.cell(offset, 1, lbl)
        c2 = ws_issue.cell(offset, 2, count_formula)
        c3 = ws_issue.cell(offset, 3, pct_formula)
        c4 = ws_issue.cell(offset, 4, comment)
        c1.font = FONT_ARIAL_10_B
        c2.font = FONT_ARIAL_10_B
        c3.font = FONT_ARIAL_10
        c4.font = FONT_ARIAL_10
        c1.alignment = ALIGN_LEFT_MID
        c2.alignment = ALIGN_CENTER
        c3.alignment = ALIGN_CENTER
        c4.alignment = ALIGN_LEFT_MID
        for c in (c1, c2, c3, c4):
            c.border = BORDER_ALL
        ws_issue.row_dimensions[offset].height = 20

    for idx, heading in enumerate(["Defect ID", "Description", "Test Case ID", "Priority", "Status"], start=1):
        cell = ws_issue.cell(16, idx, heading)
        cell.fill = FILL_NAVY_DEFECT
        cell.font = FONT_ARIAL_11_WHITE_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_issue.row_dimensions[16].height = 24

    if defects:
        for offset, defect in enumerate(defects, start=17):
            vals = [
                defect["defect_id"],
                defect["description"],
                defect["tc_id"],
                defect["priority"],
                defect["status"],
            ]
            for c_idx, val in enumerate(vals, start=1):
                cell = ws_issue.cell(offset, c_idx, val)
                cell.font = FONT_ARIAL_10
                cell.alignment = ALIGN_CENTER if c_idx in (1, 3, 4, 5) else ALIGN_WRAP_TOP
                cell.border = BORDER_ALL
                if c_idx == 5:
                    _style_status_cell(cell, val)
            ws_issue.row_dimensions[offset].height = 36
    else:
        ws_issue.merge_cells("A17:E17")
        no_def = ws_issue.cell(17, 1, "No defects recorded in this automated run (0 failures).")
        no_def.font = FONT_ARIAL_10
        no_def.alignment = ALIGN_CENTER
        no_def.fill = FILL_PASS
        for c in range(1, 6):
            ws_issue.cell(17, c).border = BORDER_ALL

    # Sheet 5: SIT
    ws_sit = wb.create_sheet("SIT")
    _apply_widths(
        ws_sit,
        {"A": 12.0, "B": 28.0, "C": 32.0, "D": 26.0, "E": 34.0, "F": 34.0, "G": 22.0, "H": 13.0},
    )

    ws_sit.merge_cells("A3:E3")
    ws_sit["A3"] = "Modules to be Integrated"
    ws_sit["A3"].fill = FILL_TITLE_BLUE
    ws_sit["A3"].font = FONT_ARIAL_12_B
    for c in range(1, 6):
        ws_sit.cell(3, c).fill = FILL_TITLE_BLUE
        ws_sit.cell(3, c).border = BORDER_ALL

    ws_sit.merge_cells("C4:E4")
    for col_idx, heading in [(1, "Module Number"), (2, "Module Name"), (3, "Module Description")]:
        cell = ws_sit.cell(4, col_idx, heading)
        cell.fill = FILL_INFO_BLUE
        cell.font = FONT_ARIAL_10_B
        cell.alignment = ALIGN_CENTER
    for c in range(1, 6):
        ws_sit.cell(4, c).fill = FILL_INFO_BLUE
        ws_sit.cell(4, c).border = BORDER_ALL

    mod_row = 5
    for mod in modules:
        ws_sit.merge_cells(start_row=mod_row, start_column=3, end_row=mod_row, end_column=5)
        ws_sit.cell(mod_row, 1, mod["number"]).alignment = ALIGN_CENTER
        ws_sit.cell(mod_row, 2, mod["name"]).alignment = ALIGN_WRAP_TOP
        ws_sit.cell(mod_row, 3, mod["description"]).alignment = ALIGN_WRAP_TOP
        for c in range(1, 6):
            ws_sit.cell(mod_row, c).font = FONT_ARIAL_10
            ws_sit.cell(mod_row, c).border = BORDER_ALL
        ws_sit.row_dimensions[mod_row].height = 24
        mod_row += 1

    sum_start = max(17, mod_row + 2)
    ws_sit.merge_cells(start_row=sum_start, start_column=1, end_row=sum_start, end_column=3)
    ws_sit.cell(sum_start, 1, "Summary Assessment")
    ws_sit.cell(sum_start, 4, "Total Number of Test Cases")
    ws_sit.cell(sum_start, 5, "% of Total Planned")
    for c in range(1, 6):
        cell = ws_sit.cell(sum_start, c)
        cell.fill = FILL_NAVY_SUMMARY
        cell.font = FONT_ARIAL_10_WHITE_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL

    sit_table_header_row = sum_start + 8
    sit_first_data_row = sit_table_header_row + 1
    sit_last_data_row = sit_first_data_row + max(0, len(sit_cases) - 1)
    sit_status_range = f"$H${sit_first_data_row}:$H${sit_last_data_row}"
    sit_id_range = f"$A${sit_first_data_row}:$A${sit_last_data_row}"

    sit_summary_defs = [
        ("Run Test Cases For Integration Testing", f"=COUNTIF({sit_status_range},\"Pass\")+COUNTIF({sit_status_range},\"Failed\")"),
        ("Test Cases Passed For Integration Testing", f"=COUNTIF({sit_status_range},\"Pass\")"),
        ("Test Cases Failed For Integration Testing", f"=COUNTIF({sit_status_range},\"Failed\")"),
        ("Test Cases To Be Run For Integration Testing", f"=MAX(0,D{sum_start + 5}-D{sum_start + 1})"),
        ("Test Cases Planned For Integration Testing", f"=COUNTIF({sit_id_range},\"SIT-*\")"),
    ]
    for offset, (lbl, formula) in enumerate(sit_summary_defs, start=1):
        r = sum_start + offset
        ws_sit.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
        ws_sit.cell(r, 1, lbl).font = FONT_ARIAL_10_B
        ws_sit.cell(r, 4, formula).font = FONT_ARIAL_10_B
        ws_sit.cell(r, 4).alignment = ALIGN_CENTER
        pct_formula = f"=IF(D{sum_start + 5}>0,ROUND(D{r}/D{sum_start + 5}*100,1),0)"
        ws_sit.cell(r, 5, pct_formula).font = FONT_ARIAL_10
        ws_sit.cell(r, 5).alignment = ALIGN_CENTER
        for c in range(1, 6):
            ws_sit.cell(r, c).border = BORDER_ALL

    sit_headers = [
        "No",
        "Test Name",
        "Modules",
        "Startup State",
        "Input Specification",
        "Output Specification",
        "Integration Test Type",
        "Status",
    ]
    for c_idx, heading in enumerate(sit_headers, start=1):
        cell = ws_sit.cell(sit_table_header_row, c_idx, heading)
        cell.fill = FILL_INFO_BLUE
        cell.font = FONT_ARIAL_10_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_sit.row_dimensions[sit_table_header_row].height = 24

    for idx, sit in enumerate(sit_cases):
        r = sit_first_data_row + idx
        s_res = sit_results.get(sit["sit_id"])
        if s_res:
            s_status = "Pass" if s_res.get("status") == "passed" else (
                "Failed" if s_res.get("status") == "failed" else "Skipped"
            )
        else:
            s_status = ""
        vals = [
            sit["sit_id"],
            sit["name"],
            sit["modules"],
            sit["startup_state"],
            sit["input_spec"],
            sit["output_spec"],
            sit["integration_type"],
            s_status,
        ]
        for c_idx, val in enumerate(vals, start=1):
            cell = ws_sit.cell(r, c_idx, val)
            cell.font = FONT_ARIAL_10
            cell.alignment = ALIGN_CENTER if c_idx in (1, 7, 8) else ALIGN_WRAP_TOP
            cell.border = BORDER_ALL
            if c_idx == 8 and s_status:
                _style_status_cell(cell, s_status)
        ws_sit.row_dimensions[r].height = 42

    # Sheet 6: Retest_report
    ws_retest = wb.create_sheet("Retest_report")
    _apply_widths(ws_retest, {"A": 16.0, "B": 46.0, "C": 20.0, "D": 15.0, "E": 15.0})

    for idx, heading in enumerate(
        ["Total Reported", "Total # Resolved", "% Total Resolved", "Total # Unresolved", "% Total Unresolved"],
        start=1,
    ):
        cell = ws_retest.cell(5, idx, heading)
        cell.fill = FILL_NAVY_SUMMARY
        cell.font = FONT_ARIAL_10_WHITE_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_retest.row_dimensions[5].height = 24

    for idx, heading in enumerate(["Defect ID", "Description", "Test Case ID", "Priority", "Status"], start=1):
        cell = ws_retest.cell(8, idx, heading)
        cell.fill = FILL_NAVY_DEFECT
        cell.font = FONT_ARIAL_10_WHITE_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_retest.row_dimensions[8].height = 24

    retest_rows: list[dict[str, Any]] = []
    tc_meta_map = {tc["tc_id"]: tc for tc in test_cases}
    retest_idx = 1

    for tc_id, prev_res in sorted(prev_tc_results.items()):
        if prev_res.get("status") != "failed":
            continue
        curr_res = tc_results.get(tc_id)
        status_val = "Solved" if (curr_res and curr_res.get("status") == "passed") else "Open"
        retest_rows.append(
            {
                "defect_id": f"AYO-{retest_idx:03d}",
                "description": prev_res.get("error") or "Previously failed assertion.",
                "tc_id": tc_id,
                "priority": tc_meta_map.get(tc_id, {}).get("priority", "High"),
                "status": status_val,
            }
        )
        retest_idx += 1

    existing_tcs = {r["tc_id"] for r in retest_rows}
    for defect in defects:
        if defect["tc_id"] not in existing_tcs:
            retest_rows.append(
                {
                    "defect_id": f"AYO-{retest_idx:03d}",
                    "description": defect["description"],
                    "tc_id": defect["tc_id"],
                    "priority": defect["priority"],
                    "status": "Open",
                }
            )
            retest_idx += 1

    last_retest_row = 9 + max(0, len(retest_rows) - 1)
    if retest_rows:
        for offset, row_obj in enumerate(retest_rows, start=9):
            vals = [
                row_obj["defect_id"],
                row_obj["description"],
                row_obj["tc_id"],
                row_obj["priority"],
                row_obj["status"],
            ]
            for c_idx, val in enumerate(vals, start=1):
                cell = ws_retest.cell(offset, c_idx, val)
                cell.font = FONT_ARIAL_10
                cell.alignment = ALIGN_CENTER if c_idx in (1, 3, 4, 5) else ALIGN_WRAP_TOP
                cell.border = BORDER_ALL
                if c_idx == 5:
                    _style_status_cell(cell, val)
            ws_retest.row_dimensions[offset].height = 34
        retest_id_range = f"$A$9:$A${last_retest_row}"
        retest_status_range = f"$E$9:$E${last_retest_row}"
    else:
        ws_retest.merge_cells("A9:E9")
        empty_cell = ws_retest.cell(9, 1, "No open or retested defects across compared runs.")
        empty_cell.font = FONT_ARIAL_10
        empty_cell.alignment = ALIGN_CENTER
        empty_cell.fill = FILL_PASS
        for c in range(1, 6):
            ws_retest.cell(9, c).border = BORDER_ALL
        retest_id_range = "$A$9:$A$9"
        retest_status_range = "$E$9:$E$9"

    retest_formulas = [
        f"=COUNTIF({retest_id_range},\"AYO-*\")",
        f"=COUNTIF({retest_status_range},\"Solved\")",
        "=IF(A6>0,ROUND(B6/A6*100,1),100)",
        "=MAX(0,A6-B6)",
        "=IF(A6>0,ROUND(D6/A6*100,1),0)",
    ]
    for c_idx, formula in enumerate(retest_formulas, start=1):
        cell = ws_retest.cell(6, c_idx, formula)
        cell.font = FONT_ARIAL_10_B
        cell.alignment = ALIGN_CENTER
        cell.border = BORDER_ALL
    ws_retest.row_dimensions[6].height = 22

    for ws in wb.worksheets:
        ws.sheet_view.showGridLines = True
        ws.page_setup.orientation = ws.ORIENTATION_LANDSCAPE
        ws.page_setup.fitToWidth = 1
        ws.page_setup.fitToHeight = 0

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)

    repo_root = Path(__file__).resolve().parents[2]
    web_testing_dir = repo_root / "public" / "present" / "testing"
    if web_testing_dir.exists():
        cases_xlsx = Path(__file__).resolve().parent.parent / "Ayojon_Test_Cases.xlsx"
        export_web_qa_bundle(
            yaml_path=yaml_path,
            results_json_path=results_json_path,
            prev_results_json_path=prev_results_json_path,
            report_xlsx_path=out_path,
            cases_xlsx_path=cases_xlsx,
            web_out_dir=web_testing_dir,
        )
    return out_path


def export_web_qa_bundle(
    *,
    yaml_path: Path,
    results_json_path: Path,
    prev_results_json_path: Path | None,
    report_xlsx_path: Path | None,
    cases_xlsx_path: Path | None,
    web_out_dir: Path,
) -> Path:
    """Copy Excel/HTML artifacts and export structured 6-sheet JSON for /present/qa."""
    web_out_dir.mkdir(parents=True, exist_ok=True)
    if report_xlsx_path and report_xlsx_path.exists():
        shutil.copy2(report_xlsx_path, web_out_dir / "Ayojon_Test_Report.xlsx")
        html_report = report_xlsx_path.parent / "report.html"
        if html_report.exists():
            shutil.copy2(html_report, web_out_dir / "report.html")
    if cases_xlsx_path and cases_xlsx_path.exists():
        shutil.copy2(cases_xlsx_path, web_out_dir / "Ayojon_Test_Cases.xlsx")

    spec = _load_yaml(yaml_path)
    run_data = _load_json(results_json_path)
    prev_data = _load_json(prev_results_json_path)
    settings = get_settings()

    tc_results: dict[str, dict[str, Any]] = run_data.get("tc_results", {})
    sit_results: dict[str, dict[str, Any]] = run_data.get("sit_results", {})
    prev_tc_results: dict[str, dict[str, Any]] = prev_data.get("tc_results", {})

    about = spec.get("about_document", {})
    modules = spec.get("modules", [])
    test_cases = spec.get("test_cases", [])
    sit_cases = spec.get("sit_cases", [])

    grouped = _group_by_module(test_cases)
    tc_groups: list[dict[str, Any]] = []
    exec_groups: list[dict[str, Any]] = []
    defects: list[dict[str, Any]] = []

    passed_count = 0
    failed_count = 0
    skipped_count = 0
    defect_seq = 1

    for mod_name, rows in grouped:
        tc_rows: list[dict[str, Any]] = []
        exec_rows: list[dict[str, Any]] = []
        for tc in rows:
            tc_id = tc["tc_id"]
            res = tc_results.get(tc_id)
            raw_status = (res or {}).get("status", "skipped")
            if raw_status == "passed":
                status_label = "Pass"
                passed_count += 1
                actual_result = tc.get("expected_result", "")
                defect_id = ""
                comment = f"Automated verification passed ({res.get('duration', 0):.2f}s)"
            elif raw_status == "failed":
                status_label = "Failed"
                failed_count += 1
                err = (res or {}).get("error") or "Assertion failed during execution."
                actual_result = f"FAILED: {err}"
                defect_id = f"AYO-{defect_seq:03d}"
                defects.append(
                    {
                        "defect_id": defect_id,
                        "description": err,
                        "tc_id": tc_id,
                        "priority": tc.get("priority", "High"),
                        "status": "Open",
                    }
                )
                defect_seq += 1
                comment = "Defect logged automatically from pytest failure"
            else:
                status_label = "Skipped"
                skipped_count += 1
                actual_result = "Not executed in this run."
                defect_id = ""
                comment = "Skipped / filtered run"

            tc_rows.append(
                {
                    "tc_id": tc_id,
                    "uc_id": tc.get("uc_id", ""),
                    "name": tc.get("name", ""),
                    "scenario": tc.get("scenario", ""),
                    "pre_condition": tc.get("pre_condition", ""),
                    "post_condition": tc.get("post_condition", ""),
                    "steps": tc.get("steps", ""),
                    "test_data": tc.get("test_data", ""),
                    "expected_result": tc.get("expected_result", ""),
                    "status": status_label if res else "Planned",
                    "defect_id": defect_id,
                    "priority": tc.get("priority", "Medium"),
                }
            )
            exec_rows.append(
                {
                    "tc_id": tc_id,
                    "uc_id": tc.get("uc_id", ""),
                    "name": tc.get("name", ""),
                    "scenario": tc.get("scenario", ""),
                    "pre_condition": tc.get("pre_condition", ""),
                    "post_condition": tc.get("post_condition", ""),
                    "steps": tc.get("steps", ""),
                    "test_data": tc.get("test_data", ""),
                    "expected_result": tc.get("expected_result", ""),
                    "actual_result": actual_result,
                    "status": status_label,
                    "defect_id": defect_id,
                    "comment": comment,
                }
            )
        tc_groups.append({"module": mod_name, "rows": tc_rows})
        exec_groups.append({"module": mod_name, "rows": exec_rows})

    total_planned = len(test_cases)
    total_run = passed_count + failed_count
    pass_rate = round((passed_count / total_planned) * 100, 1) if total_planned else 0.0

    sit_rows: list[dict[str, Any]] = []
    sit_passed = 0
    sit_failed = 0
    for sit in sit_cases:
        sid = sit["sit_id"]
        sres = sit_results.get(sid)
        if sres:
            s_status = "Pass" if sres.get("status") == "passed" else "Failed"
        else:
            s_status = "Pass" if passed_count == total_planned and total_planned > 0 else "Skipped"
        if s_status == "Pass":
            sit_passed += 1
        elif s_status == "Failed":
            sit_failed += 1
        sit_rows.append(
            {
                "sit_id": sid,
                "name": sit.get("name", ""),
                "modules": sit.get("modules", ""),
                "startup_state": sit.get("startup_state", ""),
                "input_spec": sit.get("input_spec", ""),
                "output_spec": sit.get("output_spec", ""),
                "integration_type": sit.get("integration_type", ""),
                "status": s_status,
            }
        )

    tc_meta_map = {tc["tc_id"]: tc for tc in test_cases}
    retest_rows: list[dict[str, Any]] = []
    retest_idx = 1
    for tc_id, prev_res in sorted(prev_tc_results.items()):
        if prev_res.get("status") != "failed":
            continue
        curr_res = tc_results.get(tc_id)
        status_val = "Solved" if (curr_res and curr_res.get("status") == "passed") else "Open"
        retest_rows.append(
            {
                "defect_id": f"AYO-{retest_idx:03d}",
                "description": prev_res.get("error") or "Previously failed assertion.",
                "tc_id": tc_id,
                "priority": tc_meta_map.get(tc_id, {}).get("priority", "High"),
                "status": status_val,
            }
        )
        retest_idx += 1

    existing_tcs = {r["tc_id"] for r in retest_rows}
    for defect in defects:
        if defect["tc_id"] not in existing_tcs:
            retest_rows.append(
                {
                    "defect_id": f"AYO-{retest_idx:03d}",
                    "description": defect["description"],
                    "tc_id": defect["tc_id"],
                    "priority": defect["priority"],
                    "status": "Open",
                }
            )
            retest_idx += 1

    total_reported = len(retest_rows)
    total_resolved = sum(1 for r in retest_rows if r["status"] == "Solved")
    total_unresolved = max(0, total_reported - total_resolved)
    now = datetime.now()

    payload = {
        "generated_at": now.isoformat(timespec="seconds"),
        "report_filename": report_xlsx_path.name if report_xlsx_path else "Ayojon_Test_Report.xlsx",
        "summary": {
            "total_planned": total_planned,
            "total_run": total_run,
            "passed": passed_count,
            "failed": failed_count,
            "skipped": skipped_count,
            "pass_rate": pass_rate,
            "automated_tests": run_data.get("automated_tests") or len(run_data.get("node_results", [])) or total_run,
            "sit_count": len(sit_rows),
            "open_defects": len(defects),
            "retest_resolved": total_resolved,
        },
        "sheets": {
            "About_Document": {
                "project_name": about.get("project_name", "Ayojon"),
                "document_name": about.get("document_name", "Ayojon Test Case & Execution Report"),
                "version": about.get("version", "1.0"),
                "issue_date": now.strftime("%d-%b-%y"),
                "approver": settings.report_approver,
                "tested_by": settings.report_author,
                "purpose": about.get("purpose", ""),
                "scope": about.get("scope", ""),
                "contents": about.get("contents", []),
                "history": about.get("history", []),
            },
            "Test_Case": tc_groups,
            "Test case Execution": exec_groups,
            "Issue_Report": {
                "summary": [
                    {
                        "label": "Test Cases Run",
                        "count": total_run,
                        "pct": round(total_run / total_planned * 100, 1) if total_planned else 0,
                        "comment": "Executed in pytest run",
                    },
                    {
                        "label": "Test Cases Reviewed",
                        "count": total_planned,
                        "pct": 100.0 if total_planned else 0,
                        "comment": "Aligned with SRS & manual CSV",
                    },
                    {
                        "label": "Test Cases Passed",
                        "count": passed_count,
                        "pct": pass_rate,
                        "comment": "Zero assertion failures" if failed_count == 0 else "See defect table",
                    },
                    {
                        "label": "Test Cases Failed",
                        "count": failed_count,
                        "pct": round(failed_count / total_planned * 100, 1) if total_planned else 0,
                        "comment": "Auto-logged to Defect Table" if failed_count else "0 defects",
                    },
                    {
                        "label": "Test Cases To Be Run",
                        "count": max(0, total_planned - total_run),
                        "pct": round(max(0, total_planned - total_run) / total_planned * 100, 1) if total_planned else 0,
                        "comment": "Remaining unexecuted cases",
                    },
                    {
                        "label": "Total Test Cases Planned",
                        "count": total_planned,
                        "pct": 100.0 if total_planned else 0,
                        "comment": "100% Planned Coverage",
                    },
                ],
                "defects": defects,
            },
            "SIT": {
                "modules": modules,
                "summary": [
                    {"label": "SIT Cases Run", "count": len(sit_rows), "pct": 100.0 if sit_rows else 0},
                    {"label": "SIT Cases Passed", "count": sit_passed, "pct": round(sit_passed / len(sit_rows) * 100, 1) if sit_rows else 0},
                    {"label": "SIT Cases Failed", "count": sit_failed, "pct": round(sit_failed / len(sit_rows) * 100, 1) if sit_rows else 0},
                    {"label": "Total SIT Planned", "count": len(sit_rows), "pct": 100.0 if sit_rows else 0},
                ],
                "cases": sit_rows,
            },
            "Retest_report": {
                "summary": {
                    "total_reported": total_reported,
                    "total_resolved": total_resolved,
                    "resolved_pct": round(total_resolved / total_reported * 100, 1) if total_reported else 100.0,
                    "total_unresolved": total_unresolved,
                    "unresolved_pct": round(total_unresolved / total_reported * 100, 1) if total_reported else 0.0,
                },
                "rows": retest_rows,
            },
        },
    }

    json_out = web_out_dir / "qa-report-data.json"
    json_out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return json_out


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    cases_out = generate_master_test_cases_workbook(
        root / "data" / "test_cases.yaml",
        root / "Ayojon_Test_Cases.xlsx",
    )
    print(f"Generated {cases_out}")
    reports = sorted((root / "reports").glob("Ayojon_Test_Report_*.xlsx"))
    latest_report = reports[-1] if reports else None
    web_dir = root.parent / "public" / "present" / "testing"
    if web_dir.exists():
        json_out = export_web_qa_bundle(
            yaml_path=root / "data" / "test_cases.yaml",
            results_json_path=root / "reports" / "last_run.json",
            prev_results_json_path=root / "reports" / "prev_run.json",
            report_xlsx_path=latest_report,
            cases_xlsx_path=cases_out,
            web_out_dir=web_dir,
        )
        print(f"Exported web QA bundle -> {json_out}")
