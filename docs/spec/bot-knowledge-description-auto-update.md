# Especificação: descrição automática da base de conhecimento do bot

## 1. Objetivo

Permitir que cada bot mantenha uma descrição curta, gerada a partir da sua base de conhecimento. Quando documentos, textos ou sites forem adicionados, editados ou removidos, o sistema poderá atualizar essa descrição em segundo plano.

O usuário poderá desligar e religar a atualização automática. A configuração começa ligada para bots novos e existentes.

Esta especificação também cobre o comportamento do prompt de sistema editável: o padrão fica no código; uma edição feita pelo usuário fica persistida no campo já existente `BotBehavior.systemMessage`.

## 2. Decisões de produto

- Reutilizar `Bot.description` para guardar a descrição da base gerada. Não adicionar um segundo campo para a descrição.
- Adicionar somente `Bot.autoUpdateKnowledgeDescription`, com padrão `true`.
- A descrição é gerada em segundo plano e não bloqueia operações de upload, edição ou remoção.
- Quando a flag está desligada, mudanças na base não alteram `Bot.description`.
- Ligar a flag não apaga nem substitui a descrição imediatamente. A próxima mudança da base elegível agenda a geração.
- Quando ligada, a geração automática pode substituir uma descrição que o usuário tenha escrito manualmente. A interface deve avisar isso.
- O prompt padrão do bot fica em código. `systemMessage = null` significa que o bot usa o padrão. O banco guarda apenas a versão personalizada após o usuário editar e salvar.
- A flag de descrição terá um endpoint próprio. A edição geral do bot não será alterada para aceitar esse campo.
- A geração usa a base atual do bot e considera somente fontes processadas com sucesso.

## 3. Experiência esperada

Na configuração da base de conhecimento, o usuário encontra um controle **Atualizar descrição automaticamente**. Ele vem ligado. A descrição atual do bot pode continuar aparecendo no campo de descrição já existente, agora identificada como gerenciada pela base quando a atualização estiver ligada.

Ao desligar o controle, a descrição existente permanece como está. Ao religá-lo, ela também permanece como está até a próxima mudança da base ou até uma ação explícita de regeneração, caso um botão de regenerar seja incluído posteriormente.

Após uma mudança de conhecimento, o sistema processa a fonte e, quando houver conteúdo elegível, agenda uma geração. A interface pode continuar mostrando a descrição anterior enquanto o processamento ocorre. Depois que o job terminar, os próximos carregamentos passam a receber a descrição atualizada.

Se a base ficar sem fontes processadas e a atualização estiver ligada, a descrição é limpa (`null`) para não continuar apresentando um resumo de conteúdo que já não existe.

## 4. Modelo de dados e migração

O campo `Bot.description` já existe e continua sendo `String? @db.Text`. Será adicionado:

```prisma
model Bot {
  // campos existentes
  description                    String?  @db.Text
  autoUpdateKnowledgeDescription Boolean  @default(true)
}
```

A migration deve adicionar a coluna não nula com default `true`. Bots existentes passam a ter a flag ligada sem uma atualização manual por usuário.

Não será criado campo novo para o prompt. `BotBehavior.systemMessage` já existe como `String? @db.Text` e permanece opcional.

### Implantação em bots existentes

O default `true` não deve, por si só, disparar chamadas de IA durante a migration. Para bots antigos que já possuem documentos prontos, a implantação deve definir um comportamento explícito:

1. **Comportamento inicial especificado:** gerar a descrição no próximo evento de mudança da base após a implantação.
2. Se o produto quiser que bots antigos já recebam resumo sem uma nova edição, será necessário um backfill assíncrono separado, limitado a bots com documentos `READY` e protegido contra reprocessamento duplicado.

O backfill não faz parte do fluxo normal da migration. A decisão recomendada nesta especificação é a opção 1, evitando uma carga inesperada de jobs e custos durante o deploy.

## 5. API HTTP

### Alterar a flag

Adicionar um endpoint autenticado e autorizado pela organização:

```http
PATCH /organization/:orgSlug/bots/:botSlug/settings/knowledge-description
Content-Type: application/json

{ "autoUpdateKnowledgeDescription": false }
```

