import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Play, BookOpen, Terminal, ClipboardCheck, AlertCircle, Sparkles } from 'lucide-react';
import { studentApi } from '@/lib/api';
import { useAuth } from '@/store/authStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressRing } from '@/components/ui/ProgressRing';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    data: enrollments = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['student', 'enrollments'],
    queryFn: studentApi.getEnrollments,
  });

  const featured = enrollments[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-display text-fg">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Learner'}
          </h1>
          <p className="text-body-md text-fg-secondary mt-1">
            Pick up where you left off or jump into an interactive assignment sandbox.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<Terminal className="w-4 h-4" />} onClick={() => navigate('/sandbox')}>
            Open Sandbox
          </Button>
          <Button variant="secondary" size="sm" icon={<ClipboardCheck className="w-4 h-4" />} onClick={() => navigate('/assessments')}>
            Assessments
          </Button>
        </div>
      </div>

      {isError && (
        <Card className="border-fg-danger/30 bg-tint-danger flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-fg-danger shrink-0" />
            <div>
              <p className="text-label-md text-fg-danger">Unable to load your enrolled courses</p>
              <p className="text-caption text-fg-secondary">
                {error instanceof Error ? error.message : 'Please check your connection to core-api.'}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Retry
          </Button>
        </Card>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="h-52 animate-pulse bg-subtle" />
          ))}
        </div>
      ) : enrollments.length === 0 && !isError ? (
        <Card padding="lg" className="text-center py-12 space-y-3">
          <BookOpen className="w-10 h-10 text-fg-tertiary mx-auto" />
          <h2 className="text-h3 text-fg">No active course enrollments yet</h2>
          <p className="text-body-md text-fg-secondary max-w-md mx-auto">
            Once you enroll in a course on MERP Academy, it will appear here with your lessons, labs, and assessments.
          </p>
        </Card>
      ) : (
        <>
          {featured && (
            <Card padding="lg" className="bg-gradient-to-br from-surface to-brand-subtle/40 border-fg-brand/20">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <Badge variant="brand">
                    <Sparkles className="w-3 h-3" /> Continue Learning
                  </Badge>
                  <h2 className="text-h2 font-display text-fg">{featured.title}</h2>
                  {featured.subtitle && <p className="text-body-md text-fg-secondary">{featured.subtitle}</p>}
                  <p className="text-caption text-fg-tertiary">
                    {featured.completedLessons} of {featured.totalLessons} lessons completed
                    {featured.instructorName ? ` • Instructor: ${featured.instructorName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <ProgressRing value={featured.progressPercent} size={64} strokeWidth={5} />
                  <Button
                    size="lg"
                    icon={<Play className="w-4 h-4" />}
                    onClick={() => navigate(`/courses/${featured.courseId}`)}
                  >
                    Resume Course
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <div className="space-y-3">
            <h2 className="text-h3 text-fg">Enrolled Courses ({enrollments.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {enrollments.map((course) => (
                <Card
                  key={course.id}
                  hoverable
                  className="flex flex-col justify-between gap-4 cursor-pointer"
                  onClick={() => navigate(`/courses/${course.courseId}`)}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <Badge variant={course.progressPercent >= 100 ? 'success' : 'neutral'}>
                        {course.progressPercent >= 100 ? 'Completed' : 'In Progress'}
                      </Badge>
                      <ProgressRing value={course.progressPercent} size={40} strokeWidth={3.5} />
                    </div>
                    <h3 className="text-title-lg text-fg line-clamp-2">{course.title}</h3>
                    {course.instructorName && (
                      <p className="text-caption text-fg-tertiary">By {course.instructorName}</p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-line flex items-center justify-between text-caption text-fg-secondary">
                    <span>
                      {course.completedLessons}/{course.totalLessons} lessons
                    </span>
                    <span className="text-fg-brand font-medium flex items-center gap-1">
                      Open <Play className="w-3 h-3" />
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
