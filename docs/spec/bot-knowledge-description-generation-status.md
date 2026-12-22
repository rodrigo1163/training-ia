# Especificação: status da geração da descrição do bot

## Status

Proposta pronta para implementação.

## 1. Objetivo

Permitir que a pessoa usuária saiba quando a descrição automática da base de conhecimento do bot está sendo gerada, quando a geração terminou e quando ela falhou. O estado deve ser persistido no servidor e atualizado em tempo real na tela de Informações do bot por SSE.

Esta funcionalidade complementa [`bot-knowledge-description-auto-update.md`](./bot-knowledge-description-auto-update.md). A geração continua sendo uma operação assíncrona por bot, baseada no conjunto atual de documentos elegíveis. O status não representa o processamento de um documento individual.

## 2. Decisões

- O status pertence ao `Bot`, pois a descrição resultante é única por bot e pode agregar vários documentos.
- O texto continua em `Bot.description`; não criar outra coluna para o texto gerado.
- Persistir status e horário da última transição no banco.
- Usar `IDLE`, `PROCESSING`, `READY` e `FAILED`.
- `IDLE` é o estado inicial de bots novos e existentes após a migration. Uma descrição já existente não será tratada como resultado de uma geração acompanhada pelo novo fluxo.
- Publicar eventos SSE em mudanças de estado e enviar o estado persistido ao conectar, para cobrir conexões abertas depois do início do job.
- A interface mostra o estado no topo do campo de descrição na seção Informações do bot.
- Mensagem de falha na interface é genérica. Não expor mensagem interna do provedor, prompt, conteúdo dos documentos ou stack trace.
- Falha de geração mantém a descrição válida anterior, seguindo o comportamento já especificado para a descrição automática.
- A implementação deve preservar a verificação de fingerprint existente: um resultado baseado em fontes que mudaram durante a geração não pode substituir uma descrição mais atual.

## 3. Experiência esperada

Na seção **Informações do bot**, acima do editor de descrição, exibir um indicador discreto:

| Estado | Apresentação |
| --- | --- |
| `IDLE` | Não exibir aviso de execução; a descrição atual permanece editável conforme a configuração. |
| `PROCESSING` | Indicador de carregamento e texto como “Atualizando descrição da base de conhecimento…”. |
| `READY` | Confirmação breve como “Descrição atualizada”. Pode desaparecer após alguns segundos ou na próxima mudança de estado. |
| `FAILED` | Aviso como “Não foi possível atualizar a descrição. A descrição anterior foi mantida.” |

O estado de geração não deve bloquear o restante da página nem o formulário do bot. Enquanto a geração ocorre, a descrição anterior continua visível. A atualização da descrição retornada pelo servidor deve sincronizar o valor do formulário sem apagar uma edição local não salva; se o formulário estiver sujo, preservar a edição local e aplicar os dados remotos conforme a política já usada pela tela.

## 4. Schema e migration

Adicionar um enum Prisma e dois campos no modelo `Bot`:

```prisma
enum KnowledgeDescriptionStatus {
  IDLE
  PROCESSING
  READY
  FAILED
}

model Bot {
  // campos existentes
  description                            String?                     @db.Text
  autoUpdateKnowledgeDescription         Boolean                     @default(true)
  knowledgeDescriptionStatus             KnowledgeDescriptionStatus  @default(IDLE)
  knowledgeDescriptionStatusUpdatedAt    DateTime                    @default(now())
}
```

### Semântica dos campos

- `knowledgeDescriptionStatus`: estado atual da última geração agendada/concluída para o bot.
- `knowledgeDescriptionStatusUpdatedAt`: instante da última transição de status. Serve para sincronização e para que o cliente ignore evento mais antigo; não é um log nem histórico de execuções.
- `description`: conteúdo atual da descrição; não é apagado em falha.

A migration deve ser aditiva e declarar os defaults no SQL. Bots existentes recebem `IDLE` e o horário de migração. Não executar geração de IA nem backfill de descrições durante a migration. Não é necessário campo público para guardar erro técnico.

O tipo gerado do Prisma deve ser atualizado pelo fluxo existente do projeto após editar o schema. `IDLE` é obrigatório no enum para representar bots ainda sem uma geração acompanhada; `READY` não deve ser usado como default só porque uma descrição antiga já existe.

## 5. Máquina de estados

```text
IDLE ── pedido aceito ───────────────> PROCESSING
READY ── nova mudança elegível ──────> PROCESSING
FAILED ─ nova mudança elegível ──────> PROCESSING
PROCESSING ─ geração salva ──────────> READY
PROCESSING ─ falha da geração ───────> FAILED
PROCESSING ─ fontes mudaram ─────────> PROCESSING (resultado descartado; novo job/execução deve refletir o estado atual)
```

