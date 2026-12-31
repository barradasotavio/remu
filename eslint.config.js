import tailwind from 'eslint-plugin-better-tailwindcss'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

const MEDIDAS = [
  { pattern: '\\[', message: 'Valor avulso entre colchetes. Use a escala do Tailwind ou um token.' },
  { pattern: '\\((?!--(?:anchor|available)-)', message: 'Entre parênteses só entram as variáveis de posição do Base UI (--anchor-*, --available-*). Use a escala do Tailwind ou um token.' },
  { pattern: '\\.(?!5(?:$|[:/!]))\\d|(?:[4-9]|\\d\\d)\\.5', message: 'Fração fora da escala: use número inteiro ou meio passo até 3.5.' },
]
const COR_AVULSA = { selector: 'Literal[value=/^#[0-9a-f]{3,8}$|\\b(?:rgba?|hsla?|oklch|light-dark)\\(/i]', message: 'Cor avulsa. Use um token de src/estilo.css.' }

/** O que uma tela pode escrever: só disposição, inclusive com as variantes de largura. */
const DISPOSICAO = '(?:(?:regular|grande):)*(?:(?:inline-)?(?:grid|flex)|(?:flex|grow|shrink|basis|grid|auto|gap|items|justify|content|self|place|col|row|order|w|min-w|max-w)(?:-.+)?)'

export default tseslint.config(
  { ignores: ['dist/', 'test-results/', 'playwright-report/'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  { files: ['src/**/*.{ts,tsx}'], extends: [reactHooks.configs.flat['recommended-latest']] },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { tailwind },
    settings: { 'better-tailwindcss': { entryPoint: 'src/estilo.css', detectComponentClasses: true } },
    rules: {
      'tailwind/no-unknown-classes': 'error',
      'tailwind/no-conflicting-classes': 'error',
      'tailwind/no-restricted-classes': ['error', { restrict: MEDIDAS }],
      'no-restricted-syntax': ['error', COR_AVULSA],
    },
  },
  {
    files: ['src/*.tsx', 'src/{perguntas,resultado,compartilhar}/**/*.tsx'],
    rules: {
      'tailwind/no-restricted-classes': ['error', { restrict: [...MEDIDAS, { pattern: `^(?!${DISPOSICAO}$)`, message: 'Tela só usa classe de disposição. Leve a aparência para uma peça de src/pecas/.' }] }],
      'no-restricted-syntax': [
        'error',
        COR_AVULSA,
        { selector: 'JSXAttribute[name.name="style"]', message: 'Tela não usa style. Leve a aparência para uma peça de src/pecas/.' },
        { selector: 'JSXAttribute[name.name="className"] > JSXExpressionContainer > :matches(Identifier, MemberExpression)', message: 'Escreva a classe na própria tela, e não em uma constante, que pode escapar do lint.' },
        { selector: 'JSXOpeningElement[name.name=/^[A-Z]/] > JSXAttribute[name.name="className"]', message: 'Peça não recebe className. Use uma propriedade com nome.' },
      ],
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
