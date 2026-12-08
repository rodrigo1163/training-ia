import { vi } from 'vitest';
import type { EffectivePlanService } from './effective-plan-service';
import type { QuotaRepository } from './quota-repository';
import { QuotaService, SourceReservationCommitError } from './quota-service';

describe('QuotaService source reservation', () => {
  it('keeps a persisted source when reservation confirmation fails', async () => {
    const commitSourceReservation = vi
      .fn()
      .mockRejectedValue(new Error('database unavailable'));
    const releaseSourceReservation = vi.fn();
    const quotas = {
      reserveSources: vi.fn().mockResolvedValue('reservation-id'),
      commitSourceReservation,
      releaseSourceReservation,
    } as unknown as QuotaRepository;
    const plans = {
      resolve: vi.fn().mockResolvedValue({ limits: { maxSources: 25 } }),
    } as unknown as EffectivePlanService;
    const service = new QuotaService(quotas, plans);
    const operation = vi.fn().mockResolvedValue('persisted');

    await expect(
      service.withSourceReservation({
        orgId: 'org-id',
        storageKeys: ['file.pdf'],
        operation,
      }),
    ).rejects.toBeInstanceOf(SourceReservationCommitError);

    expect(operation).toHaveBeenCalledOnce();
    expect(commitSourceReservation).toHaveBeenCalledWith(
      'reservation-id',
      'org-id',
    );
    expect(releaseSourceReservation).not.toHaveBeenCalled();
  });
});
