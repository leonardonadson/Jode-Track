import FormularioCadastro from "../components/FormularioCadastro"
import { useActiveUser } from "../stores/activeUser"
import { Navigate } from "react-router-dom"

const Cadastro = () => {
  const token = useActiveUser((state) => state.token)
  
  if (token) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-dark text-gray-100 p-4 md:p-6 relative overflow-hidden box-border">
      {/* Background glowing orbs */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-primary/10 blur-[80px] pointer-events-none top-[-10%] left-[-10%] z-0" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-primary-hover/10 blur-[80px] pointer-events-none bottom-[-15%] right-[-10%] z-0" />
      
      <FormularioCadastro />
    </div>
  )
}

export default Cadastro