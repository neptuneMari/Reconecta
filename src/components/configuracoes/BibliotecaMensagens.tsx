import { useState, useRef } from 'react';
import { Copy, Star, MessageCircle, Mail, Plus } from 'lucide-react';
import styled from 'styled-components';
import { MESSAGE_LIBRARY_STORAGE_KEY } from '../../services/storageNames';
import { useStoredState } from '../../hooks/useStoredState';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';
import { FieldGroup, Textarea, Preview, FormActions } from './formStyles';
import { useConfiguracoes } from '../../context/useConfiguracoes';
import { buildTemplateVars, renderTemplate } from '../../utils/template';
import { SeletorVariaveis } from './SeletorVariaveis';
import { type ModeloVenngo } from './modelosVenngo';
import { parseBiblioteca } from './bibliotecaStorage';
const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(180px, 1fr) minmax(0, 2fr);
    gap: 16px;
    @media (max-width: 850px) {
        grid-template-columns: 1fr;
    }
`;
const Stack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
`;
const Row = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
`;
const Tile = styled.div<{ $active: boolean }>`
    display: flex;
    align-items: center;
    gap: 6px;
    border: 1px solid ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
    border-radius: 12px;
    padding: 8px;
    background: ${({ theme }) => theme.colors.surface};
`;
const Choice = styled.button`
    flex: 1;
    min-width: 0;
    text-align: left;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 6px;
