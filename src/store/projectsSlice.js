import { createAsyncThunk, createSelector, createSlice, isAnyOf, isFulfilled, isPending, isRejected } from "@reduxjs/toolkit";
import * as api from "../services/projectsService";
import { getFiguresByIds } from "../api/figuresApi";
import { analyze, canAdd } from "../lib/lifespan";
import { logActivity } from "../services/personalService";

export const fetchProjects = createAsyncThunk("projects/fetch", () => api.listProjects(), { condition: (force, { getState }) => force === true || getState().projects.status === "idle" || getState().projects.status === "failed" });
export const fetchProject = createAsyncThunk("projects/fetchOne", (id) => api.getProject(id));
export const createProject = createAsyncThunk("projects/create", async (p) => { const r = await api.createProject(p); logActivity("Жаңа жоба: «{title}»", { title: r.title }, `/projects/${r.id}`); return r; });
export const updateProject = createAsyncThunk("projects/update", async ({ id, data }) => { const r = await api.updateProject(id, data); logActivity("Жоба өзгертілді: «{title}»", { title: r.title }, `/projects/${id}`); return r; });
export const deleteProject = createAsyncThunk("projects/delete", async ({ id, title }) => { await api.deleteProject(id); logActivity("Жоба өшірілді: «{title}»", { title }); return id; });

// The custom business operation: put a figure into a project and recompute who could have met whom.
export const addFigureToProject = createAsyncThunk("projects/addFigure", async ({ project, figure }, { rejectWithValue }) => {
  const problem = canAdd(project, figure); if (problem) return rejectWithValue(problem);
  const ids = [...(project.figureIds || []), figure.id], figures = await getFiguresByIds(ids), analysis = analyze(figures);
  const r = await api.saveLab(project.id, ids, analysis); logActivity("«{name}» → «{title}»: {n} кездесу мүмкіндігі", { name: figure.name, title: project.title, n: analysis.pairs.length }, `/projects/${project.id}`); return r;
});
export const removeFigureFromProject = createAsyncThunk("projects/removeFigure", async ({ project, figureId }) => {
  const ids = (project.figureIds || []).filter((x) => x !== figureId), analysis = ids.length ? analyze(await getFiguresByIds(ids)) : null;
  return api.saveLab(project.id, ids, analysis);
});

const merge = (state, p) => { const i = state.items.findIndex((x) => x.id === p.id); if (i >= 0) state.items[i] = { ...state.items[i], ...p }; else state.items.unshift(p); };
const slice = createSlice({
  name: "projects",
  initialState: { items: [], status: "idle", error: null, saving: false, busyId: null },
  reducers: { clearProjects: () => ({ items: [], status: "idle", error: null, saving: false, busyId: null }) },
  extraReducers: (b) => {
    b.addCase(fetchProjects.pending, (s) => { s.status = "loading"; s.error = null; })
      .addCase(fetchProjects.fulfilled, (s, a) => { s.status = "succeeded"; s.items = a.payload; })
      .addCase(fetchProjects.rejected, (s, a) => { s.status = "failed"; s.error = a.error.message; })
      .addCase(fetchProject.fulfilled, (s, a) => merge(s, a.payload))
      .addCase(createProject.fulfilled, (s, a) => merge(s, a.payload))
      .addCase(updateProject.fulfilled, (s, a) => merge(s, a.payload))
      .addCase(deleteProject.fulfilled, (s, a) => { s.items = s.items.filter((x) => x.id !== a.payload); })
      .addCase(addFigureToProject.fulfilled, (s, a) => merge(s, a.payload))
      .addCase(removeFigureFromProject.fulfilled, (s, a) => merge(s, a.payload));
    // one action type may have only one addCase, so shared flags use matchers
    b.addMatcher(isPending(createProject, updateProject, deleteProject), (s) => { s.saving = true; })
      .addMatcher(isAnyOf(isFulfilled(createProject, updateProject, deleteProject), isRejected(createProject, updateProject, deleteProject)), (s) => { s.saving = false; })
      .addMatcher(isPending(addFigureToProject, removeFigureFromProject), (s, a) => { s.busyId = a.meta.arg.project.id; })
      .addMatcher(isAnyOf(isFulfilled(addFigureToProject, removeFigureFromProject), isRejected(addFigureToProject, removeFigureFromProject)), (s) => { s.busyId = null; });
  },
});
export const { clearProjects } = slice.actions;
export default slice.reducer;

export const selectProjects = (s) => s.projects.items;
export const selectProject = (s, id) => s.projects.items.find((p) => p.id === id) || null;
/** Numbers for the dashboard, recomputed only when the projects change. */
export const selectProjectStats = createSelector([selectProjects], (items) => {
  const figures = new Set(items.flatMap((p) => p.figureIds || []));
  const pairs = items.reduce((n, p) => n + (p.analysis?.pairs?.length || 0), 0), widest = items.reduce((m, p) => Math.max(m, p.analysis?.span || 0), 0);
  const byStatus = Object.entries(api.PROJECT_STATUS).map(([key, label]) => ({ key, label, count: items.filter((p) => p.status === key).length }));
  const byType = Object.entries(api.PROJECT_TYPES).map(([key, label]) => ({ key, label, count: items.filter((p) => p.type === key).length }));
  return { projects: items.length, figures: figures.size, figureIds: [...figures], pairs, widest, byStatus, byType };
});
