import { useEffect, useState } from 'react';
import { Download, Trash2, Send } from 'lucide-react';
import { PageShell } from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import { useToast } from '../../components/admin/Toast';
import { getAdmissions, deleteAdmission, resendEnquiryWhatsapp } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

const WA_BADGE = {
  sent: ['Sent', 'bg-emerald-100 text-emerald-700'],
  failed: ['Failed', 'bg-rose-100 text-rose-700'],
  not_configured: ['Not set up', 'bg-amber-100 text-amber-700'],
};

const csvCell = (v) => {
  let s = String(v ?? '');
  // Neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export default function Admissions({ embedded = false }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(null);

  const resend = async (r) => {
    setSending(r.id);
    try {
      const res = await resendEnquiryWhatsapp(r.id);
      setRows((all) => all.map((x) => (x.id === r.id ? { ...x, ...res } : x)));
      if (res.whatsapp_status === 'sent') toast.success('WhatsApp reply sent');
      else toast.error(res.whatsapp_error || 'WhatsApp is not set up on the server');
    } catch (e) {
      toast.error(errorMessage(e, 'Could not send'));
    } finally {
      setSending(null);
    }
  };

  useEffect(() => {
    getAdmissions().then(setRows).catch((e) => toast.error(errorMessage(e, 'Failed to load admissions')));
  }, [toast]);

  const exportCsv = () => {
    const head = ['#', 'Student Name', 'Parent Name', 'Email', 'Phone', 'DOB', 'Class', 'Submitted At'];
    const lines = rows.map((r, i) => [i + 1, r.student_name, r.parent_name, r.email, r.phone, r.dob, r.class_applied, r.submitted_at].map(csvCell).join(','));
    const blob = new Blob(['﻿' + [head.map(csvCell).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'admissions.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteAdmission(target.id);
      setRows((r) => r.filter((x) => x.id !== target.id));
      toast.success('Admission deleted');
      setTarget(null);
    } catch (e) {
      toast.error(errorMessage(e, 'Delete failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell embedded={embedded} title="Admissions">
      <DataTable
        rows={rows}
        searchKeys={['student_name', 'class_applied']}
        toolbar={<button className="btn-gold" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> Export CSV</button>}
        columns={[
          { key: 'n', label: '#', render: (_, i) => i + 1 },
          { key: 'student_name', label: 'Student Name' },
          { key: 'parent_name', label: 'Parent Name' },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' },
          { key: 'class_applied', label: 'Class' },
          { key: 'dob', label: 'DOB' },
          { key: 'submitted_at', label: 'Submitted At' },
          { key: 'whatsapp_status', label: 'WhatsApp reply', render: (r) => {
            if (!r.whatsapp_status) return <span className="text-xs text-slate-400">–</span>;
            const [text, cls] = WA_BADGE[r.whatsapp_status] || [r.whatsapp_status, 'bg-slate-100 text-slate-600'];
            return (
              <span title={r.whatsapp_error || ''} className="flex flex-col items-start gap-0.5">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{text}</span>
                {r.reply_type && <span className="text-[11px] text-slate-500">{r.reply_type === 'open' ? 'Admission open' : 'Admission closed'}</span>}
              </span>
            );
          } },
        ]}
        actions={(row) => (
          <div className="flex items-center gap-3">
            <button className="text-emerald-600 hover:text-emerald-800 disabled:opacity-40" onClick={() => resend(row)} disabled={sending === row.id}
              title={row.whatsapp_status ? 'Send the WhatsApp reply again' : 'Send the WhatsApp reply'} aria-label="Send WhatsApp reply"><Send size={16} /></button>
            <button className="text-red-600 hover:text-red-800" onClick={() => setTarget(row)} aria-label="Delete"><Trash2 size={16} /></button>
          </div>
        )}
      />
      <Modal
        open={!!target}
        title="Delete admission?"
        onClose={() => setTarget(null)}
        footer={<>
          <button className="btn-ghost" onClick={() => setTarget(null)}>Cancel</button>
          <button className="btn-danger" onClick={confirmDelete} disabled={busy}>Delete</button>
        </>}
      >
        This will permanently delete the enquiry from <b>{target?.student_name}</b>.
      </Modal>
    </PageShell>
  );
}
