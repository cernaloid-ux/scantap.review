import { MapPin, SmartphoneNfc, Link2, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";

export function PixelFunnelSection() {
  const {
    t: { home, nav },
  } = useI18n();
  const steps = [
    { icon: MapPin, title: home.place, body: home.placeBody },
    { icon: SmartphoneNfc, title: home.tap, body: home.tapBody },
    { icon: Link2, title: home.link, body: home.linkBody },
  ];
  return (
    <section className="dt-wrap py-12 sm:py-20">
      <div className="flex justify-between items-center gap-4 flex-wrap mb-8">
        <h2 className="dt-heading">{home.steps}</h2>
        <Link href="/how-it-works" className="dt-link">
          {nav.howItWorks}
          <ArrowUpRight size={16} />
        </Link>
      </div>
      <ol className="grid md:grid-cols-3 gap-4">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <li className="dt-card p-6" key={i}>
            <div className="flex items-center justify-between text-dt-ash font-mono text-xs">
              <Icon size={24} strokeWidth={1.5} className="text-indigo-soft" />0
              {i + 1}
            </div>
            <h3 className="text-xl tracking-tight mt-6 mb-2">{title}</h3>
            <p className="text-sm leading-[1.57] text-dt-ash">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
