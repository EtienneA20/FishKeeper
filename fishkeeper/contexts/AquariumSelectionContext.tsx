'use client';

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { useSession } from 'next-auth/react';
import { getMyAquariums } from '@/actions/aquarium.controller';
import {
    resolveSelectedAquariumId,
    type AquariumSelectionOption,
} from '@/lib/aquarium-selection';

type AquariumOption = AquariumSelectionOption;

interface AquariumSelectionState {
    aquariums: AquariumOption[];
    selectedAquariumId: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    error: string | null;
    selectAquarium: (id: string) => void;
    refreshAquariums: () => Promise<void>;
}

const AquariumSelectionContext =
    createContext<AquariumSelectionState | undefined>(undefined);

function getStorageKey(userId: string): string {
    return `fishkeeper:selected-aquarium:${userId}`;
}

export function AquariumSelectionProvider({
    children,
}: {
    children: React.ReactNode;
}): React.JSX.Element {
    const { data: session, status } = useSession();
    const userId = session?.user?.id;
    const [aquariums, setAquariums] = useState<AquariumOption[]>([]);
    const [selectedAquariumId, setSelectedAquariumId] = useState<string | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(status === 'loading');
    const [error, setError] = useState<string | null>(null);

    const refreshAquariums = useCallback(async (): Promise<void> => {
        if (status !== 'authenticated' || !userId) {
            setAquariums([]);
            setSelectedAquariumId(null);
            setIsLoading(false);
            if (status === 'authenticated') {
                setError('Impossible de vérifier le compte connecté.');
            }
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const availableAquariums = await getMyAquariums();
            const storageKey = getStorageKey(userId);
            const selectedId = resolveSelectedAquariumId(
                availableAquariums,
                window.localStorage.getItem(storageKey)
            );

            setAquariums(availableAquariums);
            setSelectedAquariumId(selectedId);

            if (selectedId) {
                window.localStorage.setItem(storageKey, selectedId);
            } else {
                window.localStorage.removeItem(storageKey);
            }
        } catch (cause) {
            setAquariums([]);
            setSelectedAquariumId(null);
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'Impossible de charger vos aquariums.'
            );
        } finally {
            setIsLoading(false);
        }
    }, [status, userId]);

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            if (status === 'authenticated') {
                void refreshAquariums();
                return;
            }

            setAquariums([]);
            setSelectedAquariumId(null);
            setError(null);
            setIsLoading(status === 'loading');
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, [refreshAquariums, status]);

    const selectAquarium = useCallback(
        (id: string): void => {
            if (!aquariums.some((aquarium) => aquarium.id === id)) {
                throw new Error('Cet aquarium ne fait pas partie de votre compte.');
            }

            if (!userId) {
                throw new Error('Vous devez être connecté pour choisir un aquarium.');
            }

            window.localStorage.setItem(getStorageKey(userId), id);
            setSelectedAquariumId(id);
        },
        [aquariums, userId]
    );

    const value = useMemo(
        () => ({
            aquariums,
            selectedAquariumId,
            isLoading,
            isAuthenticated: status === 'authenticated',
            error,
            selectAquarium,
            refreshAquariums,
        }),
        [
            aquariums,
            selectedAquariumId,
            isLoading,
            status,
            error,
            selectAquarium,
            refreshAquariums,
        ]
    );

    return (
        <AquariumSelectionContext.Provider value={value}>
            {children}
        </AquariumSelectionContext.Provider>
    );
}

export function useAquariumSelection(): AquariumSelectionState {
    const context = useContext(AquariumSelectionContext);

    if (!context) {
        throw new Error(
            'useAquariumSelection must be used within AquariumSelectionProvider.'
        );
    }

    return context;
}
