export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      accessibility_preferences: {
        Row: {
          auto_read: boolean
          confirm_actions: boolean
          continuous_listening: boolean
          font_scale: number
          high_contrast: boolean
          reduced_motion: boolean
          spacing: string
          speech_pitch: number
          speech_rate: number
          speech_volume: number
          theme: string
          timer_announce_minutes: number
          updated_at: string
          user_id: string
          voice_enabled: boolean
          voice_uri: string
        }
        ComputedFields: never
        Insert: {
          auto_read?: boolean
          confirm_actions?: boolean
          continuous_listening?: boolean
          font_scale?: number
          high_contrast?: boolean
          reduced_motion?: boolean
          spacing?: string
          speech_pitch?: number
          speech_rate?: number
          speech_volume?: number
          theme?: string
          timer_announce_minutes?: number
          updated_at?: string
          user_id: string
          voice_enabled?: boolean
          voice_uri?: string
        }
        Update: {
          auto_read?: boolean
          confirm_actions?: boolean
          continuous_listening?: boolean
          font_scale?: number
          high_contrast?: boolean
          reduced_motion?: boolean
          spacing?: string
          speech_pitch?: number
          speech_rate?: number
          speech_volume?: number
          theme?: string
          timer_announce_minutes?: number
          updated_at?: string
          user_id?: string
          voice_enabled?: boolean
          voice_uri?: string
        }
        Relationships: [
          {
            foreignKeyName: "accessibility_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      answers: {
        Row: {
          ai_feedback: string
          ai_suggested_marks: number | null
          answer_text: string
          attempt_id: string
          awarded_marks: number | null
          bookmarked: boolean
          id: string
          is_correct: boolean | null
          question_id: string
          reviewed: boolean
          teacher_feedback: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string
          ai_suggested_marks?: number | null
          answer_text?: string
          attempt_id: string
          awarded_marks?: number | null
          bookmarked?: boolean
          id?: string
          is_correct?: boolean | null
          question_id: string
          reviewed?: boolean
          teacher_feedback?: string
          updated_at?: string
        }
        Update: {
          ai_feedback?: string
          ai_suggested_marks?: number | null
          answer_text?: string
          attempt_id?: string
          awarded_marks?: number | null
          bookmarked?: boolean
          id?: string
          is_correct?: boolean | null
          question_id?: string
          reviewed?: boolean
          teacher_feedback?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "exam_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_label: string
          created_at: string
          details: NonNullable<Json>
          entity_id: string
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_label?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_label?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      exam_assignments: {
        Row: {
          created_at: string
          exam_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_id: string
          student_id: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_assignments_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_assignments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_attempts: {
        Row: {
          current_position: number
          deadline_at: string
          exam_id: string
          extension_minutes: number
          id: string
          last_seen_at: string
          max_score: number | null
          needs_review: boolean
          pause_used_seconds: number
          paused_at: string | null
          percentage: number | null
          score: number | null
          started_at: string
          status: string
          student_id: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          current_position?: number
          deadline_at: string
          exam_id: string
          extension_minutes?: number
          id?: string
          last_seen_at?: string
          max_score?: number | null
          needs_review?: boolean
          pause_used_seconds?: number
          paused_at?: string | null
          percentage?: number | null
          score?: number | null
          started_at?: string
          status?: string
          student_id: string
          submitted_at?: string | null
        }
        Update: {
          current_position?: number
          deadline_at?: string
          exam_id?: string
          extension_minutes?: number
          id?: string
          last_seen_at?: string
          max_score?: number | null
          needs_review?: boolean
          pause_used_seconds?: number
          paused_at?: string | null
          percentage?: number | null
          score?: number | null
          started_at?: string
          status?: string
          student_id?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_attempts_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          allow_pause: boolean
          assign_all: boolean
          created_at: string
          description: string
          duration_minutes: number
          ends_at: string | null
          id: string
          instructions: string
          max_pause_minutes: number
          mode: string
          negative_marks: number
          results_published: boolean
          show_result_instantly: boolean
          starts_at: string | null
          status: string
          subject: string
          teacher_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allow_pause?: boolean
          assign_all?: boolean
          created_at?: string
          description?: string
          duration_minutes?: number
          ends_at?: string | null
          id?: string
          instructions?: string
          max_pause_minutes?: number
          mode?: string
          negative_marks?: number
          results_published?: boolean
          show_result_instantly?: boolean
          starts_at?: string | null
          status?: string
          subject?: string
          teacher_id: string
          title: string
          updated_at?: string
        }
        Update: {
          allow_pause?: boolean
          assign_all?: boolean
          created_at?: string
          description?: string
          duration_minutes?: number
          ends_at?: string | null
          id?: string
          instructions?: string
          max_pause_minutes?: number
          mode?: string
          negative_marks?: number
          results_published?: boolean
          show_result_instantly?: boolean
          starts_at?: string | null
          status?: string
          subject?: string
          teacher_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          admin_response: string
          category: string
          created_at: string
          id: string
          message: string
          status: string
          subject: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string
          category?: string
          created_at?: string
          id?: string
          message: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_response?: string
          category?: string
          created_at?: string
          id?: string
          message?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read: boolean
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          read?: boolean
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read?: boolean
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accommodation_notes: string
          created_at: string
          email: string
          extra_time_percent: number
          full_name: string
          grade: string
          id: string
          institution: string
          language: string
          requested_role: string
          status: string
          subject: string
          teacher_approved: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accommodation_notes?: string
          created_at?: string
          email: string
          extra_time_percent?: number
          full_name?: string
          grade?: string
          id: string
          institution?: string
          language?: string
          requested_role?: string
          status?: string
          subject?: string
          teacher_approved?: boolean
          updated_at?: string
        }
        Update: {
          accommodation_notes?: string
          created_at?: string
          email?: string
          extra_time_percent?: number
          full_name?: string
          grade?: string
          id?: string
          institution?: string
          language?: string
          requested_role?: string
          status?: string
          subject?: string
          teacher_approved?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      question_keys: {
        Row: {
          correct_answer: string
          explanation: string
          question_id: string
        }
        ComputedFields: never
        Insert: {
          correct_answer?: string
          explanation?: string
          question_id: string
        }
        Update: {
          correct_answer?: string
          explanation?: string
          question_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_keys_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: true
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          created_at: string
          difficulty: string
          exam_id: string
          id: string
          marks: number
          options: NonNullable<Json>
          position: number
          text: string
          topic: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          difficulty?: string
          exam_id: string
          id?: string
          marks?: number
          options?: NonNullable<Json>
          position?: number
          text: string
          topic?: string
          type?: string
        }
        Update: {
          created_at?: string
          difficulty?: string
          exam_id?: string
          id?: string
          marks?: number
          options?: NonNullable<Json>
          position?: number
          text?: string
          topic?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          default_font_scale: number
          default_high_contrast: boolean
          default_speech_rate: number
          default_timer_announce_minutes: number
          id: number
          languages: NonNullable<Json>
          registration_open: boolean
          session_timeout_minutes: number
          support_message: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_font_scale?: number
          default_high_contrast?: boolean
          default_speech_rate?: number
          default_timer_announce_minutes?: number
          id?: number
          languages?: NonNullable<Json>
          registration_open?: boolean
          session_timeout_minutes?: number
          support_message?: string
          updated_at?: string
        }
        Update: {
          default_font_scale?: number
          default_high_contrast?: boolean
          default_speech_rate?: number
          default_timer_announce_minutes?: number
          id?: number
          languages?: NonNullable<Json>
          registration_open?: boolean
          session_timeout_minutes?: number
          support_message?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      public_stats: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "teacher" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "teacher", "student"],
    },
  },
} as const
