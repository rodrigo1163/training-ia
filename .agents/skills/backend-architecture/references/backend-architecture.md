# Arquitetura do backend

## Escopo

Estas regras se aplicam a:

- `apps/server/`;
- `apps/worker/`;
- `packages/contracts/`;
- `packages/database/`;
- `packages/storage/`;
- qualquer outro package compartilhado diretamente pelo server e pelo worker.

`packages/ui/` não faz parte destas regras de backend.

Não criar `packages/domain` apenas para centralizar entidades. Um conceito só deve ir para `packages/` quando for realmente compartilhado por server e worker e não depender de uma aplicação específica.

## Dependências

As dependências seguem esta direção:

```text
infra → application → enterprise → core
```

Regras:

- `enterprise` não importa NestJS, Prisma, HTTP, Redis, RabbitMQ, IA, storage ou classes de `infra`;
- `enterprise` pode usar as primitivas genéricas de `apps/server/src/core/`;
- `application` contém casos de uso, contratos de persistência e contratos de capacidades externas;
- `application` não importa implementações de `infra`;
- `infra` implementa contratos da aplicação e faz a composição do NestJS;
- controllers não acessam Prisma, Redis, RabbitMQ ou providers externos diretamente;
- mappers traduzem entre modelos externos e objetos de domínio;
- no server atual, o schema, as migrations e o cliente gerado do Prisma ficam em `apps/server/prisma/`;
- os repositórios, o serviço Prisma e os mappers ficam em `apps/server/src/infra/database/prisma/`;
- `packages/database` só deve receber código Prisma quando ele for realmente compartilhado por mais de uma aplicação.

O uso de `@Injectable()` em casos de uso e contratos abstratos é permitido para integração com o NestJS. Isso não autoriza importar infraestrutura para dentro do domínio.

## Hierarquia das aplicações

O server e o worker devem seguir a mesma arquitetura-base:

```text
apps/<app>/src/
├── domain/
│   ├── enterprise/
│   │   ├── entities/
│   │   │   └── value-objects/
│   │   └── events/
│   └── application/
│       ├── ai/
│       ├── content/
│       ├── messaging/
│       ├── repositories/
│       ├── storage/
│       ├── subscribers/
│       └── use-cases/
└── infra/
    ├── app.module.ts
    ├── ai/
    ├── auth/                 # quando aplicável
    ├── connections/
    ├── content/              # quando aplicável
    ├── database/
    ├── env/
    ├── events/               # módulos de composição de subscribers
    ├── http/                 # quando aplicável
    └── messaging/
```

Nesta base, os value objects ficam dentro de `enterprise/entities/value-objects/`, seguindo a organização do bounded context. Não criar uma pasta de value objects no nível de `enterprise/`.

Não usar uma pasta genérica `domain/application/services` para todos os contratos. Organize cada contrato diretamente por capacidade:

- `application/ai/`: modelos de chat, embeddings e outros contratos de IA;
- `application/content/`: extração, divisão ou transformação de conteúdo;
- `application/messaging/`: publicação e consumo representados como capacidades da aplicação;
- `application/repositories/`: contratos de persistência e consultas;
- `application/storage/`: upload, download e remoção de objetos;
- `application/subscribers/`: handlers de eventos de domínio;
- `application/use-cases/`: orquestrações de uma intenção de negócio.

Não criar `ports/` como camada adicional. As pastas de capacidade dentro de `application` já são os contratos da aplicação.

Implementações concretas ficam em `infra` na pasta correspondente. Exemplos:

```text
domain/application/ai/embedding-generator.ts
infra/ai/openrouter-embedding-generator.ts

domain/application/content/website-text-extractor.ts
infra/content/cheerio-website-text-extractor.ts

domain/application/storage/uploader.ts
infra/http/storage/r2-storage.ts
```

Contratos usados como token de injeção do NestJS devem ser `abstract class`, porque interfaces TypeScript não existem em runtime. Interfaces e types continuam apropriados para dados de entrada, saída e estruturas internas.

## Packages compartilhados

### `core` do server

No estado atual, `apps/server/src/core/` contém primitivas reutilizáveis e independentes de negócio:

- `Entity`;
- `AggregateRoot`;
- `ValueObject`;
- `UniqueEntityId`;
- `Either`;
- eventos e infraestrutura genérica de eventos;
- tipos genéricos, como paginação;
- erros genéricos, como recurso não encontrado ou operação não permitida.

Não existe `packages/core/` neste workspace. Só extraia essas primitivas para um package se outra aplicação realmente precisar compartilhá-las.

