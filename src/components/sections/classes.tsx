import Image from "next/image";
import Link from "next/link";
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
import { Badge } from "@/components/ui/badge";

const classes = [
  {
    id: "class-1-thumb",
    title: "Vinyasa Flow",
    instructor: "Alexia Ray",
    level: "Intermediate",
    description: "A dynamic practice that links breath with movement, building strength and flexibility.",
  },
  {
    id: "class-2-thumb",
    title: "Restorative Yoga",
    instructor: "John Doe",
    level: "Beginner",
    description: "Gentle, supportive poses designed to relax the body and calm the mind.",
  },
  {
    id: "class-3-thumb",
    title: "Power Yoga",
    instructor: "Sarah Smith",
    level: "Advanced",
    description: "An energetic and challenging class to build heat, endurance, and full-body strength.",
  },
];

export default function ClassesSection() {
  return (
    <section id="classes">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">
            Our Classes
          </h2>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Find the perfect class to match your style and experience level. From gentle flows to powerful practices, there's something for everyone.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((yogaClass, index) => {
            const image = PlaceHolderImages.find((img) => img.id === yogaClass.id);
            return (
              <Card key={yogaClass.id} className="flex flex-col fade-in-up" style={{ animationDelay: `${index * 0.2}s` }}>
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
                  <div className="flex justify-between items-start">
                    <CardTitle>{yogaClass.title}</CardTitle>
                    <Badge variant="outline">{yogaClass.level}</Badge>
                  </div>
                  <CardDescription>
                    with {yogaClass.instructor}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p>{yogaClass.description}</p>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="secondary" className="w-full">
                    <Link href="#">View Schedule & Join</Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
