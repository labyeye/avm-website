import { useEffect, useState } from 'react';
import { Pencil, Trash2, Eye, EyeOff, Plus } from 'lucide-react';
import DataTable from './DataTable';
import Modal from './Modal';
import ImageUpload from './ImageUpload';
import FileUpload from './FileUpload';
import MultiImageField from './MultiImageField';
import { ICONS, iconByName } from '../../api/icons';
import { useToast } from './Toast';
import { pageItemsApi } from '../../api/admin';
import { errorMessage } from '../../api/axiosInstance';

const ALL = {
  title: { label: 'Title', required: true },
  subtitle: { label: 'Subtitle / Role / Category' },
  description: { label: 'Description', textarea: true },
  captain: { label: 'Captain name' },
  captain_photo_url: { label: 'Captain photo', upload: true },
  captain_message: { label: 'Captain message', textarea: true },
  gallery: { label: 'Gallery photos (shown as a masonry grid — select many at once)', gallery: true },
  incharge: { label: 'In-charge name (teacher / coach)' },
  incharge_photo_url: { label: 'In-charge photo', upload: true },
  image_url: { label: 'Image', upload: true },
  team_photo_url: { label: 'Team photo', upload: true },
  file_url: { label: 'Document (PDF)', file: true },
  sort_order: { label: 'Sort Order', type: 'number' },
  designation: { label: 'Designation (e.g. Principal, Vice Principal, PGT Mathematics)' },
  qualification: { label: 'Qualification (e.g. M.Sc., B.Ed.)' },
  experience: { label: 'Teaching experience (e.g. 8 years)' },
  achievements: { label: 'Achievements (one per line)', textarea: true },
  student_class: { label: 'Class (e.g. Class 12-A)' },
};

const SLIDE_LABELS = { title: { label: 'Slide Heading' }, subtitle: { label: 'Slide Sub-text' }, image_url: { label: 'Slide Image', upload: true } };

// Why AVM cards: subtitle holds the chosen icon name; image_url is an optional custom icon.
const ICON_LABELS = {
  subtitle: { label: 'Icon', icon: true },
  image_url: { label: 'Custom icon image (optional — replaces the chosen icon)', upload: true },
};

// Recommended crop shape for each layout's image.
const ASPECT = { faculty: 4 / 5, slides: 16 / 9, achievements: 3 / 2, sports: 3 / 2, leadership: 1, cards: 3 / 2, tabs: 3 / 2, members: 1, profile: 1, items: 1 };

// Per-layout label overrides.
const LAYOUT_LABELS = {
  papers: { title: { label: 'Subject (e.g. Mathematics)', required: true }, subtitle: { label: 'Year (e.g. 2025-26; papers are grouped by this)', suggest: true }, description: { label: 'Details (optional, e.g. Sample Paper, Marking Scheme)' }, file_url: { label: 'Paper (PDF)', file: true } },
  process: { title: { label: 'Step name (e.g. Enquiry)', required: true }, subtitle: { label: 'Icon', icon: true }, description: { label: 'What happens in this step', textarea: true } },
  faculty: { title: { label: 'Teacher name', required: true }, subtitle: { label: 'Category (used by the filter, e.g. Administrative, Mathematics)', suggest: true }, description: { label: 'About (optional)', textarea: true }, image_url: { label: 'Photo', upload: true } },
  faq: { title: { label: 'Question', required: true }, description: { label: 'Answer', textarea: true } },
  tabs: { title: { label: 'Tab name (e.g. Library)' }, subtitle: { label: 'Icon (shown on the home page panel)', icon: true }, image_url: { label: 'Photo', upload: true } },
  profile: { title: { label: 'Name' }, subtitle: { label: 'Designation' }, image_url: { label: 'Photo', upload: true } },
  sports: { title: { label: 'Name (e.g. Cricket)' }, subtitle: { label: 'Short tagline' }, description: { label: 'About this sport / activity', textarea: true }, image_url: { label: 'Card photo', upload: true } },
  achievements: { title: { label: 'Achievement (e.g. State Level Gold — Kabaddi)' }, subtitle: { label: 'Year / Level (e.g. 2026 · State)' }, description: { label: 'Details', textarea: true }, image_url: { label: 'Photo', upload: true } },
  leadership: { title: { label: 'Student name' }, subtitle: { label: 'Position (e.g. Head Boy)' }, description: { label: 'Student details (class, house, about)', textarea: true }, image_url: { label: 'Student photo', upload: true } },
  embed: { title: { label: 'Title' }, file_url: { label: 'Tour / video link (YouTube or 360° tour URL)', file: true } },
};

