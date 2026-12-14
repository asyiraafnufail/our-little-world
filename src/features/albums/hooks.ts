import { useQuery } from '@tanstack/react-query';
import {
  fetchAlbumDetail,
  fetchAlbums,
} from '@/features/albums/album-service';

export const albumKeys = {
  all: ['albums'] as const,
  list: (coupleId: string) => ['albums', 'list', coupleId] as const,
  detail: (albumId: string) => ['albums', 'detail', albumId] as const,
};

export function useAlbumsQuery(coupleId: string | null | undefined) {
  return useQuery({
    queryKey: albumKeys.list(coupleId ?? 'none'),
    enabled: Boolean(coupleId),
    queryFn: () => fetchAlbums(coupleId as string),
  });
}

export function useAlbumDetailQuery(albumId: string | undefined) {
  return useQuery({
    queryKey: albumKeys.detail(albumId ?? 'none'),
    enabled: Boolean(albumId),
    queryFn: () => fetchAlbumDetail(albumId as string),
  });
}
