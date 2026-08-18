import { Headphones, ShieldCheck, ThumbsUp, Truck } from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Verified vendors",
    description: "All vendors are background checked",
  },
  {
    icon: ThumbsUp,
    title: "Top quality tools",
    description: "Well-maintained and reliable",
  },
  {
    icon: Truck,
    title: "Delivery available",
    description: "Fast delivery to your job site",
  },
  {
    icon: Headphones,
    title: "24/7 support",
    description: "We're here to help",
  },
];

export function TrustFeaturesBar() {
  return (
    <section
      aria-label="Service guarantees"
      className="border-t border-amber-200 bg-[#FFF7E8] py-8 text-gray-900"
    >
      <div className="mx-auto max-w-[94rem] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item, i) => {
            const Icon = item.icon;
            return (
              <div className="flex items-center gap-3.5" key={i}>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 shadow-xs">
                  <Icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-gray-950">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
