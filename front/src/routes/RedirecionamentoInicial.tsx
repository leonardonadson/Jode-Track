import { Navigate } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";

const RedirecionamentoInicial = () => {
  const emailUsuario = useActiveUser((state) => state.usuario.email);

  return <Navigate to={emailUsuario ? "/dashboard" : "/login"} replace />;
};

export default RedirecionamentoInicial;
