export interface ContractData {
  formatVersion: 1;
  types: Record<string, {
    kind: 'message' | 'enum' | 'extension';
    context: unknown;
    parents: unknown[];
    descriptor: Record<string, unknown>;
    references: string[];
    extensions?: unknown[];
  }>;
  methods: Record<string, {
    context: unknown;
    service: Record<string, unknown>;
    descriptor: Record<string, unknown>;
    request: string;
    response: string;
    references: string[];
  }>;
}
export function readContract(bytes: Uint8Array): ContractData;
export class ContractIndex {
  constructor(data: ContractData);
  typeClosure(name: string): [string, string][];
  method(name: string): { fingerprint: string; unary: boolean } | undefined;
}
