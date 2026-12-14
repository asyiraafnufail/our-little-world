import { computeTargetDimensions } from '@/lib/image-pipeline';

describe('computeTargetDimensions', () => {
  it('scales down landscape images to maxDimension on longest edge', () => {
    expect(computeTargetDimensions(4000, 3000, 1440)).toEqual({
      width: 1440,
      height: 1080,
    });
  });

  it('scales down portrait images to maxDimension on longest edge', () => {
    expect(computeTargetDimensions(3000, 4000, 360)).toEqual({
      width: 270,
      height: 360,
    });
  });

  it('never upscales images smaller than maxDimension', () => {
    expect(computeTargetDimensions(800, 600, 1440)).toEqual({
      width: 800,
      height: 600,
    });
  });
});
