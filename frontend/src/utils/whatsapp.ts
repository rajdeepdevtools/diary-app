export const generateWhatsAppLink = (mobile: string, name: string, balance: number) => {
  const formattedMobile = mobile.startsWith('+91') ? mobile : `+91${mobile}`;
  const message = `Namaskar ${name} ji,\n\nAapka dairy account statement ready hai.\n\nTotal Outstanding Balance: ₹${balance.toLocaleString('en-IN')}\n\nKripya samay par payment karein.\n\nDhanyavaad,\nANUPRIYA SABAR DIARY`;
  return `https://wa.me/${formattedMobile}?text=${encodeURIComponent(message)}`;
};
