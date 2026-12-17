import type { ComponentProps } from 'react';
import { TextField } from './TextField';

/** Native calendar: retains browser keyboard and locale support. */
export function DateField(props: Omit<ComponentProps<typeof TextField>, 'type'>) {
    return <TextField {...props} type="date" />;
}
