import React, { useState } from 'react';
import { WishlistItem } from '../../domain/entities/WishlistItem';
import { WishlistRepository } from '../../domain/repositories/WishlistRepository';
import {
  DataSourceMode,
  SimulatedError,
  WishlistApiConfig,
} from '../../data/datasources/WishlistApiDataSource';
import { useWishlist } from '../hooks/useWishlist';
import routeLogoSvg from '../../assets/route-logo.svg';
import iconSearchSvg from '../../assets/icon-search.svg';
import iconCartSvg from '../../assets/icon-cart.svg';
import heartActiveSvg from '../../assets/heart-active.svg';
import navActiveBgSvg from '../../assets/nav-active-bg.svg';
import navHomeSvg from '../../assets/nav-home.svg';
import navCategorySvg from '../../assets/nav-category.svg';
import navHeartSvg from '../../assets/nav-heart.svg';
import navUserSvg from '../../assets/nav-user.svg';

interface WishlistScreenProps {
  repository: WishlistRepository;
  apiConfig: WishlistApiConfig;
  onApplyApiConfig: (next: WishlistApiConfig) => void;
  onRestoreDemoItem?: (item: WishlistItem, index: number) => void;
}

type NavTab = 'home' | 'categories' | 'wishlist' | 'account';

const ERROR_OPTIONS: Array<{ id: SimulatedError; label: string; hint: string }> = [
  { id: 'NONE', label: 'No error (Healthy)', hint: 'Loads Figma wishlist items normally' },
  { id: 'SERVER_ERROR', label: '500 Server Error', hint: 'Shows typed SERVER_ERROR state + Retry' },
  { id: 'UNAUTHORIZED', label: '401 Unauthorized', hint: 'Shows expired/missing token error' },
  { id: 'NOT_FOUND', label: '404 Not Found', hint: 'Shows missing resource error' },
  { id: 'NETWORK_ERROR', label: 'Network Offline', hint: 'Shows connectivity error state' },
  { id: 'ROLLBACK_ON_DELETE', label: 'Fail on Delete (Rollback)', hint: 'Removes item then restores it on 500' },
];

