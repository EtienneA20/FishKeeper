import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { EROLE } from '@/constants/enum/role.enum';
import { EWaterType } from '@/constants/enum/water-type.enum';
import type { IAquariumDto } from '@/interface/dto/aquarium.dto';
import prisma from '@/lib/db';
import {
    createTestAquarium,
    createTestUser,
    resetDatabase,
} from '../helpers/factories';

const mocks = vi.hoisted(() => ({ getServerSession: vi.fn() }));
vi.mock('next-auth', () => ({ getServerSession: mocks.getServerSession }));
vi.mock('@/auth', () => ({ authOptions: {} }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

import {
    createAquarium,
    deleteAquarium,
    getMyAquariums,
    updateAquarium,
} from '@/actions/aquarium.controller';

const NOT_AUTHENTICATED =
    'Vous devez être connecté pour effectuer cette action.';

function signInAs(user: { id: string; role: string } | null): void {
    mocks.getServerSession.mockResolvedValue(
        user ? { user: { id: user.id, role: user.role } } : null
    );
}

function aquariumForm(overrides: Partial<IAquariumDto> = {}): IAquariumDto {
    return {
        name: 'Bac salon',
        grossVolume: 120,
        waterType: EWaterType.FRESH_SOFT,
        ...overrides,
    };
}

let user: { id: string; role: string };
let otherUser: { id: string; role: string };

beforeEach(async () => {
    await resetDatabase();
    user = await createTestUser({ role: EROLE.USER });
    otherUser = await createTestUser({ role: EROLE.USER });
    signInAs(user);
});

describe('getMyAquariums', () => {
    it('returns only the signed-in user aquariums with card details', async () => {
        await createTestAquarium(user.id, { name: 'Mon bac' });
        await createTestAquarium(otherUser.id, { name: 'Bac privé' });

        await expect(getMyAquariums()).resolves.toMatchObject([
            {
                name: 'Mon bac',
                grossVolume: 120,
                netVolume: 100,
                waterType: EWaterType.FRESH_SOFT,
            },
        ]);
    });

    it('requires a signed-in user', async () => {
        signInAs(null);
        await expect(getMyAquariums()).rejects.toThrow(NOT_AUTHENTICATED);
    });
});

describe('createAquarium', () => {
    it('creates an aquarium for the signed-in user and uses database defaults', async () => {
        const result = await createAquarium(
            aquariumForm({
                name: '  Nouveau bac  ',
                biotope: ' ',
                imageURL: 'https://example.test/aquarium.jpg',
                length: 120,
                width: 40,
                height: 50,
            })
        );

        expect(result).toEqual({ ok: true });
        await expect(
            prisma.aquarium.findFirstOrThrow({
                where: { ownerId: user.id },
            })
        ).resolves.toMatchObject({
            name: 'Nouveau bac',
            grossVolume: 120,
            netVolume: 120,
            waterType: EWaterType.FRESH_SOFT,
            biotope: null,
            imageURL: 'https://example.test/aquarium.jpg',
            dimension: '{"length":120,"width":40,"height":50}',
        });
    });

    describe('updateAquarium and deleteAquarium', () => {
        it('updates only the owner aquarium and recalculates net volume', async () => {
            const aquarium = await createTestAquarium(user.id, {
                netVolume: 100,
            });

            expect(
                await updateAquarium(
                    aquarium.id,
                    aquariumForm({
                        name: 'Bac modifié',
                        grossVolume: 90,
                        length: 90,
                        width: 30,
                        height: 40,
                    })
                )
            ).toEqual({ ok: true });

            await expect(
                prisma.aquarium.findUniqueOrThrow({
                    where: { id: aquarium.id },
                })
            ).resolves.toMatchObject({
                name: 'Bac modifié',
                grossVolume: 90,
                netVolume: 90,
                dimension: '{"length":90,"width":30,"height":40}',
            });

            const otherAquarium = await createTestAquarium(otherUser.id);
            await expect(
                updateAquarium(otherAquarium.id, aquariumForm())
            ).resolves.toEqual({
                ok: false,
                error: EERROR_MESSAGE.AQUARIUM_NOT_FOUND,
            });
        });

        it('deletes only an aquarium belonging to the signed-in user', async () => {
            const ownedAquarium = await createTestAquarium(user.id);
            const otherAquarium = await createTestAquarium(otherUser.id);

            await expect(deleteAquarium(ownedAquarium.id)).resolves.toEqual({
                ok: true,
            });
            await expect(deleteAquarium(otherAquarium.id)).resolves.toEqual({
                ok: false,
                error: EERROR_MESSAGE.AQUARIUM_NOT_FOUND,
            });
            expect(await prisma.aquarium.count()).toBe(1);
        });
    });

    it('does not accept an owner id supplied by the client', async () => {
        const dtoWithUntrustedOwner = {
            ...aquariumForm(),
            ownerId: otherUser.id,
        };
        const result = await createAquarium(dtoWithUntrustedOwner);

        expect(result).toEqual({ ok: true });
        await expect(prisma.aquarium.findFirstOrThrow()).resolves.toMatchObject(
            { ownerId: user.id }
        );
    });

    it('requires all dimensions together and leaves the database unchanged', async () => {
        const result = await createAquarium(aquariumForm({ length: 120 }));

        expect(result).toEqual({
            ok: false,
            error: EERROR_MESSAGE.AQUARIUM_DIMENSIONS_INCOMPLETE,
        });
        expect(await prisma.aquarium.count()).toBe(0);
    });

    it('rejects an invalid image URL', async () => {
        const result = await createAquarium(
            aquariumForm({ imageURL: 'not a URL' })
        );

        expect(result).toEqual({
            ok: false,
            error: expect.stringContaining(EERROR_MESSAGE.IMAGE_URL_INVALID),
        });
        expect(await prisma.aquarium.count()).toBe(0);
    });

    it('requires a signed-in user', async () => {
        signInAs(null);
        await expect(createAquarium(aquariumForm())).rejects.toThrow(
            NOT_AUTHENTICATED
        );
    });
});
