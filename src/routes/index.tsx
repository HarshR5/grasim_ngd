import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Login – Plant Monitor | Grasim" },
      { name: "description", content: "Grasim Plant Monitor login" },
    ],
  }),
  component: Index,
});

const schema = z.object({
  emp: z.string().trim().min(1, "errEmp").max(20),
  plant: z.string().trim().min(1, "errPlant").max(10),
  role: z.string().min(1, "errGrade"),
  level: z.string().min(1, "errLevel"),
  wing: z.string().min(1, "errWing"),
  pin: z.string().regex(/^\d{4}$/, "errPin"),
});

type Lang = "en" | "hi";
const EN = {
  sub: "Plant Monitor · Nagda", login: "Login", emp: "Employee ID", plant: "Plant Number", grade: "Role (Grade)", level: "Level", wing: "Wing",
  pin: "Password (4 digit)", captcha: "Captcha (case sensitive)", choose: "Select", footer: "© Grasim Industries Ltd.",
  errEmp: "Enter Employee ID", errPlant: "Enter Plant Number", errGrade: "Select grade", errLevel: "Select level", errWing: "Select wing",
  errPin: "Password must be 4 digits", errInput: "Invalid input", errCaptcha: "Captcha is incorrect", demo: "Login is not connected yet (demo).",
  timeUp: "Time up! Form has been reset, please fill again.",
};
type Dict = typeof EN;
const T: Record<Lang, Dict> = {
  en: EN,
  hi: {
    sub: "प्लांट मॉनिटर · नागदा", login: "लॉगिन", emp: "कर्मचारी आईडी", plant: "प्लांट नंबर", grade: "भूमिका (ग्रेड)", level: "लेवल", wing: "विंग",
    pin: "पासवर्ड (4 अंक)", captcha: "कैप्चा (छोटे-बड़े अक्षर ध्यान दें)", choose: "चुनें", footer: "© ग्रासिम इंडस्ट्रीज लि.",
    errEmp: "कर्मचारी आईडी डालें", errPlant: "प्लांट नंबर डालें", errGrade: "ग्रेड चुनें", errLevel: "लेवल चुनें", errWing: "विंग चुनें",
    errPin: "पासवर्ड 4 अंकों का होना चाहिए", errInput: "गलत जानकारी", errCaptcha: "कैप्चा गलत है", demo: "लॉगिन अभी जुड़ा नहीं है (डेमो)।",
    timeUp: "समय खत्म! फॉर्म रीसेट हो गया, फिर से भरें।",
  },
};

const GRADES = ["Grade 1", "Grade 2", "Grade 3"];
const LEVELS = ["31C", "32C", "41A", "18B", "27D", "05E"];
const WINGS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-2.5 text-base outline-hidden focus:border-blue-600 focus:ring-2 focus:ring-blue-200";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
const LOGIN_SECONDS = 120;

type CapChar = { c: string; rot: number; dy: number; color: string };

function makeCaptcha(): CapChar[] {
  const colors = ["#1e3a8a", "#7c2d12", "#14532d", "#581c87", "#334155"];
  return Array.from({ length: 6 }, () => ({
    c: CHARS[Math.floor(Math.random() * CHARS.length)] ?? "A",
    rot: Math.floor(Math.random() * 50) - 25,
    dy: Math.floor(Math.random() * 10) - 5,
    color: colors[Math.floor(Math.random() * colors.length)] ?? "#334155",
  }));
}

