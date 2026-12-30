const COMMON_WEAK_PASSCODES = new Set([
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '654321',
  '987654',
  '000000',
  '111111',
  '222222',
  '333333',
  '444444',
  '555555',
  '666666',
  '777777',
  '888888',
  '999999',
  '121212',
  '112233',
  'password',
  'passcode',
  'qwerty',
  'qwertyui',
  'abcdef',
  'iloveyou',
  'birthday',
  'happybday',
  'anniversary',
  'secret',
  'momently',
  'love123',
]);

function isSequential(value) {
  if (value.length < 5) return false;
  let asc = true;
  let desc = true;
  for (let i = 1; i < value.length; i += 1) {
    const diff = value.charCodeAt(i) - value.charCodeAt(i - 1);
    if (diff !== 1) asc = false;
    if (diff !== -1) desc = false;
  }
  return asc || desc;
}

function isRepeatedPattern(value) {
  if (value.length < 4) return false;
  if (/^(.)\1+$/.test(value)) return true;
  // Simple 2-char repeat like "121212" or "ababab"
  if (value.length % 2 === 0 && /^(..)\1+$/.test(value)) return true;
  return false;
}

/**
 * Checks whether a passcode looks easy to guess and returns a friendly warning message,
 * or null if it looks fine. Safe to run in both browser and server.
 */
export function getWeakPasscodeWarning(passcode, { recipientName = '', senderName = '' } = {}) {
  const raw = (passcode || '').trim();
  if (!raw || raw.length < 6) {
    return null;
  }

  const normalized = raw.toLowerCase();

  if (COMMON_WEAK_PASSCODES.has(normalized)) {
    return 'That passcode is easy to guess. Try a special date, phrase, or inside joke instead.';
  }

  if (isRepeatedPattern(normalized)) {
    return 'Repeated characters are easy to guess. Try mixing words or numbers only you both know.';
  }

  if (isSequential(normalized)) {
    return 'Simple sequences like 123456 or abcdef are easy to guess. Try something more personal.';
  }

  const cleanRecipient = recipientName.trim().toLowerCase();
  const cleanSender = senderName.trim().toLowerCase();
  if (cleanRecipient && cleanRecipient.length >= 3 && normalized === cleanRecipient) {
    return 'Using just the recipient’s name is easy to guess. Add a memory or number to it.';
  }
  if (cleanSender && cleanSender.length >= 3 && normalized === cleanSender) {
    return 'Using just your name is easy to guess. Add a memory or number to it.';
  }

  return null;
}
