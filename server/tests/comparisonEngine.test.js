import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_CONTRACTS,
  validateQualityRatings,
} from '../controllers/vendorController.js';
import {
  compareContractDocuments,
  DEFAULT_COMPARISON_WEIGHTS,
  validateComparisonWeights,
} from '../services/comparisonService.js';
import {
  normalizeCurrency,
  parseDurationToDays,
  parseDurationToMonths,
  parseNumericValue,
} from '../utils/contractNormalizer.js';

function makeDoc(id, name, fields = {}) {
  const wrap = (val, page = 1) =>
    val === null || val === undefined
      ? { value: null, quote: null, page: null, confidence: null }
      : { value: val, quote: `Source text for ${val}`, page, confidence: 'high' };

  return {
    _id: id,
    originalName: `${name}.pdf`,
    analyzedAt: new Date('2026-12-20T00:00:00.000Z'),
    aiModel: 'gemini-3.5-flash-lite',
    extraction: {
      vendorName: wrap(fields.vendorName ?? name),
      contractTitle: wrap(fields.contractTitle ?? 'Supply Agreement'),
      totalContractValue: wrap(fields.totalContractValue ?? null),
      currency: wrap(fields.currency ?? null),
      productOrServiceDescription: wrap(fields.productOrServiceDescription ?? null),
      unitPrice: wrap(fields.unitPrice ?? null),
      quantity: wrap(fields.quantity ?? null),
      deliveryTimeline: wrap(fields.deliveryTimeline ?? null),
      warrantyPeriod: wrap(fields.warrantyPeriod ?? null),
      paymentTerms: wrap(fields.paymentTerms ?? null),
      maintenanceSupportTerms: wrap(fields.maintenanceSupportTerms ?? null),
      cancellationTerms: wrap(fields.cancellationTerms ?? null),
      penalties: wrap(fields.penalties ?? null),
      performanceSecurity: wrap(fields.performanceSecurity ?? null),
      contractDuration: wrap(fields.contractDuration ?? null),
      importantRisks: fields.importantRisks ?? [],
    },
  };
}

test('normalizers parse numeric prices, currencies, days, and months accurately', () => {
  assert.equal(parseNumericValue('₹10,00,000'), 1000000);
  assert.equal(parseNumericValue('1.5 crore'), 15000000);
  assert.equal(parseNumericValue('10 lakh'), 1000000);
  assert.equal(parseNumericValue('TBD'), null);

  assert.equal(normalizeCurrency('₹'), 'INR');
  assert.equal(normalizeCurrency(null, '$45,000'), 'USD');

  assert.deepEqual(parseDurationToDays('3 weeks'), { days: 21, rangeDetected: false });
  assert.deepEqual(parseDurationToDays('15-20 days'), { days: 20, rangeDetected: true });

  assert.deepEqual(parseDurationToMonths('2 years'), {
    months: 24,
    rangeDetected: false,
    qualitativeNote: null,
  });
  assert.deepEqual(parseDurationToMonths('1-2 years'), {
    months: 12,
    rangeDetected: true,
    qualitativeNote: null,
  });
});

test('two-vendor comparison ranks deterministically and excludes missing quality', () => {
  const a = makeDoc('id-a', 'Unit A', {
    totalContractValue: '10,00,000',
    currency: 'INR',
    deliveryTimeline: '20 days',
    warrantyPeriod: '2 years',
    paymentTerms: '30% advance, Net 30',
  });
  const b = makeDoc('id-b', 'Unit B', {
    totalContractValue: '12,00,000',
    currency: 'INR',
    deliveryTimeline: '10 days',
    warrantyPeriod: '3 years',
    paymentTerms: '0% advance, Net 45',
  });

  const result = compareContractDocuments([a, b], { weights: DEFAULT_COMPARISON_WEIGHTS });
  assert.equal(result.priceComparable, true);
  assert.equal(result.comparableCurrency, 'INR');
  assert.equal(result.rankings.length, 2);
  // Quality excluded since no rating was supplied
  const vendorA = result.vendors.find((v) => v.contractId === 'id-a');
  assert.equal(vendorA.criterionScores.quality, null);
  assert.equal(vendorA.coveragePct, 85);
  assert.equal(vendorA.isComplete, false);
});

