import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import AppLayout from "./layouts/AppLayout";
import RequireAuth from "./components/RequireAuth";
import HomePage from "./pages/HomePage";
import FiguresPage from "./pages/FiguresPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import NotFoundPage from "./pages/NotFoundPage";

// Loaded only when opened (React.lazy + Suspense in AppLayout)
const AboutPage = lazy(() => import("./pages/AboutPage"));
const FigureDetailsPage = lazy(() => import("./pages/FigureDetailsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailsPage = lazy(() => import("./pages/ProjectDetailsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="figures">
            <Route index element={<FiguresPage />} />
            <Route path=":figureId" element={<FigureDetailsPage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="projects">
              <Route index element={<ProjectsPage />} />
              <Route path=":projectId" element={<ProjectDetailsPage />} />
            </Route>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
