'use client';

import React from 'react';
import { Avatar } from '@mui/material';
import PetsTwoToneIcon from '@mui/icons-material/PetsTwoTone';

interface FaunaAvatarProps {
    src: string | null | undefined;
    alt: string;
    size: number;
}

export default function FaunaAvatar({ src, alt, size }: FaunaAvatarProps): React.JSX.Element {
    return (
        <Avatar
            src={src ?? undefined}
            alt={alt}
            variant="rounded"
            sx={{
                width: size,
                height: size,
                flexShrink: 0,
                borderRadius: 2,
                border: '1px solid rgba(0, 0, 0, 0.1)',
                backgroundColor: 'card.backgroundInput',
                color: 'card.colorText',
            }}
        >
            <PetsTwoToneIcon />
        </Avatar>
    );
}
