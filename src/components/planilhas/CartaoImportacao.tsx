import { useRef, useState, type DragEvent } from 'react';
import { AlertTriangle, CheckCircle2, FileUp, Lightbulb, UploadCloud } from 'lucide-react';
import { countIssues, parseArquivoImportacao, type PreviaImportacao } from '../../services/planilha';
import type { Cliente } from '../../types/cliente';
import { sugerirEmail } from '../../utils/emailSugestao';
import { pluralize } from '../../utils/format';
import { Button } from '../ui/Button';
import { Card, CardHeader, IconTile } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { Dropzone, Summary, TableWrapper, Table, Actions, IconLine } from './CartaoImportacao.styles';
import { theme } from '../../styles/theme';

interface CartaoImportacaoProps {
    clientes: Cliente[];
    onConfirm: (preview: PreviaImportacao) => void;
}

export const CartaoImportacao = ({ clientes, onConfirm }: CartaoImportacaoProps) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<PreviaImportacao | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isReading, setIsReading] = useState(false);
    const [error, setError] = useState<string>();
    const [success, setSuccess] = useState<string>();

    const readFile = async (file?: File) => {
        if (!file) return;
        setError(undefined);
        setSuccess(undefined);

        if (!file.name.toLowerCase().endsWith('.xlsx')) {
            setError('Escolha um arquivo do Excel (.xlsx).');
            return;
        }

        setIsReading(true);
        try {
            setPreview(await parseArquivoImportacao(await file.arrayBuffer(), file.name, clientes));
        } catch {
            setError('Não foi possível ler esta planilha. Confira se o arquivo está no formato .xlsx.');
        } finally {
            setIsReading(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    };

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(false);
        void readFile(event.dataTransfer.files[0]);
    };

    const { duplicates, errors } = countIssues(preview?.issues ?? []);
    const emailFixes = (preview?.valid ?? []).flatMap(({ name, email }) => {
        const suggested = email ? sugerirEmail(email) : undefined;
        return suggested && email ? [{ name, email, suggested }] : [];
    });

    const applyEmailFixes = () =>
        setPreview(
            (current) =>
                current && {
                    ...current,
                    valid: current.valid.map((row) => ({
                        ...row,
                        email: (row.email && sugerirEmail(row.email)) || row.email,
                    })),
                },
        );

    return (
        <Card aria-labelledby="import-title">
            <CardHeader
                titleId="import-title"
                title="Importar clientes"
                subtitle="Os clientes entram como “Pendente”, prontos para contatar"
                icon={
                    <IconTile $tone="green">
                        <FileUp size={22} aria-hidden="true" />
                    </IconTile>
                }
            />

            {!preview && (
                <Dropzone
                    $active={isDragging}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                >
                    <UploadCloud size={36} aria-hidden="true" />
                    <strong>{isReading ? 'Lendo a planilha…' : 'Arraste sua planilha aqui'}</strong>
                    <span>ou clique para selecionar um arquivo .xlsx</span>
                    <input
                        ref={inputRef}
                        className="sr-only"
                        type="file"
                        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        onChange={({ target }) => void readFile(target.files?.[0])}
                    />
                </Dropzone>
            )}

            {error && (
                <Notice $tone="danger" role="alert">
                    <p>{error}</p>
                </Notice>
            )}
            {success && (
                <Notice $tone="success" role="status">
                    <p>{success}</p>
                </Notice>
            )}

            {preview && (
                <>
                    <p style={{ margin: 0 }}>
                        <strong>{preview.fileName}</strong> · {preview.totalRows} linhas com dados
                    </p>
                    <Summary>
                        <li>
                            <strong>{preview.valid.length}</strong>
                            <span>prontos para importar</span>
                        </li>
                        <li>
                            <strong>{duplicates}</strong>
                            <span>duplicados (ignorados)</span>
                        </li>
                        <li>
                            <strong>{errors}</strong>
                            <span>com erro (ignorados)</span>
                        </li>
                    </Summary>

                    {emailFixes.length > 0 && (
                        <>
                            <IconLine>
                                <Lightbulb
                                    size={16}
                                    style={{ color: theme.colors.warning }}
                                    aria-hidden="true"
                                />
                                {pluralize(emailFixes.length, 'e-mail parece', 'e-mails parecem')} ter erro de
                                digitação. Se não corrigir, a mensagem pode voltar.
                            </IconLine>
                            <TableWrapper>
                                <Table>
                                    <thead>
                                        <tr>
                                            <th scope="col">Nome</th>
                                            <th scope="col">Na planilha</th>
                                            <th scope="col">Sugestão</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {emailFixes.map(({ name, email, suggested }, index) => (
                                            <tr key={`${index}-${email}`}>
                                                <td>{name}</td>
                                                <td>{email}</td>
                                                <td>
                                                    <strong>{suggested}</strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </TableWrapper>
                            <Actions>
                                <Button $variant="secondary" onClick={applyEmailFixes}>
                                    Corrigir {pluralize(emailFixes.length, 'e-mail')}
                                </Button>
                            </Actions>
                        </>
                    )}

                    {preview.issues.length > 0 ? (
                        <>
                            <IconLine>
                                <AlertTriangle
                                    size={16}
                                    style={{ color: theme.colors.warning }}
                                    aria-hidden="true"
                                />
                                Linhas que não serão importadas:
                            </IconLine>
                            <TableWrapper>
                                <Table>
                                    <thead>
                                        <tr>
                                            <th scope="col">Linha</th>
                                            <th scope="col">Nome</th>
                                            <th scope="col">Telefone ou e-mail</th>
                                            <th scope="col">Problema</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {preview.issues.map(({ row, name, phone, type }) => (
                                            <tr key={`${row}-${type}`}>
                                                <td>{row}</td>
                                                <td>{name}</td>
                                                <td>{phone}</td>
                                                <td>{type}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </TableWrapper>
                        </>
                    ) : (
                        <IconLine>
                            <CheckCircle2
                                size={16}
                                style={{ color: theme.colors.success }}
                                aria-hidden="true"
                            />
                            Nenhum erro ou duplicado encontrado.
                        </IconLine>
                    )}

                    <Actions>
                        <Button $variant="ghost" onClick={() => setPreview(null)}>
                            Cancelar
                        </Button>
                        <Button
                            disabled={preview.valid.length === 0}
                            onClick={() => {
                                onConfirm(preview);
                                setSuccess(
                                    `${pluralize(preview.valid.length, 'cliente importado', 'clientes importados')} como “Pendente”.`,
                                );
                                setPreview(null);
                            }}
                        >
                            <FileUp size={18} aria-hidden="true" />
                            Importar {pluralize(preview.valid.length, 'cliente')}
                        </Button>
                    </Actions>
                </>
            )}
        </Card>
    );
};
