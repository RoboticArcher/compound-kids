export function project({ age, end, balance, annual, rate }) {
  let paid = balance,
    total = balance,
    low = balance,
    base = balance,
    high = balance;
  const years = [{ age, paid, total, low, base, high }];
  for (let i = age; i < end; i++) {
    const deposit = i < 18 ? annual : 0;
    paid += deposit;
    total = (total + deposit) * (1 + rate / 100);
    low = (low + deposit) * 1.05;
    base = (base + deposit) * 1.07;
    high = (high + deposit) * 1.1;
    years.push({ age: i + 1, paid, total, low, base, high });
  }
  return years;
}
