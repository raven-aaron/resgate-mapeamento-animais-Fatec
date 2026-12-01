import { redirect } from "next/navigation";
import { usuarioAtual } from "../../lib/auth";
import RegistroPetFinal from "../../components/RegistroPetFinal";
import styles from "./registro-pet-encontrado.module.css";

export const dynamic = "force-dynamic";

export default async function RegistroPetEncontrado() {
  if (!(await usuarioAtual())) redirect("/login?retorno=%2Fregistro-pet-encontrado");
  return <RegistroPetFinal tipo="ENCONTRADO" styles={styles} />;
}
