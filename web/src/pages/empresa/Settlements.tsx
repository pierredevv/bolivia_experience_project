import { Loader2, Wallet } from 'lucide-react'
import { useEmpresaSettlements } from '../../hooks/useEmpresa'

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pendiente',
  released: 'Liberado',
}

const STATUS_CLASS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  released: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
}

function formatBs(value: unknown) {
  const n = typeof value === 'number' ? value : parseFloat(String(value ?? 0))
  return `Bs ${n.toFixed(2)}`
}

export default function EmpresaSettlements() {
  const { data: settlements, isLoading } = useEmpresaSettlements()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const rows = settlements || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Liquidaciones</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Desglose bruto / comisión / neto de cada pago liberado a tu favor.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
            <Wallet className="h-7 w-7 text-emerald-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Todavía no tenés liquidaciones</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Aparecerán aquí cuando se liberen pagos de reservas completadas.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                <th className="px-5 py-3">Reserva / pago</th>
                <th className="px-5 py-3">Bruto</th>
                <th className="px-5 py-3">Comisión</th>
                <th className="px-5 py-3">Neto</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s: any) => (
                <tr key={s.id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0">
                  <td className="px-5 py-3 text-slate-700 dark:text-slate-200">
                    {s.payment?.description || s.payment?.reservationId || s.paymentId}
                  </td>
                  <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">{formatBs(s.grossAmount)}</td>
                  <td className="px-5 py-3 text-red-600 dark:text-red-400">-{formatBs(s.commissionAmount)}</td>
                  <td className="px-5 py-3 font-bold text-emerald-600">{formatBs(s.netAmount)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${STATUS_CLASS[s.status] || 'bg-slate-100 text-slate-600'}`}>
                      {STATUS_LABEL[s.status] || s.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                    {new Date(s.releasedAt || s.createdAt).toLocaleDateString('es-BO')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
