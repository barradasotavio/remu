import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'

/** O IBGE responde 5% nos dois índices, diferente dos valores guardados no código. */
const inflacaoFixa = (page: Page) =>
  page.route('https://servicodados.ibge.gov.br/**', (r) => r.fulfill({ json: [{ resultados: [{ series: [{ serie: { 202611: '5.00' } }] }] }], headers: { 'access-control-allow-origin': '*' } }))

/** Relógio fixo: os servidores fictícios têm datas relativas a este dia. */
export async function abrir(page: Page, rota = ''): Promise<void> {
  await page.clock.setFixedTime(new Date('2026-12-28T12:00:00-03:00'))
  await inflacaoFixa(page)
  await page.goto(`./${rota}`)
}

export async function escolher(page: Page, menu: string, opcao: string): Promise<void> {
  await page.getByRole('combobox', { name: menu, exact: true }).click()
  await page.getByRole('option', { name: opcao, exact: true }).click()
}

/** Clica no rótulo, porque o botão de opção fica escondido. Assim o clique espera uma folha terminar de fechar. */
export async function marcar(opcao: Locator): Promise<void> {
  await opcao.locator('xpath=ancestor::label').click()
  await expect(opcao).toBeChecked()
}

export const LIQUIDO = '#titulo-valor'

/** Sai das perguntas que seguem as três primeiras. */
export const verResultado = (page: Page): Promise<void> => page.getByRole('button', { name: 'Ver resultado' }).click()

/** Analista fictício do contrato: padrão 5, líquido de R$ 29.987,37 em dezembro de 2026. */
export async function primeiroResultado(page: Page): Promise<void> {
  await abrir(page)
  await page.getByText('Analista Legislativo').click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('textbox', { name: 'Dia, mês e ano' }).fill('20/06/2022')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Sim, padrão 5' }).click()
  await verResultado(page)
  await expect(page.locator(LIQUIDO)).toHaveText('R$ 29.987,37')
}

/** Sem falha de acessibilidade nem rolagem lateral. */
export async function conferirTela(page: Page): Promise<void> {
  // Durante a transição, a opacidade parcial reprovaria o contraste.
  await expect(page.locator('[data-starting-style], [data-ending-style]')).toHaveCount(0)
  await page.evaluate(async () => {
    const quadro = () => new Promise((pronto) => requestAnimationFrame(pronto))
    await quadro()
    await quadro()
    await Promise.allSettled(document.getAnimations().map((a) => a.finished))
  })
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  // Mede cada elemento porque o body esconde o que passa da largura.
  const cortados = await page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((e) => e.checkVisibility() && !e.closest('svg, [aria-hidden=true], [data-base-ui-focus-guard]'))
      .filter((e) => { const { left, right, width } = e.getBoundingClientRect(); return width > 1 && (right > innerWidth + 1 || left < -1) })
      .map((e) => `${e.tagName}.${e.className} ${e.textContent.slice(0, 40)}`),
  )
  expect(cortados).toEqual([])
}
