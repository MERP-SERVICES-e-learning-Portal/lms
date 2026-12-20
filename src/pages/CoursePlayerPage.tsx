import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  FileText,
  StickyNote,
  Download,
  Play,
  Plus,
} from 'lucide-react';
import { LessonItem, studentApi } from '@/lib/api';
import { sanitizeSafeHref } from '@/lib/security';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SlideOverDrawer } from '@/components/ui/SlideOverDrawer';
import { useToast } from '@/components/ui/Toast';

export const CoursePlayerPage: React.FC = () => {
  const { courseId = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [playbackRate, setPlaybackRate] = useState(1);

  const { data: course, isLoading } = useQuery({
    queryKey: ['student', 'course', courseId],
    queryFn: () => studentApi.getCourseDetail(courseId),
    enabled: Boolean(courseId),
  });

  const allLessons = useMemo<LessonItem[]>(
    () => (course ? course.modules.flatMap((m) => m.lessons) : []),
    [course],
  );

  const activeLesson = useMemo(
    () => allLessons.find((l) => l.id === activeLessonId) || allLessons[0] || null,
    [allLessons, activeLessonId],
  );

  useEffect(() => {
    if (videoRef.current && activeLesson?.lastTimestampSec) {
      videoRef.current.currentTime = activeLesson.lastTimestampSec;
    }
  }, [activeLesson?.id, activeLesson?.lastTimestampSec]);

  const { data: notes = [] } = useQuery({
    queryKey: ['student', 'lesson-notes', activeLesson?.id],
    queryFn: () => studentApi.getLessonNotes(activeLesson!.id),
    enabled: Boolean(activeLesson?.id) && notesOpen,
  });

  const progressMutation = useMutation({
    mutationFn: (payload: { lessonId: string; completed?: boolean; lastTimestampSec?: number }) =>
      studentApi.updateLessonProgress(courseId, payload.lessonId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['student', 'course', courseId] });
      void queryClient.invalidateQueries({ queryKey: ['student', 'enrollments'] });
    },
  });

  const noteMutation = useMutation({
    mutationFn: (content: string) =>
      studentApi.createLessonNote(activeLesson!.id, {
        timestampSec: Math.floor(videoRef.current?.currentTime || 0),
        content,
      }),
    onSuccess: () => {
      setNoteDraft('');
      void queryClient.invalidateQueries({ queryKey: ['student', 'lesson-notes', activeLesson?.id] });
      toast({ title: 'Note saved', variant: 'success' });
    },
  });

  const handleCompleteAndNext = () => {
    if (!activeLesson) return;
    progressMutation.mutate(
      { lessonId: activeLesson.id, completed: true },
      {
        onSuccess: () => {
          toast({ title: 'Lesson marked complete', variant: 'success' });
          const idx = allLessons.findIndex((l) => l.id === activeLesson.id);
          if (idx >= 0 && idx + 1 < allLessons.length) {
            setActiveLessonId(allLessons[idx + 1].id);
          }
        },
      },
    );
  };

  if (isLoading) {
    return <Card className="h-96 animate-pulse bg-subtle" />;
  }

  if (!course) {
    return (
      <Card padding="lg" className="text-center py-12 space-y-3">
        <p className="text-h3 text-fg">Course not found</p>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={<ChevronLeft className="w-4 h-4" />} onClick={() => navigate('/')}>
            Dashboard
          </Button>
          <div>
            <h1 className="text-h3 font-display text-fg">{course.title}</h1>
            <p className="text-caption text-fg-secondary">{Math.round(course.progressPercent)}% complete</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<StickyNote className="w-4 h-4" />} onClick={() => setNotesOpen(true)}>
            Lesson Notes
          </Button>
          <Button
            size="sm"
            loading={progressMutation.isPending}
            icon={<CheckCircle2 className="w-4 h-4" />}
            onClick={handleCompleteAndNext}
          >
            Complete & Continue
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-4">
          {activeLesson ? (
            <>
              <Card padding="none" className="overflow-hidden">
                {activeLesson.videoUrl ? (
                  <div className="bg-black relative">
                    <video
                      ref={videoRef}
                      src={sanitizeSafeHref(activeLesson.videoUrl, '')}
                      controls
                      className="w-full aspect-video"
                      onPause={() => {
                        if (videoRef.current) {
                          progressMutation.mutate({
                            lessonId: activeLesson.id,
                            lastTimestampSec: Math.floor(videoRef.current.currentTime),
                          });
                        }
                      }}
                    />
                    <div className="px-4 py-2 bg-surface border-t border-line flex items-center justify-between text-caption">
                      <span className="text-fg-secondary">Playback Speed</span>
                      <div className="flex items-center gap-1">
                        {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => {
                              setPlaybackRate(rate);
                              if (videoRef.current) videoRef.current.playbackRate = rate;
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              playbackRate === rate
                                ? 'bg-brand text-fg-onbrand'
                                : 'bg-subtle text-fg-secondary hover:text-fg'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-subtle/40 border-b border-line flex items-center gap-3">
                    <FileText className="w-5 h-5 text-fg-brand" />
                    <span className="text-label-md text-fg">Interactive Reading & Lab Lesson</span>
                  </div>
                )}

                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-h2 text-fg">{activeLesson.title}</h2>
                    <Badge variant={activeLesson.completed ? 'success' : 'neutral'}>
                      {activeLesson.completed ? 'Completed' : activeLesson.type}
                    </Badge>
                  </div>
                  {activeLesson.contentMarkdown && (
                    <div className="text-body-lg text-fg-secondary whitespace-pre-wrap leading-relaxed">
                      {activeLesson.contentMarkdown}
                    </div>
                  )}
                  {activeLesson.resources && activeLesson.resources.length > 0 && (
                    <div className="pt-4 border-t border-line space-y-2">
                      <h3 className="text-label-md text-fg">Lesson Resources</h3>
                      <div className="flex flex-wrap gap-2">
                        {activeLesson.resources.map((res) => (
                          <a
                            key={res.id}
                            href={sanitizeSafeHref(res.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-subtle border border-line text-label-sm text-fg hover:border-line-strong"
                          >
                            <Download className="w-3.5 h-3.5 text-fg-brand" />
                            {res.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </>
          ) : (
            <Card padding="lg" className="text-center py-12 text-fg-secondary">
              Select a lesson from the syllabus to begin.
            </Card>
          )}
        </div>

        <div className="lg:col-span-4">
          <Card padding="none" className="overflow-hidden">
            <div className="px-4 py-3 border-b border-line bg-subtle/40">
              <h3 className="text-title-md text-fg">Course Syllabus</h3>
            </div>
            <div className="max-h-[70vh] overflow-y-auto custom-scrollbar divide-y divide-line">
              {course.modules.map((mod) => (
                <div key={mod.id} className="p-3 space-y-1">
                  <p className="px-2 py-1 text-label-sm text-fg-tertiary uppercase tracking-wider">
                    {mod.title}
                  </p>
                  {mod.lessons.map((lesson) => {
                    const isActive = activeLesson?.id === lesson.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left transition-colors ${
                          isActive
                            ? 'bg-brand-subtle text-fg-brand'
                            : 'text-fg-secondary hover:bg-surface-hover hover:text-fg'
                        }`}
                      >
                        {lesson.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-fg-success shrink-0" />
                        ) : isActive ? (
                          <Play className="w-4 h-4 text-fg-brand shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-fg-tertiary shrink-0" />
                        )}
                        <span className="text-body-md truncate flex-1">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <SlideOverDrawer
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        title="Timestamped Lesson Notes"
        subtitle={activeLesson?.title}
      >
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (noteDraft.trim()) noteMutation.mutate(noteDraft.trim());
            }}
            className="space-y-2"
          >
            <textarea
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write a note at the current video timestamp..."
              className="w-full p-3 rounded-md bg-canvas border border-line text-body-md text-fg focus:outline-none focus:border-line-focus"
            />
            <Button type="submit" size="sm" loading={noteMutation.isPending} icon={<Plus className="w-3.5 h-3.5" />}>
              Save Note
            </Button>
          </form>

          <div className="space-y-2.5 pt-2 border-t border-line">
            {notes.length === 0 ? (
              <p className="text-caption text-fg-tertiary text-center py-6">No notes for this lesson yet.</p>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="p-3 rounded-md bg-subtle border border-line space-y-1">
                  <span className="text-[11px] font-mono text-fg-brand">
                    {Math.floor(n.timestampSec / 60)}:{String(n.timestampSec % 60).padStart(2, '0')}
                  </span>
                  <p className="text-body-md text-fg">{n.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </SlideOverDrawer>
    </div>
  );
};
