import { useState } from "react";
import PhotoCarousel from "../components/PhotoCarousel";
import { PhotoLightbox } from "../components/PhotoFrame";
import { useSettings } from "../lib/settings";
import { ChapterHeading } from "./shared";

export default function Archive() {
  const { content } = useSettings();
  const photos = content.photographs;
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="paper-texture flex h-full flex-col bg-ivory">
      <ChapterHeading
        num="01"
        title="The archive"
        sub="swipe or use the arrows — tap a photo to open it."
        light
      />

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 pb-16">
        <PhotoCarousel photos={photos} onOpen={(i) => setOpen(i)} />
      </div>

      <PhotoLightbox photos={photos} index={open} onClose={() => setOpen(null)} onNav={setOpen} />
    </div>
  );
}