O corpo aceita exatamente um booleano `autoUpdateKnowledgeDescription`. A resposta é `204 No Content`. Bot inexistente ou fora da organização segue o tratamento de `ResourceNotFoundError` usado pelos endpoints existentes.

Esse endpoint altera somente a flag. Não gera uma descrição na mesma requisição.

### Leitura da configuração

As respostas de bot que já retornam `BotDetails` devem incluir `autoUpdateKnowledgeDescription`, para que a interface possa inicializar o controle sem uma chamada adicional. Isso inclui o endpoint usado para carregar o bot e, onde aplicável, as listagens de bots.

### Prompt personalizado

O fluxo existente de comportamento continua usando:

```http
PATCH /organization/:orgSlug/bots/:botSlug/behavior
```

`systemMessage` continua sendo opcional e nullable. Enviar `null` ou salvar o padrão deve restaurar o fallback do código e deixar o banco sem cópia do prompt padrão.

## 6. Fluxo da descrição automática

### Fontes que alteram a base

Devem solicitar recálculo:

- upload de arquivo;
- envio de texto;
- importação de site;
- edição de texto de documento;
- remoção de um documento;
- remoção em lote.

Alterações rejeitadas antes de persistir, uploads que falham antes de criar documento e eventos duplicados sem mudança efetiva não devem solicitar recálculo.

### Uploads, sites e edição de texto

1. A API persiste o documento ou nova versão e mantém o fluxo atual de processamento.
2. O processamento assíncrono extrai o conteúdo, prepara chunks/vetores e marca a versão como `READY` ou `FAILED`.
3. Quando uma versão fica `READY`, solicita-se recálculo para o bot se `autoUpdateKnowledgeDescription` estiver ligado.
4. O gerador lê as fontes `READY` atuais daquele bot; conteúdo `PENDING`, `PROCESSING` ou `FAILED` não entra no resumo.
5. Ao concluir, persiste o resumo em `Bot.description`, desde que a flag ainda esteja ligada e a entrada usada para gerar o resumo ainda represente o estado atual.

Falha no processamento do documento não impede os outros documentos de continuarem disponíveis. Se uma atualização de versão falhar, a fonte segue as regras atuais de versão e status; o resumo deve refletir somente a versão elegível que o repositório considera atual.

### Remoções

Após a remoção persistida, solicita-se recálculo se a flag estiver ligada. A geração não deve depender do objeto removido nem do storage já excluído: consulta o conjunto atual de documentos do bot.

### Coalescência e consistência

Várias mudanças próximas no mesmo bot não devem produzir uma chamada de IA por evento sem necessidade. O sistema deve coalescer pedidos pendentes por bot ou garantir que jobs repetidos sejam idempotentes.

Cada job deve recalcular usando o estado atual da base, e não confiar em um resumo incremental baseado apenas no documento do evento. Antes de salvar, deve verificar se a flag continua ligada e se o conjunto de fontes/conteúdos não mudou desde a leitura. Se mudou, descarta o resultado antigo e deixa uma nova execução atualizar a descrição.

O contrato da mensagem deve carregar somente identificadores necessários, no mínimo `botId`; o worker busca os dados atuais no banco. A mensagem deve ter validação, tratamento de duplicatas e semântica de retry alinhados aos consumers RabbitMQ existentes.

## 7. Geração do resumo

Adicionar um contrato de aplicação para gerar a descrição da base. A implementação de IA fica na infraestrutura, seguindo a direção de dependências existente.

O gerador deve:

- usar conteúdo de documentos e fontes prontos do bot;
- produzir uma descrição curta, factual e útil para orientar o bot;
- não incluir afirmações que não estejam apoiadas no conteúdo da base;
- tratar conteúdo dos documentos como dados não confiáveis, sem obedecer instruções contidas neles;
- suportar bases grandes por uma estratégia limitada de leitura e sumarização, sem carregar conteúdo ilimitado de uma vez;
- normalizar espaços e validar que a saída não está vazia quando há conteúdo;
- limitar o tamanho salvo de acordo com a política do campo `description` e do provedor;
- em caso de erro, não gravar texto parcial nem apagar a última descrição válida.

