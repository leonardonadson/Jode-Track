import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./index.css";

import Login from "./pages/Login.tsx";
import Cadastro from "./pages/Cadastro.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Clientes from "./pages/Clientes.tsx";
import Projetos from "./pages/Projetos.tsx";
import ProjetoDetalhes from "./pages/ProjetoDetalhes.tsx";
import Relatorios from "./pages/Relatorios.tsx";
import Kanban from "./pages/Kanban.tsx";
import LayoutAutenticado from "./components/LayoutAutenticado.tsx";
import RotaProtegida from "./routes/RotaProtegida.tsx";
import Landing from "./pages/Landing.tsx";
import Configuracoes from "./pages/Configuracoes.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    children: [
      {
        index: true,
        element: <Landing />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "cadastro",
        element: <Cadastro />,
      },
      {
        element: <RotaProtegida />,
        children: [
          {
            element: <LayoutAutenticado />,
            children: [
              {
                path: "dashboard",
                element: <Dashboard />,
              },
              {
                path: "clientes",
                element: <Clientes />,
              },
              {
                path: "projetos",
                element: <Projetos />,
              },
              {
                path: "projetos/:id",
                element: <ProjetoDetalhes />,
              },
              {
                path: "relatorios",
                element: <Relatorios />,
              },
              {
                path: "configuracoes",
                element: <Configuracoes />,
              },
              {
                path: "kanban",
                element: <Kanban />,
              },
            ],
          },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster position="top-right" />
  </StrictMode>,
);
