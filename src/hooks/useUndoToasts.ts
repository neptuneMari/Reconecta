import { useCallback, useState } from 'react';
import type { ContactAttempt, ContactRecord } from '../types/contact';

export interface RegisteredAttempt {
    id: number;
    attempt: ContactAttempt;
    previous?: ContactRecord;
}

export const useUndoToasts = () => {
    const [deletedClient, setDeletedClient] = useState<ContactRecord | null>(null);
    const [registered, setRegistered] = useState<RegisteredAttempt | null>(null);

    const showDeleted = (record: ContactRecord | null) => {
        setRegistered(null);
        setDeletedClient(record);
    };

    const showRegistered = (attempt: ContactAttempt, previous?: ContactRecord) => {
        setDeletedClient(null);
        setRegistered({ id: Date.now(), attempt, previous });
    };

    const closeDeleted = useCallback(() => setDeletedClient(null), []);
    const closeRegistered = useCallback(() => setRegistered(null), []);

    return { deletedClient, registered, showDeleted, showRegistered, closeDeleted, closeRegistered };
};
