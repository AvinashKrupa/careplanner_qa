export default {
  '*.ts': 'eslint --fix --ignore-pattern "src/components/ui/*"',
  '*.tsx': 'eslint --fix --ignore-pattern "src/components/ui/*"',
  '*.{ts,tsx,js,jsx,json,css,md}': 'prettier --write',
};