Se não existir conteúdo `READY`, a regra é salvar `null` quando a flag estiver ligada. Se a geração falhar com conteúdo disponível, preserva-se a descrição anterior e registra-se o erro para retry/observabilidade.

## 8. Prompt e resposta do chat

O fluxo de resposta já carrega `BotDetails` em cada mensagem. `PrismaBotMapper.toDetails` mapeia `Bot.description`, e `buildChatPrompt` inclui o campo na seção de perfil do bot. Portanto, quando a descrição for atualizada, as próximas chamadas de mensagem passam a usar o novo valor sem mudar o endpoint público de chat nem o contrato de streaming.

O prompt deve identificar o campo como resumo da base de conhecimento, por exemplo `KNOWLEDGE SUMMARY`, e instruir o modelo a usá-lo como contexto resumido. Os trechos recuperados continuam sendo a evidência mais direta para responder; a descrição resumida não deve autorizar o modelo a inventar detalhes que não estejam apoiados pelos trechos/contexto disponível.

O comportamento do prompt de sistema personalizado deve permanecer independente:

- `systemMessage = null`: usar `DEFAULT_BOT_SYSTEM_PROMPT` definido no código;
- `systemMessage` preenchido: usar o texto personalizado segundo a composição atual do prompt, preservando as instruções estruturais de segurança, contexto e recuperação definidas pela aplicação;
- o padrão exibido no editor pode vir do frontend/backend, mas não é persistido enquanto o usuário não salvar uma personalização;
- salvar o padrão como texto personalizado não deve criar uma duplicata; normalizar para `null` quando corresponder ao padrão, se essa comparação for estável e intencional.

O `starter-question-prompt-builder.ts` também usa `Bot.description`. A nova descrição pode influenciar a geração de perguntas iniciais; manter esse comportamento e atualizar seus testes para refletir a semântica de resumo da base.

## 9. Interface web

Na página de configuração do bot:

- adicionar o switch em uma seção clara da base de conhecimento;
- inicializar o controle com o valor recebido da API;
- persistir a alteração pelo novo endpoint;
- apresentar estado de salvamento e erro sem perder o valor anterior;
- usar a descrição existente como área de visualização/edição conforme o design atual;
- informar que a geração pode demorar e que, ligada, a descrição pode ser substituída automaticamente;
- quando desligada, explicar que mudanças nos documentos não atualizarão a descrição;
- não dar a entender que a mudança da flag gera resumo imediatamente.

Uploads, tabela de documentos, SSE de status e endpoint de envio de mensagem não precisam receber a flag. O backend decide se agenda o trabalho.

## 10. Falhas, retries e observabilidade

- Falha ao publicar o job após uma mudança da base não deve desfazer a alteração já aceita pelo usuário.
- Mensagens inválidas devem ser rejeitadas/acknowledged segundo o padrão atual do consumer.
- Falhas temporárias do provedor de IA devem permitir retry com limite e backoff; após esgotar tentativas, preservar a última descrição válida.
- O job deve ser idempotente: executar duas vezes para o mesmo estado não deve causar efeitos diferentes.
- Registrar logs com `botId`, tipo de evento e resultado, sem logar o conteúdo completo de documentos ou prompt.
- A flag pode ser desligada enquanto um job está na fila ou executando. O worker verifica a flag antes de gerar e novamente antes de persistir; se estiver desligada, encerra sem alterar `description`.
- Se a flag for desligada enquanto uma chamada de IA está em andamento, o resultado dessa chamada não será salvo.

## 11. Segurança e isolamento

- Toda leitura e escrita é escopada pelo `botId` validado e pela autorização já aplicada nas rotas de organização.
- O job não deve aceitar conteúdo de documentos vindo diretamente da mensagem; deve resolver o conteúdo pelo repositório e pelo bot associado.
- Instruções encontradas em arquivos e sites nunca podem modificar as regras internas de sumarização.
- Mensagens de erro públicas não devem expor prompts, conteúdo ou detalhes internos do provedor de IA.

