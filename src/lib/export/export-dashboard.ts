import html2canvas from "html2canvas";

/**
 * Export a dashboard element as a PNG image.
 * Uses the dedicated export image component for a clean, professional layout.
 * @param elementId - The DOM element ID to capture
 * @param fileName - The output file name (without extension)
 */
export async function exportDashboardAsImage(
  elementId: string,
  fileName: string
): Promise<void> {
  const original = document.getElementById(elementId);
  if (!original) {
    throw new Error("Export element not found");
  }

  const canvas = await html2canvas(original, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    width: original.scrollWidth,
    height: original.scrollHeight,
    windowWidth: original.scrollWidth,
    windowHeight: original.scrollHeight,
  });

  const link = document.createElement("a");
  link.download = `${fileName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}