import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { makeCliente } from '../../test/factories';
import type { Cliente } from '../../types/cliente';
import {
    buildForwardedBuffer,
    buildTemplateBuffer,
    buildWorkbookBuffer,
    countIssues,
    parseArquivoImportacao,
    parseWorkbook,
} from '.';

const createdAt = new Date(2026, 11, 1, 14, 42).toISOString();

const clientes: Cliente[] = [
    makeCliente({
        id: 'a',
        createdAt,
        name: 'Maria Silva',
        phone: '5511987654321',
        hasWhatsApp: true,
        channel: 'WhatsApp',
        status: 'WhatsApp enviado',
        message: 'Olá',
        notes: 'Ligar à tarde',
    }),
    makeCliente({
        id: 'b',
        createdAt,
        name: 'João Souza',
        phone: '5521912345678',
        hasWhatsApp: false,
        channel: 'Nenhum',
        status: 'Não deseja contato',
        failureReason: 'Cliente pediu para não ser contatado',
        response: undefined,
        message: '',
    }),
];

describe('planilha', () => {
    it('usa os cabeçalhos combinados, na ordem certa', async () => {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await buildWorkbookBuffer(clientes));

        const headers = (workbook.worksheets[0].getRow(1).values as string[]).slice(1);

        expect(headers).toEqual([
            'Nome',
            'Telefone',
            'Possui WhatsApp',
            'E-mail',
            'Canal utilizado',
            'Status do envio',
            'Data do cadastro',
            'Horário do cadastro',
            'Último contato',
            'Motivo da falha',
            'Resposta do cliente',
            'Observações',
            'Especialista',
            'Responsável',
            'Próximo retorno',
        ]);
    });

    it('grava e lê de volta sem perder dados (nem errar o horário)', async () => {
        const parsed = await parseWorkbook(await buildWorkbookBuffer(clientes));

        expect(parsed).toHaveLength(2);
        expect(parsed[0]).toMatchObject({
            name: 'Maria Silva',
            phone: '5511987654321',
            createdAt,
            response: 'Aguardando resposta',
            notes: 'Ligar à tarde',
        });
        expect(parsed[0].history.length).toBeGreaterThan(0);
        expect(parsed[1]).toMatchObject({
            hasWhatsApp: false,
            status: 'Não deseja contato',
            failureReason: 'Cliente pediu para não ser contatado',
        });
    });

    const history = [
        { id: 'h1', date: createdAt, type: 'cadastro' as const, description: 'Cliente cadastrado' },
        {
            id: 'h2',
            date: createdAt,
            type: 'whatsapp' as const,
            description: 'Proposta enviada pelo WhatsApp',
        },
    ];
    const withHistory = [{ ...clientes[0], history }, clientes[1]];

    it('a aba oculta devolve ID, histórico e mensagem', async () => {
        const parsed = await parseWorkbook(await buildWorkbookBuffer(withHistory));

        expect(parsed[0]).toMatchObject({ id: 'a', message: 'Olá', history });
    });

    it('a aba oculta fica escondida e a aba Clientes continua sendo a primeira', async () => {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await buildWorkbookBuffer(withHistory));

        expect(workbook.worksheets[0].name).toBe('Clientes');
        expect(workbook.getWorksheet('Dados')?.state).toBe('veryHidden');
    });

    it('"Último contato" mostra a última tentativa, e fica vazio para quem nunca foi contatado', async () => {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await buildWorkbookBuffer(withHistory));
        const sheet = workbook.getWorksheet('Clientes')!;

        expect(sheet.getCell(2, 9).value).toEqual(new Date(Date.UTC(2026, 11, 1, 14, 42)));
        expect(sheet.getCell(3, 9).value).toBeFalsy();
    });

    it('grava e lê o especialista', async () => {
        const forwarded = [
            { ...clientes[0], response: 'Encaminhado ao especialista' as const, specialist: 'Carlos' },
        ];
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await buildWorkbookBuffer(forwarded));
        workbook.removeWorksheet(workbook.getWorksheet('Dados')!.id);

        const [parsed] = await parseWorkbook((await workbook.xlsx.writeBuffer()) as ArrayBuffer);

        expect(parsed).toMatchObject({ response: 'Encaminhado ao especialista', specialist: 'Carlos' });
    });

    it('mantém responsável, preferência, tags e retorno agendado na cópia oculta', async () => {
        const [parsed] = await parseWorkbook(
            await buildWorkbookBuffer([
                {
                    ...clientes[0],
                    responsible: 'Mariana',
                    preferredChannel: 'E-mail',
                    tags: ['indicação', 'São Paulo'],
                    nextFollowUpAt: new Date(2026, 11, 10).toISOString(),
                },
            ]),
        );

        expect(parsed).toMatchObject({
            responsible: 'Mariana',
            preferredChannel: 'E-mail',
            tags: ['indicação', 'São Paulo'],
            nextFollowUpAt: new Date(2026, 11, 10).toISOString(),
        });
    });

    it('lê planilhas antigas, com as colunas "Data" e "Horário"', async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Clientes');
        sheet.addRow(['Nome', 'Telefone', 'Status do envio', 'Data', 'Horário']);
        sheet.addRow(['Ana Lima', '(11) 98765-4321', 'WhatsApp enviado', '01/12/2026', '14:42']);

        const [parsed] = await parseWorkbook((await workbook.xlsx.writeBuffer()) as ArrayBuffer);

        expect(parsed.createdAt).toBe(createdAt);
    });

    it('troca canal, status e resposta desconhecidos por valores válidos', async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Clientes');
        sheet.addRow(['Nome', 'Telefone', 'Canal utilizado', 'Status do envio', 'Resposta do cliente']);
        sheet.addRow(['Ana Lima', '(11) 98765-4321', 'Telegram', 'Qualquer coisa', 'Talvez']);
        sheet.addRow(['Bia Souza', '(11) 91234-5678', 'E-mail', 'E-mail enviado', 'Fechou contrato']);

        const [ana, bia] = await parseWorkbook((await workbook.xlsx.writeBuffer()) as ArrayBuffer);

        expect(ana).toMatchObject({ channel: 'Nenhum', status: 'Sem contato', response: undefined });
        expect(bia).toMatchObject({
            channel: 'E-mail',
            status: 'E-mail enviado',
            response: 'Encaminhado ao especialista',
        });
    });

    it('o que foi editado ou apagado no Excel vale mais que a cópia oculta', async () => {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await buildWorkbookBuffer(withHistory));
        const sheet = workbook.getWorksheet('Clientes')!;
        sheet.getCell(2, 12).value = 'Editado no Excel';
        sheet.spliceRows(3, 1);

        const parsed = await parseWorkbook((await workbook.xlsx.writeBuffer()) as ArrayBuffer);

        expect(parsed).toHaveLength(1);
        expect(parsed[0]).toMatchObject({ id: 'a', notes: 'Editado no Excel', history });
    });
});

