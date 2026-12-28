import { LegalPage } from '@/components/layout/LegalPage';
export const metadata = { title: 'Términos y condiciones' };
export default function Page() {
  return (
    <LegalPage title="Términos y condiciones" updated="26 de diciembre de 2026">
      <p>Estos términos regulan las compras en jelize.pe, operado por JELIZÉ S.A.C., RUC 20612345678, con domicilio en Lima, Perú.</p>
      <h2>Precios y pagos</h2><p>Los precios están expresados en soles e incluyen IGV. Aceptamos Yape, Plin, transferencia bancaria y tarjetas de crédito o débito. Los pedidos con Yape, Plin o transferencia se confirman al verificar el pago.</p>
      <h2>Promociones y cupones</h2><ul><li>Las promociones automáticas no son acumulables entre sí en un mismo producto; se aplica siempre la más conveniente para el cliente.</li><li>Se puede usar un cupón por pedido. Los cupones de la ruleta son personales, de un solo uso y vencen a los 15 días.</li><li>La ruleta de bienvenida otorga un giro por cliente registrado.</li></ul>
      <h2>Envíos</h2><p>Lima Metropolitana y Callao: de 24 a 72 horas según la zona. Provincias: de 3 a 5 días hábiles por agencia. Envío gratis en compras desde S/ 149 después de descuentos.</p>
      <h2>Cambios y devoluciones</h2><p>Tienes 30 días para solicitar el cambio de un producto sin abrir. Si un producto llegó dañado, te lo reponemos sin costo.</p>
      <h2>Libro de Reclamaciones</h2><p>Conforme al Código de Protección y Defensa del Consumidor, ponemos a tu disposición nuestro Libro de Reclamaciones virtual.</p>
    </LegalPage>
  );
}
