import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  fetchMemoriesPage,
  fetchMemoryDetail,
} from '@/features/memories/memory-service';

export const memoryKeys = {
  all: ['memories'] as const,
  list: (coupleId: string, year?: number | null) =>
    ['memories', 'list', coupleId, year ?? 'all'] as const,
  detail: (memoryId: string) => ['memories', 'detail', memoryId] as const,
};

export function useMemoriesInfiniteQuery(
  coupleId: string | null | undefined,
  year?: number | null,
) {
  return useInfiniteQuery({
    queryKey: memoryKeys.list(coupleId ?? 'none', year),
    initialPageParam: 0,
    enabled: Boolean(coupleId),
    queryFn: ({ pageParam }) =>
      fetchMemoriesPage({
        coupleId: coupleId as string,
        pageParam,
        year,
      }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}

export function useMemoryDetailQuery(memoryId: string | undefined) {
  return useQuery({
    queryKey: memoryKeys.detail(memoryId ?? 'none'),
    enabled: Boolean(memoryId),
    queryFn: () => fetchMemoryDetail(memoryId as string),
  });
}
