import { ApiRuleError, ErrorItem } from './types';
import { ruleRegistry } from './ValidationRuleRegistry';

export const adaptApiRuleError = (rule: ApiRuleError): ErrorItem => {
  const mapping = ruleRegistry[rule.ruleName];
  if (mapping) {
    return {
      fields: mapping.fields,
      message: rule.message,
      tab: mapping.tab,
      severity: rule.severity,
    };
  }
  // Default fallback
  return {
    fields: ['form'],
    message: rule.message,
    tab: 'appointmentInfo',
    severity: rule.severity,
  };
};