Não colocar em `core` erros específicos de bot, documento ou chat. `BotAlreadyExistsError` e `BotNotEmptyError`, por exemplo, já pertencem à aplicação do server.

### `packages/contracts`

Contém contratos compartilhados entre aplicações ou processos. Hoje inclui o catálogo de modelos de chat, códigos de erro e tipos de estilo usados por web e server. Quando houver mensagens compartilhadas entre server e worker, também poderá incluir:

- payloads RabbitMQ;
- payloads Redis;
- nomes de canais e estados transmitidos;
- tipos que precisam ser idênticos nos dois processos.

Não colocar aqui entidades, casos de uso ou portas específicas de uma aplicação.

Um pacote de contratos puro em TypeScript não é automaticamente uma dependência de infraestrutura. Ainda assim, quando o domínio importa um tipo ou constantes de um contrato público, passa a acompanhar as mudanças desse contrato. Mantenha invariantes e conceitos de negócio sob responsabilidade do domínio e faça a conversão para contratos de comunicação na borda quando as representações tiverem motivos diferentes para mudar.

### `packages/database`

Só deve conter infraestrutura de banco quando ela for compartilhada por mais de uma aplicação. No estado atual, o schema, migrations e cliente Prisma do server permanecem em `apps/server/prisma/`; regras de negócio nunca devem depender diretamente do schema Prisma.

### `packages/storage`

Contém adaptadores de storage que podem ser usados por mais de uma aplicação. A aplicação ainda deve depender de seu contrato em `domain/application/storage`.

## Enterprise

### Entity

Use `Entity` quando o objeto possuir identidade própria e continuidade durante seu ciclo de vida. A identidade é mais importante que a igualdade dos valores.

Padrão esperado:

```ts
export interface ExampleProps {
  // estado da entidade
}

export class Example extends Entity<ExampleProps> {
  get field() {
    return this.props.field;
  }

  static create(
    props: Optional<ExampleProps, 'createdAt'>,
    id?: UniqueEntityId,
  ) {
    return new Example(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );
  }
}
```

Use `static create` para defaults, normalização necessária à criação e eventos emitidos no nascimento da entidade.

### AggregateRoot

Use `AggregateRoot` quando a entidade for a porta de entrada de um limite de consistência ou precisar publicar eventos de domínio. Não transformar toda tabela Prisma em agregado apenas por existir no banco.

Classificações atuais/provisórias:

- `Document` é `AggregateRoot`;
- `DocumentContent` é uma entidade interna do agregado `Document`;
- `ChatConversation` e `ChatMessage` são agregados separados;
- `ChatMessageCitation` pertence ao ciclo de vida da mensagem e não é agregado raiz;
- `ProcessingDocument` do server é uma projeção de processamento, não uma entidade DDD completa;
- `Bot`, `BotDeployment`, `Organization` e `OrganizationMember` devem ser classificados conforme seus limites de consistência e eventos, não apenas pela tabela correspondente.

O chat não deve carregar todas as mensagens dentro de `ChatConversation`: o histórico é potencialmente ilimitado e a mensagem possui transições próprias durante streaming. O relacionamento é feito por identidade (`conversationId`), e o fluxo transacional de criação de turno pode continuar em um contrato específico de aplicação.

### Setters e comportamento

Setters são o padrão para edições simples:

```ts
bot.name = name;
bot.description = description;
```

Quando uma alteração atualiza `updatedAt`, o setter deve chamar `touch()`.

Use métodos quando houver uma transição, validação ou efeito de domínio:

```ts
document.startProcessing();
document.updateContent(content, textHash);
chatMessage.markStreaming();
chatMessage.complete(content, model);
```

O caso de uso de edição deve buscar a entidade, validar a autorização, aplicar setters na instância carregada e persistir essa instância. Não recriar uma cópia da entidade apenas para editá-la. O `EditBotUseCase` atual já segue esse padrão.

Setters não substituem validações que precisam proteger invariantes. A validação deve continuar no setter, método de domínio ou value object adequado.

### Value objects e projeções

Use value objects para conceitos definidos pelos seus valores, sem identidade própria, como `Slug` e `BotStyle`. Um value object não precisa obrigatoriamente estender `ValueObject`: um tipo imutável com validação adequada também pode representar esse conceito. `BotStyle` usa o contrato compartilhado como formato de entrada e saída, valida seu estado e copia os dados para impedir mutação externa. `BotStyle.create` retorna a instância; o chamador usa `isValid()` e `error` antes de aplicá-la a uma entidade. `ChatConfig` ainda é uma configuração sem identidade armazenada em `enterprise/entities/`; é candidata a `enterprise/entities/value-objects/`. Mover o arquivo, por si só, não a torna um value object: sua estrutura atual contém objetos e arrays mutáveis que podem contornar a validação da entidade. Ao promovê-la, preserve as invariantes com cópias defensivas ou estruturas imutáveis. A lista `allowedOrigins` de `BotDeployment` é outro candidato se precisar proteger sua normalização contra mutação externa.

