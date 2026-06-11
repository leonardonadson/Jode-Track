import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";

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
        <aside className="border-b border-border-dark bg-slate-950/70 px-4 py-4 backdrop-blur lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div className="flex items-center justify-between gap-4 lg:block">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary-hover">
                Jode Track
              </p>
            </div>
          </div>

          <nav className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M16 11a4 4 0 1 0-3.2-6.4M8 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20a6 6 0 0 1 12 0M14 20a5 5 0 0 1 8 0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Clientes
            </NavLink>

            <NavLink
              to="/projetos"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? linkAtivo : linkInativo}`
              }
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Projetos
            </NavLink>
          </nav>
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
    </div>
  );
};

export default LayoutAutenticado;
