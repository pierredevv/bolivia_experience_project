import { useState } from 'react'
import { AxiosError } from 'axios'
import { Loader2, Pencil, Plus, ScanEye, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useArPlaces, useDeleteArPlace, useSaveArPlace } from '../../hooks/useArPlaces'
import { usePlaces } from '../../hooks/usePlaces'
import type { ArPlace, Place } from '../../types'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Textarea from '../../components/ui/Textarea'

const emptyForm = {
  title: '',
  description: '',
  source: '',
  placeId: '',
  placeName: '',
  latitude: '',
  longitude: '',
  isActive: true,
}

/** La API explica qué falta (p. ej. la ubicación): se muestra tal cual. */
function errorMessage(error: unknown, fallback: string): string {
  const apiError = error instanceof AxiosError ? error.response?.data?.error : undefined
  return apiError?.details?.join('. ') || apiError?.message || fallback
}

function PlacePicker({
  placeId,
  placeName,
  onChange,
}: {
  placeId: string
  placeName: string
  onChange: (place: { id: string; name: string } | null) => void
}) {
  const [search, setSearch] = useState('')
  const term = search.trim()
  const { data } = usePlaces({ limit: 8, search: term || undefined })

  if (placeId) {
    return (
      <div className="space-y-1">
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Lugar del catálogo</p>
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 text-sm text-neutral-900 dark:text-neutral-100">
          <span className="truncate">{placeName}</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-sm font-medium text-red-600 hover:underline flex-shrink-0"
          >
            Quitar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Input
        label="Lugar del catálogo"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar por nombre (opcional)"
        autoComplete="off"
      />
      {term && (
        <ul className="mt-1 max-h-40 overflow-y-auto rounded-lg border border-neutral-200 dark:border-neutral-700 text-sm text-neutral-900 dark:text-neutral-100">
          {(data?.data ?? []).map((place: Place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => { onChange(place); setSearch('') }}
                className="w-full text-left px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-700"
              >
                {place.name}
              </button>
            </li>
          ))}
          {data?.data?.length === 0 && <li className="px-4 py-2 text-neutral-500">Sin resultados</li>}
        </ul>
      )}
    </div>
  )
}

export default function AdminArPlaces() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: points, isLoading, isError } = useArPlaces()
  const savePoint = useSaveArPlace()
  const deletePoint = useDeleteArPlace()

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setIsModalOpen(true)
  }

  const openEdit = (point: ArPlace) => {
    setEditingId(point.id)
    setForm({
      title: point.title,
      description: point.description,
      source: point.source,
      placeId: point.placeId ?? '',
      placeName: point.place?.name ?? '',
      latitude: point.latitude?.toString() ?? '',
      longitude: point.longitude?.toString() ?? '',
      isActive: point.isActive,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // null borra el valor: sin coordenadas propias se usan las del lugar.
    const coordinate = (value: string) => (value.trim() === '' ? null : Number(value))
    try {
      await savePoint.mutateAsync({
        id: editingId,
        data: {
          title: form.title,
          description: form.description,
          source: form.source,
          placeId: form.placeId || null,
          latitude: coordinate(form.latitude),
          longitude: coordinate(form.longitude),
          isActive: form.isActive,
        },
      })
      toast.success(editingId ? 'Punto actualizado' : 'Punto creado')
      setIsModalOpen(false)
    } catch (error) {
      toast.error(errorMessage(error, 'Error al guardar el punto'))
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deletePoint.mutateAsync(deleteId)
      toast.success('Punto eliminado')
      setDeleteId(null)
    } catch (error) {
      toast.error(errorMessage(error, 'Error al eliminar el punto'))
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">Realidad aumentada</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Lo que el turista lee al apuntar la cámara a un lugar
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium hover:bg-primary-800 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Nuevo punto
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-700" />
        </div>
      ) : isError ? (
        <p role="alert" className="py-20 text-center text-red-600">
          No se pudieron cargar los puntos. Recargá la página.
        </p>
      ) : !points?.length ? (
        <EmptyState
          icon={ScanEye}
          title="No hay puntos"
          description="Creá el primero para que aparezca en la cámara de la app."
          action={{ label: 'Crear punto', onClick: openCreate }}
        />
      ) : (
        <ul className="bg-white dark:bg-neutral-800 rounded-2xl shadow-sm divide-y divide-neutral-200 dark:divide-neutral-700">
          {points.map((point) => (
            <li key={point.id} className="flex items-start justify-between gap-4 px-6 py-4">
              <div className="min-w-0">
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {point.title}
                  {!point.isActive && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                      Oculto
                    </span>
                  )}
                </p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">{point.description}</p>
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {point.latitude != null
                    ? `${point.latitude}, ${point.longitude}`
                    : 'Ubicación del lugar'}
                  {point.place && ` · ${point.place.name}`}
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => openEdit(point)}
                  aria-label={`Editar ${point.title}`}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400 hover:text-primary-700"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeleteId(point.id)}
                  aria-label={`Eliminar ${point.title}`}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-neutral-500 dark:text-neutral-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Editar punto' : 'Nuevo punto'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Título"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={120}
            required
          />
          <Textarea
            label="Historia"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            maxLength={2000}
            rows={5}
            required
          />
          <Input
            label="Fuente"
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            maxLength={500}
            helperText="Enlace, libro o placa que confirma la información"
            required
          />
          <PlacePicker
            placeId={form.placeId}
            placeName={form.placeName}
            onChange={(place) => setForm({ ...form, placeId: place?.id ?? '', placeName: place?.name ?? '' })}
          />
          <div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Latitud"
                type="number"
                step="any"
                min={-90}
                max={90}
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                placeholder="-17.7833"
                required={!form.placeId || form.longitude !== ''}
              />
              <Input
                label="Longitud"
                type="number"
                step="any"
                min={-180}
                max={180}
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                placeholder="-63.1821"
                required={!form.placeId || form.latitude !== ''}
              />
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Con un lugar elegido podés dejarlas vacías: se usa la ubicación del lugar.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4"
            />
            Visible en la app
          </label>
          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-600 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={savePoint.isPending}
              className="px-4 py-2 rounded-lg bg-primary-700 text-white text-sm font-medium hover:bg-primary-800 disabled:opacity-50"
            >
              {savePoint.isPending ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Eliminar punto"
        message="Dejará de aparecer en la cámara de la app. Para ocultarlo sin perder el texto, editalo y desmarcá «Visible en la app»."
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={deletePoint.isPending}
      />
    </div>
  )
}
