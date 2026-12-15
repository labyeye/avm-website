import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, X, Home, FileText, ChevronDown, Radio, Info, UserPlus, BookOpen, Trophy, Flag, FileCheck, GraduationCap, Phone, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import avmlogo from '../../assets/logo-256.png';

import { NAV as SITE_NAV } from '../../api/navConfig';

// Every public page gets its own tabbed editor at /admin/pages/<slug> (Home has /admin/home); nested pages expand under their parent.
const toAdmin = (to) => (to === '/' ? '/admin/home' : to === '/events' ? '/admin/events' : to === '/transfer-certificate' ? '/admin/tc' : `/admin/pages/${to.slice(1)}`);
const ICON_BY_PATH = {
  '/': Home, '/about-us': Info, '/admission': UserPlus, '/academics': BookOpen, '/sports-and-activities': Trophy,
  '/pastoral': Flag, '/public-disclosure': FileCheck, '/sample-papers': ClipboardList, '/alumni': GraduationCap, '/contact-us': Phone,
};
const toTree = (nodes) => nodes.map((n) => ({
  label: n.adminLabel || n.label,
  to: toAdmin(n.to),
  icon: ICON_BY_PATH[n.to] || FileText,
  children: n.children ? toTree(n.children) : null,
}));
const PAGE_TREE = toTree(SITE_NAV);

const GROUPS = [
  { items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  { title: 'Website pages', tree: PAGE_TREE },
  { title: 'Site', items: [{ to: '/admin/live', label: 'YouTube Live', icon: Radio }, { to: '/admin/settings', label: 'Settings', icon: Settings }] },
];

const itemCls = (isActive, depth) =>
  `relative flex min-w-0 flex-1 items-center gap-3 rounded-lg transition-all duration-200 ${depth ? 'h-10 pl-[42px] pr-2 text-sm' : 'h-11 px-3 text-[15px]'} ${
    isActive ? 'bg-slate-100 font-semibold text-navy-900' : 'text-slate-600 hover:bg-slate-50 hover:text-navy-950'
  }`;

function TreeNode({ node, depth = 0, onClose }) {
  const { pathname } = useLocation();
  const inside = pathname === node.to || pathname.startsWith(`${node.to}/`);
  const [open, setOpen] = useState(inside);
  const Icon = node.icon;
  return (
    <div>
      <div className="flex items-center" style={{ paddingLeft: Math.max(depth - 1, 0) * 14 }}>
        <NavLink to={node.to} end={!!node.children} onClick={onClose} className={({ isActive }) => itemCls(isActive, depth)}>
          {depth === 0 && <Icon size={19} strokeWidth={1.75} className="shrink-0" />} <span className="truncate">{node.label}</span>
        </NavLink>
        {node.children && (
          <button className="p-2 text-slate-500 transition-colors hover:text-navy-950" aria-label={`Toggle ${node.label}`} aria-expanded={open} onClick={() => setOpen(!open)}>
            <ChevronDown size={16} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {node.children && (
        // Height animates through grid rows; `invisible` keeps closed links out of the tab order.
        <div className={`grid transition-[grid-template-rows,visibility,opacity] duration-300 ease-in-out motion-reduce:transition-none ${open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="space-y-1 pt-1">
              {node.children.map((c) => <TreeNode key={c.to} node={c} depth={depth + 1} onClose={onClose} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-white text-navy-950 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-navy-950/10 px-5 py-4">
          <img src={avmlogo} alt="AVM logo" className="h-10 w-10 rounded-full object-cover" />
          <div className="flex-1 leading-tight">
            <div className="text-sm font-semibold">Adarsh Vidya Mandir</div>
            <div className="text-xs text-slate-500">Admin panel</div>
          </div>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {GROUPS.map((g, gi) => (
            <div key={gi} className={`space-y-1 ${gi ? 'mt-5 border-t border-navy-950/10 pt-5' : ''}`}>
              {g.title && <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{g.title}</div>}
              {g.tree
                ? g.tree.map((n) => <TreeNode key={n.to} node={n} onClose={onClose} />)
                : g.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => itemCls(isActive, 0)}>
                    <Icon size={19} strokeWidth={1.75} className="shrink-0" /> {label}
                  </NavLink>
                ))}
            </div>
          ))}
        </nav>
        <button onClick={handleLogout} className="m-3 flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-[15px] text-slate-600 transition-colors duration-150 hover:bg-navy-950/5">
          <LogOut size={19} strokeWidth={1.75} /> Log out
        </button>
      </aside>
    </>
  );
}