Regras complementares:

1. A mudança para `PROCESSING` deve ocorrer antes de publicar o job para que o estado seja visível sem depender do momento em que o consumer começa.
2. Se a publicação falhar, marcar `FAILED` e publicar a transição. O subscriber atual registra e engole a exceção de publicação; ele precisará encaminhar a falha ao fluxo de status, sem deixar o bot em `PROCESSING`.
3. Em sucesso, gravar a descrição e `READY` de forma coordenada. Se não houver fontes prontas, limpar `description` conforme a spec existente e concluir como `READY`.
4. Em erro da IA ou persistência, marcar `FAILED`, manter a descrição anterior e publicar a transição. O consumer pode continuar confirmando a mensagem conforme o padrão atual, desde que a falha tenha sido persistida.
5. Se a configuração automática for desligada antes da gravação, não salvar a descrição gerada. A execução deve encerrar em um estado terminal coerente, sem publicar um sucesso que não foi aplicado.
6. Se o fingerprint mudar durante a geração, descartar o texto gerado. O fluxo deve assegurar que uma execução para as fontes mais recentes seja agendada ou permaneça na fila; não deixar a interface indefinidamente em `PROCESSING`.
7. Uma execução duplicada não deve regredir o estado de uma execução mais recente. A gravação e as transições precisam estar condicionadas à execução/entrada vigente ou a uma estratégia equivalente de serialização por bot.

## 6. Fluxo de aplicação e mensageria

### Solicitação

O fluxo existente de mudança de conhecimento continua decidindo se a atualização automática está ligada e publicando na fila `bot.knowledge-description`. Antes da publicação, persistir `PROCESSING` e publicar o evento correspondente. A mensagem continua pequena e contendo o `botId`; não transportar conteúdo de documentos nem dados de status como fonte de verdade.

### Execução

O `GenerateKnowledgeDescriptionUseCase` continua carregando fontes prontas e validando o fingerprint. Deve passar a coordenar as transições terminais e a atualização da descrição. Atualizações condicionais precisam evitar que resultado antigo ou job duplicado sobrescreva uma execução mais recente. Se necessário, incluir identificador/versionamento de execução no payload e persistência; essa escolha deve seguir a estratégia mais simples compatível com a concorrência do worker atual.

### Evento de status

Criar contrato Zod versionado pela estrutura existente, com evento `bot.knowledge-description.status.updated`, pelo menos com:

```ts
{
  type: "bot.knowledge-description.status.updated";
  botId: string;
  status: "IDLE" | "PROCESSING" | "READY" | "FAILED";
  updatedAt: string;
}
```

O publisher de status envia o evento pelo Redis e o hub o valida/distribui para listeners do `botId`, espelhando o fluxo existente de status de documentos. Não reutilizar o contrato de documento: o estado e o identificador são diferentes.

## 7. API SSE e autorização

Adicionar endpoint SSE autenticado e autorizado pela organização, no escopo do bot. Rota proposta:

```http
GET /organization/:orgSlug/bots/:botSlug/knowledge-description/events
Accept: text/event-stream
```

O controller deve usar `OrganizationGuard`, `OrganizationMemberContext` e resolver `botSlug` dentro do `orgId` do membro, como o endpoint atual de status de documentos. A autorização não pode depender somente de um `botId` arbitrário enviado pelo cliente.

Ao conectar:

1. Resolver o bot e seu estado atual.
2. Registrar o listener do hub.
3. Emitir `connected` com `botId` e uma fotografia atual `{ status, updatedAt }`.
4. Emitir heartbeat periódico no padrão atual.
5. Remover listener e timer ao fechar a conexão.

Registrar o listener antes de consultar/enviar a fotografia, ou reconciliar timestamps, para não perder uma transição entre a leitura inicial e a inscrição. A resposta normal de detalhes do bot também inclui o status e timestamp, permitindo renderização inicial antes do SSE.

## 8. Contrato HTTP de leitura e Web

Adicionar ao tipo/resposta de bot:

```ts
knowledgeDescriptionStatus: "IDLE" | "PROCESSING" | "READY" | "FAILED";
knowledgeDescriptionStatusUpdatedAt: string;
```

Incluir ambos no `BotDetails`, mapper e `BotPresenter`, e no tipo `Bot` do web. A UI inicializa pelo payload atual do bot e depois acompanha o SSE.

No front-end:

