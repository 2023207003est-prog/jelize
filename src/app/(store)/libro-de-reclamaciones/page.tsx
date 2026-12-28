import { LegalPage } from '@/components/layout/LegalPage';
import { ComplaintForm } from '@/components/layout/ComplaintForm';
export const metadata = { title: 'Libro de Reclamaciones' };
export default function Page() {
  return (
    <LegalPage title="Libro de Reclamaciones">
      <p>Conforme a lo establecido en el Código de Protección y Defensa del Consumidor (Ley N.º 29571), JELIZÉ S.A.C. (RUC 20612345678) cuenta con un Libro de Reclamaciones virtual. Te responderemos en un plazo máximo de 15 días hábiles.</p>
      <p className="text-sm"><b>Reclamo:</b> disconformidad con los productos o servicios. <b>Queja:</b> disconformidad no relacionada con los productos o servicios, o malestar en la atención.</p>
      <ComplaintForm />
    </LegalPage>
  );
}
