export default {
  extends: ['@commitlint/config-conventional'],

  rules: {
    'type-enum': [
      2,
      'always',
      ['feat', 'fix', 'docs', 'style', 'refactor', 'test'], // Allowed commit types
    ],
    'subject-case': [0], // Enforce lower-case (or allow exceptions)
    'subject-ticket-required': [2, 'always'], // Custom rule for ticket number
  },

  plugins: [
    {
      rules: {
        'subject-ticket-required': ({ subject }) => {
          // Regex to allow CPL or cpl with or without a ticket number
          const regex = /CPL-(-\d+)?/i; // 'i' flag ensures case-insensitivity
          if (regex.test(subject)) {
            return [true];
          }
          return [
            false,
            'The subject have ticket number in the format "CPL-{number}" (case insensitive).',
          ];
        },
      },
    },
  ],
};
