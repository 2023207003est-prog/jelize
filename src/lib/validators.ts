import { z } from 'zod';
import { DEPARTMENTS } from './shipping';

export const dni = z.string().trim().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos');
export const phone = z.string().trim().regex(/^9\d{8}$/, 'Celular de 9 dígitos que empiece con 9');
export const email = z.string().trim().toLowerCase().email('Correo no válido').max(160);

export const registerSchema = z.object({
  name: z.string().trim().min(3, 'Escribe tu nombre completo').max(120),
  email,
  phone: phone.optional().or(z.literal('')),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72).regex(/[A-Za-z]/, 'Incluye letras').regex(/\d/, 'Incluye al menos un número'),
});
export const loginSchema = z.object({ email, password: z.string().min(1, 'Escribe tu contraseña') });

export const cartLine = z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(10) });

export const checkoutSchema = z.object({
  name: z.string().trim().min(3, 'Nombre completo').max(120),
  email,
  phone,
  dni,
  department: z.enum(DEPARTMENTS, { message: 'Elige un departamento' }),
  district: z.string().trim().min(2, 'Indica el distrito').max(80),
  address: z.string().trim().min(6, 'Dirección completa').max(200),
  reference: z.string().trim().max(200).optional(),
  paymentMethod: z.enum(['yape', 'plin', 'tarjeta', 'transferencia']),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
  notes: z.string().trim().max(300).optional(),
  items: z.array(cartLine).min(1, 'Tu carrito está vacío').max(30),
  acceptTerms: z.literal(true, { message: 'Debes aceptar los términos' }),
});

export const reviewSchema = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(3, 'Escribe un título').max(100),
  body: z.string().trim().min(15, 'Cuéntanos un poco más (mínimo 15 caracteres)').max(1500),
});
