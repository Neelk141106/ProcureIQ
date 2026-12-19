const CURRENCY_ALIASES = [
  { code: 'INR', patterns: [/\binr\b/i, /\brupees?\b/i, /\brs\.?(?=\s|\d|$)/i, /₹/] },
  { code: 'SGD', patterns: [/\bsgd\b/i, /\bs\$\s*/i] },
  { code: 'CAD', patterns: [/\bcad\b/i, /\bc\$\s*/i] },
  { code: 'AUD', patterns: [/\baud\b/i, /\ba\$\s*/i] },
  { code: 'USD', patterns: [/\busd\b/i, /\bus\s*dollars?\b/i, /\bdollars?\b/i, /(?<![A-Za-z])\$/] },
  { code: 'EUR', patterns: [/\beur\b/i, /\beuros?\b/i, /€/] },
  { code: 'GBP', patterns: [/\bgbp\b/i, /\bpounds?\b/i, /\bsterling\b/i, /£/] },
  { code: 'AED', patterns: [/\baed\b/i, /\bdirhams?\b/i] },
  { code: 'JPY', patterns: [/\bjpy\b/i, /\byen\b/i, /¥/] },
];

const NON_CURRENCY_CODES = new Set([
  'NIL', 'TBD', 'N/A', 'NET', 'TAX', 'GST', 'VAT', 'FEE', 'ALL', 'YES', 'NOT', 'PER', 'DAY', 'YRS', 'MOS',
]);

export function round2(value) {
  return Math.round(value * 100) / 100;
}

export function getExtractedField(extraction, key) {
  const raw = extraction?.[key];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      value: null,
      quote: null,
      page: null,
      confidence: null,
    };
  }

  const val = raw.value;
  const isEmpty =
    val === null || val === undefined || (typeof val === 'string' && val.trim() === '');

  return {
    value: isEmpty ? null : typeof val === 'string' ? val.trim() : val,
    quote: typeof raw.quote === 'string' && raw.quote.trim() ? raw.quote.trim() : null,
    page: typeof raw.page === 'number' && Number.isInteger(raw.page) && raw.page > 0 ? raw.page : null,
    confidence:
      typeof raw.confidence === 'string' && ['high', 'medium', 'low'].includes(raw.confidence.trim().toLowerCase())
        ? raw.confidence.trim().toLowerCase()
        : null,
  };
}

export function normalizeCurrency(rawCurrency, fallbackPriceText = null) {
  const candidates = [rawCurrency, fallbackPriceText].filter(
    (item) => typeof item === 'string' && item.trim() !== ''
  );

  for (const text of candidates) {
    const trimmed = text.trim();
    const upper = trimmed.toUpperCase();
    for (const entry of CURRENCY_ALIASES) {
      if (entry.patterns.some((regex) => regex.test(trimmed))) {
        return entry.code;
      }
    }
    if (/^[A-Z]{3}$/.test(upper) && !NON_CURRENCY_CODES.has(upper)) {
      return upper;
    }
  }

  return null;
}

export function parseNumericValue(rawValue) {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) && rawValue >= 0 ? round2(rawValue) : null;
  }

  if (typeof rawValue !== 'string') {
    return null;
  }

  const cleaned = rawValue.trim();
  if (!cleaned || /^(n\/a|na|none|nil|tbd|not\s+found|not\s+specified|null)$/i.test(cleaned)) {
    return null;
  }

  // Handle multiplier words first (e.g., "10 lakh", "1.5 crore", "50k", "1.2 million")
  const multiplierMatch = cleaned.match(
    /(\d[\d,]*\.?\d*)\s*(crores?|cr\.?|lakhs?|lacs?|millions?|mn|m\b|billions?|bn|k\b)/i
  );
  if (multiplierMatch) {
    const base = Number.parseFloat(multiplierMatch[1].replace(/,/g, ''));
    if (!Number.isFinite(base) || base < 0) return null;
    const unit = multiplierMatch[2].toLowerCase();
    let factor = 1;
    if (unit.startsWith('cr')) factor = 10000000;
    else if (unit.startsWith('la')) factor = 100000;
    else if (unit.startsWith('bi') || unit === 'bn') factor = 1000000000;
    else if (unit.startsWith('mi') || unit === 'mn' || unit === 'm') factor = 1000000;
    else if (unit === 'k') factor = 1000;
    return round2(base * factor);
  }

  // Extract first clean numeric token (supports Indian and Western commas)
  const numericMatch = cleaned.match(/\d[\d,]*(?:\.\d+)?/);
  if (!numericMatch) {
    return null;
  }

  const parsed = Number.parseFloat(numericMatch[0].replace(/,/g, ''));
  return Number.isFinite(parsed) && parsed >= 0 ? round2(parsed) : null;
}

