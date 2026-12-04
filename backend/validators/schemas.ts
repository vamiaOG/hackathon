import { z } from "zod";

export const LanguageSchema = z.enum(["en", "am", "om", "ti"]);

export const AssistantMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please enter a question or message.")
    .max(1200, "Message is too long. Please keep it concise."),
  language: LanguageSchema.default("en"),
});

export const SubmitReportSchema = z
  .object({
    reporter_type: z.enum(["survivor", "bystander"]).default("survivor"),
    bystander_relationship: z
      .enum(["neighbor", "relative", "teacher", "community_member"])
      .nullable()
      .optional(),
    violence_type: z.string().trim().min(2).max(80),
    urgency_level: z.enum(["standard", "urgent"]).default("standard"),
    region: z.string().trim().min(2).max(80),
    age_range: z.string().trim().max(40).nullable().optional(),
    display_name: z.string().trim().max(60).optional(),
    optional_description: z.string().trim().max(1500).optional(),
    callback_requested: z.boolean().default(false),
    callback_contact: z.string().trim().max(40).optional(),
    safe_contact_window: z.string().trim().max(80).optional(),
    bystander_safety_note: z.string().trim().max(500).optional(),
    bystander_do_no_harm_confirmed: z.boolean().optional(),
    language: LanguageSchema.default("en"),
    consent: z.object({
      purpose_storage: z.boolean().refine((v) => v === true, {
        message:
          "Please confirm you understand temporary encrypted storage before submitting.",
      }),
      purpose_callback: z.boolean().default(false),
      purpose_partner_share: z.boolean().default(false),
      shared_organization: z.string().trim().max(120).nullable().optional(),
      retention_days: z.number().int().min(7).max(90).default(30),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.reporter_type === "bystander") {
      if (!data.bystander_relationship) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["bystander_relationship"],
          message: "Please select your relationship (neighbor, relative, teacher, or community member).",
        });
      }
      if (!data.bystander_do_no_harm_confirmed) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["bystander_do_no_harm_confirmed"],
          message:
            "Please confirm you will not put the person at risk of retaliation.",
        });
      }
    }
    if (data.callback_requested) {
      if (!data.consent.purpose_callback) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["consent", "purpose_callback"],
          message: "Separate consent is required to store a callback contact.",
        });
      }
      if (!data.callback_contact || data.callback_contact.trim().length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["callback_contact"],
          message: "Provide a safe callback number/contact or uncheck callback.",
        });
      }
    }
    if (data.consent.purpose_partner_share && !data.consent.shared_organization) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["consent", "shared_organization"],
        message: "Select the named organization you consent to share with.",
      });
    }
  });

export const WithdrawConsentSchema = z.object({
  reference_code: z.string().trim().min(5).max(40),
  deletion_token: z.string().trim().min(6).max(60),
});

export const StaffLoginSchema = z.object({
  username: z.string().trim().min(3).max(60),
  password: z.string().min(6).max(128),
  totp_code: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit MFA code."),
});

export const UpdateCaseSchema = z.object({
  status: z
    .enum(["new", "in_review", "referred", "follow_up", "closed"])
    .optional(),
  assigned_staff_id: z.string().uuid().nullable().optional(),
  internal_note: z.string().trim().min(2).max(800).optional(),
});

export const CreateReferralSchema = z.object({
  support_request_id: z.string().uuid(),
  provider_id: z.string().uuid().nullable().optional(),
  organization_name: z.string().trim().min(2).max(120),
  follow_up_date: z.string().trim().max(30).nullable().optional(),
  handoff_note: z.string().trim().max(600).optional(),
});

export const CreateProviderSchema = z.object({
  category_slug: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(120),
  hotline: z.string().trim().min(3).max(40),
  region: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  services_summary: z.string().trim().min(5).max(400),
  languages_supported: z.string().trim().min(2).max(120),
  opening_hours: z.string().trim().min(2).max(100),
  verification_status: z
    .enum(["verified", "requires_org_verification", "synthetic_demo"])
    .default("requires_org_verification"),
});
