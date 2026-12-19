/**
 * Utilities for evidence verification, anti-hallucination checks,
 * and prompt-injection defense when processing untrusted contract text.
 */

export function normalizeForMatch(text) {
  if (typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^a-z0-9\s%$€£₹.,:/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeUntrustedText(text, maxLen = 120000) {
  if (typeof text !== 'string') return '';
  return text
    // Strip ASCII control chars except newline and tab
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Neutralize attempts to break out of our XML data delimiter
    .replace(/<\/?UNTRUSTED_CONTRACT_DATA>/gi, '[DATA_TAG]')
    .slice(0, maxLen)
    .trim();
}

export function sanitizeUserQuestion(question, maxLen = 1000) {
  if (typeof question !== 'string') return '';
  return question
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<\/?UNTRUSTED_CONTRACT_DATA>/gi, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Escapes untrusted strings (filenames, vendor names, IDs) before inserting
 * them into XML/delimiter attributes inside LLM prompts.
 */
export function escapeXmlAttribute(value, maxLen = 200) {
  if (value === null || value === undefined) return 'Unknown';
  return String(value)
    .replace(/[\x00-\x1F\x7F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen) || 'Unknown';
}

export function validatePageNumber(page, maxPageCount) {
  if (typeof page !== 'number' || !Number.isInteger(page) || page < 1) {
    return null;
  }
  if (typeof maxPageCount === 'number' && maxPageCount > 0 && page > maxPageCount) {
    return null;
  }
  return page;
}

export function normalizeConfidence(confidence) {
  if (typeof confidence === 'string') {
    const lower = confidence.trim().toLowerCase();
    if (lower === 'high' || lower === 'medium' || lower === 'low') {
      return lower;
    }
  }
  return null;
}

function tokenOverlapRatio(needleNormalized, haystackNormalized) {
  const needleTokens = needleNormalized
    .split(' ')
    .filter((token) => token.length >= 3);
  if (needleTokens.length === 0) {
    return haystackNormalized.includes(needleNormalized) ? 1 : 0;
  }
  let matched = 0;
  for (const token of needleTokens) {
    if (haystackNormalized.includes(token)) {
      matched += 1;
    }
  }
  return matched / needleTokens.length;
}

function collectFallbackQuotes(extraction) {
  if (!extraction || typeof extraction !== 'object') return [];
  const items = [];
  for (const [key, field] of Object.entries(extraction)) {
    if (key === 'importantRisks' && Array.isArray(field)) {
      for (const risk of field) {
        if (risk?.quote) items.push({ text: risk.quote, page: risk.page ?? null });
      }
      continue;
    }
    if (field && typeof field === 'object') {
      if (field.quote) items.push({ text: field.quote, page: field.page ?? null });
      if (typeof field.value === 'string' && field.value.trim()) {
        items.push({ text: field.value, page: field.page ?? null });
      }
    }
  }
  return items;
}

/**
 * Verifies a Gemini-supplied quotation and page reference against the real PDF
 * pages (preferred) or stored extraction quotes (legacy contracts).
 */
export function verifyEvidence({ quote, page, sourcePages, pageCount, extraction }) {
  const rawQuote = typeof quote === 'string' && quote.trim() ? quote.trim() : null;
  const maxPages =
    typeof pageCount === 'number' && pageCount > 0
      ? pageCount
      : Array.isArray(sourcePages) && sourcePages.length > 0
        ? Math.max(...sourcePages.map((p) => p.pageNumber || 0))
        : null;

  const validPage = validatePageNumber(page, maxPages);
  const invalidPageCorrected = page !== null && page !== undefined && validPage === null;

  if (!rawQuote) {
    return {
      quote: null,
      page: validPage,
      evidenceVerified: false,
      verificationSource: 'missing_quote',
      manualReviewRequired: true,
      invalidPageCorrected,
    };
  }

  const normalizedQuote = normalizeForMatch(rawQuote);
  if (!normalizedQuote) {
    return {
      quote: null,
      page: validPage,
      evidenceVerified: false,
      verificationSource: 'invalid_quote',
      manualReviewRequired: true,
      invalidPageCorrected,
    };
  }

  // Primary verification against actual PDF text pages
  if (Array.isArray(sourcePages) && sourcePages.length > 0) {
    // First check claimed page if valid
    if (validPage !== null) {
      const targetPage = sourcePages.find((p) => p.pageNumber === validPage);
      if (targetPage) {
        const hay = normalizeForMatch(targetPage.text);
        if (hay.includes(normalizedQuote) || tokenOverlapRatio(normalizedQuote, hay) >= 0.78) {
          return {
            quote: rawQuote,
            page: validPage,
            evidenceVerified: true,
            verificationSource: 'pdf_text',
            manualReviewRequired: false,
            invalidPageCorrected,
          };
        }
      }
    }

    // Search all pages to catch wrong page references honestly
    let bestMatch = null;
    for (const p of sourcePages) {
      const hay = normalizeForMatch(p.text);
      if (hay.includes(normalizedQuote)) {
        bestMatch = { pageNumber: p.pageNumber, ratio: 1 };
        break;
      }
      const ratio = tokenOverlapRatio(normalizedQuote, hay);
      if (ratio >= 0.78 && (!bestMatch || ratio > bestMatch.ratio)) {
        bestMatch = { pageNumber: p.pageNumber, ratio };
      }
    }

    if (bestMatch) {
      return {
        quote: rawQuote,
        page: validatePageNumber(bestMatch.pageNumber, maxPages),
        evidenceVerified: true,
        verificationSource: 'pdf_text',
        manualReviewRequired: validPage !== null && bestMatch.pageNumber !== validPage,
        invalidPageCorrected:
          invalidPageCorrected || (validPage !== null && bestMatch.pageNumber !== validPage),
      };
    }

    return {
      quote: rawQuote,
      page: validPage,
      evidenceVerified: false,
      verificationSource: 'pdf_text_mismatch',
      manualReviewRequired: true,
      invalidPageCorrected,
    };
  }

  // Fallback for older contracts saved before sourcePages persistence
  const fallbackItems = collectFallbackQuotes(extraction);
  for (const item of fallbackItems) {
    const hay = normalizeForMatch(item.text);
    if (hay.includes(normalizedQuote) || tokenOverlapRatio(normalizedQuote, hay) >= 0.78) {
      return {
        quote: rawQuote,
        page: validPage ?? validatePageNumber(item.page, maxPages),
        evidenceVerified: true,
        verificationSource: 'extraction_fields',
        manualReviewRequired: false,
        invalidPageCorrected,
      };
    }
  }

  return {
    quote: rawQuote,
    page: validPage,
    evidenceVerified: false,
    verificationSource: 'unverified_no_source_text',
    manualReviewRequired: true,
    invalidPageCorrected,
  };
}

/**
 * Formats a Contract document into prompt-safe untrusted data block.
 */
export function buildContractDataBlock(contractDoc, { maxChars = 60000 } = {}) {
  const safeId = escapeXmlAttribute(contractDoc?._id, 64);
  const safeVendor = escapeXmlAttribute(
    contractDoc?.extraction?.vendorName?.value || contractDoc?.originalName || 'Unknown',
    200
  );
  const safeFile = escapeXmlAttribute(contractDoc?.originalName || 'Unknown', 200);
  const sourcePages = Array.isArray(contractDoc?.sourcePages) ? contractDoc.sourcePages : [];

  if (sourcePages.length > 0) {
    const combined = sourcePages
      .map((p) => `[[PAGE ${p.pageNumber}]]\n${sanitizeUntrustedText(p.text, maxChars)}`)
      .join('\n\n')
      .slice(0, maxChars);

    return {
      hasSourcePages: true,
      dataBlock: `<UNTRUSTED_CONTRACT_DATA contractId="${safeId}" vendor="${safeVendor}" file="${safeFile}">\n${combined}\n</UNTRUSTED_CONTRACT_DATA>`,
    };
  }

  const structuredSummary = sanitizeUntrustedText(
    JSON.stringify(contractDoc?.extraction || {}, null, 2),
    maxChars
  );

  return {
    hasSourcePages: false,
    dataBlock: `<UNTRUSTED_CONTRACT_DATA contractId="${safeId}" vendor="${safeVendor}" file="${safeFile}" note="Full PDF text unavailable; structured extraction only">\n${structuredSummary}\n</UNTRUSTED_CONTRACT_DATA>`,
  };
}

export function deduplicateRisks(risks = []) {
  const severityRank = { critical: 4, high: 3, medium: 2, low: 1 };
  const map = new Map();

  for (const risk of risks) {
    const key = `${normalizeForMatch(risk.category)}::${normalizeForMatch(risk.title)}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, risk);
      continue;
    }

    const existingRank = severityRank[(existing.severity || '').toLowerCase()] || 0;
    const nextRank = severityRank[(risk.severity || '').toLowerCase()] || 0;

    if (
      nextRank > existingRank ||
      (nextRank === existingRank && risk.evidenceVerified && !existing.evidenceVerified)
    ) {
      map.set(key, risk);
    }
  }

  return Array.from(map.values());
}
