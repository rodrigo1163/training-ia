export class BillingCheckoutAlreadyOpenError extends Error {
  constructor(public readonly checkoutUrl: string | null) {
    super('Já existe uma contratação em andamento para esta organização.');
    this.name = 'BillingCheckoutAlreadyOpenError';
  }
}

export class BillingPortalUnavailableError extends Error {
  constructor() {
    super('O gerenciamento da assinatura ainda não está disponível.');
    this.name = 'BillingPortalUnavailableError';
  }
}

export class BillingSubscriptionAlreadyExistsError extends Error {
  constructor() {
    super('A organização já possui uma assinatura gerenciável.');
    this.name = 'BillingSubscriptionAlreadyExistsError';
  }
}

export class BillingTrialAlreadyUsedError extends Error {
  constructor() {
    super('O período de teste desta organização já foi utilizado.');
    this.name = 'BillingTrialAlreadyUsedError';
  }
}
