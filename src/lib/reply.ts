export const MAX_REPLY = 15;
const letters = new Intl.Segmenter('id', { granularity: 'grapheme' });
/** Dihitung seperti yang terlihat, sama dengan di server: satu emoji keluarga tetap satu karakter. */
export const visibleLength = (text: string) => [...letters.segment(text)].length;
/** Balasan yang memuat tulisan ditampilkan lebih kecil daripada yang isinya emoji saja. */
export const hasWords = (text: string) => /[\p{L}\p{N}\p{P}]/u.test(text);
/** Emoji cepat menyambung tulisan, tapi mengganti emoji yang sudah dipilih. */
export const withEmoji = (reply: string, emoji: string) => (hasWords(reply) ? `${reply.trimEnd()} ${emoji}` : emoji);
