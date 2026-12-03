import { configureStore } from "@reduxjs/toolkit";
import projects from "./projectsSlice";
import favorites from "./favoritesSlice";

export const store = configureStore({ reducer: { projects, favorites } });
