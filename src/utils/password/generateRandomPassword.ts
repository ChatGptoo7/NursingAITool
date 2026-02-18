export function  generateStrongPassword(length = 8): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "!@#$%^&*()-_=+[]{}<>?";

  const allChars = upper + lower + numbers + special;

  // ensure each rule is satisfied
  let password = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    special[Math.floor(Math.random() * special.length)],
  ];

  // fill remaining length
  for (let i = password.length; i < length; i++) {
    password.push(
      allChars[Math.floor(Math.random() * allChars.length)]
    );
  }

  // shuffle so order is unpredictable
  return password
    .sort(() => Math.random() - 0.5)
    .join("");
}