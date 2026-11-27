# Implementação: temas Light/Dark independentes para o chatbot

## Contexto

Existe uma implementação parcial no branch:

- Branch: `origin/docs/chat-style-options-spec`
- Commit mais recente: `1bef11d`

Ela já possui:

- `style.colors.light` e `style.colors.dark`;
- seleção de tema no Playground;
- `previewTheme` para o modo de teste;
- uso de `prefers-color-scheme` no widget publicado;
- persistência do estilo em `Bot.style` como JSON;
- validação de cores no backend.

Use essa implementação como base. Não recrie o sistema de temas do zero.

## Objetivos

1. Garantir que o widget seja visualmente independente do tema da aplicação hospedeira.
2. Adicionar testes frontend para seleção e troca de temas.
3. Centralizar os contratos de tema compartilhados entre server, web e widget.

## Requisito 1 — Independência visual

A paleta Light não deve depender dos tokens CSS da aplicação hospedeira.

No widget:

- Criar uma paleta Light padrão explícita, equivalente à paleta Dark existente.
- `resolveColorPalette("light")` e `resolveColorPalette("dark")` devem retornar valores concretos para os elementos visuais principais.
- Garantir valores independentes para:
  - fundo do chat;
  - header;
  - footer;
  - input;
  - texto do input;
  - texto das sugestões;
  - fundo e texto das mensagens do assistente;
  - fundo e texto das mensagens do usuário;
  - botão flutuante;
  - borda do chat.
- Evitar que `bg-card`, `bg-primary`, `bg-muted`, `text-foreground` ou variáveis herdadas da aplicação determinem a aparência final quando não houver configuração customizada.
- Manter o cálculo automático de contraste quando o usuário não informar uma cor de texto específica.
- Preservar cores customizadas salvas pelo usuário.

Arquivos principais:

- `apps/widget/src/helpers/chat-config.ts`
- `apps/widget/src/components/chat-widget.tsx`
- `apps/widget/src/styles/tailwind.css`

## Requisito 2 — Contratos compartilhados

Mover os contratos comuns para `packages/contracts`.

Criar ou atualizar um módulo de estilo de chatbot contendo:

```ts
ChatTheme
ChatColorPalette
BotStyle
CHAT_COLOR_FIELDS
```

O contrato deve ser exportado pelo:

```text
packages/contracts/src/index.ts
```

Depois substituir as definições duplicadas em:

- `apps/server/src/domain/enterprise/entities/bot-style.ts`
- `apps/web/src/api/bots/types.ts`
- `apps/widget/src/types/chat.ts`

Regras:

- A validação de domínio continua pertencendo ao server.
- Constantes específicas de UI, como presets visuais, podem continuar no web.
- O widget deve consumir os tipos compartilhados sem importar código interno do web ou server.
- Não criar dependência circular.

## Requisito 3 — Testes frontend

Adicionar testes no pacote `apps/widget`, usando a infraestrutura de testes já existente.

### Resolução das paletas

- A configuração sem estilo retorna defaults válidos para Light e Dark.
- A paleta Light não possui superfícies visuais indefinidas.
- A paleta Dark não possui superfícies visuais indefinidas.
- Valores customizados não são substituídos pelos defaults.
- As duas paletas podem ter valores diferentes.

### Seleção do tema

- No modo `test`, `previewTheme="light"` usa a paleta Light.
- No modo `test`, `previewTheme="dark"` usa a paleta Dark.
- No modo `public`, o tema inicial respeita `matchMedia("(prefers-color-scheme: dark)")`.
- Alterar o resultado de `matchMedia` atualiza o tema do widget.

### Atualização em tempo real

- O evento `training-ia:update-chat-widget` atualiza a configuração.
- O mesmo evento atualiza `previewTheme`.
- A troca de tema no Playground altera a aparência sem remontar o widget.

Se testar o componente React diretamente exigir dependências inexistentes, extrair funções puras como:

```ts
resolveColorPalette
resolveActiveTheme
```

e testá-las unitariamente. Não adicionar bibliotecas novas sem necessidade.

## Compatibilidade

Preservar:

- formato público da configuração do widget;
- migração existente de `Bot.style`;
- comportamento do modo `test`;
- comportamento do modo `public`;
- configurações de layout, avatar, launcher, sombra e posição;
- cores personalizadas já persistidas.

## Critérios de aceite

- O chatbot continua funcionando dentro do Playground.
- O tema Light do chatbot não muda quando a aplicação hospedeira alterna para Dark.
- O tema Dark do chatbot não depende da classe `.dark` da aplicação hospedeira.
- O widget publicado segue o tema do sistema operacional.
- O Playground permite testar Light e Dark independentemente.
- Server, web e widget usam os mesmos contratos TypeScript.
- Testes do widget cobrem resolução e troca de temas.
- Executar:

```bash
pnpm --filter @training-ia/contracts check-types
pnpm --filter @app/widget check-types
pnpm --filter web check-types
git diff --check
```

Não reverter alterações existentes do usuário e não usar `npm` ou `yarn`.