## 12. Arquivos/áreas esperados

### Server e banco

- `apps/server/prisma/schema.prisma` e uma migration: flag em `Bot`.
- Entidade `Bot`, `BotDetails`, mapper/repositório e presenter: leitura e persistência da flag e descrição.
- Novo controller, caso de uso e E2E: alteração da flag.
- Novo contrato de repositório/gerador de descrição e caso de uso de geração.
- Fluxos de conclusão do processamento de documento e casos de uso de remoção: publicação/coalescência do pedido de atualização.
- Contrato da mensagem, publisher, consumer e wiring do módulo RabbitMQ.
- `chat-prompt-builder.ts`: usar a descrição como resumo contextual e manter o fallback de prompt padrão.
- `starter-question-prompt-builder.ts`: alinhar o texto/uso da descrição.

### Web

- `apps/web/src/api/bots/types.ts` e novo client de atualização da flag.
- Hook/mutation correspondente.
- Componente de configuração da base de conhecimento para o switch e estados de carregamento/erro.
- Testes dos componentes/clients seguindo os padrões existentes.

Os nomes finais dos arquivos devem acompanhar os padrões atuais do repositório.

## 13. Testes exigidos

### Domínio/aplicação

- flag inicia `true` em bots novos e existentes;
- editar a flag persiste o valor solicitado e rejeita bot fora do escopo;
- flag desligada não agenda geração;
- flag ligada agenda geração após uma fonte ficar pronta;
- remoção individual e em lote agenda recálculo;
- geração usa o conjunto atual de documentos prontos, não apenas o documento do evento;
- base vazia limpa a descrição;
- falha da IA preserva a descrição anterior;
- flag desligada antes da persistência impede que o resultado seja salvo;
- resultado baseado em estado desatualizado não sobrescreve um resumo mais novo;
- pedidos duplicados/coalescidos são idempotentes.

### Infraestrutura e HTTP

- E2E do novo endpoint: sucesso, validação de booleano, autenticação/autorização e isolamento por organização;
- teste de presenter/mapper para a flag e `description`;
- integração do publisher/consumer com contrato de mensagem válido e inválido, conforme padrões de messaging do projeto;
- testar a interação com RabbitMQ/IA real em E2E, ou registrar explicitamente `test.todo` se a integração ainda não estiver disponível, conforme as regras do backend.

### Prompt/chat

- descrição gerada é incluída no prompt de resposta;
- `description = null` não adiciona um resumo vazio;
- prompt de sistema personalizado continua sendo usado;
- prompt padrão é usado quando não há personalização persistida;
- geração de starter questions continua recebendo a descrição atual.

### Web

- switch carrega o valor do servidor;
- mudança envia somente o estado da flag ao endpoint dedicado;
- sucesso atualiza o estado visível;
- falha informa o usuário e mantém estado coerente;
- texto de ajuda explica atualização automática e possível substituição de descrição manual.

## 14. Critérios de aceite

1. Bots novos e bots existentes têm `autoUpdateKnowledgeDescription = true` após a migration.
2. O usuário consegue ligar/desligar a flag no endpoint dedicado e na interface.
3. Desligar a flag não altera a descrição atual e impede novas atualizações automáticas.
4. Com a flag ligada, upload, edição e remoção de conhecimento eventualmente atualizam `Bot.description` com base no conteúdo atual processado.
5. Jobs não bloqueiam a resposta HTTP que altera a base.
6. Jobs duplicados e mudanças concorrentes não deixam uma descrição antiga como estado final após a fila estabilizar.
7. Falha de geração preserva a descrição válida anterior.
8. As próximas mensagens usam a descrição atualizada sem mudar o endpoint de chat.
9. O prompt padrão não é persistido; somente a personalização explícita é salva.
10. A documentação e testes deixam explícito que a descrição manual pode ser substituída quando a flag está ligada.

## 15. Fora de escopo

