import styled from 'styled-components';
import { Braces } from 'lucide-react';
const Panel = styled.details`
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 12px;
    padding: 10px;
    summary {
        cursor: pointer;
        font-weight: 600;
    }
`;
const Group = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0 12px;
`;
const Chip = styled.button<{ $color: string }>`
    border: 1px solid ${({ $color }) => $color}66;
    background: ${({ $color }) => $color}14;
    color: ${({ theme }) => theme.colors.text};
    border-radius: 8px;
    padding: 5px 9px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 5px;
`;
const groups = [
    { name: 'Cliente', color: '#2563eb', keys: ['nome', 'primeiro_nome'] },
    { name: 'Empresa', color: '#8b5cf6', keys: ['empresa', 'razaoSocial', 'telefone', 'site'] },
    { name: 'Equipe', color: '#16a34a', keys: ['remetente', 'especialista'] },
    { name: 'Dinâmicas', color: '#d97706', keys: ['saudacao', 'assinatura'] },
];
export function SeletorVariaveis({ onInsert }: { onInsert: (key: string) => void }) {
    return (
        <Panel>
            <summary>Inserir variável</summary>
            {groups.map((g) => (
                <div key={g.name}>
                    <small>{g.name}</small>
                    <Group>
                        {g.keys.map((k) => (
                            <Chip type="button" key={k} $color={g.color} onClick={() => onInsert(`{${k}}`)}>
                                <Braces size={13} color={g.color} />
                                {k}
                            </Chip>
                        ))}
                    </Group>
                </div>
            ))}
        </Panel>
    );
}
