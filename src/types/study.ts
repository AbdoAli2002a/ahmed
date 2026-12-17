export interface TrackerRecord {
  id: string;
  name: string;
  sessions: number;
  commitment: number;
  track: string;
  isUser?: boolean;
}

export interface SessionTask {
  id: string;
  title: string;
  done: boolean;
  estimatedMinutes?: number;
}

export interface AssessmentData {
  studentName: string;
  phone: string;
  academicYear: "first" | "second" | "third" | "fourth";
  causes: ("phone" | "fatigue" | "plan")[];
  track: "html" | "css" | "js" | "dart" | "flutter" | "ai";
  sessionDate: string;
  sessionTime: string;
  nextReview: string;
  notes: string;
  submittedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface FocusPreset {
  id: "pomodoro" | "deep" | "shortBreak" | "longBreak";
  label: string;
  minutes: number;
  kind: "focus" | "break";
  description: string;
}

export interface DailyFocusStat {
  dayKey: string;
  dayLabel: string;
  minutes: number;
}
