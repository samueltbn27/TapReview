import "./landing.css";
import "./landing-sections.css";
import "./product-visuals.css";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <div className="tapreview-marketing">{children}</div>;
}
