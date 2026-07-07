import { BarChart3, BriefcaseBusiness, Headphones, KanbanSquare, LayoutDashboard, Settings, Users } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";
import AvisoTimerAtivo from "./AvisoTimerAtivo";
import LogoJodeTrack from "./LogoJodeTrack";

const LayoutAutenticado = () => {
  const navigate = useNavigate();
  const usuario = useActiveUser((state) => state.usuario);
  const reset = useActiveUser((state) => state.reset);

  const iniciaisUsuario = `${usuario.nome.charAt(0)}${usuario.sobrenome.charAt(0)}`.trim();

  const sair = () => {
    reset();
    navigate("/login", { replace: true });
  };

  const linkBase =
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors";
  const linkAtivo = "bg-primary/20 text-white ring-1 ring-primary/30";
  const linkInativo = "text-gray-400 hover:bg-white/5 hover:text-gray-100";

  return (
    <div className="min-h-screen bg-bg-dark text-gray-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="flex flex-col border-b border-border-dark bg-slate-950/70 px-4 py-4 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:self-start lg:overflow-hidden lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div className="flex items-center justify-between gap-4 lg:block">
            <Link
              to="/dashboard"
              aria-label="JodeTrack — ir para o Dashboard"
              className="inline-flex items-center rounded-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <LogoJodeTrack size={30} wordmarkClassName="text-lg text-gray-100" />
            </Link>
          </div>

          <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>

            <NavLink
              to="/clientes"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <Users className="h-4 w-4" />
              Clientes
            </NavLink>

            <NavLink
              to="/projetos"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <BriefcaseBusiness className="h-4 w-4" />
              Projetos
            </NavLink>

            <NavLink
              to="/relatorios"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <BarChart3 className="h-4 w-4" />
              Relatórios
            </NavLink>

            <NavLink
              to="/kanban"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <KanbanSquare className="h-4 w-4" />
              Atividades
            </NavLink>
          </nav>

          <div className="mt-auto hidden pt-10 lg:block">
            <div className="grid gap-2">
              <NavLink
                to="/configuracoes"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkAtivo : linkInativo}`
                }
              >
                <Settings className="h-4 w-4" />
                Configurações
              </NavLink>
              <span className={`${linkBase} text-gray-400`}>
                <Headphones className="h-4 w-4" />
                Suporte
              </span>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <header className="flex flex-col gap-3 border-b border-border-dark bg-slate-950/45 px-4 py-4 backdrop-blur md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-sm font-bold text-white">
                {iniciaisUsuario || "JT"}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-100">
                  {usuario.nome} {usuario.sobrenome}
                </p>
                <p className="mt-1 text-sm text-gray-500">{usuario.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={sair}
              className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-primary/40 hover:bg-primary/10 hover:text-white"
            >
              Sair
            </button>
          </header>

          <main className="flex-1 px-4 py-6 md:px-8 lg:px-10">
            <Outlet />
          </main>
        </div>
      </div>
      <AvisoTimerAtivo />
    </div>
  );
};

export default LayoutAutenticado;