/**
 * Normalizes a delivery timeline string to days.
 * For ranges (e.g., "15-20 days" or "2 to 4 weeks"), uses the conservative upper bound.
 */
export function parseDurationToDays(rawValue) {
  if (typeof rawValue === 'number' && Number.isFinite(rawValue) && rawValue >= 0) {
    return { days: round2(rawValue), rangeDetected: false };
  }
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return { days: null, rangeDetected: false };
  }

  const text = rawValue.trim().toLowerCase();
  if (/^(n\/a|na|none|nil|tbd|not\s+found|not\s+specified|null)$/i.test(text)) {
    return { days: null, rangeDetected: false };
  }

  if (/\b(immediate|same\s+day)\b/.test(text)) {
    return { days: 0, rangeDetected: false };
  }

  // Check range: "2-4 weeks", "15 to 20 business days"
  const rangeMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(\d+(?:\.\d+)?)\s*(?:working|business|calendar)?\s*(days?|weeks?|wks?|months?|mos?|years?|yrs?)\b/
  );
  if (rangeMatch) {
    const high = Number.parseFloat(rangeMatch[2]);
    const unit = rangeMatch[3];
    return { days: convertUnitToDays(high, unit), rangeDetected: true };
  }

  const singleMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(?:working|business|calendar)?\s*(days?|weeks?|wks?|months?|mos?|years?|yrs?)\b/
  );
  if (singleMatch) {
    const amount = Number.parseFloat(singleMatch[1]);
    const unit = singleMatch[2];
    return { days: convertUnitToDays(amount, unit), rangeDetected: false };
  }

  return { days: null, rangeDetected: false };
}

function convertUnitToDays(amount, unit) {
  if (!Number.isFinite(amount) || amount < 0) return null;
  if (unit.startsWith('yr') || unit.startsWith('year')) return round2(amount * 365);
  if (unit.startsWith('mo')) return round2(amount * 30);
  if (unit.startsWith('w')) return round2(amount * 7);
  return round2(amount);
}

/**
 * Normalizes a warranty duration string to months.
 * For ranges (e.g., "1-2 years"), uses the conservative lower bound.
 */
export function parseDurationToMonths(rawValue) {
  if (typeof rawValue === 'number' && Number.isFinite(rawValue) && rawValue >= 0) {
    return { months: round2(rawValue), rangeDetected: false, qualitativeNote: null };
  }
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return { months: null, rangeDetected: false, qualitativeNote: null };
  }

  const text = rawValue.trim().toLowerCase();
  if (/^(n\/a|na|none|nil|tbd|not\s+found|not\s+specified|null)$/i.test(text)) {
    return { months: null, rangeDetected: false, qualitativeNote: null };
  }

  if (/\blifetime\b/.test(text)) {
    return {
      months: null,
      rangeDetected: false,
      qualitativeNote: 'Lifetime warranty stated (requires manual verification; not converted to numeric months).',
    };
  }

  const rangeMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(\d+(?:\.\d+)?)\s*(years?|yrs?|months?|mos?|weeks?|wks?|days?)\b/
  );
  if (rangeMatch) {
    const low = Number.parseFloat(rangeMatch[1]);
    const unit = rangeMatch[3];
    return {
      months: convertUnitToMonths(low, unit),
      rangeDetected: true,
      qualitativeNote: null,
    };
  }

  const singleMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(years?|yrs?|months?|mos?|weeks?|wks?|days?)\b/
  );
  if (singleMatch) {
    const amount = Number.parseFloat(singleMatch[1]);
    const unit = singleMatch[2];
    return {
      months: convertUnitToMonths(amount, unit),
      rangeDetected: false,
      qualitativeNote: null,
    };
  }

  return { months: null, rangeDetected: false, qualitativeNote: null };
}

function convertUnitToMonths(amount, unit) {
  if (!Number.isFinite(amount) || amount < 0) return null;
  if (unit.startsWith('yr') || unit.startsWith('year')) return round2(amount * 12);
  if (unit.startsWith('mo')) return round2(amount);
  if (unit.startsWith('w')) return round2(amount / 4.345);
  return round2(amount / 30);
}

/**
 * Deterministic payment-terms score (0-100) derived only from explicit advance %
 * or credit/post-delivery indicators. Returns null when text is absent or unscorable.
 */
