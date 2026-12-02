import { basename } from 'node:path';
import { hash } from 'bcryptjs';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client';
import { EROLE } from '../constants/enum/role.enum';
import { createDatabaseFromMigrations } from '../tests/helpers/migrations';

const E2E_DATABASE_FILE = 'e2e.db';
const E2E_PASSWORD = 'Fishkeeper-test-123!';

const fixtures = [
    { name: 'User', email: 'user@example.test', role: EROLE.USER },
    { name: 'Admin', email: 'admin@example.test', role: EROLE.ADMIN },
    { name: 'Sudo', email: 'sudo@example.test', role: EROLE.SUDO },
    // Tests run in parallel: this account's individuals are only read, never changed.
    { name: 'Keeper', email: 'keeper@example.test', role: EROLE.USER },
];

/** Data used by tests/e2e/fauna.spec.ts. ADMIN deliberately owns no aquarium. */
async function seedFauna(prisma: PrismaClient): Promise<void> {
    const neon = await prisma.species.create({
        data: {
            name: 'Néon bleu',
            scientificName: 'Paracheirodon innesi',
            waterType: 'FRESH_SOFT',
            minTemperature: 20,
            maxTemperature: 26,
            categories: { create: { name: 'Characidés' } },
        },
    });

    // Second species, so that the species filter has something to hide.
    const guppy = await prisma.species.create({ data: { name: 'Guppy' } });

    // USER has an empty aquarium, to add, edit and delete an individual.
    await prisma.aquarium.create({
        data: {
            name: 'Bac de User',
            grossVolume: 120,
            netVolume: 100,
            owner: { connect: { email: 'user@example.test' } },
        },
    });

    // Keeper has two aquariums with the same name; only the first one is too hot.
    const tanks = [
        {
            individuals: [
                { name: 'Nemo', speciesId: neon.id },
                { name: 'Marin', speciesId: neon.id },
            ],
            temperature: 30,
            createdAt: '2026-01-01',
        },
        {
            individuals: [
                { name: 'Dory', speciesId: neon.id },
                { name: 'Bulle', speciesId: guppy.id },
            ],
            temperature: 24,
            createdAt: '2026-01-02',
        },
    ];
    for (const { individuals, temperature, createdAt } of tanks) {
        await prisma.aquarium.create({
            data: {
                name: 'Salon',
                grossVolume: 120,
                netVolume: 100,
                createdAt: new Date(createdAt),
                owner: { connect: { email: 'keeper@example.test' } },
                measurements: { create: { temperature } },
                species: { create: individuals },
            },
        });
    }
}

async function main(): Promise<void> {
    const connectionString = process.env.DATABASE_URL;
    const databasePath = connectionString?.replace(/^file:/, '');
    // This script deletes the database: never let it touch anything but e2e.db.
    if (
        !connectionString ||
        !databasePath ||
        basename(databasePath) !== E2E_DATABASE_FILE
    ) {
        throw new Error(
            `DATABASE_URL must point to ${E2E_DATABASE_FILE} (got "${connectionString ?? ''}"). ` +
                'Run the E2E tests with "npm run test:e2e".'
        );
    }

    // Rebuilt from the SQL migrations on every run, so the CHECK constraints exist too.
    createDatabaseFromMigrations(databasePath);

    const prisma = new PrismaClient({
        adapter: new PrismaBetterSqlite3({ url: connectionString }),
    });
    try {
        const password = await hash(E2E_PASSWORD, 10);
        for (const fixture of fixtures) {
            await prisma.user.create({
                data: { ...fixture, password, departement: 'Tests' },
            });
        }
        await seedFauna(prisma);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
