import { Pause, Play } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/shadcn/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/shadcn/ui/carousel';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/shadcn/ui/tooltip';
import { cn } from '@/lib/utils';

/** Props for HuiImageCarousel. */
type HuiImageCarouselProps = {
  /** URLs of images to display as carousel slides. */
  images: string[];
  /** Tooltip label overrides for the carousel navigation buttons. */
  langLabel?: {
    autoplay?: string;
    next?: string;
    previous?: string;
  };
};

const AUTOPLAY_INTERVAL_MS = 4000;

/** Circular image carousel with navigation and autoplay controls. */
const HuiImageCarousel: React.FC<HuiImageCarouselProps> = ({
  images,
  langLabel: imageCarouselLabel,
}) => {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);

  React.useEffect(() => {
    if (!api) {
      return;
    }
    // selectedIndex already starts at 0, matching Embla's own default starting snap.
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  React.useEffect(() => {
    if (!api || !isPlaying) {
      return;
    }
    const id = window.setInterval(() => api.scrollNext(), AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [api, isPlaying]);

  const autoplayLabel = imageCarouselLabel?.autoplay ?? 'Autoplay';
  const nextLabel = imageCarouselLabel?.next ?? 'Next image';
  const prevLabel = imageCarouselLabel?.previous ?? 'Previous image';

  return (
    <div className="w-full">
      <Carousel className="w-full" opts={{ loop: true }} setApi={setApi}>
        <div className="relative">
          <CarouselContent className="ml-0">
            {images.map((imageSrc, index) => (
              <CarouselItem key={`image-${index}`} className="pl-0">
                <div className="aspect-[5/2] w-full overflow-hidden rounded-lg">
                  <img
                    alt=""
                    className="h-full w-full object-cover"
                    role="presentation"
                    src={imageSrc}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <Tooltip>
            <TooltipTrigger
              render={
                <CarouselPrevious
                  aria-label={prevLabel}
                  className="left-2"
                  onClick={() => api?.scrollPrev()}
                />
              }
            />
            <TooltipContent>{prevLabel}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <CarouselNext
                  aria-label={nextLabel}
                  className="right-2"
                  onClick={() => api?.scrollNext()}
                />
              }
            />
            <TooltipContent>{nextLabel}</TooltipContent>
          </Tooltip>
        </div>

        <div className="mt-3 flex items-center justify-center gap-3">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  aria-label={autoplayLabel}
                  aria-pressed={isPlaying}
                  onClick={() => setIsPlaying((playing) => !playing)}
                  size="icon-sm"
                  variant="ghost"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
              }
            />
            <TooltipContent>{autoplayLabel}</TooltipContent>
          </Tooltip>
          <div className="flex items-center gap-1.5">
            {images.map((_, index) => (
              <button
                key={`nav-${index}`}
                aria-current={index === selectedIndex}
                aria-label={`Carousel Nav Button ${index}`}
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors',
                  index === selectedIndex ? 'bg-primary' : 'bg-muted-foreground/30'
                )}
                onClick={() => api?.scrollTo(index)}
                type="button"
              />
            ))}
          </div>
        </div>
      </Carousel>

      <div aria-live="polite" className="sr-only">
        {`Carousel slide ${selectedIndex + 1} of ${images.length}`}
      </div>
    </div>
  );
};

export { HuiImageCarousel };
export type { HuiImageCarouselProps };
