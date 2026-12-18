import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Doodle, type DoodleKind } from "@/components/doodles/DoodleIllustrations";
import { Reveal } from "@/components/ui/Reveal";

interface CommunityCause {
  title: string;
  subtitle: string;
  description: string;
  doodle: DoodleKind;
  href: string;
  image: string;
  imageAlt: string;
  imagePos?: string;
}

const CAUSES: CommunityCause[] = [
  {
    title: "Street Dogs & Puppies",
    subtitle: "Animal Welfare",
    description:
      "Daily nutritious meals, clean water bowls, first aid, and safe neighbourhood coexistence for Indian street dogs.",
    doodle: "paw",
    href: "/animal-welfare",
    image: "/images/real-dog-sleeping.jpg",
    imageAlt: "Indian pariah street dog resting in cool earth",
  },
  {
    title: "Street Cows & Cattle",
    subtitle: "Animal Welfare",
    description:
      "Fresh green fodder, clean drinking water, and gentle medical attention for desi cows wandering city streets.",
    doodle: "shelter",
    href: "/donate?cause=cow-care",
    image: "/images/real-cow-street.jpg",
    imageAlt: "Thin Indian street cow standing beside road divider",
  },
  {
    title: "Underprivileged Children",
    subtitle: "Education & Nutrition",
    description:
      "Wholesome meal kits, school notebooks, stationery, and warm community learning support for underserved children.",
    doodle: "smile",
    href: "/causes#food-and-essential-supplies",
    image: "/images/real-children.jpg",
    imageAlt: "Smiling rural Indian school children waving on their way to school",
  },
  {
    title: "Homeless & Elderly",
    subtitle: "Community Support",
    description:
      "Freshly cooked meals, winter blankets, and respectful human companionship for elderly and unhoused neighbours.",
    doodle: "hands",
    href: "/causes#community-assistance",
    image: "/images/real-elder-india.jpg",
    imageAlt: "Elderly rural Indian man holding a walking stick",
    imagePos: "object-top",
  },
  {
    title: "Urban Birds & Cats",
    subtitle: "Environmental Care",
    description:
      "Shaded water points for sparrows, pigeons, and community cats across harsh summer heatwaves.",
    doodle: "bird",
    href: "/causes#awareness-and-education",
    image: "/images/real-bird-water.jpg",
    imageAlt: "House sparrow drinking water safely from a fountain tap",
  },
  {
    title: "Community Feeding Drives",
    subtitle: "Food & Essentials",
    description:
      "Nutritious meals and everyday staples shared consistently by compassionate local community caregivers.",
    doodle: "house",
    href: "/volunteer",
    image: "/images/real-feeding-strays.jpg",
    imageAlt: "South Indian caregiver feeding street animals",
  },
];

export function CausesInteractiveGrid() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-10 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
      {CAUSES.map((cause, idx) => (
        <Reveal key={cause.title} delayMs={(idx % 3) * 80}>
          <Link href={cause.href} className="group block h-full">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EAE2F0]">
              <Image
                src={cause.image}
                alt={cause.imageAlt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                  cause.imagePos || "object-center"
                }`}
              />
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7500B8]">
                  {cause.subtitle}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-heading)] text-[19px] font-extrabold text-[#100D14] group-hover:text-[#7500B8] sm:text-[21px]">
                  {cause.title}
                </h3>
              </div>
              <Doodle
                kind={cause.doodle}
                tone="purple"
                className="mt-1 h-7 w-7 shrink-0 opacity-85"
              />
            </div>

            <p className="mt-2 text-justify text-[15px] leading-[1.68] text-[#5B5263]">
              {cause.description}
            </p>

            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#100D14] group-hover:text-[#A100E8]">
              <span>Learn more</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
