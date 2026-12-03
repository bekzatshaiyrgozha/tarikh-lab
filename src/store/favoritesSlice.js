import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../services/personalService";

export const loadFavorites = createAsyncThunk("favorites/load", () => api.listFavorites());
export const toggleFavorite = createAsyncThunk("favorites/toggle", async (figure, { getState }) => {
  const has = getState().favorites.items.some((f) => f.id === figure.id);
  if (has) return { removed: await api.removeFavorite(figure.id) };
  const added = await api.addFavorite(figure); api.logActivity(`Таңдаулыға қосылды: ${figure.name}`, `/figures/${figure.id}`); return { added };
});
const slice = createSlice({
  name: "favorites",
  initialState: { items: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (b) => b
    .addCase(loadFavorites.pending, (s) => { s.status = "loading"; })
    .addCase(loadFavorites.fulfilled, (s, a) => { s.status = "succeeded"; s.items = a.payload; })
    .addCase(loadFavorites.rejected, (s, a) => { s.status = "failed"; s.error = a.error.message; })
    .addCase(toggleFavorite.pending, (s, a) => { const f = a.meta.arg, i = s.items.findIndex((x) => x.id === f.id); if (i >= 0) s.items.splice(i, 1); else s.items.unshift({ id: f.id, name: f.name, era: f.era, category: f.category, addedAt: Date.now() }); }) // optimistic
    .addCase(toggleFavorite.rejected, (s, a) => { const f = a.meta.arg, i = s.items.findIndex((x) => x.id === f.id); if (i >= 0) s.items.splice(i, 1); else s.items.unshift({ id: f.id, name: f.name, era: f.era, category: f.category, addedAt: Date.now() }); s.error = a.error.message; }),
});
export default slice.reducer;
export const selectFavorites = (s) => s.favorites.items;
