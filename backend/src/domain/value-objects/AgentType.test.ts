import { describe, it, expect } from 'vitest';
import { AgentType } from './AgentType';
import { InvalidAgentTypeError, InvalidNicheError } from '../errors/DomainErrors';

describe('AgentType', () => {
  it('creates valid scout with finance niche', () => {
    const agent = AgentType.create('scout', 'finance');
    expect(agent.type).toBe('scout');
    expect(agent.niche).toBe('finance');
    expect(agent.label).toBe('scout:finance');
  });

  it('creates valid scout with podcast niche', () => {
    const agent = AgentType.create('scout', 'podcast');
    expect(agent.type).toBe('scout');
    expect(agent.niche).toBe('podcast');
  });

  it('creates valid validate type', () => {
    const agent = AgentType.create('validate');
    expect(agent.type).toBe('validate');
    expect(agent.niche).toBeUndefined();
    expect(agent.label).toBe('validate');
  });

  it('creates valid orchestrate type', () => {
    const agent = AgentType.create('orchestrate');
    expect(agent.type).toBe('orchestrate');
    expect(agent.niche).toBeUndefined();
  });

  it('throws InvalidAgentTypeError for invalid type', () => {
    expect(() => AgentType.create('invalid')).toThrow(InvalidAgentTypeError);
  });

  it('throws InvalidNicheError when scout has no niche', () => {
    expect(() => AgentType.create('scout')).toThrow(InvalidNicheError);
  });

  it('throws InvalidNicheError when scout has invalid niche', () => {
    expect(() => AgentType.create('scout', 'gaming')).toThrow(InvalidNicheError);
  });

  it('ignores niche for non-scout types', () => {
    const agent = AgentType.create('validate', 'finance');
    expect(agent.niche).toBeUndefined();
  });
});