Use objetos de leitura quando o retorno for uma composição para consulta e não uma entidade mutável do domínio. `DocumentDetails`, `BotAnalytics` e `KnowledgeChunk` cumprem principalmente esse papel, embora hoje estendam `ValueObject` e fiquem em `enterprise/entities/value-objects/`. Essa herança não transforma automaticamente uma projeção de consulta em conceito de negócio. `ProcessingDocument` também é uma projeção e não deve ser promovida a entidade só por conter um ID.

Use uma lista observável, como `WatchedList`, quando um agregado possuir uma coleção limitada de entidades e precisar detectar itens adicionados/removidos. Não introduzir listas observáveis para históricos potencialmente ilimitados, como mensagens de chat.

Extraia uma classe-base apenas quando houver comportamento e propriedades realmente compartilhados, como o padrão `Comment` do projeto de referência. Não criar abstrações apenas para reduzir repetição visual.

Mantenha testes de entidades ao lado das entidades, no mesmo diretório, com o sufixo `.spec.ts`.

## Eventos e subscribers

Eventos de domínio pertencem a:

```text
domain/enterprise/events/
```

Subscribers pertencem a:

```text
domain/application/subscribers/
```

O diretório `infra/events` deve conter módulos Nest de composição e wiring dos subscribers, não a lógica do subscriber.

O subscriber atual do processamento de documentos deve usar o nome semântico `on-document-processing-requested.ts` / `OnDocumentProcessingRequested`, porque consome `DocumentProcessingRequestedEvent`. Não copiar nomes de eventos para subscribers novos sem confirmar se o nome representa a intenção consumida.

Subscribers devem ter teste unitário próprio, usando doubles para o publisher ou caso de uso chamado. O teste deve verificar que o evento produz a chamada esperada.

## NestJS e composição de módulos

`AppModule` é o composition root e deve ser pequeno. Ele importa módulos de alto nível, por exemplo:

```ts
@Module({
  imports: [EnvModule, AuthModule, HttpModule, DatabaseModule, EventsModule],
})
export class AppModule {}
```

Evitar registrar todos os controllers, casos de uso e implementações concretas diretamente no `AppModule`.

### `HttpModule`

`infra/http/http.module.ts` registra controllers e casos de uso usados pela entrada HTTP e importa os módulos de infraestrutura necessários, como database e storage.

### `DatabaseModule`

Registra Prisma e implementações de repositórios. Exporta os tokens abstratos dos repositórios, não obriga a camada de aplicação a conhecer Prisma.

## Persistência Prisma e mappers

O Prisma é um detalhe de infraestrutura. Nenhum caso de uso, contrato de repositório ou entidade deve receber modelos do Prisma ou construir objetos com o formato do schema.

Todo repositório Prisma deve seguir estas conversões:

- leitura de entidade: `PrismaXMapper.toDomain(raw)`;
- criação: `PrismaXMapper.toPrisma(entity)` ou `toPrismaCreate(input)`;
- atualização: `PrismaXMapper.toPrismaUpdate(entity)` ou um método de update específico;
- projeções e resultados de `queryRaw`: mapper dedicado para converter a linha retornada em uma projeção de aplicação/domínio;
- writes aninhados e writes dentro de transações também usam mappers, inclusive cada entidade filha.

Exemplo:

```ts
await this.prisma.bot.create({
  data: PrismaBotMapper.toPrisma(bot),
});

await this.prisma.bot.update({
  where: { id: bot.id.toString() },
  data: PrismaBotMapper.toPrismaUpdate(bot),
});
```

Operações que só removem por identidade, como `deleteMany` com um filtro explícito, não precisam de mapper de entidade. Ainda assim, o repositório deve permanecer responsável por traduzir IDs e filtros da aplicação para o formato Prisma.

As factories Prisma de teste seguem a mesma regra. Uma factory injetável deve criar a entidade de domínio, persistir usando o mapper correspondente e devolver a entidade criada. Um arquivo `*.e2e-spec.ts` não pode fazer `prisma.create`, `createMany`, `upsert`, `update` ou `updateMany` diretamente para montar cenário.

