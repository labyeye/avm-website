import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Printer } from 'lucide-react';
import { getAcknowledgement } from '../../api/public';
import { fmtDate } from './Events';

const Row = ({ label, value }) => value ? (
  <div className="flex justify-between gap-4 border-b border-slate-200 py-2 text-sm"><dt className="text-slate-500">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
) : null;

// Printable acknowledgement (use "Print / Save as PDF"). Deliberately has no site menu so it prints cleanly.
export default function RegistrationAck() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    document.title = 'Registration Acknowledgement | Adarsh Vidya Mandir';
    getAcknowledgement(token).then(setData).catch(() => setFailed(true));
  }, [token]);

  if (!data) return <p className="p-10 text-center text-slate-600">{failed ? 'Acknowledgement not found. Please check the link.' : 'Loading…'}</p>;
  const paid = data.payment_status === 'paid';
  const share = `https://wa.me/?text=${encodeURIComponent(`Registration acknowledgement for ${data.student_name} (${data.registration_no}), Adarsh Vidya Mandir: ${window.location.href}`)}`;

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-800 print:bg-white print:p-0">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-lg print:max-w-none print:rounded-none print:shadow-none md:p-10">
        <div className="border-b-2 border-slate-800 pb-4 text-center">
          <h1 className="text-2xl font-bold">Adarsh Vidya Mandir</h1>
          <p className="text-sm text-slate-600">Sikanderpur, Gaushala Campus, Muzaffarpur, Bihar</p>
          <p className="mt-2 text-lg font-semibold">Registration Acknowledgement</p>
        </div>
        <div className="my-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 className="shrink-0" />
          <p className="text-sm font-medium">Registration received{paid ? ' and payment confirmed' : ''}. Please keep this acknowledgement.</p>
        </div>
        <dl>
          <Row label="Registration number" value={data.registration_no} />
          <Row label="Session" value={data.session} />
          <Row label="Student name" value={data.student_name} />
          <Row label="Class" value={data.class_name} />
          <Row label="Date of birth" value={fmtDate(data.dob)} />
          <Row label="Gender" value={data.gender} />
          <Row label="Father's name" value={data.father_name} />
          <Row label="Mother's name" value={data.mother_name} />
          <Row label="Mobile" value={data.mobile} />
          <Row label="Email" value={data.email} />
          <Row label="Registered on" value={fmtDate(data.submitted_at)} />
          {paid && <Row label="Registration fee paid" value={`₹ ${Number(data.amount).toLocaleString('en-IN')}`} />}
          {paid && <Row label="Payment reference" value={data.razorpay_payment_id} />}
        </dl>
        <p className="mt-6 text-xs text-slate-500">This is a system generated acknowledgement and does not guarantee admission. The school will contact you with the next steps.</p>
        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button onClick={() => window.print()} className="btn-gold !px-5 !py-2.5"><Printer size={16} /> Print / Save as PDF</button>
          <a href={share} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-5 !py-2.5"><MessageCircle size={16} /> Share on WhatsApp</a>
          <Link to="/" className="btn-ghost !px-5 !py-2.5">Back to website</Link>
        </div>
      </div>
    </div>
  );
}
