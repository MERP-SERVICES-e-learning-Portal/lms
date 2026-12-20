import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, Clock, CheckCircle2, Play } from 'lucide-react';
import { assessmentsApi } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';

export const AssessmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ['student', 'assessments'],
    queryFn: assessmentsApi.list,
  });

  const { data: activeDetail } = useQuery({
    queryKey: ['student', 'assessment', activeId],
    queryFn: () => assessmentsApi.get(activeId!),
    enabled: Boolean(activeId),
  });

  const submitMutation = useMutation({
    mutationFn: () => assessmentsApi.submit(activeId!, answers),
    onSuccess: (res) => {
      toast({
        title: res.passed ? 'Assessment Passed!' : 'Assessment Submitted',
        description: `Score: ${res.scorePercent}%`,
        variant: res.passed ? 'success' : 'info',
      });
      setActiveId(null);
      setAnswers({});
      void queryClient.invalidateQueries({ queryKey: ['student', 'assessments'] });
    },
    onError: (err) => {
      toast({
        title: 'Submission failed',
        description: err instanceof Error ? err.message : 'Unable to submit assessment.',
        variant: 'error',
      });
    },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-h1 font-display text-fg">Assessments & Quizzes</h1>
        <p className="text-body-md text-fg-secondary mt-1">
          Complete timed evaluations to verify mastery and unlock course certificates.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Card key={i} className="h-36 animate-pulse bg-subtle" />
          ))}
        </div>
      ) : assessments.length === 0 ? (
        <Card padding="lg" className="text-center py-12 space-y-2">
          <ClipboardCheck className="w-9 h-9 text-fg-tertiary mx-auto" />
          <p className="text-h3 text-fg">No assessments available yet</p>
          <p className="text-body-md text-fg-secondary">Assessments for your enrolled courses will appear here.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assessments.map((a) => (
            <Card key={a.id} hoverable className="flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-caption text-fg-tertiary">{a.courseTitle}</span>
                  <Badge variant={a.status === 'completed' ? 'success' : 'brand'}>
                    {a.status === 'completed' ? `Score: ${a.scorePercent ?? 0}%` : 'Pending'}
                  </Badge>
                </div>
                <h2 className="text-title-lg text-fg">{a.title}</h2>
                <p className="text-caption text-fg-secondary flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {a.durationMinutes} mins
                  </span>
                  <span>{a.questionCount} questions</span>
                </p>
              </div>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant={a.status === 'completed' ? 'secondary' : 'primary'}
                  icon={a.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  onClick={() => {
                    setAnswers({});
                    setActiveId(a.id);
                  }}
                >
                  {a.status === 'completed' ? 'Retake' : 'Start Assessment'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeId)}
        onClose={() => setActiveId(null)}
        title={activeDetail?.title || 'Assessment'}
        description={activeDetail ? `${activeDetail.courseTitle} • ${activeDetail.durationMinutes} minutes` : undefined}
        size="lg"
      >
        {!activeDetail ? (
          <div className="py-8 text-center text-fg-secondary">Loading questions...</div>
        ) : (
          <div className="space-y-6">
            {activeDetail.questions.map((q, idx) => (
              <div key={q.id} className="space-y-2.5">
                <p className="text-label-lg text-fg">
                  {idx + 1}. {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                        className={`w-full text-left px-3.5 py-2.5 rounded-md border text-body-md transition-colors ${
                          selected
                            ? 'bg-brand-subtle border-fg-brand text-fg'
                            : 'bg-canvas border-line text-fg-secondary hover:border-line-strong'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="pt-4 border-t border-line flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setActiveId(null)}>
                Cancel
              </Button>
              <Button loading={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
                Submit Answers
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
