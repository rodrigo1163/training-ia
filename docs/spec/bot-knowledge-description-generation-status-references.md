# Referências: status da geração da descrição do bot

Este documento registra os pontos existentes do sistema que orientam a implementação descrita em [`bot-knowledge-description-generation-status.md`](./bot-knowledge-description-generation-status.md). A intenção é seguir as convenções já adotadas para entidades, persistência, processamento em fila, eventos SSE, React Query e feedback visual.

## 1. Funcionalidade alvo existente

### Geração da descrição

- [`generate-knowledge-description.ts`](../../apps/server/src/domain/application/use-cases/generate-knowledge-description.ts): lê fontes elegíveis, limita conteúdo, calcula fingerprint, gera texto, verifica se as fontes continuam atuais e atualiza `Bot.description`.
- [`generate-knowledge-description.spec.ts`](../../apps/server/src/domain/application/use-cases/generate-knowledge-description.spec.ts): testes unitários do caso de uso.
- [`knowledge-description.ts`](../../apps/server/src/domain/application/messaging/contracts/knowledge-description.ts): nome da fila, validação da mensagem e payload atual por `botId`.
- [`knowledge-description-publisher.ts`](../../apps/server/src/domain/application/messaging/knowledge-description-publisher.ts): contrato de publisher da fila.
- [`rabbitmq-knowledge-description-publisher.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-knowledge-description-publisher.ts): publisher RabbitMQ concreto.
- [`rabbitmq-knowledge-description.consumer.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-knowledge-description.consumer.ts): consumer que chama o caso de uso e confirma a mensagem.
- [`on-knowledge-description-update-requested.ts`](../../apps/server/src/domain/application/subscribers/on-knowledge-description-update-requested.ts): subscriber que verifica a configuração automática e agenda a geração.

**Aplicação ao trabalho:** adicionar as transições de status aos fluxos de agendamento e execução que já existem. Preservar geração a partir da base atual e a proteção de fingerprint. O caso de uso, subscriber e consumer são os pontos centrais para manter o status terminal correto em sucesso, falha e publicação rejeitada.

## 2. Persistência e migrações

- [`schema.prisma`](../../apps/server/prisma/schema.prisma): modelo `Bot`, que já guarda `description` e `autoUpdateKnowledgeDescription`.
- [`20261221120000_add_bot_knowledge_description_auto_update/migration.sql`](../../apps/server/prisma/migrations/20261221120000_add_bot_knowledge_description_auto_update/migration.sql): migration aditiva recente no mesmo modelo.
- [`bot.ts`](../../apps/server/src/domain/enterprise/entities/bot.ts): entidade de domínio do bot.
- [`bot-details.ts`](../../apps/server/src/domain/enterprise/entities/value-objects/bot-details.ts): projeção de detalhes consumida em diferentes fluxos.
- [`prisma-bot-mapper.ts`](../../apps/server/src/infra/database/prisma/mappers/prisma-bot-mapper.ts): conversão explícita entre modelo Prisma e domínio/projeção.
- [`prisma-bot-repository.ts`](../../apps/server/src/infra/database/prisma/repositories/prisma-bot-repository.ts): implementação do contrato do repositório e updates condicionais já usados para descrição.

**Aplicação ao trabalho:** adicionar enum `KnowledgeDescriptionStatus` e campos `knowledgeDescriptionStatus` e `knowledgeDescriptionStatusUpdatedAt` ao modelo `Bot`. A migration deve ser aditiva, criar o enum no PostgreSQL, adicionar os campos com defaults e não disparar jobs. Mapear explicitamente os novos campos em todas as leituras de bot e nas atualizações de status. O valor inicial proposto é `IDLE`, mesmo para bots com descrição pré-existente.

## 3. Publicação e distribuição de status SSE

- [`document-status.ts`](../../apps/server/src/domain/application/messaging/contracts/document-status.ts): contrato Zod do evento terminal de documento.
- [`document-status-publisher.ts`](../../apps/server/src/domain/application/messaging/document-status-publisher.ts): porta de publicação de eventos da aplicação.
- [`document-status-events.ts`](../../apps/server/src/domain/application/messaging/document-status-events.ts): contrato do hub de eventos e listener.
- [`redis-document-status-publisher.ts`](../../apps/server/src/infra/messaging/redis/redis-document-status-publisher.ts): publicação Redis e tratamento de falha da entrega do evento.
- [`redis-document-status-event-hub.ts`](../../apps/server/src/infra/messaging/redis/redis-document-status-event-hub.ts): validação/distribuição do evento recebido e inscrição por bot.
- [`document-status-events.controller.ts`](../../apps/server/src/infra/http/controllers/document-status-events.controller.ts): criação do Observable SSE, evento `connected`, heartbeat e cleanup.
- [`http.module.ts`](../../apps/server/src/infra/http/http.module.ts): registro do controller SSE.

**Aplicação ao trabalho:** criar um contrato distinto para status da descrição com `botId`, estado e `updatedAt`; usar publisher/hub por bot; manter o evento de documentos intacto. O controller deve reutilizar autorização por organização, evento `connected`, heartbeat e remoção da assinatura ao fechar. Ao conectar, enviar o estado persistido atual para que a tela também funcione após recarregar.

**Limite do padrão atual:** o evento de documentos é terminal (`READY`/`FAILED`) e o estado inicial vem da consulta da lista/detalhes. O novo fluxo precisa comunicar também `PROCESSING`, então não copiar a enumeração atual de documento; seguir o transporte e organização atuais com contrato próprio.

## 4. SSE no front-end e cache