function formatPrice(amount: number, currency: string): string {
  return `${currency} ${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export const WishlistScreen: React.FC<WishlistScreenProps> = ({
  repository,
  apiConfig,
  onApplyApiConfig,
  onRestoreDemoItem,
}) => {
  const {
    items,
    filteredItems,
    isLoading,
    error,
    busyIds,
    addedIds,
    searchQuery,
    cartCount,
    toast,
    setSearchQuery,
    reload,
    removeItem,
    undoRemove,
    moveToCart,
    dismissToast,
  } = useWishlist(repository, onRestoreDemoItem);

  const [activeTab, setActiveTab] = useState<NavTab>('wishlist');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftMode, setDraftMode] = useState<DataSourceMode>(apiConfig.mode);
  const [draftToken, setDraftToken] = useState<string>(apiConfig.token ?? '');
  const [draftError, setDraftError] = useState<SimulatedError>(
    apiConfig.simulatedError ?? 'NONE'
  );

  const openSettings = () => {
    setDraftMode(apiConfig.mode);
    setDraftToken(apiConfig.token ?? '');
    setDraftError(apiConfig.simulatedError ?? 'NONE');
    setSettingsOpen(true);
  };

  const applySettings = () => {
    onApplyApiConfig({
      mode: draftMode,
      baseUrl: apiConfig.baseUrl,
      token: draftToken.trim(),
      simulatedError: draftMode === 'demo' ? draftError : 'NONE',
    });
    setSettingsOpen(false);
  };

  const modeBadgeLabel =
    apiConfig.mode === 'live'
      ? 'Live API'
      : apiConfig.simulatedError && apiConfig.simulatedError !== 'NONE'
        ? 'Demo · Error'
        : 'Demo API';

  return (
    <div className="wishlist-page">
      <div className="wishlist-shell">
        <header className="wishlist-header">
          <div className="wishlist-top-row">
            <img
              src={routeLogoSvg}
              alt="Route"
              className="wishlist-logo"
              width={66}
              height={22}
            />
            <button
              type="button"
              className={`api-mode-pill${apiConfig.mode === 'live' ? ' api-mode-pill--live' : ''}`}
              onClick={openSettings}
              aria-label="Configure API mode or simulate errors"
            >
              <span className="api-mode-dot" aria-hidden="true" />
              {modeBadgeLabel}
            </button>
          </div>

          <div className="wishlist-search-row">
            <label className="wishlist-search-box" aria-label="Search wishlist">
              <img
                src={iconSearchSvg}
                alt=""
                className="wishlist-search-icon"
                width={24}
                height={24}
                aria-hidden="true"
              />
              <input
                type="search"
                className="wishlist-search-input"
                placeholder="what do you search for?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>

            <button
              type="button"
              className="wishlist-cart-btn"
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <img src={iconCartSvg} alt="" width={24} height={24} aria-hidden="true" />
              {cartCount > 0 && <span className="wishlist-cart-badge">{cartCount}</span>}
            </button>
          </div>
        </header>

        <main className="wishlist-content">
          {isLoading ? (
            <div className="wishlist-list" aria-label="Loading wishlist">
              {[0, 1, 2].map((key) => (
                <div key={key} className="wishlist-card wishlist-card--skeleton" aria-hidden="true">
                  <div className="wishlist-thumb shimmer" />
                  <div className="wishlist-card-body">
                    <div className="skeleton-bar skeleton-bar--title shimmer" />
                    <div className="skeleton-bar skeleton-bar--meta shimmer" />
                    <div className="skeleton-row">
                      <div className="skeleton-bar skeleton-bar--price shimmer" />
                      <div className="skeleton-btn shimmer" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <section role="alert" className="wishlist-error-panel">
              <span className="error-code-badge">
                {error.code}
                {error.statusCode ? ` · HTTP ${error.statusCode}` : ''}
              </span>
              <h2 className="error-panel-title">Could not load wishlist</h2>
              <p className="error-panel-msg">{error.message}</p>
              <div className="error-panel-actions">
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="wishlist-empty-btn"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={openSettings}
                  className="error-secondary-btn"
                >
                  API Settings
                </button>
              </div>
            </section>
          ) : items.length === 0 ? (
            <div className="wishlist-empty">
              <p className="wishlist-empty-title">Your wishlist is currently empty.</p>
              <p className="wishlist-empty-sub">Save products you love to see them here.</p>
              <button
                type="button"
                onClick={() => {
                  onApplyApiConfig({ ...apiConfig });
                  void reload();
                }}
                className="wishlist-empty-btn"
              >
                Reload Items
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="wishlist-empty">
              <p className="wishlist-empty-title">No matching products</p>
              <p className="wishlist-empty-sub">Try searching with a different keyword.</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="wishlist-empty-btn"
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul className="wishlist-list">
              {filteredItems.map((item) => {
                const isBusy = busyIds.has(item.productId);
                const isAdded = addedIds.has(item.productId);
                return (
                  <li key={item.id} className="wishlist-card">
                    <div className="wishlist-thumb">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className={`product-image ${item.imageClassName ?? 'product-image--cover'}`}
                      />
                    </div>

                    <div className="wishlist-card-body">
                      <div className="wishlist-card-top">
                        <h2 className="wishlist-card-title">{item.title}</h2>
                        <button
                          type="button"
                          className="wishlist-heart-btn"
                          disabled={isBusy}
                          onClick={() => void removeItem(item.productId)}
                          aria-label={`Remove ${item.title} from wishlist`}
                        >
                          <img
                            src={heartActiveSvg}
                            alt=""
                            className="wishlist-heart-img"
                            width={50}
                            height={50}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className="wishlist-color-row">
                        <img
                          src={item.colorDotUrl}
                          alt=""
                          width={15}
                          height={15}
                          className="wishlist-color-dot"
                          aria-hidden="true"
                        />
                        <span className="wishlist-color-label">{item.colorLabel}</span>
                      </div>

                      <div className="wishlist-card-bottom">
                        <div className="wishlist-price-row">
                          <span className="wishlist-price-current">
                            {formatPrice(item.price, item.currency)}
                          </span>
                          {item.oldPrice !== undefined && item.oldPrice > item.price && (
                            <span className="wishlist-price-old">
                              {formatPrice(item.oldPrice, item.currency)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          className={`wishlist-add-btn${isAdded ? ' wishlist-add-btn--added' : ''}`}
                          disabled={!item.inStock || isBusy}
                          onClick={() => void moveToCart(item.productId)}
                        >
                          {isBusy ? (
                            <span className="btn-spinner" aria-hidden="true" />
                          ) : isAdded ? (
                            'Added ✓'
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </main>

        {toast && (
          <div className={`wishlist-toast wishlist-toast--${toast.tone}`} role="status">
            <span className="wishlist-toast-text">{toast.message}</span>
            {toast.undoItem && (
              <button type="button" className="wishlist-toast-undo" onClick={undoRemove}>
                Undo
              </button>
            )}
            <button
              type="button"
              className="wishlist-toast-close"
              onClick={dismissToast}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}

        <nav className="wishlist-bottom-nav" aria-label="Bottom navigation">
          <button
            type="button"
            className={`nav-item${activeTab === 'home' ? ' nav-item--active' : ''}`}
            onClick={() => setActiveTab('home')}
            aria-label="Home"
            aria-current={activeTab === 'home' ? 'page' : undefined}
          >
            {activeTab === 'home' && (
              <img src={navActiveBgSvg} alt="" className="nav-active-bg" width={40} height={40} />
            )}
            <img src={navHomeSvg} alt="" className="nav-icon" width={24} height={24} />
          </button>

          <button
            type="button"
            className={`nav-item${activeTab === 'categories' ? ' nav-item--active' : ''}`}
            onClick={() => setActiveTab('categories')}
            aria-label="Categories"
            aria-current={activeTab === 'categories' ? 'page' : undefined}
          >
            {activeTab === 'categories' && (
              <img src={navActiveBgSvg} alt="" className="nav-active-bg" width={40} height={40} />
            )}
            <img src={navCategorySvg} alt="" className="nav-icon" width={24} height={24} />
          </button>

          <button
            type="button"
            className={`nav-item${activeTab === 'wishlist' ? ' nav-item--active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
            aria-label="Wishlist"
            aria-current={activeTab === 'wishlist' ? 'page' : undefined}
          >
            {activeTab === 'wishlist' && (
              <img src={navActiveBgSvg} alt="" className="nav-active-bg" width={40} height={40} />
            )}
            <img src={navHeartSvg} alt="" className="nav-icon nav-icon--heart" width={24} height={24} />
          </button>

          <button
            type="button"
            className={`nav-item${activeTab === 'account' ? ' nav-item--active' : ''}`}
            onClick={() => setActiveTab('account')}
            aria-label="Account"
            aria-current={activeTab === 'account' ? 'page' : undefined}
          >
            {activeTab === 'account' && (
              <img src={navActiveBgSvg} alt="" className="nav-active-bg" width={40} height={40} />
            )}
            <img src={navUserSvg} alt="" className="nav-icon" width={24} height={24} />
          </button>
        </nav>

        {settingsOpen && (
          <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}>
            <div
              className="modal-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="API & Error Handling Settings"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <h2>API &amp; Error Simulator</h2>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="mode-toggle">
                <button
                  type="button"
                  className={`mode-toggle-btn${draftMode === 'demo' ? ' mode-toggle-btn--active' : ''}`}
                  onClick={() => setDraftMode('demo')}
                >
                  Demo Mock Data
                </button>
                <button
                  type="button"
                  className={`mode-toggle-btn${draftMode === 'live' ? ' mode-toggle-btn--active' : ''}`}
                  onClick={() => setDraftMode('live')}
                >
                  Live Route API
                </button>
              </div>

              {draftMode === 'demo' ? (
                <div className="error-sim-list">
                  {ERROR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`error-sim-option${draftError === opt.id ? ' error-sim-option--active' : ''}`}
                      onClick={() => setDraftError(opt.id)}
                    >
                      <strong>{opt.label}</strong>
                      <span>{opt.hint}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="live-api-box">
                  <p className="live-api-note">
                    Endpoint: <code>https://ecommerce.routemisr.com/api/v1/wishlist</code>
                  </p>
                  <label className="live-token-label">
                    <span>Route JWT Token</span>
                    <input
                      type="text"
                      value={draftToken}
                      onChange={(e) => setDraftToken(e.target.value)}
                      placeholder="Paste token from Route API login..."
                    />
                  </label>
                </div>
              )}

              <button type="button" className="modal-apply-btn" onClick={applySettings}>
                Apply &amp; Reload
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
