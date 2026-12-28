import { LegalPage } from '@/components/layout/LegalPage';
export const metadata = { title: 'Política de privacidad' };
export default function Page() {
  return (
    <LegalPage title="Política de privacidad" updated="26 de diciembre de 2026">
      <p>En cumplimiento de la Ley N.º 29733, Ley de Protección de Datos Personales, JELIZÉ S.A.C. informa cómo trata tus datos.</p>
      <h2>Datos que recopilamos</h2><ul><li>Datos de contacto y entrega: nombre, correo, celular, DNI y dirección.</li><li>Datos de tu cuenta: historial de pedidos, favoritos, reseñas y perfil de piel del quiz.</li><li>No almacenamos datos de tarjetas: los procesa la pasarela de pago.</li></ul>
      <h2>Seguridad</h2><p>Las contraseñas se guardan cifradas con bcrypt, las sesiones usan tokens cuyo hash se almacena en la base de datos y toda la comunicación viaja por HTTPS.</p>
      <h2>Tus derechos</h2><p>Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición escribiendo a privacidad@jelize.pe.</p>
    </LegalPage>
  );
}
