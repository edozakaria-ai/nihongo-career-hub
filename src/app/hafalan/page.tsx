import { redirect } from "next/navigation";

// Alamat lama /hafalan dialihkan ke /flashcard (agar tautan & bookmark lama tetap berfungsi)
export default function HafalanRedirect() {
  redirect("/flashcard");
}
