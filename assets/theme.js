(function () {
  'use strict';

  const Terra = {};

  const SELECTORS = {
    header: '[data-header]',
    headerInner: '[data-header-inner]',
    mobileToggle: '[data-mobile-toggle]',
    mobileDrawer: '[data-mobile-drawer]',
    mobileDrawerClose: '[data-mobile-drawer-close]',
    mobileDrawerOverlay: '[data-mobile-drawer-overlay]',
    megaMenu: '[data-mega-menu]',
    megaMenuTrigger: '[data-mega-menu-trigger]',
    megaMenuPanel: '[data-mega-menu-panel]',
    megaMenuAccordion: '[data-mega-menu-accordion]',
    cartDrawer: '[data-cart-drawer]',
    cartDrawerOpen: '[data-cart-drawer-open]',
    cartDrawerClose: '[data-cart-drawer-close]',
    cartDrawerOverlay: '[data-cart-drawer-overlay]',
    cartDrawerBody: '[data-cart-drawer-body]',
    cartCount: '[data-cart-count]',
    cartTotal: '[data-cart-total]',
    addToCart: '[data-add-to-cart]',
    cartItem: '[data-cart-item]',
    cartItemRemove: '[data-cart-item-remove]',
    cartItemQuantity: '[data-cart-item-quantity]',
    productForm: '[data-product-form]',
    variantSelect: '[data-variant-select]',
    variantOption: '[data-variant-option]',
    productPrice: '[data-product-price]',
    productComparePrice: '[data-product-compare-price]',
    productImage: '[data-product-image]',
    productGallery: '[data-product-gallery]',
    productThumbnail: '[data-product-thumbnail]',
    productZoom: '[data-product-zoom]',
    quickView: '[data-quick-view]',
    quickViewModal: '[data-quick-view-modal]',
    quickViewClose: '[data-quick-view-close]',
    quickViewContent: '[data-quick-view-content]',
    wishlistToggle: '[data-wishlist-toggle]',
    wishlistCount: '[data-wishlist-count]',
    quantitySelector: '[data-quantity-selector]',
    quantityMinus: '[data-quantity-minus]',
    quantityPlus: '[data-quantity-plus]',
    quantityInput: '[data-quantity-input]',
    accordion: '[data-accordion]',
    accordionTrigger: '[data-accordion-trigger]',
    accordionContent: '[data-accordion-content]',
    predictiveSearch: '[data-predictive-search]',
    searchInput: '[data-search-input]',
    searchResults: '[data-search-results]',
    searchClose: '[data-search-close]',
    announcementBar: '[data-announcement-bar]',
    announcementClose: '[data-announcement-close]',
    newsletterForm: '[data-newsletter-form]',
    scrollReveal: '[data-scroll-reveal]',
    smoothScroll: '[data-smooth-scroll]',
    lazyImage: '[data-lazy-image]',
    shippingBar: '[data-shipping-bar]',
    shippingBarFill: '[data-shipping-bar-fill]',
    shippingBarMessage: '[data-shipping-bar-message]',
    recommendations: '[data-recommendations]',
    freeShippingThreshold: '[data-free-shipping-threshold]'
  };

  const CLASSES = {
    active: 'is-active',
    open: 'is-open',
    visible: 'is-visible',
    hidden: 'is-hidden',
    scrolled: 'is-scrolled',
    locked: 'scroll-locked',
    loading: 'is-loading',
    loaded: 'is-loaded',
    revealed: 'is-revealed',
    zoomed: 'is-zoomed',
    noTransition: 'no-transition',
    headerTransparent: 'header--transparent',
    headerSolid: 'header--solid'
  };

  const KEYS = {
    escape: 'Escape',
    tab: 'Tab',
    enter: 'Enter',
    space: ' ',
    arrowUp: 'ArrowUp',
    arrowDown: 'ArrowDown'
  };

  const CART_ROUTES = {
    add: '/cart/add.js',
    change: '/cart/change.js',
    update: '/cart/update.js',
    get: '/cart.js'
  };

  const FETCH_HEADERS = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };

  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.from((scope || document).querySelectorAll(selector));
  }

  function on(el, event, handler, options) {
    if (el) el.addEventListener(event, handler, options || false);
  }

  function off(el, event, handler, options) {
    if (el) el.removeEventListener(event, handler, options || false);
  }

  function delegate(parent, event, selector, handler) {
    on(parent, event, function (e) {
      var target = e.target.closest(selector);
      if (target && parent.contains(target)) {
        handler.call(target, e, target);
      }
    });
  }

  function lockScroll() {
    document.body.classList.add(CLASSES.locked);
    document.body.style.paddingRight = getScrollbarWidth() + 'px';
  }

  function unlockScroll() {
    document.body.classList.remove(CLASSES.locked);
    document.body.style.paddingRight = '';
  }

  function getScrollbarWidth() {
    return window.innerWidth - document.documentElement.clientWidth;
  }

  function trapFocus(container) {
    var focusable = container.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input:not([type="hidden"]), select, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    function handleTab(e) {
      if (e.key !== KEYS.tab) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    on(container, 'keydown', handleTab);
    first.focus();
    return function () {
      off(container, 'keydown', handleTab);
    };
  }

  function formatMoney(cents) {
    if (typeof Shopify !== 'undefined' && Shopify.formatMoney) {
      return Shopify.formatMoney(cents, Shopify.money_format);
    }
    return (cents / 100).toLocaleString(undefined, {
      style: 'currency',
      currency: window.Shopify && window.Shopify.currency && window.Shopify.currency.active ? window.Shopify.currency.active : 'EUR'
    });
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait);
    };
  }

  function fetchJSON(url, options) {
    return fetch(url, options).then(function (res) {
      if (!res.ok) throw new Error(res.statusText);
      return res.json();
    });
  }

  Terra.StickyHeader = (function () {
    var header;
    var scrollThreshold = 50;
    var lastScroll = 0;

    function init() {
      header = qs(SELECTORS.header);
      if (!header) return;
      scrollThreshold = parseInt(header.dataset.scrollThreshold, 10) || 50;
      on(window, 'scroll', onScroll, { passive: true });
      onScroll();
    }

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (y > scrollThreshold) {
        header.classList.add(CLASSES.scrolled);
        header.classList.remove(CLASSES.headerTransparent);
        header.classList.add(CLASSES.headerSolid);
      } else {
        header.classList.remove(CLASSES.scrolled);
        if (header.dataset.transparent === 'true') {
          header.classList.add(CLASSES.headerTransparent);
          header.classList.remove(CLASSES.headerSolid);
        }
      }
      lastScroll = y;
    }

    return { init: init };
  })();

  Terra.MobileNav = (function () {
    var drawer;
    var overlay;
    var releaseFocus;
    var previousFocus;

    function init() {
      drawer = qs(SELECTORS.mobileDrawer);
      overlay = qs(SELECTORS.mobileDrawerOverlay);
      if (!drawer) return;

      delegate(document, 'click', SELECTORS.mobileToggle, function (e) {
        e.preventDefault();
        open();
      });

      delegate(document, 'click', SELECTORS.mobileDrawerClose, function (e) {
        e.preventDefault();
        close();
      });

      if (overlay) {
        on(overlay, 'click', function () {
          close();
        });
      }

      on(document, 'keydown', function (e) {
        if (e.key === KEYS.escape && drawer.classList.contains(CLASSES.open)) {
          close();
        }
      });
    }

    function open() {
      previousFocus = document.activeElement;
      drawer.classList.add(CLASSES.open);
      if (overlay) overlay.classList.add(CLASSES.visible);
      lockScroll();
      releaseFocus = trapFocus(drawer);
      drawer.setAttribute('aria-hidden', 'false');
    }

    function close() {
      drawer.classList.remove(CLASSES.open);
      if (overlay) overlay.classList.remove(CLASSES.visible);
      unlockScroll();
      if (releaseFocus) releaseFocus();
      drawer.setAttribute('aria-hidden', 'true');
      if (previousFocus) previousFocus.focus();
    }

    return { init: init, open: open, close: close };
  })();

  Terra.MegaMenu = (function () {
    var triggers;
    var activePanel;
    var hideTimer;
    var isMobile = function () { return window.innerWidth < 1024; };

    function init() {
      triggers = qsa(SELECTORS.megaMenuTrigger);
      if (triggers.length === 0) return;
      initDesktop();
      initMobileAccordion();
    }

    function initDesktop() {
      triggers.forEach(function (trigger) {
        var panel = trigger.nextElementSibling || qs(trigger.dataset.megaMenuTarget);
        if (!panel) return;

        on(trigger, 'mouseenter', function () {
          if (isMobile()) return;
          clearTimeout(hideTimer);
          showPanel(panel, trigger);
        });

        on(trigger, 'mouseleave', function () {
          if (isMobile()) return;
          hideTimer = setTimeout(function () {
            hidePanel(panel, trigger);
          }, 200);
        });

        on(panel, 'mouseenter', function () {
          if (isMobile()) return;
          clearTimeout(hideTimer);
        });

        on(panel, 'mouseleave', function () {
          if (isMobile()) return;
          hideTimer = setTimeout(function () {
            hidePanel(panel, trigger);
          }, 200);
        });

        on(trigger, 'keydown', function (e) {
          if (isMobile()) return;
          if (e.key === KEYS.enter || e.key === KEYS.space) {
            e.preventDefault();
            if (panel.classList.contains(CLASSES.active)) {
              hidePanel(panel, trigger);
            } else {
              showPanel(panel, trigger);
            }
          }
          if (e.key === KEYS.escape) {
            hidePanel(panel, trigger);
            trigger.focus();
          }
        });
      });
    }

    function initMobileAccordion() {
      delegate(document, 'click', SELECTORS.megaMenuAccordion, function (e, target) {
        if (!isMobile()) return;
        e.preventDefault();
        var panel = target.nextElementSibling;
        if (!panel) return;
        var isOpen = target.getAttribute('aria-expanded') === 'true';
        target.setAttribute('aria-expanded', String(!isOpen));
        panel.classList.toggle(CLASSES.active);
        if (!isOpen) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
        } else {
          panel.style.maxHeight = '0';
        }
      });
    }

    function showPanel(panel, trigger) {
      if (activePanel && activePanel !== panel) {
        hidePanel(activePanel, activePanel._trigger);
      }
      panel.classList.add(CLASSES.active);
      panel._trigger = trigger;
      trigger.setAttribute('aria-expanded', 'true');
      activePanel = panel;
    }

    function hidePanel(panel, trigger) {
      panel.classList.remove(CLASSES.active);
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (activePanel === panel) activePanel = null;
    }

    return { init: init };
  })();

  Terra.CartDrawer = (function () {
    var drawer;
    var overlay;
    var body;
    var releaseFocus;
    var previousFocus;

    function init() {
      drawer = qs(SELECTORS.cartDrawer);
      overlay = qs(SELECTORS.cartDrawerOverlay);
      body = qs(SELECTORS.cartDrawerBody);
      if (!drawer) return;

      delegate(document, 'click', SELECTORS.cartDrawerOpen, function (e) {
        e.preventDefault();
        open();
      });

      delegate(document, 'click', SELECTORS.cartDrawerClose, function (e) {
        e.preventDefault();
        close();
      });

      if (overlay) {
        on(overlay, 'click', function () { close(); });
      }

      on(document, 'keydown', function (e) {
        if (e.key === KEYS.escape && drawer.classList.contains(CLASSES.open)) {
          close();
        }
      });

      delegate(document, 'click', SELECTORS.cartItemRemove, function (e, target) {
        e.preventDefault();
        var key = target.dataset.lineItemKey;
        if (key) removeItem(key);
      });

      delegate(document, 'change', SELECTORS.cartItemQuantity, function (e, target) {
        var key = target.dataset.lineItemKey;
        var qty = parseInt(target.value, 10);
        if (key && qty >= 0) changeItem(key, qty);
      });

      refreshCart();
    }

    function open() {
      previousFocus = document.activeElement;
      drawer.classList.add(CLASSES.open);
      if (overlay) overlay.classList.add(CLASSES.visible);
      lockScroll();
      releaseFocus = trapFocus(drawer);
      drawer.setAttribute('aria-hidden', 'false');
      refreshCart();
    }

    function close() {
      drawer.classList.remove(CLASSES.open);
      if (overlay) overlay.classList.remove(CLASSES.visible);
      unlockScroll();
      if (releaseFocus) releaseFocus();
      drawer.setAttribute('aria-hidden', 'true');
      if (previousFocus) previousFocus.focus();
    }

    function addItem(formData) {
      drawer && drawer.classList.add(CLASSES.loading);
      return fetchJSON(CART_ROUTES.add, {
        method: 'POST',
        headers: FETCH_HEADERS,
        body: JSON.stringify(formData)
      }).then(function () {
        return refreshCart();
      }).then(function () {
        open();
        drawer && drawer.classList.remove(CLASSES.loading);
      }).catch(function (err) {
        drawer && drawer.classList.remove(CLASSES.loading);
        console.error(err);
      });
    }

    function changeItem(key, quantity) {
      drawer && drawer.classList.add(CLASSES.loading);
      return fetchJSON(CART_ROUTES.change, {
        method: 'POST',
        headers: FETCH_HEADERS,
        body: JSON.stringify({ id: key, quantity: quantity })
      }).then(function () {
        return refreshCart();
      }).then(function () {
        drawer && drawer.classList.remove(CLASSES.loading);
      }).catch(function (err) {
        drawer && drawer.classList.remove(CLASSES.loading);
        console.error(err);
      });
    }

    function removeItem(key) {
      return changeItem(key, 0);
    }

    function updateCart(updates) {
      drawer && drawer.classList.add(CLASSES.loading);
      return fetchJSON(CART_ROUTES.update, {
        method: 'POST',
        headers: FETCH_HEADERS,
        body: JSON.stringify({ updates: updates })
      }).then(function () {
        return refreshCart();
      }).then(function () {
        drawer && drawer.classList.remove(CLASSES.loading);
      }).catch(function (err) {
        drawer && drawer.classList.remove(CLASSES.loading);
        console.error(err);
      });
    }

    function refreshCart() {
      return fetchJSON(CART_ROUTES.get, {
        method: 'GET',
        headers: FETCH_HEADERS
      }).then(function (cart) {
        renderCart(cart);
        updateCartCount(cart.item_count);
        updateCartTotal(cart.total_price);
        Terra.ShippingBar.update(cart.total_price);
        return cart;
      });
    }

    function renderCart(cart) {
      if (!body) return;
      if (cart.item_count === 0) {
        body.innerHTML = '<div class="cart-drawer__empty"><p>Your cart is empty</p></div>';
        return;
      }
      var html = '';
      cart.items.forEach(function (item) {
        html += '<div class="cart-drawer__item" data-cart-item data-line-item-key="' + item.key + '">';
        html += '<div class="cart-drawer__item-image">';
        html += '<img src="' + getSizedImageUrl(item.image, '200x') + '" alt="' + escapeHtml(item.title) + '" loading="lazy" width="80" height="80">';
        html += '</div>';
        html += '<div class="cart-drawer__item-details">';
        html += '<h4 class="cart-drawer__item-title">' + escapeHtml(item.product_title) + '</h4>';
        if (item.variant_title) {
          html += '<p class="cart-drawer__item-variant">' + escapeHtml(item.variant_title) + '</p>';
        }
        html += '<div class="cart-drawer__item-quantity">';
        html += '<div class="quantity-selector" data-quantity-selector>';
        html += '<button type="button" data-quantity-minus data-line-item-key="' + item.key + '" aria-label="Decrease quantity">−</button>';
        html += '<input type="number" value="' + item.quantity + '" min="0" max="' + (item.quantity + 10) + '" data-cart-item-quantity data-line-item-key="' + item.key + '" aria-label="Quantity">';
        html += '<button type="button" data-quantity-plus data-line-item-key="' + item.key + '" aria-label="Increase quantity">+</button>';
        html += '</div>';
        html += '</div>';
        html += '<p class="cart-drawer__item-price">' + formatMoney(item.final_line_price) + '</p>';
        html += '</div>';
        html += '<button type="button" class="cart-drawer__item-remove" data-cart-item-remove data-line-item-key="' + item.key + '" aria-label="Remove ' + escapeHtml(item.product_title) + '">&times;</button>';
        html += '</div>';
      });
      body.innerHTML = html;
    }

    function updateCartCount(count) {
      qsa(SELECTORS.cartCount).forEach(function (el) {
        el.textContent = count;
        if (count > 0) {
          el.classList.add(CLASSES.visible);
        } else {
          el.classList.remove(CLASSES.visible);
        }
      });
    }

    function updateCartTotal(totalCents) {
      qsa(SELECTORS.cartTotal).forEach(function (el) {
        el.textContent = formatMoney(totalCents);
      });
    }

    return {
      init: init,
      open: open,
      close: close,
      addItem: addItem,
      changeItem: changeItem,
      removeItem: removeItem,
      updateCart: updateCart,
      refreshCart: refreshCart
    };
  })();

  Terra.ProductForm = (function () {
    function init() {
      delegate(document, 'submit', SELECTORS.productForm, function (e, target) {
        e.preventDefault();
        var variantId = getSelectedVariant(target);
        var quantity = getQuantity(target);
        if (!variantId) return;
        Terra.CartDrawer.addItem({
          id: parseInt(variantId, 10),
          quantity: quantity
        });
      });

      delegate(document, 'click', SELECTORS.addToCart, function (e, target) {
        var form = target.closest(SELECTORS.productForm);
        if (form) return;
        e.preventDefault();
        var variantId = target.dataset.variantId;
        if (!variantId) return;
        Terra.CartDrawer.addItem({
          id: parseInt(variantId, 10),
          quantity: 1
        });
      });
    }

    function getSelectedVariant(form) {
      var select = qs('select[name="id"], input[name="id"]', form);
      return select ? select.value : null;
    }

    function getQuantity(form) {
      var input = qs(SELECTORS.quantityInput, form);
      return input ? Math.max(1, parseInt(input.value, 10) || 1) : 1;
    }

    return { init: init };
  })();

  Terra.VariantSelector = (function () {
    function init() {
      delegate(document, 'change', SELECTORS.variantSelect, handleVariantChange);
      delegate(document, 'click', SELECTORS.variantOption, handleOptionClick);
    }

    function handleVariantChange(e, target) {
      var section = target.closest('[data-product-section]');
      if (!section) return;
      var productData = getProductData(section);
      if (!productData) return;
      var variantId = parseInt(target.value, 10);
      var variant = productData.variants.find(function (v) { return v.id === variantId; });
      if (variant) updateProduct(section, variant, productData);
    }

    function handleOptionClick(e, target) {
      e.preventDefault();
      var section = target.closest('[data-product-section]');
      if (!section) return;
      var productData = getProductData(section);
      if (!productData) return;

      qsa(SELECTORS.variantOption, target.parentElement).forEach(function (opt) {
        opt.classList.remove(CLASSES.active);
        opt.setAttribute('aria-checked', 'false');
      });
      target.classList.add(CLASSES.active);
      target.setAttribute('aria-checked', 'true');

      var selectedOptions = [];
      qsa('[data-option-group]', section).forEach(function (group) {
        var active = qs('.' + CLASSES.active, group);
        if (active) selectedOptions.push(active.dataset.optionValue);
      });

      var variant = productData.variants.find(function (v) {
        return v.options.every(function (opt, i) {
          return opt === selectedOptions[i];
        });
      });

      if (variant) {
        var hiddenInput = qs('select[name="id"], input[name="id"]', section);
        if (hiddenInput) hiddenInput.value = variant.id;
        updateProduct(section, variant, productData);
      }
    }

    function updateProduct(section, variant, productData) {
      var priceEl = qs(SELECTORS.productPrice, section);
      var comparePriceEl = qs(SELECTORS.productComparePrice, section);
      var addBtn = qs(SELECTORS.addToCart, section);

      if (priceEl) priceEl.textContent = formatMoney(variant.price);

      if (comparePriceEl) {
        if (variant.compare_at_price && variant.compare_at_price > variant.price) {
          comparePriceEl.textContent = formatMoney(variant.compare_at_price);
          comparePriceEl.classList.remove(CLASSES.hidden);
        } else {
          comparePriceEl.textContent = '';
          comparePriceEl.classList.add(CLASSES.hidden);
        }
      }

      if (addBtn) {
        if (variant.available) {
          addBtn.removeAttribute('disabled');
          addBtn.textContent = addBtn.dataset.addText || 'Add to Cart';
        } else {
          addBtn.setAttribute('disabled', 'disabled');
          addBtn.textContent = addBtn.dataset.soldOutText || 'Sold Out';
        }
      }

      if (variant.featured_image) {
        var mainImage = qs(SELECTORS.productImage, section);
        if (mainImage) {
          mainImage.src = getSizedImageUrl(variant.featured_image.src, '800x');
          mainImage.alt = variant.featured_image.alt || variant.title;
        }
      }

      var url = new URL(window.location.href);
      url.searchParams.set('variant', variant.id);
      window.history.replaceState({}, '', url.toString());
    }

    function getProductData(section) {
      var script = qs('[data-product-json]', section);
      if (!script) return null;
      try {
        return JSON.parse(script.textContent);
      } catch (e) {
        return null;
      }
    }

    return { init: init };
  })();

  Terra.ProductGallery = (function () {
    var galleries = [];

    function init() {
      qsa(SELECTORS.productGallery).forEach(function (gallery) {
        galleries.push(createGallery(gallery));
      });
    }

    function createGallery(container) {
      var mainImage = qs(SELECTORS.productImage, container);
      var thumbnails = qsa(SELECTORS.productThumbnail, container);
      var zoomTrigger = qs(SELECTORS.productZoom, container);
      var images = qsa('img', container);
      var currentIndex = 0;
      var touchStartX = 0;
      var touchEndX = 0;

      thumbnails.forEach(function (thumb, index) {
        on(thumb, 'click', function (e) {
          e.preventDefault();
          setActive(index);
        });

        on(thumb, 'keydown', function (e) {
          if (e.key === KEYS.enter || e.key === KEYS.space) {
            e.preventDefault();
            setActive(index);
          }
        });
      });

      if (mainImage) {
        on(mainImage.parentElement || mainImage, 'touchstart', function (e) {
          touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        on(mainImage.parentElement || mainImage, 'touchend', function (e) {
          touchEndX = e.changedTouches[0].screenX;
          handleSwipe();
        }, { passive: true });
      }

      if (zoomTrigger && mainImage) {
        on(zoomTrigger, 'click', function (e) {
          e.preventDefault();
          toggleZoom(mainImage);
        });
      }

      if (mainImage) {
        on(mainImage, 'click', function () {
          toggleZoom(mainImage);
        });
      }

      function setActive(index) {
        if (index < 0 || index >= thumbnails.length) return;
        currentIndex = index;
        thumbnails.forEach(function (t) {
          t.classList.remove(CLASSES.active);
          t.setAttribute('aria-current', 'false');
        });
        thumbnails[index].classList.add(CLASSES.active);
        thumbnails[index].setAttribute('aria-current', 'true');
        if (mainImage) {
          var src = thumbnails[index].dataset.imageSrc || thumbnails[index].querySelector('img').src;
          mainImage.src = src;
          mainImage.alt = thumbnails[index].dataset.imageAlt || '';
        }
      }

      function handleSwipe() {
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) < 50) return;
        if (diff > 0) {
          setActive(currentIndex + 1);
        } else {
          setActive(currentIndex - 1);
        }
      }

      function toggleZoom(img) {
        img.classList.toggle(CLASSES.zoomed);
        var wrapper = img.closest('.product-gallery__main');
        if (wrapper) wrapper.classList.toggle(CLASSES.zoomed);
      }

      return {
        setActive: setActive,
        container: container
      };
    }

    return { init: init };
  })();

  Terra.QuickView = (function () {
    var modal;
    var content;
    var releaseFocus;
    var previousFocus;

    function init() {
      modal = qs(SELECTORS.quickViewModal);
      content = qs(SELECTORS.quickViewContent);

      delegate(document, 'click', SELECTORS.quickView, function (e, target) {
        e.preventDefault();
        var handle = target.dataset.productHandle;
        if (handle) fetchProduct(handle);
      });

      delegate(document, 'click', SELECTORS.quickViewClose, function (e) {
        e.preventDefault();
        close();
      });

      if (modal) {
        on(modal, 'click', function (e) {
          if (e.target === modal) close();
        });
      }

      on(document, 'keydown', function (e) {
        if (e.key === KEYS.escape && modal && modal.classList.contains(CLASSES.open)) {
          close();
        }
      });
    }

    function fetchProduct(handle) {
      if (!modal || !content) return;
      modal.classList.add(CLASSES.loading);
      open();

      fetchJSON('/products/' + handle + '.js')
        .then(function (product) {
          renderProduct(product);
          modal.classList.remove(CLASSES.loading);
        })
        .catch(function (err) {
          content.innerHTML = '<p>Unable to load product.</p>';
          modal.classList.remove(CLASSES.loading);
          console.error(err);
        });
    }

    function renderProduct(product) {
      if (!content) return;
      var variant = product.variants[0];
      var img = product.images.length > 0 ? product.images[0] : '';

      var html = '<div class="quick-view__inner" data-product-section>';
      html += '<div class="quick-view__image">';
      if (img) {
        html += '<img src="' + getSizedImageUrl(img, '600x') + '" alt="' + escapeHtml(product.title) + '" loading="lazy">';
      }
      html += '</div>';
      html += '<div class="quick-view__details">';
      html += '<h2 class="quick-view__title">' + escapeHtml(product.title) + '</h2>';
      html += '<p class="quick-view__price" data-product-price>' + formatMoney(variant.price) + '</p>';

      if (variant.compare_at_price && variant.compare_at_price > variant.price) {
        html += '<p class="quick-view__compare-price" data-product-compare-price>' + formatMoney(variant.compare_at_price) + '</p>';
      }

      html += '<form data-product-form>';
      html += '<script type="application/json" data-product-json>' + JSON.stringify(product) + '</script>';

      if (product.variants.length > 1) {
        html += '<div class="quick-view__variants">';
        html += '<select name="id" data-variant-select aria-label="Select variant">';
        product.variants.forEach(function (v) {
          var disabled = v.available ? '' : ' disabled';
          var soldOut = v.available ? '' : ' - Sold Out';
          html += '<option value="' + v.id + '"' + disabled + '>' + escapeHtml(v.title) + soldOut + '</option>';
        });
        html += '</select>';
        html += '</div>';
      } else {
        html += '<input type="hidden" name="id" value="' + variant.id + '">';
      }

      html += '<div class="quick-view__quantity" data-quantity-selector>';
      html += '<button type="button" data-quantity-minus aria-label="Decrease quantity">−</button>';
      html += '<input type="number" name="quantity" value="1" min="1" max="99" data-quantity-input aria-label="Quantity">';
      html += '<button type="button" data-quantity-plus aria-label="Increase quantity">+</button>';
      html += '</div>';

      var btnDisabled = variant.available ? '' : ' disabled';
      var btnText = variant.available ? 'Add to Cart' : 'Sold Out';
      html += '<button type="submit" class="quick-view__add-to-cart btn btn--primary"' + btnDisabled + ' data-add-to-cart data-add-text="Add to Cart" data-sold-out-text="Sold Out">' + btnText + '</button>';
      html += '</form>';

      html += '<a href="/products/' + product.handle + '" class="quick-view__full-link">View Full Details</a>';
      html += '</div>';
      html += '</div>';

      content.innerHTML = html;
    }

    function open() {
      if (!modal) return;
      previousFocus = document.activeElement;
      modal.classList.add(CLASSES.open);
      lockScroll();
      modal.setAttribute('aria-hidden', 'false');
      setTimeout(function () {
        releaseFocus = trapFocus(modal);
      }, 100);
    }

    function close() {
      if (!modal) return;
      modal.classList.remove(CLASSES.open);
      unlockScroll();
      if (releaseFocus) releaseFocus();
      modal.setAttribute('aria-hidden', 'true');
      if (previousFocus) previousFocus.focus();
      if (content) content.innerHTML = '';
    }

    return { init: init, open: open, close: close };
  })();

  Terra.PredictiveSearch = (function () {
    var input;
    var results;
    var container;
    var abortController;
    var minChars = 3;

    function init() {
      container = qs(SELECTORS.predictiveSearch);
      if (!container) return;
      input = qs(SELECTORS.searchInput, container);
      results = qs(SELECTORS.searchResults, container);
      if (!input || !results) return;

      on(input, 'input', debounce(onInput, 300));

      on(input, 'keydown', function (e) {
        if (e.key === KEYS.escape) {
          closeResults();
          input.blur();
        }
        if (e.key === KEYS.arrowDown) {
          e.preventDefault();
          var first = qs('a, button', results);
          if (first) first.focus();
        }
      });

      delegate(results, 'keydown', 'a, button', function (e) {
        if (e.key === KEYS.escape) {
          closeResults();
          input.focus();
        }
      });

      delegate(document, 'click', SELECTORS.searchClose, function (e) {
        e.preventDefault();
        closeResults();
      });

      on(document, 'click', function (e) {
        if (container && !container.contains(e.target)) {
          closeResults();
        }
      });
    }

    function onInput() {
      var query = input.value.trim();
      if (query.length < minChars) {
        closeResults();
        return;
      }
      search(query);
    }

    function search(query) {
      if (abortController) abortController.abort();
      abortController = new AbortController();

      var url = '/search/suggest.json?q=' + encodeURIComponent(query) + '&resources[type]=product,collection,article&resources[limit]=6';

      fetch(url, { signal: abortController.signal })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          renderResults(data, query);
        })
        .catch(function (err) {
          if (err.name !== 'AbortError') console.error(err);
        });
    }

    function renderResults(data, query) {
      if (!results) return;
      var resources = data.resources && data.resources.results;
      if (!resources) {
        closeResults();
        return;
      }

      var html = '';
      var hasResults = false;

      if (resources.products && resources.products.length > 0) {
        hasResults = true;
        html += '<div class="predictive-search__group">';
        html += '<h3 class="predictive-search__group-title">Products</h3>';
        html += '<ul class="predictive-search__list">';
        resources.products.forEach(function (product) {
          html += '<li class="predictive-search__item">';
          html += '<a href="' + product.url + '" class="predictive-search__link">';
          if (product.image) {
            html += '<img src="' + getSizedImageUrl(product.image, '100x') + '" alt="' + escapeHtml(product.title) + '" class="predictive-search__image" loading="lazy" width="50" height="50">';
          }
          html += '<div class="predictive-search__info">';
          html += '<span class="predictive-search__title">' + escapeHtml(product.title) + '</span>';
          html += '<span class="predictive-search__price">' + formatMoney(product.price_min) + '</span>';
          html += '</div>';
          html += '</a></li>';
        });
        html += '</ul></div>';
      }

      if (resources.collections && resources.collections.length > 0) {
        hasResults = true;
        html += '<div class="predictive-search__group">';
        html += '<h3 class="predictive-search__group-title">Collections</h3>';
        html += '<ul class="predictive-search__list">';
        resources.collections.forEach(function (collection) {
          html += '<li class="predictive-search__item">';
          html += '<a href="' + collection.url + '" class="predictive-search__link">';
          html += '<span class="predictive-search__title">' + escapeHtml(collection.title) + '</span>';
          html += '</a></li>';
        });
        html += '</ul></div>';
      }

      if (resources.articles && resources.articles.length > 0) {
        hasResults = true;
        html += '<div class="predictive-search__group">';
        html += '<h3 class="predictive-search__group-title">Articles</h3>';
        html += '<ul class="predictive-search__list">';
        resources.articles.forEach(function (article) {
          html += '<li class="predictive-search__item">';
          html += '<a href="' + article.url + '" class="predictive-search__link">';
          html += '<span class="predictive-search__title">' + escapeHtml(article.title) + '</span>';
          html += '</a></li>';
        });
        html += '</ul></div>';
      }

      if (!hasResults) {
        html = '<div class="predictive-search__no-results"><p>No results for "' + escapeHtml(query) + '"</p></div>';
      }

      html += '<div class="predictive-search__view-all">';
      html += '<a href="/search?q=' + encodeURIComponent(query) + '">View all results</a>';
      html += '</div>';

      results.innerHTML = html;
      results.classList.add(CLASSES.visible);
    }

    function closeResults() {
      if (results) {
        results.classList.remove(CLASSES.visible);
        results.innerHTML = '';
      }
    }

    return { init: init };
  })();

  Terra.Wishlist = (function () {
    var STORAGE_KEY = 'terra_wishlist';

    function init() {
      delegate(document, 'click', SELECTORS.wishlistToggle, function (e, target) {
        e.preventDefault();
        var productId = target.dataset.productId;
        if (!productId) return;
        toggle(productId);
        updateButton(target, isInWishlist(productId));
      });

      updateAllButtons();
      updateCount();
    }

    function getWishlist() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch (e) {
        return [];
      }
    }

    function saveWishlist(list) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      } catch (e) { }
    }

    function isInWishlist(productId) {
      return getWishlist().indexOf(String(productId)) !== -1;
    }

    function toggle(productId) {
      var list = getWishlist();
      var id = String(productId);
      var index = list.indexOf(id);
      if (index === -1) {
        list.push(id);
      } else {
        list.splice(index, 1);
      }
      saveWishlist(list);
      updateCount();
    }

    function add(productId) {
      var list = getWishlist();
      var id = String(productId);
      if (list.indexOf(id) === -1) {
        list.push(id);
        saveWishlist(list);
        updateCount();
      }
    }

    function remove(productId) {
      var list = getWishlist();
      var id = String(productId);
      var index = list.indexOf(id);
      if (index !== -1) {
        list.splice(index, 1);
        saveWishlist(list);
        updateCount();
      }
    }

    function updateCount() {
      var count = getWishlist().length;
      qsa(SELECTORS.wishlistCount).forEach(function (el) {
        el.textContent = count;
        if (count > 0) {
          el.classList.add(CLASSES.visible);
        } else {
          el.classList.remove(CLASSES.visible);
        }
      });
    }

    function updateButton(btn, isActive) {
      btn.classList.toggle(CLASSES.active, isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    }

    function updateAllButtons() {
      qsa(SELECTORS.wishlistToggle).forEach(function (btn) {
        var productId = btn.dataset.productId;
        if (productId) updateButton(btn, isInWishlist(productId));
      });
    }

    return {
      init: init,
      getWishlist: getWishlist,
      isInWishlist: isInWishlist,
      toggle: toggle,
      add: add,
      remove: remove
    };
  })();

  Terra.QuantitySelector = (function () {
    function init() {
      delegate(document, 'click', SELECTORS.quantityMinus, function (e, target) {
        e.preventDefault();
        var container = target.closest(SELECTORS.quantitySelector);
        var input = qs(SELECTORS.quantityInput, container) || qs('input[type="number"]', container);
        if (!input) return;

        var lineKey = target.dataset.lineItemKey;
        var min = parseInt(input.min, 10) || 0;
        var current = parseInt(input.value, 10) || 1;
        var newVal = Math.max(min, current - 1);
        input.value = newVal;

        if (lineKey) {
          Terra.CartDrawer.changeItem(lineKey, newVal);
        } else {
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });

      delegate(document, 'click', SELECTORS.quantityPlus, function (e, target) {
        e.preventDefault();
        var container = target.closest(SELECTORS.quantitySelector);
        var input = qs(SELECTORS.quantityInput, container) || qs('input[type="number"]', container);
        if (!input) return;

        var lineKey = target.dataset.lineItemKey;
        var max = parseInt(input.max, 10) || 9999;
        var current = parseInt(input.value, 10) || 1;
        var newVal = Math.min(max, current + 1);
        input.value = newVal;

        if (lineKey) {
          Terra.CartDrawer.changeItem(lineKey, newVal);
        } else {
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    }

    return { init: init };
  })();

  Terra.Accordion = (function () {
    function init() {
      delegate(document, 'click', SELECTORS.accordionTrigger, function (e, target) {
        e.preventDefault();
        var accordion = target.closest(SELECTORS.accordion);
        var content = target.nextElementSibling || qs(SELECTORS.accordionContent, target.parentElement);
        if (!content) return;

        var isOpen = target.getAttribute('aria-expanded') === 'true';
        var allowMultiple = accordion && accordion.dataset.accordionMultiple === 'true';

        if (!allowMultiple && accordion) {
          qsa(SELECTORS.accordionTrigger, accordion).forEach(function (otherTrigger) {
            if (otherTrigger !== target) {
              otherTrigger.setAttribute('aria-expanded', 'false');
              var otherContent = otherTrigger.nextElementSibling || qs(SELECTORS.accordionContent, otherTrigger.parentElement);
              if (otherContent) {
                otherContent.classList.remove(CLASSES.active);
                otherContent.style.maxHeight = '0';
              }
            }
          });
        }

        target.setAttribute('aria-expanded', String(!isOpen));
        content.classList.toggle(CLASSES.active, !isOpen);
        if (!isOpen) {
          content.style.maxHeight = content.scrollHeight + 'px';
        } else {
          content.style.maxHeight = '0';
        }
      });
    }

    return { init: init };
  })();

  Terra.ScrollReveal = (function () {
    var observer;

    function init() {
      if (prefersReducedMotion()) {
        qsa(SELECTORS.scrollReveal).forEach(function (el) {
          el.classList.add(CLASSES.revealed);
        });
        return;
      }

      if (!('IntersectionObserver' in window)) {
        qsa(SELECTORS.scrollReveal).forEach(function (el) {
          el.classList.add(CLASSES.revealed);
        });
        return;
      }

      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var el = entry.target;
              var delay = parseInt(el.dataset.scrollRevealDelay, 10) || 0;
              setTimeout(function () {
                el.classList.add(CLASSES.revealed);
              }, delay);
              observer.unobserve(el);
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -50px 0px'
        }
      );

      qsa(SELECTORS.scrollReveal).forEach(function (el) {
        observer.observe(el);
      });
    }

    function refresh() {
      if (!observer) return;
      qsa(SELECTORS.scrollReveal).forEach(function (el) {
        if (!el.classList.contains(CLASSES.revealed)) {
          observer.observe(el);
        }
      });
    }

    return { init: init, refresh: refresh };
  })();

  Terra.AnnouncementBar = (function () {
    var STORAGE_KEY = 'terra_announcement_dismissed';

    function init() {
      var bar = qs(SELECTORS.announcementBar);
      if (!bar) return;

      var barId = bar.dataset.announcementId || 'default';
      if (isDismissed(barId)) {
        bar.style.display = 'none';
        return;
      }

      delegate(document, 'click', SELECTORS.announcementClose, function (e) {
        e.preventDefault();
        dismiss(bar, barId);
      });
    }

    function isDismissed(id) {
      try {
        var dismissed = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || [];
        return dismissed.indexOf(id) !== -1;
      } catch (e) {
        return false;
      }
    }

    function dismiss(bar, id) {
      bar.classList.add(CLASSES.hidden);
      setTimeout(function () {
        bar.style.display = 'none';
      }, 300);
      try {
        var dismissed = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || [];
        if (dismissed.indexOf(id) === -1) dismissed.push(id);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dismissed));
      } catch (e) { }
    }

    return { init: init };
  })();

  Terra.Newsletter = (function () {
    function init() {
      delegate(document, 'submit', SELECTORS.newsletterForm, function (e, target) {
        var feedback = qs('[data-newsletter-feedback]', target);
        var emailInput = qs('input[type="email"]', target);

        if (!emailInput || !emailInput.value.trim()) {
          e.preventDefault();
          if (feedback) {
            feedback.textContent = 'Please enter a valid email address.';
            feedback.classList.add(CLASSES.visible);
          }
          return;
        }

        if (feedback) {
          feedback.textContent = 'Thank you for subscribing!';
          feedback.classList.add(CLASSES.visible);
          feedback.classList.remove('is-error');
          feedback.classList.add('is-success');
        }
      });
    }

    return { init: init };
  })();

  Terra.LazyImages = (function () {
    var observer;

    function init() {
      if (!('IntersectionObserver' in window)) {
        qsa(SELECTORS.lazyImage).forEach(loadImage);
        return;
      }

      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              loadImage(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: '200px 0px'
        }
      );

      qsa(SELECTORS.lazyImage).forEach(function (img) {
        observer.observe(img);
      });
    }

    function loadImage(img) {
      var src = img.dataset.src;
      var srcset = img.dataset.srcset;
      if (src) img.src = src;
      if (srcset) img.srcset = srcset;
      img.classList.add(CLASSES.loaded);
      img.removeAttribute('data-lazy-image');
    }

    function refresh() {
      if (!observer) return;
      qsa(SELECTORS.lazyImage).forEach(function (img) {
        if (!img.classList.contains(CLASSES.loaded)) {
          observer.observe(img);
        }
      });
    }

    return { init: init, refresh: refresh };
  })();

  Terra.SmoothScroll = (function () {
    function init() {
      delegate(document, 'click', 'a[href^="#"]', function (e, target) {
        var href = target.getAttribute('href');
        if (!href || href === '#') return;

        var dest = qs(href);
        if (!dest) return;

        e.preventDefault();
        var header = qs(SELECTORS.header);
        var offset = header ? header.offsetHeight : 0;
        var top = dest.getBoundingClientRect().top + window.scrollY - offset;

        if (prefersReducedMotion()) {
          window.scrollTo(0, top);
        } else {
          window.scrollTo({ top: top, behavior: 'smooth' });
        }

        dest.setAttribute('tabindex', '-1');
        dest.focus({ preventScroll: true });
      });
    }

    return { init: init };
  })();

  Terra.ShippingBar = (function () {
    var threshold = 0;

    function init() {
      var bar = qs(SELECTORS.shippingBar);
      if (!bar) return;
      var thresholdEl = qs(SELECTORS.freeShippingThreshold);
      threshold = thresholdEl ? parseInt(thresholdEl.dataset.freeShippingThreshold, 10) || 0 : parseInt(bar.dataset.threshold, 10) || 0;
    }

    function update(totalCents) {
      var bar = qs(SELECTORS.shippingBar);
      if (!bar || threshold <= 0) return;

      var fill = qs(SELECTORS.shippingBarFill, bar);
      var message = qs(SELECTORS.shippingBarMessage, bar);

      var percent = Math.min(100, (totalCents / threshold) * 100);

      if (fill) fill.style.width = percent + '%';

      if (message) {
        if (totalCents >= threshold) {
          message.textContent = 'You qualify for free shipping!';
          bar.classList.add('shipping-bar--complete');
        } else {
          var remaining = threshold - totalCents;
          message.textContent = 'You\'re ' + formatMoney(remaining) + ' away from free shipping.';
          bar.classList.remove('shipping-bar--complete');
        }
      }
    }

    return { init: init, update: update };
  })();

  Terra.Recommendations = (function () {
    function init() {
      qsa(SELECTORS.recommendations).forEach(function (container) {
        var productId = container.dataset.productId;
        var limit = parseInt(container.dataset.limit, 10) || 4;
        var sectionId = container.dataset.sectionId || '';
        if (productId) fetchRecommendations(container, productId, limit, sectionId);
      });
    }

    function fetchRecommendations(container, productId, limit, sectionId) {
      var url = '/recommendations/products.json?product_id=' + productId + '&limit=' + limit;

      if (sectionId) {
        var sectionUrl = '/recommendations/products?product_id=' + productId + '&limit=' + limit + '&section_id=' + sectionId;
        fetch(sectionUrl)
          .then(function (res) { return res.text(); })
          .then(function (html) {
            var parser = new DOMParser();
            var doc = parser.parseFromString(html, 'text/html');
            var inner = doc.querySelector('.shopify-section');
            if (inner) container.innerHTML = inner.innerHTML;
            Terra.LazyImages.refresh();
            Terra.ScrollReveal.refresh();
          })
          .catch(function (err) {
            console.error(err);
          });
        return;
      }

      fetchJSON(url)
        .then(function (data) {
          if (!data.products || data.products.length === 0) return;
          renderRecommendations(container, data.products);
        })
        .catch(function (err) {
          console.error(err);
        });
    }

    function renderRecommendations(container, products) {
      var html = '<div class="recommendations__grid">';
      products.forEach(function (product) {
        var image = product.images.length > 0 ? product.images[0] : '';
        var variant = product.variants[0];
        html += '<div class="recommendations__item product-card">';
        html += '<a href="' + product.url + '" class="product-card__link">';
        if (image) {
          html += '<div class="product-card__image">';
          html += '<img src="' + getSizedImageUrl(image, '400x') + '" alt="' + escapeHtml(product.title) + '" loading="lazy">';
          html += '</div>';
        }
        html += '<div class="product-card__info">';
        html += '<h3 class="product-card__title">' + escapeHtml(product.title) + '</h3>';
        html += '<p class="product-card__price">' + formatMoney(variant.price) + '</p>';
        html += '</div>';
        html += '</a>';
        html += '<button type="button" class="product-card__quick-view" data-quick-view data-product-handle="' + product.handle + '" aria-label="Quick view ' + escapeHtml(product.title) + '">Quick View</button>';
        html += '<button type="button" class="product-card__wishlist" data-wishlist-toggle data-product-id="' + product.id + '" aria-label="Add to wishlist" aria-pressed="false">♡</button>';
        html += '</div>';
      });
      html += '</div>';
      container.innerHTML = html;
      Terra.Wishlist.init();
      Terra.LazyImages.refresh();
    }

    return { init: init };
  })();

  function getSizedImageUrl(src, size) {
    if (!src) return '';
    if (typeof src === 'object' && src.src) src = src.src;
    if (src.indexOf('_' + size + '.') !== -1) return src;
    var match = src.match(/\.(jpg|jpeg|gif|png|bmp|bitmap|tiff|tif|webp|avif)(\?.*)?$/i);
    if (match) {
      var prefix = src.split(match[0]);
      return prefix[0] + '_' + size + '.' + match[1] + (match[2] || '');
    }
    return src;
  }

  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  Terra.Accessibility = (function () {
    function init() {
      on(document, 'keydown', function (e) {
        if (e.key === KEYS.tab) {
          document.body.classList.add('user-is-tabbing');
        }
      });

      on(document, 'mousedown', function () {
        document.body.classList.remove('user-is-tabbing');
      });

      setupSkipLink();
    }

    function setupSkipLink() {
      var skipLink = qs('[data-skip-link]');
      if (!skipLink) return;
      on(skipLink, 'click', function (e) {
        e.preventDefault();
        var target = qs(skipLink.getAttribute('href'));
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus();
        }
      });
    }

    return { init: init };
  })();

  Terra.CartDrawerQuantity = (function () {
    function init() {
      delegate(document, 'click', '[data-cart-drawer] ' + SELECTORS.quantityMinus, function (e, target) {
        e.preventDefault();
        e.stopPropagation();
        var container = target.closest(SELECTORS.quantitySelector);
        var input = qs('input[type="number"]', container);
        if (!input) return;
        var key = target.dataset.lineItemKey || input.dataset.lineItemKey;
        var current = parseInt(input.value, 10) || 1;
        var newVal = Math.max(0, current - 1);
        input.value = newVal;
        if (key) Terra.CartDrawer.changeItem(key, newVal);
      });

      delegate(document, 'click', '[data-cart-drawer] ' + SELECTORS.quantityPlus, function (e, target) {
        e.preventDefault();
        e.stopPropagation();
        var container = target.closest(SELECTORS.quantitySelector);
        var input = qs('input[type="number"]', container);
        if (!input) return;
        var key = target.dataset.lineItemKey || input.dataset.lineItemKey;
        var current = parseInt(input.value, 10) || 1;
        var newVal = current + 1;
        input.value = newVal;
        if (key) Terra.CartDrawer.changeItem(key, newVal);
      });
    }

    return { init: init };
  })();

  function initAll() {
    Terra.Accessibility.init();
    Terra.StickyHeader.init();
    Terra.MobileNav.init();
    Terra.MegaMenu.init();
    Terra.CartDrawer.init();
    Terra.CartDrawerQuantity.init();
    Terra.ProductForm.init();
    Terra.VariantSelector.init();
    Terra.ProductGallery.init();
    Terra.QuickView.init();
    Terra.PredictiveSearch.init();
    Terra.Wishlist.init();
    Terra.QuantitySelector.init();
    Terra.Accordion.init();
    Terra.ScrollReveal.init();
    Terra.AnnouncementBar.init();
    Terra.Newsletter.init();
    Terra.LazyImages.init();
    Terra.SmoothScroll.init();
    Terra.ShippingBar.init();
    Terra.Recommendations.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.Terra = Terra;
})();
