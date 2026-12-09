import { expect, type Page } from '@playwright/test';

/** Password of every account created by scripts/seed-e2e-users.ts. */
export const PASSWORD = 'Fishkeeper-test-123!';

export async function openLoginPage(page: Page): Promise<void> {
    // Once React has loaded, next-auth checks the session (twice in dev, StrictMode) and
    // each answer sets a new CSRF cookie. Logging in while one is still pending makes
    // next-auth silently reject the login, so wait for the first answer, then for the rest.
    const sessionChecked = page.waitForResponse((response) =>
        response.url().endsWith('/api/auth/session')
    );
    await page.goto('/login');
    await sessionChecked;
    await page.waitForLoadState('networkidle');
}

/** Logs in and waits for the redirect to the dashboard. */
export async function logIn(page: Page, email: string): Promise<void> {
    await openLoginPage(page);
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Mot de passe', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL(/127\.0\.0\.1:3100\/$/);
}