function Index() {
  const [cap, setCap] = useState<CapChar[] | null>(null);
  const [left, setLeft] = useState(LOGIN_SECONDS);
  const [form, setForm] = useState({ emp: "", plant: "", role: "", level: "", wing: "", pin: "", captcha: "" });
  const [msg, setMsg] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];
  const [error, setError] = useState(true);

  useEffect(() => {
    setCap(makeCaptcha());
  }, []);

  useEffect(() => {
    const id = setInterval(() => setLeft((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (left === 0) {
      setError(true);
      setMsg("timeUp");
      setForm({ emp: "", plant: "", role: "", level: "", wing: "", pin: "", captcha: "" });
      setCap(makeCaptcha());
      setLeft(LOGIN_SECONDS);
    }
  }, [left]);

  const refresh = () => {
    setCap(makeCaptcha());
    setForm((f) => ({ ...f, captcha: "" }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      setError(true);
      setMsg(r.error.issues[0]?.message ?? "errInput");
      return;
    }
    if (!cap || form.captcha !== cap.map((x) => x.c).join("")) {
      setError(true);
      setMsg("errCaptcha");
      refresh();
      return;
    }
    setError(false);
    setMsg("demo");
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-sm overflow-hidden rounded-lg bg-white shadow-md">
        <div className="bg-[#1e2a3d] px-6 py-6 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold">Grasim</h1>
              <p className="text-sm text-slate-300">{t.sub}</p>
            </div>
            <div className="flex shrink-0 overflow-hidden rounded-md border border-slate-500 text-sm" role="group" aria-label="Language">
              {(["en", "hi"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-2.5 py-1 ${lang === l ? "bg-white text-slate-900" : "text-slate-200"}`}>
                  {l === "en" ? "English" : "हिंदी"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <form onSubmit={onSubmit} className="space-y-4 px-6 py-6" noValidate>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">{t.login}</h2>
            <span className={`rounded-md px-2 py-1 font-mono text-sm font-semibold ${left <= 30 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
              ⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
          </div>
          <div className="space-y-1">
            <label htmlFor="emp" className="text-sm font-medium text-slate-700">{t.emp}</label>
            <input id="emp" value={form.emp} onChange={set("emp")} maxLength={20} className={inputCls} />
          </div>
          <div className="space-y-1">
            <label htmlFor="plant" className="text-sm font-medium text-slate-700">{t.plant}</label>
            <input id="plant" value={form.plant} onChange={set("plant")} maxLength={10} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="min-w-0 space-y-1">
              <label htmlFor="role" className="text-sm font-medium text-slate-700">{t.grade}</label>
              <select id="role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className={`${inputCls} bg-white`}>
                <option value="">{t.choose}</option>
                {GRADES.map((r) => (
                  <option key={r} value={r}>{lang === "hi" ? r.replace("Grade", "ग्रेड") : r}</option>
                ))}
              </select>
            </div>
            <div className="min-w-0 space-y-1">
              <label htmlFor="level" className="text-sm font-medium text-slate-700">{t.level}</label>
              <select id="level" value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))} className={`${inputCls} bg-white`}>
                <option value="">{t.choose}</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="min-w-0 space-y-1">
              <label htmlFor="wing" className="text-sm font-medium text-slate-700">{t.wing}</label>
              <select id="wing" value={form.wing} onChange={(e) => setForm((f) => ({ ...f, wing: e.target.value }))} className={`${inputCls} bg-white`}>
                <option value="">{t.choose}</option>
                {WINGS.map((w) => (
                  <option key={w} value={w}>{w} {t.wing}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label htmlFor="pin" className="text-sm font-medium text-slate-700">{t.pin}</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={form.pin}
              onChange={(e) => setForm((f) => ({ ...f, pin: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
              className={`${inputCls} tracking-[0.5em]`}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="captcha" className="text-sm font-medium text-slate-700">{t.captcha}</label>
            <div className="flex items-center gap-2">
              <span
                aria-label="Captcha image"
                className="relative flex shrink-0 select-none items-center rounded-md px-2 py-1.5 font-mono text-lg font-bold italic"
                style={{ background: "repeating-linear-gradient(45deg,#e2e8f0 0 4px,#cbd5e1 4px 7px)" }}
              >
                {cap
                  ? cap.map((x, i) => (
                      <span key={i} className="inline-block px-px" style={{ transform: `rotate(${x.rot}deg) translateY(${x.dy}px)`, color: x.color }}>
                        {x.c}
                      </span>
                    ))
                  : "……"}
                <span className="pointer-events-none absolute inset-x-1 top-1/2 h-0.5 -rotate-6 bg-slate-500/70" />
              </span>
              <button type="button" onClick={refresh} aria-label="Naya captcha" className="shrink-0 rounded-md border border-slate-300 px-3 py-2.5 text-slate-600 hover:bg-slate-50">↻</button>
              <input id="captcha" maxLength={6} autoComplete="off" value={form.captcha} onChange={set("captcha")} className={`${inputCls} min-w-0`} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-md bg-blue-600 py-2.5 font-medium text-white hover:bg-blue-700">{t.login}</button>
          {msg && <p className={`text-center text-sm ${error ? "text-red-600" : "text-slate-600"}`}>{new Map(Object.entries(t)).get(msg) ?? msg}</p>}
        </form>
        <p className="border-t px-6 py-3 text-center text-xs text-slate-500">{t.footer}</p>
      </div>
    </div>
  );
}
