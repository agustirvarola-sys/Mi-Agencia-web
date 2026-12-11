import { useState } from "react";
import { Bank, CalendarBlank, Car, CurrencyDollar, Eye, EyeSlash, FilePdf, Moon, Phone, TextAa } from "@phosphor-icons/react";

import { LogoMark } from "./brand";
import { Money, setMoneyHidden, useMoneyHidden } from "./money";
import { GoldTitle } from "./gold-lines";

type FontSize = "normal" | "grande" | "muy-grande";

export function DailyDetails() {
  return (
    <section aria-labelledby="ma-details-title" className="ma-section ma-details" id="detalles">
      <div className="ma-section__inner">
        <GoldTitle className="ma-section__title" id="ma-details-title">
          Detalles que usás todos los días.
        </GoldTitle>
        <div className="ma-bento">
          <CreditReportCell />
          <DisplayPrefsCell />
          <HideMoneyCell />
        </div>
      </div>
    </section>
  );
}

function CreditReportCell() {
  return (
    <article className="ma-bento__cell ma-bento__cell--report">
      <div className="ma-bento__copy">
        <h3>Informe crediticio en PDF, con tu marca.</h3>
        <p>
          Cargás el CUIT del cliente y ves su situación en el BCRA y si tiene cheques rechazados. Lo guardás o se lo
          mandás en PDF con el logo de tu agencia.
        </p>
      </div>
      <div aria-label="Ejemplo de informe crediticio en PDF" className="ma-paper" role="img">
        <div className="ma-paper__head">
          <span className="ma-paper__brand">
            <LogoMark size={26} />
            <span>
              <strong>Automotores Centro</strong>
              <small>Informe crediticio</small>
            </span>
          </span>
          <span className="ma-paper__date ma-mono">09/12/2026</span>
        </div>
        <div className="ma-paper__client">
          <span>
            <small>Cliente</small>
            <strong>Marcela P.</strong>
          </span>
          <span>
            <small>CUIT</small>
            <strong className="ma-mono">27-3•••••••-4</strong>
          </span>
        </div>
        <div className="ma-paper__light">
          <span className="ma-paper__lamp" />
          <span>
            <strong>Situación 1 · Normal</strong>
            <small>Al día en todas las entidades</small>
          </span>
        </div>
        <dl className="ma-paper__grid">
          <div>
            <dt>Peor situación (24 meses)</dt>
            <dd className="ma-mono">1</dd>
          </div>
          <div>
            <dt>Entidades</dt>
            <dd className="ma-mono">2</dd>
          </div>
          <div>
            <dt>Deuda informada</dt>
            <dd>
              <Money className="ma-mono" value={1250000} />
            </dd>
          </div>
          <div>
            <dt>Cheques rechazados</dt>
            <dd className="ma-mono">0</dd>
          </div>
        </dl>
        <p className="ma-paper__foot">
          <Bank size={12} /> Fuente: Central de Deudores del BCRA
        </p>
        <span className="ma-paper__pdf">
          <FilePdf size={16} weight="fill" /> PDF
        </span>
      </div>
    </article>
  );
}

function DisplayPrefsCell() {
  const [dark, setDark] = useState(true);
  const [size, setSize] = useState<FontSize>("normal");
  const sizes: { id: FontSize; label: string; caption: string }[] = [
    { id: "normal", label: "A", caption: "Normal" },
    { id: "grande", label: "A+", caption: "Grande" },
    { id: "muy-grande", label: "A++", caption: "Muy grande" },
  ];

  return (
    <article className="ma-bento__cell ma-bento__cell--prefs">
      <div className="ma-bento__copy">
        <h3>Modo oscuro y letra a tu medida.</h3>
        <p>Para la vista cansada de la noche o para leer sin anteojos. Probalo acá.</p>
      </div>
      <div className="ma-prefs">
        <div className="ma-prefs__row">
          <span className="ma-prefs__label">
            <TextAa size={18} /> Tamaño de la letra
          </span>
          <div aria-label="Tamaño de la letra" className="ma-prefs__sizes" role="radiogroup">
            {sizes.map((item) => (
              <button
                aria-checked={size === item.id}
                className="ma-prefs__size"
                key={item.id}
                onClick={() => setSize(item.id)}
                role="radio"
                type="button"
              >
                <b>{item.label}</b>
                <small>{item.caption}</small>
              </button>
            ))}
          </div>
        </div>
        <div className="ma-prefs__row ma-prefs__row--inline">
          <span className="ma-prefs__label">
            <Moon size={18} /> Modo oscuro
          </span>
          <button
            aria-checked={dark}
            aria-label="Modo oscuro"
            className="ma-switch"
            onClick={() => setDark((value) => !value)}
            role="switch"
            type="button"
          >
            <span />
          </button>
        </div>
        <div className="ma-prefs__preview" data-size={size} data-theme={dark ? "dark" : "light"}>
          <p className="ma-prefs__preview-title">Para atender hoy</p>
          <p className="ma-prefs__task">
            <CurrencyDollar size={14} /> Cobrar cuota 4 de 12 <small>vence hoy</small>
          </p>
          <p className="ma-prefs__task">
            <Car size={14} /> Entregar Onix Joy <small className="ma-mono">17:00</small>
          </p>
          <p className="ma-prefs__task">
            <Phone size={14} /> Llamar al interesado <small>
              <CalendarBlank size={12} /> mañana
            </small>
          </p>
        </div>
      </div>
    </article>
  );
}

function HideMoneyCell() {
  const hidden = useMoneyHidden();
  return (
    <article className="ma-bento__cell ma-bento__cell--money" data-hidden={hidden || undefined}>
      <div className="ma-bento__copy">
        <h3>Ocultar montos.</h3>
        <p>Cuando el cliente mira la pantalla, la plata se ve con asteriscos. Probalo: cambia todos los precios de esta página.</p>
      </div>
      <div className="ma-hide">
        <button
          aria-checked={hidden}
          className="ma-hide__switch"
          onClick={() => setMoneyHidden(!hidden)}
          role="switch"
          type="button"
        >
          <span className="ma-hide__icon">{hidden ? <EyeSlash size={20} /> : <Eye size={20} />}</span>
          <span className="ma-hide__text">
            <strong>Ocultar montos</strong>
            <small>{hidden ? "Activado en toda la página" : "Desactivado"}</small>
          </span>
          <span aria-hidden="true" className="ma-switch ma-switch--big" data-on={hidden || undefined}>
            <span />
          </span>
        </button>
        <ul className="ma-hide__list">
          <li>
            <span>Precio de venta</span>
            <Money className="ma-mono" value={30000000} />
          </li>
          <li>
            <span>Ganancia del año</span>
            <Money className="ma-mono" value={96400000} />
          </li>
          <li>
            <span>Cuota mensual</span>
            <Money className="ma-mono" value={1192770} />
          </li>
        </ul>
      </div>
    </article>
  );
}
