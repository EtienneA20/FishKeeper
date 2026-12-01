import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';

import { authOptions } from '@/auth';
import { getMyAquariums } from '@/actions/aquarium.controller';
import AquariumsPageClient from './AquariumsPageClient';

export default async function AquariumsPage(): Promise<React.JSX.Element> {
    const session = await getServerSession(authOptions);
    if (!session) {
        redirect('/login');
    }

    const aquariums = await getMyAquariums();

    return <AquariumsPageClient aquariums={aquariums} />;
}
