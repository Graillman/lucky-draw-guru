// Places where an ad may go, kept in the pages so that ads can be switched on
// without touching them. Until then the slot renders nothing visible.
type AdPosition =
  | "after-winners"
  | "after-use-cases"
  | "bottom"
  | "in-content"
  | "mid-content"
  | "mid-article-1"
  | "mid-article-2";

interface AdPlaceholderProps {
  position: AdPosition;
  mode?: "simple" | "advanced";
}

const AdPlaceholder = (_props: AdPlaceholderProps) => {
  // Ad slot: activate when AdSense approved
  return <div style={{ display: "none" }} aria-hidden="true" />;
};

export default AdPlaceholder;
