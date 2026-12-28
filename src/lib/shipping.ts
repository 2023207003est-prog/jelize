/** Envíos en Perú: Lima Metropolitana y Callao por zonas; provincias por agencia. */
export const DEPARTMENTS = ['Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'] as const;

const ZONA_1 = ['Barranco', 'Jesús María', 'La Molina', 'Lince', 'Magdalena del Mar', 'Miraflores', 'Pueblo Libre', 'San Borja', 'San Isidro', 'San Miguel', 'Santiago de Surco', 'Surquillo'];
const ZONA_2 = ['Ate', 'Breña', 'Cercado de Lima', 'Chorrillos', 'Comas', 'El Agustino', 'Independencia', 'La Victoria', 'Los Olivos', 'Rímac', 'San Juan de Lurigancho', 'San Juan de Miraflores', 'San Luis', 'San Martín de Porres', 'Santa Anita', 'Villa El Salvador', 'Villa María del Triunfo', 'Bellavista', 'Callao', 'La Perla', 'Carmen de la Legua'];
const ZONA_3 = ['Ancón', 'Carabayllo', 'Chaclacayo', 'Cieneguilla', 'Lurigancho-Chosica', 'Lurín', 'Pachacámac', 'Puente Piedra', 'Punta Hermosa', 'Punta Negra', 'San Bartolo', 'Santa María del Mar', 'Santa Rosa', 'Ventanilla', 'Mi Perú', 'Pucusana'];

export const LIMA_DISTRICTS = [...ZONA_1, ...ZONA_2, ...ZONA_3].sort((a, b) => a.localeCompare(b, 'es'));

export type ShippingQuote = { zone: string; label: string; cents: number; eta: string };

export function quoteShipping(department: string, district: string): ShippingQuote {
  if (department === 'Lima' || department === 'Callao') {
    if (ZONA_1.includes(district)) return { zone: 'lima-z1', label: 'Lima – Zona 1', cents: 1000, eta: '24 a 48 horas' };
    if (ZONA_2.includes(district)) return { zone: 'lima-z2', label: 'Lima – Zona 2', cents: 1400, eta: '24 a 48 horas' };
    if (ZONA_3.includes(district)) return { zone: 'lima-z3', label: 'Lima – Zona 3', cents: 1800, eta: '48 a 72 horas' };
    return { zone: 'lima-z2', label: 'Lima', cents: 1400, eta: '24 a 72 horas' };
  }
  return { zone: 'provincia', label: `Provincia (${department}) por Olva Courier`, cents: 2000, eta: '3 a 5 días hábiles' };
}
