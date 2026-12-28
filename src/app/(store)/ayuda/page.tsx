import { LegalPage } from '@/components/layout/LegalPage';
export const metadata = { title: 'Ayuda y preguntas frecuentes' };
const FAQ = [
  ['¿Cuánto demora mi pedido?', 'En Lima de 24 a 72 horas según tu distrito; en provincias de 3 a 5 días hábiles por Olva Courier.'],
  ['¿Cuánto cuesta el envío?', 'Lima Zona 1: S/ 10 · Zona 2: S/ 14 · Zona 3: S/ 18 · Provincias: S/ 20. Gratis desde S/ 149.'],
  ['¿Cómo pago con Yape o Plin?', 'Al confirmar tu pedido verás un QR con el monto exacto. Paga y escribe tu número de operación: verificamos el pago en minutos.'],
  ['¿Cómo funciona el 3x2 en sérums?', 'Agrega 3 sérums a tu carrito y el de menor precio sale gratis automáticamente. Con 6 sérums, 2 son gratis.'],
  ['¿Cómo gano un cupón en la ruleta?', 'Instala la app desde la página App y ruleta, ingresa con tu cuenta y gira. Tu cupón aparece en Mi cuenta > Mis cupones.'],
  ['¿Los productos son aptos para piel sensible?', 'Todos están dermatológicamente testeados. En cada ficha indicamos los tipos de piel recomendados; si tienes dudas, haz el quiz.'],
];
export default function Page() {
  return (
    <LegalPage title="Ayuda">
      <div id="envios" className="space-y-3">{FAQ.map(([q, a]) => <details key={q} className="card p-5 open:shadow-sm"><summary className="cursor-pointer font-semibold text-espresso">{q}</summary><p className="mt-3">{a}</p></details>)}</div>
      <h2 id="devoluciones">Cambios y devoluciones</h2><p>Escríbenos a hola@jelize.pe o por WhatsApp al 987 654 321 dentro de los 30 días posteriores a la entrega.</p>
    </LegalPage>
  );
}
