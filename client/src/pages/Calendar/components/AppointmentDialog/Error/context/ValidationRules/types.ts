type Metadata = {
  fieldNames: string[];
};

export type ApiRuleError = {
  ruleName: string;
  message: string;
  code: string;
  severity: Severity;
  metadata?: Metadata
};

export interface ErrorItem {
  path?: string;
  message: string;
  tab: TABNAME;
  severity?: Severity;
  fields?: string[];
}

export type TABNAME =
  | 'appointmentInfo'
  | 'billing'
  | 'verification'
  | 'document'; // extend as needed

export type Severity = 1 | 2 | 3; // or use an enum

export interface ValidationErrorAdapted {
  fields: string[];
  message: string;
  tab: TABNAME;
  severity?: Severity;
}
