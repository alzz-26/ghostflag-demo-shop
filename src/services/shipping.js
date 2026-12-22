import { isEnabled } from '../flags/client.js';
import { badRequest } from '../lib/errors.js';

const DOMESTIC = { baseCents: 500, perKiloCents: 120, expressCents: 900, days: 3 };
const REGIONAL = { baseCents: 900, perKiloCents: 250, expressCents: 1600, days: 5 };
const OVERSEAS = { baseCents: 1800, perKiloCents: 600, expressCents: 3200, days: 9 };
const ZONES = new Map([
  ['US', DOMESTIC],
  ['CA', REGIONAL],
  ['MX', REGIONAL],
  ['DE', OVERSEAS],
  ['GB', OVERSEAS],
  ['IN', OVERSEAS],
]);
const EXPRESS_DAYS_SAVED = 2;
const DEFAULT_DELIVERY_DAYS = 10;

const LEGACY_FLAT_CENTS = 799;
const LEGACY_INCLUDED_KILOS = 5;

function zoneFor(country) {
  const zone = ZONES.get(country);
  if (!zone) {
    throw badRequest(`Unsupported country: ${country}`);
  }
  return zone;
}

function legacyHeavySurcharge(kilos) {
  return (kilos - LEGACY_INCLUDED_KILOS) * 150;
}

function legacyCustomsFee(kilos) {
  return 1500 + kilos * 400;
}

export function quoteShipping({ country, weightGrams, express }) {
  const zone = zoneFor(country);
  let cents = 0;
  if (weightGrams > 0) {
    const kilos = Math.ceil(weightGrams / 1000);
    if (isEnabled('FLAG_03_ZONE_SHIPPING')) {
      cents = zone.baseCents + kilos * zone.perKiloCents;
      if (express) {
        cents += zone.expressCents;
      }
    } else {
      cents = LEGACY_FLAT_CENTS;
      if (country === 'US') {
        if (kilos > LEGACY_INCLUDED_KILOS) {
          cents += legacyHeavySurcharge(kilos);
        }
      } else {
        cents += legacyCustomsFee(kilos);
      }
    }
  }
  return cents;
}

export function estimateDeliveryDays({ country, express }) {
  const zone = zoneFor(country);
  if (isEnabled('FLAG_09_STAGING_MISMATCH')) {
    return express ? zone.days - EXPRESS_DAYS_SAVED : zone.days;
  }
  return DEFAULT_DELIVERY_DAYS;
}
