export const VIP_TIERS = [
  { level: "diamond", name: "心悦钻石", threshold: 800000, discount: 0.85 },
  { level: "platinum", name: "心悦铂金", threshold: 80000, discount: 0.92 },
  { level: "gold", name: "心悦金卡", threshold: 8000, discount: 0.97 },
  { level: "normal", name: "普通会员", threshold: 0, discount: 1.0 },
];

export function getVipInfo(totalSpent: number) {
  return VIP_TIERS.find((t) => totalSpent >= t.threshold) || VIP_TIERS[VIP_TIERS.length - 1];
}
