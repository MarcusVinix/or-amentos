const UNITS = [
  '',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
];

const TEENS = [
  'dez',
  'onze',
  'doze',
  'treze',
  'quatorze',
  'quinze',
  'dezesseis',
  'dezessete',
  'dezoito',
  'dezenove',
];

const TENS = [
  '',
  '',
  'vinte',
  'trinta',
  'quarenta',
  'cinquenta',
  'sessenta',
  'setenta',
  'oitenta',
  'noventa',
];

const HUNDREDS = [
  '',
  'cento',
  'duzentos',
  'trezentos',
  'quatrocentos',
  'quinhentos',
  'seiscentos',
  'setecentos',
  'oitocentos',
  'novecentos',
];

function groupToWords(n: number): string {
  if (n === 0) return '';
  if (n === 100) return 'cem';

  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;

  if (h > 0) parts.push(HUNDREDS[h]);

  if (rem >= 10 && rem <= 19) {
    parts.push(TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const u = rem % 10;
    if (t > 0) parts.push(TENS[t]);
    if (u > 0) parts.push(UNITS[u]);
  }

  return parts.join(' e ');
}

function integerToWords(n: number): string {
  if (n === 0) return 'zero';

  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1_000);
  const rest = n % 1_000;

  const parts: string[] = [];

  if (millions > 0) {
    parts.push(
      millions === 1 ? 'um milhão' : `${groupToWords(millions)} milhões`
    );
  }

  if (thousands > 0) {
    parts.push(thousands === 1 ? 'mil' : `${groupToWords(thousands)} mil`);
  }

  if (rest > 0) {
    parts.push(groupToWords(rest));
  }

  if (parts.length === 1) return parts[0];

  // Regra de ligação com "e" em português:
  // Usa "e" antes do último grupo se rest < 100 ou rest é centena exata (ex: 6500 -> seis mil e quinhentos)
  const last = parts[parts.length - 1];
  const prefix = parts.slice(0, -1).join(', ');
  if (rest > 0 && (rest < 100 || rest % 100 === 0)) {
    return `${prefix} e ${last}`;
  }
  if (rest === 0 && millions > 0 && thousands > 0) {
    return `${prefix} e ${last}`;
  }
  return `${prefix} ${last}`;
}

/**
 * Converte um valor numérico em Reais para texto por extenso em português brasileiro.
 * Ex: 6500 -> "seis mil e quinhentos reais"
 * Ex: 1250.5 -> "mil duzentos e cinquenta reais e cinquenta centavos"
 */
export function numberToBRLWords(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value < 0) return '';

  const rounded = Math.round(value * 100);
  const reais = Math.floor(rounded / 100);
  const centavos = rounded % 100;

  if (reais === 0 && centavos === 0) return 'zero reais';

  const parts: string[] = [];

  if (reais > 0) {
    const reaisText = integerToWords(reais);
    const isExactMillion = reais >= 1_000_000 && reais % 1_000_000 === 0;
    const unit = reais === 1 ? 'real' : isExactMillion ? 'de reais' : 'reais';
    parts.push(`${reaisText} ${unit}`);
  }

  if (centavos > 0) {
    const centavosText = integerToWords(centavos);
    const unit = centavos === 1 ? 'centavo' : 'centavos';
    parts.push(`${centavosText} ${unit}`);
  }

  return parts.join(' e ');
}

const MONTHS_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

export function formatDateLongBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTHS_PT[monthIdx];
  if (!monthName) return isoDate;
  return `${day} de ${monthName} de ${year}`;
}
