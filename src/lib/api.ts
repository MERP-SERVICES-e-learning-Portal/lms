import { apiRequest } from './http';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  avatarUrl?: string;
}

export interface EnrolledCourse {
  id: string;
  courseId: string;
  title: string;
  slug?: string;
  subtitle?: string;
  thumbnailUrl?: string;
  instructorName?: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastLessonId?: string;
  lastAccessedAt?: string;
}

export interface LessonItem {
  id: string;
  title: string;
  durationSec?: number;
  type: 'video' | 'article' | 'lab' | 'quiz';
  videoUrl?: string;
  contentMarkdown?: string;
  completed: boolean;
  lastTimestampSec?: number;
  resources?: Array<{ id: string; title: string; url: string }>;
}

export interface CourseModule {
  id: string;
  title: string;
  order: number;
  lessons: LessonItem[];
}

export interface CourseDetail {
  id: string;
  title: string;
  description?: string;
  instructorName?: string;
  progressPercent: number;
  modules: CourseModule[];
}

export interface LessonNote {
  id: string;
  lessonId: string;
  timestampSec: number;
  content: string;
  createdAt: string;
}

export interface AssessmentSummary {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  status: 'pending' | 'completed';
  scorePercent?: number;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string }>;
}

export interface AssessmentDetail extends AssessmentSummary {
  questions: AssessmentQuestion[];
}

export interface CertificateItem {
  id: string;
  courseTitle: string;
  issuedAt: string;
  credentialCode: string;
  downloadUrl?: string;
}

export interface SandboxExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  testsPassed: number;
  testsTotal: number;
  testResults: Array<{ name: string; passed: boolean; message?: string }>;
}

export interface IntegrityTelemetry {
  pasteEventsCount: number;
  totalPastedChars: number;
  keystrokeCount: number;
  activeSeconds: number;
  snapshotCount: number;
}

export interface CommunicationMessage {
  id: string;
  channelType: 'qa' | 'cohort' | 'direct';
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  body: string;
  createdAt: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ accessToken: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => apiRequest<UserProfile>('/auth/me'),
  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),
  forgotPassword: (email: string) =>
    apiRequest<{ message?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};

export const studentApi = {
  getEnrollments: () => apiRequest<EnrolledCourse[]>('/student/enrollments'),
  getCourseDetail: (courseId: string) => apiRequest<CourseDetail>(`/student/courses/${courseId}`),
  updateLessonProgress: (
    courseId: string,
    lessonId: string,
    payload: { completed?: boolean; lastTimestampSec?: number },
  ) =>
    apiRequest<{ progressPercent: number }>(`/student/courses/${courseId}/lessons/${lessonId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  getLessonNotes: (lessonId: string) => apiRequest<LessonNote[]>(`/student/lessons/${lessonId}/notes`),
  createLessonNote: (lessonId: string, payload: { timestampSec: number; content: string }) =>
    apiRequest<LessonNote>(`/student/lessons/${lessonId}/notes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const assessmentsApi = {
  list: () => apiRequest<AssessmentSummary[]>('/student/assessments'),
  get: (id: string) => apiRequest<AssessmentDetail>(`/student/assessments/${id}`),
  submit: (id: string, answers: Record<string, string>) =>
    apiRequest<{ scorePercent: number; passed: boolean }>(`/student/assessments/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
};

export const sandboxApi = {
  run: (assignmentId: string, payload: { language: string; files: Record<string, string> }) =>
    apiRequest<SandboxExecutionResult>(`/student/assignments/${assignmentId}/run`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submit: (
    assignmentId: string,
    payload: { language: string; files: Record<string, string>; telemetry: IntegrityTelemetry },
  ) =>
    apiRequest<{ submissionId: string; status: string; scorePercent?: number }>(
      `/student/assignments/${assignmentId}/submit`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    ),
  askHint: (assignmentId: string, payload: { files: Record<string, string>; question: string }) =>
    apiRequest<{ hint: string }>(`/student/assignments/${assignmentId}/hint`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const certificatesApi = {
  list: () => apiRequest<CertificateItem[]>('/student/certificates'),
};

export const communicationsApi = {
  getMessages: (channelType: 'qa' | 'cohort' | 'direct', channelId: string) =>
    apiRequest<CommunicationMessage[]>(`/student/communications/${channelType}/${channelId}`),
  sendMessage: (channelType: 'qa' | 'cohort' | 'direct', channelId: string, body: string) =>
    apiRequest<CommunicationMessage>(`/student/communications/${channelType}/${channelId}`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),
};

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const aiApi = {
  chat: (messages: AiChatMessage[], courseId?: string) =>
    apiRequest<{ reply: string }>('/student/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, courseId }),
    }),
};
