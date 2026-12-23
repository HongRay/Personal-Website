import React, { useEffect, useState } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi
} from "@/components/ui/carousel";

interface ProjectCarouselProps {
  images: string[]; // Array of image paths like ['/img1.jpg', '/img2.png']
}

const ProjectCarousel: React.FC<ProjectCarouselProps> = ({ images }) => {
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intervalId = setInterval(() => api.scrollNext(), 5000);
    return () => clearInterval(intervalId);
  }, [api]);

  return (
    <div className="max-w-4xl mx-auto mb-2">
      <Carousel
        className="w-full"
        setApi={setApi}
        opts={{ align: "start", loop: true }}
      >
        <CarouselContent>
          {images.map((src, index) => (
            <CarouselItem key={index}>
              <div>
                <img
                  src={src}
                  alt={`Project photo ${index + 1}`}
                  className="h-[240px] w-full border-4 border-border object-cover sm:h-[400px]"
                  loading="lazy"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-3 rounded-none" />
        <CarouselNext className="right-3 rounded-none" />
      </Carousel>
    </div>
  );
};

export default ProjectCarousel;
