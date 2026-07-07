import FormularioLogin from "../components/FormularioLogin"
import { useActiveUser } from "../stores/activeUser"
import { Link, Navigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

const Login = () => {
  const token = useActiveUser((state) => state.token)

  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark text-gray-100 p-4 md:p-6 relative overflow-hidden box-border">
      {/* Background glowing orbs */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-primary/10 blur-[80px] pointer-events-none top-[-10%] left-[-10%] z-0" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-primary-hover/10 blur-[80px] pointer-events-none bottom-[-15%] right-[-10%] z-0" />

      <Link
        to="/"
        className="group absolute top-4 left-4 md:top-6 md:left-6 z-20 inline-flex items-center gap-2 rounded-md px-1 py-0.5 text-sm font-medium text-gray-400 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <ArrowLeft
          size={18}
          className="transition-transform duration-200 group-hover:-translate-x-0.5"
        />
        Voltar para a página inicial
      </Link>

      <FormularioLogin />
    </div>
  )
}

export default Login