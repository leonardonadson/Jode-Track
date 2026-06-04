import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useActiveUser } from "../stores/activeUser";

const RotaProtegida = () => {
  const emailUsuario = useActiveUser((state) => state.usuario.email);
  const location = useLocation();

  if (!emailUsuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
};

export default RotaProtegida;
