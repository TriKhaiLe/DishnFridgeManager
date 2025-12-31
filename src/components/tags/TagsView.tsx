"use client";

import { useState } from "react";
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
import { useTagStore } from "@/store/tagStore";
import { DishTag } from "@/types";
import { PRESET_COLORS } from "@/constants";
import { ColorPicker, DeleteConfirmDialog } from "@/components/common";
import { useClientMount } from "@/hooks";

export default function TagsView() {
  const isMounted = useClientMount();
  const { tags, addTag, updateTag, deleteTag } = useTagStore();
  const [open, setOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<DishTag | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [tagToDelete, setTagToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    color: PRESET_COLORS[0],
  });

  const handleDeleteClick = (tagId: string) => {
    setTagToDelete(tagId);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (tagToDelete) {
      deleteTag(tagToDelete);
      setTagToDelete(null);
    }
    setDeleteConfirmOpen(false);
  };

  const handleOpen = (tag?: DishTag) => {
    if (tag) {
      setEditingTag(tag);
      setFormData({ name: tag.name, color: tag.color });
    } else {
      setEditingTag(null);
      setFormData({ name: "", color: PRESET_COLORS[0] });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingTag(null);
  };

  const handleSubmit = () => {
    if (editingTag) {
      updateTag(editingTag.id, formData);
    } else {
      addTag(formData);
    }
    handleClose();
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
          Dish Tags
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Tag
        </Button>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {tags.map((tag) => (
          <Card key={tag.id}>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Chip
                  label={tag.name}
                  sx={{
                    backgroundColor: tag.color,
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "1rem",
                    height: 40,
                  }}
                />
                <Box>
                  <IconButton onClick={() => handleOpen(tag)} size="small">
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDeleteClick(tag.id)}
                    size="small"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingTag ? "Edit Tag" : "Add New Tag"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Tag Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              fullWidth
            />
            <ColorPicker
              value={formData.color}
              onChange={(color) => setFormData({ ...formData, color })}
              label="Select Color"
            />
            <TextField
              label="Custom Color (Hex)"
              value={formData.color}
              onChange={(e) =>
                setFormData({ ...formData, color: e.target.value })
              }
              placeholder="#FF6B6B"
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={!formData.name || !formData.color}
          >
            {editingTag ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this tag?"
      />
    </Box>
  );
}
