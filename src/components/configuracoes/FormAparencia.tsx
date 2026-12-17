import { useState } from 'react';
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { definirPreferenciaTema, usePreferenciaTema, type PreferenciaTema } from '../../styles/aparencia';
import { definirPreferenciasVisuais, usePreferenciasVisuais } from '../../styles/preferenciasVisuais';
import { Switch } from '../ui/Switch';
import { Opcao, Opcoes, Preferencia, SecaoVisual } from './FormAparencia.styles';
import { Text } from './PainelDados.styles';

const OPCOES: { id: PreferenciaTema; label: string; descricao: string; icon: LucideIcon }[] = [
    { id: 'claro', label: 'Claro', descricao: 'Fundo branco, bom de dia', icon: Sun },
    { id: 'escuro', label: 'Escuro', descricao: 'Cansa menos a vista à noite', icon: Moon },
    { id: 'sistema', label: 'Igual ao computador', descricao: 'Segue o modo do Windows', icon: Monitor },
];

export const FormAparencia = () => {
    const escolha = usePreferenciaTema();

    const preferencias = usePreferenciasVisuais();
    const [salvo, setSalvo] = useState<boolean | null>(null);

    return (
        <>
            <Text>
                Escolha as cores do Reconecta. O botão da lua, no topo, troca rápido entre claro e escuro.
            </Text>
            <Opcoes role="radiogroup" aria-label="Tema">
                {OPCOES.map(({ id, label, descricao, icon: Icon }) => (
                    <Opcao
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={escolha === id}
                        $active={escolha === id}
                        onClick={() => {
                            definirPreferenciaTema(id);
                        }}
                    >
                        <Icon size={22} aria-hidden="true" />
                        <strong>{label}</strong>
                        <small>{descricao}</small>
                    </Opcao>
                ))}
            </Opcoes>
            <SecaoVisual>
                <h3>Conforto e desempenho</h3>
                <Preferencia>
                    <span>
                        <strong>Tabelas compactas</strong>
                        <small>Reduz o espaçamento das tabelas compartilhadas.</small>
                    </span>
                    <Switch
                        aria-label="Tabelas compactas"
                        checked={preferencias.compacta}
                        onChange={(e) =>
                            setSalvo(
                                definirPreferenciasVisuais({ ...preferencias, compacta: e.target.checked }),
                            )
                        }
                    />
                </Preferencia>
                <Preferencia>
                    <span>
                        <strong>Reduzir animações</strong>
                        <small>Reduz efeitos CSS não essenciais e desativa animações dos gráficos.</small>
                    </span>
                    <Switch
                        aria-label="Reduzir animações"
                        checked={preferencias.reduzirMovimento}
                        onChange={(e) =>
                            setSalvo(
                                definirPreferenciasVisuais({
                                    ...preferencias,
                                    reduzirMovimento: e.target.checked,
                                }),
                            )
                        }
                    />
                </Preferencia>
                <small role="status">
                    {salvo === null
                        ? 'Preferências deste navegador.'
                        : salvo
                          ? 'Preferências salvas.'
                          : 'Aplicadas nesta sessão; não foi possível salvar.'}
                </small>
            </SecaoVisual>
        </>
    );
};
