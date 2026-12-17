# Publicação segura do Reconecta

O código é publicado no GitHub Pages por meio do GitHub Actions. A publicação não transfere os dados locais dos clientes. Mantenha o histórico Git e não inclua arquivos gerados, credenciais ou backups no commit.

## 1. Proteger os dados reais

Antes de publicar, no computador e perfil de navegador onde o Reconecta já é utilizado:

1. Abrir **Configurações → Dados e backups → Cópia completa (clientes e configurações)**.
2. Conferir se o JSON foi salvo, e guardar uma segunda cópia protegida. Exportar também os clientes em Excel, se disponível.
3. Anotar os totais de clientes e tarefas. Se houver planilha conectada, conferir se a gravação está em dia.
4. Não colocar planilhas, backups, registros reais ou credenciais nesta pasta nem no GitHub. O `.gitignore` é uma camada adicional de proteção, não substitui a revisão dos arquivos antes do commit.

Revise o esquema do IndexedDB, os nomes dos bancos e as migrações caso haja alterações nos serviços de armazenamento. O endereço de produção e o navegador/perfil devem permanecer os mesmos. Não há garantia de risco zero: backups e uma validação local são indispensáveis.

## 2. Abrir o projeto

Abra o diretório do projeto que contém `package.json`, `.git`, `src` e `.github`. Se estiver utilizando um ZIP de atualização, guarde a pasta anterior como cópia e extraia o arquivo em uma pasta separada, evitando uma estrutura `reconecta/reconecta`.

No terminal dessa pasta:

```bash
npm ci
npm run test:run
npm run build
```

Não publique caso algum desses comandos falhe. Você pode usar `npm run dev` e `?demo` para validar a interface com dados fictícios. O catálogo visual está disponível no modo de desenvolvimento em `?design-system`.

## 3. Conferir a versão remota

```bash
git remote -v
git fetch origin
git status -sb
```

O remoto esperado é `https://github.com/neptuneMari/Reconecta.git`. Se a branch `main` remota estiver adiantada, divergente ou se houver outro remoto configurado, pare e revise a situação; não faça push forçado. O status deve mostrar as alterações locais esperadas.

## 4. Preparar e publicar o commit

Depois de validar o projeto e conferir que não há dados privados:

```bash
git add -A
git diff --cached --stat
git status --short
```

Revise a lista de arquivos do commit. `node_modules`, `dist`, `dist-offline`, a pasta interna duplicada, backups ou credenciais não devem aparecer. Se estiver tudo correto:

```bash
git commit -m "Atualiza interface e funcionalidades do Reconecta"
git push origin main
```

Acompanhe a aba Actions do GitHub. Se os testes, build ou deploy falharem, corrija o erro antes de tentar novamente.

## 5. Após a publicação

No navegador original, abra novamente o endereço de produção. Confira quantidade de clientes, histórico, agenda, tarefas, configurações e planilha. Não restaure uma cópia quando os dados estiverem presentes: a restauração substitui o conteúdo atual. Se algo parecer ausente, pare e verifique o endereço/navegador antes de qualquer restauração.

## Checklist

- [ ] Backup conferido e salvo fora do projeto.
- [ ] Testes e build concluídos sem falhas.
- [ ] Alterações revisadas, sem dados de clientes ou credenciais.
- [ ] Branch e remoto corretos.
- [ ] Publicação concluída no GitHub Actions.
- [ ] Dados verificados no navegador original.
