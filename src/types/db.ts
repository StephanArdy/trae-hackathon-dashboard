export type LaunchStatus = "generating" | "ready" | "archived";
export type VideoStatus = "none" | "pending" | "ready" | "failed";
export type PostStatus = "draft" | "rejected" | "posting" | "posted" | "failed";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      launches: {
        Row: {
          id: string;
          title: string;
          summary: string | null;
          repo_url: string | null;
          source_url: string | null;
          status: LaunchStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          summary?: string | null;
          repo_url?: string | null;
          source_url?: string | null;
          status?: LaunchStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          summary?: string | null;
          repo_url?: string | null;
          source_url?: string | null;
          status?: LaunchStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      platform_contents: {
        Row: {
          id: string;
          launch_id: string;
          platform: string;
          copy: string;
          thumbnail_url: string | null;
          video_url: string | null;
          video_status: VideoStatus;
          post_status: PostStatus;
          rejected_reason: string | null;
          post_attempts: number;
          post_result: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          launch_id: string;
          platform: string;
          copy: string;
          thumbnail_url?: string | null;
          video_url?: string | null;
          video_status?: VideoStatus;
          post_status?: PostStatus;
          rejected_reason?: string | null;
          post_attempts?: number;
          post_result?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          launch_id?: string;
          platform?: string;
          copy?: string;
          thumbnail_url?: string | null;
          video_url?: string | null;
          video_status?: VideoStatus;
          post_status?: PostStatus;
          rejected_reason?: string | null;
          post_attempts?: number;
          post_result?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
