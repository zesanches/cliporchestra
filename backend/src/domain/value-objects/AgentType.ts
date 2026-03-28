import { InvalidAgentTypeError, InvalidNicheError } from '../errors/DomainErrors';

const VALID_TYPES = ['scout', 'validate', 'orchestrate'] as const;
const VALID_NICHES = ['finance', 'podcast'] as const;

export type AgentTypeValue = (typeof VALID_TYPES)[number];
export type NicheValue = (typeof VALID_NICHES)[number];

export class AgentType {
  private constructor(
    public readonly type: AgentTypeValue,
    public readonly niche: NicheValue | undefined,
  ) {}

  get label(): string {
    return this.niche ? `${this.type}:${this.niche}` : this.type;
  }

  static create(type: string, niche?: string): AgentType {
    if (!VALID_TYPES.includes(type as AgentTypeValue)) {
      throw new InvalidAgentTypeError(type);
    }

    const validType = type as AgentTypeValue;

    if (validType === 'scout') {
      if (!niche || !VALID_NICHES.includes(niche as NicheValue)) {
        throw new InvalidNicheError(niche);
      }
      return new AgentType(validType, niche as NicheValue);
    }

    return new AgentType(validType, undefined);
  }
}
