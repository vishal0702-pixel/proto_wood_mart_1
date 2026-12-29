import React from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Wifi,
  BatteryCharging,
  Sun,
  Moon,
  Repeat,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Building2,
} from 'lucide-react';
import { WoodMartProvider, useWoodMart } from './store/useWoodMartStore.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import EntryFlow from './components/EntryFlow.jsx';
import BuyerApp from './components/BuyerApp.jsx';
import SellerApp from './components/SellerApp.jsx';
import { ToastContainer } from './components/UI.jsx';
import { BrandEmblem } from './components/BrandMark.jsx';

class ScreenErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong' };
  }
  componentDidCatch() {
    // Keep error visible inside phone frame for quick recovery
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, textAlign: 'center', margin: 'auto' }}>
          <h3 style={{ marginBottom: 8 }}>Display Recovery</h3>
          <p className="text-xs text-muted mb-3">{this.state.message}</p>
          <button
            type="button"
            className="wm-btn wm-btn-primary wm-btn-sm"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onRecover?.();
            }}
          >
            Return to Role Selection
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PrototypeShell() {
  const {
    state,
    toasts,
    dismissToast,
    toggleTheme,
    switchRoleLive,
    setScreen,
    replaySplash,
    resetDemo,
    setRole,
  } = useWoodMart();

  const isSplash = state.screen === 'splash';
  const isApp = state.screen === 'app';
  const isEntry = !isSplash && !isApp;

  return (
    <div className="wm-stage">
      {/* Desktop Studio Controls Rail */}
      <aside className="wm-studio-rail" aria-label="Prototype Controls">
        <div className="wm-rail-card">
          <div className="wm-row" style={{ gap: 10 }}>
            <BrandEmblem size={42} idPrefix="rail" />
            <div>
              <div className="font-head fw-700" style={{ fontSize: 16 }}>WoodMart</div>
              <div className="text-xs text-muted">B2B Timber Prototype</div>
            </div>
          </div>
          <p className="text-xs text-muted mt-2" style={{ lineHeight: 1.5 }}>
            Interactive Buyer &amp; Seller mobile apps sharing live state. Send an enquiry as Buyer and switch to Seller to quote!
          </p>
        </div>

        <div className="wm-rail-card">
          <div className="wm-rail-title">Live Controls</div>
          <div className="wm-rail-actions">
            <button
              type="button"
              className={`wm-rail-btn ${state.role === 'buyer' && isApp ? 'active' : ''}`}
              onClick={() => setRole('buyer', true)}
            >
              <span className="wm-row"><ShoppingBag size={15} /> Buyer App</span>
              <span className="text-xs">{state.buyerLoggedIn ? 'Signed In' : 'Guest'}</span>
            </button>
            <button
              type="button"
              className={`wm-rail-btn ${state.role === 'seller' && isApp ? 'active' : ''}`}
              onClick={() => setRole('seller', true)}
            >
              <span className="wm-row"><Building2 size={15} /> Seller App</span>
              <span className="text-xs">{state.sellerLoggedIn ? 'Signed In' : 'Demo'}</span>
            </button>
            <button type="button" className="wm-rail-btn" onClick={toggleTheme}>
              <span className="wm-row">
                {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {state.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </button>
            <button type="button" className="wm-rail-btn" onClick={replaySplash}>
              <span className="wm-row"><Sparkles size={15} /> Replay Splash</span>
            </button>
            <button type="button" className="wm-rail-btn" onClick={() => setScreen('role')}>
              <span className="wm-row"><Repeat size={15} /> Buyer / Seller Gate</span>
            </button>
            <button type="button" className="wm-rail-btn" onClick={resetDemo}>
              <span className="wm-row"><RotateCcw size={15} /> Reset Sample Data</span>
            </button>
          </div>
        </div>

        <div className="wm-rail-card">
          <div className="wm-rail-title">Bhopal Sample Scenario</div>
          <div className="text-xs text-muted" style={{ lineHeight: 1.55 }}>
            <div><strong>Buyer:</strong> 500 CFT Premium Teak (15 Jan)</div>
            <div><strong>Sup. A:</strong> ₹2,500/CFT (₹12,50,000)</div>
            <div><strong>Sup. B:</strong> ₹2,350/CFT (₹11,75,000 + ₹10,000 tr.)</div>
            <div><strong>Sup. C:</strong> ₹2,450/CFT (₹12,25,000)</div>
            <div className="mt-1" style={{ opacity: 0.85 }}>All figures labeled sample data; GST 18% extra.</div>
          </div>
        </div>
      </aside>

      {/* Tablet / Narrow-desktop Quick Bar */}
      <div className="wm-mobile-toolbar">
        <button type="button" className="primary" onClick={switchRoleLive}>
          <Repeat size={12} /> {state.role === 'buyer' ? 'Seller' : 'Buyer'}
        </button>
        <button type="button" onClick={toggleTheme}>
          {state.theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />} Theme
        </button>
        <button type="button" onClick={replaySplash}>
          <Sparkles size={12} /> Splash
        </button>
        <button type="button" onClick={resetDemo}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {/* Mobile Phone Frame (max 400 x 820 px) */}
      <main className="wm-phone-shell" aria-label="WoodMart Mobile Prototype">
        <div className="wm-phone-screen">
          {/* Status bar inside phone */}
          <div className={`wm-statusbar ${isSplash ? 'splash' : isEntry ? 'light' : ''}`}>
            <span>3:12</span>
            <div className="wm-notch-pill" aria-hidden="true" />
            <div className="wm-row" style={{ gap: 5 }}>
              <Wifi size={12} />
              <BatteryCharging size={14} />
            </div>
          </div>

          {/* Active Screen — NO AnimatePresence mode="wait" so logout & switches NEVER hang blank! */}
          <div className="wm-app-body">
            <ScreenErrorBoundary onRecover={() => setScreen('role')}>
              {isSplash && (
                <SplashScreen
                  key="splash"
                  onFinish={() => setScreen('role')}
                />
              )}

              {isEntry && (
                <motion.div
                  key="entry-flow"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}
                >
                  <EntryFlow />
                </motion.div>
              )}

              {isApp && state.role === 'buyer' && (
                <motion.div
                  key="buyer-app"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}
                >
                  <BuyerApp />
                </motion.div>
              )}

              {isApp && state.role === 'seller' && (
                <motion.div
                  key="seller-app"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%' }}
                >
                  <SellerApp />
                </motion.div>
              )}
            </ScreenErrorBoundary>

            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WoodMartProvider>
        <PrototypeShell />
      </WoodMartProvider>
    </MotionConfig>
  );
}
