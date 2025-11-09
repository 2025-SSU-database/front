import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UserProfile } from '@/types/user'
import { getMockCurrentUser, setMockCurrentUser } from './useCurrentUser'

export type UpdateCurrentUserPayload = {
  id: string
  name?: string
  email?: string
  preferredLanguage?: string
  avatarUrl?: string
}

const mutateCurrentUser = async (payload: UpdateCurrentUserPayload): Promise<UserProfile> => {
  const currentUser = getMockCurrentUser()

  if (payload.id !== currentUser.id) {
    throw new Error('접근 권한이 없습니다.')
  }

  if (payload.name !== undefined) {
    const trimmedName = payload.name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      throw new Error('이름은 2자 이상 50자 이하이어야 합니다.')
    }
  }

  const timestamp = new Date().toISOString()
  const updatedUser: UserProfile = {
    ...currentUser,
    name: payload.name !== undefined ? payload.name : currentUser.name,
    email: payload.email !== undefined ? payload.email : currentUser.email,
    preferredLanguage:
      payload.preferredLanguage !== undefined ? payload.preferredLanguage : currentUser.preferredLanguage,
    avatarUrl: payload.avatarUrl !== undefined ? payload.avatarUrl : currentUser.avatarUrl,
    updatedAt: timestamp,
  }

  await new Promise((resolve) => setTimeout(resolve, 200))

  setMockCurrentUser(updatedUser)

  return { ...updatedUser }
}

export const useUpdateCurrentUser = () => {
  const queryClient = useQueryClient()

  return useMutation<UserProfile, Error, UpdateCurrentUserPayload>({
    mutationFn: mutateCurrentUser,
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'me'], data)
    },
  })
}
