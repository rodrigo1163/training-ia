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
