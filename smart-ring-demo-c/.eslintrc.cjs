module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2020, sourceType: 'module' },
  plugins: ['@typescript-eslint'],
  env: { es2020: true },
  globals: { wx: 'readonly', getApp: 'readonly', getCurrentPages: 'readonly', Page: 'readonly', App: 'readonly', Component: 'readonly', Behavior: 'readonly' },
  rules: {
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': 'off',
  },
}
