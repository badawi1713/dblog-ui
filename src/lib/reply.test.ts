import { expect, test } from 'vitest';
import { hasWords, visibleLength, withEmoji } from './reply';

test('panjang dihitung seperti yang terlihat', () => {
  expect(visibleLength('👨‍👩‍👧❤️🇮🇩')).toBe(3);
  expect(visibleLength('Makasih ya! 🙏🏽')).toBe(13);
});

test('emoji cepat menyambung tulisan dan mengganti emoji', () => {
  expect(hasWords('🎉❤️')).toBe(false);
  expect(withEmoji('', '🎉')).toBe('🎉');
  expect(withEmoji('👍', '🎉')).toBe('🎉');
  expect(withEmoji('Makasih ', '🎉')).toBe('Makasih 🎉');
});
