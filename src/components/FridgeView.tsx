"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useFridgeStore } from "@/store/fridgeStore";
import { FridgeItem } from "@/types";
import { isItemExpired, isItemExpiringSoon } from "@/utils/suggestions";

export default function FridgeView() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, addItem, updateItem, deleteItem } = useFridgeStore();
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FridgeItem | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    unit: "",
    expiryDate: "",
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleOpen = (item?: FridgeItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        amount: item.amount.toString(),
        unit: item.unit,
        expiryDate: item.expiryDate.split("T")[0],
      });
    } else {
      setEditingItem(null);
      setFormData({ name: "", amount: "", unit: "", expiryDate: "" });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateItem(editingItem.id, {
        name: formData.name,
        amount: parseFloat(formData.amount),
        unit: formData.unit,
        expiryDate: formData.expiryDate,
      });
    } else {
      addItem({
        name: formData.name,
        amount: parseFloat(formData.amount),
        unit: formData.unit,
        expiryDate: formData.expiryDate,
      });
    }
    handleClose();
  };

  const getItemStatus = (item: FridgeItem) => {
    if (isItemExpired(item.expiryDate)) {
      return { label: "Expired", color: "error" as const };
    }
    if (isItemExpiringSoon(item.expiryDate)) {
      return { label: "Expiring Soon", color: "warning" as const };
    }
    return { label: "Fresh", color: "success" as const };
  };

  if (!isMounted) {
    return null;
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          My Fridge
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Item
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {items.map((item) => {
          const status = getItemStatus(item);
          return (
            <Card key={item.id}>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Amount: {item.amount} {item.unit}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Expires: {new Date(item.expiryDate).toLocaleDateString()}
                    </Typography>
                    <Chip
                      label={status.label}
                      color={status.color}
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                  <Box>
                    <IconButton onClick={() => handleOpen(item)} size="small">
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => deleteItem(item.id)}
                      size="small"
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingItem ? "Edit Item" : "Add New Item"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Item Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              fullWidth
            />
            <TextField
              label="Amount"
              type="number"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              fullWidth
            />
            <TextField
              label="Unit"
              value={formData.unit}
              onChange={(e) =>
                setFormData({ ...formData, unit: e.target.value })
              }
              placeholder="e.g., kg, pcs, L"
              fullWidth
            />
            <TextField
              label="Expiry Date"
              type="date"
              value={formData.expiryDate}
              onChange={(e) =>
                setFormData({ ...formData, expiryDate: e.target.value })
              }
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={
              !formData.name ||
              !formData.amount ||
              !formData.unit ||
              !formData.expiryDate
            }
          >
            {editingItem ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
