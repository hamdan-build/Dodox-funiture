import { z } from "zod";
import { enDictionary, type Dictionary } from "@/lib/i18n/dictionaries/en";

type ValidationMessages = Dictionary["forms"]["validation"];

function buildPhoneSchema(v: ValidationMessages) {
  return z
    .string()
    .trim()
    .min(9, v.phoneMin)
    .max(18, v.phoneMax)
    .regex(/^[+()\d\s-]+$/, v.phoneFormat);
}

export function createCheckoutSchema(
  v: ValidationMessages = enDictionary.forms.validation,
) {
  return z.object({
    firstName: z.string().trim().min(2, v.firstNameMin),
    lastName: z.string().trim().min(2, v.lastNameMin),
    email: z.string().trim().email(v.emailInvalid),
    phone: buildPhoneSchema(v),
    city: z.string().trim().min(2, v.cityMin),
    district: z.string().trim().min(2, v.districtMin),
    address: z.string().trim().min(6, v.addressMin),
    landmark: z.string().trim().max(160).optional().or(z.literal("")),
    deliveryMethod: z.enum(["kigali-white-glove", "regional-courier"]),
    notes: z
      .string()
      .trim()
      .max(600, v.notesMax)
      .optional()
      .or(z.literal("")),
    consent: z.literal(true, {
      message: v.checkoutConsent,
    }),
  });
}

export const checkoutSchema = createCheckoutSchema();
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export function createAtelierSchema(
  v: ValidationMessages = enDictionary.forms.validation,
) {
  return z.object({
    name: z.string().trim().min(2, v.nameMin),
    email: z.string().trim().email(v.emailInvalid),
    phone: buildPhoneSchema(v),
    furnitureType: z.string().min(1, v.pieceRequired),
    dimensions: z.string().trim().min(3, v.dimensionsMin),
    materials: z.string().min(1, v.materialRequired),
    finish: z.string().min(1, v.finishRequired),
    budget: z.string().min(1, v.budgetRequired),
    description: z.string().trim().min(30, v.descriptionMin),
    contactPreference: z.enum(["email", "phone", "whatsapp"]),
    consent: z.literal(true, {
      message: v.atelierConsent,
    }),
  });
}

export const atelierSchema = createAtelierSchema();
export type AtelierInput = z.infer<typeof atelierSchema>;

export function createContactSchema(
  v: ValidationMessages = enDictionary.forms.validation,
) {
  return z.object({
    name: z.string().trim().min(2, v.nameMin),
    email: z.string().trim().email(v.emailInvalid),
    phone: z
      .string()
      .trim()
      .max(18, v.phoneMax)
      .optional()
      .or(z.literal("")),
    subject: z.string().min(1, v.subjectRequired),
    message: z.string().trim().min(20, v.messageMin),
  });
}

export const contactSchema = createContactSchema();
export type ContactInput = z.infer<typeof contactSchema>;

export function createTrackOrderSchema(
  v: ValidationMessages = enDictionary.forms.validation,
) {
  return z.object({
    reference: z
      .string()
      .trim()
      .min(6, v.refMin)
      .max(24, v.refMax),
    contact: z.string().trim().min(5, v.contactMin),
  });
}

export const trackOrderSchema = createTrackOrderSchema();
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;

export function createNewsletterSchema(
  v: ValidationMessages = enDictionary.forms.validation,
) {
  return z.object({
    email: z.string().trim().email(v.emailInvalid),
  });
}

export const newsletterSchema = createNewsletterSchema();
export type NewsletterInput = z.infer<typeof newsletterSchema>;
