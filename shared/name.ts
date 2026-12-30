/** 表示名の長さの上限 */
export const NAME_MAX = 30;

/** 入力された表示名を整える (前後の空白と制御文字を取り除く)。長すぎるときは undefined */
export function cleanDisplayName(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').trim();
  return [...s].length <= NAME_MAX ? s : undefined;
}
