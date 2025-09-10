import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

const events = [
  {
    id: "event-1",
    title: "Weekend Mountain Retreat",
    date: "October 18-20, 2024",
    description: "Escape the city and deepen your practice amidst the serene beauty of the mountains. A weekend of yoga, meditation, and nature.",
  },
  {
    id: "event-2",
    title: "Sound Bath Healing Workshop",
    date: "November 2, 2024",
    description: "Immerse yourself in a healing sound bath experience. Let the resonant frequencies wash over you, promoting deep relaxation and clarity.",
  },
];

export default function EventsSection() {
  return (
    <section id="events" className="bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">
            Upcoming Events
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Join us for special workshops, retreats, and community gatherings to enrich your yoga journey.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {events.map((event, index) => {
            const image = PlaceHolderImages.find((img) => img.id === event.id);
            return (
              <Card key={event.id} className="flex flex-col fade-in-up" style={{ animationDelay: `${index * 0.2}s` }}>
                {image && (
                  <Image
                    src={image.imageUrl}
                    alt={image.description}
                    width={600}
                    height={400}
                    className="rounded-t-lg object-cover aspect-[16/9]"
                    data-ai-hint={image.imageHint}
                  />
                )}
                <CardHeader>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 pt-2">
                    <Calendar className="w-4 h-4" />
                    <span>{event.date}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p>{event.description}</p>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">Register Now</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
