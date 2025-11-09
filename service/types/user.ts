export interface User {
  id: UUID
  name: string
  email: string
  avatar?: string
}

export interface UserProfile {
  id: string
  email: string
  name: string
  cognitoUserId: string
  avatarUrl?: string
  preferredLanguage: string
  createdAt: string
  updatedAt: string
}