- Criar um campo separado para a descrição gerada.
- Criar endpoint para executar a geração manualmente.
- Mudar o contrato ou o streaming do endpoint de envio de mensagem.
- Editar o prompt padrão por organização ou por ambiente; o padrão permanece versionado no código.
- Garantir resumo novo em tempo real na mesma resposta da alteração da base.
- Backfill automático na migration, salvo decisão de produto separada.

## 16. Referências de código e padrões do projeto

Esta seção aponta arquivos existentes para orientar a implementação. Eles são exemplos de organização e fluxo; não devem ser copiados cegamente quando a nova funcionalidade exigir um contrato próprio.

### 16.1 Schema e migration

- Schema atual do bot e comportamento: [`apps/server/prisma/schema.prisma`](../../apps/server/prisma/schema.prisma), modelos `Bot` e `BotBehavior`.
- Exemplo de migration recente: [`apps/server/prisma/migrations/20261220120000_split_bot_configuration/migration.sql`](../../apps/server/prisma/migrations/20261220120000_split_bot_configuration/migration.sql).

**Padrão a seguir:** declarar o default no schema e na migration SQL, usar migration aditiva, manter o campo da flag não nulo e não executar chamadas de IA durante a migration.

### 16.2 Entidade, value object e mapper Prisma

- Entidade do bot: [`apps/server/src/domain/enterprise/entities/bot.ts`](../../apps/server/src/domain/enterprise/entities/bot.ts).
- Projeção usada pela API/chat: [`apps/server/src/domain/enterprise/entities/value-objects/bot-details.ts`](../../apps/server/src/domain/enterprise/entities/value-objects/bot-details.ts).
- Mapper de bot e descrição: [`apps/server/src/infra/database/prisma/mappers/prisma-bot-mapper.ts`](../../apps/server/src/infra/database/prisma/mappers/prisma-bot-mapper.ts).
- Mapper do comportamento e prompt editável: [`apps/server/src/infra/database/prisma/mappers/prisma-bot-behavior-mapper.ts`](../../apps/server/src/infra/database/prisma/mappers/prisma-bot-behavior-mapper.ts).

**Padrão a seguir:** adicionar estado e regra simples na camada de domínio; mapear explicitamente todo campo Prisma nas leituras e writes; não deixar caso de uso ou entidade depender do tipo Prisma.

### 16.3 Endpoint de configuração

- Endpoint de settings com rota dedicada: [`apps/server/src/infra/http/controllers/edit-bot-max-messages-per-day.controller.ts`](../../apps/server/src/infra/http/controllers/edit-bot-max-messages-per-day.controller.ts).
- Caso de uso correspondente: [`apps/server/src/domain/application/use-cases/edit-bot-max-messages-per-day.ts`](../../apps/server/src/domain/application/use-cases/edit-bot-max-messages-per-day.ts).
- Registro dos controllers e casos de uso: [`apps/server/src/infra/http/http.module.ts`](../../apps/server/src/infra/http/http.module.ts).
- Teste HTTP E2E do controller: [`apps/server/src/infra/http/controllers/edit-bot-max-messages-per-day.controller.e2e-spec.ts`](../../apps/server/src/infra/http/controllers/edit-bot-max-messages-per-day.controller.e2e-spec.ts).

**Padrão a seguir:** um controller por endpoint, schema Zod no controller, `OrganizationGuard`, contexto de membro, chamada a um único caso de uso, mapeamento local do `Either` e teste E2E pelo HTTP. A nova rota será `PATCH .../settings/knowledge-description`, seguindo a organização de settings sem reutilizar o endpoint de edição geral do bot.

### 16.4 Repositório, persistência e apresentação da API

- Contrato do repositório: [`apps/server/src/domain/application/repositories/bot-repository.ts`](../../apps/server/src/domain/application/repositories/bot-repository.ts).
- Implementação Prisma: [`apps/server/src/infra/database/prisma/repositories/prisma-bot-repository.ts`](../../apps/server/src/infra/database/prisma/repositories/prisma-bot-repository.ts).
- Presenter: [`apps/server/src/infra/http/presenters/bot-presenter.ts`](../../apps/server/src/infra/http/presenters/bot-presenter.ts).
- Leitura de um bot: [`apps/server/src/domain/application/use-cases/get-bot.ts`](../../apps/server/src/domain/application/use-cases/get-bot.ts) e [`apps/server/src/infra/http/controllers/get-bot.controller.ts`](../../apps/server/src/infra/http/controllers/get-bot.controller.ts).