### `EventsModule`

Registra subscribers e as implementações de messaging necessárias para eles. O subscriber fica na aplicação; o publisher concreto fica na infraestrutura.

## HTTP

Cada controller deve representar exatamente um endpoint.

Cada controller deve:

- possuir um único decorator de método HTTP;
- ter seu próprio schema Zod no próprio arquivo;
- validar entrada com `ZodValidationPipe`;
- obter parâmetros e contexto HTTP;
- chamar um único caso de uso principal;
- converter erros de aplicação em exceções HTTP;
- usar presenter para entidades, value objects, projeções e composições expostas como JSON.

Controllers podem lidar com preocupações de transporte, autenticação, guards, upload, schema e status HTTP. Regras de negócio, autorização específica do recurso e transições de entidades pertencem ao caso de uso ou ao domínio.

### Presenters e contrato de resposta

O presenter pertence à camada HTTP e define a representação pública do domínio. Ele pode formatar datas, converter IDs/value objects, remover campos internos, renomear propriedades e montar uma resposta composta. Não deve conter regra de negócio nem acessar Prisma.

Quando o caso de uso retorna uma entidade, uma coleção ou uma projeção JSON, o controller deve desembrulhar o resultado e retornar um envelope semântico:

```ts
if (result.isLeft()) {
  throw new BadRequestException(result.value.message);
}

return {
  bot: BotPresenter.toHTTP(result.value.bot),
};
```

Para coleções, mapear todos os itens:

```ts
return {
  bots: result.value.bots.map(BotPresenter.toHTTP),
};
```

Não retornar diretamente `result.value`, uma entidade do domínio ou `Presenter.toHTTP(result)` quando `result` ainda é um `Either`. O presenter recebe o valor de sucesso já desembrulhado.

O nome do presenter deve representar o recurso ou contrato público, como `BotPresenter`, `BillingPresenter` ou `DocumentPresenter`, e não o nome do controller. Um presenter pode ser reutilizado por vários endpoints que expõem o mesmo contrato.

Não criar presenter artificial para respostas compostas apenas por primitivas (`documentId`, `documentIds`, `imageUrl`, URLs ou flags), respostas `204`, arquivos/binários (`StreamableFile`) ou streams/SSE (`Observable`). Nesses casos, o controller deve retornar o contrato de transporte diretamente. Para objetos estáticos sem transformação, só criar presenter se houver um contrato HTTP próprio que precise ser isolado ou formatado.

Endpoints de edição não são obrigados a retornar uma entidade. Se o contrato HTTP for `204`, o método deve retornar `Promise<void>` e não usar presenter. Se o endpoint retornar `200`/`201` com uma entidade ou projeção, deve seguir as regras de presenter normalmente.

### Mapeamento de erros

Quando houver apenas um caminho de erro HTTP, usar um `if` simples:

```ts
if (result.isLeft()) {
  throw new BadRequestException(result.value.message);
}
```

Quando tipos de erro diferentes precisarem de status HTTP diferentes, usar `switch`, seguindo o padrão existente:

```ts
if (result.isLeft()) {
  const error = result.value;

  switch (error.constructor) {
    case ResourceNotFoundError:
      throw new NotFoundException(error.message);
    case ConflictError:
      throw new ConflictException(error.message);
    default:
      throw new BadRequestException(error.message);
  }
}
```

Não criar um mapeador global de erros para substituir essa decisão local dos controllers. A exceção HTTP deve refletir o contrato daquele endpoint.

Não envolver a mensagem simples em um objeto: usar `new BadRequestException(error.message)`, e não `new BadRequestException({ message: error.message })`. O payload `{ code, message }` só deve ser usado quando fizer parte explicitamente do contrato de um erro HTTP específico.

Não adicionar `try/catch` genérico no controller apenas para converter erros esperados. O fluxo normal é o `Either` seguido do `if` ou `switch` local. `try/finally` é aceitável quando o transporte exige limpeza, como remover listeners de uma requisição de streaming.

## Testes

### Controllers

Cada controller possui um arquivo e2e correspondente:

```text
create-bot.controller.ts
create-bot.controller.e2e-spec.ts
```

Controller é testado por HTTP através da aplicação Nest. Não instanciar controller diretamente nem substituir o E2E por um teste em memória.

O arquivo deve ter uma única suite `describe` para aquele controller e pelo menos um teste do caminho de sucesso. Cenários adicionais de autenticação, isolamento e erros são permitidos quando cobrem explicitamente o contrato HTTP do mesmo endpoint. Cada nome de teste deve começar com `[METHOD] /rota`.

