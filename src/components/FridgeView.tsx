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
import RemoveIcon from "@mui/icons-material/Remove";
import { useFridgeStore } from "@/store/fridgeStore";
import { FridgeItem } from "@/types";
import { isItemExpired, isItemExpiringSoon } from "@/utils/suggestions";

export default function FridgeView() {
  const [isMounted, setIsMounted] = useState(false);
  const { items, addItem, updateItem, deleteItem } = useFridgeStore();
  const [open, setOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FridgeItem | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    unit: "",
    expiryDate: "",
    color: "#4ECDC4",
  });

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleDeleteClick = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteItem(itemToDelete);
      setItemToDelete(null);
    }
    setDeleteConfirmOpen(false);
  };

  const handleQuickAdjust = (item: FridgeItem, delta: number) => {
    const newAmount = Math.max(0, item.amount + delta);
    if (newAmount === 0) {
      handleDeleteClick(item.id);
    } else {
      updateItem(item.id, { amount: newAmount });
    }
  };

  const handleOpen = (item?: FridgeItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        amount: item.amount.toString(),
        unit: item.unit,
        expiryDate: item.expiryDate.split("T")[0],
        color: item.color || "#4ECDC4",
      });
    } else {
      setEditingItem(null);
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split("T")[0];
      setFormData({
        name: "",
        amount: "",
        unit: "",
        expiryDate: tomorrowStr,
        color: "#4ECDC4",
      });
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
        color: formData.color,
      });
    } else {
      addItem({
        name: formData.name,
        amount: parseFloat(formData.amount),
        unit: formData.unit,
        expiryDate: formData.expiryDate,
        color: formData.color,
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
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ color: item.color }}
                    >
                      {item.name}
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        my: 1,
                      }}
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleQuickAdjust(item, -1)}
                        color="primary"
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ minWidth: 80, textAlign: "center" }}
                      >
                        {item.amount} {item.unit}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleQuickAdjust(item, 1)}
                        color="primary"
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>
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
                      onClick={() => handleDeleteClick(item.id)}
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
            <Box>
              <Typography variant="body2" gutterBottom>
                Color
              </Typography>
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {[
                  "#FF6B6B",
                  "#4ECDC4",
                  "#45B7D1",
                  "#FFA07A",
                  "#98D8C8",
                  "#F7DC6F",
                  "#BB8FCE",
                  "#85C1E2",
                  "#F8B739",
                  "#52B788",
                  "#E63946",
                  "#F4A261",
                  "#2A9D8F",
                  "#E76F51",
                  "#264653",
                ].map((color) => (
                  <Box
                    key={color}
                    onClick={() => setFormData({ ...formData, color })}
                    sx={{
                      width: 40,
                      height: 40,
                      backgroundColor: color,
                      borderRadius: 1,
                      cursor: "pointer",
                      border:
                        formData.color === color
                          ? "3px solid #000"
                          : "2px solid #ddd",
                      transition: "all 0.2s",
                      "&:hover": {
                        transform: "scale(1.1)",
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>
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

      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this item?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
