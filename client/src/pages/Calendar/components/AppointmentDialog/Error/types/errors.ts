import { ErrorItem } from '../context/ValidationRules/types';

export type Severity = 'error' | 'warning';

export interface BackendErrorResponse {
  errors: ErrorItem[];
}

export interface ErrorMessage {
  fields?: string[]; 
  message: string;
  tab?: string;
}

export interface TabBucket {
  errors: ErrorMessage[];
  warnings: ErrorMessage[];
}

export type FieldError = { message?: string; type?: string, ref?: string };

export type ErrorsByTab = Record<string, TabBucket>;
