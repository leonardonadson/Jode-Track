import { baseApi } from "../utils/api";

const cadastrarUsuario = async (formulario) => {
    const response = await baseApi.post("/cadastrarusuario", formulario)
}