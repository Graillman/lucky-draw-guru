import { createRoot } from "react-dom/client";
import HomepageIsland from "@/components/HomepageIsland";
const q = new URLSearchParams(location.search);
if (q.get("lang")) document.documentElement.lang = q.get("lang")!;
createRoot(document.getElementById("root")!).render(<HomepageIsland lang={q.get("lang") ?? "fr"} />);
