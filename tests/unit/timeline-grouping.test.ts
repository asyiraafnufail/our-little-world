import { groupMemoriesByYearMonth } from '@/features/memories/memory-service';
import type { MemoryWithPhotos } from '@/types/database.types';

function makeMemory(id: string, memoryDate: string): MemoryWithPhotos {
  return {
    id,
    couple_id: 'c1',
    title: `Memory ${id}`,
    description: null,
    memory_date: memoryDate,
    created_by: 'u1',
    created_at: `${memoryDate}T10:00:00Z`,
    updated_at: `${memoryDate}T10:00:00Z`,
    photos: [],
    albumIds: [],
  };
}

describe('groupMemoriesByYearMonth', () => {
  it('groups memories chronologically descending by YYYY-MM', () => {
    const groups = groupMemoriesByYearMonth([
      makeMemory('1', '2026-01-10'),
      makeMemory('2', '2026-12-15'),
      makeMemory('3', '2026-12-01'),
    ]);

    expect(groups.map((g) => g.key)).toEqual(['2026-12', '2026-01']);
    expect(groups[0].items.map((m) => m.id)).toEqual(['2', '3']);
    expect(groups[1].items.map((m) => m.id)).toEqual(['1']);
  });
});
