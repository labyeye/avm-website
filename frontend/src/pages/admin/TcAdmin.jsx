import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import FileUpload from '../../components/admin/FileUpload';
import { useToast } from '../../components/admin/Toast';
import { tcApi } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

const STATUS = {
  pending: ['Pending', 'bg-amber-100 text-amber-700'],
  processing: ['Under process', 'bg-blue-100 text-blue-700'],
  approved: ['Approved', 'bg-teal-100 text-teal-700'],
  issued: ['Issued', 'bg-emerald-100 text-emerald-700'],
  rejected: ['Rejected', 'bg-red-100 text-red-700'],
};
const BLANK = { student_name: '', parent_name: '', admission_no: '', class_name: '', dob: '', phone: '', email: '', reason: '', status: 'issued', remarks: '', tc_number: '', issue_date: '', file_url: '' };

export default function TcAdmin() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = () => tcApi.list().then(setRows).catch((e) => toast.error(errorMessage(e, 'Failed to load TC requests')));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    try {
      await (form.id ? tcApi.update(form.id, form) : tcApi.create(form));
      toast.success('Saved');
      setForm(null);
      load();
    } catch (err) { toast.error(errorMessage(err, 'Failed to save')); }
  };
  const edit = (r) => setForm(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ''])));

  const input = (k, label, props = {}) => (
    <div><label className="label">{label}</label><input className="field" value={form[k]} onChange={(e) => set(k, e.target.value)} {...props} /></div>
  );

  return (
    <AdminLayout title="Transfer Certificates">
      <div className="mb-4 flex flex-wrap gap-2">
        {[['all', 'All'], ...Object.entries(STATUS).map(([k, v]) => [k, v[0]])].map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${filter === k ? 'bg-navy-900 text-white' : 'bg-white text-slate-600'}`}>
            {label} ({k === 'all' ? rows.length : rows.filter((r) => r.status === k).length})
          </button>
        ))}
      </div>
      <DataTable
        rows={filter === 'all' ? rows : rows.filter((r) => r.status === filter)}
        searchKeys={['student_name', 'application_no', 'tc_number', 'admission_no', 'phone']}
        toolbar={<button className="btn-gold" onClick={() => setForm({ ...BLANK })}><Plus size={16} /> Add issued TC</button>}
        columns={[
          { key: 'application_no', label: 'Application No.' },
          { key: 'student_name', label: 'Student' },
          { key: 'class_name', label: 'Class' },
          { key: 'admission_no', label: 'Admission No.' },
          { key: 'phone', label: 'Phone' },
          { key: 'submitted_at', label: 'Applied on', render: (r) => String(r.submitted_at).slice(0, 10) },
          { key: 'tc_number', label: 'TC No.', render: (r) => r.tc_number || '–' },
          { key: 'status', label: 'Status', render: (r) => <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[r.status][1]}`}>{STATUS[r.status][0]}</span> },
        ]}
        actions={(r) => (
          <div className="flex gap-2">
            <button className="btn-ghost !px-3 !py-1" onClick={() => edit(r)}><Pencil size={14} /> Update</button>
            <button className="btn-ghost !px-2 !py-1 text-red-600" aria-label="Delete" onClick={() => setDeleting(r)}><Trash2 size={14} /></button>
          </div>
        )}
      />

      <Modal open={!!form} title={form?.id ? `Application ${form.application_no}` : 'Add issued TC'} onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} className="grid items-start gap-4 md:grid-cols-2">
            {input('student_name', 'Student name', { required: true })}
            {input('parent_name', 'Parent name')}
            {input('admission_no', 'Admission number')}
            {input('class_name', 'Class')}
            {input('dob', 'Date of birth', { type: 'date', required: true })}
            {input('phone', 'Phone')}
            {form.email && input('email', 'Email')}
            {form.reason && <p className="text-sm text-slate-600 md:col-span-2"><b>Reason for leaving:</b> {form.reason}</p>}
            <div>
              <label className="label">Status</label>
              <select className="field" value={form.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}
              </select>
            </div>
            {input('remarks', 'Message to parent (shown on status check)', { maxLength: 500 })}
            {input('tc_number', 'TC number', { required: form.status === 'issued', maxLength: 50 })}
            {input('issue_date', 'Issue date', { type: 'date', required: form.status === 'issued' })}
            <div className="md:col-span-2"><label className="label">Certificate copy (optional, parent can download it once issued)</label><FileUpload value={form.file_url} onChange={(u) => set('file_url', u)} /></div>
            <div className="flex justify-end gap-2 md:col-span-2">
              <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-gold">Save</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!deleting} title="Delete this record?" onClose={() => setDeleting(null)}
        footer={<>
          <button className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</button>
          <button className="btn-danger" onClick={async () => { try { await tcApi.remove(deleting.id); toast.success('Deleted'); load(); } catch (e) { toast.error(errorMessage(e)); } setDeleting(null); }}>Delete</button>
        </>}>
        Delete the record of <b>{deleting?.student_name}</b>? Its certificate will no longer verify.
      </Modal>
    </AdminLayout>
  );
}
