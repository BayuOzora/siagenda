import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/mock-data";

export default async function Home() {
  redirect("/login");
}