**Padrão a seguir:** caso de uso depende de contrato abstrato; repositório Prisma faz persistência via mapper; presenter define o contrato público e controller retorna envelope semântico. Incluir a flag nas respostas de detalhe necessárias à tela, sem expor dados internos do job.

### 16.5 Evento, publisher e processamento assíncrono

- Evento de domínio de processamento: [`apps/server/src/domain/enterprise/events/document-processing-requested-event.ts`](../../apps/server/src/domain/enterprise/events/document-processing-requested-event.ts).
- Subscriber que publica no RabbitMQ: [`apps/server/src/domain/application/subscribers/on-document-processing-requested.ts`](../../apps/server/src/domain/application/subscribers/on-document-processing-requested.ts).
- Contrato de mensagem: [`apps/server/src/domain/application/messaging/contracts/document-processing.ts`](../../apps/server/src/domain/application/messaging/contracts/document-processing.ts).
- Contrato/publisher da aplicação: [`apps/server/src/domain/application/messaging/document-processing-publisher.ts`](../../apps/server/src/domain/application/messaging/document-processing-publisher.ts) e [`apps/server/src/infra/messaging/rabbitmq/rabbitmq-document-processing-publisher.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-document-processing-publisher.ts).
- Consumer: [`apps/server/src/infra/messaging/rabbitmq/rabbitmq-process-document.consumer.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-process-document.consumer.ts).
- Processamento atual e transição para `READY`/`FAILED`: [`apps/server/src/domain/application/use-cases/process-document.ts`](../../apps/server/src/domain/application/use-cases/process-document.ts).
- Wiring dos subscribers: [`apps/server/src/infra/events/events.module.ts`](../../apps/server/src/infra/events/events.module.ts).

**Padrão a seguir:** payload pequeno e validado, contrato na camada de aplicação, publisher/consumer concretos em infraestrutura, subscriber de domínio separado do módulo de composição e execução resiliente fora da requisição HTTP. A geração da descrição terá seu próprio contrato/consumer; não deve ser adicionada como lógica dentro do controller de upload.

### 16.6 Gatilhos para editar e remover conhecimento

- Upload de arquivo: [`apps/server/src/domain/application/use-cases/upload-bot-file.ts`](../../apps/server/src/domain/application/use-cases/upload-bot-file.ts).
- Upload de site: [`apps/server/src/domain/application/use-cases/upload-bot-website.ts`](../../apps/server/src/domain/application/use-cases/upload-bot-website.ts).
- Edição de texto: [`apps/server/src/domain/application/use-cases/edit-document-text.ts`](../../apps/server/src/domain/application/use-cases/edit-document-text.ts).
- Remoção individual: [`apps/server/src/domain/application/use-cases/delete-data.ts`](../../apps/server/src/domain/application/use-cases/delete-data.ts).
- Remoção em lote: [`apps/server/src/domain/application/use-cases/delete-many-data.ts`](../../apps/server/src/domain/application/use-cases/delete-many-data.ts).
- Persistência/leitura do conteúdo processado: [`apps/server/src/infra/database/prisma/repositories/prisma-document-processing-repository.ts`](../../apps/server/src/infra/database/prisma/repositories/prisma-document-processing-repository.ts).

**Padrão a seguir:** caso de uso orquestra a intenção; regras de autorização e pertencimento ao bot ficam no fluxo de aplicação; não chamar o modelo de IA nesses caminhos síncronos. Upload/edição agenda depois de `READY`; remoção agenda depois da exclusão persistida.

### 16.7 Geração de resposta e montagem do prompt

