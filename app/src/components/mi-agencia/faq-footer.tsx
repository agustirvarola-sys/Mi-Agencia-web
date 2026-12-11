import { Envelope, WhatsappLogo } from "@phosphor-icons/react";

import { CONTACT, whatsappLink } from "@/site-config";
import { Logo } from "./brand";
import { GoldTitle } from "./gold-lines";

const FAQ = [
  {
    q: "¿Cómo se instala?",
    a: "Descargás el instalador, lo abrís y seguís los pasos. Pide Windows 10 u 11. Después iniciás sesión con el usuario que te da de alta el administrador de tu agencia.",
  },
  {
    q: "¿Dónde quedan mis datos?",
    a: "Quedan guardados en la cuenta de tu agencia, no en un cuaderno ni en una planilla suelta. Entrás con tu usuario desde las PC de la agencia y cada persona ve solo lo que le habilitás.",
  },
  {
    q: "¿Qué soporte tengo?",
    a: "Depende del plan: por email en Inicial, por WhatsApp en Profesional y prioritario por WhatsApp en Concesionaria. Para cualquier duda, escribinos.",
  },
  {
    q: "¿Puedo cambiar de plan?",
    a: "Sí. Si tu stock crece o necesitás más usuarios, escribinos y lo cambiamos. Tus autos, clientes y números quedan como están.",
  },
];

export function FaqSection() {
  return (
    <section aria-labelledby="ma-faq-title" className="ma-section ma-faq" id="preguntas">
      <div className="ma-section__inner ma-faq__inner">
        <GoldTitle className="ma-section__title" id="ma-faq-title">
          Preguntas frecuentes.
        </GoldTitle>
        <div className="ma-faq__list">
          {FAQ.map((item) => (
            <details className="ma-faq__item" key={item.q}>
              <summary>
                <span>{item.q}</span>
                <span aria-hidden="true" className="ma-faq__plus" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="ma-footer">
      <div className="ma-section__inner ma-footer__inner">
        <div className="ma-footer__brand">
          <Logo size={40} />
          <p>Gestión y ERP para agencias de autos. Para Windows.</p>
        </div>
        <div className="ma-footer__contact">
          <p className="ma-footer__label">Contacto</p>
          <a className="ma-footer__link" href={`mailto:${CONTACT.email}`}>
            <Envelope size={18} /> {CONTACT.email}
          </a>
          <a className="ma-footer__link" href={whatsappLink()} rel="noopener noreferrer" target="_blank">
            <WhatsappLogo size={18} /> <span className="ma-mono">{CONTACT.whatsappDisplay}</span>
          </a>
        </div>
        <p className="ma-footer__legal">
          <span className="ma-mono">© 2026</span> Mi Agencia
        </p>
      </div>
    </footer>
  );
}
