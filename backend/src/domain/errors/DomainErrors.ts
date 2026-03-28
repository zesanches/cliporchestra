export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class InvalidAgentTypeError extends DomainError {
  constructor(type: string) {
    super(`Tipo de agente inválido: ${type}. Deve ser: scout, validate, orchestrate`);
  }
}

export class InvalidNicheError extends DomainError {
  constructor(niche?: string) {
    super(`Nicho inválido: ${niche ?? '(vazio)'}. Deve ser: finance, podcast`);
  }
}

export class InvalidTaskStatusError extends DomainError {
  constructor(status: string) {
    super(`Status de task inválido: ${status}. Deve ser: pending, running, done, failed`);
  }
}
