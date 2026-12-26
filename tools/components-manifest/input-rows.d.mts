/** One described input of a component, as `collectInputs` reads it. */
export interface InputRow {
  description: string;
  type: string;
  defaultValue?: string;
  required?: boolean;
}

/** The described inputs by class name, then by the name of the input. */
export type InputRows = Record<string, Record<string, InputRow>>;

export declare function sourceName(name: string | undefined, inputs: InputRows): string | undefined;

export declare function withInputRows<T extends Record<string, unknown>>(
  own: T | undefined,
  inputs: Record<string, InputRow> | undefined,
  args?: Record<string, unknown>,
): T;

export declare function missingRows(
  described: string[],
  inputs: Record<string, InputRow> | undefined,
  limit?: { include?: string[]; exclude?: string[] },
): string[];
