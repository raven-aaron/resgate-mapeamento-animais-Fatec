import { redirect } from "next/navigation";
import { usuarioAtual } from "../../lib/auth";
import RegistroPetFinal from "../../components/RegistroPetFinal";
import styles from "./registro-pet-perdido.module.css";

export const dynamic = "force-dynamic";

export default async function RegistroPetPerdido() {
  if (!(await usuarioAtual())) redirect("/login?retorno=%2Fregistro-pet-perdido");
  return <RegistroPetFinal tipo="PERDIDO" styles={styles} />;
}
