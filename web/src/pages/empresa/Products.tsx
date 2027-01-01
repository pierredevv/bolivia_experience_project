import { useState } from 'react'
import { Plus, Pencil, Trash2, Hotel, UtensilsCrossed, Loader2, ImagePlus, Eye, EyeOff } from 'lucide-react'
import {
  useEmpresaProducts,
  useCreateEmpresaProduct,
  useUpdateEmpresaProduct,
  useDeleteEmpresaProduct,
  useUploadEmpresaProductPhoto,
  useEmpresaPlace,
  useProductCancellationPolicies,
} from '../../hooks/useEmpresa'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { toast } from 'sonner'

// Mismos catálogos controlados de comodidades que usa la app para mostrar
// chips (ver app/lib/features/hotels/data/hotel_catalogs.dart y
// app/lib/features/restaurants/data/restaurant_catalogs.dart).
const HOTEL_AMENITIES = [
  { id: 'wifi', label: 'Wifi gratis' },
  { id: 'desayuno', label: 'Desayuno incluido' },
  { id: 'piscina', label: 'Piscina' },
  { id: 'parqueo', label: 'Parqueo gratuito' },
  { id: 'restaurante', label: 'Restaurante' },
  { id: 'negocio', label: 'Centro de negocios' },
  { id: 'mascotas', label: 'Mascotas' },
  { id: 'aire', label: 'Aire acondicionado' },
  { id: 'gimnasio', label: 'Gimnasio' },
  { id: 'spa', label: 'Spa' },
  { id: 'bar', label: 'Bar' },
  { id: 'accesible', label: 'Accesible' },
]

const RESTAURANT_AMENITIES = [
  { id: 'wifi', label: 'Wifi' },
  { id: 'aire', label: 'Aire acondicionado' },
  { id: 'terraza', label: 'Terraza' },
  { id: 'música', label: 'Música' },
  { id: 'reservas', label: 'Reservas' },
  { id: 'cócteles', label: 'Cócteles' },
  { id: 'parqueo', label: 'Parqueo' },
  { id: 'niños', label: 'Apto para niños' },
  { id: 'barra', label: 'Barra' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'vegana', label: 'Opciones veganas' },
]

interface ProductForm {
  type: 'hospedaje' | 'mesa'
  name: string
  description: string
  price: string
  currency: string
  capacity: string
  modalidadReserva: string
  caracteristicas: string
  comodidades: string[]
  tipoPropiedad: string
  estrellas: string
  textoPrecio: string
  tieneOferta: boolean
  reembolsable: boolean
  pagoDiferido: boolean
  policyId: string
  isActive: boolean
}

const defaultForm: ProductForm = {
  type: 'hospedaje',
  name: '',
  description: '',
  price: '',
  currency: 'BOB',
  capacity: '',
  modalidadReserva: 'solicitud',
  caracteristicas: '',
  comodidades: [],
  tipoPropiedad: 'hotel',
  estrellas: '',
  textoPrecio: '',
  tieneOferta: false,
  reembolsable: false,
  pagoDiferido: false,
  policyId: '',
  isActive: true,
}

