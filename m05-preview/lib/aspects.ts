import type { VisitType } from "@/types/domain";

export interface AspectDefinition {
  code: string;
  label: string;
}

export const ASPECTS_BY_VISIT_TYPE: Record<VisitType, AspectDefinition[]> = {
  dine_in: [
    { code: "makanan_minuman", label: "Kualitas makanan/minuman" },
    { code: "pelayanan", label: "Pelayanan" },
    { code: "kebersihan", label: "Kebersihan tempat" },
    { code: "kenyamanan", label: "Kenyamanan tempat" },
    { code: "harga", label: "Kesesuaian harga" },
  ],
  takeaway: [
    { code: "makanan_minuman", label: "Kualitas makanan/minuman" },
    { code: "pelayanan", label: "Pelayanan" },
    { code: "kemasan", label: "Kualitas kemasan" },
    { code: "harga", label: "Kesesuaian harga" },
  ],
};
