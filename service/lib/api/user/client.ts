import { CreateUserPayload } from "@/types/user";
import apiClient from "../client";

export const createUser = async (user: CreateUserPayload) => {
  const response = await apiClient.post<CreateUserPayload>('/api/users', user);
  return response.data;
}

export const checkSubdomainAvailability = async (subdomain: string) => {
  const response = await apiClient.get<boolean>(`/api/users/check-subdomain?subdomain=${subdomain}`);
  return response.data;
}