export default function EmpresaProducts() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductForm>(defaultForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [tab, setTab] = useState<'hospedaje' | 'mesa'>('hospedaje')

  const { data: place } = useEmpresaPlace()
  const { data: products, isLoading } = useEmpresaProducts()
  const { data: cancellationPolicies } = useProductCancellationPolicies()
  const createProduct = useCreateEmpresaProduct()
  const updateProduct = useUpdateEmpresaProduct()
  const deleteProduct = useDeleteEmpresaProduct()
  const uploadPhoto = useUploadEmpresaProductPhoto()

  const items = (products || []).filter((p: any) => p.type === tab)
  const amenityCatalog = tab === 'hospedaje' ? HOTEL_AMENITIES : RESTAURANT_AMENITIES

  const openCreate = () => {
    setEditingId(null)
    setForm({ ...defaultForm, type: tab })
    setIsModalOpen(true)
  }

  const openEdit = (item: any) => {
    let comodidades: string[] = []
    try {
      const parsed = typeof item.comodidadesJson === 'string' ? JSON.parse(item.comodidadesJson || '[]') : []
      comodidades = Array.isArray(parsed) ? parsed : []
    } catch {
      comodidades = []
    }
    setEditingId(item.id)
    setForm({
      type: item.type,
      name: item.name || '',
      description: item.description || '',
      price: item.price ? String(item.price) : '',
      currency: item.currency || 'BOB',
      capacity: item.capacity != null ? String(item.capacity) : '',
      modalidadReserva: item.modalidadReserva || 'solicitud',
      caracteristicas: item.caracteristicas || '',
      comodidades,
      tipoPropiedad: item.tipoPropiedad || 'hotel',
      estrellas: item.estrellas != null ? String(item.estrellas) : '',
      textoPrecio: item.textoPrecio || '',
      tieneOferta: !!item.tieneOferta,
      reembolsable: !!item.reembolsable,
      pagoDiferido: !!item.pagoDiferido,
      policyId: item.policyId || '',
      isActive: item.isActive !== false,
    })
    setIsModalOpen(true)
  }

  const toggleAmenity = (id: string) => {
    setForm((prev) => ({
      ...prev,
      comodidades: prev.comodidades.includes(id)
        ? prev.comodidades.filter((a) => a !== id)
        : [...prev.comodidades, id],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!place) return

    const payload: any = {
      type: form.type,
      placeId: place.id,
      name: form.name,
      description: form.description || undefined,
      price: form.price ? parseFloat(form.price) : 0,
      currency: form.currency,
      capacity: form.capacity ? parseInt(form.capacity, 10) : undefined,
      modalidadReserva: form.modalidadReserva,
      caracteristicas: form.caracteristicas || undefined,
      comodidades: form.comodidades.length ? form.comodidades : undefined,
      policyId: form.policyId || undefined,
      tieneOferta: form.tieneOferta,
      reembolsable: form.reembolsable,
      pagoDiferido: form.pagoDiferido,
      isActive: form.isActive,
    }
    if (form.type === 'hospedaje') {
      payload.tipoPropiedad = form.tipoPropiedad
      payload.estrellas = form.estrellas ? parseInt(form.estrellas, 10) : undefined
      payload.textoPrecio = form.textoPrecio || undefined
    }

    try {
      if (editingId) {
        await updateProduct.mutateAsync({ id: editingId, data: payload })
        toast.success('Producto actualizado')
      } else {
        await createProduct.mutateAsync(payload)
        toast.success('Producto creado')
      }
      setIsModalOpen(false)
      setEditingId(null)
    } catch {
      toast.error('Error al guardar el producto')
    }
  }

  const handlePhoto = async (id: string, file: File) => {
    try {
      await uploadPhoto.mutateAsync({ id, file })
      toast.success('Foto actualizada')
    } catch {
      toast.error('Error al subir la foto')
    }
  }

  const toggleActive = async (item: any) => {
    await updateProduct.mutateAsync({ id: item.id, data: { isActive: !item.isActive } })
    toast.success(item.isActive ? 'Producto ocultado' : 'Producto publicado')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const inputClass = "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-shadow text-sm"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Productos</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Hospedaje y mesas: precio, comodidades, política de cancelación y más.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 active:scale-95 transition-all shadow-sm shadow-emerald-600/20"
        >
          <Plus className="h-4 w-4" />
          Nuevo producto
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab('hospedaje')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'hospedaje' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'}`}
        >
          <Hotel className="h-4 w-4" /> Hospedaje
        </button>
        <button
          onClick={() => setTab('mesa')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'mesa' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'}`}
        >
          <UtensilsCrossed className="h-4 w-4" /> Mesas
        </button>
      </div>

      {items.length === 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-12 text-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Aún no tenés productos de {tab === 'hospedaje' ? 'hospedaje' : 'mesas'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
            Crealo para que aparezca en la app con precio, comodidades y disponibilidad real.
          </p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            Crear producto
          </button>
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item: any) => (
            <div key={item.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="relative h-32 bg-slate-100 dark:bg-slate-700">
                {item.photoUrl ? (
                  <img src={item.photoUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {tab === 'hospedaje' ? (
                      <Hotel className="h-8 w-8 text-slate-300 dark:text-slate-500" />
                    ) : (
                      <UtensilsCrossed className="h-8 w-8 text-slate-300 dark:text-slate-500" />
                    )}
                  </div>
                )}
                <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold ${item.isActive !== false ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'}`}>
                  {item.isActive !== false ? 'Activo' : 'Oculto'}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{item.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 min-h-[2.5rem]">
                  {item.description || 'Sin descripción'}
                </p>
                <div className="mt-3 text-sm font-bold text-emerald-600">
                  {item.textoPrecio || `Bs ${item.price}`}
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 dark:border-slate-700 pt-4">
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Foto
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) handlePhoto(item.id, file)
                    }} />
                  </label>
                  <button
                    onClick={() => toggleActive(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    {item.isActive !== false ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {item.isActive !== false ? 'Ocultar' : 'Publicar'}
                  </button>
                  <button
                    onClick={() => openEdit(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </button>
                  <button
                    onClick={() => setDeleteId(item.id)}
                    className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Editar producto' : 'Nuevo producto'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingId && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                Tipo de producto
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'hospedaje' | 'mesa' })}
                className={inputClass}
              >
                <option value="hospedaje">Hospedaje</option>
                <option value="mesa">Mesa</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
              Nombre
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={form.type === 'hospedaje' ? 'Ej. Habitación doble con vista' : 'Ej. Mesa para 4 - Terraza'}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
              Descripción
            </label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="Describe el producto..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
              Características
            </label>
            <Textarea
              value={form.caracteristicas}
              onChange={(e) => setForm({ ...form, caracteristicas: e.target.value })}
              rows={2}
              placeholder="Ej. Hotel boutique con piscina y spa"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                Precio (Bs)
              </label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                Cupo
              </label>
              <Input
                type="number"
                min="0"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                placeholder="0 = sin límite"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                Modalidad de reserva
              </label>
              <select
                value={form.modalidadReserva}
                onChange={(e) => setForm({ ...form, modalidadReserva: e.target.value })}
                className={inputClass}
              >
                <option value="solicitud">Solicitud</option>
                <option value="instantanea">Instantánea</option>
                <option value="ninguna">Sin reserva</option>
              </select>
            </div>
          </div>

          {form.type === 'hospedaje' && (
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                  Tipo de propiedad
                </label>
                <select
                  value={form.tipoPropiedad}
                  onChange={(e) => setForm({ ...form, tipoPropiedad: e.target.value })}
                  className={inputClass}
                >
                  <option value="hotel">Hotel</option>
                  <option value="bnb">B&B</option>
                  <option value="inn">Posada</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                  Estrellas
                </label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={form.estrellas}
                  onChange={(e) => setForm({ ...form, estrellas: e.target.value })}
                  placeholder="1-5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
                  Texto de precio
                </label>
                <Input
                  value={form.textoPrecio}
                  onChange={(e) => setForm({ ...form, textoPrecio: e.target.value })}
                  placeholder="Ej. Precio por noche"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
              Comodidades
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {amenityCatalog.map((a) => (
                <label key={a.id} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.comodidades.includes(a.id)}
                    onChange={() => toggleAmenity(a.id)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  {a.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide mb-1.5">
              Política de cancelación
            </label>
            <select
              value={form.policyId}
              onChange={(e) => setForm({ ...form, policyId: e.target.value })}
              className={inputClass}
            >
              <option value="">Sin política específica</option>
              {(cancellationPolicies || []).map((policy: any) => (
                <option key={policy.id} value={policy.id}>{policy.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.tieneOferta}
                onChange={(e) => setForm({ ...form, tieneOferta: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Tiene oferta</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.reembolsable}
                onChange={(e) => setForm({ ...form, reembolsable: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Reembolsable</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.pagoDiferido}
                onChange={(e) => setForm({ ...form, pagoDiferido: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Pago diferido</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={createProduct.isPending || updateProduct.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {(createProduct.isPending || updateProduct.isPending) ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingId ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          try {
            await deleteProduct.mutateAsync(deleteId)
            toast.success('Producto eliminado')
          } catch {
            toast.error('Error al eliminar el producto')
          }
          setDeleteId(null)
        }}
        title="Eliminar producto"
        message="¿Seguro que deseas eliminar este producto? Esta acción lo ocultará."
        confirmLabel="Eliminar"
        variant="danger"
      />
    </div>
  )
}
