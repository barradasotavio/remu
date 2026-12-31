import * as v from 'valibot'
import auxilioAlimentacao from './auxilio-alimentacao.json'
import coparticipacao from './coparticipacao.json'
import decimoTerceiro from './decimo-terceiro.json'
import especializacao from './especializacao.json'
import { esquemas } from './esquema'
import funcoes from './funcoes.json'
import gratificacoes from './gratificacoes.json'
import impostoDeRenda from './imposto-de-renda.json'
import jornada from './jornada.json'
import preEscolar from './pre-escolar.json'
import previdencia from './previdencia.json'
import proSaude from './pro-saude.json'
import sindilegis from './sindilegis.json'
import teto from './teto.json'
import vencimentos from './vencimentos.json'
import vpi from './vpi.json'

export const parametros = v.parse(v.strictObject(esquemas), {
  auxilioAlimentacao,
  coparticipacao,
  decimoTerceiro,
  especializacao,
  funcoes,
  gratificacoes,
  impostoDeRenda,
  jornada,
  preEscolar,
  previdencia,
  proSaude,
  sindilegis,
  teto,
  vencimentos,
  vpi,
})

export type { Fonte, ImpostoDeRenda, Inicio, Previdencia, Status, Titulo } from './esquema'
