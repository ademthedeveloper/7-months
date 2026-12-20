import { useEffect, useState } from "react";
import { PhotoFrame, PhotoLightbox } from "../components/PhotoFrame";
import { useSettings } from "../lib/settings";
import { ChapterHeading } from "./shared";

function useIsMobile() {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 640px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = () => setMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

export default function Archive() {
  const { content } = useSettings();
  const photos = content.photographs;
  const [open, setOpen] = useState<number | null>(null);
  const mobile = useIsMobile();

  return (
    <div className="paper-texture flex h-full flex-col bg-ivory">
      <ChapterHeading
        num="01"
        title="The archive"
        sub="eight photographs, tap one to open it."
        light
      />

      <div className="thin-scroll relative flex-1 overflow-y-auto px-4 pb-24 sm:px-8 sm:pb-20">
        <div
          className={`relative mx-auto w-full max-w-5xl ${
            mobile ? "aspect-[100/150]" : "aspect-[4/3]"
          }`}
        >
          {photos.map((photo, i) => (
            <PhotoFrame
              key={photo.id}
              photo={photo}
              index={i}
              onOpen={() => setOpen(i)}
              style={
                mobile
                  ? {
                      left: `${photo.mx}%`,
                      top: `${photo.my}%`,
                      width: `${photo.mw}%`,
                      transform: `rotate(${photo.mrotate}deg)`,
                      zIndex: photo.z,
                    }
                  : {
                      left: `${photo.x}%`,
                      top: `${photo.y}%`,
                      width: `${photo.w}%`,
                      transform: `rotate(${photo.rotate}deg)`,
                      zIndex: photo.z,
                    }
              }
            />
          ))}
        </div>
      </div>

      <PhotoLightbox photos={photos} index={open} onClose={() => setOpen(null)} onNav={setOpen} />
    </div>
  );
}
