import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  Inbox,
  MessageSquare,
  User,
  Bell,
  Repeat,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Sparkles,
  Crown,
  Megaphone,
  ChevronRight,
  ArrowLeft,
  Sun,
  Moon,
  RotateCcw,
  LogOut,
  ShieldCheck,
  Clock3,
  AlertCircle,
  ReceiptIndianRupee,
  TrendingUp,
  HelpCircle,
  BookOpen,
  Phone,
} from 'lucide-react';
import { useWoodMart } from '../store/useWoodMartStore.jsx';
import {
  CATEGORIES,
  TEXTURE_PRESETS,
  UNITS,
  SELLER_TYPES,
  formatINR,
  calcQuoteTotals,
} from '../data/seedData.js';
import { WoodTexture } from './WoodTexture.jsx';
import {
  StatusProgress,
  BottomSheet,
  EmptyState,
  KPIStatCard,
  ViewsChart,
  SampleBadge,
  QuotePDFModal,
} from './UI.jsx';
import ChatView from './ChatView.jsx';
import { Avatar, ProfilePicSheet } from './Avatar.jsx';

const PLANS = [
  { name: 'Free', price: 0, cycle: 'Forever', perks: ['Up to 5 active products', 'Standard enquiry leads', 'Basic business profile'] },
  { name: 'Growth', price: 4999, cycle: 'Annual', perks: ['Up to 50 active products', 'Priority buyer requirements', 'PDF quotation branding', '2 monthly boosts'] },
  { name: 'Pro', price: 11999, cycle: 'Annual', perks: ['Unlimited products & catalogues', 'Featured top search badge', 'Dedicated lead analytics', '10 monthly boosts'] },
];