test('three-vendor comparison and weight shifts alter rankings', () => {
  const cheap = makeDoc('id-1', 'Low Cost', {
    totalContractValue: 900000,
    currency: 'INR',
    deliveryTimeline: '30 days',
    warrantyPeriod: '12 months',
    paymentTerms: '50% advance',
  });
  const fast = makeDoc('id-2', 'Fast', {
    totalContractValue: 1100000,
    currency: 'INR',
    deliveryTimeline: '10 days',
    warrantyPeriod: '18 months',
    paymentTerms: '20% advance',
  });
  const durable = makeDoc('id-3', 'Durable', {
    totalContractValue: 1200000,
    currency: 'INR',
    deliveryTimeline: '25 days',
    warrantyPeriod: '36 months',
    paymentTerms: '10% advance, Net 45',
  });

  const priceHeavy = compareContractDocuments([cheap, fast, durable], {
    weights: { price: 70, warranty: 10, delivery: 10, quality: 0, paymentTerms: 10, maintenance: 0, flexibility: 0 },
  });
  assert.equal(priceHeavy.rankings[0].contractId, 'id-1');

  const deliveryHeavy = compareContractDocuments([cheap, fast, durable], {
    weights: { price: 10, warranty: 10, delivery: 70, quality: 0, paymentTerms: 10, maintenance: 0, flexibility: 0 },
  });
  assert.equal(deliveryHeavy.rankings[0].contractId, 'id-2');

  const warrantyHeavy = compareContractDocuments([cheap, fast, durable], {
    weights: { price: 10, warranty: 70, delivery: 10, quality: 0, paymentTerms: 10, maintenance: 0, flexibility: 0 },
  });
  assert.equal(warrantyHeavy.rankings[0].contractId, 'id-3');
});

test('missing price and missing warranty are excluded and renormalized, never zero', () => {
  const complete = makeDoc('id-c', 'Complete', {
    totalContractValue: 500000,
    currency: 'INR',
    deliveryTimeline: '15 days',
    warrantyPeriod: '24 months',
    paymentTerms: '20% advance',
  });
  const missingBoth = makeDoc('id-m', 'Incomplete', {
    totalContractValue: null,
    currency: null,
    deliveryTimeline: '15 days',
    warrantyPeriod: null,
    paymentTerms: '20% advance',
  });

  const result = compareContractDocuments([complete, missingBoth]);
  const inc = result.vendors.find((v) => v.contractId === 'id-m');
  assert.equal(inc.criterionScores.price, null);
  assert.equal(inc.criterionScores.warranty, null);
  assert.equal(inc.isComplete, false);
  assert.ok(inc.excludedCriteria.some((c) => c.key === 'price'));
  assert.ok(inc.excludedCriteria.some((c) => c.key === 'warranty'));
  assert.equal(inc.coveragePct, 30); // delivery 20 + paymentTerms 10
});

test('incompatible currencies disable direct price comparison and warn explicitly', () => {
  const inr = makeDoc('id-inr', 'Domestic', {
    totalContractValue: 1000000,
    currency: 'INR',
    deliveryTimeline: '14 days',
    warrantyPeriod: '1 year',
  });
  const usd = makeDoc('id-usd', 'International', {
    totalContractValue: 12000,
    currency: 'USD',
    deliveryTimeline: '14 days',
    warrantyPeriod: '1 year',
  });

  const result = compareContractDocuments([inr, usd]);
  assert.equal(result.priceComparable, false);
  assert.deepEqual(result.currenciesDetected.sort(), ['INR', 'USD']);
  assert.equal(result.vendors[0].criterionScores.price, null);
  assert.equal(result.vendors[1].criterionScores.price, null);
  assert.ok(result.warnings.some((w) => w.toLowerCase().includes('incompatible currencies')));
});

test('equal vendor scores receive shared tie rank', () => {
  const a = makeDoc('id-t1', 'Tie A', {
    totalContractValue: 500000,
    currency: 'INR',
    deliveryTimeline: '15 days',
    warrantyPeriod: '2 years',
    paymentTerms: '30% advance',
  });
  const b = makeDoc('id-t2', 'Tie B', {
    totalContractValue: 500000,
    currency: 'INR',
    deliveryTimeline: '15 days',
    warrantyPeriod: '2 years',
    paymentTerms: '30% advance',
  });

  const result = compareContractDocuments([a, b]);
  assert.equal(result.rankings[0].rank, 1);
  assert.equal(result.rankings[1].rank, 1);
  assert.equal(result.rankings[0].isTie, true);
  assert.equal(result.rankings[1].isTie, true);
});