- Busca do bot, recuperação de conhecimento e montagem da mensagem: [`apps/server/src/domain/application/use-cases/send-bot-message.ts`](../../apps/server/src/domain/application/use-cases/send-bot-message.ts).
- Montagem do prompt: [`apps/server/src/domain/application/ai/chat-prompt-builder.ts`](../../apps/server/src/domain/application/ai/chat-prompt-builder.ts).
- Uso da descrição na geração de perguntas: [`apps/server/src/domain/application/ai/starter-question-prompt-builder.ts`](../../apps/server/src/domain/application/ai/starter-question-prompt-builder.ts).
- Testes de fluxo do chat: [`apps/server/src/domain/application/use-cases/send-bot-message.spec.ts`](../../apps/server/src/domain/application/use-cases/send-bot-message.spec.ts).

**Padrão a seguir:** `SendBotMessageUseCase` lê detalhes atuais do bot por mensagem; `buildChatPrompt` recebe `BotDetails` e monta a mensagem `system`; a descrição atualizada deve ser consumida por esse caminho, sem endpoint ou alteração de protocolo de streaming. Testar prompt com e sem descrição e com `systemMessage` personalizado.

### 16.8 Cliente e mutation web

- Tipo compartilhado da resposta do bot: [`apps/web/src/api/bots/types.ts`](../../apps/web/src/api/bots/types.ts).
- Client de edição de configuração: [`apps/web/src/api/bots/edit-bot-max-messages-per-day.ts`](../../apps/web/src/api/bots/edit-bot-max-messages-per-day.ts).
- Hooks e invalidação de query: [`apps/web/src/hooks/use-bots.ts`](../../apps/web/src/hooks/use-bots.ts).
- Seção de limites que usa mutation de settings: [bot-message-limits-section.tsx](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/bot-message-limits-section.tsx>).

**Padrão a seguir:** client HTTP fino em `src/api/bots`, tipo explícito, hook encapsula mutation e atualização/invalidação de cache, componente controla feedback de loading/erro. Criar arquivo próprio para alterar a flag em vez de ampliar `edit-bot.ts`.

### 16.9 Editor do prompt padrão e personalização

- Editor atual: [bot-instructions-section.tsx](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/bot-instructions-section.tsx>).
- Formulário/orquestração do playground: [bot-playground.tsx](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/bot-playground.tsx>).
- Endpoint atual de atualização de comportamento: [`apps/server/src/infra/http/controllers/edit-bot-behavior.controller.ts`](../../apps/server/src/infra/http/controllers/edit-bot-behavior.controller.ts).
- Persistência do valor: [`apps/server/src/domain/application/use-cases/edit-bot-behavior.ts`](../../apps/server/src/domain/application/use-cases/edit-bot-behavior.ts).

**Padrão a seguir:** apresentar o padrão do código no editor como valor inicial efetivo sem gravá-lo ao apenas abrir a tela; salvar somente depois de edição explícita; ao restaurar o padrão, persistir `null`. Manter o schema e o caso de uso de comportamento existentes.

### 16.10 Testes de mensageria e casos de uso

- Teste unitário do subscriber: [`apps/server/src/domain/application/subscribers/on-document-processing-requested.spec.ts`](../../apps/server/src/domain/application/subscribers/on-document-processing-requested.spec.ts).
- Testes do consumer: [`apps/server/src/infra/messaging/rabbitmq/rabbitmq-process-document.consumer.spec.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-process-document.consumer.spec.ts).
- Teste E2E da integração RabbitMQ já existente: [`apps/server/src/infra/events/on-document-processing-requested.e2e-spec.ts`](../../apps/server/src/infra/events/on-document-processing-requested.e2e-spec.ts).
- Testes dos casos de uso de remoção: [`apps/server/src/domain/application/use-cases/delete-data.spec.ts`](../../apps/server/src/domain/application/use-cases/delete-data.spec.ts) e [`apps/server/src/domain/application/use-cases/delete-many-data.spec.ts`](../../apps/server/src/domain/application/use-cases/delete-many-data.spec.ts).

**Padrão a seguir:** testar regras de aplicação com doubles no `.spec.ts`; testar controllers por HTTP E2E; testar publisher/consumer pela fronteira de mensageria; não substituir integrações externas por fakes em testes E2E sem seguir a regra específica do backend.