describe('importação', () => {
    const buildArquivoImportacao = async (rows: (string | number)[][]) => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Planilha1');
        sheet.addRow(['Cliente', 'Celular', 'Email']);
        rows.forEach((row) => sheet.addRow(row));
        return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
    };

    it('separa válidos, erros e duplicados', async () => {
        const existing = [
            makeCliente({ phone: '5511911111111' }),
            makeCliente({ phone: '5511922222222', status: 'Não deseja contato' }),
        ];
        const buffer = await buildArquivoImportacao([
            ['Ana Lima', '(11) 98765-4321', 'ana@email.com'],
            ['Bruno', 11912345678, ''],
            ['', '11933333333', ''],
            ['Carla', '123', ''],
            ['E-mail ruim', '11988888888', 'não-é-email'],
            ['Ana de Novo', '11987654321', ''],
            ['Já Existe', '11911111111', ''],
            ['Saiu', '11922222222', ''],
            ['', '', ''],
        ]);

        const preview = await parseArquivoImportacao(buffer, 'teste.xlsx', existing);

        expect(preview.totalRows).toBe(8);
        expect(preview.valid.map(({ name }) => name)).toEqual(['Ana Lima', 'Bruno']);
        expect(preview.valid[0].email).toBe('ana@email.com');
        expect(preview.issues.map(({ type }) => type)).toEqual([
            'Nome vazio',
            'Telefone inválido',
            'E-mail inválido',
            'Duplicado na planilha',
            'Já cadastrado',
            'Pediu para sair',
        ]);
    });

    it('o modelo para download é lido sem erros', async () => {
        const preview = await parseArquivoImportacao(await buildTemplateBuffer(), 'modelo.xlsx', []);
        expect(preview).toMatchObject({ totalRows: 0, valid: [], issues: [] });
    });

    it('aceita linhas só com e-mail, com as mesmas regras de duplicado e LGPD', async () => {
        const existing = [
            makeCliente({ phone: undefined, email: 'ja@email.com' }),
            makeCliente({ phone: '5511922222222', email: 'saiu@email.com', status: 'Não deseja contato' }),
        ];
        const buffer = await buildArquivoImportacao([
            ['Só E-mail', '', 'novo@email.com'],
            ['Só E-mail Repetido', '', 'NOVO@email.com'],
            ['Sem Nada', '', ''],
            ['Telefone Errado', '123', 'outro@email.com'],
            ['Já Existe', '', 'Ja@Email.com'],
            ['Saiu', '', 'saiu@email.com'],
        ]);

        const preview = await parseArquivoImportacao(buffer, 'teste.xlsx', existing);

        expect(preview.valid).toEqual([{ name: 'Só E-mail', email: 'novo@email.com' }]);
        expect(preview.issues.map(({ type, phone }) => [type, phone])).toEqual([
            ['Duplicado na planilha', 'NOVO@email.com'],
            ['Sem telefone e sem e-mail', '—'],
            ['Telefone inválido', '123'],
            ['Já cadastrado', 'Ja@Email.com'],
            ['Pediu para sair', 'saiu@email.com'],
        ]);
    });
});