- [`fetch-data-events.ts`](../../apps/web/src/api/bots/fetch-data-events.ts): criação de `EventSource` com credenciais e parser defensivo do evento.
- [`use-fetch-data-events.ts`](../../apps/web/src/hooks/use-fetch-data-events.ts): ciclo de vida do EventSource, listeners nomeados e atualização/invalidação React Query.
- [`use-bots.ts`](../../apps/web/src/hooks/use-bots.ts): query key dos detalhes do bot e mutations que mantêm o cache.
- [`fetch-bot.ts`](../../apps/web/src/api/bots/fetch-bot.ts): client de leitura de detalhes do bot.
- [`types.ts`](../../apps/web/src/api/bots/types.ts): tipos explícitos de `Bot` e evento de status de documento.

**Aplicação ao trabalho:** criar client/parser e hook próprios para status da descrição, usar `withCredentials`, fechar conexão no cleanup e sincronizar `botQueryKey(orgSlug, botSlug)`. Validar todos os campos recebidos e ignorar evento de outro bot ou timestamp anterior. A query inicial do bot fornece o estado ao montar; SSE mantém o cache atualizado.

## 5. Controller e autorização

- [`document-status-events.controller.ts`](../../apps/server/src/infra/http/controllers/document-status-events.controller.ts): exemplo completo de controller SSE autenticado por organização.
- [`organization.guard.ts`](../../apps/server/src/infra/http/guards/organization.guard.ts): validação de pertencimento à organização.
- [`organization-member.decorator.ts`](../../apps/server/src/infra/http/decorators/organization-member.decorator.ts): contexto do membro autenticado.
- [`get-bot.ts`](../../apps/server/src/domain/application/use-cases/get-bot.ts): leitura do bot por slug e organização.

**Aplicação ao trabalho:** a nova rota deve derivar o bot pela combinação `botSlug` + `orgId` do membro autenticado. Não aceitar `botId` sem validar organização. Reutilizar os mapeamentos de `ResourceNotFoundError` adotados pelo controller existente.

## 6. Apresentação do bot e tela

- [`bot-presenter.ts`](../../apps/server/src/infra/http/presenters/bot-presenter.ts): contrato HTTP público dos detalhes de bot.
- [`bot-information-section.tsx`](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/bot-information-section.tsx>): campo de descrição e controle da configuração automática.
- [`sections.tsx`](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/sections.tsx>): composição das seções e passagem das propriedades do bot.
- [`bot-playground.tsx`](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/bot-playground/bot-playground.tsx>): composição da tela e acesso aos parâmetros da rota.
- [`document-status-badge.tsx`](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/document-status-badge.tsx>): apresentação visual de status de documentos.
- [`button-spinner.tsx`](../../apps/web/src/components/button-spinner.tsx): spinner compartilhado para operação pendente.

**Aplicação ao trabalho:** apresentar o estado acima do editor de descrição, na seção existente. Manter a composição da tela e passar status como dado explícito. Usar componentes e tokens de UI já existentes; não acrescentar biblioteca. O badge de documento é referência de estilo, não de vocabulário: o status da descrição precisa mostrar `PROCESSING`, `READY` e `FAILED`.

## 7. Upload: progresso local e processamento no servidor

- [`upload-file.ts`](../../apps/web/src/api/bots/upload-file.ts): usa `XMLHttpRequest.upload` para medir bytes enviados.
- [`file-upload.tsx`](<../../apps/web/src/routes/(private)/org/$orgSlug/bots/-components/file-upload.tsx>): estado de upload local por arquivo e feedback de sucesso/erro da requisição.
- [`use-fetch-data-events.ts`](../../apps/web/src/hooks/use-fetch-data-events.ts): acompanha separadamente o processamento assíncrono do documento via SSE.

**Aplicação ao trabalho:** a descrição deve seguir o ciclo persistido do processamento assíncrono (status no servidor + SSE). A porcentagem do XHR só representa bytes transferidos e não deve ser reutilizada como se medisse a geração da descrição.

## 8. Testes e estilo de integração

- [`document-status-events.controller.e2e-spec.ts`](../../apps/server/src/infra/http/controllers/document-status-events.controller.e2e-spec.ts): teste E2E do endpoint SSE de documentos.
- [`redis-document-status-publisher.ts`](../../apps/server/src/infra/messaging/redis/redis-document-status-publisher.ts): implementação atual do publisher de status.
- [`redis-document-status-event-hub.ts`](../../apps/server/src/infra/messaging/redis/redis-document-status-event-hub.ts): implementação atual de inscrição/distribuição do hub.
- [`rabbitmq-knowledge-description.consumer.ts`](../../apps/server/src/infra/messaging/rabbitmq/rabbitmq-knowledge-description.consumer.ts): padrão real do consumer de descrição.
- [`on-document-processing-requested.spec.ts`](../../apps/server/src/domain/application/subscribers/on-document-processing-requested.spec.ts): regra do subscriber separada da infraestrutura.

**Aplicação ao trabalho:** cobrir regras de transição nos testes unitários de aplicação, autorização/stream no E2E HTTP e adicionar cobertura de contrato/pub-sub para os novos adapters, seguindo as convenções locais. Para web, testar parser/hook/componente no padrão já presente no package; manter casos inválidos e cleanup explícitos.

## 9. Regra arquitetural a preservar

- Camadas de domínio e aplicação dependem de contratos próprios, não de Prisma, Nest HTTP, Redis ou RabbitMQ.
- Prisma, Redis, RabbitMQ e controllers ficam em infraestrutura.
- Mensagens de fila e SSE têm schemas Zod e tipos de evento explícitos.
- A autorização HTTP usa organização validada, não identificador opaco enviado pelo cliente.
- Mudanças na base continuam respondendo sem esperar a geração de IA.
- Status é projeção do trabalho atual do bot; não é histórico de job nem status de documento.
- Descrição anterior continua disponível em falha; detalhes técnicos ficam nos logs do servidor.