O padrão de ciclo de vida é:

```ts
describe('Create bot (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    prisma = moduleRef.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[POST] /organization/:orgSlug/bots', async () => {
    const auth = await createAuthenticatedTestContext(app);
    // criar cenário e executar HTTP aqui
  });
});
```

O `beforeAll` só pode preparar o módulo, obter dependências e inicializar a aplicação. Não criar sessão, organização, entidade ou cenário de negócio no `beforeAll`.

Testes autenticados devem chamar `createAuthenticatedTestContext(app)` dentro de cada `test`, garantindo sessão, organização e dados isolados. Usar `auth.agent` para endpoints protegidos e `request(app.getHttpServer())` para endpoints públicos.

Registrar em `providers` somente as factories usadas pelo arquivo e obtê-las com `moduleRef.get`. Os dados de cenário persistidos devem ser criados pelas factories Prisma, nunca por writes Prisma diretos no E2E.

As asserções devem validar o status HTTP, o corpo público e, quando houver efeito persistido relevante, o estado final no Prisma. O schema isolado e o ciclo de conexão do Prisma são responsabilidade de `test/setup-e2e.ts`; o arquivo deve fechar a aplicação e limpar recursos externos que ele próprio abriu.

Não substituir serviços externos por implementações em memória em E2E. Stripe, OpenRouter, Redis, RabbitMQ, R2 e outros adaptadores externos devem ser exercitados contra uma integração de teste real. Um override de um consumidor interno só é aceitável quando o serviço externo continua real e o override impede concorrência do próprio processo, devendo ser documentado no teste.

Quando a integração externa ainda não puder ser configurada com segurança, criar um `test.todo('[METHOD] /rota')` e registrar a pendência em `todo.md`. Não transformar o E2E em teste falso para obter cobertura aparente.

### Presenters

Presenter que transforma entidade, value object ou projeção deve ter teste próprio quando houver regra de serialização relevante, como datas, IDs, tipos de documento, campos omitidos ou composição de resposta:

```text
bot-presenter.ts
bot-presenter.spec.ts
```

Não criar teste ou classe de presenter para um retorno que seja apenas um primitive pass-through. O teste do presenter verifica o contrato de saída HTTP; o E2E verifica que o controller o utiliza na rota correta.

### Use cases

Cada caso de uso possui seu próprio arquivo de teste:

```text
create-bot.ts
create-bot.spec.ts
```

Os testes de caso de uso devem usar repositórios em memória, fakes ou spies das portas. Um arquivo pode conter vários cenários e várias suites `describe` quando isso melhorar a organização, incluindo sucesso, erros de negócio, autorização e efeitos colaterais.

Não substituir testes unitários de use case por e2e. O e2e valida o contrato HTTP e o caminho de sucesso; o teste em memória valida a regra de negócio.

### Worker

O worker segue as mesmas regras de testes de entidades, portas e casos de uso. O consumidor de mensagem pode ter testes próprios de integração da entrada, mas a lógica de processamento deve permanecer testável pelo `ProcessDocumentUseCase` com fakes.

## Checklist de mudança

Antes de alterar o backend:

1. identifique se o código pertence a `enterprise`, `application` ou `infra`;
2. verifique se o contrato é específico da aplicação ou compartilhado entre server e worker;
3. mantenha implementações externas fora de `domain`;
4. verifique o agregado e suas invariantes antes de adicionar setters ou métodos;
5. mantenha um controller por endpoint e seu e2e de sucesso correspondente;
6. confirme que respostas de entidades/projeções usam presenter e envelope semântico;
7. confirme que respostas `204`, primitivas, arquivos e streams não receberam presenter artificial;
8. confirme que todo write Prisma usa mapper, inclusive writes aninhados, transações e factories de teste;
9. mantenha um spec por use case usando doubles em memória;
10. aplique `switch` apenas quando houver múltiplos mapeamentos de erro HTTP;
11. para um único erro esperado, use `if (result.isLeft())` com `new BadRequestException(result.value.message)`;
12. não adicione `try/catch` genérico nos controllers para erros esperados;
13. confirme que autenticação e dados de cenário estão dentro de cada teste E2E;
14. confirme que integrações externas de E2E são reais ou estão explicitamente marcadas como `test.todo` em `todo.md`;
15. se uma regra existente estiver fora do padrão, registre a inconsistência e corrija-a somente se estiver dentro do escopo da tarefa;
16. rode `pnpm check-types`, `pnpm lint` e os testes relevantes; para mudanças de código, rode também `pnpm build` antes de concluir.
