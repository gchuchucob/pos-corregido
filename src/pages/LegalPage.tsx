import React from 'react';

// Textos legales de referencia. Los datos entre corchetes se completan antes de publicar
// y el documento debe revisarlo un abogado.

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-2">
    <h2 className="text-base font-semibold text-slate-900">{title}</h2>
    <div className="text-sm text-slate-700 leading-relaxed space-y-2">{children}</div>
  </section>
);

const PrivacyNotice: React.FC = () => (
  <>
    <h1 className="text-xl font-bold text-slate-900">Aviso de privacidad</h1>
    <p className="text-xs text-slate-500">Última actualización: 27 de diciembre de 2026</p>

    <Section title="1. Responsable de tus datos">
      <p>
        Ángel Francisco Cano Genaro, operador de Punto de Venta Cano, con domicilio en [DOMICILIO], es responsable del tratamiento de tus datos personales
        conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).
      </p>
    </Section>

    <Section title="2. Datos que recabamos">
      <p><strong>De la cuenta:</strong> nombre, correo electrónico, contraseña (se guarda cifrada y no la podemos ver), nombre del negocio y giro.</p>
      <p><strong>De tus clientes y ventas:</strong> los que tú registres en el sistema, como nombre, teléfono, correo, puntos y ventas. Tú eres responsable de tener la autorización de tus clientes para registrar sus datos.</p>
      <p><strong>Técnicos:</strong> datos de sesión y de funcionamiento necesarios para mantener la app en tu dispositivo.</p>
    </Section>

    <Section title="3. Para qué usamos tus datos">
      <p><strong>Finalidades necesarias:</strong> crear y mantener tu cuenta, prestar el servicio de punto de venta, inventario y clientes, dar soporte y enviar avisos del servicio.</p>
      <p><strong>Finalidades opcionales:</strong> mejorar el servicio con estadísticas generales que no identifican a personas. Puedes oponerte escribiendo al correo de la sección 7.</p>
    </Section>

    <Section title="4. Con quién compartimos datos">
      <p>
        Tus datos se almacenan en servicios de Google Firebase (Google Cloud), que actúan como proveedores que procesan datos por cuenta nuestra.
        No vendemos ni rentamos tus datos. Solo los compartimos cuando la ley lo exige.
      </p>
    </Section>

    <Section title="5. Cómo proteges mis datos">
      <p>
        Usamos cifrado en tránsito, reglas de acceso por rol y por negocio, y autenticación de usuarios. Ningún sistema es infalible,
        por lo que te recomendamos usar una contraseña segura y no compartir tu cuenta.
      </p>
    </Section>

    <Section title="6. Almacenamiento en tu dispositivo">
      <p>
        La app guarda en tu navegador datos temporales para funcionar sin conexión y tus preferencias de tema. Puedes borrarlos cerrando sesión o limpiando los datos del sitio.
      </p>
    </Section>

    <Section title="7. Tus derechos (ARCO)">
      <p>
        Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento. Para ejercerlos escribe a
        <strong> panchitocano88@gmail.com</strong> (teléfono 55 2817 4728), con tu nombre, el correo de tu cuenta, lo que solicitas y una forma de contacto.
        Responderemos en un plazo máximo de 20 días hábiles.
      </p>
    </Section>

    <Section title="8. Cambios a este aviso">
      <p>Si cambiamos este aviso, lo publicaremos en esta misma página con la nueva fecha de actualización.</p>
    </Section>
  </>
);

const Terms: React.FC = () => (
  <>
    <h1 className="text-xl font-bold text-slate-900">Términos de servicio</h1>
    <p className="text-xs text-slate-500">Última actualización: 27 de diciembre de 2026</p>

    <Section title="1. El servicio">
      <p>
        Punto de Venta Cano es un sistema en la nube para registrar ventas, inventario, clientes y equipo de un negocio.
        Lo ofrece Ángel Francisco Cano Genaro, operador de Punto de Venta Cano (en adelante, “nosotros”).
      </p>
    </Section>

    <Section title="2. Tu cuenta">
      <p>
        Quien crea el negocio es el encargado y responde por la cuenta, por las personas que invite y por el uso que se haga del sistema.
        Debes dar datos verdaderos y mantener tu contraseña en secreto.
      </p>
    </Section>

    <Section title="3. Datos de tus clientes">
      <p>
        Los datos de clientes, ventas e inventario que capturas son tuyos. Tú decides qué registras y eres responsable de tener la autorización de tus clientes.
        Nosotros solo los tratamos para prestarte el servicio, conforme al aviso de privacidad.
      </p>
    </Section>

    <Section title="4. Pago y facturación">
      <p>
        El servicio cuesta [PRECIO] pesos mexicanos al mes [IVA INCLUIDO / MÁS IVA]. El cobro es mensual y por adelantado.
        [DESCRIBIR CÓMO SE FACTURA EL SERVICIO Y QUÉ COMPROBANTE SE ENTREGA].
      </p>
      <p>Si no hay pago, el acceso se suspende después de [DÍAS] días de atraso. Tus datos se conservan [DÍAS] días para que puedas pagar y recuperarlos.</p>
    </Section>

    <Section title="5. Cancelación">
      <p>
        Puedes cancelar en cualquier momento. El servicio sigue activo hasta el fin del periodo pagado.
        Puedes pedir una copia de tus datos antes de cancelar escribiendo al correo de soporte.
      </p>
    </Section>

    <Section title="6. Disponibilidad y respaldo">
      <p>
        Procuramos que el servicio esté disponible todo el tiempo, pero no podemos garantizar un funcionamiento ininterrumpido.
        Recomendamos exportar tus datos periódicamente con la función de exportación del sistema.
      </p>
    </Section>

    <Section title="7. Uso permitido">
      <p>No puedes usar el sistema para actividades ilegales, para vulnerar la seguridad de otros negocios ni para revender el acceso sin autorización.</p>
    </Section>

    <Section title="8. Responsabilidad">
      <p>
        Nuestra responsabilidad se limita al pago que hayas hecho en el último mes por el servicio. No respondemos por pérdidas de ventas o de datos
        derivadas de un uso indebido de tu cuenta o de fallas de terceros, como tu conexión a internet o tu dispositivo.
      </p>
    </Section>

    <Section title="9. Cambios a estos términos">
      <p>Podemos actualizar estos términos. Te avisaremos al entrar a la app. Si sigues usándola, aceptas los cambios.</p>
    </Section>

    <Section title="10. Ley aplicable">
      <p>Estos términos se rigen por las leyes de México. Cualquier controversia se somete a los tribunales de [CIUDAD], con renuncia a cualquier otro fuero.</p>
    </Section>
  </>
);

export const LegalPage: React.FC<{ kind: 'privacy' | 'terms' }> = ({ kind }) => (
  <div className="min-h-dvh bg-slate-50 px-4 py-8">
    <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
      <a href="/" className="text-sm text-sky-700 hover:underline">← Volver a la app</a>
      {kind === 'privacy' ? <PrivacyNotice /> : <Terms />}
    </div>
  </div>
);