export default function SellerApp() {
  const {
    state,
    setSellerTab,
    switchRoleLive,
    toggleTheme,
    addProduct,
    updateProduct,
    deleteProduct,
    markLeadViewed,
    updateLeadStatus,
    saveLeadMeta,
    sendQuotation,
    quoteRequirement,
    updateSellerProfile,
    setSellerVerificationStatus,
    upgradeSubscription,
    markAllNotifsRead,
    submitComplaint,
    setScreen,
    logout,
    deleteAccount,
    updateNotifPrefs,
    changeMobileNumber,
    replaySplash,
    resetDemo,
    toast,
  } = useWoodMart();

  const [leadsSubTab, setLeadsSubTab] = useState('enquiries'); // 'enquiries' | 'requirements'
  const [leadFilter, setLeadFilter] = useState('all');
  const [prodSearch, setProdSearch] = useState('');
  const [prodStatusFilter, setProdStatusFilter] = useState('all'); // 'all' | 'active' | 'low' | 'out' | 'draft'
  const [reqSearch, setReqSearch] = useState('');
  const [reqCatFilter, setReqCatFilter] = useState('all');

  // Sheets & modals
  const [activeLeadEnqId, setActiveLeadEnqId] = useState(null);
  const [chatTarget, setChatTarget] = useState(null);
  const [showProdForm, setShowProdForm] = useState(false);
  const [editingProdId, setEditingProdId] = useState(null);
  const [quoteModal, setQuoteModal] = useState(null); // { mode: 'lead' | 'revise' | 'requirement', enquiryId?, reqId?, initial? }
  const [pdfModal, setPdfModal] = useState(null);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const [showPromo, setShowPromo] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showNotifPrefs, setShowNotifPrefs] = useState(false);
  const [showChangeMobile, setShowChangeMobile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newMobile, setNewMobile] = useState(state.sellerProfile.mobile);
  const [newMobileErr, setNewMobileErr] = useState('');
  const [showEditBiz, setShowEditBiz] = useState(false);
  const [showPicSheet, setShowPicSheet] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  // Product form
  const emptyProd = {
    title: '',
    categoryId: 'cat-planks',
    species: 'CP Teak',
    grade: 'Grade A',
    dimensions: '6–8 ft × 6 in × 2 in',
    moisture: '11% (KD)',
    finish: 'Rough Sawn',
    treatment: 'Kiln Seasoned',
    price: '',
    unit: 'CFT',
    moq: '50',
    stock: '200',
    lowStockAt: '100',
    warehouse: 'Bhopal Yard #2',
    published: true,
    featured: false,
    tex: 'wood-teak',
    description: '',
  };
  const [prodForm, setProdForm] = useState(emptyProd);
  const [prodErr, setProdErr] = useState('');

  // Quotation form
  const [qForm, setQForm] = useState({
    rate: '',
    quantity: '',
    unit: 'CFT',
    transport: '10000',
    discount: '0',
    gstRate: '18',
    deliveryDays: '7–10 days',
    validDays: '7',
    terms: 'GST 18% extra as shown. Direct offline payment & transport coordination.',
    revisionNote: '',
  });
  const [qErr, setQErr] = useState('');

  // Lead notes & reminder
  const [leadNotes, setLeadNotes] = useState('');
  const [leadReminder, setLeadReminder] = useState('');

  // Biz edit & support
  const [bizForm, setBizForm] = useState({ ...state.sellerProfile });
  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpDetail, setCmpDetail] = useState('');

  const mySupplierId = state.activeSellerId;
  const mySupplier = state.suppliers.find((s) => s.id === mySupplierId);
  const myProducts = useMemo(
    () => state.products.filter((p) => p.supplierId === mySupplierId),
    [state.products, mySupplierId]
  );

  const filteredMyProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return myProducts.filter((p) => {
      if (prodStatusFilter === 'active' && !p.published) return false;
      if (prodStatusFilter === 'draft' && p.published) return false;
      if (prodStatusFilter === 'low' && !(p.stock > 0 && p.stock <= p.lowStockAt)) return false;
      if (prodStatusFilter === 'out' && p.stock !== 0) return false;
      if (!q) return true;
      return `${p.title} ${p.species} ${p.grade}`.toLowerCase().includes(q);
    });
  }, [myProducts, prodSearch, prodStatusFilter]);

  const filteredRequirements = useMemo(() => {
    const q = reqSearch.trim().toLowerCase();
    return state.requirements.filter((r) => {
      if (reqCatFilter !== 'all' && r.categoryId !== reqCatFilter) return false;
      if (!q) return true;
      return `${r.title} ${r.species} ${r.location} ${r.postedBy}`.toLowerCase().includes(q);
    });
  }, [state.requirements, reqSearch, reqCatFilter]);

  // Only enquiries assigned to active seller! (Business rule #4)
  const myLeads = useMemo(
    () =>
      state.enquiries
        .map((enq) => {
          const resp = enq.responses.find((r) => r.supplierId === mySupplierId);
          return resp ? { enq, resp } : null;
        })
        .filter(Boolean),
    [state.enquiries, mySupplierId]
  );

  const filteredLeads = useMemo(() => {
    if (leadFilter === 'all') return myLeads;
    return myLeads.filter((l) => l.resp.status === leadFilter);
  }, [myLeads, leadFilter]);

  const activeLead = myLeads.find((l) => l.enq.id === activeLeadEnqId);
  const sellerNotifs = state.notifications.filter((n) => n.role === 'seller');
  const unreadNotifs = sellerNotifs.filter((n) => !n.read).length;

  const stats = useMemo(() => {
    const activeProds = myProducts.filter((p) => p.published).length;
    const lowStock = myProducts.filter((p) => p.stock > 0 && p.stock <= p.lowStockAt).length;
    const outStock = myProducts.filter((p) => p.stock === 0).length;
    const openLeads = myLeads.filter((l) => !['Rejected', 'Closed'].includes(l.resp.status)).length;
    const quotesSent = myLeads.reduce((acc, l) => acc + l.resp.quotations.length, 0);
    const accepted = myLeads.filter((l) => l.resp.status === 'Accepted' || l.resp.status === 'Closed').length;
    const totalViews = myProducts.reduce((acc, p) => acc + (p.views || 0), 0);
    return { activeProds, totalProds: myProducts.length, lowStock, outStock, openLeads, quotesSent, accepted, totalViews };
  }, [myProducts, myLeads]);

  const openLead = (enquiryId) => {
    markLeadViewed(enquiryId, mySupplierId);
    const found = myLeads.find((l) => l.enq.id === enquiryId);
    setLeadNotes(found?.resp.notes || '');
    setLeadReminder(found?.resp.reminder || '');
    setActiveLeadEnqId(enquiryId);
  };

  const openNewProd = () => {
    setEditingProdId(null);
    setProdForm(emptyProd);
    setProdErr('');
    setShowProdForm(true);
  };

  const openEditProd = (p) => {
    setEditingProdId(p.id);
    setProdForm({
      ...p,
      price: String(p.price),
      moq: String(p.moq),
      stock: String(p.stock),
      lowStockAt: String(p.lowStockAt || 100),
    });
    setProdErr('');
    setShowProdForm(true);
  };

  const saveProduct = (e) => {
    e.preventDefault();
    if (!prodForm.title.trim() || !prodForm.price || Number(prodForm.price) <= 0) {
      setProdErr('Enter product title and a valid price.');
      return;
    }
    if (editingProdId) {
      updateProduct(editingProdId, {
        ...prodForm,
        price: Number(prodForm.price),
        moq: Number(prodForm.moq),
        stock: Number(prodForm.stock),
        lowStockAt: Number(prodForm.lowStockAt || 100),
      });
    } else {
      addProduct(prodForm);
    }
    setShowProdForm(false);
  };

  const openQuoteModalForLead = (enq, resp) => {
    const prev = resp.quotations[resp.quotations.length - 1];
    setQErr('');
    setQForm({
      rate: String(prev?.rate || 2350),
      quantity: String(prev?.quantity || enq.quantity),
      unit: enq.unit,
      transport: String(prev?.transport ?? 10000),
      discount: String(prev?.discount ?? 0),
      gstRate: String(prev?.gstRate ?? 18),
      deliveryDays: prev?.deliveryDays || '7–10 days',
      validDays: String(prev?.validDays || 7),
      terms: prev?.terms || 'GST 18% extra as shown. Direct offline payment & transport coordination.',
      revisionNote: '',
    });
    setQuoteModal({ mode: prev ? 'revise' : 'lead', enquiryId: enq.id, version: (resp.quotations.length || 0) + 1 });
  };

  const openQuoteForRequirement = (req) => {
    setQErr('');
    setQForm({
      rate: '3100',
      quantity: String(req.quantity),
      unit: req.unit,
      transport: '8000',
      discount: '0',
      gstRate: '18',
      deliveryDays: '7–10 days',
      validDays: '7',
      terms: 'GST 18% extra as shown. Payment and dispatch arranged directly.',
      revisionNote: '',
    });
    setQuoteModal({ mode: 'requirement', reqId: req.id, title: req.title });
  };

  const submitQuoteForm = (e) => {
    e.preventDefault();
    if (!qForm.rate || Number(qForm.rate) <= 0 || !qForm.quantity || Number(qForm.quantity) <= 0) {
      setQErr('Enter valid rate and quantity.');
      return;
    }
    if (quoteModal.mode === 'requirement') {
      quoteRequirement(quoteModal.reqId, qForm);
    } else {
      sendQuotation(quoteModal.enquiryId, mySupplierId, qForm);
    }
    setQuoteModal(null);
  };

  const previewTotals = calcQuoteTotals(qForm);

  // Full-screen Chat thread
  if (chatTarget) {
    return (
      <ChatView
        enquiryId={chatTarget.enquiryId}
        supplierId={chatTarget.supplierId}
        onBack={() => setChatTarget(null)}
        onOpenQuote={(eId) => {
          setChatTarget(null);
          setSellerTab('leads');
          openLead(eId);
        }}
      />
    );
  }

  // HOME (SELLER DASHBOARD)
  const renderHome = () => {
    const vStatus = state.sellerProfile.verificationStatus;
    return (
      <div className="wm-scroll">
        <div className="wm-header">
          <div className="wm-header-row">
            <div className="wm-row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
              <Avatar
                src={state.sellerProfile.avatar}
                name={state.sellerProfile.companyName}
                preset={state.sellerProfile.avatarPreset}
                size={38}
                ringWidth={2}
                onEdit={() => setSellerTab('profile')}
              />
              <div style={{ minWidth: 0 }}>
                <div className="wm-row" style={{ gap: 5 }}>
                  <span className="text-xs truncate" style={{ opacity: 0.85 }}>{state.sellerProfile.sellerType} · {state.sellerProfile.city}</span>
                </div>
                <h2 className="truncate" style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>
                  {state.sellerProfile.companyName}
                </h2>
              </div>
            </div>
            <div className="wm-row" style={{ gap: 6 }}>
              <button type="button" className="wm-role-pill" onClick={switchRoleLive} title="Switch to Buyer App">
                <Repeat size={12} /> Buyer
              </button>
              <button type="button" className="wm-header-btn" onClick={() => setShowNotifs(true)} aria-label="Notifications">
                <Bell size={17} />
                {unreadNotifs > 0 && <span className="wm-badge-dot">{unreadNotifs}</span>}
              </button>
            </div>
          </div>

          <div className="wm-row mt-2" style={{ gap: 6, position: 'relative', zIndex: 1 }}>
            <button
              type="button"
              className={`wm-pill ${vStatus === 'Approved' ? 'success' : vStatus === 'Rejected' ? 'danger' : 'warning'}`}
              style={{ border: 'none', cursor: 'pointer' }}
              onClick={() => setScreen('seller-verify')}
            >
              {vStatus === 'Approved' ? <ShieldCheck size={11} /> : vStatus === 'Rejected' ? <AlertCircle size={11} /> : <Clock3 size={11} />}
              KYC: {vStatus}
            </button>
            <span className="wm-pill" style={{ background: 'rgba(240,180,92,0.22)', color: '#fde4b2' }}>
              <Crown size={11} /> {state.sellerProfile.subscription.plan} Plan
            </span>
          </div>
        </div>

        {/* KPI Cards with GSAP count-up */}
        <div className="wm-section">
          <div className="wm-grid-2">
            <KPIStatCard label="Open Leads" value={stats.openLeads} icon={Inbox} tone="amber" sub={`${myLeads.length} total enquiries`} />
            <KPIStatCard label="Quotes Sent" value={stats.quotesSent} icon={ReceiptIndianRupee} tone="primary" sub={`${stats.accepted} accepted`} />
            <KPIStatCard label="Active Products" value={stats.activeProds} icon={Package} tone="teak" sub={`of ${stats.totalProds} listed`} />
            <KPIStatCard label="Product Views" value={stats.totalViews} icon={TrendingUp} tone="primary" sub="Live interactions" />
          </div>
        </div>

        {/* Quick Alerts (low stock / out of stock) */}
        {(stats.lowStock > 0 || stats.outStock > 0) && (
          <div className="wm-section">
            <div className="wm-alert warning">
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div style={{ flex: 1 }}>
                <strong>Inventory Alert:</strong> {stats.lowStock} low stock &amp; {stats.outStock} out-of-stock item(s).{' '}
                <button type="button" className="wm-link-btn" style={{ padding: 0, fontSize: 12 }} onClick={() => setSellerTab('products')}>
                  Update stock
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Views Chart */}
        <div className="wm-section">
          <ViewsChart analytics={state.analytics} />
        </div>

        {/* Quick actions */}
        <div className="wm-section">
          <div className="wm-grid-3">
            <button type="button" className="wm-card" style={{ padding: '10px 6px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={openNewProd}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-primary-soft)', color: 'var(--wm-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={17} /></div>
              <span className="text-xs fw-700">Add Product</span>
            </button>
            <button type="button" className="wm-card" style={{ padding: '10px 6px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={() => { setLeadsSubTab('requirements'); setSellerTab('leads'); }}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-amber-soft)', color: 'var(--wm-teak)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Sparkles size={16} /></div>
              <span className="text-xs fw-700">Buyer Needs</span>
            </button>
            <button type="button" className="wm-card" style={{ padding: '10px 6px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={() => setShowPromo(true)}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-teak-soft)', color: 'var(--wm-teak)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Megaphone size={16} /></div>
              <span className="text-xs fw-700">Promote</span>
            </button>
          </div>
        </div>

        {/* Open Leads needing action */}
        <div className="wm-section">
          <div className="wm-section-head">
            <h3 className="wm-section-title">Active Leads</h3>
            <button type="button" className="wm-link-btn" onClick={() => { setLeadsSubTab('enquiries'); setSellerTab('leads'); }}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {myLeads.slice(0, 3).map(({ enq, resp }) => (
              <button
                key={enq.id}
                type="button"
                className="wm-card"
                style={{ width: '100%', textAlign: 'left', padding: 12 }}
                onClick={() => { setSellerTab('leads'); openLead(enq.id); }}
              >
                <div className="wm-between mb-1">
                  <span className="font-head fw-700 truncate" style={{ fontSize: 13.5 }}>{enq.title}</span>
                  <span className="text-xs text-subtle tabular">{enq.quantity} {enq.unit}</span>
                </div>
                <div className="text-xs text-muted mb-2">{enq.buyerName} · Req. {enq.requiredBy}</div>
                <StatusProgress status={resp.status} compact />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // PRODUCTS TAB (CRUD + Stock + Publish + Promote)
  const renderProducts = () => (
    <div className="wm-scroll">
      <div className="wm-header">
        <div className="wm-header-row">
          <div className="wm-row" style={{ gap: 8, minWidth: 0, flex: 1 }}>
            <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={() => setSellerTab('home')} aria-label="Back to dashboard">
              <ArrowLeft size={16} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Products &amp; Inventory</h2>
              <div className="text-xs" style={{ opacity: 0.85 }}>{stats.activeProds} published · {stats.lowStock} low stock · {stats.outStock} out</div>
            </div>
          </div>
          <button type="button" className="wm-btn wm-btn-amber wm-btn-sm" style={{ minHeight: 34 }} onClick={openNewProd}>
            <Plus size={14} /> Add
          </button>
        </div>
        <input
          className="wm-input mt-2"
          style={{ minHeight: 38, background: 'var(--wm-card)', color: 'var(--wm-text)', border: 'none' }}
          placeholder="Search your catalogue..."
          value={prodSearch}
          onChange={(e) => setProdSearch(e.target.value)}
        />
      </div>

      <div className="wm-section">
        <div className="wm-hscroll mb-2">
          {[
            { id: 'all', label: `All (${stats.totalProds})` },
            { id: 'active', label: `Active (${stats.activeProds})` },
            { id: 'low', label: `Low (${stats.lowStock})` },
            { id: 'out', label: `Out (${stats.outStock})` },
            { id: 'draft', label: `Draft (${stats.totalProds - stats.activeProds})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`wm-chip ${prodStatusFilter === t.id ? 'active' : ''}`}
              onClick={() => setProdStatusFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="wm-btn wm-btn-soft wm-btn-sm wm-btn-full mb-3"
          onClick={() => toast('Shareable Catalogue PDF link generated (Sample)')}
        >
          <BookOpen size={14} /> Share Seller Catalogue PDF ({stats.activeProds} items)
        </button>

        {filteredMyProducts.length === 0 ? (
          <EmptyState icon={Package} title="No products yet" description="Add your timber, plywood or board listings to start receiving leads." actionLabel="Add Product" onAction={openNewProd} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredMyProducts.map((p) => (
              <div key={p.id} className="wm-card" style={{ padding: 11 }}>
                <div className="wm-row" style={{ gap: 10, alignItems: 'flex-start' }}>
                  <div style={{ width: 68, flexShrink: 0 }}><WoodTexture tex={p.tex} img={p.img} height={68} radius={12} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="wm-between" style={{ alignItems: 'flex-start' }}>
                      <div className="font-head fw-700 line-clamp-2" style={{ fontSize: 13.5, lineHeight: 1.25 }}>{p.title}</div>
                      <span className={`wm-pill ${p.published ? 'success' : 'muted'}`}>{p.published ? 'Live' : 'Draft'}</span>
                    </div>
                    <div className="font-head fw-700 tabular mt-1" style={{ fontSize: 14, color: 'var(--wm-primary)' }}>
                      {formatINR(p.price)}/{p.unit} <span className="text-xs text-subtle fw-600">· MOQ {p.moq} · {p.views} views</span>
                    </div>
                    <div className="wm-row mt-1" style={{ gap: 5, flexWrap: 'wrap' }}>
                      <span className={`wm-pill ${p.stock === 0 ? 'danger' : p.stock <= p.lowStockAt ? 'warning' : 'primary'}`}>
                        Stock: {p.stock} {p.unit}
                      </span>
                      {p.sponsored && <span className="wm-pill amber">Boosted</span>}
                    </div>
                  </div>
                </div>

                {/* Inline stock controls */}
                <div className="wm-between mt-2" style={{ borderTop: '1px solid var(--wm-border)', paddingTop: 8, gap: 6, flexWrap: 'wrap' }}>
                  <div className="wm-row" style={{ gap: 4 }}>
                    <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ minHeight: 30, padding: '2px 8px', fontSize: 11 }} onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 50) })}>−50</button>
                    <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ minHeight: 30, padding: '2px 8px', fontSize: 11 }} onClick={() => updateProduct(p.id, { stock: p.stock + 100 })}>+100</button>
                  </div>
                  <div className="wm-row" style={{ gap: 4 }}>
                    <button type="button" className="wm-icon-btn" style={{ width: 32, height: 32 }} onClick={() => updateProduct(p.id, { published: !p.published })} aria-label={p.published ? 'Unpublish' : 'Publish'} title={p.published ? 'Unpublish' : 'Publish'}>
                      {p.published ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button type="button" className="wm-icon-btn" style={{ width: 32, height: 32 }} onClick={() => openEditProd(p)} aria-label="Edit product">
                      <Edit3 size={14} />
                    </button>
                    <button type="button" className="wm-icon-btn" style={{ width: 32, height: 32, color: 'var(--wm-danger)' }} onClick={() => deleteProduct(p.id)} aria-label="Delete product">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // LEADS TAB (+ BUYER REQUIREMENTS)
  const renderLeads = () => (
    <div className="wm-scroll">
      <div className="wm-header">
        <div className="wm-row" style={{ gap: 8 }}>
          <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={() => setSellerTab('home')} aria-label="Back to dashboard">
            <ArrowLeft size={16} />
          </button>
          <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Leads &amp; Requirements</h2>
        </div>
        <div className="wm-row mt-2" style={{ gap: 6, position: 'relative', zIndex: 1 }}>
          <button
            type="button"
            className="wm-btn wm-btn-sm"
            style={{ flex: 1, minHeight: 34, background: leadsSubTab === 'enquiries' ? '#C99A5B' : 'rgba(255,255,255,0.12)', color: leadsSubTab === 'enquiries' ? '#291C0E' : '#fff' }}
            onClick={() => setLeadsSubTab('enquiries')}
          >
            Enquiries ({myLeads.length})
          </button>
          <button
            type="button"
            className="wm-btn wm-btn-sm"
            style={{ flex: 1, minHeight: 34, background: leadsSubTab === 'requirements' ? '#C99A5B' : 'rgba(255,255,255,0.12)', color: leadsSubTab === 'requirements' ? '#291C0E' : '#fff' }}
            onClick={() => setLeadsSubTab('requirements')}
          >
            Buyer Needs ({state.requirements.length})
          </button>
        </div>
      </div>

      {leadsSubTab === 'enquiries' ? (
        <>
          <div className="wm-section">
            <div className="wm-hscroll">
              {['all', 'New', 'Viewed', 'In Discussion', 'Quotation Sent', 'Negotiation', 'Revised Quotation', 'Accepted'].map((f) => (
                <button key={f} type="button" className={`wm-chip ${leadFilter === f ? 'active' : ''}`} onClick={() => setLeadFilter(f)}>
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredLeads.length === 0 ? (
              <EmptyState icon={Inbox} title="No leads in this stage" description="New enquiries sent by buyers to Bhopal Timber Corp appear here instantly." />
            ) : (
              filteredLeads.map(({ enq, resp }) => {
                const lastQ = resp.quotations[resp.quotations.length - 1];
                return (
                  <div key={enq.id} className="wm-card" onClick={() => openLead(enq.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && openLead(enq.id)}>
                    <div className="wm-between mb-1">
                      <h4 style={{ fontSize: 14, fontWeight: 700 }}>{enq.title}</h4>
                      <span className="wm-pill muted tabular">{enq.quantity} {enq.unit}</span>
                    </div>
                    <div className="text-xs text-muted mb-2">{enq.buyerName} · {enq.location} · Req. {enq.requiredBy}</div>
                    <StatusProgress status={resp.status} showTimeline />
                    <div className="wm-between mt-2">
                      {lastQ ? (
                        <span className="text-xs fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>
                          Sent {lastQ.id} (v{lastQ.version}): {formatINR(lastQ.rate)}/{lastQ.unit}
                        </span>
                      ) : (
                        <span className="text-xs fw-700" style={{ color: 'var(--wm-teak)' }}>No quotation sent yet</span>
                      )}
                      <span className="wm-link-btn text-xs">Open Lead <ChevronRight size={13} /></span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="wm-row" style={{ gap: 6 }}>
            <input
              className="wm-input"
              style={{ minHeight: 38, flex: 1 }}
              placeholder="Search species, city, buyer..."
              value={reqSearch}
              onChange={(e) => setReqSearch(e.target.value)}
            />
            <select
              className="wm-select"
              style={{ minHeight: 38, width: 120, padding: '6px 8px', fontSize: 12 }}
              value={reqCatFilter}
              onChange={(e) => setReqCatFilter(e.target.value)}
              aria-label="Filter requirement category"
            >
              <option value="all">All</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}
            </select>
          </div>
          {filteredRequirements.length === 0 ? (
            <EmptyState icon={Sparkles} title="No matching buyer requirements" description="Clear filters to view all open buyer needs." />
          ) : (
            filteredRequirements.map((req) => {
              const quoted = req.quotedBy.includes(mySupplierId);
              return (
                <div key={req.id} className="wm-card">
                  <div className="wm-between mb-1">
                    <h4 style={{ fontSize: 14, fontWeight: 700 }}>{req.title}</h4>
                    <span className="wm-pill amber">{req.quantity} {req.unit}</span>
                  </div>
                  <div className="text-xs text-muted">{req.postedBy} · {req.location}</div>
                  <div className="text-xs text-muted mt-1">Species: <strong>{req.species}</strong> · Target: <strong>{req.expectedPrice || 'Open'}</strong> · Req. {req.requiredBy}</div>
                  {req.notes && <p className="text-xs text-subtle mt-1">{req.notes}</p>}
                  <button
                    type="button"
                    disabled={quoted}
                    className="wm-btn wm-btn-primary wm-btn-sm wm-btn-full mt-2"
                    onClick={() => openQuoteForRequirement(req)}
                  >
                    {quoted ? 'Quotation Submitted' : 'Submit Quotation'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );

  // MESSAGES TAB
  const renderMessages = () => (
    <div className="wm-scroll">
      <div className="wm-header">
        <div className="wm-row" style={{ gap: 8 }}>
          <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={() => setSellerTab('home')} aria-label="Back to dashboard">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Buyer Messages</h2>
            <div className="text-xs" style={{ opacity: 0.85 }}>Live synced with Buyer App</div>
          </div>
        </div>
      </div>
      <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {myLeads.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No buyer chats yet" description="Messages appear as soon as a buyer sends an enquiry." />
        ) : (
          myLeads.map(({ enq, resp }) => {
            const msgs = state.messages.filter((m) => m.enquiryId === enq.id && m.supplierId === mySupplierId);
            const last = msgs[msgs.length - 1];
            return (
              <button
                key={enq.id}
                type="button"
                className="wm-card"
                style={{ width: '100%', textAlign: 'left', padding: 12 }}
                onClick={() => setChatTarget({ enquiryId: enq.id, supplierId: mySupplierId })}
              >
                <div className="wm-between">
                  <span className="font-head fw-700 truncate" style={{ fontSize: 14 }}>{enq.buyerName}</span>
                  <span className="text-xs text-subtle">{last?.time || ''}</span>
                </div>
                <div className="text-xs fw-600 mt-1" style={{ color: 'var(--wm-primary)' }}>{enq.title}</div>
                <div className="wm-between mt-1">
                  <span className="text-xs text-muted truncate" style={{ flex: 1 }}>{last?.text || 'No messages yet'}</span>
                  <span className="wm-pill muted" style={{ fontSize: 9.5 }}>{resp.status}</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  // PROFILE TAB
  const renderProfile = () => (
    <div className="wm-scroll">
      <div className="wm-header">
        <div className="wm-header-row" style={{ alignItems: 'flex-start' }}>
          <div className="wm-row" style={{ gap: 10, minWidth: 0, flex: 1, alignItems: 'flex-start' }}>
            <button type="button" className="wm-header-btn" style={{ width: 34, height: 34, marginTop: 2 }} onClick={() => setSellerTab('home')} aria-label="Back to dashboard">
              <ArrowLeft size={16} />
            </button>
            <Avatar
              src={state.sellerProfile.avatar}
              name={state.sellerProfile.companyName}
              preset={state.sellerProfile.avatarPreset}
              size={58}
              ringWidth={2.5}
              borderColor="#e1d4c2"
              showEdit
              onEdit={() => setShowPicSheet(true)}
            />
            <div style={{ minWidth: 0 }}>
              <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>{state.sellerProfile.companyName}</h2>
              <div className="text-xs truncate mt-1" style={{ opacity: 0.88 }}>{state.sellerProfile.sellerType} · +91 {state.sellerProfile.mobile}</div>
              <button
                type="button"
                className="wm-link-btn text-xs mt-1"
                style={{ color: '#fbe0b0', padding: 0 }}
                onClick={() => setShowPicSheet(true)}
              >
                {state.sellerProfile.avatar ? 'Change business logo' : '+ Add business logo / photo'}
              </button>
            </div>
          </div>
          <button type="button" className="wm-header-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
        <div className="wm-row mt-3" style={{ gap: 8, position: 'relative', zIndex: 1 }}>
          <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
            {stats.activeProds} Active
          </span>
          <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
            {stats.openLeads} Open Leads
          </span>
          <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
            {stats.accepted} Accepted
          </span>
        </div>
      </div>

      <div className="wm-section">
        <div className="wm-card">
          <div className="wm-kv"><span className="k">Contact Person</span><span className="v">{state.sellerProfile.name}</span></div>
          <div className="wm-kv"><span className="k">GSTIN</span><span className="v tabular">{state.sellerProfile.gstNumber}</span></div>
          <div className="wm-kv"><span className="k">License</span><span className="v">{state.sellerProfile.regDetails}</span></div>
          <div className="wm-kv"><span className="k">Verification</span><span className="v">{state.sellerProfile.verificationStatus}</span></div>
          <button type="button" className="wm-btn wm-btn-soft wm-btn-sm wm-btn-full mt-2" onClick={() => { setBizForm({ ...state.sellerProfile }); setShowEditBiz(true); }}>
            <Edit3 size={14} /> Edit Business Profile
          </button>
        </div>
      </div>

      <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { icon: ShieldCheck, label: `KYC Status: ${state.sellerProfile.verificationStatus}`, sub: 'Test Pending / Approved / Rejected & Resubmit', onClick: () => setScreen('seller-verify') },
          { icon: Phone, label: 'Change Mobile Number', sub: `+91 ${state.sellerProfile.mobile}`, onClick: () => { setNewMobile(state.sellerProfile.mobile); setNewMobileErr(''); setShowChangeMobile(true); } },
          { icon: TrendingUp, label: 'Analytics & Conversion Report', sub: `${stats.totalViews} views · ${stats.quotesSent} quotes sent`, onClick: () => setShowAnalytics(true) },
          { icon: Package, label: 'Inventory & Warehouses', sub: `${stats.lowStock} low stock · ${stats.outStock} out of stock`, onClick: () => setShowInventory(true) },
          { icon: Crown, label: `Subscription: ${state.sellerProfile.subscription.plan} Plan`, sub: `Renews ${state.sellerProfile.subscription.expiresOn} · Sample`, onClick: () => setShowSub(true) },
          { icon: Megaphone, label: 'Promotions & Boosted Listings', sub: 'Toggle featured & sponsored visibility', onClick: () => setShowPromo(true) },
          { icon: Bell, label: 'Notification Preferences', sub: 'Leads, quotes, chat & expiry alerts', onClick: () => setShowNotifPrefs(true) },
          { icon: HelpCircle, label: 'Support & Complaints', sub: `${state.complaints.length} tickets`, onClick: () => setShowSupport(true) },
          { icon: Repeat, label: 'Switch to Buyer App', sub: 'Send new enquiries to test live sync', onClick: switchRoleLive },
          { icon: RotateCcw, label: 'Replay Splash & Reset Demo', sub: 'Restore sample data', onClick: () => { resetDemo(); replaySplash(); } },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.label} type="button" className="wm-card" style={{ width: '100%', textAlign: 'left', padding: 12 }} onClick={item.onClick}>
              <div className="wm-between">
                <div className="wm-row" style={{ gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 11, background: 'var(--wm-teak-soft)', color: 'var(--wm-teak)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={17} />
                  </div>
                  <div>
                    <div className="text-sm fw-700">{item.label}</div>
                    <div className="text-xs text-muted">{item.sub}</div>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--wm-text-subtle)" />
              </div>
            </button>
          );
        })}

        <div className="wm-grid-2 mt-1">
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={logout}>
            <LogOut size={15} /> Log Out
          </button>
          <button type="button" className="wm-btn wm-btn-danger wm-btn-sm" onClick={() => setShowDeleteConfirm(true)}>
            <XCircle size={15} /> Delete Account
          </button>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'leads', label: 'Leads', icon: Inbox, badge: stats.openLeads },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      <div className="wm-app-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.sellerTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
          >
            {state.sellerTab === 'home' && renderHome()}
            {state.sellerTab === 'products' && renderProducts()}
            {state.sellerTab === 'leads' && renderLeads()}
            {state.sellerTab === 'messages' && renderMessages()}
            {state.sellerTab === 'profile' && renderProfile()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Seller Bottom Nav */}
      <nav className="wm-bottom-nav" aria-label="Seller navigation">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = state.sellerTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`wm-nav-item ${active ? 'active' : ''}`}
              onClick={() => setSellerTab(t.id)}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <motion.div
                  layoutId="sellerNavPill"
                  className="wm-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="wm-nav-icon-wrap">
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                {t.badge > 0 && <span className="wm-nav-badge">{t.badge}</span>}
              </span>
              <span className="wm-nav-label">{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* LEAD DETAILS SHEET */}
      <BottomSheet
        open={!!activeLead}
        onClose={() => setActiveLeadEnqId(null)}
        title={activeLead?.enq.title}
        subtitle={activeLead?.enq.buyerName}
      >
        {activeLead && (() => {
          const { enq, resp } = activeLead;
          const latest = resp.quotations[resp.quotations.length - 1];
          return (
            <>
              <StatusProgress status={resp.status} showTimeline />

              <div className="wm-card-muted mt-3">
                <div className="wm-kv"><span className="k">Quantity</span><span className="v tabular">{enq.quantity} {enq.unit}</span></div>
                <div className="wm-kv"><span className="k">Species / Grade</span><span className="v">{enq.species} ({enq.grade})</span></div>
                <div className="wm-kv"><span className="k">Dimensions</span><span className="v">{enq.dimensions}</span></div>
                <div className="wm-kv"><span className="k">Location</span><span className="v">{enq.location}</span></div>
                <div className="wm-kv"><span className="k">Required By</span><span className="v">{enq.requiredBy}</span></div>
                <div className="wm-kv"><span className="k">Buyer Contact</span><span className="v tabular">{enq.buyerMobile}</span></div>
                {enq.notes && <p className="text-xs text-muted mt-2">{enq.notes}</p>}
              </div>

              <div className="wm-row mt-3" style={{ flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  className="wm-btn wm-btn-outline wm-btn-sm"
                  onClick={() => { setActiveLeadEnqId(null); setChatTarget({ enquiryId: enq.id, supplierId: mySupplierId }); }}
                >
                  <MessageSquare size={13} /> Chat Buyer
                </button>
                {resp.status !== 'Rejected' && resp.status !== 'Closed' && (
                  <button
                    type="button"
                    className="wm-btn wm-btn-primary wm-btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openQuoteModalForLead(enq, resp)}
                  >
                    <ReceiptIndianRupee size={13} /> {latest ? `Revise Quote (v${resp.quotations.length + 1})` : 'Create Quotation'}
                  </button>
                )}
                {['New', 'Viewed', 'Submitted'].includes(resp.status) && (
                  <button
                    type="button"
                    className="wm-btn wm-btn-soft wm-btn-sm"
                    onClick={() => updateLeadStatus(enq.id, mySupplierId, 'In Discussion', 'Lead accepted — reviewing specifications')}
                  >
                    <CheckCircle2 size={13} /> Accept Lead
                  </button>
                )}
                {resp.status === 'Viewed' && (
                  <button
                    type="button"
                    className="wm-btn wm-btn-danger wm-btn-sm"
                    onClick={() => updateLeadStatus(enq.id, mySupplierId, 'Rejected', 'Stock currently unavailable')}
                  >
                    <XCircle size={13} /> Decline
                  </button>
                )}
                {resp.status === 'Accepted' && (
                  <button
                    type="button"
                    className="wm-btn wm-btn-soft wm-btn-sm"
                    onClick={() => updateLeadStatus(enq.id, mySupplierId, 'Closed', 'Direct payment & dispatch completed')}
                  >
                    <CheckCircle2 size={13} /> Mark Deal Closed
                  </button>
                )}
              </div>

              {/* Quotation Version History (Immutable!) */}
              {resp.quotations.length > 0 && (
                <div className="mt-3">
                  <div className="wm-between mb-2">
                    <h4 style={{ fontSize: 13.5, fontWeight: 700 }}>Quotation Versions ({resp.quotations.length})</h4>
                    <SampleBadge text="Locked History" />
                  </div>
                  {[...resp.quotations].reverse().map((q) => {
                    const tot = calcQuoteTotals(q);
                    return (
                      <div key={q.id} className="wm-card-muted mb-2" style={{ padding: 10 }}>
                        <div className="wm-between mb-1">
                          <span className="text-xs fw-700">{q.id} · v{q.version}</span>
                          <span className="text-xs text-subtle">{q.createdAt}</span>
                        </div>
                        <div className="wm-kv"><span className="k">Rate × Qty</span><span className="v tabular">{formatINR(q.rate)} × {q.quantity} = {formatINR(tot.material)}</span></div>
                        <div className="wm-kv"><span className="k">Transport / Discount</span><span className="v tabular">+{formatINR(tot.transport)} / −{formatINR(tot.discount)}</span></div>
                        <div className="wm-kv"><span className="k">GST ({tot.gstRate}% extra)</span><span className="v tabular">{formatINR(tot.gstAmount)}</span></div>
                        <div className="wm-kv"><span className="k fw-700">Grand Total</span><span className="v tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(tot.grandTotal)}</span></div>
                        {q.revisionNote && <div className="text-xs text-muted mt-1">Note: {q.revisionNote}</div>}
                        <button type="button" className="wm-link-btn text-xs mt-1" onClick={() => setPdfModal({ enquiry: enq, supplier: mySupplier, quote: q })}>
                          <FileText size={12} /> View / Download PDF
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Internal seller notes & reminder */}
              <div className="wm-card mt-3">
                <h4 style={{ fontSize: 13.5, fontWeight: 700 }} className="mb-2">Internal Lead Notes &amp; Reminder</h4>
                <textarea className="wm-textarea mb-2" placeholder="Private yard notes..." value={leadNotes} onChange={(e) => setLeadNotes(e.target.value)} />
                <input className="wm-input mb-2" placeholder="Follow-up reminder (e.g. Call on Friday 11 AM)" value={leadReminder} onChange={(e) => setLeadReminder(e.target.value)} />
                <button type="button" className="wm-btn wm-btn-outline wm-btn-sm wm-btn-full" onClick={() => saveLeadMeta(enq.id, mySupplierId, leadNotes, leadReminder)}>
                  Save Notes
                </button>
              </div>
            </>
          );
        })()}
      </BottomSheet>

      {/* CREATE / REVISE QUOTATION MODAL */}
      <BottomSheet
        open={!!quoteModal}
        onClose={() => setQuoteModal(null)}
        title={quoteModal?.mode === 'revise' ? `Revise Quotation (v${quoteModal.version})` : 'Create Quotation'}
        subtitle={quoteModal?.mode === 'revise' ? 'Creates a new immutable version; previous version stays locked' : 'GST is calculated and shown extra'}
      >
        <form onSubmit={submitQuoteForm}>
          {qErr && <div className="wm-alert danger mb-2"><AlertTriangle size={14} /><span>{qErr}</span></div>}
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Rate (₹ / {qForm.unit}) *</label>
              <input className="wm-input tabular" type="number" min="1" value={qForm.rate} onChange={(e) => setQForm({ ...qForm, rate: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Quantity ({qForm.unit}) *</label>
              <input className="wm-input tabular" type="number" min="1" value={qForm.quantity} onChange={(e) => setQForm({ ...qForm, quantity: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Transport (₹)</label>
              <input className="wm-input tabular" type="number" min="0" value={qForm.transport} onChange={(e) => setQForm({ ...qForm, transport: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Discount (₹)</label>
              <input className="wm-input tabular" type="number" min="0" value={qForm.discount} onChange={(e) => setQForm({ ...qForm, discount: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Delivery Timeline</label>
              <input className="wm-input" value={qForm.deliveryDays} onChange={(e) => setQForm({ ...qForm, deliveryDays: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Valid For (Days)</label>
              <input className="wm-input tabular" type="number" min="1" value={qForm.validDays} onChange={(e) => setQForm({ ...qForm, validDays: e.target.value })} />
            </div>
          </div>
          {quoteModal?.mode === 'revise' && (
            <div className="wm-field">
              <label className="wm-label">Revision Reason / Note</label>
              <input className="wm-input" placeholder="e.g. Special discount for 500 CFT order" value={qForm.revisionNote} onChange={(e) => setQForm({ ...qForm, revisionNote: e.target.value })} />
            </div>
          )}
          <div className="wm-field">
            <label className="wm-label">Terms &amp; Conditions</label>
            <textarea className="wm-textarea" value={qForm.terms} onChange={(e) => setQForm({ ...qForm, terms: e.target.value })} />
          </div>

          {/* Live GST-Extra Calculation */}
          <div className="wm-card-muted mb-3">
            <div className="wm-kv"><span className="k">Material Cost</span><span className="v tabular">{formatINR(previewTotals.material)}</span></div>
            <div className="wm-kv"><span className="k">Transport − Discount</span><span className="v tabular">+{formatINR(previewTotals.transport)} / −{formatINR(previewTotals.discount)}</span></div>
            <div className="wm-kv"><span className="k">GST @ {qForm.gstRate}% (Extra)</span><span className="v tabular">{formatINR(previewTotals.gstAmount)}</span></div>
            <div className="wm-divider" />
            <div className="wm-kv" style={{ fontSize: 15 }}>
              <span className="k fw-700">Grand Total (Incl. GST)</span>
              <span className="v tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(previewTotals.grandTotal)}</span>
            </div>
          </div>

          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full">
            {quoteModal?.mode === 'revise' ? `Send Revised Quote v${quoteModal.version}` : 'Send Quotation'}
          </button>
        </form>
      </BottomSheet>

      {/* ADD / EDIT PRODUCT MODAL */}
      <BottomSheet open={showProdForm} onClose={() => setShowProdForm(false)} title={editingProdId ? 'Edit Product' : 'Add New Product'}>
        <form onSubmit={saveProduct}>
          {prodErr && <div className="wm-alert danger mb-2"><AlertTriangle size={14} /><span>{prodErr}</span></div>}
          <div className="wm-field"><label className="wm-label">Product Title *</label><input className="wm-input" value={prodForm.title} onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })} placeholder="e.g. Seasoned Burma Teak Planks" /></div>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Category</label>
              <select className="wm-select" value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="wm-field"><label className="wm-label">Wood Texture</label><select className="wm-select" value={prodForm.tex} onChange={(e) => setProdForm({ ...prodForm, tex: e.target.value })}>{TEXTURE_PRESETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
          </div>
          <WoodTexture tex={prodForm.tex} height={58} radius={12} label="CSS Wood-Grain Preview" />
          <div className="wm-grid-2 mt-2">
            <div className="wm-field"><label className="wm-label">Price (₹) *</label><input className="wm-input tabular" type="number" min="1" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} /></div>
            <div className="wm-field"><label className="wm-label">Unit</label><select className="wm-select" value={prodForm.unit} onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></div>
            <div className="wm-field"><label className="wm-label">Stock Qty</label><input className="wm-input tabular" type="number" min="0" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} /></div>
            <div className="wm-field"><label className="wm-label">MOQ</label><input className="wm-input tabular" type="number" min="1" value={prodForm.moq} onChange={(e) => setProdForm({ ...prodForm, moq: e.target.value })} /></div>
          </div>
          <div className="wm-grid-2">
            <div className="wm-field"><label className="wm-label">Species</label><input className="wm-input" value={prodForm.species} onChange={(e) => setProdForm({ ...prodForm, species: e.target.value })} /></div>
            <div className="wm-field"><label className="wm-label">Grade</label><input className="wm-input" value={prodForm.grade} onChange={(e) => setProdForm({ ...prodForm, grade: e.target.value })} /></div>
          </div>
          <div className="wm-field"><label className="wm-label">Description</label><textarea className="wm-textarea" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} /></div>
          <label className="wm-row wm-card-muted mb-3" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={prodForm.published} onChange={(e) => setProdForm({ ...prodForm, published: e.target.checked })} />
            <span className="text-sm fw-600">Publish immediately to Buyer Catalogue</span>
          </label>
          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full">{editingProdId ? 'Update Product' : 'Add Product'}</button>
        </form>
      </BottomSheet>

      {/* SUBSCRIPTION PLAN MODAL */}
      <BottomSheet open={showSub} onClose={() => setShowSub(false)} title="Subscription Plans" subtitle="Sample pricing — no real payment">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PLANS.map((pl) => {
            const current = state.sellerProfile.subscription.plan === pl.name;
            return (
              <div key={pl.name} className="wm-card" style={{ borderColor: current ? 'var(--wm-primary)' : undefined, borderWidth: current ? 2 : 1 }}>
                <div className="wm-between mb-1">
                  <span className="font-head fw-700" style={{ fontSize: 16 }}>{pl.name}</span>
                  <span className="font-head fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>
                    {pl.price === 0 ? 'Free' : `${formatINR(pl.price)}/${pl.cycle}`}
                  </span>
                </div>
                {pl.perks.map((pk) => <div key={pk} className="text-xs text-muted mt-1">• {pk}</div>)}
                <button
                  type="button"
                  disabled={current}
                  className={`wm-btn wm-btn-sm wm-btn-full mt-2 ${current ? 'wm-btn-soft' : 'wm-btn-primary'}`}
                  onClick={() => upgradeSubscription(pl.name, pl.price)}
                >
                  {current ? 'Current Plan' : `Switch to ${pl.name} (Demo)`}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <div className="wm-between mb-2"><h4 style={{ fontSize: 13.5, fontWeight: 700 }}>Payment History</h4><SampleBadge /></div>
          {state.sellerProfile.subscription.history.map((h) => (
            <div key={h.id} className="wm-card-muted mb-2 wm-between">
              <div><div className="text-xs fw-700">{h.plan}</div><div className="text-xs text-subtle">{h.date}</div></div>
              <div className="text-right"><div className="text-xs fw-700 tabular">{formatINR(h.amount)}</div><span className="wm-pill success">{h.status}</span></div>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* PROMOTIONS MODAL */}
      <BottomSheet open={showPromo} onClose={() => setShowPromo(false)} title="Promotions & Boosts" subtitle="Highlight key stock in Buyer Home">
        {myProducts.map((p) => (
          <div key={p.id} className="wm-card-muted mb-2 wm-between">
            <div style={{ minWidth: 0 }}>
              <div className="text-sm fw-700 truncate">{p.title}</div>
              <div className="text-xs text-muted">{p.views} views · {p.published ? 'Live' : 'Draft'}</div>
            </div>
            <button
              type="button"
              className={`wm-btn wm-btn-sm ${p.sponsored ? 'wm-btn-amber' : 'wm-btn-outline'}`}
              onClick={() => updateProduct(p.id, { sponsored: !p.sponsored, featured: !p.sponsored })}
            >
              {p.sponsored ? 'Boosted' : 'Boost'}
            </button>
          </div>
        ))}
      </BottomSheet>

      {/* EDIT BUSINESS PROFILE */}
      <BottomSheet open={showEditBiz} onClose={() => setShowEditBiz(false)} title="Edit Business Profile">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <Avatar
            src={state.sellerProfile.avatar}
            name={bizForm.companyName || state.sellerProfile.companyName}
            preset={state.sellerProfile.avatarPreset}
            size={60}
            borderColor="var(--wm-amber)"
            showEdit
            onEdit={() => setShowPicSheet(true)}
          />
          <div>
            <div className="text-sm fw-700">Business Logo / Photo</div>
            <button type="button" className="wm-link-btn text-xs" style={{ padding: 0 }} onClick={() => setShowPicSheet(true)}>
              {state.sellerProfile.avatar ? 'Change / Remove logo' : 'Upload from device'}
            </button>
          </div>
        </div>
        <div className="wm-field"><label className="wm-label">Company Name</label><input className="wm-input" value={bizForm.companyName} onChange={(e) => setBizForm({ ...bizForm, companyName: e.target.value })} /></div>
        <div className="wm-field"><label className="wm-label">Seller Type</label><select className="wm-select" value={bizForm.sellerType} onChange={(e) => setBizForm({ ...bizForm, sellerType: e.target.value })}>{SELLER_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="wm-field"><label className="wm-label">Description</label><textarea className="wm-textarea" value={bizForm.description} onChange={(e) => setBizForm({ ...bizForm, description: e.target.value })} /></div>
        <div className="wm-grid-3 mb-3">
          {['Pending', 'Approved', 'Rejected'].map((st) => (
            <button key={st} type="button" className={`wm-chip ${state.sellerProfile.verificationStatus === st ? 'active' : ''}`} style={{ justifyContent: 'center' }} onClick={() => setSellerVerificationStatus(st)}>
              {st}
            </button>
          ))}
        </div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => { updateSellerProfile(bizForm); setShowEditBiz(false); }}>Save Business Profile</button>
      </BottomSheet>

      {/* NOTIFICATIONS */}
      <BottomSheet open={showNotifs} onClose={() => { setShowNotifs(false); markAllNotifsRead('seller'); }} title="Seller Notifications">
        {sellerNotifs.length === 0 ? (
          <EmptyState icon={Bell} title="All caught up" description="New leads and buyer messages appear here." />
        ) : (
          sellerNotifs.map((n) => (
            <div key={n.id} className="wm-card-muted mb-2" style={{ borderColor: !n.read ? 'var(--wm-teak)' : undefined }}>
              <div className="wm-between"><span className="text-sm fw-700">{n.title}</span><span className="text-xs text-subtle">{n.time}</span></div>
              <p className="text-xs text-muted mt-1">{n.body}</p>
            </div>
          ))
        )}
      </BottomSheet>

      {/* SUPPORT */}
      <BottomSheet open={showSupport} onClose={() => setShowSupport(false)} title="Support & Complaints">
        <div className="wm-field"><label className="wm-label">Subject</label><input className="wm-input" value={cmpSubject} onChange={(e) => setCmpSubject(e.target.value)} /></div>
        <div className="wm-field"><label className="wm-label">Details</label><textarea className="wm-textarea" value={cmpDetail} onChange={(e) => setCmpDetail(e.target.value)} /></div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => { if (!cmpSubject.trim()) return toast('Enter subject', 'warning'); submitComplaint(cmpSubject, cmpDetail); setCmpSubject(''); setCmpDetail(''); }}>Submit Ticket</button>
      </BottomSheet>

      {/* PDF PREVIEW */}
      <QuotePDFModal
        open={!!pdfModal}
        onClose={() => setPdfModal(null)}
        {...(pdfModal || {})}
        buyerName={pdfModal?.enquiry?.buyerName || 'Buyer'}
      />

      {/* BUSINESS LOGO / PROFILE PIC SHEET */}
      <ProfilePicSheet
        open={showPicSheet}
        onClose={() => setShowPicSheet(false)}
        title="Business Logo / Profile Photo"
        name={state.sellerProfile.companyName}
        avatar={state.sellerProfile.avatar}
        avatarPreset={state.sellerProfile.avatarPreset}
        onSave={(patch) => updateSellerProfile(patch)}
      />

      {/* ANALYTICS & CONVERSION REPORT */}
      <BottomSheet open={showAnalytics} onClose={() => setShowAnalytics(false)} title="Analytics & Reports" subtitle="Engagement funnel (Sample data)">
        <div className="wm-card-muted mb-3">
          {[
            { label: 'Product Views', val: stats.totalViews, pct: 100 },
            { label: 'Enquiries Received', val: myLeads.length, pct: Math.min(100, Math.round((myLeads.length / Math.max(stats.totalViews, 1)) * 1000)) },
            { label: 'Quotations Sent', val: stats.quotesSent, pct: Math.min(100, Math.round((stats.quotesSent / Math.max(myLeads.length, 1)) * 100)) },
            { label: 'Accepted Deals', val: stats.accepted, pct: Math.min(100, Math.round((stats.accepted / Math.max(stats.quotesSent, 1)) * 100)) },
          ].map((row) => (
            <div key={row.label} className="mb-2">
              <div className="wm-between text-xs mb-1"><span className="fw-700">{row.label}</span><span className="tabular">{row.val}</span></div>
              <div className="wm-progress-track"><div className="wm-progress-fill" style={{ width: `${Math.max(8, row.pct)}%` }} /></div>
            </div>
          ))}
        </div>
        <h4 className="mb-2" style={{ fontSize: 13.5, fontWeight: 700 }}>Top Performing Products</h4>
        {[...myProducts].sort((a, b) => b.views - a.views).slice(0, 4).map((p) => (
          <div key={p.id} className="wm-card-muted wm-between mb-2">
            <span className="text-xs fw-700 truncate" style={{ flex: 1 }}>{p.title}</span>
            <span className="wm-pill primary tabular">{p.views} views</span>
          </div>
        ))}
      </BottomSheet>

      {/* INVENTORY & WAREHOUSES */}
      <BottomSheet open={showInventory} onClose={() => setShowInventory(false)} title="Inventory & Warehouses" subtitle="Stock health across your yards">
        {myProducts.map((p) => (
          <div key={p.id} className="wm-card-muted mb-2">
            <div className="wm-between">
              <div style={{ minWidth: 0 }}>
                <div className="text-sm fw-700 truncate">{p.title}</div>
                <div className="text-xs text-muted">{p.warehouse} · Low alert at {p.lowStockAt} {p.unit}</div>
              </div>
              <span className={`wm-pill ${p.stock === 0 ? 'danger' : p.stock <= p.lowStockAt ? 'warning' : 'success'}`}>
                {p.stock} {p.unit}
              </span>
            </div>
            <div className="wm-row mt-2" style={{ gap: 6 }}>
              <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 50) })}>−50</button>
              <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={() => updateProduct(p.id, { stock: p.stock + 100 })}>+100</button>
              <button type="button" className="wm-btn wm-btn-danger wm-btn-sm" onClick={() => updateProduct(p.id, { stock: 0 })}>Mark Out</button>
            </div>
          </div>
        ))}
      </BottomSheet>

      {/* NOTIFICATION PREFERENCES */}
      <BottomSheet open={showNotifPrefs} onClose={() => setShowNotifPrefs(false)} title="Notification Preferences" center>
        {[
          { key: 'leads', label: 'New Buyer Leads', sub: 'Instant alert on matching enquiries' },
          { key: 'quotes', label: 'Quote Responses', sub: 'Accepted, rejected or revision notes' },
          { key: 'chat', label: 'Buyer Messages', sub: 'Direct chat notifications' },
          { key: 'expiry', label: 'Subscription & Expiry', sub: 'Plan renewal reminders' },
        ].map((p) => (
          <label key={p.key} className="wm-card-muted wm-between mb-2" style={{ cursor: 'pointer' }}>
            <div><div className="text-sm fw-700">{p.label}</div><div className="text-xs text-muted">{p.sub}</div></div>
            <input type="checkbox" checked={!!state.sellerProfile.notifPrefs?.[p.key]} onChange={(e) => updateNotifPrefs('seller', { [p.key]: e.target.checked })} />
          </label>
        ))}
      </BottomSheet>

      {/* CHANGE MOBILE */}
      <BottomSheet open={showChangeMobile} onClose={() => setShowChangeMobile(false)} title="Change Registered Mobile" center>
        <div className="wm-field">
          <label className="wm-label">New 10-digit Mobile</label>
          <input className={`wm-input tabular ${newMobileErr ? 'error' : ''}`} maxLength={10} value={newMobile} onChange={(e) => { setNewMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); setNewMobileErr(''); }} />
          {newMobileErr && <span className="wm-err-text">{newMobileErr}</span>}
        </div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => { if (!/^[6-9]\d{9}$/.test(newMobile)) return setNewMobileErr('Enter a valid 10-digit mobile number.'); changeMobileNumber('seller', newMobile); setShowChangeMobile(false); }}>Update Number</button>
      </BottomSheet>

      {/* DELETE ACCOUNT */}
      <BottomSheet open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Seller Account?" center>
        <p className="text-sm text-muted mb-3">This resets demo data and returns you to Role Selection.</p>
        <div className="wm-grid-2">
          <button type="button" className="wm-btn wm-btn-outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
          <button type="button" className="wm-btn wm-btn-danger" onClick={() => { setShowDeleteConfirm(false); deleteAccount(); }}>Delete</button>
        </div>
      </BottomSheet>
    </>
  );
}
