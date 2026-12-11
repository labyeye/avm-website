import { useEffect, useState } from 'react';
import { BadgeCheck, CheckCircle2, Download, RefreshCw } from 'lucide-react';
import SiteLayout from '../../components/public/SiteLayout';
import { getCaptcha, applyTc, lookupTc } from '../../api/public';
import { errorMessage } from '../../api/axiosInstance';

const TABS = [['apply', 'Apply for TC'], ['status', 'Check Status'], ['verify', 'Verify Certificate']];
const CLASSES = ['Nursery', 'KG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const STATUS = {
  pending: ['Pending', 'bg-amber-100 text-amber-800'],
  processing: ['Under process', 'bg-blue-100 text-blue-800'],
  approved: ['Approved', 'bg-teal-100 text-teal-800'],
  issued: ['Issued', 'bg-emerald-100 text-emerald-800'],
  rejected: ['Rejected', 'bg-red-100 text-red-800'],
};
const today = () => new Date().toISOString().slice(0, 10);

const Field = ({ label, wide, children }) => (
  <label className={`block text-sm font-medium ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="mb-1 block">{label}</span>
    {children}
  </label>
);

// Captcha state + its input row. Call refresh() after every submit: each code works once.
function useCaptcha() {
  const [captcha, setCaptcha] = useState(null);
  const [value, setValue] = useState('');
  const refresh = () => {
    setValue('');
    getCaptcha().then(setCaptcha).catch(() => setCaptcha(null));
  };
  useEffect(refresh, []); // eslint-disable-line
  const input = (
    <div className="flex gap-2 sm:col-span-2">
      <div className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-2">
        {captcha ? <img src={captcha.image} alt="Captcha code" className="h-10" /> : <span className="text-sm text-slate-500">Not loaded</span>}
        <button type="button" onClick={refresh} aria-label="Get a new captcha" className="p-1 text-slate-600"><RefreshCw size={18} /></button>
      </div>
      <input required aria-label="Enter captcha" placeholder="Enter captcha *" autoComplete="off" maxLength={6} value={value} onChange={(e) => setValue(e.target.value)} className="field" />
    </div>
  );
  return { input, refresh, body: { captcha: value, captcha_id: captcha?.id } };
}

function Apply() {
  const empty = { student_name: '', parent_name: '', admission_no: '', class_name: '', dob: '', phone: '', email: '', reason: '' };
  const [form, setForm] = useState(empty);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();
  const bind = (k) => ({ className: 'field', value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await applyTc({ ...form, ...captcha.body });
      setDone(r.application_no);
      setForm(empty);
    } catch (err) {
      setError(errorMessage(err, 'Could not submit the application'));
    } finally {
      captcha.refresh();
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
        <h2 className="mt-3 text-xl font-bold">Application submitted</h2>
        <p className="mt-2">Your application number is</p>
        <p className="mt-1 select-all text-3xl font-bold tracking-wider text-gold-400">{done}</p>
        <p className="mt-3 text-sm text-white/80">Please note it down. You will need it, with the date of birth, to check the status.</p>
        <button className="btn-ghost mt-5" onClick={() => setDone('')}>Submit another application</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Student's name *"><input required maxLength={150} {...bind('student_name')} /></Field>
      <Field label="Father's / Mother's name *"><input required maxLength={150} {...bind('parent_name')} /></Field>
      <Field label="Admission number *"><input required maxLength={50} {...bind('admission_no')} /></Field>
      <Field label="Present class *">
        <select required {...bind('class_name')}><option value="" disabled>Select class</option>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select>
      </Field>
      <Field label="Student's date of birth *"><input type="date" required max={today()} {...bind('dob')} /></Field>
      <Field label="Mobile number *"><input type="tel" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10 digit mobile number" {...bind('phone')} /></Field>
      <Field label="Email (optional)" wide><input type="email" maxLength={150} {...bind('email')} /></Field>
      <Field label="Reason for leaving *" wide><textarea required rows={3} maxLength={500} {...bind('reason')} /></Field>
      {captcha.input}
      {error && <p role="alert" className="text-sm font-medium text-red-600 sm:col-span-2">{error}</p>}
      <button className="btn-gold justify-self-start sm:col-span-2" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
    </form>
  );
}

const Details = ({ rows }) => (
  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
    {rows.filter(([, v]) => v).map(([k, v]) => (
      <div key={k}><dt className="text-xs uppercase tracking-wide text-white/60">{k}</dt><dd className="font-semibold">{v}</dd></div>
    ))}
  </dl>
);

// Both lookups are "number + date of birth"; only the result differs.
function Lookup({ mode }) {
  const verify = mode === 'verify';
  const [number, setNumber] = useState('');
  const [dob, setDob] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      setResult(await lookupTc({ mode, number: number.trim(), dob, ...captcha.body }));
    } catch (err) {
      setError(errorMessage(err, 'Could not check right now'));
    } finally {
      captcha.refresh();
      setBusy(false);
    }
  };

  return (
    <>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label={verify ? 'TC number *' : 'Application number *'}>
          <input required className="field" placeholder={verify ? 'As printed on the certificate' : 'TCA-XXXXXXXX'} value={number} onChange={(e) => setNumber(e.target.value)} />
        </Field>
        <Field label="Student's date of birth *"><input type="date" required max={today()} className="field" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
        {captcha.input}
        <button className="btn-gold justify-self-start sm:col-span-2" disabled={busy}>{busy ? 'Checking…' : verify ? 'Verify' : 'Check status'}</button>
      </form>
      {error && <p role="alert" className="mt-5 font-medium text-red-600">{error}</p>}
      {result && verify && (
        <div role="status" className="mt-6 rounded-xl border-2 border-emerald-500 p-5">
          <p className="flex items-center gap-2 text-lg font-bold text-emerald-600"><BadgeCheck /> Genuine certificate issued by Adarsh Vidya Mandir</p>
          <Details rows={[['TC number', result.tc_number], ['Issue date', result.issue_date], ['Student', result.student_name], ['Parent', result.parent_name], ['Class', result.class_name], ['Admission number', result.admission_no]]} />
        </div>
      )}
      {result && !verify && (
        <div role="status" className="mt-6 rounded-xl bg-white/10 p-5">
          <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${STATUS[result.status][1]}`}>{STATUS[result.status][0]}</span>
          <Details rows={[['Application number', result.application_no], ['Student', result.student_name], ['Class', result.class_name], ['Applied on', result.submitted_at?.slice(0, 10)], ['Last updated', result.updated_at?.slice(0, 10)], ['TC number', result.tc_number], ['Issue date', result.issue_date]]} />
          {result.remarks && <p className="mt-4 text-sm"><b>Message from school:</b> {result.remarks}</p>}
          {result.file_url && <a href={result.file_url} target="_blank" rel="noopener noreferrer" className="btn-gold mt-4"><Download size={16} /> Download certificate</a>}
        </div>
      )}
    </>
  );
}

export default function TransferCertificate() {
  const [tab, setTab] = useState('apply');
  useEffect(() => { document.title = 'Transfer Certificate | Adarsh Vidya Mandir'; }, []);
  return (
    <SiteLayout>
      <section className="bg-navy-900 px-4 pb-6 pt-10 text-center">
        <h1 className="text-3xl font-bold md:text-5xl">Transfer Certificate</h1>
        <p className="mt-2 text-white/90">Apply, track your application, or verify a certificate</p>
      </section>
      <div className="section bg-navy-700">
        <div className="mx-auto max-w-2xl">
          <div role="tablist" className="mb-6 flex flex-wrap justify-center gap-2">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${tab === id ? 'bg-gold-500 text-navy-950' : 'bg-white/10'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-white/10 p-5 md:p-7">
            {tab === 'apply' ? <Apply /> : <Lookup key={tab} mode={tab} />}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