export function evaluatePaymentTerms(rawValue) {
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return { score: null, reason: 'Missing payment terms' };
  }

  const text = rawValue.trim().toLowerCase();
  if (/\b(no\s+advance|0%\s*advance|zero\s+advance)\b/.test(text)) {
    return { score: 95, reason: '0% advance payment required' };
  }

  const advanceMatch =
    text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:advance|upfront|deposit|upon\s+order|with\s+po)/) ||
    text.match(/(?:advance|upfront|deposit)\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%/);

  const netMatch = text.match(/\bnet\s*(\d{1,3})\b/);
  const netDays = netMatch ? Number.parseInt(netMatch[1], 10) : null;

  let score = null;
  const notes = [];

  if (advanceMatch) {
    const advancePct = Number.parseFloat(advanceMatch[1]);
    if (Number.isFinite(advancePct)) {
      if (advancePct === 0) score = 95;
      else if (advancePct <= 15) score = 85;
      else if (advancePct <= 30) score = 70;
      else if (advancePct <= 50) score = 50;
      else if (advancePct <= 75) score = 30;
      else score = 15;
      notes.push(`${advancePct}% advance payment`);
    }
  } else if (/\b(on\s+delivery|after\s+delivery|post[\s-]delivery|after\s+acceptance|upon\s+completion)\b/.test(text)) {
    score = 90;
    notes.push('Payment due on or after delivery/acceptance');
  }

  if (netDays !== null && Number.isFinite(netDays)) {
    if (score === null) {
      if (netDays >= 60) score = 95;
      else if (netDays >= 45) score = 88;
      else if (netDays >= 30) score = 80;
      else score = 68;
    } else if (netDays >= 45) {
      score = Math.min(100, score + 10);
    } else if (netDays >= 30) {
      score = Math.min(100, score + 5);
    }
    notes.push(`Net ${netDays} credit period`);
  }

  if (score === null) {
    return {
      score: null,
      reason: 'Payment terms present but lack explicit advance % or Net credit period for automated scoring.',
    };
  }

  return { score: round2(score), reason: notes.join(' · ') };
}

/**
 * Deterministic maintenance/support score (0-100) only when explicit coverage terms exist.
 */
export function evaluateMaintenanceTerms(rawValue) {
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return { score: null, reason: 'Missing maintenance/support terms' };
  }

  const text = rawValue.trim().toLowerCase();
  if (/\b(not\s+included|excluded|no\s+maintenance|no\s+support)\b/.test(text)) {
    return { score: 25, reason: 'Maintenance/support explicitly excluded' };
  }

  let score = null;
  const signals = [];

  if (/\b(24\s*x\s*7|24\/7)\b/.test(text)) {
    score = (score ?? 65) + 25;
    signals.push('24/7 support');
  }
  if (/\b(on[\s-]?site|included|free\s+of\s+charge|comprehensive)\b/.test(text)) {
    score = Math.max(score ?? 0, 75);
    if (/\bincluded|free\b/.test(text)) score = Math.min(100, score + 10);
    signals.push('Included/on-site support');
  }
  if (/\b(paid|additional\s+cost|chargeable|extra\s+cost|amc\s+extra)\b/.test(text)) {
    score = score !== null ? Math.max(30, score - 25) : 45;
    signals.push('Additional paid charges noted');
  }

  if (score === null) {
    return {
      score: null,
      reason: 'Maintenance terms present but too qualitative for automated scoring.',
    };
  }

  return { score: round2(Math.min(100, score)), reason: signals.join(' · ') };
}

/**
 * Deterministic contractual flexibility score (0-100) based on explicit cancellation/penalty text.
 */
export function evaluateContractualFlexibility(cancellationText, penaltiesText) {
  const combined = [cancellationText, penaltiesText]
    .filter((item) => typeof item === 'string' && item.trim() !== '')
    .join(' | ')
    .toLowerCase();

  if (!combined) {
    return { score: null, reason: 'Missing cancellation and penalty terms' };
  }

  let score = null;
  const signals = [];

  if (/\b(no\s+cancellation\s+(?:fee|penalty|charge)|without\s+penalty|free\s+cancellation)\b/.test(combined)) {
    score = 92;
    signals.push('Cancellation without penalty');
  } else if (/\b(non[\s-]?cancellable|no\s+refund|100%\s+penalty|forfeit)\b/.test(combined)) {
    score = 25;
    signals.push('Restrictive or non-cancellable terms');
  } else if (/\b(mutual\s+termination|notice\s+of\s+\d+\s*days|terminate\s+for\s+convenience)\b/.test(combined)) {
    score = 72;
    signals.push('Structured termination/notice provision');
  }

  if (/\b(liquidated\s+damages|late\s+delivery\s+penalty)\b/.test(combined)) {
    if (score === null) score = 60;
    signals.push('Delivery penalty clause present');
  }

  if (score === null) {
    return {
      score: null,
      reason: 'Cancellation/penalty clauses present but lack scorable flexibility indicators.',
    };
  }

  return { score: round2(score), reason: signals.join(' · ') };
}

/**
 * Converts a MongoDB Contract document into a normalized vendor profile while
 * preserving original values, quotes, page numbers, and confidence indicators.
 */
