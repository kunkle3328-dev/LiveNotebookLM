import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/query-client";

interface Podcast {
  id: number;
  title: string;
  transcript: string;
  createdAt: string;
}

export function usePodcast() {
  return useQuery<Podcast | null>({
    queryKey: ["/api/podcast"],
  });
}

export function useGeneratePodcast() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const baseUrl = getApiUrl();
      const url = new URL("/api/podcast/generate", baseUrl);

      const response = await fetch(url, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to generate podcast");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/podcast"] });
    },
  });
}
