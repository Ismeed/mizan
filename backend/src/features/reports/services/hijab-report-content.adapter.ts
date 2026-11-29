/**
 * MIZAN — Hijab Report Content Adapter (Phase 14)
 * Formats inheritance blocking (Hijab Hirman & Hijab Nuqsan) for report sections.
 */

import type { ResultItem } from '@mizan/shared';

export class HijabReportContentAdapter {
  static formatHijabItem(item: ResultItem) {
    const payload = item.decision.authoritativePayload as Record<string, any> | undefined;
    return {
      heir: item.subject.subjectId,
      status: item.status,
      blockedBy: payload?.blockedBy ?? 'CANONICAL_HEIR_RULE',
      removeFromShareDistribution: payload?.removeFromShareDistribution ?? true,
      decisionCode: item.decision.decisionCode,
      evidenceReferences: (item.evidence ?? []).map((e) => e.evidenceId),
    };
  }
}
