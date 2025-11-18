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
  subdomain: string
  cognitoUserId: string
  avatarUrl?: string
  preferredLanguage: string
  createdAt: string
  updatedAt: string
}

export interface CreateUserPayload {
  email: string
  name: string
  subdomain: string
  avatarUrl?: string
  preferredLanguage?: string
}