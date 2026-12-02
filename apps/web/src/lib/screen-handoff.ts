/**
 * 화면 간 값 전달용 메모리 슬롯. 저장소·주소·네트워크를 쓰지 않는다.
 * 넘기는 값은 띠·별자리·끼니 key와 1~2월생 여부뿐이다(생년월일·시각 금지).
 * set은 클릭 핸들러에서만, take는 도착 화면의 마운트 effect에서만 부른다.
 */
export type ScreenHandoffType = Readonly<{
  key: string;
  isEarlyYear?: boolean;
}>;

let slot: { target: string; value: ScreenHandoffType } | null = null;

/** 도착 경로(target)와 값을 둔다. null이면 비운다 */
export function setScreenHandoff(
  target: string,
  value: ScreenHandoffType | null
): void {
  slot = value ? { target, value } : null;
}

/** 읽고 항상 비운다. target이 다르거나 key가 허용 목록 밖이면 null */
export function takeScreenHandoff<K extends string>(
  target: string,
  keys: readonly K[]
): { key: K; isEarlyYear: boolean } | null {
  const taken = slot;
  slot = null;
  if (!taken || taken.target !== target) {
    return null;
  }
  const key = keys.find((k) => k === taken.value.key);
  return key === undefined
    ? null
    : { key, isEarlyYear: taken.value.isEarlyYear === true };
}
