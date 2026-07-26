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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agents: {
        Row: {
          brokerage: string | null
          created_at: string
          email: string | null
          id: string
          last_contacted_at: string | null
          license_number: string | null
          name: string | null
          opted_out: boolean
          opted_out_at: string | null
          phone: string
          updated_at: string
        }
        Insert: {
          brokerage?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_contacted_at?: string | null
          license_number?: string | null
          name?: string | null
          opted_out?: boolean
          opted_out_at?: string | null
          phone: string
          updated_at?: string
        }
        Update: {
          brokerage?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_contacted_at?: string | null
          license_number?: string | null
          name?: string | null
          opted_out?: boolean
          opted_out_at?: string | null
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      scraped_listings: {
        Row: {
          address: string
          agent_id: string | null
          bathrooms: number | null
          bedrooms: number | null
          city: string | null
          created_at: string
          days_on_market: number | null
          description: string | null
          external_id: string
          fixer_score: number
          fixer_signals: string[]
          id: string
          latitude: number | null
          listing_status: string | null
          listing_url: string | null
          longitude: number | null
          lot_size: number | null
          photo_url: string | null
          price: number | null
          property_type: string | null
          raw_data: Json | null
          source: string
          square_footage: number | null
          state: string | null
          status: string
          updated_at: string
          year_built: number | null
          zip_code: string | null
        }
        Insert: {
          address: string
          agent_id?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string | null
          created_at?: string
          days_on_market?: number | null
          description?: string | null
          external_id: string
          fixer_score?: number
          fixer_signals?: string[]
          id?: string
          latitude?: number | null
          listing_status?: string | null
          listing_url?: string | null
          longitude?: number | null
          lot_size?: number | null
          photo_url?: string | null
          price?: number | null
          property_type?: string | null
          raw_data?: Json | null
          source?: string
          square_footage?: number | null
          state?: string | null
          status?: string
          updated_at?: string
          year_built?: number | null
          zip_code?: string | null
        }
        Update: {
          address?: string
          agent_id?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string | null
          created_at?: string
          days_on_market?: number | null
          description?: string | null
          external_id?: string
          fixer_score?: number
          fixer_signals?: string[]
          id?: string
          latitude?: number | null
          listing_status?: string | null
          listing_url?: string | null
          longitude?: number | null
          lot_size?: number | null
          photo_url?: string | null
          price?: number | null
          property_type?: string | null
          raw_data?: Json | null
          source?: string
          square_footage?: number | null
          state?: string | null
          status?: string
          updated_at?: string
          year_built?: number | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scraped_listings_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
      sms_messages: {
        Row: {
          agent_id: string
          body: string
          created_at: string
          direction: string
          error: string | null
          id: string
          listing_id: string | null
          provider_sid: string | null
          status: string
        }
        Insert: {
          agent_id: string
          body: string
          created_at?: string
          direction: string
          error?: string | null
          id?: string
          listing_id?: string | null
          provider_sid?: string | null
          status?: string
        }
        Update: {
          agent_id?: string
          body?: string
          created_at?: string
          direction?: string
          error?: string | null
          id?: string
          listing_id?: string | null
          provider_sid?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sms_messages_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sms_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "scraped_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_inquiries: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          investment_areas: string
          message: string
          phone: string
          property_types: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          investment_areas: string
          message: string
          phone: string
          property_types: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          investment_areas?: string
          message?: string
          phone?: string
          property_types?: string
        }
        Relationships: []
      }
      jv_inquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string
          property_address: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone: string
          property_address: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string
          property_address?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
