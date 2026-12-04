import { Avatar } from '../ui/Avatar';
import { List, Item, Position, Line, Track, Fill, More } from './Ranking.styles';

export interface ItemRanking {
    name: string;
    value: number;
}

interface RankingProps {
    itens: ItemRanking[];
    unidade: [singular: string, plural: string];
    cor: string;
}

export const MAX_ITENS_RANKING = 6;

export const Ranking = ({ itens, unidade, cor }: RankingProps) => {
    const maximo = Math.max(1, ...itens.map(({ value }) => value));
    const [singular, plural] = unidade;

    return (
        <>
            <List>
                {itens.slice(0, MAX_ITENS_RANKING).map(({ name, value }, index) => (
                    <Item key={name}>
                        <Position>{index + 1}º</Position>
                        <Avatar name={name} size={32} />
                        <div>
                            <Line>
                                <span>{name}</span>
                                <small>
                                    <strong>{value}</strong> {value === 1 ? singular : plural}
                                </small>
                            </Line>
                            <Track aria-hidden="true">
                                <Fill style={{ width: `${(value / maximo) * 100}%`, background: cor }} />
                            </Track>
                        </div>
                    </Item>
                ))}
            </List>
            {itens.length > MAX_ITENS_RANKING && <More>E mais {itens.length - MAX_ITENS_RANKING}.</More>}
        </>
    );
};
