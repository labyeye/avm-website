import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, RefreshCw } from 'lucide-react';
import { getCaptcha, createRegistration, verifyRegistration } from '../../api/public';
import { errorMessage } from '../../api/axiosInstance';
import useSettings from '../../api/useSettings';

const CLASSES = ['Nursery', 'KG', ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)];
const OCCUPATIONS = ['Government Service', 'Private Service', 'Business', 'Self Employed', 'Professional (Doctor / Engineer / Lawyer etc.)', 'Farmer', 'Teacher', 'Homemaker', 'Retired', 'Other'];
const EMPTY = {
  class_name: '', student_name: '', dob: '', gender: '', caste: '', religion: '',
  father_name: '', mother_name: '', father_qualification: '', mother_qualification: '',
  father_occupation: '', mother_occupation: '', father_occupation_details: '', mother_occupation_details: '', father_income: '', mother_income: '',
  mobile: '', contact_number: '', email: '', present_address: '', permanent_address: '', siblings: '', stays_with: '', captcha: '',
};

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = resolve;
  s.onerror = () => reject(new Error('Could not load the payment window. Check your internet connection and try again.'));
  document.body.appendChild(s);
});

const Section = ({ title, children }) => (
  <fieldset className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
    <legend className="px-2 text-lg font-bold">{title}</legend>
    <div className="mt-2 grid gap-4 md:grid-cols-2">{children}</div>
  </fieldset>
);
const Field = ({ label, wide, hint, children }) => (
  <label className={`block text-sm font-medium ${wide ? 'md:col-span-2' : ''}`}>
    <span className="mb-1 block">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs font-normal opacity-70">{hint}</span>}
  </label>
);

