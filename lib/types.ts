// DB 테이블 타입 (Supabase: 한글 컬럼명 그대로 사용)

export type RentalStatus = "대기" | "확정" | "대여중" | "반납완료" | "취소";

export interface InventoryItem {
  id?: number;
  구분: "Body" | "Lens" | string;
  카테고리: string | null;
  브랜드: string | null;
  모델명: string | null;
  규격: string | null;
  상태: string | null; // "대여가능" 등
}

export interface Rental {
  id: number;
  신청자: string;
  연락처: string;
  장비명: string;
  대여시작일: string; // YYYY-MM-DD
  반납예정일: string; // YYYY-MM-DD
  대면시간: string;
  담당자: string;
  상태: RentalStatus;
  비고: string | null;
  실제반납일: string | null;
  액세서리: string | null;
  추가요청: string | null;
  신청일시: string;
}

export type NewRental = Omit<Rental, "id">;

export const STAFF_LIST = [
  "[암실부장] 김지원",
  "[회장] 유재동",
  "[부회장] 한지원",
  "[총무] 심종율",
  "[홍보부장] 이서윤",
  "[홍보차장] 김예은",
  "[홍보차장] 김기연",
] as const;

export const ACCESSORY_ITEMS = [
  "카메라 충전기",
  "SD카드 리더기",
  "카메라 가방",
  "삼각대",
] as const;

export const ACTIVE_STATUSES: RentalStatus[] = ["확정", "대여중"];
export const BLOCKING_STATUSES: RentalStatus[] = ["대기", "확정", "대여중"];