1. Criar client EventSource em `apps/web/src/api/bots` com `withCredentials: true`.
2. Validar payload recebido antes de alterar estado, ignorando JSON inválido, botId diferente ou timestamp anterior ao cache atual.
3. Criar hook na pasta `apps/web/src/hooks` que abra e feche a conexão conforme `orgSlug` e `botSlug`.
4. Ao receber evento, atualizar/invalidate a query de detalhes do bot com a estratégia React Query usada por `useFetchDataEvents`.
5. Renderizar componente de status pequeno na seção Informações do bot, acima do editor da descrição.
6. Não tratar o evento `connected` como sucesso da geração; ele carrega o estado persistido atual.
7. Mostrar falha genérica e não limpar a descrição anterior.

## 9. Organização de código esperada

### Server

- Schema Prisma e migration aditiva.
- Entidade/projeção de bot, repository contract e implementação Prisma/mappers.
- Presenter e tipos de resposta do bot.
- Contrato, publisher Redis e hub/subscription do evento de status.
- Atualização do disparo RabbitMQ para persistir/publicar `PROCESSING` e cobrir falha na publicação.
- Atualização de `GenerateKnowledgeDescriptionUseCase` para terminais `READY`/`FAILED` e consistência de concorrência.
- Controller SSE e registro no módulo HTTP.
- Registro de providers/módulos de messaging, seguindo a separação existente.

### Web

- Tipos de bot e contrato do evento.
- Client SSE e parser.
- Hook de assinatura/invalidação do cache.
- Componente de status na seção de Informações do bot.
- Integração no componente de página/playground que já dispõe de `orgSlug` e `botSlug`.

Os nomes finais devem seguir a organização atual do repositório e manter TypeScript estrito, contratos validados e dependências apontadas para dentro: domínio/aplicação não deve importar Prisma, Nest HTTP ou Redis.

## 10. Testes exigidos

### Domínio e persistência

- Bot novo usa `IDLE` e timestamp válido.
- Mapper Prisma preserva os dois campos em leitura e escrita.
- Início da geração persiste `PROCESSING` antes da publicação da mensagem.
- Falha de publicação termina em `FAILED`.
- Geração concluída persiste descrição e `READY`.
- Base sem fontes limpa a descrição e termina em `READY`.
- Falha da geração termina em `FAILED` e preserva a descrição anterior.
- Desativação automática e fingerprint alterado não salvam resultado obsoleto.
- Job antigo/duplicado não sobrescreve status ou descrição mais recente.

### Mensageria e SSE

- Contrato aceita os quatro estados e rejeita payload malformado.
- Publisher envia transições de status no canal Redis esperado.
- Hub entrega somente eventos do bot inscrito e remove listener no unsubscribe.
- SSE autoriza membro da organização correta, rejeita bot inexistente/fora da organização, emite fotografia atual, evento de atualização e heartbeat, e limpa recursos no encerramento.
- Testar a corrida entre conexão e transição para garantir que o estado mais recente chega ao cliente.

### Web

- Parser valida status, `botId` e timestamp.
- Hook abre/fecha EventSource e aplica evento do bot correto.
- Evento atrasado não regride o cache.
- `PROCESSING`, `READY` e `FAILED` têm apresentação acessível; `IDLE` não apresenta falso sucesso.
- Falha mantém a descrição anterior e não substitui alterações locais não salvas.

Usar specs unitárias para regras da aplicação, E2E HTTP para controller e os testes de fronteira de messaging já usados pelo repositório. Não introduzir bibliotecas novas para SSE.

## 11. Critérios de aceite

1. O banco mantém um status por bot e timestamp de transição.
2. Uma mudança elegível persiste `PROCESSING` e emite evento antes de a geração terminar.
3. O resultado aplicado produz `READY`; falha produz `FAILED` e mantém o texto anterior.
4. Abrir a tela durante ou depois do job mostra o estado atual, mesmo que o evento inicial tenha ocorrido antes da conexão SSE.
5. A seção de Informações do bot atualiza o indicador em tempo real sem refresh manual.
6. O evento e o endpoint respeitam o isolamento da organização.
7. Jobs obsoletos não regridem nem sobrescrevem resultado mais recente.

## 12. Fora de escopo

- Status individual de cada documento para esta geração.
- Percentual de progresso da chamada de IA.
- Histórico de execuções e mensagens técnicas de erro expostas ao usuário.
- Botão de regeneração manual.
- Backfill de status/descrições ou geração de IA na migration.
- Substituição do SSE existente de documentos ou mudança do fluxo de upload.

## 13. Referências

Ver [`bot-knowledge-description-generation-status-references.md`](./bot-knowledge-description-generation-status-references.md) para os arquivos existentes que definem os padrões de código, persistência, fila, SSE e UI a seguir.
