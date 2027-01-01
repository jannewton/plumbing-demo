(function () {
  function buildDemoUrl(options) {
    options = options || {};
    const baseUrl = options.baseUrl || window.location.href;
    const url = new URL(baseUrl);
    const params = url.searchParams;
    ['brand', 'phone', 'area'].forEach(function (key) {
      const value = typeof options[key] === 'string'
        ? options[key].trim()
        : '';
      if (value) {
        params.set(key, value);
      }
    });
    url.search = params.toString();
    return url.toString();
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) {
      throw new Error('Copy command was blocked');
    }
  }

  async function copyDemoUrl(options) {
    options = options || {};
    const url = options.url || buildDemoUrl(options);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url);
        return;
      }
      fallbackCopy(url);
    } catch (error) {
      fallbackCopy(url);
    }
  }

  window.buildDemoUrl = buildDemoUrl;
  window.copyDemoUrl = copyDemoUrl;
  window.DemoUrlHelper = {
    buildDemoUrl: buildDemoUrl,
    copyDemoUrl: copyDemoUrl
  };

  const params = new URLSearchParams(window.location.search);
  const banner = document.getElementById('demo-preview-banner');
  let applied = false;

  function cleanText(value, limit) {
    return value
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, limit)
      .trim();
  }

  function cleanPhone(value) {
    const trimmed = value.trim().slice(0, 24);
    const phone = trimmed.replace(/[^\d+\s().-]/g, '').replace(/\s+/g, ' ').trim();
    const digits = phone.replace(/\D/g, '');

    if (digits.length < 8 || digits.length > 15) {
      return null;
    }

    const hasLeadingPlus = phone.startsWith('+');
    let href;
    if (hasLeadingPlus) {
      href = 'tel:+' + digits;
    } else if (digits.length === 10 && digits.startsWith('0')) {
      href = 'tel:+61' + digits.slice(1);
    } else {
      href = 'tel:' + digits;
    }
    return {
      display: phone,
      href: href
    };
  }

  function replacePhoneText(link, defaultPhone, display) {
    if (!defaultPhone) {
      return;
    }
    const walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      node.nodeValue = node.nodeValue.split(defaultPhone).join(display);
    }
  }

  const brand = cleanText(params.get('brand') || '', 40);
  if (brand) {
    document.querySelectorAll('[data-demo-brand]').forEach(function (element) {
      element.textContent = brand;
    });
    applied = true;
  }

  const area = cleanText(params.get('area') || '', 60);
  if (area) {
    document.querySelectorAll('[data-demo-area]').forEach(function (element) {
      element.textContent = element.textContent.replace(/Inner West Sydney/gi, area);
    });
    applied = true;
  }

  const phone = cleanPhone(params.get('phone') || '');
  if (phone) {
    const firstTelLink = document.querySelector('a[href^="tel:"]');
    const defaultPhoneMatch = firstTelLink &&
      firstTelLink.textContent.match(/(?:\+?\d[\d\s().-]*\d)/);
    const defaultPhone = defaultPhoneMatch
      ? defaultPhoneMatch[0].trim()
      : '';
    document.querySelectorAll('[data-demo-phone]').forEach(function (link) {
      link.setAttribute('href', phone.href);
      replacePhoneText(link, defaultPhone, phone.display);
    });
    applied = true;
  }

  if (applied) {
    banner.hidden = false;
  }

  const copyButton = document.querySelector('[data-copy-demo-url]');
  if (copyButton) {
    const builderEnabled = params.get('builder') === '1';
    copyButton.hidden = !applied && !builderEnabled;
    copyButton.addEventListener('click', async function () {
      const label = copyButton.textContent;
      try {
        await copyDemoUrl({ url: window.location.href });
        copyButton.textContent = 'Copied';
        window.setTimeout(function () {
          copyButton.textContent = label;
        }, 1500);
      } catch (error) {
        copyButton.textContent = 'Copy failed';
        window.setTimeout(function () {
          copyButton.textContent = label;
        }, 1500);
      }
    });
  }
})();

(function () {
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (!menuToggle || !mobileNav) {
    return;
  }

  function closeMenu() {
    mobileNav.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', function () {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
      return;
    }
    mobileNav.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
  });

  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 820) {
      closeMenu();
    }
  });
})();
