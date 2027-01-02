import { useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, X, ShieldCheck } from 'lucide-react'
import {
  useCancellationPolicies,
  useCreateCancellationPolicy,
  useUpdateCancellationPolicy,
  useDeleteCancellationPolicy,
} from '../../hooks/useCancellationPolicies'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import EmptyState from '../../components/ui/EmptyState'
import { toast } from 'sonner'

interface RuleForm {
  hastaHoras: string
  reembolso: string
}

interface PolicyForm {
  name: string
  description: string
  rules: RuleForm[]
  isActive: boolean
}

const defaultForm: PolicyForm = {
  name: '',
  description: '',
  rules: [{ hastaHoras: '48', reembolso: '100' }, { hastaHoras: '', reembolso: '0' }],
  isActive: true,
}

export default function AdminCancellationPolicies() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PolicyForm>(defaultForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: policies, isLoading } = useCancellationPolicies()
  const createPolicy = useCreateCancellationPolicy()
  const updatePolicy = useUpdateCancellationPolicy()
  const deletePolicy = useDeleteCancellationPolicy()

  const openCreate = () => {
    setEditingId(null)
    setForm(defaultForm)
    setIsModalOpen(true)
  }

  const openEdit = (policy: any) => {
    setEditingId(policy.id)
    setForm({
      name: policy.name || '',
      description: policy.description || '',
      rules: (policy.rules || []).map((r: any) => ({
        hastaHoras: r.hastaHoras != null ? String(r.hastaHoras) : '',
        reembolso: String(r.reembolso ?? 0),
      })),
      isActive: policy.isActive !== false,
    })
    setIsModalOpen(true)
  }

  const addRule = () => setForm({ ...form, rules: [...form.rules, { hastaHoras: '', reembolso: '' }] })
  const updateRule = (index: number, field: keyof RuleForm, value: string) => {
    const next = [...form.rules]
    next[index] = { ...next[index], [field]: value }
    setForm({ ...form, rules: next })
  }
  const removeRule = (index: number) => setForm({ ...form, rules: form.rules.filter((_, i) => i !== index) })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const rules = form.rules
      .filter((r) => r.reembolso !== '')
      .map((r) => ({
        hastaHoras: r.hastaHoras !== '' ? parseInt(r.hastaHoras, 10) : undefined,
        reembolso: parseInt(r.reembolso, 10),
      }))
    if (rules.length === 0) {
      toast.error('Agregá al menos una regla de reembolso')
      return
    }
    const payload = { name: form.name, description: form.description || undefined, rules, isActive: form.isActive }
    try {
      if (editingId) {
        await updatePolicy.mutateAsync({ id: editingId, data: payload })
        toast.success('Política actualizada')
      } else {
        await createPolicy.mutateAsync(payload)
        toast.success('Política creada')
      }
      setIsModalOpen(false)
      setEditingId(null)
    } catch {
      toast.error('Error al guardar la política')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Políticas de cancelación
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Reglas de reembolso que los socios eligen al crear un producto
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#38A169] hover:bg-[#2F855A] text-white font-medium rounded-xl shadow-sm hover:shadow transition-all text-sm min-h-[44px]"
        >
          <Plus className="h-5 w-5" />
          <span>Nueva Política</span>
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#38A169]" />
        </div>
      ) : !policies || policies.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No hay políticas de cancelación"
          description="Crea al menos una para que los socios puedan elegirla en sus productos."
          action={{ label: 'Crear Política', onClick: openCreate }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {policies.map((policy: any) => (
            <div
              key={policy.id}
              className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate text-base">{policy.name}</h3>
                    <span className={`inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded-full ${policy.isActive !== false ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-slate-200 text-slate-600'}`}>
                      {policy.isActive !== false ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEdit(policy)}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-[#38A169] transition-colors"
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteId(policy.id)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-500 dark:text-slate-400 hover:text-red-600 transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {policy.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2">{policy.description}</p>
                )}
                <ul className="mt-3 space-y-1">
                  {(policy.rules || []).map((r: any, i: number) => (
                    <li key={i} className="text-xs text-slate-500 dark:text-slate-400 flex justify-between">
                      <span>{r.hastaHoras != null ? `Hasta ${r.hastaHoras}h antes` : 'Después de eso'}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{r.reembolso}% reembolso</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingId(null) }}
        title={editingId ? 'Editar Política' : 'Nueva Política'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            placeholder="Ej. Flexible"
          />
          <Textarea
            label="Descripción"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Ej. Reembolso completo hasta 48h antes"
          />
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Reglas de reembolso
              </label>
              <button
                type="button"
                onClick={addRule}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" /> Agregar regla
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Dejá "Horas antes" vacío en la última regla para que sea la tarifa base (sin antelación mínima).
            </p>
            <div className="space-y-2">
              {form.rules.map((rule, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                  <Input
                    type="number"
                    min="0"
                    placeholder="Horas antes"
                    value={rule.hastaHoras}
                    onChange={(e) => updateRule(index, 'hastaHoras', e.target.value)}
                  />
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="% reembolso"
                    value={rule.reembolso}
                    onChange={(e) => updateRule(index, 'reembolso', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeRule(index)}
                    className="h-11 w-11 inline-flex items-center justify-center rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Activa</span>
          </label>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => { setIsModalOpen(false); setEditingId(null) }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors min-h-[44px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createPolicy.isPending || updatePolicy.isPending}
              className="px-5 py-2.5 rounded-xl bg-[#38A169] hover:bg-[#2F855A] text-white text-sm font-medium transition-colors disabled:opacity-50 min-h-[44px]"
            >
              {createPolicy.isPending || updatePolicy.isPending ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try {
            await deletePolicy.mutateAsync(deleteId)
            toast.success('Política eliminada')
          } catch {
            toast.error('Error al eliminar la política')
          }
          setDeleteId(null)
        }}
        title="Eliminar Política"
        message="¿Estás seguro de que deseas eliminar esta política de cancelación?"
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={deletePolicy.isPending}
      />
    </div>
  )
}
