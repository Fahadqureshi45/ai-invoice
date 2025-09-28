
export interface Currency {
  value: string;
  label: string;
  symbol: string;
}

export const currencies: Currency[] = [
  { value: 'USD', label: 'USD - United States Dollar', symbol: '$' },
  { value: 'EUR', label: 'EUR - Euro', symbol: '€' },
  { value: 'GBP', label: 'GBP - British Pound Sterling', symbol: '£' },
  { value: 'JPY', label: 'JPY - Japanese Yen', symbol: '¥' },
  { value: 'CAD', label: 'CAD - Canadian Dollar', symbol: '$' },
  { value: 'AUD', label: 'AUD - Australian Dollar', symbol: '$' },
  { value: 'CHF', label: 'CHF - Swiss Franc', symbol: 'CHF' },
  { value: 'CNY', label: 'CNY - Chinese Yuan', symbol: '¥' },
  { value: 'INR', label: 'INR - Indian Rupee', symbol: '₹' },
  { value: 'PKR', label: 'PKR - Pakistani Rupee', symbol: 'Rs' },
];

export const getCurrencySymbol = (currencyCode: string): string => {
  const currency = currencies.find(c => c.value === currencyCode);
  return currency ? currency.symbol : '$';
};
