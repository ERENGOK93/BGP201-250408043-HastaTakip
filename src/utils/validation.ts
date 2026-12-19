export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'E-posta adresi zorunludur.';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(trimmed)) return 'Geçerli bir e-posta adresi girin.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Şifre zorunludur.';
  if (password.length < 6) return 'Şifre en az 6 karakter olmalıdır.';
  return null;
}

export function validateActForm(title: string, amountStr: string): string | null {
  if (!title.trim()) return 'Lütfen besin veya sıvı adını girin.';
  const amount = Number(amountStr);
  if (!amountStr.trim() || Number.isNaN(amount) || amount <= 0) {
    return "Lütfen 0'dan büyük geçerli bir miktar (ml) girin.";
  }
  if (amount > 5000) return "Miktar 5000 ml'den büyük olamaz.";
  return null;
}