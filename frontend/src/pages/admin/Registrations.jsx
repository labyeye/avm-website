import { useEffect, useState } from 'react';
import { Download, Eye, MessageCircle, Trash2 } from 'lucide-react';
import { PageShell } from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import { useToast } from '../../components/admin/Toast';
import { registrationsApi } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

const PAY = {
  paid: ['Paid', 'bg-emerald-100 text-emerald-700'],
  not_required: ['No fee', 'bg-slate-200 text-slate-600'],
  pending: ['Payment pending', 'bg-amber-100 text-amber-700'],
  failed: ['Failed', 'bg-red-100 text-red-700'],
};
const WA = { sent: ['Sent', 'text-emerald-700'], failed: ['Failed', 'text-red-600'], not_configured: ['Not set up', 'text-slate-500'], '': ['–', 'text-slate-400'] };

const FIELDS = [
  ['Registration no.', 'registration_no'], ['Session', 'session'], ['Class', 'class_name'], ['Student', 'student_name'], ['Date of birth', 'dob'], ['Gender', 'gender'],
  ['Caste', 'caste'], ['Religion', 'religion'], ["Father's name", 'father_name'], ["Mother's name", 'mother_name'],
  ["Father's qualification", 'father_qualification'], ["Mother's qualification", 'mother_qualification'],
  ["Father's occupation", 'father_occupation'], ["Mother's occupation", 'mother_occupation'],
  ["Father's occupation details", 'father_occupation_details'], ["Mother's occupation details", 'mother_occupation_details'],
  ["Father's income", 'father_income'], ["Mother's income", 'mother_income'], ['Mobile', 'mobile'], ['Contact number', 'contact_number'], ['Email', 'email'],
  ['Present address', 'present_address'], ['Permanent address', 'permanent_address'], ['Siblings in school', 'siblings'], ['Child will stay with', 'stays_with'],
  ['Amount (Rs.)', 'amount'], ['Razorpay payment id', 'razorpay_payment_id'], ['Paid at', 'paid_at'], ['Submitted at', 'submitted_at'],
];

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export default function Registrations({ embedded = false }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [view, setView] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => registrationsApi.list().then(setRows).catch((e) => toast.error(errorMessage(e, 'Failed to load registrations')));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const resend = async (r) => {
    setBusy(true);
    try {
      const res = await registrationsApi.resendWhatsapp(r.id);
      if (res.whatsapp_status === 'sent') toast.success('WhatsApp message sent');
      else toast.error(res.whatsapp_status === 'not_configured' ? 'WhatsApp is not set up on the server yet' : `WhatsApp failed: ${res.whatsapp_error}`);
      load();
    } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };

  const exportCsv = () => {
    const head = ['#', ...FIELDS.map(([l]) => l), 'Payment', 'WhatsApp'];
    const lines = rows.map((r, i) => [i + 1, ...FIELDS.map(([, k]) => r[k]), PAY[r.payment_status][0], WA[r.whatsapp_status]?.[0] ?? r.whatsapp_status].map(csvCell).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + [head.map(csvCell).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'registrations.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <PageShell embedded={embedded} title="Registrations">
      <DataTable
        rows={rows}
        searchKeys={['student_name', 'registration_no', 'father_name', 'mobile', 'class_name']}
        toolbar={<button className="btn-gold" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> Export CSV</button>}
        columns={[
          { key: 'registration_no', label: 'Reg. no.', render: (r) => r.registration_no || '–' },
          { key: 'student_name', label: 'Student' },
          { key: 'class_name', label: 'Class' },
          { key: 'father_name', label: "Father's name" },
          { key: 'mobile', label: 'Mobile' },
          { key: 'payment_status', label: 'Payment', render: (r) => <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${PAY[r.payment_status][1]}`}>{PAY[r.payment_status][0]}</span> },
          { key: 'whatsapp_status', label: 'WhatsApp', render: (r) => <span className={`text-xs font-medium ${(WA[r.whatsapp_status] || WA['']) [1]}`}>{(WA[r.whatsapp_status] || WA[''])[0]}</span> },
          { key: 'submitted_at', label: 'Submitted', render: (r) => String(r.submitted_at).slice(0, 10) },
        ]}
        actions={(r) => (
          <div className="flex gap-2">
            <button className="btn-ghost !px-2 !py-1" aria-label="View details" onClick={() => setView(r)}><Eye size={14} /></button>
            {['paid', 'not_required'].includes(r.payment_status) && (
              <button className="btn-ghost !px-2 !py-1" aria-label="Resend WhatsApp" title="Resend WhatsApp acknowledgement" disabled={busy} onClick={() => resend(r)}><MessageCircle size={14} /></button>
            )}
            <button className="btn-ghost !px-2 !py-1 text-red-600" aria-label="Delete" onClick={() => setDeleting(r)}><Trash2 size={14} /></button>
          </div>
        )}
      />

      <Modal open={!!view} title={view ? `${view.student_name} (${view.registration_no || 'unpaid'})` : ''} onClose={() => setView(null)} wide>
        {view && (
          <div className="flex flex-col gap-4 md:flex-row">
            {view.photo_url && <img src={view.photo_url} alt="" className="h-40 w-32 shrink-0 rounded-lg object-cover" />}
            <dl className="grid flex-1 gap-x-6 gap-y-2 text-sm md:grid-cols-2">
              {FIELDS.filter(([, k]) => view[k]).map(([label, k]) => (
                <div key={k} className={['present_address', 'permanent_address'].includes(k) ? 'md:col-span-2' : ''}><dt className="text-xs text-slate-500">{label}</dt><dd className="whitespace-pre-line font-medium">{view[k]}</dd></div>
              ))}
              {view.whatsapp_error && <div className="md:col-span-2"><dt className="text-xs text-slate-500">WhatsApp error</dt><dd className="text-red-600">{view.whatsapp_error}</dd></div>}
            </dl>
          </div>
        )}
      </Modal>

      <Modal open={!!deleting} title="Delete this registration?" onClose={() => setDeleting(null)}
        footer={<>
          <button className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</button>
          <button className="btn-danger" onClick={async () => { try { await registrationsApi.remove(deleting.id); toast.success('Deleted'); load(); } catch (e) { toast.error(errorMessage(e)); } setDeleting(null); }}>Delete</button>
        </>}>
        Delete the registration of <b>{deleting?.student_name}</b>?{deleting?.payment_status === 'paid' && ' This one is PAID: deleting it removes your record of the payment.'}
      </Modal>
    </PageShell>
  );
}
