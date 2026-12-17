import { useRef, useState } from 'react';
import { ArchiveRestore, Download, FileJson, ShieldCheck, Trash2 } from 'lucide-react';
import { gravarItem, lerItem } from '../../services/armazenamento';
import {
    baixarCopia,
    CopiaInvalida,
    lerCopia,
    restaurarCopia,
    type CopiaSeguranca,
} from '../../services/copiaSeguranca';
import type { Cliente } from '../../types/cliente';
import { storageKey } from '../../services/storageNames';
import { formatDateTime, pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { Text, Actions } from './PainelDados.styles';

interface PainelDadosProps {
    clientes: Cliente[];
    isReady: boolean;
    onClear: () => Promise<boolean>;
    onBackup: () => Promise<void>;
}

const BACKUP_KEY = storageKey('last-backup');
const BACKUP_INTERVAL = 30 * 24 * 60 * 60 * 1000;

export const PainelDados = ({ clientes, isReady, onClear, onBackup }: PainelDadosProps) => {
    const total = clientes.length;
    const [isConfirming, setIsConfirming] = useState(false);
    const [copiaLida, setCopiaLida] = useState<CopiaSeguranca>();
    const [apagando, setApagando] = useState(false);
    const [restaurando, setRestaurando] = useState(false);
    const arquivoRef = useRef<HTMLInputElement>(null);
    const [backupError, setBackupError] = useState('');
    const [now] = useState(() => Date.now());
    const [lastBackup, setLastBackup] = useState(() => lerItem(BACKUP_KEY));
    const backupTime = lastBackup ? Date.parse(lastBackup) : 0;
    const backupDue = !backupTime || now - backupTime >= BACKUP_INTERVAL;

    const registrarCopia = () => {
        const date = new Date().toISOString();
        gravarItem(BACKUP_KEY, date);
        setLastBackup(date);
    };

    const handleBackup = async () => {
        setBackupError('');
        try {
            await onBackup();
        } catch {
            setBackupError('Não foi possível gerar a planilha do Excel. Tente novamente.');
            return;
        }
        registrarCopia();
    };

    const handleCopiaCompleta = () => {
        setBackupError('');
        try {
            baixarCopia(clientes);
        } catch {
            setBackupError('Não foi possível gerar o arquivo da cópia completa. Tente novamente.');
            return;
        }
        registrarCopia();
    };

    const escolherCopia = async (arquivo?: File) => {
        setBackupError('');
        setCopiaLida(undefined);
        if (!arquivo) return;
        try {
            setCopiaLida(lerCopia(await arquivo.text()));
        } catch (error) {
            setBackupError(
                error instanceof CopiaInvalida
                    ? error.message
                    : 'Não foi possível abrir esse arquivo. Escolha de novo a cópia salva no computador.',
            );
        }
    };

    const restaurar = async () => {
        if (!copiaLida || !isReady || apagando || restaurando) return;
        setRestaurando(true);
        try {
            baixarCopia(clientes);
            await restaurarCopia(copiaLida);
        } catch {
            setRestaurando(false);
            setBackupError('Não foi possível restaurar a cópia. Tente de novo ou recarregue a página.');
        }
    };

    const handleClear = async () => {
        setApagando(true);
        setBackupError('');
        try {
            if (!(await onClear())) {
                setBackupError('Não foi possível apagar os clientes. Tente novamente.');
                return;
            }
        } catch {
            setBackupError(
                'Não foi possível concluir a limpeza. Verifique os dados antes de tentar novamente.',
            );
            return;
        } finally {
            setApagando(false);
        }
        setIsConfirming(false);
        if (gravarItem(BACKUP_KEY, null)) setLastBackup(null);
        else setBackupError('Os dados foram apagados, mas não foi possível limpar o lembrete da cópia.');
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
                Os dados dos clientes ficam guardados só neste navegador: nada é enviado para servidores do
                Reconecta. Em um computador compartilhado, crie uma senha em “Segurança” ou apague os dados ao
                terminar.
            </Text>
            <Text>
                <strong>LGPD:</strong> use os dados só para retomar o contato com quem já foi seu cliente.
                Quem pedir para sair é marcado como “Não deseja contato” e não recebe mais mensagens; quem
                pedir a exclusão pode ser excluído na ficha do cliente.
            </Text>

            <Text>
                Última cópia: {lastBackup ? formatDateTime(lastBackup) : 'nenhuma registrada'}.
                {backupDue ? ' Recomendamos salvar uma cópia agora.' : ''}
            </Text>
            {!isReady && (
                <Notice $tone="warning">
                    <p>Aguarde a leitura dos clientes antes de exportar, restaurar ou apagar dados.</p>
                </Notice>
            )}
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
                <Button
                    $variant="secondary"
                    onClick={handleCopiaCompleta}
                    disabled={!isReady || restaurando || apagando}
                >
                    <FileJson size={18} aria-hidden="true" />
                    Cópia completa (clientes e configurações)
                </Button>
                <Button
                    $variant="secondary"
                    onClick={() => void handleBackup()}
                    disabled={!isReady || total === 0 || restaurando || apagando}
                >
                    <Download size={18} aria-hidden="true" />
                    Só os clientes, em Excel
                </Button>
                <Button
                    $variant="ghost"
                    disabled={!isReady || restaurando || apagando}
                    onClick={() => arquivoRef.current?.click()}
                >
                    <ArchiveRestore size={18} aria-hidden="true" />
                    Restaurar uma cópia
                </Button>
                <input
                    ref={arquivoRef}
                    type="file"
                    accept="application/json,.json"
                    hidden
                    onChange={({ target }) => {
                        void escolherCopia(target.files?.[0]);
                        target.value = '';
                    }}
                />
            </Actions>
            {copiaLida && (
                <>
                    <Notice $tone="warning" role="alert">
                        <p>
                            A cópia{copiaLida.geradaEm ? ` de ${formatDateTime(copiaLida.geradaEm)}` : ''} tem{' '}
                            {pluralize(copiaLida.clientes.length, 'cliente')}. Restaurar troca os{' '}
                            {pluralize(total, 'cliente')} e as configurações deste navegador pelos da cópia. A
                            senha de acesso, se houver, continua a mesma. Uma cópia dos dados atuais será
                            gerada antes da restauração.
                        </p>
                    </Notice>
                    <Actions>
                        <Button
                            $variant="ghost"
                            onClick={() => setCopiaLida(undefined)}
                            disabled={!isReady || restaurando || apagando}
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => void restaurar()}
                            disabled={!isReady || restaurando || apagando}
                        >
                            <ArchiveRestore size={18} aria-hidden="true" />
                            {restaurando ? 'Restaurando…' : 'Sim, restaurar'}
                        </Button>
                    </Actions>
                </>
            )}

            {isConfirming ? (
                <>
                    <Notice $tone="danger" role="alert">
                        <p>
                            Apagar {pluralize(total, 'cliente')} deste navegador? A planilha será desconectada
                            antes, e o arquivo do Excel não será alterado.
                        </p>
                    </Notice>
                    <Actions>
                        <Button $variant="ghost" onClick={() => setIsConfirming(false)} disabled={apagando}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => void handleClear()}
                            disabled={!isReady || apagando || restaurando}
                        >
                            <Trash2 size={18} aria-hidden="true" />
                            {apagando ? 'Apagando…' : 'Sim, apagar'}
                        </Button>
                    </Actions>
                </>
            ) : (
                <Button
                    $variant="secondary"
                    onClick={() => setIsConfirming(true)}
                    disabled={!isReady || total === 0 || restaurando || apagando}
                >
                    <Trash2 size={18} aria-hidden="true" />
                    Limpar dados deste computador
                </Button>
            )}
        </Card>
    );
};
