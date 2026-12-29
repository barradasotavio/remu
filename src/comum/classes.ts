import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Repita aqui todo token novo de texto, espaçamento ou sombra de src/estilo.css. Sem isso, o tailwind-merge não o reconhece:
// em `text-note text-primary`, toma `text-note` por cor e o descarta.
const juntar = extendTailwindMerge({
  extend: {
    theme: {
      text: ['amount', 'amount-wide', 'title', 'heading', 'body', 'detail', 'note'],
      spacing: ['touch', 'row-double', 'chart', 'sheet'],
      shadow: ['popover'],
    },
  },
})

export const cn = (...classes: ClassValue[]): string => juntar(clsx(classes))
