import { notFound } from '../lib/errors.js';

const customers = [
  {
    id: 'guest',
    name: 'Guest',
    guest: true,
    wholesale: false,
    hasSavedAddress: false,
    loyaltyPoints: 0,
    segment: 'public',
    theme: 'classic',
  },
  {
    id: 'cust-ada',
    name: 'Ada',
    guest: false,
    wholesale: false,
    hasSavedAddress: true,
    loyaltyPoints: 1500,
    segment: 'public',
    theme: 'dynamic',
  },
  {
    id: 'cust-bulk',
    name: 'Bulk Buyers Ltd',
    guest: false,
    wholesale: true,
    hasSavedAddress: false,
    loyaltyPoints: 0,
    segment: 'enterprise-acct-42',
    theme: 'classic',
  },
];

const customersById = new Map(customers.map((customer) => [customer.id, customer]));

export function findCustomer(customerId = 'guest') {
  const customer = customersById.get(customerId);
  if (!customer) {
    throw notFound(`Unknown customer: ${customerId}`);
  }
  return customer;
}
