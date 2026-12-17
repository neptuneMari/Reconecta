import { Toaster } from 'sonner';
import { useTema } from '../../styles/aparencia';

export function FeedbackToaster() {
    const [tema] = useTema();
    return (
        <Toaster
            position="bottom-right"
            theme={tema === 'escuro' ? 'dark' : 'light'}
            richColors
            closeButton
            toastOptions={{
                style: {
                    fontFamily: 'inherit',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,.10)',
                },
            }}
        />
    );
}
