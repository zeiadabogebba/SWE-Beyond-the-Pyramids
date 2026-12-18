// Payment accounts shown to customers, the deposit rule and the promo codes.
const settings = {
  depositEnabled: process.env.DEPOSIT_ENABLED !== 'false',
  depositPercent: Number(process.env.DEPOSIT_PERCENT) || 50,
};

// A method with no number set is not offered to customers.
const paymentMethods = () => [
  { id: 'instapay',      number: process.env.INSTAPAY_NUMBER },
  { id: 'vodafone-cash', number: process.env.VODAFONE_CASH_NUMBER },
].filter((m) => m.number);

const promoCodes = [
  { code: 'PYRAMID10', discount: 10 },
  { code: 'NILE15',    discount: 15 },
];

module.exports = { settings, paymentMethods, promoCodes };