test('completely empty extraction yields unrankable vendor without crash', () => {
  const emptyA = makeDoc('id-e1', 'Empty A');
  const emptyB = makeDoc('id-e2', 'Empty B');

  const result = compareContractDocuments([emptyA, emptyB]);
  assert.equal(result.rankings.length, 0);
  assert.equal(result.vendors[0].isRankable, false);
  assert.equal(result.vendors[0].overallScore, null);
  assert.equal(result.vendors[0].rank, null);
});

test('weight validation rejects invalid sums, negatives, and unknown criteria', () => {
  assert.equal(validateComparisonWeights(DEFAULT_COMPARISON_WEIGHTS).valid, true);
  assert.equal(validateComparisonWeights({ price: 50, warranty: 40 }).valid, false);
  assert.equal(validateComparisonWeights({ price: -10, warranty: 110 }).valid, false);
  assert.equal(validateComparisonWeights({ price: 100, bogus: 0 }).valid, false);
});

test('validateQualityRatings rejects IDs not included in contractIds and invalid ranges', () => {
  assert.equal(MAX_CONTRACTS, 20);

  const valid = validateQualityRatings(
    { 'id-1': 85, 'id-2': '' },
    ['id-1', 'id-2']
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.ratings, { 'id-1': 85 });

  const extraId = validateQualityRatings(
    { 'id-1': 80, 'id-other': 90 },
    ['id-1', 'id-2']
  );
  assert.equal(extraId.valid, false);
  assert.ok(extraId.message.includes('id-other'));

  const outOfRange = validateQualityRatings({ 'id-1': 120 }, ['id-1', 'id-2']);
  assert.equal(outOfRange.valid, false);

  const negative = validateQualityRatings({ 'id-1': -5 }, ['id-1', 'id-2']);
  assert.equal(negative.valid, false);
});

test('renormalized overallScore matches manual weighted average when criteria are excluded', () => {
  const v1 = makeDoc('id-p1', 'Vendor One', {
    totalContractValue: 1000,
    currency: 'INR',
    deliveryTimeline: '10 days',
    warrantyPeriod: '24 months',
  });
  const v2 = makeDoc('id-p2', 'Vendor Two', {
    totalContractValue: 2000,
    currency: 'INR',
    deliveryTimeline: '20 days',
    warrantyPeriod: '12 months',
  });

  // Active weights: price 50, delivery 25, warranty 25 (quality/paymentTerms 0)
  // v2 raw scores: price=50, delivery=50, warranty=50 -> overallScore must equal 50
  const result = compareContractDocuments([v1, v2], {
    weights: {
      price: 50,
      delivery: 25,
      warranty: 25,
      quality: 0,
      paymentTerms: 0,
      maintenance: 0,
      flexibility: 0,
    },
  });
  const r1 = result.vendors.find((v) => v.contractId === 'id-p1');
  const r2 = result.vendors.find((v) => v.contractId === 'id-p2');
  assert.equal(r1.overallScore, 100);
  assert.equal(r2.overallScore, 50);

  // Now exclude warranty on v2 -> remaining weight is price 50 + delivery 25 = 75
  const v2NoWarranty = makeDoc('id-p2', 'Vendor Two', {
    totalContractValue: 2000,
    currency: 'INR',
    deliveryTimeline: '20 days',
    warrantyPeriod: null,
  });
  const partial = compareContractDocuments([v1, v2NoWarranty], {
    weights: {
      price: 50,
      delivery: 25,
      warranty: 25,
      quality: 0,
      paymentTerms: 0,
      maintenance: 0,
      flexibility: 0,
    },
  });
  const rp2 = partial.vendors.find((v) => v.contractId === 'id-p2');
  // price=50 (eff 66.67%), delivery=50 (eff 33.33%) -> 50, coveragePct=75
  assert.equal(rp2.coveragePct, 75);
  assert.equal(rp2.overallScore, 50);
  assert.equal(rp2.isComplete, false);
});