`;
export function BibliotecaMensagens() {
    const { configuracoes } = useConfiguracoes();
    const editor = useRef<HTMLTextAreaElement>(null);
    const [especialista, setEspecialista] = useState('');
    const [items, setItems] = useStoredState(MESSAGE_LIBRARY_STORAGE_KEY, parseBiblioteca);
    const [draft, setDraft] = useState<ModeloVenngo>(items[0]);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('Todos');
    const [nome, setNome] = useState('');
    const [feedback, setFeedback] = useState('');
    const visible = items.filter(
        (x) =>
            (filter === 'Todos' || (filter === 'Favoritos' ? x.favorite : x.channel === filter)) &&
            `${x.name} ${x.body}`.toLowerCase().includes(query.toLowerCase()),
    );
    const cliente = nome.trim() || 'Maria Souza';
    const base = buildTemplateVars(configuracoes.company, cliente);
    const vars = {
        ...base,
        primeiro_nome: cliente.split(/\s+/)[0],
        atendente: base.remetente,
        razao_social: base.razaoSocial,
        telefone_empresa: base.telefone,
        especialista: especialista.trim() || '{especialista}',
    };
    const preview = renderTemplate(draft.body, vars);
    const assunto = renderTemplate(draft.subject ?? '', vars);
    const unresolved = /\{\w+\}/.test(preview + ' ' + assunto);
    const insert = (key: string) => {
        const el = editor.current;
        const start = el?.selectionStart ?? draft.body.length;
        const end = el?.selectionEnd ?? start;
        setDraft({ ...draft, body: draft.body.slice(0, start) + key + draft.body.slice(end) });
        requestAnimationFrame(() => {
            el?.focus();
            el?.setSelectionRange(start + key.length, start + key.length);
        });
    };
    const save = () => {
        if (!draft.name.trim() || !draft.body.trim()) {
            setFeedback('Preencha nome e mensagem.');
            return;
        }
        setItems((old) =>
            old.some((x) => x.id === draft.id)
                ? old.map((x) => (x.id === draft.id ? { ...draft, favorite: x.favorite } : x))
                : [...old, draft],
        );
        setFeedback('Modelo salvo.');
    };
    return (
        <Stack>
            <p>
                Modelos de relacionamento · personalize, revise e copie para contatos autorizados. Nenhuma
                mensagem é enviada automaticamente.
            </p>
            <Row>
                {['Todos', 'WhatsApp', 'E-mail', 'Favoritos'].map((x) => (
                    <Button
                        key={x}
                        $variant={filter === x ? 'secondary' : 'ghost'}
                        aria-pressed={filter === x}
                        onClick={() => setFilter(x)}
                    >
                        {x}
                    </Button>
                ))}
                <Button
                    onClick={() => {
                        setDraft({
                            id: crypto.randomUUID(),
                            name: 'Novo modelo',
                            channel: filter === 'E-mail' ? 'E-mail' : 'WhatsApp',
                            body: '',
                        });
                        setFeedback('');
                    }}
                >
                    <Plus size={16} /> Novo modelo
                </Button>
            </Row>
            <TextField label="Pesquisar modelos" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Layout>
                <Stack>
                    {visible.map((x) => (
                        <Tile key={x.id} $active={draft.id === x.id}>
                            <Choice
                                onClick={() => {
                                    setDraft({ ...x });
                                    setFeedback('');
                                }}
                            >
                                <span
                                    style={{
                                        color: x.channel === 'WhatsApp' ? '#16a34a' : '#8b5cf6',
                                        display: 'flex',
                                        gap: 6,
                                        alignItems: 'center',
                                    }}
                                >
                                    {x.channel === 'WhatsApp' ? (
                                        <MessageCircle size={16} />
                                    ) : (
                                        <Mail size={16} />
                                    )}{' '}
                                    {x.channel}
                                </span>
                                <strong>{x.name}</strong>
                            </Choice>
                            <Button
                                $variant="ghost"
                                aria-label={x.favorite ? 'Remover favorito' : 'Favoritar'}
                                aria-pressed={!!x.favorite}
                                onClick={() =>
                                    setItems((old) =>
                                        old.map((t) => (t.id === x.id ? { ...t, favorite: !t.favorite } : t)),
                                    )
                                }
                            >
                                <Star
                                    size={17}
                                    color={x.favorite ? '#d97706' : undefined}
                                    fill={x.favorite ? '#d97706' : 'none'}
                                />
                            </Button>
                        </Tile>
                    ))}
                    {!visible.length && <p>Nenhum modelo encontrado.</p>}
                </Stack>
                <Stack>
                    <TextField
                        label="Nome do modelo"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    />
                    <Row>
                        {(['WhatsApp', 'E-mail'] as const).map((channel) => (
                            <Button
                                key={channel}
                                $variant={draft.channel === channel ? 'secondary' : 'ghost'}
                                aria-pressed={draft.channel === channel}
                                onClick={() => setDraft({ ...draft, channel })}
                            >
                                {channel}
                            </Button>
                        ))}
                    </Row>
                    {draft.channel === 'E-mail' && (
                        <TextField
                            label="Assunto"
                            value={draft.subject ?? ''}
                            onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                        />
                    )}
                    <FieldGroup>
                        <label htmlFor="venngo-body">Mensagem</label>
                        <SeletorVariaveis onInsert={insert} />
                        <Textarea
                            ref={editor}
                            id="venngo-body"
                            style={{ minHeight: 220 }}
                            value={draft.body}
                            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                        />
                    </FieldGroup>
                    <TextField
                        label="Nome do cliente para prévia e cópia"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                    />
                    <TextField
                        label="Especialista (opcional)"
                        value={especialista}
                        onChange={(e) => setEspecialista(e.target.value)}
                    />
                    <p>
                        Empresa e remetente: {configuracoes.company.name} · {base.remetente}. Altere em
                        Configurações → Empresa.
                    </p>
                    {unresolved && <p>Preencha as variáveis pendentes antes de copiar.</p>}
                    <Preview>
                        {draft.channel === 'E-mail' && draft.subject && (
                            <strong>
                                {assunto}
                                {'\n\n'}
                            </strong>
                        )}
                        {preview}
                    </Preview>
                    <FormActions>
                        <Button
                            $variant="secondary"
                            disabled={!nome.trim() || !draft.body.trim() || unresolved}
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(preview);
                                    setFeedback('Mensagem copiada.');
                                } catch {
                                    setFeedback('Não foi possível copiar. Selecione o texto da prévia.');
                                }
                            }}
                        >
                            <Copy size={16} /> Copiar mensagem
                        </Button>
                        <Button onClick={save}>Salvar modelo</Button>
                    </FormActions>
                    <span role="status">{feedback}</span>
                </Stack>
            </Layout>
        </Stack>
    );
}
