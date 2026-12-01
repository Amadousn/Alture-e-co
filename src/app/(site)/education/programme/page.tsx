import { redirect } from "next/navigation";

// The programme and the prices now live on the single Education page.
export default function ProgrammePage() {
    redirect("/education#join");
}
