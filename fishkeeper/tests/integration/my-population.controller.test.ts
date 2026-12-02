import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { EROLE } from '@/constants/enum/role.enum';
import type { Prisma } from '@/generated/prisma/client';
import prisma from '@/lib/db';
import {
    createTestAquarium,
    createTestCategory,
    createTestSpecies,
    createTestUser,
    resetDatabase,
} from '../helpers/factories';

const mocks = vi.hoisted(() => ({ getServerSession: vi.fn() }));
vi.mock('next-auth', () => ({ getServerSession: mocks.getServerSession }));
vi.mock('@/auth', () => ({ authOptions: {} }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));

import {
    createMyPopulation,
    deleteMyPopulation,
    getMyPopulations,
    updateMyPopulation,
} from '@/actions/population.controller';

const NOT_AUTHENTICATED =
    'Vous devez être connecté pour effectuer cette action.';

const failure = (error: string) => ({ ok: false, error });

function signInAs(account: { id: string; role: string } | null): void {
    mocks.getServerSession.mockResolvedValue(
        account ? { user: { id: account.id, role: account.role } } : null
    );
}

let alice: Prisma.UserModel;
let bob: Prisma.UserModel;
let aliceTank: Prisma.AquariumModel;
let bobTank: Prisma.AquariumModel;
let neon: Prisma.SpeciesModel;
let alicePopulation: Prisma.AquariumPopulationModel;
let bobPopulation: Prisma.AquariumPopulationModel;

beforeEach(async () => {
    await resetDatabase();
    alice = await createTestUser({ name: 'Alice' });
    bob = await createTestUser({ name: 'Bob' });
    aliceTank = await createTestAquarium(alice.id);
    bobTank = await createTestAquarium(bob.id);
    const category = await createTestCategory();
    neon = await createTestSpecies(category.id, {
        name: 'Néon',
        waterType: 'FRESH_SOFT',
        minTemperature: 20,
        maxTemperature: 26,
    });
    alicePopulation = await prisma.aquariumPopulation.create({
        data: { aquariumId: aliceTank.id, speciesId: neon.id, name: 'Nemo' },
    });
    bobPopulation = await prisma.aquariumPopulation.create({
        data: { aquariumId: bobTank.id, speciesId: neon.id, name: 'Dory' },
    });
    signInAs(alice);
});

describe('access control', () => {
    const form = () => ({ aquariumId: aliceTank.id, speciesId: neon.id });

    it.each([
        ['getMyPopulations', () => getMyPopulations()],
        ['createMyPopulation', () => createMyPopulation(form())],
        [
            'updateMyPopulation',
            () => updateMyPopulation(alicePopulation.id, form()),
        ],
        ['deleteMyPopulation', () => deleteMyPopulation(alicePopulation.id)],
    ])('%s requires a signed-in user', async (_name, action) => {
        signInAs(null);
        await expect(action()).rejects.toThrow(NOT_AUTHENTICATED);
    });

    it.each([EROLE.USER, EROLE.ADMIN])(
        'a %s cannot reach the individuals of someone else',
        async (role) => {
            await prisma.user.update({ where: { id: alice.id }, data: { role } });

            expect((await getMyPopulations()).map(({ name }) => name)).toEqual([
                'Nemo',
            ]);
            await expect(
                updateMyPopulation(bobPopulation.id, form())
            ).resolves.toEqual(failure(EERROR_MESSAGE.POPULATION_NOT_FOUND));
            await expect(
                deleteMyPopulation(bobPopulation.id)
            ).resolves.toEqual(failure(EERROR_MESSAGE.POPULATION_NOT_FOUND));
            await expect(
                prisma.aquariumPopulation.findUnique({
                    where: { id: bobPopulation.id },
                })
            ).resolves.toEqual(bobPopulation);
        }
    );

    it("refuses to add or move an individual to someone else's aquarium", async () => {
        const toBob = { aquariumId: bobTank.id, speciesId: neon.id };
        const refused = failure(EERROR_MESSAGE.POPULATION_AQUARIUM_INVALID);

        await expect(createMyPopulation(toBob)).resolves.toEqual(refused);
        await expect(
            updateMyPopulation(alicePopulation.id, toBob)
        ).resolves.toEqual(refused);
        expect(
            await prisma.aquariumPopulation.count({
                where: { aquariumId: bobTank.id },
            })
        ).toBe(1);
    });
});

describe('own individuals', () => {
    it('creates, updates and deletes an individual', async () => {
        const form = { aquariumId: aliceTank.id, speciesId: neon.id };
        expect(
            await createMyPopulation({ ...form, name: ' Bubulle ' })
        ).toEqual({ ok: true });
        const created = await prisma.aquariumPopulation.findFirstOrThrow({
            where: { aquariumId: aliceTank.id, name: 'Bubulle' },
        });

        expect(
            await updateMyPopulation(created.id, { ...form, size: 3.5 })
        ).toEqual({ ok: true });
        await expect(
            prisma.aquariumPopulation.findUnique({ where: { id: created.id } })
        ).resolves.toMatchObject({ name: null, size: 3.5 });

        expect(await deleteMyPopulation(created.id)).toEqual({ ok: true });
        expect(await getMyPopulations()).toHaveLength(1);
    });

    it('checks compatibility against the latest measurement of the tank', async () => {
        await prisma.waterMeasurement.createMany({
            data: [
                {
                    aquariumId: aliceTank.id,
                    temperature: 30,
                    measuredAt: new Date('2026-02-01'),
                },
                {
                    aquariumId: aliceTank.id,
                    temperature: 24,
                    measuredAt: new Date('2026-01-01'),
                },
                {
                    aquariumId: bobTank.id,
                    temperature: 24,
                    measuredAt: new Date('2026-03-01'),
                },
            ],
        });

        const [population] = await getMyPopulations();
        expect(population.compatibility).toMatchObject({
            status: 'INCOMPATIBLE',
            issues: ['Température : 30 °C (besoin : 20 – 26 °C)'],
        });
    });
});
