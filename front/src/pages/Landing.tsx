import React from "react";
import { Link } from "react-router-dom";
import { 
  Clock, 
  Users, 
  BarChart3, 
  Calculator, 
  CheckCircle2, 
  ArrowRight,
  Menu,
  X
} from "lucide-react";
import { useActiveUser } from "../stores/activeUser";

export default function Landing() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const token = useActiveUser((state) => state.token);

  return (
    <div className="min-h-screen bg-bg-dark text-white font-sans selection:bg-primary/30">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-bg-dark/80 backdrop-blur-md border-b border-border-dark">
        <div className="w-[min(1120px,calc(100%-32px))] mx-auto">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="40" height="40" rx="12" fill="url(#jodeGrad)"/>
                <path d="M14 12 h12 v12 c0 3.3 -2.7 6 -6 6 c-3.3 0 -6 -2.7 -6 -6" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="20" cy="14" r="2.5" fill="#10B981"/>
                <defs>
                  <linearGradient id="jodeGrad" x1="0" y1="0" x2="40" y2="40">
                    <stop stopColor="#9333ea"/>
                    <stop offset="1" stopColor="#d946ef"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-bold text-xl tracking-tight">JodeTrack</span>
            </Link>
            
            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#funcionalidades" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Funcionalidades</a>
              <a href="#vantagens" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Vantagens</a>
              <div className="flex items-center gap-4 ml-4">
                {token ? (
                  <Link to="/dashboard" className="text-sm font-medium bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-full transition-all hover:shadow-[0_0_15px_rgba(147,51,234,0.5)]">
                    Ir para o Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Entrar</Link>
                    <Link to="/cadastro" className="text-sm font-medium bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-full transition-all hover:shadow-[0_0_15px_rgba(147,51,234,0.5)]">
                      Começar Agora
                    </Link>
                  </>
                )}
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-gray-300 hover:text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-bg-dark border-b border-border-dark px-4 py-4 space-y-4">
            <a href="#funcionalidades" className="block text-gray-300 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>Funcionalidades</a>
            <a href="#vantagens" className="block text-gray-300 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>Vantagens</a>
            <div className="flex flex-col gap-2 pt-4 border-t border-border-dark">
              {token ? (
                <Link to="/dashboard" className="block text-center bg-primary text-white px-4 py-2 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>Ir para o Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="block text-center text-gray-300 hover:text-white py-2" onClick={() => setIsMobileMenuOpen(false)}>Entrar</Link>
                  <Link to="/cadastro" className="block text-center bg-primary text-white px-4 py-2 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>Começar Agora</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="pt-24 pb-20 md:pt-28 md:pb-32 relative overflow-hidden">
          {/* Background Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-[120px] -z-10"></div>
          
          <div className="w-[min(1120px,calc(100%-32px))] mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary-hover text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                Gestão simplificada para TI
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                O Fim das Planilhas para <span className="gradient-text">Freelancers</span>.
              </h1>
              
              <p className="text-lg text-gray-400 md:text-xl max-w-lg leading-relaxed">
                Substitua métodos manuais por uma ferramenta centralizada. Controle suas horas, clientes, projetos e tenha visibilidade real sobre sua rentabilidade.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                {token ? (
                  <Link to="/dashboard" className="inline-flex justify-center items-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full font-semibold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(147,51,234,0.4)]">
                    Acessar Dashboard
                    <ArrowRight size={20} />
                  </Link>
                ) : (
                  <>
                    <Link to="/cadastro" className="inline-flex justify-center items-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full font-semibold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(147,51,234,0.4)]">
                      Criar Conta Grátis
                      <ArrowRight size={20} />
                    </Link>
                    <Link to="/login" className="inline-flex justify-center items-center px-8 py-4 rounded-full font-semibold text-gray-300 hover:text-white border border-border-dark hover:bg-white/5 transition-all">
                      Acessar Painel
                    </Link>
                  </>
                )}
              </div>

              <div className="pt-4 flex items-center gap-4 text-sm text-gray-500">
                <div className="flex -space-x-2">
                  <img src="https://ui-avatars.com/api/?name=Lucas+S&background=9333ea&color=fff" alt="User" className="w-8 h-8 rounded-full border-2 border-bg-dark" />
                  <img src="https://ui-avatars.com/api/?name=Ana+M&background=d946ef&color=fff" alt="User" className="w-8 h-8 rounded-full border-2 border-bg-dark" />
                  <img src="https://ui-avatars.com/api/?name=Carlos+T&background=3b82f6&color=fff" alt="User" className="w-8 h-8 rounded-full border-2 border-bg-dark" />
                  <img src="https://ui-avatars.com/api/?name=Julia+R&background=10b981&color=fff" alt="User" className="w-8 h-8 rounded-full border-2 border-bg-dark" />
                </div>
                <span>Junte-se a dezenas de autônomos</span>
              </div>
            </div>

            <div className="relative z-10 floating">
              <div className="glass-card p-6 md:p-8 rounded-2xl relative shadow-2xl">
                <div className="flex justify-between items-center mb-8 border-b border-border-dark pb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-gray-200">Visão Geral</h3>
                    <p className="text-sm text-gray-500">Este Mês</p>
                  </div>
                  <div className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-medium border border-green-500/20">
                    +15% Produtividade
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary-hover">
                      <Clock size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Horas Registradas</p>
                      <p className="text-2xl font-bold text-white">142h 30m</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
                      <BarChart3 size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Ganhos Estimados</p>
                      <p className="text-2xl font-bold text-white">R$ 8.450,00</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -bottom-6 -left-6 glass-card p-4 rounded-xl flex items-center gap-3 delay-100 hidden sm:flex">
                <CheckCircle2 className="text-green-400" size={20} />
                <span className="text-sm font-medium text-gray-200">Projeto Entregue</span>
              </div>
              <div className="absolute -top-6 -right-6 glass-card p-4 rounded-xl flex items-center gap-3 delay-200 hidden sm:flex">
                <Users className="text-blue-400" size={20} />
                <span className="text-sm font-medium text-gray-200">Novo Cliente</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="funcionalidades" className="py-24 bg-[#0d121f] border-t border-border-dark">
          <div className="w-[min(1120px,calc(100%-32px))] mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold">Tudo que você precisa em <span className="gradient-text">um só lugar</span></h2>
              <p className="text-gray-400 text-lg">Deixe as ferramentas complexas de lado. O Jode tem exatamente o que o autônomo de TI precisa, sem burocracia.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: Clock, title: "Registro de Horas", desc: "Acompanhe seu tempo com um timer integrado ou insira horas manualmente com facilidade." },
                { icon: Users, title: "Gestão de Clientes", desc: "Mantenha o cadastro de todos os seus clientes organizado e vinculado aos seus respectivos projetos." },
                { icon: BarChart3, title: "Relatórios Claros", desc: "Acompanhe sua produtividade por período e identifique onde você gasta mais tempo." },
                { icon: Calculator, title: "Estimativa de Valor", desc: "Calcule automaticamente o valor estimado do seu trabalho por projeto para cobrar de forma precisa." }
              ].map((feature, idx) => (
                <div key={idx} className="glass-card p-6 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary-hover mb-6">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-gray-100">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="depoimentos" className="py-24 bg-bg-dark border-t border-border-dark">
          <div className="w-[min(1120px,calc(100%-32px))] mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold">O que dizem os <span className="gradient-text">freelancers</span></h2>
              <p className="text-gray-400 text-lg">Profissionais que transformaram a gestão de suas horas e projetos.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="glass-card p-8 rounded-2xl relative">
                <div className="text-primary text-4xl font-serif absolute top-6 right-8 opacity-20">"</div>
                <p className="text-gray-300 mb-6 relative z-10 leading-relaxed">
                  "Antes eu usava planilhas soltas e sempre esquecia de contabilizar horas extras. Com o Jode Track, eu só dou 'play' e no final do mês tenho o valor exato a faturar do meu cliente."
                </p>
                <div className="flex items-center gap-4">
                  <img src="https://ui-avatars.com/api/?name=Rafael+M&background=3b82f6&color=fff" alt="Rafael" className="w-12 h-12 rounded-full border-2 border-border-dark" />
                  <div>
                    <h4 className="font-semibold text-gray-200">Rafael M.</h4>
                    <p className="text-sm text-gray-500">Desenvolvedor Fullstack</p>
                  </div>
                </div>
              </div>
              <div className="glass-card p-8 rounded-2xl relative">
                <div className="text-primary text-4xl font-serif absolute top-6 right-8 opacity-20">"</div>
                <p className="text-gray-300 mb-6 relative z-10 leading-relaxed">
                  "A funcionalidade de atrelar horas diretamente a clientes e projetos salvou minha organização. Agora consigo mostrar relatórios transparentes e cobrar com mais confiança."
                </p>
                <div className="flex items-center gap-4">
                  <img src="https://ui-avatars.com/api/?name=Amanda+C&background=10b981&color=fff" alt="Amanda" className="w-12 h-12 rounded-full border-2 border-border-dark" />
                  <div>
                    <h4 className="font-semibold text-gray-200">Amanda C.</h4>
                    <p className="text-sm text-gray-500">UI/UX Designer Freelancer</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition */}
        <section id="vantagens" className="py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 rounded-full blur-[150px] -z-10"></div>
          <div className="w-[min(1120px,calc(100%-32px))] mx-auto">
            <div className="glass-card rounded-3xl p-8 md:p-16 border border-primary/20 bg-gradient-to-br from-bg-dark to-primary/10">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h2 className="text-3xl md:text-4xl font-bold">Criado para o <span className="gradient-text">Mercado de TI</span></h2>
                  <p className="text-gray-300 text-lg leading-relaxed">
                    Sabemos que desenvolvedores e profissionais de TI perdem precisão na cobrança por usarem ferramentas inadequadas ou dependerem da memória.
                  </p>
                  <ul className="space-y-4 pt-4">
                    {[
                      "Mais precisão na hora de cobrar seus serviços",
                      "Menos tempo gasto com administração manual",
                      "Zero infraestrutura complexa para configurar",
                      "Acesso de qualquer lugar pelo navegador"
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-gray-300">
                        <CheckCircle2 className="text-primary-hover shrink-0" size={20} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-transparent to-transparent z-10 rounded-2xl"></div>
                  <div className="glass-card p-2 rounded-2xl border border-border-dark overflow-hidden bg-[#111827]">
                    <div className="h-8 bg-[#1f2937] border-b border-border-dark flex items-center px-4 gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                    <div className="p-4 space-y-4 opacity-80 font-mono text-sm">
                      <div className="flex justify-between text-gray-400 border-b border-gray-800 pb-2">
                        <span>Projeto</span>
                        <span>Tempo</span>
                        <span>Status</span>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span className="text-primary-hover">Frontend MVP</span>
                        <span>42h 15m</span>
                        <span className="text-green-400">Ativo</span>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span className="text-primary-hover">API Integration</span>
                        <span>18h 30m</span>
                        <span className="text-green-400">Ativo</span>
                      </div>
                      <div className="flex justify-between text-gray-300">
                        <span className="text-primary-hover">Bugfixes</span>
                        <span>05h 45m</span>
                        <span className="text-yellow-400">Pausado</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-dark py-12 bg-bg-dark">
        <div className="w-[min(1120px,calc(100%-32px))] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <Link to="/" className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="12" fill="url(#jodeGradFooter)"/>
              <path d="M14 12 h12 v12 c0 3.3 -2.7 6 -6 6 c-3.3 0 -6 -2.7 -6 -6" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="20" cy="14" r="2.5" fill="#10B981"/>
              <defs>
                <linearGradient id="jodeGradFooter" x1="0" y1="0" x2="40" y2="40">
                  <stop stopColor="#9333ea"/>
                  <stop offset="1" stopColor="#d946ef"/>
                </linearGradient>
              </defs>
            </svg>
            <span className="font-bold text-gray-200">JodeTrack</span>
          </Link>
          
          <div className="flex gap-6 text-sm text-gray-400">
            <a href="#funcionalidades" className="hover:text-white transition-colors">Serviços</a>
            <Link to="/cadastro" className="hover:text-white transition-colors">Área do Cliente</Link>
          </div>
          
          <span className="text-gray-500 text-sm">© 2026 JodeTrack. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
