import type { ComponentProps } from 'react';
import { Search } from 'lucide-react';
import { TextField } from './TextField';
export function SearchField(props: Omit<ComponentProps<typeof TextField>, 'type' | 'icon'>) {
    return <TextField {...props} type="search" icon={<Search size={18} />} />;
}
