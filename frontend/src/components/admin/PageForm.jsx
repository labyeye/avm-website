import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import ImageUpload from './ImageUpload';
import FileUpload from './FileUpload';
import MultiImageField from './MultiImageField';
import { useToast } from './Toast';
import { getPage, updatePage } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

// Some entries in `fields` are a whole block of inputs; these are the DB columns each block saves.
const GROUP_COLUMNS = {
  incharge_message: ['incharge_name', 'incharge_role', 'incharge_photo_url', 'incharge_message'],
  leaders: ['headgirl_name', 'headgirl_photo_url', 'headgirl_message', 'incharge_name', 'incharge_role', 'incharge_photo_url', 'incharge_message', 'vice_name', 'vice_photo_url', 'vice_message', 'team_photo_url'],
};

// Edits title/subtitle/banner/body of one CMS page. `fields` limits which inputs are shown.
export default function PageForm({ slug, fields = ['title', 'subtitle', 'banner_url', 'body', 'is_active'], onLoaded, bannerLabel = 'Banner Image' }) {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPage(slug)
      .then((p) => { setForm({ ...p, is_active: !!Number(p.is_active) }); onLoaded?.(p); })
      .catch((e) => toast.error(errorMessage(e, 'Failed to load page')));
    // eslint-disable-next-line
  }, [slug]);

  if (!form) return <p className="text-slate-500">Loading…</p>;
  const set = (k, v) => setForm({ ...form, [k]: v });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updatePage(slug, Object.fromEntries(fields.flatMap((k) => GROUP_COLUMNS[k] || [k]).map((k) => [k, form[k] ?? ''])));
      toast.success('Page saved');
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to save page'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="grid items-start gap-4 md:grid-cols-2 rounded-xl bg-white p-5 shadow-sm">
      {fields.includes('title') && <div><label className="label">Title</label><input className="field" required value={form.title} onChange={(e) => set('title', e.target.value)} /></div>}
      {fields.includes('subtitle') && <div><label className="label">Subtitle</label><input className="field" value={form.subtitle ?? ''} onChange={(e) => set('subtitle', e.target.value)} /></div>}
      {fields.includes('banner_url') && <div><label className="label">{bannerLabel}</label><ImageUpload aspect={1920 / 500} value={form.banner_url ?? ''} onChange={(u) => set('banner_url', u)} /></div>}
      {fields.includes('image_url') && (
        <div>
          <label className="label">Image / Logo beside the text (optional)</label>
          <ImageUpload aspect={1} value={form.image_url ?? ''} onChange={(u) => set('image_url', u)} />
        </div>
      )}
      {fields.includes('file_url') && (
        <div className="grid items-start gap-3 rounded-lg border border-slate-200 p-3 md:col-span-2 md:grid-cols-2">
          <div>
            <label className="label">Downloadable file (optional — shows a download button on the page)</label>
            <FileUpload value={form.file_url ?? ''} onChange={(u) => set('file_url', u)} />
          </div>
          {fields.includes('file_label') && (
            <div><label className="label">Button text</label><input className="field" placeholder="Download PDF" value={form.file_label ?? ''} onChange={(e) => set('file_label', e.target.value)} /></div>
          )}
        </div>
      )}
      {fields.includes('body') && (
        <div className="md:col-span-2">
          <label className="label">Content</label>
          <textarea rows={12} className="field font-mono" value={form.body ?? ''} onChange={(e) => set('body', e.target.value)} />
          <p className="mt-1 text-xs text-slate-500">Separate paragraphs with a blank line. Start a line with <code>## </code> for a heading.</p>
        </div>
      )}
      {fields.includes('incharge_message') && (
        <div className="grid items-start gap-3 rounded-lg border border-slate-200 p-3 md:col-span-2 md:grid-cols-2">
          <div><label className="label">In-charge name</label><input className="field" value={form.incharge_name ?? ''} onChange={(e) => set('incharge_name', e.target.value)} /></div>
          <div><label className="label">Designation (e.g. Sports In-charge)</label><input className="field" value={form.incharge_role ?? ''} onChange={(e) => set('incharge_role', e.target.value)} /></div>
          <div><label className="label">Photo</label><ImageUpload aspect={1} value={form.incharge_photo_url ?? ''} onChange={(u) => set('incharge_photo_url', u)} /></div>
          <div className="md:col-span-2"><label className="label">Message</label><textarea rows={6} className="field" value={form.incharge_message ?? ''} onChange={(e) => set('incharge_message', e.target.value)} /></div>
        </div>
      )}
      {fields.includes('gallery') && (
        <div className="md:col-span-2">
          <label className="label">Photos shown in the grid below the cards (select many at once, then press Save)</label>
          <MultiImageField value={form.gallery ?? ''} onChange={(u) => setForm((f) => ({ ...f, gallery: u }))} />
        </div>
      )}
      {fields.includes('leaders') && (
        <>
          {[['headgirl', 'Head Girl', 'Head Girl'], ['incharge', 'In-charge', 'Student Leadership In-charge'], ['vice', 'Vice Captain', 'Vice Captain']].map(([k, title, role]) => (
            <div key={k} className="grid items-start gap-3 rounded-lg border border-slate-200 p-3 md:col-span-2 md:grid-cols-2">
              <h3 className="text-sm font-semibold text-navy-900 md:col-span-2">{title} message</h3>
              {k === 'incharge' && <div><label className="label">Designation</label><input className="field" placeholder={role} value={form.incharge_role ?? ''} onChange={(e) => set('incharge_role', e.target.value)} /></div>}
              <div><label className="label">Name</label><input className="field" value={form[`${k}_name`] ?? ''} onChange={(e) => set(`${k}_name`, e.target.value)} /></div>
              <div><label className="label">Photo</label><ImageUpload aspect={1} value={form[`${k}_photo_url`] ?? ''} onChange={(u) => set(`${k}_photo_url`, u)} /></div>
              <div className="md:col-span-2"><label className="label">Message</label><textarea rows={6} className="field" value={form[`${k}_message`] ?? ''} onChange={(e) => set(`${k}_message`, e.target.value)} /></div>
            </div>
          ))}
          <div className="space-y-3 rounded-lg border border-slate-200 p-3 md:col-span-2">
            <h3 className="text-sm font-semibold text-navy-900">Team photo</h3>
            <ImageUpload aspect={16 / 9} value={form.team_photo_url ?? ''} onChange={(u) => set('team_photo_url', u)} />
          </div>
        </>
      )}
      {fields.includes('is_active') && <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Published</label>}
      <button className="btn-gold justify-self-start md:col-span-2" disabled={busy}><Save size={16} /> {busy ? 'Saving…' : 'Save'}</button>
    </form>
  );
}