// House pages (House System -> each house): captain, vice captain, house master... each opens their own detail page.
const HOUSE_LABELS = { title: { label: 'Name', required: true }, subtitle: { label: 'Designation (e.g. House Captain, Vice Captain, House Master)', suggest: true }, student_class: { label: 'Class (e.g. Class 12-A; leave empty for teachers)' }, description: { label: 'Message', textarea: true }, image_url: { label: 'Photo', upload: true } };
const HOUSE_FIELDS = ['title', 'subtitle', 'student_class', 'image_url', 'description', 'sort_order'];

const COMMITTEE_LABELS = { title: { label: 'Member name', required: true }, subtitle: { label: 'Designation (e.g. President)' }, description: { label: 'Message', textarea: true }, image_url: { label: 'Photo', upload: true } };

// Which fields each page layout needs.
export const FIELDS_BY_LAYOUT = {
  papers: ['title', 'subtitle', 'description', 'file_url', 'sort_order'],
  process: ['title', 'subtitle', 'description', 'sort_order'],
  faculty: ['title', 'subtitle', 'designation', 'qualification', 'experience', 'image_url', 'achievements', 'description', 'sort_order'],
  faq: ['title', 'description', 'sort_order'],
  items: ['title', 'subtitle', 'image_url', 'sort_order'],
  profile: ['title', 'subtitle', 'image_url'],
  tabs: ['title', 'subtitle', 'description', 'image_url', 'sort_order'],
  embed: ['title', 'file_url'],
  slides: ['title', 'subtitle', 'image_url', 'sort_order'],
  sports: ['title', 'subtitle', 'description', 'image_url', 'captain', 'captain_photo_url', 'captain_message', 'incharge', 'incharge_photo_url', 'team_photo_url', 'gallery', 'sort_order'],
  leadership: ['title', 'subtitle', 'description', 'image_url', 'sort_order'],
  achievements: ['title', 'subtitle', 'description', 'image_url', 'sort_order'],
  cards: ['title', 'subtitle', 'description', 'image_url', 'sort_order'],
  members: ['title', 'subtitle', 'description', 'image_url', 'sort_order'],
  downloads: ['title', 'subtitle', 'file_url', 'sort_order'],
};

