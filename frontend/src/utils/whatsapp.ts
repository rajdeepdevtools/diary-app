export interface WhatsAppTransaction {
  date: string | Date;
  type?: string;
  details?: string;
  debit?: number;
  credit?: number;
  balance?: number;
}

export interface WhatsAppOptions {
  openingBalance?: number;
  transactions?: WhatsAppTransaction[];
  totalDebit?: number;
  totalCredit?: number;
}

export const generateWhatsAppLink = (
  mobile: string,
  name: string,
  balance: number,
  options?: WhatsAppOptions
) => {
  if (!mobile) return '#';
  const cleanMobile = mobile.replace(/[^0-9+]/g, '');
  const formattedMobile = cleanMobile.startsWith('+91')
    ? cleanMobile
    : cleanMobile.startsWith('91') && cleanMobile.length === 12
      ? `+${cleanMobile}`
      : `+91${cleanMobile}`;

  let message = `Namaskar *${name}* ji,\n\nAapka dairy account statement ready hai.\n\n`;

  // If transaction entries are provided (from Ledger or CRM)
  if (options?.transactions && options.transactions.length > 0) {
    const txs = options.transactions.slice(-10); // Show last 10 entries cleanly
    const totalMilk = options.transactions
      .filter((t) => (t.debit || 0) > 0)
      .reduce((sum, t) => sum + Math.floor(t.debit || 0), 0);
    const totalPaid = options.transactions
      .filter((t) => (t.credit || 0) > 0)
      .reduce((sum, t) => sum + Math.floor(t.credit || 0), 0);

    message += `📊 *Hisaab Summary:*\n`;
    if (options.openingBalance !== undefined) {
      message += `• Opening Balance: ₹${Math.floor(options.openingBalance).toLocaleString('en-IN')}\n`;
    }
    if (totalMilk > 0) {
      message += `• Total Milk (Khareed): ₹${totalMilk.toLocaleString('en-IN')}\n`;
    }
    if (totalPaid > 0) {
      message += `• Total Payment Received: ₹${totalPaid.toLocaleString('en-IN')}\n`;
    }
    message += `• *Total Outstanding Balance: ₹${Math.floor(balance).toLocaleString('en-IN')}*\n\n`;

    message += `📝 *Entries Details:*\n`;
    txs.forEach((t) => {
      const d = new Date(t.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' });
      if (t.debit && t.debit > 0) {
        message += `• ${d} | ${t.details || 'Milk'} | +₹${Math.floor(t.debit)}\n`;
      } else if (t.credit && t.credit > 0) {
        message += `• ${d} | Payment Received | -₹${Math.floor(t.credit)}\n`;
      }
    });

    if (options.transactions.length > 10) {
      message += `_(aur ${options.transactions.length - 10} purani entries...)_\n`;
    }
    message += `\n`;
  } else {
    // Summary format when entries are not passed
    message += `📊 *Total Outstanding Balance: ₹${balance.toLocaleString('en-IN')}*\n\n`;
  }

  message += `Dhanyavaad,\n*ANUPRIYA SABAR DIARY*`;

  return `https://wa.me/${formattedMobile}?text=${encodeURIComponent(message)}`;
};
