import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function AboutSection() {
  const aboutImage = PlaceHolderImages.find((img) => img.id === "about-us");

  return (
    <section id="about" className="bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-4 fade-in-up" style={{ animationDelay: "0.2s" }}>
            <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl md:text-5xl">
              Our Sanctuary
            </h2>
            <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              At SrivibhaYoga, we believe in creating a serene and welcoming space where you can explore your practice, connect with your body and mind, and find a supportive community. Our philosophy is rooted in the idea that yoga is for everyone, regardless of age, experience, or ability.
            </p>
            <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Our experienced instructors are dedicated to guiding you on your journey, offering a diverse range of classes designed to nurture your growth and well-being.
            </p>
          </div>
          <div className="fade-in-up" style={{ animationDelay: "0.4s" }}>
            {aboutImage && (
              <Image
                src={aboutImage.imageUrl}
                alt={aboutImage.description}
                width={800}
                height={600}
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                data-ai-hint={aboutImage.imageHint}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
