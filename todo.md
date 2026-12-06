<!-- Upload -->
[x] Adicionar upload de .doc
[] Adicionar upload de .docx
[] Adicionar "Up to 20 MB supported"
[] Adicionar warning: "Ensure PDF text is selectable when uploading."
[] Adcionar Total size: 10MB
[] Remove o textarea e adicionar o text de preview e edit formatado
[] Adicionar detalhes sobre o documento como: Size.
[] Adicionar um chat bot na plataforma para ser o meu assistente de fato.
[] Adicionar retry e dead-letter queue para o processamento de documentos no RabbitMQ

## Billing, Stripe e quotas — pendências após o commit `c1f3c8c`

### Prioridade alta — resolver antes de liberar cobranças

- [ ] Configurar o Customer Portal na conta Stripe de teste: `subscription_update.enabled` está `false`. Habilitar upgrade e downgrade, validar upgrade imediato após confirmação financeira, downgrade ao fim do período e cancelamento ao fim do período. Confirmar se o Portal suporta essas regras com os preços atuais antes de alterar o fluxo.
- [ ] Tornar o processamento dos webhooks consistente sob concorrência: serializar atualizações por assinatura/organização, lidar com eventos fora de ordem, impedir reprocessamento simultâneo do mesmo `event.id` e garantir recuperação quando a atualização local ou a marcação do evento falhar.
- [ ] Garantir trial único de 7 dias por organização mesmo com Checkout concorrente, webhook atrasado/ausente, troca de plano ou nova contratação. A criação de uma sessão não concluída não deve consumir o trial. Validar `trialUsedAt` e impedir assinatura duplicada no Stripe e no banco.

### Prioridade média — confiabilidade e operação

- [ ] Contar os três dias configuráveis de tolerância de inadimplência a partir do vencimento não pago, usando os dados da fatura; hoje o cálculo usa a data do evento recebido.
- [ ] Implementar reconciliação periódica entre Stripe e banco local, incluindo assinaturas expiradas, trials encerrados sem pagamento e webhooks perdidos ou com falha.
- [ ] Recuperar reservas de sources que ficarem pendentes após falha na confirmação, sem excluir documentos ou arquivos já persistidos. Definir limpeza segura para reservas expiradas.
- [ ] Configurar as chaves e o segredo de webhook no ambiente de teste e validar Checkout, retorno e Portal ponta a ponta. Não usar as credenciais de produção.

### Testes necessários

- [ ] Testar contratação, trial único, Checkout concorrente, assinatura duplicada, renovação mensal de quota em plano anual, upgrade e downgrade sem zerar consumo, cancelamento e retorno ao Free.
- [ ] Testar webhooks duplicados e fora de ordem, falha e reprocessamento, reconciliação, inadimplência e vencimento sem webhook imediato.
- [ ] Testar concorrência e isolamento entre organizações nas quotas de bots, sources e mensagens; restrição de recursos excedentes e recuperação do acesso após upgrade.

## Auditoria dos testes E2E — alinhar ao padrão do nest-clean

### Estrutura comum

- [x] Mover `createAuthenticatedTestContext(app)` do `beforeAll` para dentro de cada `test` autenticado. O `beforeAll` deve somente compilar o módulo, obter factories/Prisma e inicializar o app.
- [x] Garantir que cada teste autenticado crie sua própria sessão, organização e dados de cenário, evitando estado compartilhado entre casos.
- [x] Manter uma única suite `describe` por arquivo e nomes de teste iniciando com `[METHOD] /rota`; casos adicionais de autenticação, isolamento e erro permanecem na mesma suite quando cobrem o contrato HTTP do controller.
- [x] Separar os fluxos agregados de billing dos testes individuais de controller; manter `billing-flow.e2e-spec.ts` como pendência de integração externa até existir o ambiente Stripe de teste.
- [x] Padronizar as assertions para validar status/corpo e, quando aplicável, o efeito persistido no Prisma; os status são validados pelo `.expect()` do Supertest e os corpos/efeitos pelas assertions do Vitest.
- [x] Revisar os casos extras de autenticação/erro em `fetch-chat-conversations`, `fetch-chat-messages` e `get-bot-question-timeline`; eles permanecem como fluxos HTTP explícitos e agora também usam o prefixo `[METHOD] /rota`.
- [x] Padronizar nomes de testes que ainda não começam com `[METHOD]`, como o teste de streaming de `send-bot-message`.
- [x] Revisar o teardown: cada app E2E fecha no `afterAll`, os adaptadores externos têm limpeza própria quando implementada e o schema/Prisma continuam sob responsabilidade de `test/setup-e2e.ts`.

