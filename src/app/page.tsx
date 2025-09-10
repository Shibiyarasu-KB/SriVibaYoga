import AboutSection from "@/components/sections/about";
import ClassesSection from "@/components/sections/classes";
import EventsSection from "@/components/sections/events";
import GallerySection from "@/components/sections/gallery";
import HeroSection from "@/components/sections/hero";

export default function Home() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <GallerySection />
      <EventsSection />
      <ClassesSection />
    </>
  );
}
