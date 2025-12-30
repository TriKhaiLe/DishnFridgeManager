"use client";

import { useState } from "react";
import {
  Box,
  Container,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from "@mui/material";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import KitchenIcon from "@mui/icons-material/Kitchen";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import FridgeView from "@/components/FridgeView";
import DishesView from "@/components/DishesView";
import TagsView from "@/components/TagsView";

export default function Home() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Box sx={{ pb: 7 }}>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        {activeTab === 0 && <DishesView />}
        {activeTab === 1 && <FridgeView />}
        {activeTab === 2 && <TagsView />}
      </Container>

      <Paper
        sx={{ position: "fixed", bottom: 0, left: 0, right: 0 }}
        elevation={3}
      >
        <BottomNavigation
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          showLabels
        >
          <BottomNavigationAction label="Dishes" icon={<RestaurantIcon />} />
          <BottomNavigationAction label="Fridge" icon={<KitchenIcon />} />
          <BottomNavigationAction label="Tags" icon={<LocalOfferIcon />} />
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
