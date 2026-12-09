const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const CURRENCIES = [
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', exchangeRate: 0.065 },
  { code: 'OMR', name: 'Omani Rial', symbol: 'OMR', exchangeRate: 2.60 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', exchangeRate: 0.128 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KD', exchangeRate: 3.25 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', exchangeRate: 0.0066 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', exchangeRate: 0.138 },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', exchangeRate: 0.00073 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', exchangeRate: 0.60 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', exchangeRate: 0.145 },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', exchangeRate: 0.0027 },
  { code: 'MDL', name: 'Moldovan Leu', symbol: 'MDL', exchangeRate: 0.056 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', exchangeRate: 0.093 },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', exchangeRate: 0.25 },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', exchangeRate: 0.22 },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', exchangeRate: 0.011 },
  { code: 'RSD', name: 'Serbian Dinar', symbol: 'din', exchangeRate: 0.0092 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', exchangeRate: 0.094 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', exchangeRate: 1.13 },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', exchangeRate: 0.024 },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: 'Rs', exchangeRate: 0.0075 },
  { code: 'TWD', name: 'New Taiwan Dollar', symbol: 'NT$', exchangeRate: 0.031 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BD', exchangeRate: 2.65 },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'JD', exchangeRate: 1.41 },
  { code: 'LYD', name: 'Libyan Dinar', symbol: 'LD', exchangeRate: 0.21 },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'MAD', exchangeRate: 0.10 },
  { code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh', exchangeRate: 0.00038 },
  { code: 'TND', name: 'Tunisian Dinar', symbol: 'DT', exchangeRate: 0.32 },
];

const ALL_65_COUNTRIES = [
  { code: 'PK', name: 'Pakistan', currency: 'PKR' },
  { code: 'ID', name: 'Indonesia', currency: 'IDR' },
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'IN', name: 'India', currency: 'INR' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
  { code: 'DE', name: 'Deutschland', currency: 'EUR' },
  { code: 'ES', name: 'España', currency: 'EUR' },
  { code: 'FR', name: 'France', currency: 'EUR' },
  { code: 'CA', name: 'Canada', currency: 'CAD' },
  { code: 'AU', name: 'Australia', currency: 'AUD' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT' },
  { code: 'GH', name: 'Ghana', currency: 'GHS' },
  { code: 'OM', name: 'Oman', currency: 'OMR' },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD' },
  { code: 'SG', name: 'Singapore', currency: 'SGD' },
  { code: 'QA', name: 'Qatar', currency: 'QAR' },
  { code: 'KW', name: 'Kuwait', currency: 'KWD' },
  { code: 'EG', name: 'Egypt', currency: 'EGP' },
  { code: 'TR', name: 'Turkey', currency: 'TRY' },
  { code: 'TH', name: 'Thailand', currency: 'THB' },
  { code: 'VN', name: 'Vietnam', currency: 'VND' },
  { code: 'PH', name: 'Philippines', currency: 'PHP' },
  { code: 'JP', name: 'Japan', currency: 'JPY' },
  { code: 'CN', name: 'China', currency: 'CNY' },
  { code: 'KR', name: 'South Korea', currency: 'KRW' },
  { code: 'IT', name: 'Italy', currency: 'EUR' },
  { code: 'NL', name: 'Netherlands', currency: 'EUR' },
  { code: 'BR', name: 'Brazil', currency: 'BRL' },
  { code: 'AR', name: 'Argentina', currency: 'ARS' },
  { code: 'MX', name: 'Mexico', currency: 'MXN' },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD' },
  { code: 'AT', name: 'Austria', currency: 'EUR' },
  { code: 'BE', name: 'Belgium', currency: 'EUR' },
  { code: 'HR', name: 'Croatia', currency: 'EUR' },
  { code: 'CY', name: 'Cyprus', currency: 'EUR' },
  { code: 'DK', name: 'Denmark', currency: 'DKK' },
  { code: 'EE', name: 'Estonia', currency: 'EUR' },
  { code: 'FI', name: 'Finland', currency: 'EUR' },
  { code: 'HU', name: 'Hungary', currency: 'HUF' },
  { code: 'IE', name: 'Ireland', currency: 'EUR' },
  { code: 'MD', name: 'Moldova', currency: 'MDL' },
  { code: 'NO', name: 'Norway', currency: 'NOK' },
  { code: 'PL', name: 'Poland', currency: 'PLN' },
  { code: 'PT', name: 'Portugal', currency: 'EUR' },
  { code: 'RO', name: 'Romania', currency: 'RON' },
  { code: 'RU', name: 'Russia', currency: 'RUB' },
  { code: 'RS', name: 'Serbia', currency: 'RSD' },
  { code: 'SK', name: 'Slovakia', currency: 'EUR' },
  { code: 'SE', name: 'Sweden', currency: 'SEK' },
  { code: 'CH', name: 'Switzerland', currency: 'CHF' },
  { code: 'UA', name: 'Ukraine', currency: 'UAH' },
  { code: 'NP', name: 'Nepal', currency: 'NPR' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR' },
  { code: 'TW', name: 'Taiwan', currency: 'TWD' },
  { code: 'BH', name: 'Bahrain', currency: 'BHD' },
  { code: 'JO', name: 'Jordan', currency: 'JOD' },
  { code: 'KE', name: 'Kenya', currency: 'KES' },
  { code: 'LY', name: 'Libya', currency: 'LYD' },
  { code: 'MA', name: 'Morocco', currency: 'MAD' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR' },
  { code: 'TZ', name: 'Tanzania', currency: 'TZS' },
  { code: 'TN', name: 'Tunisia', currency: 'TND' },
];

async function main() {
  console.log('--- 1. Upserting Currencies ---');
  for (const c of CURRENCIES) {
    await prisma.currency.upsert({
      where: { code: c.code },
      update: {
        name: c.name,
        symbol: c.symbol,
        exchangeRate: c.exchangeRate,
        isActive: true,
      },
      create: {
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        exchangeRate: c.exchangeRate,
        isActive: true,
      },
    });
  }
  console.log(`Upserted ${CURRENCIES.length} missing currencies.`);

  console.log('--- 2. Finding English Language ---');
  let lang = await prisma.language.findFirst({ where: { code: 'en' } });
  if (!lang) {
    lang = await prisma.language.findFirst();
  }
  if (!lang) {
    throw new Error('No language found in DB!');
  }

  console.log('--- 3. Upserting All 65 Countries in DB ---');
  for (const item of ALL_65_COUNTRIES) {
    const cur = await prisma.currency.findUnique({ where: { code: item.currency } });
    if (!cur) {
      console.warn(`Currency ${item.currency} not found for country ${item.code}`);
      continue;
    }

    await prisma.country.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        currencyId: cur.id,
        defaultLanguageId: lang.id,
        isActive: true,
      },
      create: {
        code: item.code,
        name: item.name,
        currencyId: cur.id,
        defaultLanguageId: lang.id,
        isActive: true,
      },
    });
  }

  const totalCountries = await prisma.country.count({ where: { isActive: true } });
  console.log(`Done! Active Countries in DB now: ${totalCountries}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
