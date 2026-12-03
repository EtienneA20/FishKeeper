import { expect, test, type Locator, type Page } from '@playwright/test';

import { logIn } from './login';

// Permissions, validation and compatibility rules are covered by the Vitest tests.
// These tests only check what needs the real page. Data: scripts/seed-e2e-users.ts.
const USER = 'user@example.test';
const ADMIN = 'admin@example.test';
const KEEPER = 'keeper@example.test';

async function openFaunaPage(page: Page, email: string): Promise<void> {
    await logIn(page, email);
    await page.goto('/faune');
    await expect(
        page.getByRole('heading', { name: 'Espèces & Vivant' })
    ).toBeVisible();
}

/** One per species card (or list row); opens the window listing its individuals. */
function detailsButtons(page: Page): Locator {
    return page.getByRole('button', { name: /^Voir tous les détails/ });
}

function individual(page: Page, name: string): Locator {
    return page.getByRole('heading', { name, exact: true });
}

async function chooseAction(
    page: Page,
    name: string,
    action: 'Modifier' | 'Supprimer'
): Promise<void> {
    await page
        .getByRole('button', { name: `Plus d'actions pour ${name}` })
        .click();
    await page.getByRole('menuitem', { name: action }).click();
}

test('a visitor is sent to the login page', async ({ page }) => {
    await page.goto('/faune');
    await expect(page).toHaveURL(/\/login$/);
});

test('an ADMIN without an aquarium sees nobody else’s individuals and cannot add one', async ({
    page,
}) => {
    await openFaunaPage(page, ADMIN);

    await expect(
        page.getByText('Vous ne possédez aucun individu')
    ).toBeVisible();
    await expect(detailsButtons(page)).toHaveCount(0);
    await expect(
        page.getByRole('button', { name: 'Ajouter un individu' })
    ).toBeDisabled();
});

test('a USER searches a species, then adds, edits and deletes an individual', async ({
    page,
}) => {
    // Longest scenario: `next dev` also compiles the pages on their first visit.
    test.setTimeout(60_000);
    await openFaunaPage(page, USER);

    // The species search used to be reserved for admins.
    await page.getByRole('button', { name: 'Ajouter un individu' }).click();
    const addDialog = page.getByRole('dialog', { name: 'Ajouter un individu' });
    await expect(
        addDialog.getByText('Bac de User', { exact: true })
    ).toBeVisible();
    await addDialog.getByRole('button', { name: 'Choisir : Espèce' }).click();
    const speciesPicker = page.getByRole('dialog', {
        name: 'Choisir une espèce',
    });
    // Without typing anything, every species is listed with their total.
    await expect(speciesPicker.getByText('2 espèces')).toBeVisible();
    await expect(
        speciesPicker.getByRole('button', { name: /^Guppy/ })
    ).toBeVisible();
    await speciesPicker
        .getByPlaceholder('Rechercher par nom ou nom scientifique…')
        .fill('innesi');
    await speciesPicker.getByRole('button', { name: /^Néon bleu/ }).click();
    await expect(speciesPicker).toBeHidden();
    await addDialog.getByLabel('Nom', { exact: true }).fill('Bubulle');
    await addDialog.getByLabel('Taille (cm)').fill('3,5');
    await addDialog.getByRole('button', { name: 'Ajouter' }).click();
    await expect(addDialog).toBeHidden();

    // Individuals are managed from the details window of their species.
    await detailsButtons(page).click();
    await expect(individual(page, 'Bubulle')).toBeVisible();

    // The form must open with the saved values, otherwise saving would erase them.
    await chooseAction(page, 'Bubulle', 'Modifier');
    const editDialog = page.getByRole('dialog', {
        name: 'Modifier un individu',
    });
    await expect(
        editDialog.getByText('Néon bleu', { exact: true })
    ).toBeVisible();
    await expect(editDialog.getByLabel('Taille (cm)')).toHaveValue('3,5');
    await editDialog.getByLabel('Nom', { exact: true }).fill('Splash');
    await editDialog
        .getByRole('button', { name: 'Modifier', exact: true })
        .click();
    await expect(editDialog).toBeHidden();
    await expect(individual(page, 'Splash')).toBeVisible();
    await expect(individual(page, 'Bubulle')).toHaveCount(0);

    // Cancelling must keep the individual: only the confirmation deletes it.
    const confirmDialog = page
        .getByRole('dialog')
        .filter({ hasText: 'Cette action est irréversible' });
    await chooseAction(page, 'Splash', 'Supprimer');
    await confirmDialog.getByRole('button', { name: 'Annuler' }).click();
    await expect(confirmDialog).toBeHidden();
    await expect(individual(page, 'Splash')).toBeVisible();

    // Deleting the last individual removes the species and closes its window.
    await chooseAction(page, 'Splash', 'Supprimer');
    await confirmDialog.getByRole('button', { name: 'Supprimer' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(
        page.getByText('Vous ne possédez aucun individu')
    ).toBeVisible();
});

test('individuals follow the selected aquarium and can be filtered by species', async ({
    page,
}) => {
    await openFaunaPage(page, KEEPER);

    // The first selected tank contains only Nemo and Marin.
    await expect(page.getByText('2 individus / 1 espèce')).toBeVisible();
    await expect(detailsButtons(page)).toHaveCount(1);
    await expect(page.getByText('Actuel: 30°C ✗')).toHaveCount(1);
    await expect(page.getByText('Actuel: 24°C ✓')).toHaveCount(0);

    await page
        .getByRole('button', { name: /^Voir tous les détails.*\(Salon\)$/ })
        .click();
    await expect(individual(page, 'Nemo')).toBeVisible();
    await expect(individual(page, 'Marin')).toBeVisible();
    await expect(individual(page, 'Dory')).toHaveCount(0);
    await page.getByRole('button', { name: 'Fermer' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: /^Néon bleu\s*2$/ }).click();
    await page.getByRole('button', { name: 'Sélectionner un aquarium' }).click();
    await page.getByRole('menuitem').nth(1).click();

    // Switching the header selector updates the species, counts and water data.
    await expect(page.getByText('2 individus / 2 espèces')).toBeVisible();
    await expect(detailsButtons(page)).toHaveCount(1);
    await expect(page.getByText('Actuel: 30°C ✗')).toHaveCount(0);
    await expect(page.getByText('Actuel: 24°C ✓')).toHaveCount(1);
    await detailsButtons(page).click();
    await expect(individual(page, 'Dory')).toBeVisible();
    await expect(individual(page, 'Nemo')).toHaveCount(0);
    await page.getByRole('button', { name: 'Fermer' }).click();

    const guppyFilter = page.getByRole('button', { name: /^Guppy\s*1$/ });
    await guppyFilter.click();
    await expect(guppyFilter).toHaveAttribute('aria-pressed', 'true');
    await expect(
        page.getByRole('heading', { name: 'Guppy', exact: true })
    ).toBeVisible();
    await expect(detailsButtons(page)).toHaveCount(1);

    // List mode and the details window also use only the selected tank's fish.
    await page
        .getByRole('button')
        .filter({ has: page.getByTestId('ViewListTwoToneIcon') })
        .click();
    await expect(page).toHaveURL(/viewmode=list/);
    await expect(page).toHaveURL(/category=Guppy/);
    await expect(
        page.getByRole('heading', { name: 'Guppy', exact: true })
    ).toBeVisible();
    await expect(detailsButtons(page)).toHaveCount(1);
    await detailsButtons(page).click();
    await expect(individual(page, 'Bulle')).toBeVisible();
    await expect(individual(page, 'Dory')).toHaveCount(0);
});