export function normalizeContractForComparison(contractDoc, qualityRating = null) {
  const extraction = contractDoc?.extraction || {};

  const vendorName = getExtractedField(extraction, 'vendorName');
  const contractTitle = getExtractedField(extraction, 'contractTitle');
  const totalContractValue = getExtractedField(extraction, 'totalContractValue');
  const currencyField = getExtractedField(extraction, 'currency');
  const productOrServiceDescription = getExtractedField(extraction, 'productOrServiceDescription');
  const unitPrice = getExtractedField(extraction, 'unitPrice');
  const quantity = getExtractedField(extraction, 'quantity');
  const deliveryTimeline = getExtractedField(extraction, 'deliveryTimeline');
  const warrantyPeriod = getExtractedField(extraction, 'warrantyPeriod');
  const paymentTerms = getExtractedField(extraction, 'paymentTerms');
  const maintenanceSupportTerms = getExtractedField(extraction, 'maintenanceSupportTerms');
  const cancellationTerms = getExtractedField(extraction, 'cancellationTerms');
  const penalties = getExtractedField(extraction, 'penalties');
  const performanceSecurity = getExtractedField(extraction, 'performanceSecurity');
  const contractDuration = getExtractedField(extraction, 'contractDuration');

  const normalizedPrice = parseNumericValue(totalContractValue.value);
  const normalizedCurrency = normalizeCurrency(
    currencyField.value,
    typeof totalContractValue.value === 'string' ? totalContractValue.value : null
  );
  const normalizedUnitPrice = parseNumericValue(unitPrice.value);
  const normalizedQuantity = parseNumericValue(quantity.value);
  const deliveryInfo = parseDurationToDays(deliveryTimeline.value);
  const warrantyInfo = parseDurationToMonths(warrantyPeriod.value);
  const paymentEval = evaluatePaymentTerms(paymentTerms.value);
  const maintenanceEval = evaluateMaintenanceTerms(maintenanceSupportTerms.value);
  const flexibilityEval = evaluateContractualFlexibility(
    cancellationTerms.value,
    penalties.value
  );

  const validQualityRating =
    typeof qualityRating === 'number' && Number.isFinite(qualityRating) && qualityRating >= 0 && qualityRating <= 100
      ? round2(qualityRating)
      : null;

  const warnings = [];
  if (deliveryInfo.rangeDetected) {
    warnings.push(`Delivery range detected ("${deliveryTimeline.value}"); using conservative upper bound of ${deliveryInfo.days} days.`);
  }
  if (warrantyInfo.rangeDetected) {
    warnings.push(`Warranty range detected ("${warrantyPeriod.value}"); using conservative lower bound of ${warrantyInfo.months} months.`);
  }
  if (warrantyInfo.qualitativeNote) {
    warnings.push(warrantyInfo.qualitativeNote);
  }
  if (totalContractValue.value !== null && normalizedPrice === null) {
    warnings.push(`Unable to parse numeric total price from "${totalContractValue.value}".`);
  }
  if (totalContractValue.value !== null && normalizedPrice !== null && !normalizedCurrency) {
    warnings.push('Currency could not be determined for total contract price.');
  }
  if (contractDoc?.textTruncated) {
    warnings.push('Source PDF exceeded extraction limits and was partially truncated.');
  }

  return {
    contractId: String(contractDoc._id),
    originalName: contractDoc.originalName,
    vendorName: vendorName.value || contractDoc.originalName,
    hasExtractedVendorName: vendorName.value !== null,
    contractTitle: contractTitle.value,
    analyzedAt: contractDoc.analyzedAt || contractDoc.createdAt || null,
    aiModel: contractDoc.aiModel || null,
    normalized: {
      price: normalizedPrice,
      currency: normalizedCurrency,
      unitPrice: normalizedUnitPrice,
      quantity: normalizedQuantity,
      deliveryDays: deliveryInfo.days,
      warrantyMonths: warrantyInfo.months,
      paymentScore: paymentEval.score,
      paymentNote: paymentEval.reason,
      maintenanceScore: maintenanceEval.score,
      maintenanceNote: maintenanceEval.reason,
      flexibilityScore: flexibilityEval.score,
      flexibilityNote: flexibilityEval.reason,
      qualityRating: validQualityRating,
    },
    fields: {
      vendorName,
      contractTitle,
      totalContractValue,
      currency: currencyField,
      productOrServiceDescription,
      unitPrice,
      quantity,
      deliveryTimeline,
      warrantyPeriod,
      paymentTerms,
      maintenanceSupportTerms,
      cancellationTerms,
      penalties,
      performanceSecurity,
      contractDuration,
    },
    risks: Array.isArray(extraction.importantRisks) ? extraction.importantRisks : [],
    warnings,
  };
}
