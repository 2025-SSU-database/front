import { useQuery } from '@tanstack/react-query'
import { UserProfile } from '@/types/user'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const createInitialUser = (): UserProfile => ({
  id: '2',
  email: 'test@example3.com',
  name: 'Test User3',
  subdomain: 'test-user3',
  cognitoUserId: 'cognito-123453',
  avatarUrl: 'https://example2.com/avatar.jpg',
  preferredLanguage: 'C++',
  createdAt: '2025-11-04T11:06:00.340895',
  updatedAt: '2025-11-04T11:06:00.340927',
})

let mockCurrentUser = createInitialUser()

const fetchCurrentUser = async (): Promise<UserProfile> => {
  await delay(200)
  return { ...mockCurrentUser }
}

export const useCurrentUser = () => {
  return useQuery<UserProfile>({
    queryKey: ['user', 'me'],
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  })
}

export const getMockCurrentUser = () => mockCurrentUser
export const setMockCurrentUser = (nextUser: UserProfile) => {
  mockCurrentUser = nextUser
}