export default function ItemsManager({ slug, layout = 'cards' }) {
  const toast = useToast();
  const house = layout === 'members' && slug.startsWith('pastoral/house-system/');
  const fields = house ? HOUSE_FIELDS : FIELDS_BY_LAYOUT[layout] || FIELDS_BY_LAYOUT.cards;
  const committee = slug === 'about-us/working-committee';
  const blank = () => ({ page_slug: slug, title: '', subtitle: '', description: '', captain: '', captain_message: '', gallery: '', incharge: '', captain_photo_url: '', incharge_photo_url: '', team_photo_url: '', image_url: '', file_url: '', qualification: '', experience: '', achievements: '', designation: '', student_class: '', sort_order: 0, is_active: true });
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = () => pageItemsApi.list(slug).then(setRows).catch((e) => toast.error(errorMessage(e, 'Failed to load items')));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [slug]);

  const run = async (fn, ok) => {
    try { await fn(); toast.success(ok); await load(); return true; }
    catch (e) { toast.error(errorMessage(e)); return false; }
  };

  const save = async (e) => {
    e.preventDefault();
    const ok = form.id
      ? await run(() => pageItemsApi.update(form.id, form), 'Item updated')
      : await run(() => pageItemsApi.create(form), 'Item added');
    if (ok) setForm(null);
  };

  const set = (k, v) => setForm({ ...form, [k]: v });

  return (
    <>
      <DataTable
        rows={rows}
        searchKeys={['title', 'subtitle']}
        toolbar={<button className="btn-gold" onClick={() => setForm(blank())}><Plus size={16} /> Add Item</button>}
        columns={[
          { key: 'sort_order', label: 'Order' },
          ...(layout === 'items' ? [{ key: 'icon', label: 'Icon', render: (r) => { const I = iconByName(r.subtitle); return r.image_url ? <img src={r.image_url} alt="" className="h-8 w-8 object-contain" /> : <I size={24} className="text-slate-700" />; } }] : []),
          ...(layout !== 'items' && fields.includes('image_url') ? [{ key: 'image_url', label: 'Image', render: (r) => r.image_url ? <img src={r.image_url} alt="" className="h-10 w-14 rounded object-cover" /> : '–' }] : []),
          { key: 'title', label: layout === 'faculty' ? 'Name' : 'Title' },
          ...(layout === 'faculty' ? [{ key: 'designation', label: 'Designation' }] : []),
          ...(layout === 'tabs' || layout === 'process' ? [{ key: 'subtitle', label: 'Icon', render: (r) => { if (!ICONS[r.subtitle]) return 'Automatic'; const I = ICONS[r.subtitle]; return <I size={22} className="text-slate-700" />; } }] : []),
          ...(!['items', 'tabs', 'process'].includes(layout) && fields.includes('subtitle') ? [{ key: 'subtitle', label: layout === 'faculty' ? 'Category' : committee || house ? 'Designation' : 'Subtitle' }] : []),
          ...(house ? [{ key: 'student_class', label: 'Class' }] : []),
          ...(layout === 'downloads' || layout === 'papers' ? [{ key: 'file_url', label: 'File', render: (r) => r.file_url && r.file_url !== '#'
            ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Uploaded</span>
            : <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">Missing</span> }] : []),
          { key: 'is_active', label: 'Status', render: (r) => Number(r.is_active)
            ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">Active</span>
            : <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">Hidden</span> },
        ]}
        actions={(r) => (
          <div className="flex gap-2">
            <button className="btn-ghost !px-2 !py-1" aria-label="Edit" onClick={() => setForm({ ...r, is_active: !!Number(r.is_active) })}><Pencil size={14} /></button>
            <button className="btn-ghost !px-2 !py-1" aria-label="Toggle" onClick={() => run(() => pageItemsApi.update(r.id, { is_active: !Number(r.is_active) }), 'Visibility updated')}>{Number(r.is_active) ? <Eye size={14} /> : <EyeOff size={14} />}</button>
            <button className="btn-ghost !px-2 !py-1 text-red-600" aria-label="Delete" onClick={() => setDeleting(r)}><Trash2 size={14} /></button>
          </div>
        )}
      />

      <Modal open={!!form} title={form?.id ? 'Edit Item' : 'Add Item'} onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} className="grid items-start gap-4 md:grid-cols-2">
            {fields.map((k) => {
              const f = layout === 'slides' ? { ...ALL[k], ...SLIDE_LABELS[k] } : layout === 'items' ? { ...ALL[k], ...ICON_LABELS[k] } : { ...ALL[k], ...LAYOUT_LABELS[layout]?.[k], ...(committee && COMMITTEE_LABELS[k]), ...(house && HOUSE_LABELS[k]) };
              return (
                <div key={k} className={f.textarea || f.gallery || f.icon || f.file ? 'md:col-span-2' : ''}>
                  <label className="label">{f.label}</label>
                  {f.icon
                    ? (
                      <div className="grid max-h-48 grid-cols-6 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-9">
                        {Object.entries(ICONS).map(([name, I]) => (
                          <button type="button" key={name} title={name} onClick={() => set(k, name)}
                            className={`flex h-10 items-center justify-center rounded-lg border ${form[k] === name ? 'border-gold-500 bg-gold-500/20' : 'border-transparent hover:bg-slate-100'}`}>
                            <I size={20} />
                          </button>
                        ))}
                      </div>
                    )
                    : f.gallery
                    ? <MultiImageField value={form[k]} onChange={(v) => set(k, v)} />
                    : f.file
                    ? <FileUpload value={form[k]} onChange={(u) => set(k, u)} />
                    : f.upload
                    ? <ImageUpload aspect={k === 'captain_photo_url' || k === 'incharge_photo_url' ? 1 : k === 'team_photo_url' ? undefined : ASPECT[layout]} value={form[k]} onChange={(u) => set(k, u)} />
                    : f.textarea
                    ? <textarea rows={4} className="field" value={form[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
                    : <input type={f.type || 'text'} className="field" required={f.required} value={form[k] ?? ''} onChange={(e) => set(k, e.target.value)} list={f.suggest ? `list-${k}` : undefined} />}
                  {/* Offer values already used, so one category doesn't end up with two spellings. */}
                  {f.suggest && <datalist id={`list-${k}`}>{[...new Set(rows.map((r) => r[k]?.trim()).filter(Boolean))].map((v) => <option key={v} value={v} />)}</datalist>}
                </div>
              );
            })}
            <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" checked={!!form.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Active</label>
            <div className="flex justify-end gap-2 pt-2 md:col-span-2">
              <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-gold">Save</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!deleting} title="Delete item?" onClose={() => setDeleting(null)}
        footer={<>
          <button className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</button>
          <button className="btn-danger" onClick={async () => { await run(() => pageItemsApi.remove(deleting.id), 'Item deleted'); setDeleting(null); }}>Delete</button>
        </>}>
        Delete <b>{deleting?.title}</b>?
      </Modal>
    </>
  );
}
