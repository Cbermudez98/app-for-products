import { ValidationError } from '@modules/shared/domain/errors/validation.error';
import { UuidPipe } from './uuid.pipe';

describe('UuidPipe', () => {
  let pipe: UuidPipe;

  beforeEach(() => {
    pipe = new UuidPipe();
  });

  it('accepts a valid uuid', async () => {
    const uuid = '7d3f1a60-0000-4000-8000-000000000001';

    await expect(pipe.transform(uuid, { type: 'param' })).resolves.toBe(uuid);
  });

  it('rejects an invalid uuid with a validation error', async () => {
    const error: unknown = await pipe
      .transform('abc', { type: 'param' })
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).issues).toEqual([
      { pointer: '#', detail: 'id must be a UUID' },
    ]);
  });
});
