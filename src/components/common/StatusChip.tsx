"use client";

import { Chip } from "@mui/material";
import { isExpired, isExpiringSoon } from "@/utils/date";

interface StatusChipProps {
  expiryDate: string;
  size?: "small" | "medium";
}

export type ExpiryStatus = {
  label: string;
  color: "error" | "warning" | "success";
};

export function getExpiryStatus(expiryDate: string): ExpiryStatus {
  if (isExpired(expiryDate)) {
    return { label: "Expired", color: "error" };
  }
  if (isExpiringSoon(expiryDate)) {
    return { label: "Expiring Soon", color: "warning" };
  }
  return { label: "Fresh", color: "success" };
}

export default function StatusChip({
  expiryDate,
  size = "small",
}: StatusChipProps) {
  const status = getExpiryStatus(expiryDate);

  return <Chip label={status.label} color={status.color} size={size} />;
}
