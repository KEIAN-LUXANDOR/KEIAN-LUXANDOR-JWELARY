// The website's forms → backend POST /api/forms/{contact|appointment|newsletter} (202 = received).
// Staff read them in Admin → Inbox and Admin → Newsletter. `website` is the hidden robot check (HiddenCheck.tsx).
import { apiPost } from './client';

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  website: string;
}

export interface AppointmentInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  meetingType: string;
  preferredDate: string | null;
  preferredTime: string;
  timeZone: string;
  comments: string;
  website: string;
}

export const sendContact = (input: ContactInput) => apiPost<void>('/forms/contact', input);
export const sendAppointment = (input: AppointmentInput) => apiPost<void>('/forms/appointment', input);
export const subscribeNewsletter = (email: string, website: string) => apiPost<void>('/forms/newsletter', { email, website });
