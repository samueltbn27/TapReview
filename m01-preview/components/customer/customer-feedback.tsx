"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleAlert, Coffee, Link2Off, LoaderCircle,
  LockKeyhole, MapPin, Plus, Send, ShoppingBag, SmartphoneNfc, Utensils,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CustomerApiError, resolveAccess, submitFeedback } from "@/lib/customer/api";
import { businessLogoUrl, COMMENT_LIMIT, googleReviewLink, type CustomerAccess, type FeedbackPayload, type Rating } from "@/lib/customer/contract";
import { RatingField } from "./rating";

const steps = ["Pengalaman", "Menu", "Kirim"];
const accessMessages = {
  loading: {
    icon: LoaderCircle,
    title: "Menyiapkan formulir",
    detail: "Sebentar, kami sedang memeriksa tautan Anda.",
  },
  unavailable: {
    icon: Link2Off,
    title: "Tautan tidak tersedia",
    detail: "Pindai ulang kode QR, tap NFC, atau minta tautan baru kepada staf.",
  },
  error: {
    icon: WifiOff,
    title: "Formulir belum bisa dimuat",
    detail: "Periksa koneksi Anda, lalu coba muat kembali.",
  },
  rateLimited: {
    icon: CircleAlert,
    title: "Terlalu banyak permintaan",
    detail: "Tunggu sebentar, lalu coba muat kembali.",
  },
};
type AccessMessageKind = keyof typeof accessMessages;
type AccessState = { kind: AccessMessageKind } | { kind: "ready"; point: CustomerAccess };

function BrandFrame({ children, fixture }: { children: ReactNode; fixture?: boolean }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="wordmark"><span><SmartphoneNfc size={19} aria-hidden="true" /></span>TapReview</div>
          {fixture && <span className="fixture-label">Data uji</span>}
        </div>
      </header>
      <main id="konten" className="customer-main">{children}</main>
    </>
  );
}

function MessageState({ kind, onRetry }: { kind: AccessMessageKind; onRetry: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (kind !== "loading") heading.current?.focus();
  }, [kind]);
  const { icon: Icon, title, detail } = accessMessages[kind];
  return (
    <BrandFrame>
      <section className="message-card" aria-busy={kind === "loading"}>
        <div className="message-icon"><Icon className={kind === "loading" ? "motion-safe:animate-spin" : undefined} size={28} aria-hidden="true" /></div>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p role={kind === "loading" ? "status" : undefined}>{detail}</p>
        {(kind === "error" || kind === "rateLimited") &&
          <Button type="button" onClick={onRetry}>Coba muat kembali</Button>}
      </section>
    </BrandFrame>
  );
}

export function CustomerFeedback({ token }: { token: string }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<AccessState>({ kind: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    void resolveAccess(token, controller.signal).then(
      (point) => { if (!controller.signal.aborted) setState({ kind: "ready", point }); },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const status = error instanceof CustomerApiError ? error.status : undefined;
        if (status === 404) setState({ kind: "unavailable" });
        else if (status === 429) setState({ kind: "rateLimited" });
        else setState({ kind: "error" });
      },
    );
    return () => controller.abort();
  }, [attempt, token]);

  if (state.kind === "ready") return <FeedbackForm token={token} point={state.point} />;
  return <MessageState kind={state.kind} onRetry={() => {
    setState({ kind: "loading" });
    setAttempt((previous) => previous + 1);
  }} />;
}

function BusinessIntro({ point }: { point: CustomerAccess }) {
  const [failedLogo, setFailedLogo] = useState<string>();
  const logoUrl = businessLogoUrl(point.business.logoUrl);
  const takeaway = point.accessPoint.visitType === "takeaway";
  return (
    <aside className="business-aside" aria-label="Informasi kunjungan">
      <div className="business-card">
        <div className="business-symbol">
          {logoUrl && logoUrl !== failedLogo
            ? <Image src={logoUrl} alt="" width={96} height={96} unoptimized loading="eager"
                referrerPolicy="no-referrer" onError={() => setFailedLogo(logoUrl)} />
            : <Coffee size={25} strokeWidth={1.65} aria-hidden="true" />}
        </div>
        <div className="business-copy">
          <p className="business-context">Umpan balik pelanggan</p>
          <p className="business-name">{point.business.name}</p>
          <div className="visit-meta">
            <span>{takeaway ? <ShoppingBag size={15} aria-hidden="true" /> : <Utensils size={15} aria-hidden="true" />}
              {takeaway ? "Bawa pulang" : "Makan di tempat"}</span>
            <span><MapPin size={15} aria-hidden="true" />{point.accessPoint.label}</span>
          </div>
        </div>
      </div>
      <div className="aside-note"><LockKeyhole size={17} aria-hidden="true" />
        <p>Anda dapat mengirim penilaian tanpa akun.</p>
      </div>
    </aside>
  );
}

