(function () {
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
})();
