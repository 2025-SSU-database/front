import { UserProfile } from "@/types/user";
import { createServerApiClient } from "../client";
import { AxiosError } from "axios";

export const getUserProfile = async (
  accessToken?: string
): Promise<UserProfile | null> => {
  if (!accessToken) {
    console.error('No access token provided');
    return null;
  }

  try {
    const apiClient = createServerApiClient(accessToken);
    const response = await apiClient.get<UserProfile>('/api/users/me');
    return response.data;
  } catch (error) {
    // 404 에러인 경우 구분하여 처리
    if (error instanceof AxiosError && error.response?.status === 404) {
      console.log('⚠️ User profile not found (404) - User needs to sign up');
      // 404인 경우 특별한 에러 객체를 throw하여 구분
      throw { code: 'USER_NOT_FOUND', status: 404 };
    }
    console.error('Error fetching user profile:', error);
    return null;
  }

}