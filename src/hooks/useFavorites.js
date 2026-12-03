import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectFavorites, toggleFavorite } from "../store/favoritesSlice";
export function useFavorites() {
  const dispatch = useDispatch(), items = useSelector(selectFavorites);
  const ids = useMemo(() => new Set(items.map((f) => f.id)), [items]);
  return { items, isFavorite: useCallback((id) => ids.has(id), [ids]), toggle: useCallback((f) => dispatch(toggleFavorite({ figure: f, has: ids.has(f.id) })), [dispatch, ids]) };
}
