import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getCaptcha, submitAdmission } from '../../api/public';
import { errorMessage } from '../../api/axiosInstance';
import { useToast } from '../admin/Toast';
import { asset, withFallback } from '../../api/assets';

const CLASSES = ['Nursery', 'KG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const EMPTY = { student_name: '', parent_name: '', email: '', code: '+91', mobile: '', dob: '', class_applied: '', captcha: '', consent: false };
const CODES = ['+91', '+977', '+971', '+966', '+974', '+44', '+1'];
const input = 'field !py-2.5';

export default function AdmissionForm({ heading, subheading, showHeading = true }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const newCaptcha = () => {
    setForm((f) => ({ ...f, captcha: '' }));
    getCaptcha().then(setCaptcha).catch(() => setCaptcha(null));
  };
  useEffect(newCaptcha, []); // eslint-disable-line

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { code, mobile, ...rest } = form;
    try {
      await submitAdmission({ ...rest, phone: `${code} ${mobile}`, captcha_id: captcha?.id });
      toast.success('Thank you! Your enquiry has been submitted.');
      setForm(EMPTY);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not submit the form'));
    } finally {
      newCaptcha(); // each captcha works only once
      setBusy(false);
    }
  };

  const text = (k, label, type = 'text') => (
    <input type={type} required maxLength={150} aria-label={label} placeholder={`${label} *`} value={form[k]} onChange={set(k)} className={input} />
  );
  const select = (k, label, options, onChange = set(k)) => (
    <select required aria-label={label} value={form[k]} onChange={onChange} className={input}>
      <option value="" disabled>{label} *</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <section id="admissions" className="section scroll-mt-20 bg-navy-700">
      {showHeading && (
        <>
          <h2 className="text-center text-3xl font-medium">{heading || 'Admission Enquiry'}</h2>
          <p className="mb-8 mt-1 text-center text-white/90">{subheading || "Begin Your Child's Journey to Excellence"}</p>
        </>
      )}
      <div className="mx-auto grid max-w-5xl gap-6 rounded-2xl bg-white/15 p-6 transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/30 md:grid-cols-2">
        <img
          src={asset('admission-form-bg.jpg')}
          onError={withFallback(600, 500, 'AVM Students', '16346b')}
          alt="AVM students"
          className="h-64 w-full rounded-xl object-cover md:h-full md:min-h-0"
        />
        <form onSubmit={submit}>
          <h3 className="mb-3 text-lg">Enter Details</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">{text('student_name', "Enter Student's Name")}</div>
            <div className="sm:col-span-2">{text('parent_name', "Enter Parent's Name")}</div>
            <div className="sm:col-span-2">{text('email', "Enter Parent's Email Address", 'email')}</div>
            <div className="flex gap-2 sm:col-span-2">
              <select aria-label="Country code" value={form.code} onChange={set('code')} className={`${input} !w-24 shrink-0`}>
                {CODES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input type="tel" required inputMode="numeric" aria-label="Parent's mobile number" placeholder="Enter Parent's Mobile Number *"
                pattern={form.code === '+91' ? '[6-9][0-9]{9}' : '[0-9]{7,12}'} title={form.code === '+91' ? 'Enter a 10 digit mobile number' : 'Enter digits only'}
                value={form.mobile} onChange={set('mobile')} className={input} />
            </div>
            <div className="sm:col-span-2">{select('class_applied', 'Select Grade', CLASSES)}</div>
            <label className="block text-xs font-semibold text-white sm:col-span-2">
              Student's Date of Birth *
              <input type="date" required value={form.dob} onChange={set('dob')} max={new Date().toISOString().slice(0, 10)} className={`${input} mt-1 font-normal`} />
            </label>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2">
              {captcha ? <img src={captcha.image} alt="Captcha code" className="h-10" /> : <span className="py-2.5 text-sm text-slate-500">Captcha not loaded</span>}
              <button type="button" onClick={newCaptcha} aria-label="Get a new captcha" className="p-1 text-slate-600 hover:text-navy-950"><RefreshCw size={18} /></button>
            </div>
            <input required aria-label="Enter captcha" placeholder="Enter Captcha *" autoComplete="off" maxLength={6} value={form.captcha} onChange={set('captcha')} className={input} />
          </div>
          <label className="mt-4 flex items-start gap-2 text-sm text-white">
            <input type="checkbox" required checked={form.consent} onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))} className="mt-1" />
            <span>I agree to receive information regarding my submitted enquiry from <b>Adarsh Vidya Mandir</b> *</span>
          </label>
          <button disabled={busy} className="mx-auto mt-5 block w-full max-w-xs rounded-full bg-navy-950 py-3 text-sm font-bold tracking-wide transition hover:bg-black disabled:opacity-60">
            {busy ? 'SUBMITTING…' : 'SUBMIT'}
          </button>
        </form>
      </div>
    </section>
  );
}
