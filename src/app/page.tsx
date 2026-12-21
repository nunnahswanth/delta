import { Shell } from "@/components/ui/Shell";
import { DiffTool } from "@/components/DiffTool";

export default function Page() {
  return (
    <Shell app="Delta" repo="delta" tagline="Text and JSON diff">
      <DiffTool />
    </Shell>
  );
}
