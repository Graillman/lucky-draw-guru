import { createRoot } from "react-dom/client";
import HomepageIsland from "@/components/HomepageIsland";
const q = new URLSearchParams(location.search);
createRoot(document.getElementById("root")!).render(<HomepageIsland lang={q.get("lang") ?? "fr"} elimination={q.has("elim")} />);
