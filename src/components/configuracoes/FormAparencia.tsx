import { useState } from 'react';
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { definirPreferenciaTema, preferenciaDeTema, type PreferenciaTema } from '../../styles/aparencia';
import { Opcao, Opcoes } from './FormAparencia.styles';
import { Text } from './PainelDados.styles';

const OPCOES: { id: PreferenciaTema; label: string; descricao: string; icon: LucideIcon }[] = [
    { id: 'claro', label: 'Claro', descricao: 'Fundo branco, bom de dia', icon: Sun },
    { id: 'escuro', label: 'Escuro', descricao: 'Cansa menos a vista à noite', icon: Moon },
    { id: 'sistema', label: 'Igual ao computador', descricao: 'Segue o modo do Windows', icon: Monitor },
];

export const FormAparencia = () => {
    const [escolha, setEscolha] = useState(preferenciaDeTema);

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
                            setEscolha(id);
                        }}
                    >
                        <Icon size={22} aria-hidden="true" />
                        <strong>{label}</strong>
                        <small>{descricao}</small>
                    </Opcao>
                ))}
            </Opcoes>
        </>
    );
};
