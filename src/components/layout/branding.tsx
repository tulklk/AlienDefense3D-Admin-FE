import { Text } from "@/providers/locale-provider";
import Image from "next/image";
export function Branding() {
  return (
    <div className="branding">
      <Image src="/branding/ufo.svg" alt="" width={41} height={41} priority />
      <div>
        <strong>
          ALIENDEFENSE<span>3D</span>
        </strong>
        <small>
          <Text message="GALACTIC COMMAND" />
        </small>
      </div>
    </div>
  );
}
