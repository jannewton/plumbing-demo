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
    return {
      display: phone,
      href: 'tel:' + (hasLeadingPlus ? '+' : '') + digits
    };
  }

  function setPhoneLinkText(link, display) {
    const span = link.querySelector('span');
    if (span) {
      span.textContent = 'Call ' + display;
    } else if (link.classList.contains('btn--full')) {
      link.textContent = 'Tap to Call · ' + display;
    } else if (link.closest('.contact-note')) {
      link.textContent = display;
    } else {
      link.textContent = 'Call ' + display;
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
    document.querySelectorAll('[data-demo-phone]').forEach(function (link) {
      link.setAttribute('href', phone.href);
      setPhoneLinkText(link, phone.display);
    });
    applied = true;
  }

  if (applied) {
    banner.hidden = false;
  }
})();
