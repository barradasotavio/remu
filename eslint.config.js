import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/'] },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['src/motor/**/*.ts', 'src/parametros/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '^(?!\\./|\\.\\./(motor|parametros)/|valibot$)', message: 'O motor é puro: importa só motor, parâmetros e Valibot.' }] },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'Date'],
    },
  },
)
