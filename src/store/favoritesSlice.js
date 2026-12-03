import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../services/personalService";

export const loadFavorites = createAsyncThunk("favorites/load", () => api.listFavorites());
// `has` is decided BEFORE dispatch: the optimistic "pending" reducer below runs before this function,
// so reading the state here would already see the change.
export const toggleFavorite = createAsyncThunk("favorites/toggle", async ({ figure, has }) => {
  if (has) return { removed: await api.removeFavorite(figure.id) };
  const added = await api.addFavorite(figure); api.logActivity("Таңдаулыға қосылды: {name}", { name: figure.name }, `/figures/${figure.id}`); return { added };
});
const flip = (s, { figure, has }) => { s.items = has ? s.items.filter((x) => x.id !== figure.id) : [{ id: figure.id, name: figure.name, era: figure.era, category: figure.category, addedAt: Date.now() }, ...s.items.filter((x) => x.id !== figure.id)]; };
const slice = createSlice({
  name: "favorites",
  initialState: { items: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (b) => b
    .addCase(loadFavorites.pending, (s) => { s.status = "loading"; })
    .addCase(loadFavorites.fulfilled, (s, a) => { s.status = "succeeded"; s.items = a.payload; })
    .addCase(loadFavorites.rejected, (s, a) => { s.status = "failed"; s.error = a.error.message; })
    .addCase(toggleFavorite.pending, (s, a) => flip(s, a.meta.arg)) // optimistic: the star changes at once
    .addCase(toggleFavorite.rejected, (s, a) => { flip(s, { ...a.meta.arg, has: !a.meta.arg.has }); s.error = a.error.message; }), // undo on failure
});
export default slice.reducer;
export const selectFavorites = (s) => s.favorites.items;
