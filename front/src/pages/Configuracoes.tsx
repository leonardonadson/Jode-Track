import { useState } from "react";
import { User, Mail, Save, AlertTriangle, Trash2, ShieldAlert } from "lucide-react";
import { useActiveUser } from "../stores/activeUser";
import { atualizarUsuarioLogado, deletarUsuarioLogado } from "../services/usuarioService";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const Configuracoes = () => {
  const { usuario, token, setUsuario, reset } = useActiveUser();
  const navigate = useNavigate();

  const [nome, setNome] = useState(usuario.nome || "");
  const [sobrenome, setSobrenome] = useState(usuario.sobrenome || "");
  const [email, setEmail] = useState(usuario.email || "");
  const [salvando, setSalvando] = useState(false);
  const [deletando, setDeletando] = useState(false);
  const [mostrarModalDelete, setMostrarModalDelete] = useState(false);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !sobrenome || !email) {
      toast.error("Preencha todos os campos.");
      return;
    }

    try {
      setSalvando(true);
      const atualizado = await atualizarUsuarioLogado(token, {
        nome,
        sobrenome,
        email,
      });
      
      setUsuario({
        ...usuario,
        nome: atualizado.nome,
        sobrenome: atualizado.sobrenome,
        email: atualizado.email,
      });
      
      toast.success("Perfil atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar perfil", error);
      toast.error("Ocorreu um erro ao salvar as configurações.");
    } finally {
      setSalvando(false);
    }
  };

  const handleDeletarConta = async () => {
    try {
      setDeletando(true);
      await deletarUsuarioLogado(token);
      toast.success("Conta deletada com sucesso.");
      reset();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Erro ao deletar conta", error);
      toast.error("Ocorreu um erro ao deletar a conta.");
      setDeletando(false);
      setMostrarModalDelete(false);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
            Perfil
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Configurações</h1>
          <p className="mt-1 text-gray-400">
            Gerencie suas informações pessoais e preferências da conta.
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Formulário de Edição */}
        <div className="overflow-hidden rounded-lg border border-border-dark bg-card-dark shadow-2xl shadow-black/20 backdrop-blur">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4 md:px-5">
            <div>
              <h2 className="text-lg font-semibold text-white">Dados Pessoais</h2>
              <p className="text-sm text-gray-400">Atualize seu nome, sobrenome e e-mail.</p>
            </div>
          </div>
          
          <form onSubmit={handleSalvar} className="p-4 md:p-5 flex flex-col gap-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Nome</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full rounded-lg border border-border-dark bg-bg-dark py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Seu nome"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Sobrenome</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    value={sobrenome}
                    onChange={(e) => setSobrenome(e.target.value)}
                    className="w-full rounded-lg border border-border-dark bg-bg-dark py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Seu sobrenome"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 md:w-1/2">
              <label className="text-sm font-medium text-gray-300">E-mail</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="seu.email@exemplo.com"
                />
              </div>
            </div>

            <div className="pt-5 flex justify-end">
              <button
                type="submit"
                disabled={salvando}
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary-hover disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {salvando ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>

        {/* Zona de Perigo */}
        <div className="overflow-hidden rounded-lg border border-[#fb7185]/40 bg-card-dark shadow-2xl shadow-black/20 backdrop-blur relative">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#fb7185]" />
          <div className="p-4 md:p-5">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-[#fb7185]" />
              <h2 className="text-lg font-semibold text-white">Zona de perigo</h2>
            </div>
            <p className="text-sm text-gray-400 mb-8">
              A exclusão da sua conta é permanente e removerá todos os seus dados do sistema.
            </p>
            
            <button
              type="button"
              onClick={() => setMostrarModalDelete(true)}
              className="mt-2 inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-[#fb7185] hover:bg-[#fb7185]/10 hover:text-[#fecdd3]"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Deletar minha conta
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação de Deleção */}
      {mostrarModalDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg">
            <div className="rounded-lg border border-[#fb7185]/40 bg-card-dark p-5 shadow-2xl shadow-black/20 backdrop-blur">
              <div className="flex items-center gap-3 mb-2">
                <ShieldAlert className="h-6 w-6 text-[#fb7185]" />
                <h3 className="text-xl font-bold text-white">Você tem certeza?</h3>
              </div>
              
              <p className="mt-2 text-sm text-gray-300">
                Esta ação <strong className="text-[#fb7185]">não pode ser desfeita</strong>. Todos os seus dados, incluindo projetos, clientes e registros de tempo, serão permanentemente apagados do sistema.
              </p>
              
              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setMostrarModalDelete(false)}
                  disabled={deletando}
                  className="inline-flex items-center justify-center rounded-md border border-white/10 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDeletarConta}
                  disabled={deletando}
                  className="inline-flex items-center justify-center rounded-md bg-[#e11d48] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#be123c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletando ? "Deletando..." : "Sim, deletar conta"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Configuracoes;
