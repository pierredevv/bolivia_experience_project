import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../services/api'

export function useCancellationPolicies() {
  return useQuery({
    queryKey: ['admin-cancellation-policies'],
    queryFn: async () => {
      const response = await adminApi.getCancellationPolicies()
      return response.data.data
    },
  })
}

export function useCreateCancellationPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: any) => {
      const response = await adminApi.createCancellationPolicy(data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cancellation-policies'] })
    },
  })
}

export function useUpdateCancellationPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await adminApi.updateCancellationPolicy(id, data)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cancellation-policies'] })
    },
  })
}

export function useDeleteCancellationPolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await adminApi.deleteCancellationPolicy(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-cancellation-policies'] })
    },
  })
}
