import { useEffect, useState } from 'react';
import { AlertTriangle, Save } from 'lucide-react';
import { useToast } from './Toast';
import { getAdminSettings, updateSettings, getEnquiryReplyStatus } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

// Same list and order as the enquiry form and backend/config/enquiry.php.
export const CLASSES = ['Nursery', 'KG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const KEYS = ['admission_autoreply_enabled', 'admission_open_classes', 'admission_open_message', 'admission_closed_message', 'registration_session'];

// "Nursery to Class 5 and Class 9", matching enquiry_describe_classes() on the server.
export function describeClasses(open) {
  if (!open.length) return 'no classes at the moment';
  const parts = [];
  let run = [];
  const flush = () => { if (run.length >= 3) parts.push(`${run[0]} to ${run[run.length - 1]}`); else parts.push(...run); run = []; };
  let prev = -2;
  for (const c of open) {
    const i = CLASSES.indexOf(c);
    if (i !== prev + 1) flush();
    run.push(c); prev = i;
  }
  flush();
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

function Switch({ checked, onChange, label, small }) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={`relative shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-500 after:absolute after:left-0.5 after:top-0.5 after:rounded-full after:bg-white after:shadow after:transition ${small ? 'h-5 w-9 after:h-4 after:w-4 peer-checked:after:translate-x-4' : 'h-6 w-11 after:h-5 after:w-5 peer-checked:after:translate-x-5'}`} />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}

const PLACEHOLDERS = [
  ['{student}', 'student name'], ['{parent}', 'parent name'], ['{class}', 'class asked for'],
  ['{open_classes}', 'classes now open, e.g. "Nursery to Class 5"'], ['{session}', 'session from Online Registration → Fee & Session'],
];

// Admin -> Admission -> Admission Enquiry -> Auto-reply: which classes are open, and the WhatsApp reply for each case.
export default function EnquiryReplySettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [configured, setConfigured] = useState(true);
  const [busy, setBusy] = useState(false);
  const [range, setRange] = useState({ from: 'Nursery', to: 'Class 5' });
  const [sample, setSample] = useState('Class 3');

  useEffect(() => {
    getAdminSettings()
      .then((s) => setForm(Object.fromEntries(KEYS.map((k) => [k, s[k] ?? '']))))
      .catch((e) => toast.error(errorMessage(e, 'Failed to load settings')));
    getEnquiryReplyStatus().then((r) => setConfigured(r.configured)).catch(() => {});
  }, [toast]);

  if (!form) return <p className="text-slate-500">Loading…</p>;

  const open = CLASSES.filter((c) => form.admission_open_classes.split(',').map((x) => x.trim()).includes(c));
  const setOpen = (list) => setForm({ ...form, admission_open_classes: CLASSES.filter((c) => list.includes(c)).join(',') });
  const toggleClass = (c, on) => setOpen(on ? [...open, c] : open.filter((x) => x !== c));
  const applyRange = (only) => {
    const a = CLASSES.indexOf(range.from), b = CLASSES.indexOf(range.to);
    const span = CLASSES.slice(Math.min(a, b), Math.max(a, b) + 1);
    setOpen(only ? span : [...new Set([...open, ...span])]);
  };
  const set = (k, v) => setForm({ ...form, [k]: v });

  const preview = (type) => (form[`admission_${type}_message`] || '')
    .replaceAll('{student}', 'Aarav Sharma').replaceAll('{parent}', 'Rohit Sharma').replaceAll('{class}', sample)
    .replaceAll('{open_classes}', describeClasses(open)).replaceAll('{session}', form.registration_session || '');
  const sampleType = open.includes(sample) ? 'open' : 'closed';

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { registration_session, ...body } = form; // session is edited on the Online Registration page
    try { await updateSettings(body); toast.success('Auto-reply settings saved'); }
    catch (err) { toast.error(errorMessage(err, 'Failed to save')); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      {!configured && (
        <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>WhatsApp is not connected on the server yet, so replies will be saved as “not configured” instead of being sent. Your web developer needs to add <b>WHATSAPP_TOKEN</b>, <b>WHATSAPP_PHONE_ID</b> and <b>WHATSAPP_ENQUIRY_TEMPLATE</b> to the server settings. You can still set everything up here.</p>
        </div>
      )}

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <Switch checked={form.admission_autoreply_enabled === 'true'} onChange={(on) => set('admission_autoreply_enabled', on ? 'true' : 'false')}
          label="Send an automatic WhatsApp reply when a parent submits an enquiry" />
        <p className="mt-2 text-xs text-slate-500">The reply goes to the mobile number on the enquiry form. Parents of an open class get the “admission open” message; everyone else gets the “admission closed” message.</p>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold">Classes taking admission</h3>
          <p className="text-sm text-slate-500">Open now: <b className="text-navy-900">{describeClasses(open)}</b></p>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-2 rounded-lg bg-slate-50 p-3">
          <div>
            <label className="label" htmlFor="range-from">From</label>
            <select id="range-from" className="field !w-36" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div>
            <label className="label" htmlFor="range-to">To</label>
            <select id="range-to" className="field !w-36" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <button type="button" className="btn-gold" onClick={() => applyRange(true)}>Open only these</button>
          <button type="button" className="btn-ghost" onClick={() => applyRange(false)}>Also open these</button>
          <span className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
          <button type="button" className="btn-ghost" onClick={() => setOpen(CLASSES)}>All open</button>
          <button type="button" className="btn-ghost" onClick={() => setOpen([])}>All closed</button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {CLASSES.map((c) => {
            const on = open.includes(c);
            return (
              <div key={c} className={`flex items-center justify-between rounded-lg border px-3 py-2 ${on ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200'}`}>
                <Switch small checked={on} onChange={(v) => toggleClass(c, v)} label={c} />
                <span className={`text-xs font-medium ${on ? 'text-emerald-700' : 'text-slate-400'}`}>{on ? 'Open' : 'Closed'}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">
        {['open', 'closed'].map((type) => (
          <div key={type}>
            <label className="label" htmlFor={`msg-${type}`}>{type === 'open' ? 'Message when admission is OPEN for the class' : 'Message when admission is CLOSED for the class'}</label>
            <textarea id={`msg-${type}`} rows={5} className="field" value={form[`admission_${type}_message`]} onChange={(e) => set(`admission_${type}_message`, e.target.value)} />
          </div>
        ))}
        <div className="text-xs text-slate-500 md:col-span-2">
          <p className="mb-1 font-medium text-slate-600">You can use these words in the messages; they are filled in for each parent:</p>
          <ul className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">
            {PLACEHOLDERS.map(([k, v]) => <li key={k}><code className="rounded bg-slate-100 px-1 text-navy-900">{k}</code> {v}</li>)}
          </ul>
          <p className="mt-1">WhatsApp sends the message as one paragraph (line breaks become spaces).</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4 md:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium">Preview for an enquiry for</span>
            <select className="field !w-36 !py-1" value={sample} onChange={(e) => setSample(e.target.value)} aria-label="Preview class">{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${sampleType === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{sampleType === 'open' ? 'Admission open' : 'Admission closed'}</span>
          </div>
          <p className="mt-3 max-w-xl rounded-2xl rounded-tl-sm bg-[#dcf8c6] px-4 py-3 text-sm text-slate-800 shadow-sm">{preview(sampleType).replace(/\s+/g, ' ').trim() || <i className="text-slate-500">(empty message: nothing will be sent)</i>}</p>
        </div>
      </section>

      <button className="btn-gold" disabled={busy}><Save size={16} /> {busy ? 'Saving…' : 'Save auto-reply settings'}</button>
    </form>
  );
}
