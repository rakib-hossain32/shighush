export const ORGANIZATION_KIND_LABELS: Record<string, string> = {
  union_parishad: "ইউনিয়ন পরিষদ",
  municipality: "পৌরসভা",
  upazila: "উপজেলা দপ্তর",
  hospital: "হাসপাতাল",
  ac_land_office: "ভূমি অফিস",
  police_station: "থানা",
  government: "সরকারি প্রতিষ্ঠান",
  semi_government: "আধা-সরকারি প্রতিষ্ঠান",
  private: "বেসরকারি প্রতিষ্ঠান",
  ngo: "এনজিও",
  education: "শিক্ষা প্রতিষ্ঠান",
  other: "অন্যান্য প্রতিষ্ঠান",
};

export function organizationKindLabel(kind?: string) {
  return (kind && ORGANIZATION_KIND_LABELS[kind]) || "প্রতিষ্ঠান";
}
