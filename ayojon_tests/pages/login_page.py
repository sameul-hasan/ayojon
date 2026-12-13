"""Page Object for /login (Sign In and Create Account flows)."""

from __future__ import annotations

from playwright.sync_api import Locator, Page, expect

from pages.base_page import BasePage


class LoginPage(BasePage):
    """Encapsulates selectors and actions for LoginPage.tsx."""

    def __init__(self, page: Page, base_url: str) -> None:
        super().__init__(page, base_url)
        self.signin_tab: Locator = page.get_by_role("button", name="Sign In", exact=True).first
        self.signup_tab: Locator = page.get_by_role("button", name="Create Account", exact=True).first
        self.name_input: Locator = page.locator("input[placeholder='e.g. Rahim Ahmed']")
        self.email_input: Locator = page.locator("input[type='email']")
        self.password_input: Locator = page.locator("input[placeholder='Minimum 6 characters']")
        self.toggle_password_btn: Locator = page.locator(
            "button[aria-label='Show password'], button[aria-label='Hide password']"
        )
        self.submit_btn: Locator = page.locator("form button[type='submit']")
        self.error_banner: Locator = page.locator("div.bg-red-50")

    def goto(self) -> "LoginPage":
        """Open /login and wait for the email input to be visible."""
        self.open("/login")
        self.wait_visible(self.email_input)
        return self

    def switch_to_signup(self) -> None:
        """Switch the auth card into Create Account mode."""
        self.signup_tab.click()
        self.wait_visible(self.name_input)

    def switch_to_signin(self) -> None:
        """Switch the auth card into Sign In mode."""
        self.signin_tab.click()
        expect(self.name_input).to_be_hidden()

    def sign_in(self, email: str, password: str) -> None:
        """Fill credentials and submit the Sign In form."""
        self.email_input.fill(email)
        self.password_input.fill(password)
        self.submit_btn.click()

    def sign_up(self, name: str, email: str, password: str) -> None:
        """Register a new standard Attendee account."""
        self.switch_to_signup()
        self.name_input.fill(name)
        self.email_input.fill(email)
        self.password_input.fill(password)
        self.submit_btn.click()
