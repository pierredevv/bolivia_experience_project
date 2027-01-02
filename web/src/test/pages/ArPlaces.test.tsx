import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AxiosError, AxiosHeaders } from 'axios'
import { toast } from 'sonner'
import AdminArPlaces from '../../pages/admin/ArPlaces'
import { arPlacesApi, placesApi } from '../../services/api'

vi.mock('../../services/api', () => ({
  arPlacesApi: { getAll: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  placesApi: { getAll: vi.fn() },
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const catedral = {
  id: 'ar1',
  title: 'Catedral',
  description: 'Consagrada en 1915',
  source: 'https://ejemplo.bo',
  placeId: 'p1',
  place: { id: 'p1', name: 'Catedral de San Lorenzo', latitude: -17.78, longitude: -63.18 },
  latitude: -17.7841,
  longitude: -63.1817,
  isActive: false,
}
const envelope = (data: unknown) => ({ data: { success: true, data } }) as never

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AdminArPlaces />
    </QueryClientProvider>,
  )

describe('AdminArPlaces', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(arPlacesApi.getAll).mockResolvedValue(envelope([catedral]))
    vi.mocked(placesApi.getAll).mockResolvedValue(
      envelope({ data: [{ id: 'p9', name: 'Plaza 24 de Septiembre' }], meta: {} }),
    )
  })

  const fillTexts = async () => {
    await userEvent.type(screen.getByLabelText('Título'), 'Plaza')
    await userEvent.type(screen.getByLabelText('Historia'), 'Fue Plaza de Armas')
    await userEvent.type(screen.getByLabelText('Fuente'), 'Libro')
  }

  it('crea un punto con la ubicación del lugar elegido', async () => {
    vi.mocked(arPlacesApi.create).mockResolvedValue(envelope({}))
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo punto' }))
    await fillTexts()
    await userEvent.type(screen.getByLabelText('Lugar del catálogo'), 'plaza')
    await userEvent.click(await screen.findByRole('button', { name: 'Plaza 24 de Septiembre' }))
    await userEvent.click(screen.getByRole('button', { name: 'Crear' }))

    await waitFor(() =>
      expect(arPlacesApi.create).toHaveBeenCalledWith({
        title: 'Plaza',
        description: 'Fue Plaza de Armas',
        source: 'Libro',
        placeId: 'p9',
        latitude: null,
        longitude: null,
        isActive: true,
      }),
    )
    expect(toast.success).toHaveBeenCalledWith('Punto creado')
  })

  it('exige coordenadas si no hay lugar', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo punto' }))
    await fillTexts()
    await userEvent.click(screen.getByRole('button', { name: 'Crear' }))

    expect(screen.getByLabelText('Latitud')).toBeInvalid()
    expect(arPlacesApi.create).not.toHaveBeenCalled()
  })

  it('al editar carga los valores y vaciar las coordenadas las borra', async () => {
    vi.mocked(arPlacesApi.update).mockResolvedValue(envelope({}))
    renderPage()
    expect(await screen.findByText('Oculto')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Editar Catedral' }))
    expect(screen.getByLabelText('Latitud')).toHaveValue(-17.7841)
    expect(screen.getByLabelText('Visible en la app')).not.toBeChecked()
    await userEvent.clear(screen.getByLabelText('Latitud'))
    await userEvent.clear(screen.getByLabelText('Longitud'))
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }))

    await waitFor(() =>
      expect(arPlacesApi.update).toHaveBeenCalledWith(
        'ar1',
        expect.objectContaining({ placeId: 'p1', latitude: null, longitude: null, isActive: false }),
      ),
    )
  })

  it('muestra el motivo que da la API y deja el formulario abierto', async () => {
    const config = { headers: new AxiosHeaders() }
    vi.mocked(arPlacesApi.update).mockRejectedValue(
      new AxiosError('400', '400', config, null, {
        status: 400,
        statusText: '',
        headers: {},
        config,
        data: { success: false, error: { code: 400, message: 'El lugar elegido no existe' } },
      }),
    )
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Editar Catedral' }))
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('El lugar elegido no existe'))
    expect(screen.getByLabelText('Título')).toBeInTheDocument()
  })

  it('pide confirmación antes de borrar', async () => {
    vi.mocked(arPlacesApi.delete).mockResolvedValue(envelope({}))
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Catedral' }))
    expect(arPlacesApi.delete).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await waitFor(() => expect(arPlacesApi.delete).toHaveBeenCalledWith('ar1'))
  })

  it('avisa si la lista no carga', async () => {
    vi.mocked(arPlacesApi.getAll).mockRejectedValue(new Error('red'))
    renderPage()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
