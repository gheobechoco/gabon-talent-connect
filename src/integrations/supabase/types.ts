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
      account_deletion_requests: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      application_events: {
        Row: {
          application_id: string
          created_at: string
          created_by: string | null
          id: string
          message: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string | null
          status: string
        }
        Update: {
          application_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "job_applications"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          code: string | null
          created_at: string | null
          id: string
          item_name: string
          item_type: string
          quantity: number | null
          unit_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string | null
          id?: string
          item_name: string
          item_type: string
          quantity?: number | null
          unit_price: number
          user_id: string
        }
        Update: {
          code?: string | null
          created_at?: string | null
          id?: string
          item_name?: string
          item_type?: string
          quantity?: number | null
          unit_price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "price_catalog"
            referencedColumns: ["code"]
          },
        ]
      }
      certification_documents: {
        Row: {
          certification_id: string
          created_at: string | null
          document_name: string | null
          document_url: string
          id: string
          proof_type: string
        }
        ComputedFields: never
        Insert: {
          certification_id: string
          created_at?: string | null
          document_name?: string | null
          document_url: string
          id?: string
          proof_type?: string
        }
        Update: {
          certification_id?: string
          created_at?: string | null
          document_name?: string | null
          document_url?: string
          id?: string
          proof_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_documents_certification_id_fkey"
            columns: ["certification_id"]
            isOneToOne: false
            referencedRelation: "certifications"
            referencedColumns: ["id"]
          },
        ]
      }
      certifications: {
        Row: {
          badge_id: string | null
          created_at: string | null
          description: string | null
          id: string
          portecv_id: string
          school_id: string
          signature: string | null
          status: string | null
          student_id: string
          title: string
          type: string
          updated_at: string | null
          validated_at: string | null
          validated_by: string | null
        }
        ComputedFields: never
        Insert: {
          badge_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          portecv_id: string
          school_id: string
          signature?: string | null
          status?: string | null
          student_id: string
          title: string
          type: string
          updated_at?: string | null
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          badge_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          portecv_id?: string
          school_id?: string
          signature?: string | null
          status?: string | null
          student_id?: string
          title?: string
          type?: string
          updated_at?: string | null
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "certifications_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certifications_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certifications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string | null
          description: string | null
          employee_count: string | null
          headcount: number | null
          id: string
          logo_url: string | null
          name: string
          nif: string | null
          rccm: string | null
          sector: string | null
          updated_at: string | null
          verification_document: string | null
          verification_note: string | null
          verification_status: string
          verified_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          employee_count?: string | null
          headcount?: number | null
          id?: string
          logo_url?: string | null
          name: string
          nif?: string | null
          rccm?: string | null
          sector?: string | null
          updated_at?: string | null
          verification_document?: string | null
          verification_note?: string | null
          verification_status?: string
          verified_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          description?: string | null
          employee_count?: string | null
          headcount?: number | null
          id?: string
          logo_url?: string | null
          name?: string
          nif?: string | null
          rccm?: string | null
          sector?: string | null
          updated_at?: string | null
          verification_document?: string | null
          verification_note?: string | null
          verification_status?: string
          verified_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      company_recruiters: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          linkedin_url: string | null
          member_role: string
          position: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          linkedin_url?: string | null
          member_role?: string
          position?: string | null
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          linkedin_url?: string | null
          member_role?: string
          position?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_recruiters_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_unlocks: {
        Row: {
          charged: boolean
          created_at: string
          profile_key: string
          recruiter_id: string
        }
        ComputedFields: never
        Insert: {
          charged?: boolean
          created_at?: string
          profile_key: string
          recruiter_id: string
        }
        Update: {
          charged?: boolean
          created_at?: string
          profile_key?: string
          recruiter_id?: string
        }
        Relationships: []
      }
      internship_agreements: {
        Row: {
          allowance_fcfa: number | null
          cnss_affiliation: boolean
          company_id: string
          company_signed_at: string | null
          company_signer: string | null
          company_tutor: string | null
          created_at: string
          created_by: string | null
          end_date: string
          id: string
          job_id: string | null
          kind: string
          location: string | null
          missions: string | null
          school_id: string | null
          school_referent: string | null
          school_signed_at: string | null
          school_signer: string | null
          start_date: string
          status: string
          student_id: string
          student_signed_at: string | null
          student_signer: string | null
          title: string
          updated_at: string
          weekly_hours: number | null
        }
        ComputedFields: never
        Insert: {
          allowance_fcfa?: number | null
          cnss_affiliation?: boolean
          company_id: string
          company_signed_at?: string | null
          company_signer?: string | null
          company_tutor?: string | null
          created_at?: string
          created_by?: string | null
          end_date: string
          id?: string
          job_id?: string | null
          kind?: string
          location?: string | null
          missions?: string | null
          school_id?: string | null
          school_referent?: string | null
          school_signed_at?: string | null
          school_signer?: string | null
          start_date: string
          status?: string
          student_id: string
          student_signed_at?: string | null
          student_signer?: string | null
          title: string
          updated_at?: string
          weekly_hours?: number | null
        }
        Update: {
          allowance_fcfa?: number | null
          cnss_affiliation?: boolean
          company_id?: string
          company_signed_at?: string | null
          company_signer?: string | null
          company_tutor?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string
          id?: string
          job_id?: string | null
          kind?: string
          location?: string | null
          missions?: string | null
          school_id?: string | null
          school_referent?: string | null
          school_signed_at?: string | null
          school_signer?: string | null
          start_date?: string
          status?: string
          student_id?: string
          student_signed_at?: string | null
          student_signer?: string | null
          title?: string
          updated_at?: string
          weekly_hours?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "internship_agreements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internship_agreements_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internship_agreements_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internship_agreements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      job_alerts: {
        Row: {
          active: boolean
          channel: string
          contract_type: string | null
          created_at: string
          id: string
          keywords: string | null
          last_sent_at: string | null
          location: string | null
          sector: string | null
          user_id: string
          whatsapp_phone: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          channel?: string
          contract_type?: string | null
          created_at?: string
          id?: string
          keywords?: string | null
          last_sent_at?: string | null
          location?: string | null
          sector?: string | null
          user_id: string
          whatsapp_phone?: string | null
        }
        Update: {
          active?: boolean
          channel?: string
          contract_type?: string | null
          created_at?: string
          id?: string
          keywords?: string | null
          last_sent_at?: string | null
          location?: string | null
          sector?: string | null
          user_id?: string
          whatsapp_phone?: string | null
        }
        Relationships: []
      }
      job_applications: {
        Row: {
          cover_letter: string | null
          created_at: string | null
          id: string
          job_id: string
          portecv_id: string | null
          recruiter_note: string | null
          status: string | null
          status_changed_at: string | null
          student_id: string
          updated_at: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          job_id: string
          portecv_id?: string | null
          recruiter_note?: string | null
          status?: string | null
          status_changed_at?: string | null
          student_id: string
          updated_at?: string | null
          viewed_at?: string | null
        }
        Update: {
          cover_letter?: string | null
          created_at?: string | null
          id?: string
          job_id?: string
          portecv_id?: string | null
          recruiter_note?: string | null
          status?: string | null
          status_changed_at?: string | null
          student_id?: string
          updated_at?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_postings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      job_postings: {
        Row: {
          benefits: string[]
          company_id: string
          contract_type: string | null
          created_at: string | null
          created_by: string
          description: string | null
          experience_required: string | null
          expires_at: string | null
          filled_at: string | null
          id: string
          last_activity_at: string | null
          location: string | null
          plan: string
          salary_max: number | null
          salary_min: number | null
          salary_period: string
          sector: string | null
          skills_required: string[] | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          benefits?: string[]
          company_id: string
          contract_type?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          experience_required?: string | null
          expires_at?: string | null
          filled_at?: string | null
          id?: string
          last_activity_at?: string | null
          location?: string | null
          plan?: string
          salary_max?: number | null
          salary_min?: number | null
          salary_period?: string
          sector?: string | null
          skills_required?: string[] | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          benefits?: string[]
          company_id?: string
          contract_type?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          experience_required?: string | null
          expires_at?: string | null
          filled_at?: string | null
          id?: string
          last_activity_at?: string | null
          location?: string | null
          plan?: string
          salary_max?: number | null
          salary_min?: number | null
          salary_period?: string
          sector?: string | null
          skills_required?: string[] | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_postings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          content: string
          created_at: string | null
          id: string
          link: string | null
          read: boolean | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          link?: string | null
          read?: boolean | null
          type: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          link?: string | null
          read?: boolean | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          code: string | null
          created_at: string | null
          id: string
          item_name: string
          item_type: string
          order_id: string
          quantity: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string | null
          id?: string
          item_name: string
          item_type: string
          order_id: string
          quantity?: number | null
          unit_price: number
        }
        Update: {
          code?: string | null
          created_at?: string | null
          id?: string
          item_name?: string
          item_type?: string
          order_id?: string
          quantity?: number | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "price_catalog"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          currency: string | null
          id: string
          paid_at: string | null
          payment_method: string | null
          payment_phone: string | null
          payment_proof: string | null
          payment_provider: string | null
          payment_reference: string | null
          proof_submitted_at: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          total_amount: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_phone?: string | null
          payment_proof?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          proof_submitted_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          total_amount: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_phone?: string | null
          payment_proof?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          proof_submitted_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          total_amount?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      platform_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      portecv: {
        Row: {
          completion_percentage: number | null
          content: Json | null
          created_at: string | null
          id: string
          is_public: boolean | null
          status: string | null
          student_id: string
          summary: string | null
          title: string | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          completion_percentage?: number | null
          content?: Json | null
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          status?: string | null
          student_id: string
          summary?: string | null
          title?: string | null
          type?: string
          updated_at?: string | null
        }
        Update: {
          completion_percentage?: number | null
          content?: Json | null
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          status?: string | null
          student_id?: string
          summary?: string | null
          title?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portecv_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      portecv_education: {
        Row: {
          created_at: string | null
          current: boolean | null
          degree: string
          description: string | null
          end_date: string | null
          field: string | null
          id: string
          institution: string
          portecv_id: string
          start_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current?: boolean | null
          degree: string
          description?: string | null
          end_date?: string | null
          field?: string | null
          id?: string
          institution: string
          portecv_id: string
          start_date?: string | null
        }
        Update: {
          created_at?: string | null
          current?: boolean | null
          degree?: string
          description?: string | null
          end_date?: string | null
          field?: string | null
          id?: string
          institution?: string
          portecv_id?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portecv_education_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      portecv_experience: {
        Row: {
          company: string
          created_at: string | null
          current: boolean | null
          description: string | null
          end_date: string | null
          id: string
          location: string | null
          portecv_id: string
          position: string
          start_date: string | null
        }
        ComputedFields: never
        Insert: {
          company: string
          created_at?: string | null
          current?: boolean | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          portecv_id: string
          position: string
          start_date?: string | null
        }
        Update: {
          company?: string
          created_at?: string | null
          current?: boolean | null
          description?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          portecv_id?: string
          position?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portecv_experience_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      portecv_languages: {
        Row: {
          created_at: string | null
          id: string
          level: string
          name: string
          portecv_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          level: string
          name: string
          portecv_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          level?: string
          name?: string
          portecv_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portecv_languages_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      portecv_projects: {
        Row: {
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          portecv_id: string
          start_date: string | null
          technologies: string[] | null
          title: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          portecv_id: string
          start_date?: string | null
          technologies?: string[] | null
          title: string
          url?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          portecv_id?: string
          start_date?: string | null
          technologies?: string[] | null
          title?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portecv_projects_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      portecv_skills: {
        Row: {
          created_at: string | null
          id: string
          level: string | null
          name: string
          portecv_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          level?: string | null
          name: string
          portecv_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          level?: string | null
          name?: string
          portecv_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portecv_skills_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: false
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      price_catalog: {
        Row: {
          active: boolean
          code: string
          cv_credits: number
          item_type: string
          job_credits: number
          name: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          cv_credits?: number
          item_type: string
          job_credits?: number
          name: string
          unit_price: number
        }
        Update: {
          active?: boolean
          code?: string
          cv_credits?: number
          item_type?: string
          job_credits?: number
          name?: string
          unit_price?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          first_name: string | null
          id: string
          last_name: string | null
          notification_preferences: NonNullable<Json>
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          first_name?: string | null
          id: string
          last_name?: string | null
          notification_preferences?: NonNullable<Json>
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          first_name?: string | null
          id?: string
          last_name?: string | null
          notification_preferences?: NonNullable<Json>
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      qr_codes: {
        Row: {
          created_at: string | null
          id: string
          portecv_id: string
          qr_code_url: string
          target_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          portecv_id: string
          qr_code_url: string
          target_url: string
        }
        Update: {
          created_at?: string | null
          id?: string
          portecv_id?: string
          qr_code_url?: string
          target_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_portecv_id_fkey"
            columns: ["portecv_id"]
            isOneToOne: true
            referencedRelation: "portecv"
            referencedColumns: ["id"]
          },
        ]
      }
      recruiter_favorites: {
        Row: {
          created_at: string
          profile_key: string
          recruiter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          profile_key: string
          recruiter_id: string
        }
        Update: {
          created_at?: string
          profile_key?: string
          recruiter_id?: string
        }
        Relationships: []
      }
      school_admins: {
        Row: {
          created_at: string | null
          id: string
          member_role: string
          position: string | null
          school_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          member_role?: string
          position?: string | null
          school_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          member_role?: string
          position?: string | null
          school_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "school_admins_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      schools: {
        Row: {
          address: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          created_at: string | null
          id: string
          logo_url: string | null
          name: string
          updated_at: string | null
          verified: boolean | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          logo_url?: string | null
          name: string
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          updated_at?: string | null
          verified?: boolean | null
          website?: string | null
        }
        Relationships: []
      }
      skill_proofs: {
        Row: {
          created_at: string | null
          id: string
          proof_type: string
          proof_url: string | null
          skill_name: string
          student_id: string
          validated: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          proof_type: string
          proof_url?: string | null
          skill_name: string
          student_id: string
          validated?: boolean | null
        }
        Update: {
          created_at?: string | null
          id?: string
          proof_type?: string
          proof_url?: string | null
          skill_name?: string
          student_id?: string
          validated?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "skill_proofs_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          consent_given: boolean | null
          created_at: string | null
          date_of_birth: string | null
          field_of_study: string | null
          id: string
          level: string | null
          matricule: string | null
          nationality: string | null
          pnpe_number: string | null
          promotion: string | null
          school_id: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_given?: boolean | null
          created_at?: string | null
          date_of_birth?: string | null
          field_of_study?: string | null
          id?: string
          level?: string | null
          matricule?: string | null
          nationality?: string | null
          pnpe_number?: string | null
          promotion?: string | null
          school_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          consent_given?: boolean | null
          created_at?: string | null
          date_of_birth?: string | null
          field_of_study?: string | null
          id?: string
          level?: string | null
          matricule?: string | null
          nationality?: string | null
          pnpe_number?: string | null
          promotion?: string | null
          school_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      team_invitations: {
        Row: {
          accepted_at: string | null
          company_id: string | null
          created_at: string
          email: string
          id: string
          invited_by: string | null
          member_role: string
          school_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          company_id?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          member_role?: string
          school_id?: string | null
          status?: string
        }
        Update: {
          accepted_at?: string | null
          company_id?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          member_role?: string
          school_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_invitations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_invitations_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "schools"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonies: {
        Row: {
          author_avatar: string | null
          author_company: string | null
          author_name: string
          author_role: string
          content: string
          created_at: string | null
          id: string
          rating: number | null
          status: string | null
          student_id: string
        }
        ComputedFields: never
        Insert: {
          author_avatar?: string | null
          author_company?: string | null
          author_name: string
          author_role: string
          content: string
          created_at?: string | null
          id?: string
          rating?: number | null
          status?: string | null
          student_id: string
        }
        Update: {
          author_avatar?: string | null
          author_company?: string | null
          author_name?: string
          author_role?: string
          content?: string
          created_at?: string | null
          id?: string
          rating?: number | null
          status?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonies_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      testimony_requests: {
        Row: {
          company: string | null
          created_at: string | null
          id: string
          message: string | null
          requester_email: string
          requester_name: string
          requester_role: string
          responded_at: string | null
          status: string | null
          student_id: string
          testimony_id: string | null
          token: string | null
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          requester_email: string
          requester_name: string
          requester_role: string
          responded_at?: string | null
          status?: string | null
          student_id: string
          testimony_id?: string | null
          token?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          requester_email?: string
          requester_name?: string
          requester_role?: string
          responded_at?: string | null
          status?: string | null
          student_id?: string
          testimony_id?: string | null
          token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "testimony_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          created_at: string | null
          id: string
          language: string | null
          theme: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          language?: string | null
          theme?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          language?: string | null
          theme?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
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
      accept_team_invitations: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      agreement_details: { Args: { _agreement_id: string }; Returns: Json }
      agreement_party: {
        Args: { _company_id: string; _school_id: string; _student_id: string }
        Returns: string
      }
      cancel_agreement: { Args: { _agreement_id: string }; Returns: undefined }
      cancel_my_order: { Args: { _order_id: string }; Returns: undefined }
      catalog_code_for: {
        Args: { _code: string; _item_name: string; _item_type: string }
        Returns: string
      }
      choose_initial_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      company_registry: { Args: { _year?: number }; Returns: Json }
      create_order: {
        Args: {
          _codes: string[]
          _payment_method: string
          _phone: string
          _quantities: number[]
        }
        Returns: string
      }
      create_order_from_cart: {
        Args: { _payment_method: string; _phone: string }
        Returns: string
      }
      expire_stale_jobs: { Args: Record<PropertyKey, never>; Returns: number }
      find_student_for_agreement: {
        Args: { _email: string }
        Returns: {
          level: string
          name: string
          school_id: string
          school_name: string
          student_id: string
        }[]
      }
      get_student_school_id: { Args: { _user_id: string }; Returns: string }
      get_user_school_id: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_certified_profile: { Args: { _profile_key: string }; Returns: boolean }
      is_job_recruiter: { Args: { _job_id: string }; Returns: boolean }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_team_admin: {
        Args: { _company_id: string; _school_id: string }
        Returns: boolean
      }
      job_market_barometer: { Args: { _months?: number }; Returns: Json }
      job_public_stats: {
        Args: { _job_ids: string[] }
        Returns: {
          applicants: number
          company_verified: boolean
          job_id: string
          last_activity_at: string
        }[]
      }
      mark_order_failed: {
        Args: { _order_id: string; _reference: string }
        Returns: undefined
      }
      mark_order_paid: {
        Args: { _order_id: string; _reference: string }
        Returns: undefined
      }
      match_profiles_for_job: {
        Args: { _job_id: string; _limit?: number }
        Returns: {
          certified: boolean
          matched_skills: string[]
          portecv_id: string
          score: number
          student_id: string
          title: string
        }[]
      }
      mfa_satisfied: { Args: Record<PropertyKey, never>; Returns: boolean }
      my_agreements: { Args: Record<PropertyKey, never>; Returns: Json[] }
      my_credits: {
        Args: Record<PropertyKey, never>
        Returns: {
          cv_total: number
          cv_used: number
          job_total: number
          job_used: number
          unlimited_jobs: boolean
        }[]
      }
      my_favorites_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          certified: boolean
          created_at: string
          display_name: string
          field: string
          level: string
          profile_key: string
          unlocked: boolean
        }[]
      }
      my_team_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          email: string
          first_name: string
          joined_at: string
          last_name: string
          member_role: string
          position: string
          scope: string
          scope_id: string
          user_id: string
        }[]
      }
      pending_company_verifications: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string | null
          description: string | null
          employee_count: string | null
          headcount: number | null
          id: string
          logo_url: string | null
          name: string
          nif: string | null
          rccm: string | null
          sector: string | null
          updated_at: string | null
          verification_document: string | null
          verification_note: string | null
          verification_status: string
          verified_at: string | null
          website: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      pending_manual_payments: {
        Args: Record<PropertyKey, never>
        Returns: {
          buyer_email: string
          buyer_name: string
          company_name: string
          created_at: string
          items: string
          order_id: string
          payment_method: string
          payment_phone: string
          payment_proof: string
          proof_submitted_at: string
          review_note: string
          total_amount: number
        }[]
      }
      portecv_skill_names: {
        Args: { _portecv_id: string }
        Returns: {
          name: string
        }[]
      }
      public_verification: { Args: { _student_id: string }; Returns: Json }
      push_notification: {
        Args: {
          _content: string
          _link?: string
          _pref: string
          _type: string
          _user_id: string
        }
        Returns: undefined
      }
      request_company_verification: {
        Args: {
          _company_id: string
          _document: string
          _nif: string
          _rccm: string
        }
        Returns: undefined
      }
      review_company_verification: {
        Args: { _approve: boolean; _company_id: string; _note?: string }
        Returns: undefined
      }
      review_manual_payment: {
        Args: { _approve: boolean; _note?: string; _order_id: string }
        Returns: string
      }
      school_insertion_report: {
        Args: { _from?: string; _to?: string }
        Returns: Json
      }
      set_application_status: {
        Args: { _application_id: string; _message?: string; _status: string }
        Returns: string
      }
      sign_agreement: { Args: { _agreement_id: string }; Returns: string }
      submit_payment_proof: {
        Args: { _order_id: string; _transaction_id: string }
        Returns: string
      }
      try_push_notification: {
        Args: {
          _content: string
          _link: string
          _pref: string
          _type: string
          _user_id: string
        }
        Returns: undefined
      }
      unlock_cv: { Args: { _profile_key: string }; Returns: boolean }
      update_my_application: {
        Args: { _application_id: string; _status: string }
        Returns: string
      }
      update_team_member: {
        Args: { _member_role: string; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "student" | "recruiter" | "school"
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
      app_role: ["student", "recruiter", "school"],
    },
  },
} as const
