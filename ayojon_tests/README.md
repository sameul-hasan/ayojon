# Ayojon SQA Test Automation Suite (`pytest` + `Playwright` + `openpyxl`)

Maintainable end-to-end UI, API, RBAC, and System Integration Test (SIT) automation framework for **Ayojon (Aayojon.Select)** with automatic 6-sheet Excel reporting matching `Test_case_Sample_.xlsx`.

## 1. Clean Machine Setup

```bash
# 1. From repository root: install Node dependencies (if not already installed)
npm install

# 2. Create Python virtual environment & install test dependencies
python3 -m venv ayojon_tests/.venv
ayojon_tests/.venv/bin/pip install -r ayojon_tests/requirements.txt

# 3. Install Playwright Chromium browser
ayojon_tests/.venv/bin/playwright install chromium

# 4. Copy environment template (never commit .env or real secrets)
cp ayojon_tests/.env.example ayojon_tests/.env
```

## 2. Start Local Ayojon Server (Sandbox Mode)

Start the Vite dev server (which serves both the React UI and `/api/*` REST/serverless endpoints on `http://localhost:5173`):

```bash
VITE_FIREBASE_API_KEY=mock-sandbox VITE_FIREBASE_PROJECT_ID=aayojon-demo npm run dev -- --port 5173
```

*(Note: Setting `VITE_FIREBASE_API_KEY=mock-sandbox` keeps all UI auth flows strictly inside local sandbox storage without touching live Firebase production accounts.)*

## 3. Run Commands

Run all commands from the `ayojon_tests/` directory (or activate `.venv`):

```bash
cd ayojon_tests
source .venv/bin/activate

# Run smoke suite (fast critical path)
pytest -m smoke

# Run full suite + generate 6-sheet Excel report + self-contained HTML report
pytest --excel-report --html=reports/report.html --self-contained-html

# Run a single test file
pytest tests/api/test_sso_api.py

# Run in parallel using pytest-xdist
pytest -n auto --excel-report

# Run UI tests in headed browser mode (visible Chromium window)
pytest -m ui --headed

# Regenerate standalone master Ayojon_Test_Cases.xlsx
python -m utils.excel_report
```

## 4. Reports & Artifacts
- **Master Test Cases:** `ayojon_tests/Ayojon_Test_Cases.xlsx`
- **6-Sheet Execution Report:** `ayojon_tests/reports/Ayojon_Test_Report_<timestamp>.xlsx` (`About_Document`, `Test_Case`, `Test case Execution`, `Issue_Report`, `SIT`, `Retest_report`)
- **HTML Report & Failure Screenshots:** `ayojon_tests/reports/report.html` & `ayojon_tests/reports/screenshots/`
- **Retest Tracking:** Each run rotates `reports/last_run.json` -> `reports/prev_run.json` so previously failed tests that pass on a re-run are automatically marked `Solved` in `Retest_report`.
