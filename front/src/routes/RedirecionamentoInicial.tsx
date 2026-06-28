import { Navigate } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";

const RedirecionamentoInicial = () => {
  const token = useActiveUser((state) => state.token);

  return <Navigate to={token ? "/dashboard" : "/login"} replace />;
};

export default RedirecionamentoInicial;
