import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addFigureToProject, fetchProject, fetchProjects, removeFigureFromProject, selectProject, selectProjects } from "../store/projectsSlice";
import { canAdd } from "../lib/lifespan";
import { getFiguresByIds } from "../api/figuresApi";

/**
 * Business-logic hook of the app: everything about putting figures into research projects.
 * Pages only call add/remove and read the result; the rules live in lib/lifespan and the slice.
 */
export function useResearchLab(projectId) {
  const dispatch = useDispatch(), project = useSelector((s) => (projectId ? selectProject(s, projectId) : null)), busy = useSelector((s) => s.projects.busyId);
  const [figures, setFigures] = useState([]), [notFound, setNotFound] = useState(false);
  useEffect(() => { if (projectId && !project) dispatch(fetchProject(projectId)).unwrap().catch(() => setNotFound(true)); }, [projectId, project, dispatch]);
  const idsKey = (project?.figureIds || []).join(",");
  useEffect(() => { let alive = true; if (!idsKey) { setFigures([]); return undefined; } getFiguresByIds(idsKey.split(",").map(Number)).then((f) => alive && setFigures(f)).catch(() => {}); return () => { alive = false; }; }, [idsKey]);
  const byId = useMemo(() => Object.fromEntries(figures.map((f) => [f.id, f])), [figures]);
  const add = useCallback((figure) => dispatch(addFigureToProject({ project, figure })).unwrap(), [dispatch, project]);
  const remove = useCallback((figureId) => dispatch(removeFigureFromProject({ project, figureId })).unwrap(), [dispatch, project]);
  return { project, figures, byId, analysis: project?.analysis ?? null, busy: busy === projectId, notFound, add, remove, whyNot: (f) => canAdd(project, f) };
}

/** All my projects (loaded once) + "add this figure to a project" from the figure page. */
export function useProjects() {
  const dispatch = useDispatch(), items = useSelector(selectProjects), status = useSelector((s) => s.projects.status), error = useSelector((s) => s.projects.error), saving = useSelector((s) => s.projects.saving);
  useEffect(() => { dispatch(fetchProjects()); }, [dispatch]);
  const addTo = useCallback((project, figure) => dispatch(addFigureToProject({ project, figure })).unwrap(), [dispatch]);
  return { items, status, error, saving, reload: () => dispatch(fetchProjects(true)), addTo };
}