// Online registration: form -> (Razorpay payment when a fee is set) -> acknowledgement page.
export default function RegistrationForm() {
  const navigate = useNavigate();
  const settings = useSettings();
  const fee = Number(settings.registration_fee) || 0;
  const session = settings.registration_session || '2026-2027';
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [same, setSame] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null); // order opened but not paid yet

  const newCaptcha = () => { setForm((f) => ({ ...f, captcha: '' })); getCaptcha().then(setCaptcha).catch(() => setCaptcha(null)); };
  useEffect(newCaptcha, []); // eslint-disable-line
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value, ...(same && k === 'present_address' ? { permanent_address: e.target.value } : {}) }));
  const bind = (k) => ({ className: 'field', value: form[k], onChange: set(k) });
  const select = (k, options, placeholder) => (
    <select required {...bind(k)}><option value="" disabled>{placeholder}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
  );

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) return setPhoto(null), setPreview('');
    if (!['image/jpeg', 'image/png'].includes(file.type)) { e.target.value = ''; return setError('Photo must be a JPG or PNG image.'); }
    if (file.size > 5 * 1024 * 1024) { e.target.value = ''; return setError('Photo must be 5 MB or smaller.'); }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const openPayment = async (order) => {
    await loadRazorpay();
    return new Promise((resolve, reject) => {
      const rz = new window.Razorpay({
        key: order.key_id, amount: order.amount, currency: 'INR', order_id: order.order_id,
        name: 'Adarsh Vidya Mandir', description: `Registration fee ${order.registration_no}`,
        prefill: { name: form.father_name, email: form.email, contact: form.mobile },
        theme: { color: '#0f2347' },
        handler: resolve,
        modal: { ondismiss: () => reject(new Error('Payment was not completed. Your details are saved: press "Pay now" to try again.')) },
      });
      rz.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed. Please try again.')));
      rz.open();
    });
  };

  const pay = async (order) => {
    setBusy(true);
    setError('');
    try {
      const paid = await openPayment(order);
      const done = await verifyRegistration(paid);
      navigate(`/registration/acknowledgement/${done.ack_token}`);
    } catch (err) {
      setPending(order);
      setError(err.response ? errorMessage(err, 'Could not confirm the payment') : err.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    body.append('captcha_id', captcha?.id || '');
    if (photo) body.append('photo', photo);
    try {
      const r = await createRegistration(body);
      if (r.paid) return navigate(`/registration/acknowledgement/${r.ack_token}`);
      setBusy(false);
      await pay(r);
    } catch (err) {
      setError(errorMessage(err, 'Could not submit the form'));
      newCaptcha(); // each captcha works once
      setBusy(false);
    }
  };

  const money = new Intl.NumberFormat('en-IN').format(fee);

  return (
    <form onSubmit={submit} className="mx-auto max-w-5xl space-y-6">
      <p className="text-sm">Please fill in all required details carefully before submitting. Fields marked * are required.</p>

      <Section title="Student details">
        <Field label="Branch"><input className="field" value="Adarsh Vidya Mandir" readOnly /></Field>
        <Field label="Session"><input className="field" value={session} readOnly /></Field>
        <Field label="Class *">{select('class_name', CLASSES, 'Select class')}</Field>
        <Field label="Name of the student *"><input required maxLength={150} {...bind('student_name')} /></Field>
        <Field label="Date of birth *"><input type="date" required max={new Date().toISOString().slice(0, 10)} {...bind('dob')} /></Field>
        <Field label="Gender *">{select('gender', ['Male', 'Female', 'Other'], 'Select')}</Field>
        <Field label="Caste *">{select('caste', ['General', 'OBC', 'EBC', 'SC', 'ST', 'Other'], 'Select')}</Field>
        <Field label="Religion *">{select('religion', ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'], 'Select')}</Field>
        <Field label="Student's photo" wide hint="JPG or PNG, up to 5 MB.">
          <div className="flex items-center gap-4">
            <span className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-400 bg-slate-50 text-slate-400">
              {preview ? <img src={preview} alt="Preview" className="h-full w-full object-cover" /> : <Camera />}
            </span>
            <input type="file" accept="image/jpeg,image/png" onChange={pickPhoto} className="text-sm" />
          </div>
        </Field>
      </Section>

      <Section title="Parents' details">
        <Field label="Father's name *"><input required maxLength={150} {...bind('father_name')} /></Field>
        <Field label="Mother's name *"><input required maxLength={150} {...bind('mother_name')} /></Field>
        <Field label="Father's qualification *"><input required maxLength={150} {...bind('father_qualification')} /></Field>
        <Field label="Mother's qualification *"><input required maxLength={150} {...bind('mother_qualification')} /></Field>
        <Field label="Father's occupation *">{select('father_occupation', OCCUPATIONS, "Select father's occupation")}</Field>
        <Field label="Mother's occupation *">{select('mother_occupation', OCCUPATIONS, "Select mother's occupation")}</Field>
        <Field label="Father's occupation details" hint="Organization / department / designation etc."><input maxLength={300} {...bind('father_occupation_details')} /></Field>
        <Field label="Mother's occupation details" hint="Organization / department / designation etc."><input maxLength={300} {...bind('mother_occupation_details')} /></Field>
        <Field label="Father's income (Rs.)"><input inputMode="numeric" pattern="[0-9]{1,12}" title="Numbers only" placeholder="Monthly income" {...bind('father_income')} /></Field>
        <Field label="Mother's income (Rs.)"><input inputMode="numeric" pattern="[0-9]{1,12}" title="Numbers only" placeholder="Monthly income" {...bind('mother_income')} /></Field>
      </Section>

      <Section title="Contact & address">
        <Field label="Mobile number *"><input type="tel" required inputMode="numeric" pattern="[6-9][0-9]{9}" title="Enter a 10 digit mobile number" placeholder="10 digit mobile no." {...bind('mobile')} /></Field>
        <Field label="Contact number"><input type="tel" placeholder="Additional contact no." {...bind('contact_number')} /></Field>
        <Field label="Email *" wide><input type="email" required maxLength={150} {...bind('email')} /></Field>
        <Field label="Present address *" wide><textarea required rows={3} maxLength={1000} {...bind('present_address')} /></Field>
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" checked={same} onChange={(e) => { setSame(e.target.checked); if (e.target.checked) setForm((f) => ({ ...f, permanent_address: f.present_address })); }} />
          Permanent address is the same as present address
        </label>
        <Field label="Permanent address *" wide><textarea required rows={3} maxLength={1000} disabled={same} {...bind('permanent_address')} /></Field>
        <Field label="Siblings studying in our school" wide hint="Mention their names and classes."><input maxLength={500} {...bind('siblings')} /></Field>
        <Field label="With whom will the child stay while studying in school *">{select('stays_with', ['Both parents', 'Father', 'Mother', 'Guardian / relatives', 'Hostel'], 'Select')}</Field>
      </Section>

      <Section title="Security check">
        <div className="flex items-center gap-2 md:col-span-2">
          <div className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-2">
            {captcha ? <img src={captcha.image} alt="Captcha code" className="h-10" /> : <span className="py-2 text-sm text-slate-500">Not loaded</span>}
            <button type="button" onClick={newCaptcha} aria-label="Get a new captcha" className="p-1 text-slate-600"><RefreshCw size={18} /></button>
          </div>
          <input required aria-label="Enter captcha" placeholder="Enter captcha *" autoComplete="off" maxLength={6} value={form.captcha} onChange={set('captcha')} className="field max-w-xs" />
        </div>
      </Section>

      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        {pending ? (
          <button type="button" className="btn-gold !px-8 !py-3 text-base" disabled={busy} onClick={() => pay(pending)}>Pay now ₹{money}</button>
        ) : (
          <button className="btn-gold !px-8 !py-3 text-base" disabled={busy}>{busy ? 'Please wait…' : fee > 0 ? `Pay ₹${money} & submit` : 'Submit registration'}</button>
        )}
        {fee > 0 && <span className="text-sm">Registration fee ₹{money}, paid securely through Razorpay. The acknowledgement is also sent to your WhatsApp number.</span>}
      </div>
    </form>
  );
}