### Autenticação

- [x] Aplicar a regra de autenticação dentro do teste aos controllers autenticados: `create-bot`, `delete-bot`, `delete-data`, `delete-many-data`, `document-status-events`, `edit-bot`, `edit-bot-chat-config`, `edit-bot-deployment`, `edit-document-text`, `fetch-bots`, `fetch-chat-conversations`, `fetch-chat-messages`, `fetch-data`, `get-billing`, todos os analytics, `get-bot`, `get-bot-deployment`, `get-data-file`, `get-document-details`, `publish-bot-deployment` e todos os uploads protegidos.
- [x] Não substituir Better Auth por JWT apenas para imitar o `nest-clean`: usar `createAuthenticatedTestContext` dentro de cada teste, porque ele cria a sessão e a organização pelo fluxo real da aplicação.
- [x] Usar `request(app.getHttpServer())` nos endpoints públicos e `auth.agent` somente nos endpoints que precisam da sessão Better Auth.

### Factories Prisma que faltam

- [x] Criar `OrganizationFactory` injetável com `makePrismaOrganization`.
- [x] Criar `OrganizationBillingFactory` injetável com `makePrismaOrganizationBilling`.
- [x] Criar `BotDeploymentFactory` injetável com `makePrismaBotDeployment`.
- [x] Criar `ChatConversationFactory` injetável com `makePrismaChatConversation`.
- [x] Criar `ChatMessageFactory` injetável com `makePrismaChatMessage`/`makePrismaChatMessages`.
- [x] Criar `DocumentContentFactory` para os cenários que faziam `prisma.documentContent.create` diretamente.
- [x] Criar factories para `GeneratedStarterQuestion` e `GeneratedStarterQuestionUsage`; a integração E2E de starter questions continua aguardando IA real.
- [x] Registrar somente as factories usadas no arquivo em `providers` e obtê-las com `moduleRef.get`, como no `nest-clean`.
- [x] Substituir os writes diretos de cenário nos E2Es de controllers e repositórios por factories e mappers correspondentes.

### Integrações externas — não substituir por memória em E2E

Estes itens não devem ser resolvidos com `FakeUploader`, `FakePaymentProvider`, `ChatModelFactory` fake, `BillingEventHub` fake ou `BillingEventPublisher` fake dentro de E2E. Os fakes continuam apropriados para testes de use case e unidade de adaptador.

- [ ] Stripe: substituir os `overrideProvider(PaymentProvider)` de `billing-flow`, `create-billing-checkout`, `create-billing-portal` e `get-billing-plans` por uma estratégia de integração Stripe de teste, com chaves/fixtures controladas e limpeza dos recursos.
- [ ] Stripe webhook: validar assinatura real de teste, evento real/fixture assinado e processamento com o provider real; não usar `FakePaymentProvider` no E2E de `stripe-webhook`.
- [ ] OpenRouter/IA: substituir os overrides de `ChatModelFactory` e `KnowledgeRetriever` no E2E de `generate-starter-question` por uma integração controlada com o ambiente de teste, ou documentar o cenário como bloqueado até existir um ambiente de IA de teste.
- [ ] OpenRouter/streaming: revisar `send-bot-message.controller.e2e-spec.ts`, que depende de resposta real do modelo; definir credencial, modelo, timeout e custo máximos do ambiente de teste.
- [ ] Redis/RabbitMQ: substituir os overrides de `BillingEventHub`/`BillingEventPublisher` e revisar os controllers de eventos para executarem contra serviços de teste reais, preferencialmente containers isolados.
- [ ] R2/storage: converter os E2E novos de avatar e documentos que usam `FakeUploader` para o mesmo `R2TestStorage` real já usado pelos uploads existentes: `get-public-chat-avatar`, `get-public-organization-logo`, `get-public-user-avatar`, `upload-bot-avatar`, `remove-bot-avatar`, `upload-docs-bot` e `upload-docxs-bot`.
- [ ] Definir limpeza dos objetos externos criados por cada teste e garantir que o teste falhe de forma clara quando as credenciais de integração não estiverem configuradas.

### Cobertura e execução

- [x] Manter um `.e2e-spec.ts` para cada um dos 49 controllers; os quatro antigos `.controller.spec.ts` foram removidos por serem testes diretos de controller.
- [ ] Executar todos os E2E depois de disponibilizar PostgreSQL em `127.0.0.1:5433`, Redis, RabbitMQ, R2 e as integrações externas necessárias.
- [x] Separar os testes de domínio/use case, que podem usar memória, dos testes de controller, que passam pela aplicação Nest e por HTTP real.
