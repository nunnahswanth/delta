import { Shell } from "@/components/nulo/Shell";
import { DiffTool } from "@/components/DiffTool";

export default function Page() {
  return (
    <Shell app="Diff" repo="nulo-diff" tagline="Text and JSON diff">
      <DiffTool />
    </Shell>
  );
}
