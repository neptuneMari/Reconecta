import { useMemo, useState } from 'react';
import { Plus, Tag as TagIcon, X } from 'lucide-react';
import { useAcoesClientes } from '../../../context/useAcoesClientes';
import type { Cliente } from '../../../types/cliente';
import { adicionarTag, removerTag, temTag, todasAsTags } from '../../../utils/tags';
import { Button } from '../../ui/Button';
import { Section } from '../DetalheCliente.styles';
import { Lista, Nova, Sugestoes, Tag } from './SecaoTags.styles';

const SUGESTOES = 5;

export const SecaoTags = ({ cliente }: { cliente: Cliente }) => {
    const { edit, clientes } = useAcoesClientes();
    const [texto, setTexto] = useState('');
    const tags = cliente.tags ?? [];
    const emUso = useMemo(() => todasAsTags(clientes), [clientes]);
    const sugestoes = emUso.filter(({ tag }) => !temTag(cliente, tag)).slice(0, SUGESTOES);

    const salvar = (proximas: string[]) => edit(cliente.id, { tags: proximas.length ? proximas : undefined });

    return (
        <Section aria-labelledby="tags-title">
            <h3 id="tags-title">Tags</h3>
            {tags.length > 0 && (
                <Lista>
                    {tags.map((tag) => (
                        <Tag key={tag}>
                            <TagIcon size={13} aria-hidden="true" />
                            {tag}
                            <button
                                type="button"
                                onClick={() => salvar(removerTag(tags, tag))}
                                aria-label={`Tirar a tag ${tag}`}
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        </Tag>
                    ))}
                </Lista>
            )}
            <Nova
                onSubmit={(event) => {
                    event.preventDefault();
                    salvar(adicionarTag(tags, texto));
                    setTexto('');
                }}
            >
                <input
                    value={texto}
                    onChange={({ target }) => setTexto(target.value)}
                    placeholder="Nova tag, ex.: VIP"
                    aria-label="Nova tag"
                    list="tags-em-uso"
                    maxLength={40}
                />
                <datalist id="tags-em-uso">
                    {emUso.map(({ tag }) => (
                        <option key={tag} value={tag} />
                    ))}
                </datalist>
                <Button type="submit" $variant="secondary" disabled={!texto.trim()}>
                    <Plus size={16} aria-hidden="true" />
                    Adicionar
                </Button>
            </Nova>
            {sugestoes.length > 0 && (
                <Sugestoes>
                    Usadas em outros clientes:
                    {sugestoes.map(({ tag }) => (
                        <button key={tag} type="button" onClick={() => salvar(adicionarTag(tags, tag))}>
                            + {tag}
                        </button>
                    ))}
                </Sugestoes>
            )}
        </Section>
    );
};
