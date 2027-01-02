import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { arPlacesApi } from '../services/api'
import type { ArPlace, ArPlaceInput } from '../types'

const queryKey = ['admin-ar-places']

export function useArPlaces() {
  return useQuery<ArPlace[]>({
    queryKey,
    queryFn: async () => (await arPlacesApi.getAll()).data.data,
  })
}

export function useSaveArPlace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string | null; data: ArPlaceInput }) =>
      id ? arPlacesApi.update(id, data) : arPlacesApi.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })
}

export function useDeleteArPlace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => arPlacesApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  })
}
