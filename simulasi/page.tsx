import { redirect } from "next/navigation";

// /simulasi → halaman JLPT Test
export default function SimulasiRedirect() {
  redirect("/simulasi/jlpt");
}
