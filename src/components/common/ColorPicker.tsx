"use client";

import { Box, Typography } from "@mui/material";
import { PRESET_COLORS } from "@/constants";

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
}

export default function ColorPicker({
  value,
  onChange,
  label = "Color",
}: ColorPickerProps) {
  return (
    <Box>
      <Typography variant="body2" gutterBottom>
        {label}
      </Typography>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {PRESET_COLORS.map((color) => (
          <Box
            key={color}
            onClick={() => onChange(color)}
            sx={{
              width: 40,
              height: 40,
              backgroundColor: color,
              borderRadius: 1,
              cursor: "pointer",
              border: value === color ? "3px solid #000" : "2px solid #ddd",
              transition: "all 0.2s",
              "&:hover": {
                transform: "scale(1.1)",
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
