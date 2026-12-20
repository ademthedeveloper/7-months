import Envelope from "../components/Envelope";
import { useSettings } from "../lib/settings";
import { ChapterHeading } from "./shared";

export default function Letter() {
  const { content } = useSettings();
  return (
    <div className="paper-texture flex h-full flex-col overflow-hidden bg-ivory">
      <div className="shrink-0">
        <ChapterHeading
          num="06"
          title="The letter"
          sub="open when ready."
          light
        />
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center px-5 pb-20 pt-2 sm:px-8">
        <Envelope letter={content.letter} />
      </div>
    </div>
  );
}