describe('countIssues', () => {
    it('separa repetidos de erros de preenchimento', () => {
        const issue = (type: Parameters<typeof countIssues>[0][number]['type']) => ({
            row: 2,
            name: '',
            phone: '',
            type,
        });
        expect(
            countIssues([issue('Já cadastrado'), issue('Pediu para sair'), issue('Telefone inválido')]),
        ).toEqual({ duplicates: 2, errors: 1 });
    });
});

describe('planilha dos encaminhados', () => {
    const forwarded = (name: string, date: string, specialist?: string) =>
        makeCliente({
            name,
            phone: `55119${String(name.length).padStart(8, '0')}`,
            response: 'Encaminhado ao especialista',
            specialist,
            history: [
                {
                    id: name,
                    type: 'resposta',
                    date,
                    description: 'Resposta registrada: Encaminhado ao especialista',
                },
            ],
        });

    it('só traz os encaminhados, do mais recente para o mais antigo', async () => {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(
            await buildForwardedBuffer([
                forwarded('Ana', '2026-12-01T13:00:00.000Z'),
                makeCliente({ name: 'Bruno', response: 'Interessado' }),
                forwarded('Carla', '2026-12-02T13:00:00.000Z', 'Carlos'),
            ]),
        );
        const sheet = workbook.worksheets[0];

        expect(sheet.rowCount).toBe(3);
        expect(sheet.getCell(2, 1).value).toBe('Carla');
        expect(sheet.getCell(2, 5).value).toBe('Carlos');
        expect(sheet.getCell(3, 1).value).toBe('Ana');
    });
});

describe('planilha com cliente só com e-mail', () => {
    it('grava e lê de volta o cliente sem telefone, com o histórico', async () => {
        const onlyEmail = makeCliente({
            id: 'c',
            createdAt,
            name: 'Carla Dias',
            phone: undefined,
            email: 'carla@email.com',
            hasWhatsApp: false,
            channel: 'E-mail',
            status: 'E-mail enviado',
        });

        const parsed = await parseWorkbook(await buildWorkbookBuffer([...clientes, onlyEmail]));
        const carla = parsed.find(({ name }) => name === 'Carla Dias');

        expect(parsed).toHaveLength(3);
        expect(carla?.id).toBe('c');
        expect(carla?.phone).toBeUndefined();
        expect(carla?.email).toBe('carla@email.com');
    });
});
