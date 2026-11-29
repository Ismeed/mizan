import crypto from 'crypto';
import {
  AIEvidenceContextV2,
  VerifiedHydratedNavigationContext,
  getMandatoryAIRestrictions,
  EvidenceSupportsCategory,
} from '../../../../../packages/shared/src';
import { EvidenceCitationService } from '../../evidence/services/evidence-citation.service';

export class AIEvidenceContextV2Service {
  /**
   * Constructs authoritative AIEvidenceContextV2 with all 12 mandatory AI safety restrictions.
   */
  static buildVerifiedAIContext(hydratedContext: VerifiedHydratedNavigationContext): AIEvidenceContextV2 {
    const payload = hydratedContext.verifiedNavigation;
    const payloadAny = payload as any;
    const evidenceRec = hydratedContext.evidence as any;

    const lang = payloadAny.profile?.languageTag || 'en';
    const madhhab = payloadAny.profile?.selectedMadhhab || 'HANAFI';

    const citation = EvidenceCitationService.formatCitation(evidenceRec, lang, madhhab);

    const calcContext = payloadAny.calculation
      ? {
          calculationId: payloadAny.calculation.calculationId,
          resultId: payloadAny.calculation.resultId,
          resultItemId: payloadAny.calculation.resultItemId,
          module: payloadAny.calculation?.module || 'MIRATH',
          selectedMadhhab: madhhab,
          languageTag: lang,
          locale: payloadAny.profile?.locale || `${lang}-NG`,
          currencyCode: payloadAny.profile?.currencyCode || 'NGN',
          knowledgeReleaseVersion: payload.versions.knowledgeReleaseVersion || '1.0.0',
          ruleEngineVersion: payload.versions.ruleEngineVersion || '1.0.0',
        }
      : null;

    const rawContext: AIEvidenceContextV2 = {
      task: (payload.requestedView?.mode as any) || 'EXPLAIN_VERIFIED_EVIDENCE',
      navigation: {
        navigationId: payload.navigationId,
        action: payload.action,
        payloadVersion: payload.payloadVersion,
        originType: payload.origin.originType,
      },
      calculationContext: calcContext,
      subjectContext: payloadAny.subject
        ? {
            subjectType: payloadAny.subject.subjectType,
            subjectId: payloadAny.subject.subjectId,
            subjectVersion: payloadAny.subject.subjectVersion,
            instanceId: payloadAny.subject.instanceId,
            approvedLocalizedLabel: payloadAny.subject.subjectId,
          }
        : null,
      decisionContext: hydratedContext.resultItem
        ? {
            status: hydratedContext.resultItem.status || 'COMPLETED',
            decisionCode: hydratedContext.resultItem.decisionCode || 'ASSIGNED',
            decisionType: hydratedContext.resultItem.decisionType || 'SHARE_ALLOCATION',
            authoritativePayload: hydratedContext.resultItem,
            exactValues: hydratedContext.resultItem.exactValues || {},
            monetaryValues: [],
          }
        : null,
      ruleContext: hydratedContext.appliedRule
        ? {
            ruleId: hydratedContext.appliedRule.ruleId,
            ruleVersion: hydratedContext.appliedRule.ruleVersion,
            ruleFamilyId: hydratedContext.appliedRule.ruleFamilyId,
            ruleType: hydratedContext.appliedRule.ruleType,
            selectedMadhhab: madhhab,
            resolvedRuleSnapshotId: hydratedContext.appliedRule.resolvedRuleSnapshotId,
            approvedRuleSummary: hydratedContext.appliedRule.descriptionEn || hydratedContext.appliedRule.titleEn || '',
          }
        : null,
      evidenceContext: {
        evidenceId: evidenceRec.evidenceId || payloadAny.evidence?.evidenceId || '',
        evidenceVersion: evidenceRec.version || payloadAny.evidence?.evidenceVersion || '1.0.0',
        evidenceType: evidenceRec.evidenceType || 'QURAN',
        canonicalReference: citation.reference.full,
        originalText: citation.content.originalText,
        approvedTranslations: [
          {
            languageTag: lang,
            translationText: citation.content.approvedTranslation || citation.reference.full,
            attributionText: citation.content.attributionText || 'MIZAN Approved Translation',
          },
        ],
        sourceMetadata: evidenceRec.sourceProvenance || {},
        supports: payloadAny.evidence?.supports || EvidenceSupportsCategory.DECISION,
        evidenceLinkId: payloadAny.evidence?.resultEvidenceLinkId,
      },
      explanationContext: hydratedContext.explanation
        ? {
            explanationId: hydratedContext.explanation.explanationId,
            explanationVersion: hydratedContext.explanation.explanationVersion,
            approvedShortExplanation: hydratedContext.explanation.shortExplanation || '',
            approvedFullExplanation: hydratedContext.explanation.fullExplanation || '',
          }
        : null,
      restrictions: getMandatoryAIRestrictions(),
      integrity: {
        contextChecksum: '',
        verifiedAt: new Date().toISOString(),
      },
    };

    // Calculate checksum
    const contextJson = JSON.stringify({
      navId: rawContext.navigation.navigationId,
      evidenceId: rawContext.evidenceContext.evidenceId,
      madhhab: rawContext.evidenceContext.canonicalReference,
      restrictions: rawContext.restrictions,
    });
    rawContext.integrity.contextChecksum = crypto.createHash('sha256').update(contextJson).digest('hex');

    return rawContext;
  }
}
