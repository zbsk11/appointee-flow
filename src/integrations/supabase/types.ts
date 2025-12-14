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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          activity_type: string
          business_id: string | null
          created_at: string
          description: string
          entity_id: string | null
          entity_type: string
          error_message: string | null
          id: string
          metadata: Json | null
          shop_id: string | null
          success: boolean
          user_id: string | null
        }
        Insert: {
          action: string
          activity_type: string
          business_id?: string | null
          created_at?: string
          description: string
          entity_id?: string | null
          entity_type: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          shop_id?: string | null
          success?: boolean
          user_id?: string | null
        }
        Update: {
          action?: string
          activity_type?: string
          business_id?: string | null
          created_at?: string
          description?: string
          entity_id?: string | null
          entity_type?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          shop_id?: string | null
          success?: boolean
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      addons: {
        Row: {
          active: boolean
          apply_to_all: boolean
          business_id: string
          created_at: string
          description: string | null
          duration_min: number
          id: string
          name: string
          price: number
        }
        Insert: {
          active?: boolean
          apply_to_all?: boolean
          business_id: string
          created_at?: string
          description?: string | null
          duration_min?: number
          id?: string
          name: string
          price?: number
        }
        Update: {
          active?: boolean
          apply_to_all?: boolean
          business_id?: string
          created_at?: string
          description?: string | null
          duration_min?: number
          id?: string
          name?: string
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "addons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "addons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_addons: {
        Row: {
          addon_id: string
          appointment_id: string
          duration_min: number
          price: number
        }
        Insert: {
          addon_id: string
          appointment_id: string
          duration_min?: number
          price: number
        }
        Update: {
          addon_id?: string
          appointment_id?: string
          duration_min?: number
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "appointment_addons_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_addons_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_changes: {
        Row: {
          appointment_id: string
          approved_by_business: boolean | null
          approved_by_customer: boolean | null
          created_at: string
          id: string
          original_end: string | null
          original_start: string | null
          proposed_end: string | null
          proposed_start: string | null
          reason: string | null
          request_type: string
          requested_by: string
        }
        Insert: {
          appointment_id: string
          approved_by_business?: boolean | null
          approved_by_customer?: boolean | null
          created_at?: string
          id?: string
          original_end?: string | null
          original_start?: string | null
          proposed_end?: string | null
          proposed_start?: string | null
          reason?: string | null
          request_type: string
          requested_by: string
        }
        Update: {
          appointment_id?: string
          approved_by_business?: boolean | null
          approved_by_customer?: boolean | null
          created_at?: string
          id?: string
          original_end?: string | null
          original_start?: string | null
          proposed_end?: string | null
          proposed_start?: string | null
          reason?: string | null
          request_type?: string
          requested_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_changes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          business_id: string
          created_at: string
          customer_id: string
          deposit_amount: number | null
          end_at: string
          id: string
          location_id: string | null
          notes_customer: string | null
          notes_internal: string | null
          service_id: string
          source: string | null
          staff_id: string
          start_at: string
          status: Database["public"]["Enums"]["booking_status"]
          total_price: number
          updated_at: string
        }
        Insert: {
          business_id: string
          created_at?: string
          customer_id: string
          deposit_amount?: number | null
          end_at: string
          id?: string
          location_id?: string | null
          notes_customer?: string | null
          notes_internal?: string | null
          service_id: string
          source?: string | null
          staff_id: string
          start_at: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_price: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          customer_id?: string
          deposit_amount?: number | null
          end_at?: string
          id?: string
          location_id?: string | null
          notes_customer?: string | null
          notes_internal?: string | null
          service_id?: string
          source?: string | null
          staff_id?: string
          start_at?: string
          status?: Database["public"]["Enums"]["booking_status"]
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "v_service_prices"
            referencedColumns: ["service_id"]
          },
        ]
      }
      booking_sessions: {
        Row: {
          business_id: string
          completed_at: string | null
          created_at: string
          expires_at: string
          id: string
          selected_datetime: string
          session_token: string
        }
        Insert: {
          business_id: string
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          selected_datetime: string
          session_token?: string
        }
        Update: {
          business_id?: string
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          selected_datetime?: string
          session_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_verifications: {
        Row: {
          code: string
          created_at: string
          email: string
          expires_at: string
          id: string
          verified: boolean
        }
        Insert: {
          code: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          verified?: boolean
        }
        Update: {
          code?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          verified?: boolean
        }
        Relationships: []
      }
      business_images: {
        Row: {
          business_id: string
          caption: string | null
          created_at: string
          id: string
          path: string
        }
        Insert: {
          business_id: string
          caption?: string | null
          created_at?: string
          id?: string
          path: string
        }
        Update: {
          business_id?: string
          caption?: string | null
          created_at?: string
          id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_images_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_images_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_members: {
        Row: {
          accepted_at: string | null
          business_id: string
          invited_at: string | null
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Insert: {
          accepted_at?: string | null
          business_id: string
          invited_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          business_id?: string
          invited_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_stripe: {
        Row: {
          business_id: string
          created_at: string
          default_currency: string | null
          stripe_account_id: string | null
        }
        Insert: {
          business_id: string
          created_at?: string
          default_currency?: string | null
          stripe_account_id?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          default_currency?: string | null
          stripe_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_stripe_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_stripe_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          booking_notice_hours: number | null
          booking_notice_min: number | null
          booking_notice_minutes: number | null
          booking_slot_min: number
          booking_window_days: number | null
          booking_window_type: string | null
          business_email_notifications: boolean | null
          cancel_deadline_hours: number | null
          cancel_deadline_min: number | null
          cancel_deadline_minutes: number | null
          category: string | null
          city: string | null
          country: string | null
          cover_image_path: string | null
          cover_image_url: string | null
          created_at: string
          currency: string | null
          deposit_amount: number | null
          deposit_required: boolean
          description: string | null
          email: string | null
          id: string
          instagram: string | null
          line1: string | null
          line2: string | null
          logo_path: string | null
          logo_url: string | null
          name: string
          payment_method: string | null
          phone: string | null
          postcode: string | null
          profile_image_path: string | null
          recommended_rank: number | null
          reschedule_deadline_hours: number | null
          reschedule_deadline_min: number | null
          reschedule_deadline_minutes: number | null
          slot_release_day: number | null
          slot_release_frequency: string | null
          slot_release_weeks: number | null
          slug: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_plan: string | null
          subscription_status: string | null
          tiktok: string | null
          timezone: string | null
          updated_at: string
          user_id: string
          verified: boolean
          website: string | null
        }
        Insert: {
          booking_notice_hours?: number | null
          booking_notice_min?: number | null
          booking_notice_minutes?: number | null
          booking_slot_min?: number
          booking_window_days?: number | null
          booking_window_type?: string | null
          business_email_notifications?: boolean | null
          cancel_deadline_hours?: number | null
          cancel_deadline_min?: number | null
          cancel_deadline_minutes?: number | null
          category?: string | null
          city?: string | null
          country?: string | null
          cover_image_path?: string | null
          cover_image_url?: string | null
          created_at?: string
          currency?: string | null
          deposit_amount?: number | null
          deposit_required?: boolean
          description?: string | null
          email?: string | null
          id?: string
          instagram?: string | null
          line1?: string | null
          line2?: string | null
          logo_path?: string | null
          logo_url?: string | null
          name: string
          payment_method?: string | null
          phone?: string | null
          postcode?: string | null
          profile_image_path?: string | null
          recommended_rank?: number | null
          reschedule_deadline_hours?: number | null
          reschedule_deadline_min?: number | null
          reschedule_deadline_minutes?: number | null
          slot_release_day?: number | null
          slot_release_frequency?: string | null
          slot_release_weeks?: number | null
          slug?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          tiktok?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
          verified?: boolean
          website?: string | null
        }
        Update: {
          booking_notice_hours?: number | null
          booking_notice_min?: number | null
          booking_notice_minutes?: number | null
          booking_slot_min?: number
          booking_window_days?: number | null
          booking_window_type?: string | null
          business_email_notifications?: boolean | null
          cancel_deadline_hours?: number | null
          cancel_deadline_min?: number | null
          cancel_deadline_minutes?: number | null
          category?: string | null
          city?: string | null
          country?: string | null
          cover_image_path?: string | null
          cover_image_url?: string | null
          created_at?: string
          currency?: string | null
          deposit_amount?: number | null
          deposit_required?: boolean
          description?: string | null
          email?: string | null
          id?: string
          instagram?: string | null
          line1?: string | null
          line2?: string | null
          logo_path?: string | null
          logo_url?: string | null
          name?: string
          payment_method?: string | null
          phone?: string | null
          postcode?: string | null
          profile_image_path?: string | null
          recommended_rank?: number | null
          reschedule_deadline_hours?: number | null
          reschedule_deadline_min?: number | null
          reschedule_deadline_minutes?: number | null
          slot_release_day?: number | null
          slot_release_frequency?: string | null
          slot_release_weeks?: number | null
          slug?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_plan?: string | null
          subscription_status?: string | null
          tiktok?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
          verified?: boolean
          website?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          marketing_opt_in: boolean
          phone: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          marketing_opt_in?: boolean
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          marketing_opt_in?: boolean
          phone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      email_notifications: {
        Row: {
          appointment_id: string | null
          business_id: string | null
          created_at: string
          data_json: Json | null
          id: string
          scheduled_at: string
          sent_at: string | null
          subject: string
          template: string
          to_email: string
        }
        Insert: {
          appointment_id?: string | null
          business_id?: string | null
          created_at?: string
          data_json?: Json | null
          id?: string
          scheduled_at: string
          sent_at?: string | null
          subject: string
          template: string
          to_email: string
        }
        Update: {
          appointment_id?: string | null
          business_id?: string | null
          created_at?: string
          data_json?: Json | null
          id?: string
          scheduled_at?: string
          sent_at?: string | null
          subject?: string
          template?: string
          to_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_notifications_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      landing_page_enquiries: {
        Row: {
          business_name: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          responded_at: string | null
          status: string
          user_type: string
        }
        Insert: {
          business_name: string
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          responded_at?: string | null
          status?: string
          user_type: string
        }
        Update: {
          business_name?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          responded_at?: string | null
          status?: string
          user_type?: string
        }
        Relationships: []
      }
      mailing_list: {
        Row: {
          email: string
          id: string
          is_active: boolean
          source: string | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        Insert: {
          email: string
          id?: string
          is_active?: boolean
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          business_id: string | null
          created_at: string
          id: string
          message: string
          metadata: Json | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          business_id?: string | null
          created_at?: string
          id?: string
          message: string
          metadata?: Json | null
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          id?: string
          message?: string
          metadata?: Json | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_status: {
        Row: {
          booking_link_copied: boolean
          booking_settings_confirmed: boolean
          business_id: string
          completed_at: string | null
          created_at: string
          onboarding_completed: boolean
          opening_hours_confirmed: boolean
          profile_images_confirmed: boolean
          updated_at: string
        }
        Insert: {
          booking_link_copied?: boolean
          booking_settings_confirmed?: boolean
          business_id: string
          completed_at?: string | null
          created_at?: string
          onboarding_completed?: boolean
          opening_hours_confirmed?: boolean
          profile_images_confirmed?: boolean
          updated_at?: string
        }
        Update: {
          booking_link_copied?: boolean
          booking_settings_confirmed?: boolean
          business_id?: string
          completed_at?: string | null
          created_at?: string
          onboarding_completed?: boolean
          opening_hours_confirmed?: boolean
          profile_images_confirmed?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_status_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "onboarding_status_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          appointment_id: string | null
          business_id: string
          created_at: string
          currency: string
          id: string
          kind: Database["public"]["Enums"]["payment_kind"]
          net_amount_to_business: number
          platform_fee_amount: number
          status: string
          stripe_charge_id: string | null
          stripe_payment_intent: string | null
          stripe_refund_id: string | null
        }
        Insert: {
          amount: number
          appointment_id?: string | null
          business_id: string
          created_at?: string
          currency?: string
          id?: string
          kind: Database["public"]["Enums"]["payment_kind"]
          net_amount_to_business?: number
          platform_fee_amount?: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent?: string | null
          stripe_refund_id?: string | null
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          business_id?: string
          created_at?: string
          currency?: string
          id?: string
          kind?: Database["public"]["Enums"]["payment_kind"]
          net_amount_to_business?: number
          platform_fee_amount?: number
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent?: string | null
          stripe_refund_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          user_id: string
        }
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      pricing_rules: {
        Row: {
          active: boolean
          business_id: string
          created_at: string
          day_of_week: number | null
          end_date: string | null
          end_time: string | null
          id: string
          price_modifier_type: string
          price_modifier_value: number
          service_id: string | null
          start_date: string | null
          start_time: string | null
        }
        Insert: {
          active?: boolean
          business_id: string
          created_at?: string
          day_of_week?: number | null
          end_date?: string | null
          end_time?: string | null
          id?: string
          price_modifier_type: string
          price_modifier_value: number
          service_id?: string | null
          start_date?: string | null
          start_time?: string | null
        }
        Update: {
          active?: boolean
          business_id?: string
          created_at?: string
          day_of_week?: number | null
          end_date?: string | null
          end_time?: string | null
          id?: string
          price_modifier_type?: string
          price_modifier_value?: number
          service_id?: string | null
          start_date?: string | null
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_rules_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_rules_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_rules_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_rules_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "v_service_prices"
            referencedColumns: ["service_id"]
          },
        ]
      }
      provider_opening_hours: {
        Row: {
          business_id: string
          end_time: string
          id: string
          start_time: string
          weekday: number
        }
        Insert: {
          business_id: string
          end_time: string
          id?: string
          start_time: string
          weekday: number
        }
        Update: {
          business_id?: string
          end_time?: string
          id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "provider_opening_hours_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_opening_hours_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_time_off: {
        Row: {
          business_id: string
          created_at: string
          ends_at: string
          id: string
          is_recurring: boolean | null
          reason: string | null
          recurrence_day: number | null
          recurrence_pattern: string | null
          starts_at: string
          type: string | null
        }
        Insert: {
          business_id: string
          created_at?: string
          ends_at: string
          id?: string
          is_recurring?: boolean | null
          reason?: string | null
          recurrence_day?: number | null
          recurrence_pattern?: string | null
          starts_at: string
          type?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          is_recurring?: boolean | null
          reason?: string | null
          recurrence_day?: number | null
          recurrence_pattern?: string | null
          starts_at?: string
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_time_off_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_time_off_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          approved: boolean
          business_id: string
          created_at: string
          customer_id: string | null
          email: string | null
          full_name: string | null
          id: string
          rating: number
          review_text: string | null
        }
        Insert: {
          approved?: boolean
          business_id: string
          created_at?: string
          customer_id?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          rating: number
          review_text?: string | null
        }
        Update: {
          approved?: boolean
          business_id?: string
          created_at?: string
          customer_id?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          rating?: number
          review_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_addons: {
        Row: {
          addon_id: string
          service_id: string
        }
        Insert: {
          addon_id: string
          service_id: string
        }
        Update: {
          addon_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_addons_addon_id_fkey"
            columns: ["addon_id"]
            isOneToOne: false
            referencedRelation: "addons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_addons_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_addons_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "v_service_prices"
            referencedColumns: ["service_id"]
          },
        ]
      }
      service_categories: {
        Row: {
          business_id: string
          color: string | null
          id: string
          name: string
        }
        Insert: {
          business_id: string
          color?: string | null
          id?: string
          name: string
        }
        Update: {
          business_id?: string
          color?: string | null
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          business_id: string
          category_id: string | null
          created_at: string
          description: string | null
          duration_min: number
          id: string
          name: string
          price: number
          sort_order: number | null
        }
        Insert: {
          active?: boolean
          business_id: string
          category_id?: string | null
          created_at?: string
          description?: string | null
          duration_min: number
          id?: string
          name: string
          price: number
          sort_order?: number | null
        }
        Update: {
          active?: boolean
          business_id?: string
          category_id?: string | null
          created_at?: string
          description?: string | null
          duration_min?: number
          id?: string
          name?: string
          price?: number
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          path: string
          shop_id: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          path: string
          shop_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          path?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_images_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_images_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_locations: {
        Row: {
          city: string
          country: string
          id: string
          label: string
          line1: string
          line2: string | null
          postcode: string
          shop_id: string
        }
        Insert: {
          city: string
          country?: string
          id?: string
          label: string
          line1: string
          line2?: string | null
          postcode: string
          shop_id: string
        }
        Update: {
          city?: string
          country?: string
          id?: string
          label?: string
          line1?: string
          line2?: string | null
          postcode?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_locations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_locations_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_member_permissions: {
        Row: {
          business_id: string
          can_edit_details: boolean
          can_edit_images: boolean
          can_edit_logo: boolean
          shop_id: string
          updated_at: string
        }
        Insert: {
          business_id: string
          can_edit_details?: boolean
          can_edit_images?: boolean
          can_edit_logo?: boolean
          shop_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          can_edit_details?: boolean
          can_edit_images?: boolean
          can_edit_logo?: boolean
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_member_permissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_member_permissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_member_permissions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_member_permissions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_members: {
        Row: {
          business_id: string
          decided_at: string | null
          decided_by_business_id: string | null
          requested_at: string
          shop_id: string
          shop_location_id: string | null
          status: Database["public"]["Enums"]["shop_member_status"]
        }
        Insert: {
          business_id: string
          decided_at?: string | null
          decided_by_business_id?: string | null
          requested_at?: string
          shop_id: string
          shop_location_id?: string | null
          status?: Database["public"]["Enums"]["shop_member_status"]
        }
        Update: {
          business_id?: string
          decided_at?: string | null
          decided_by_business_id?: string | null
          requested_at?: string
          shop_id?: string
          shop_location_id?: string | null
          status?: Database["public"]["Enums"]["shop_member_status"]
        }
        Relationships: [
          {
            foreignKeyName: "shop_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_location_fk"
            columns: ["shop_location_id"]
            isOneToOne: false
            referencedRelation: "shop_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          approved_by_admin: boolean
          cover_image_path: string | null
          created_at: string
          created_by_business_id: string
          id: string
          image_1_path: string | null
          image_2_path: string | null
          image_3_path: string | null
          logo_path: string | null
          name: string
          owner_business_id: string
          slug: string | null
          updated_at: string
        }
        Insert: {
          approved_by_admin?: boolean
          cover_image_path?: string | null
          created_at?: string
          created_by_business_id: string
          id?: string
          image_1_path?: string | null
          image_2_path?: string | null
          image_3_path?: string | null
          logo_path?: string | null
          name: string
          owner_business_id: string
          slug?: string | null
          updated_at?: string
        }
        Update: {
          approved_by_admin?: boolean
          cover_image_path?: string | null
          created_at?: string
          created_by_business_id?: string
          id?: string
          image_1_path?: string | null
          image_2_path?: string | null
          image_3_path?: string | null
          logo_path?: string | null
          name?: string
          owner_business_id?: string
          slug?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shops_created_by_business_id_fkey"
            columns: ["created_by_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shops_created_by_business_id_fkey"
            columns: ["created_by_business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shops_owner_business_id_fkey"
            columns: ["owner_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shops_owner_business_id_fkey"
            columns: ["owner_business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      shoutouts: {
        Row: {
          auto_open_every_visit: boolean
          business_id: string
          created_at: string | null
          display_duration_seconds: number
          enabled: boolean
          end_time: string
          force_wait_timer: boolean
          id: string
          message: string
          show_replay_button: boolean
          start_time: string
          title: string
          updated_at: string | null
        }
        Insert: {
          auto_open_every_visit?: boolean
          business_id: string
          created_at?: string | null
          display_duration_seconds?: number
          enabled?: boolean
          end_time: string
          force_wait_timer?: boolean
          id?: string
          message: string
          show_replay_button?: boolean
          start_time: string
          title?: string
          updated_at?: string | null
        }
        Update: {
          auto_open_every_visit?: boolean
          business_id?: string
          created_at?: string | null
          display_duration_seconds?: number
          enabled?: boolean
          end_time?: string
          force_wait_timer?: boolean
          id?: string
          message?: string
          show_replay_button?: boolean
          start_time?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shoutouts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shoutouts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      slider_config: {
        Row: {
          active: boolean
          business_id: string | null
          created_at: string
          id: string
          position: number
          shop_id: string | null
          slider_group_id: string | null
          slider_type: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          business_id?: string | null
          created_at?: string
          id?: string
          position?: number
          shop_id?: string | null
          slider_group_id?: string | null
          slider_type: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          business_id?: string | null
          created_at?: string
          id?: string
          position?: number
          shop_id?: string | null
          slider_group_id?: string | null
          slider_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "slider_config_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slider_config_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slider_config_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slider_config_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slider_config_slider_group_id_fkey"
            columns: ["slider_group_id"]
            isOneToOne: false
            referencedRelation: "slider_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      slider_groups: {
        Row: {
          active: boolean
          created_at: string
          id: string
          position: number
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          position?: number
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          position?: number
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_ticket_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string
          ticket_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          id?: string
          mime_type: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_attachments_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          contact_reason: string
          created_at: string
          description: string
          email: string
          id: string
          priority: string
          resolved_at: string | null
          specific_reason: string
          status: string
          updated_at: string
          user_type: string
        }
        Insert: {
          assigned_to?: string | null
          contact_reason: string
          created_at?: string
          description: string
          email: string
          id?: string
          priority?: string
          resolved_at?: string | null
          specific_reason: string
          status?: string
          updated_at?: string
          user_type: string
        }
        Update: {
          assigned_to?: string | null
          contact_reason?: string
          created_at?: string
          description?: string
          email?: string
          id?: string
          priority?: string
          resolved_at?: string | null
          specific_reason?: string
          status?: string
          updated_at?: string
          user_type?: string
        }
        Relationships: []
      }
      verification_attempts: {
        Row: {
          business_data: Json
          code: string
          created_at: string
          email: string
          expires_at: string
          id: string
          verified: boolean
        }
        Insert: {
          business_data: Json
          code: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          verified?: boolean
        }
        Update: {
          business_data?: Json
          code?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          verified?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      v_public_businesses: {
        Row: {
          description: string | null
          id: string | null
          logo_url: string | null
          name: string | null
          recommended_rank: number | null
          slug: string | null
        }
        Insert: {
          description?: string | null
          id?: string | null
          logo_url?: string | null
          name?: string | null
          recommended_rank?: never
          slug?: string | null
        }
        Update: {
          description?: string | null
          id?: string | null
          logo_url?: string | null
          name?: string | null
          recommended_rank?: never
          slug?: string | null
        }
        Relationships: []
      }
      v_public_shops: {
        Row: {
          approved_by_admin: boolean | null
          id: string | null
          name: string | null
          owner_business_id: string | null
          slug: string | null
        }
        Insert: {
          approved_by_admin?: boolean | null
          id?: string | null
          name?: string | null
          owner_business_id?: string | null
          slug?: string | null
        }
        Update: {
          approved_by_admin?: boolean | null
          id?: string | null
          name?: string | null
          owner_business_id?: string | null
          slug?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shops_owner_business_id_fkey"
            columns: ["owner_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shops_owner_business_id_fkey"
            columns: ["owner_business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      v_service_prices: {
        Row: {
          base_price: number | null
          business_id: string | null
          name: string | null
          service_id: string | null
        }
        Insert: {
          base_price?: number | null
          business_id?: string | null
          name?: string | null
          service_id?: string | null
        }
        Update: {
          base_price?: number | null
          business_id?: string | null
          name?: string | null
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      v_shop_roster: {
        Row: {
          provider_id: string | null
          provider_name: string | null
          shop_id: string | null
          shop_name: string | null
          status: Database["public"]["Enums"]["shop_member_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "shop_members_business_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_business_id_fkey"
            columns: ["provider_id"]
            isOneToOne: true
            referencedRelation: "v_public_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "v_public_shops"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      cleanup_old_booking_verifications: { Args: never; Returns: undefined }
      create_notification: {
        Args: {
          p_business_id: string
          p_message: string
          p_metadata?: Json
          p_title: string
          p_type: string
        }
        Returns: string
      }
      is_advanced_plan: { Args: { biz_id: string }; Returns: boolean }
      is_business_member: { Args: { biz: string }; Returns: boolean }
      is_platform_admin: { Args: never; Returns: boolean }
      respond_to_shop_invite: {
        Args: { p_accept: boolean; p_business_id: string; p_shop_id: string }
        Returns: undefined
      }
    }
    Enums: {
      booking_status:
        | "pending"
        | "confirmed"
        | "completed"
        | "no_show"
        | "cancelled"
        | "cancel_requested"
        | "reschedule_requested"
      member_role: "owner" | "manager" | "staff"
      payment_kind: "deposit" | "full" | "refund"
      shop_member_status: "pending" | "approved" | "rejected"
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
    Enums: {
      booking_status: [
        "pending",
        "confirmed",
        "completed",
        "no_show",
        "cancelled",
        "cancel_requested",
        "reschedule_requested",
      ],
      member_role: ["owner", "manager", "staff"],
      payment_kind: ["deposit", "full", "refund"],
      shop_member_status: ["pending", "approved", "rejected"],
    },
  },
} as const
