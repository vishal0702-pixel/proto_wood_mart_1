import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  Send,
  Paperclip,
  Image,
  FileText,
  Mic,
  BookOpen,
  ReceiptIndianRupee,
} from 'lucide-react';
import { useWoodMart } from '../store/useWoodMartStore.jsx';
import { StatusProgress } from './UI.jsx';
import { Avatar } from './Avatar.jsx';

export default function ChatView({ enquiryId, supplierId, onBack, onOpenQuote }) {
  const { state, sendMessage, toast } = useWoodMart();
  const [text, setText] = useState('');
  const [showAttach, setShowAttach] = useState(false);
  const endRef = useRef(null);

  const enquiry = state.enquiries.find((e) => e.id === enquiryId);
  const supplier = state.suppliers.find((s) => s.id === supplierId);
  const response = enquiry?.responses.find((r) => r.supplierId === supplierId);
  const thread = state.messages.filter(
    (m) => m.enquiryId === enquiryId && m.supplierId === supplierId
  );

  const isBuyer = state.role === 'buyer';
  const partnerName = isBuyer ? supplier?.name || 'Supplier' : enquiry?.buyerName || 'Buyer';
  const partnerPhone = isBuyer ? supplier?.mobile : enquiry?.buyerMobile;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.length]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!text.trim()) return;
    sendMessage(enquiryId, supplierId, text.trim());
    setText('');
  };

  const quickAttach = (label, type) => {
    sendMessage(enquiryId, supplierId, label, type);
    setShowAttach(false);
    toast('Attachment shared in chat (Sample)');
  };

  return (
    <div className="wm-chat-wrap" style={{ background: 'var(--wm-bg)' }}>
      {/* Chat header */}
      <div className="wm-header" style={{ padding: '10px 12px' }}>
        <div className="wm-header-row">
          <div className="wm-row" style={{ gap: 8, minWidth: 0, flex: 1 }}>
            <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={onBack} aria-label="Back to messages">
              <ArrowLeft size={16} />
            </button>
            <Avatar
              src={isBuyer && supplierId === state.activeSellerId ? state.sellerProfile.avatar : (!isBuyer ? state.buyerProfile.avatar : null)}
              name={partnerName}
              preset={isBuyer ? 'maroon' : state.buyerProfile.avatarPreset}
              size={34}
              ringWidth={1.5}
            />
            <div style={{ minWidth: 0 }}>
              <div className="font-head fw-700 truncate" style={{ fontSize: 14 }}>{partnerName}</div>
              <div className="wm-row" style={{ gap: 5, fontSize: 10.5, opacity: 0.88 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#5fd38a', flexShrink: 0 }} />
                <span className="truncate">Online · {enquiry?.title || 'Enquiry Thread'}</span>
              </div>
            </div>
          </div>
          <div className="wm-row" style={{ gap: 5 }}>
            <button
              type="button"
              className="wm-header-btn"
              style={{ width: 34, height: 34 }}
              onClick={() => toast(`Calling ${partnerPhone || '+91 98930 11224'} (Simulated)`)}
              aria-label="Call"
            >
              <Phone size={15} />
            </button>
            <button
              type="button"
              className="wm-header-btn"
              style={{ width: 34, height: 34, background: 'rgba(37, 211, 102, 0.22)' }}
              onClick={() => toast(`Opening WhatsApp chat with ${partnerName} (Simulated)`)}
              aria-label="WhatsApp"
            >
              <MessageCircle size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Linked enquiry status strip */}
      {response && (
        <div style={{ padding: '8px 12px', background: 'var(--wm-card)', borderBottom: '1px solid var(--wm-border)', flexShrink: 0 }}>
          <div className="wm-between" style={{ gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <StatusProgress status={response.status} compact />
            </div>
            {response.quotations.length > 0 && onOpenQuote && (
              <button
                type="button"
                className="wm-btn wm-btn-soft wm-btn-sm"
                style={{ minHeight: 30, padding: '4px 9px', fontSize: 11 }}
                onClick={() => onOpenQuote(enquiryId, supplierId)}
              >
                <ReceiptIndianRupee size={12} /> Quote v{response.quotations.length}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Messages list */}
      <div className="wm-chat-messages">
        {thread.map((msg) => {
          if (msg.type === 'system') {
            return (
              <div key={msg.id} className="wm-bubble system">
                {msg.text}
              </div>
            );
          }
          const isMe = msg.sender === state.role;
          return (
            <div key={msg.id} className={`wm-bubble ${isMe ? 'me' : 'other'}`}>
              {msg.type === 'quote' && (
                <div className="wm-row mb-1" style={{ gap: 4, fontSize: 11, fontWeight: 700, opacity: 0.92 }}>
                  <ReceiptIndianRupee size={12} /> Quotation Card
                </div>
              )}
              {msg.type === 'file' && (
                <div className="wm-row mb-1" style={{ gap: 4, fontSize: 11, fontWeight: 700 }}>
                  <FileText size={12} /> Shared Attachment
                </div>
              )}
              {msg.type === 'voice' && (
                <div className="wm-row mb-1" style={{ gap: 5, fontSize: 11, fontWeight: 700 }}>
                  <Mic size={12} /> Voice Note (0:14)
                </div>
              )}
              <div>{msg.text}</div>
              <div className="wm-bubble-meta">{msg.time}</div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Attachment popover */}
      {showAttach && (
        <div style={{ padding: '8px 10px', background: 'var(--wm-card-muted)', borderTop: '1px solid var(--wm-border)', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flexDirection: 'column', minHeight: 54, padding: 6, gap: 3, fontSize: 10 }} onClick={() => quickAttach('Timber_Yard_Moisture_Check.jpg', 'file')}>
            <Image size={15} /> Photo
          </button>
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flexDirection: 'column', minHeight: 54, padding: 6, gap: 3, fontSize: 10 }} onClick={() => quickAttach('Specification_Cutlist.pdf', 'file')}>
            <FileText size={15} /> PDF Doc
          </button>
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flexDirection: 'column', minHeight: 54, padding: 6, gap: 3, fontSize: 10 }} onClick={() => quickAttach('WoodMart_Teak_Catalogue_2026.pdf', 'file')}>
            <BookOpen size={15} /> Catalogue
          </button>
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flexDirection: 'column', minHeight: 54, padding: 6, gap: 3, fontSize: 10 }} onClick={() => quickAttach('“We can finalize inspection tomorrow morning at 10 AM.”', 'voice')}>
            <Mic size={15} /> Voice
          </button>
        </div>
      )}

      {/* Composer */}
      <form className="wm-chat-composer" onSubmit={handleSend}>
        <button
          type="button"
          className="wm-icon-btn"
          onClick={() => setShowAttach((v) => !v)}
          aria-label="Toggle attachments"
        >
          <Paperclip size={16} />
        </button>
        <input
          className="wm-input"
          style={{ minHeight: 40, padding: '8px 12px' }}
          placeholder={`Message ${isBuyer ? 'supplier' : 'buyer'}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Chat message"
        />
        <button
          type="submit"
          className="wm-btn wm-btn-primary"
          style={{ minHeight: 40, width: 42, padding: 0, borderRadius: 12, flexShrink: 0 }}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
