import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award, Download, ShieldCheck } from 'lucide-react';
import { certificatesApi } from '@/lib/api';
import { sanitizeSafeHref } from '@/lib/security';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const CertificatesPage: React.FC = () => {
  const { data: certificates = [], isLoading } = useQuery({
    queryKey: ['student', 'certificates'],
    queryFn: certificatesApi.list,
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-h1 font-display text-fg">Earned Certificates</h1>
        <p className="text-body-md text-fg-secondary mt-1">
          Verifiable credentials awarded upon completing courses and passing assessments.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Card key={i} className="h-36 animate-pulse bg-subtle" />
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <Card padding="lg" className="text-center py-12 space-y-2">
          <Award className="w-9 h-9 text-fg-tertiary mx-auto" />
          <p className="text-h3 text-fg">No certificates earned yet</p>
          <p className="text-body-md text-fg-secondary">
            Complete a course and pass its final assessment to earn your first certificate.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certificates.map((cert) => (
            <Card key={cert.id} hoverable className="flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <Badge variant="success">
                  <ShieldCheck className="w-3 h-3" /> Verified Credential
                </Badge>
                <h2 className="text-title-lg text-fg">{cert.courseTitle}</h2>
                <p className="text-caption text-fg-tertiary">
                  Issued {new Date(cert.issuedAt).toLocaleDateString()} • ID: {cert.credentialCode}
                </p>
              </div>
              {cert.downloadUrl && (
                <div className="flex justify-end">
                  <a
                    href={sanitizeSafeHref(cert.downloadUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-action-secondary border border-line text-label-sm text-fg hover:bg-action-secondary-hover"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </a>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
