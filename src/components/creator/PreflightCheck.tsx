"use client";

import { useState } from "react";
import { FadeIn } from "@/components/creator/FadeIn";
import { PLAN_EVENT, PLAN_HEADING, PLAN_PROMPT, SERVICES } from "@/data/estimator";
import styles from "./PreflightCheck.module.css";

/**
 * Pre-flight check: a visitor picks what they need and how big, sees the price and time on a boarding pass, and
 * "Book this flight" writes that plan into the contact form below. Prices: src/data/estimator.ts.
 */
export function PreflightCheck() {
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [size, setSize] = useState(1);
  const [packed, setPacked] = useState<string[]>([]);

  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
  const pack = service.packages?.[size] ?? null;
  const have = packed.filter((item) => service.packed.includes(item));

  function book() {
    const lines = [
      PLAN_HEADING,
      `• Project: ${service.label}`,
      pack ? `• Package: ${pack.name} ($${pack.price}, ${pack.time})` : "• Price: custom quote",
      `• I already have: ${have.length ? have.map((item) => item.charAt(0).toLowerCase() + item.slice(1)).join(", ") : "nothing yet"}`,
      "",
      PLAN_PROMPT,
    ];
    window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: lines.join("\n") }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("contact")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <section id="estimate" className={styles.section} aria-labelledby="preflight-title">
      <FadeIn delay={0} y={40}>
        <div className={styles.head}>
          <h2 id="preflight-title" className={`hero-heading ${styles.title}`}>
            Pre-flight check
            {/* what the section is, in plain words, for screen readers and search engines (the heading looks exactly as before) */}
            <span className="sr-only">: estimate a website, 3D website, Figma to code or web app project</span>
          </h2>
          <p className={styles.lede}>Pick your destination and see the price and time before we take off.</p>
        </div>
      </FadeIn>

      <div className={styles.board}>
        <div>
          <fieldset className={styles.step}>
            <legend className={styles.legend}>
              <span className={styles.num}>01</span> Where are you headed?
            </legend>
            <div className={styles.options}>
              {SERVICES.map((s) => (
                <label key={s.id} className={styles.option}>
                  <input type="radio" name="pfc-service" checked={s.id === serviceId} onChange={() => setServiceId(s.id)} />
                  <span className={styles.box}>
                    <span className={styles.name}>{s.label}</span>
                    <span className={styles.hint}>{s.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.step}>
            <legend className={styles.legend}>
              <span className={styles.num}>02</span> Choose your class
            </legend>
            {service.packages ? (
              <div className={styles.classes}>
                {service.packages.map((p, i) => (
                  <label key={p.name} className={styles.option}>
                    <input type="radio" name="pfc-size" checked={i === size} onChange={() => setSize(i)} />
                    <span className={styles.box}>
                      <span className={styles.cabin}>{p.cabin}</span>
                      <span className={styles.name}>{p.name}</span>
                      <span className={styles.price}>${p.price}</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className={styles.note}>Every app is different, so there are no fixed classes. Tell me what it should do and I&apos;ll send you a quote.</p>
            )}
          </fieldset>

          <fieldset className={styles.step}>
            <legend className={styles.legend}>
              <span className={styles.num}>03</span> Already packed?
            </legend>
            <div className={styles.chips}>
              {service.packed.map((item) => (
                <label key={item} className={`${styles.option} ${styles.chip}`}>
                  <input type="checkbox" checked={packed.includes(item)} onChange={() => setPacked((all) => (all.includes(item) ? all.filter((x) => x !== item) : [...all, item]))} />
                  <span className={styles.box}>
                    <span className={styles.tick} aria-hidden="true" />
                    {item}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className={styles.pass} aria-live="polite">
          <div className={styles.stub}>
            <span>Boarding pass</span>
            <span>{pack ? pack.cabin : "Charter"} class</span>
          </div>
          <div className={styles.route}>
            <span className={styles.place}>
              <small>From</small>
              <strong>Your idea</strong>
            </span>
            <span className={styles.line} aria-hidden="true">
              <svg key={`${serviceId}-${size}`} viewBox="0 0 24 24" className={styles.plane} fill="currentColor">
                <path d="M21 15.5v-2l-8-5V3.6a1.6 1.6 0 0 0-3.2 0v4.9l-8 5v2l8-2.4v5.2l-2.1 1.6v1.6l3.7-1 3.7 1v-1.6L13 18.3v-5.2z" transform="rotate(90 12 12)" />
              </svg>
            </span>
            <span className={styles.place}>
              <small>To</small>
              <strong>{service.destination}</strong>
            </span>
          </div>
          <div className={styles.tear} />
          <div key={`${serviceId}-${size}`} className={styles.body}>
            <dl className={styles.facts}>
              <div>
                <dt>Package</dt>
                <dd>{pack ? pack.name : "Custom web app"}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{pack ? pack.time : "Agreed with you"}</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd className={styles.big}>
                  {pack ? `$${pack.price}` : "Quote"}
                  <span>{pack ? "starting price" : "after a short chat"}</span>
                </dd>
              </div>
            </dl>
            <ul className={styles.includes}>
              {(pack ? pack.includes : ["Accounts and logins", "A database for your data", "Dashboards and live updates", "Deployment"]).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button type="button" className={styles.book} onClick={book}>
              Book this flight <span aria-hidden="true">→</span>
            </button>
            <p className={styles.small}>Adds this plan to the message below. The final price and date are agreed before any work starts.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
