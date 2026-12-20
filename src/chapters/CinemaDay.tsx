import CinemaTicket from "../components/CinemaTicket";
import { useSettings } from "../lib/settings";
import { ChapterHeading } from "./shared";

export default function CinemaDay() {
  const { content } = useSettings();
  return (
    <div className="burgundy-texture relative flex h-full flex-col bg-burgundy">
      {/* film-grain vignette */}
      <div className="vignette-dark pointer-events-none absolute inset-0" />
      <ChapterHeading
        num="05"
        title="Cinema day"
        sub="a ticket from one day."
      />

      <div className="thin-scroll relative flex flex-1 items-start justify-center overflow-y-auto px-5 pb-24 pt-8 sm:px-8 sm:pb-20">
        <CinemaTicket cinema={content.cinema} />
      </div>
    </div>
  );
}
