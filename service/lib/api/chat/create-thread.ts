import apiClient from "../client";

export const createThread = async (token: string) => {
  const response = await apiClient.post('/agent/threads', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const { thread_id } = await response.data;

  return thread_id;
}