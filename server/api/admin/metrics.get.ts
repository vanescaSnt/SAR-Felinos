import { count } from 'drizzle-orm'
import { applications, cats, clientes } from '~~/server/database/schema'

const statusSolicitacao = [
  'PENDENTE',
  'EM_ANALISE',
  'APROVADA',
  'RECUSADA'
] as const

type StatusSolicitacao = (typeof statusSolicitacao)[number]

export default defineAuthorizedHandler(['FUNCIONARIO'], async () => {
  const db = useDb()

  const [totalGatos, totalClientes, solicitacoesPorStatus] = await Promise.all([
    db.select({ total: count() }).from(cats),
    db.select({ total: count() }).from(clientes),
    db
      .select({
        status: applications.status,
        total: count()
      })
      .from(applications)
      .groupBy(applications.status)
  ])

  const porStatus = Object.fromEntries(
    statusSolicitacao.map((status) => [status, 0])
  ) as Record<StatusSolicitacao, number>

  for (const item of solicitacoesPorStatus) {
    porStatus[item.status] = item.total
  }

  return {
    gatos: totalGatos[0]?.total ?? 0,
    clientes: totalClientes[0]?.total ?? 0,
    solicitacoes: {
      total: Object.values(porStatus).reduce((total, valor) => total + valor, 0),
      porStatus
    }
  }
})
