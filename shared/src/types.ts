import { z } from 'zod';

// User schemas
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  password: z.string().min(8),
  role: z.enum(['admin', 'owner']),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateUserSchema = UserSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Site schemas
export const SiteSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  subdomain: z.string(),
  customDomain: z.string().optional(),
  description: z.string().optional(),
  logo: z.string().optional(),
  theme: z.record(z.unknown()).optional(),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateSiteSchema = SiteSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Property schemas
export const PropertySchema = z.object({
  id: z.string(),
  siteId: z.string(),
  name: z.string(),
  description: z.string(),
  address: z.string(),
  price: z.number().positive(),
  maxGuests: z.number().positive(),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  amenities: z.array(z.string()),
  images: z.array(z.string()),
  isActive: z.boolean().default(true),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreatePropertySchema = PropertySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Booking schemas
export const BookingSchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  guestName: z.string(),
  guestEmail: z.string().email(),
  guestPhone: z.string(),
  checkIn: z.date(),
  checkOut: z.date(),
  guests: z.number().positive(),
  totalAmount: z.number().positive(),
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
  stripePaymentIntentId: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateBookingSchema = BookingSchema.omit({
  id: true,
  status: true,
  stripePaymentIntentId: true,
  createdAt: true,
  updatedAt: true,
});

// Availability schemas
export const AvailabilitySchema = z.object({
  id: z.string(),
  propertyId: z.string(),
  date: z.date(),
  isAvailable: z.boolean(),
  price: z.number().positive().optional(),
  minimumStay: z.number().positive().optional(),
});

export const CheckAvailabilitySchema = z.object({
  propertyId: z.string(),
  checkIn: z.string().transform((str) => new Date(str)),
  checkOut: z.string().transform((str) => new Date(str)),
  guests: z.number().positive(),
});

// Export types
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type Login = z.infer<typeof LoginSchema>;

export type Site = z.infer<typeof SiteSchema>;
export type CreateSite = z.infer<typeof CreateSiteSchema>;

export type Property = z.infer<typeof PropertySchema>;
export type CreateProperty = z.infer<typeof CreatePropertySchema>;

export type Booking = z.infer<typeof BookingSchema>;
export type CreateBooking = z.infer<typeof CreateBookingSchema>;

export type Availability = z.infer<typeof AvailabilitySchema>;
export type CheckAvailability = z.infer<typeof CheckAvailabilitySchema>;
