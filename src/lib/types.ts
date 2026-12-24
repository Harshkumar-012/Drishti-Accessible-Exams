export type Role = "admin" | "teacher" | "student";

export interface Prefs {
  theme: string;
  high_contrast: boolean;
  font_scale: number;
  spacing: string;
  reduced_motion: boolean;
  voice_enabled: boolean;
  continuous_listening: boolean;
  auto_read: boolean;
  confirm_actions: boolean;
  speech_rate: number;
  speech_pitch: number;
  speech_volume: number;
  voice_uri: string;
  timer_announce_minutes: number;
}

export const DEFAULT_PREFS: Prefs = {
  theme: "light",
  high_contrast: false,
  font_scale: 1,
  spacing: "normal",
  reduced_motion: false,
  voice_enabled: true,
  continuous_listening: false,
  auto_read: true,
  confirm_actions: true,
  speech_rate: 1,
  speech_pitch: 1,
  speech_volume: 1,
  voice_uri: "",
  timer_announce_minutes: 10,
};

export interface LanguageOption {
  code: string;
  label: string;
  enabled: boolean;
}

export interface QuestionOption {
  key: string;
  text: string;
}

export const QUESTION_TYPE_LABEL: Record<string, string> = {
  mcq: "Multiple choice",
  true_false: "True or false",
  fill_blank: "Fill in the blank",
  descriptive: "Descriptive",
};