function FeedbackForm({ token, point }: { token: string; point: CustomerAccess }) {
  const [step, setStep] = useState(0);
  const [overall, setOverall] = useState<Rating>();
  const [aspects, setAspects] = useState<Record<string, Rating>>({});
  const [menus, setMenus] = useState<Record<string, Rating | null>>({});
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [locked, setLocked] = useState(false);
  const [terminal, setTerminal] = useState(false);
  const [success, setSuccess] = useState(false);
  const inFlight = useRef(false);
  const snapshot = useRef<FeedbackPayload | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  useLayoutEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    title.current?.focus();
  }, [step, success]);
  const selectedMenus = point.menus.filter(({ id }) => Object.hasOwn(menus, id));
  const commentLength = comment.trim().length;

  function clearError(name: string) {
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function changeStep(next: number) {
    setErrors({});
    setNotice("");
    focusHeading.current = true;
    setStep(next);
  }

  function validateStep() {
    const invalid: Record<string, string> = {};
    if (step === 0) {
      if (!overall) invalid.overall = "Pilih rating keseluruhan.";
      for (const aspect of point.aspects) {
        if (!aspects[aspect.id]) invalid[`aspect-${aspect.id}`] = "Pilih rating untuk aspek ini.";
      }
    }
    if (step === 1) {
      for (const menu of selectedMenus) {
        if (!menus[menu.id]) invalid[`menu-${menu.id}`] = "Pilih rating untuk menu ini.";
      }
    }
    if (step === 2 && commentLength > COMMENT_LIMIT) {
      invalid.comment = "Ringkas saran Anda hingga maksimal 1.000 karakter.";
    }
    const first = Object.keys(invalid)[0];
    setErrors(invalid);
    if (first) {
      requestAnimationFrame(() => {
        const input = form.current?.querySelector<HTMLElement>(`[name="${first}"]:checked, [name="${first}"]`);
        input?.focus();
      });
    }
    return !first;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || terminal || !validateStep()) return;
    if (step < steps.length - 1) {
      changeStep(step + 1);
      return;
    }
    if (!overall) return;

    inFlight.current = true;
    setSending(true);
    setNotice("");
    try {
      snapshot.current ??= {
        accessToken: token,
        submissionKey: crypto.randomUUID(),
        overallRating: overall,
        aspectRatings: point.aspects.map(({ id }) => ({ aspectId: id, rating: aspects[id] })),
        menuRatings: selectedMenus.flatMap(({ id }) => {
          const rating = menus[id];
          return rating ? [{ menuId: id, rating }] : [];
        }),
        comment: comment.trim() || undefined,
      };
      await submitFeedback(snapshot.current);
      focusHeading.current = true;
      setSuccess(true);
    } catch (error) {
      if (error instanceof CustomerApiError && [400, 413, 422].includes(error.status)) {
        snapshot.current = null;
        setLocked(false);
        setNotice("Isian belum dapat dikirim. Periksa kembali penilaian dan saran Anda.");
      } else if (error instanceof CustomerApiError && [404, 409].includes(error.status)) {
        setTerminal(true);
        setNotice(error.status === 404
          ? "Tautan ini sudah tidak tersedia. Minta tautan baru kepada staf."
          : "Pengiriman ini bertentangan dengan kiriman sebelumnya. Minta bantuan staf.");
      } else {
        setLocked(true);
        setNotice(error instanceof CustomerApiError && error.status === 429
          ? "Terlalu banyak percobaan. Tunggu sebentar, lalu coba kirim lagi."
          : "Pengiriman belum bisa dikonfirmasi. Coba kirim lagi. Isian Anda tetap tersimpan di halaman ini.");
      }
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  const reviewLink = googleReviewLink(point.business.googleReviewUrl);
  if (success) {
    return (
      <BrandFrame fixture={point.isFixture}>
        <section className="message-card success-card">
          <div className="message-icon"><Check size={30} aria-hidden="true" /></div>
          <h1 ref={title} tabIndex={-1}>Terima kasih!</h1>
          <p>Umpan balik Anda telah dikirim ke <strong>{point.business.name}</strong>.</p>
          {reviewLink && <div className="review-option">
            <h2>Ulasan di Google</h2>
            <p>Jika berkenan, Anda juga bisa menulis ulasan publik di Google.</p>
            <Button variant="outline" className="review-link" asChild>
              <a href={reviewLink} target="_blank" rel="noopener noreferrer">
                Buka Google Review <ArrowUpRight size={17} aria-hidden="true" />
                <span className="sr-only"> (tab baru)</span>
              </a>
            </Button>
          </div>}
        </section>
      </BrandFrame>
    );
  }

  return (
    <BrandFrame fixture={point.isFixture}>
      <div className="feedback-grid">
        <BusinessIntro point={point} />
        <div className="form-column">
          <nav aria-label="Langkah formulir">
            <ol className="steps">
              {steps.map((label, index) => (
                <li key={label} aria-current={index === step ? "step" : undefined} data-completed={index < step}>
                  {index < step && <><Check size={13} aria-hidden="true" /><span className="sr-only">Selesai </span></>}
                  <span>{label}</span>
                </li>
              ))}
            </ol>
          </nav>
          <form ref={form} className="feedback-form" onSubmit={handleSubmit} noValidate aria-busy={sending}>
            <div className="form-heading">
              <h1 ref={title} tabIndex={-1}>
                {step === 0 ? "Bagaimana pengalaman Anda?" : step === 1 ? "Apa yang Anda pesan?" : "Ada saran untuk kami?"}
              </h1>
              {step === 1 && <p>Pilih dan beri rating pada menu yang Anda coba.</p>}
            </div>
            {step === 0 && <>
              <RatingField large name="overall" label="Rating keseluruhan" value={overall} error={errors.overall}
                onChange={(value) => { setOverall(value); clearError("overall"); }} />
              {point.aspects.length > 0 && <section className="aspect-section" aria-labelledby="aspects-title">
                <h2 id="aspects-title">Nilai setiap aspek</h2>
                <div className="aspect-list">
                  {point.aspects.map(({ id, label }) => (
                    <RatingField key={id} name={`aspect-${id}`} label={label} value={aspects[id]} error={errors[`aspect-${id}`]}
                      onChange={(value) => { setAspects({ ...aspects, [id]: value }); clearError(`aspect-${id}`); }} />
                  ))}
                </div>
              </section>}
            </>}
            {step === 1 && (point.menus.length ? (
              <>
                <fieldset className="menu-picker">
                  <legend className="sr-only">Menu yang Anda coba</legend>
                  <div className="menu-choices">
                    {point.menus.map(({ id, name, category }) => {
                      const selected = Object.hasOwn(menus, id);
                      return (
                        <label className="menu-choice" key={id}>
                          <input type="checkbox" checked={selected} onChange={(event) => {
                            const next = { ...menus };
                            if (event.target.checked) next[id] = null;
                            else delete next[id];
                            setMenus(next);
                            clearError(`menu-${id}`);
                          }} />
                          <span className="menu-chip">
                            <span><strong>{name}</strong>{category && <small>{category}</small>}</span>
                            {selected ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                {selectedMenus.length > 0 && <section className="menu-ratings" aria-labelledby="menu-ratings-title">
                  <h2 id="menu-ratings-title">Nilai menu pilihan Anda</h2>
                  {selectedMenus.map(({ id, name }) => (
                    <RatingField key={id} name={`menu-${id}`} label={`Rating ${name}`} value={menus[id] ?? undefined}
                      error={errors[`menu-${id}`]} onChange={(value) => {
                        setMenus({ ...menus, [id]: value });
                        clearError(`menu-${id}`);
                      }} />
                  ))}
                </section>}
              </>
            ) : <p className="empty-menu">Belum ada menu untuk dinilai. Anda bisa melanjutkan ke langkah terakhir.</p>)}
            {step === 2 && <div className="comment-section">
              <label htmlFor="feedback-comment">Kritik dan saran <span>Opsional</span></label>
              <Textarea id="feedback-comment" name="comment" rows={4}
                value={comment} disabled={sending || locked || terminal}
                aria-invalid={Boolean(errors.comment) || commentLength > COMMENT_LIMIT}
                aria-describedby={errors.comment ? "comment-limit comment-error" : "comment-limit"}
                placeholder="Contoh: Pesanan saya datang cepat dan stafnya ramah."
                onChange={(event) => { setComment(event.target.value); clearError("comment"); }} />
              <p id="comment-limit" className={commentLength > COMMENT_LIMIT ? "field-error" : "comment-count"}>
                {commentLength.toLocaleString("id-ID")} / 1.000 karakter
              </p>
              {errors.comment && <p id="comment-error" className="field-error">{errors.comment}</p>}
              <div className="privacy-note"><LockKeyhole size={17} aria-hidden="true" />
                <p>Masukan Anda dikirim ke {point.business.name}. Hindari menyertakan informasi pribadi.</p>
              </div>
            </div>}
            {notice && <p role="alert" className="submit-notice"><CircleAlert size={19} aria-hidden="true" />{notice}</p>}
            <div className="form-actions">
              {step > 0 && <Button type="button" variant="outline" disabled={sending || locked || terminal}
                onClick={() => changeStep(step - 1)}><ArrowLeft size={16} aria-hidden="true" />Kembali</Button>}
              <Button type="submit" className="next-button" disabled={sending || terminal}>
                {sending ? "Mengirim…" : step === 2 ? locked ? "Coba kirim lagi" : "Kirim umpan balik"
                  : step === 1 && selectedMenus.length === 0 ? "Lewati menu" : "Lanjutkan"}
                {sending ? <LoaderCircle className="motion-safe:animate-spin" size={17} aria-hidden="true" />
                  : step === 2 ? <Send size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </BrandFrame>
  );
}
