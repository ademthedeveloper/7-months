import ASCIIFlower from "../components/ASCIIFlower";
import { useSettings } from "../lib/settings";

export default function Flower() {
  const { content } = useSettings();
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#040203]">
      <ASCIIFlower message={content.flowerMessage} />
    </div>
  );
}
