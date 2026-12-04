import { useState } from 'react';
import { Download, ShieldCheck, Trash2 } from 'lucide-react';
import { storageKey } from '../../services/storageNames';
import { formatDateTime, pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { Text, Actions } from './PainelDados.styles';

interface PainelDadosProps {
    total: number;
    onClear: () => void;
    onBackup: () => Promise<void>;
}

const BACKUP_KEY = storageKey('last-backup');
const BACKUP_INTERVAL = 30 * 24 * 60 * 60 * 1000;

export const PainelDados = ({ total, onClear, onBackup }: PainelDadosProps) => {
    const [isConfirming, setIsConfirming] = useState(false);
    const [backupError, setBackupError] = useState('');
    const [now] = useState(() => Date.now());
    const [lastBackup, setLastBackup] = useState(() => {
        try {
            return localStorage.getItem(BACKUP_KEY);
        } catch {
            return null;
        }
    });
    const backupTime = lastBackup ? Date.parse(lastBackup) : 0;
    const backupDue = !backupTime || now - backupTime >= BACKUP_INTERVAL;

    const handleBackup = async () => {
        setBackupError('');
        try {
            await onBackup();
            const date = new Date().toISOString();
            localStorage.setItem(BACKUP_KEY, date);
            setLastBackup(date);
        } catch {
            setBackupError('Não foi possível gerar a cópia. Tente novamente.');
        }
    };

    const handleClear = () => {
        onClear();
        setIsConfirming(false);
        try {
            localStorage.removeItem(BACKUP_KEY);
            setLastBackup(null);
        } catch {
            setBackupError('Os dados foram apagados, mas não foi possível limpar o lembrete da cópia.');
        }
    };

    return (
        <Card aria-labelledby="data-title">
            <CardHeader
                titleId="data-title"
                title="Privacidade"
                subtitle="Dados guardados neste navegador"
                icon={
                    <IconTile $tone="dark">
                        <ShieldCheck size={22} aria-hidden="true" />
                    </IconTile>
                }
            />
            <Text>
                Os dados dos clientes ficam guardados neste navegador. Em um computador compartilhado,
                apague-os ao terminar.
            </Text>

            <Text>
                Última cópia: {lastBackup ? formatDateTime(lastBackup) : 'nenhuma registrada'}.
                {backupDue ? ' Recomendamos salvar uma cópia agora.' : ''}
            </Text>
            {backupDue && (
                <Notice $tone="warning">
                    <p>Já faz 30 dias ou mais desde a última cópia de segurança.</p>
                </Notice>
            )}
            {backupError && (
                <Notice $tone="danger" role="alert">
                    <p>{backupError}</p>
                </Notice>
            )}
            <Actions>
                <Button $variant="secondary" onClick={() => void handleBackup()} disabled={total === 0}>
                    <Download size={18} aria-hidden="true" />
                    Baixar cópia de segurança
                </Button>
            </Actions>

            {isConfirming ? (
                <>
                    <Notice $tone="danger" role="alert">
                        <p>
                            Apagar {pluralize(total, 'cliente')} deste navegador? A planilha será desconectada
                            antes, e o arquivo do Excel não será alterado.
                        </p>
                    </Notice>
                    <Actions>
                        <Button $variant="ghost" onClick={() => setIsConfirming(false)}>
                            Cancelar
                        </Button>
                        <Button onClick={handleClear}>
                            <Trash2 size={18} aria-hidden="true" />
                            Sim, apagar
                        </Button>
                    </Actions>
                </>
            ) : (
                <Button $variant="secondary" onClick={() => setIsConfirming(true)} disabled={total === 0}>
                    <Trash2 size={18} aria-hidden="true" />
                    Limpar dados deste computador
                </Button>
            )}
        </Card>
    );
};
