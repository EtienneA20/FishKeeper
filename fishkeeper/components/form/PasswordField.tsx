'use client';

import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { Eye, EyeClosed } from 'lucide-react';
import { useState } from 'react';

type PasswordFieldProps = Omit<TextFieldProps, 'type'>;

/** Champ mot de passe avec un bouton pour afficher ou masquer la saisie. */
export default function PasswordField({
    disabled,
    slotProps,
    ...props
}: PasswordFieldProps): React.JSX.Element {
    const [isShowingPassword, setIsShowingPassword] = useState(false);

    const handleTogglePassword = (): void => {
        setIsShowingPassword((previous) => !previous);
    };

    return (
        <TextField
            {...props}
            type={isShowingPassword ? 'text' : 'password'}
            disabled={disabled}
            slotProps={{
                ...slotProps,
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton
                                type="button"
                                onClick={handleTogglePassword}
                                aria-label={
                                    isShowingPassword
                                        ? 'Masquer le mot de passe'
                                        : 'Afficher le mot de passe'
                                }
                                edge="end"
                                disabled={disabled}
                            >
                                {isShowingPassword ? <EyeClosed /> : <Eye />}
                            </IconButton>
                        </InputAdornment>
                    ),
                },
            }}
        />
    );
}
