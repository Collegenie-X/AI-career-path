import { LegalPageLayout } from '@/components/legal/LegalPageLayout';
import { LegalSectionRenderer } from '@/components/legal/LegalSectionRenderer';
import policy from '@/data/legal/teenpath-privacy-policy.json';

export const metadata = {
  title: policy.metadata.title,
  description: 'TeenPath 앱 개인정보 처리방침',
};

export default function TeenPathPrivacyPage() {
  return (
    <LegalPageLayout
      title={policy.metadata.title}
      lastUpdated={policy.metadata.lastUpdated}
      effectiveDate={policy.metadata.effectiveDate}
    >
      <LegalSectionRenderer sections={policy.sections} />
    </LegalPageLayout>
  );
}
