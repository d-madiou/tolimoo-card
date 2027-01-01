import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-600.css";
import { prepareTemplate, renderCard } from "./renderCard";
import { request } from "./api";
import type { Position } from "./photo";
import { card, type Template } from "../templates/card";
import type { Order } from "./orders";

// One portrait page with a single, unmodified JPEG stream. Offsets count bytes.
function pdf(image: Blob, width: number, height: number) {
  const parts: BlobPart[] = [];
  const offsets: number[] = [];
  let length = 0;
  function add(value: string | Blob) {
    const part = typeof value === "string" ? new Blob([value]) : value;
    parts.push(part);
    length += part.size;
  }
  function object(value: string) {
    offsets.push(length);
    add(offsets.length + " 0 obj\n" + value + "\nendobj\n");
  }
  add("%PDF-1.4\n");
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 405 506.25] /Resources << /XObject << /Card 5 0 R >> >> /Contents 4 0 R >>",
  );
  const commands = "q 405 0 0 506.25 0 0 cm /Card Do Q\n";
  object(
    "<< /Length " + commands.length + " >>\nstream\n" + commands + "endstream",
  );
  offsets.push(length);
  add(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`,
  );
  add(image);
  add("\nendstream\nendobj\n");
  const start = length;
  add("xref\n0 6\n0000000000 65535 f \n");
  offsets.forEach((offset) =>
    add(String(offset).padStart(10, "0") + " 00000 n \n"),
  );
  add("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + start + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}
export async function files(
  order: Order,
  token: string,
  template: Template,
  photo: HTMLCanvasElement,
  position: Position,
) {
  const response = await request("orders/hd", { token, template: template.id });
  const frame = URL.createObjectURL(await response.blob());
  try {
    const loaded = await prepareTemplate({ ...template, frame });
    for (const scale of [2, 1]) {
      const width = card.width * scale,
        height = card.height * scale;
      let canvas: HTMLCanvasElement | undefined;
      try {
        canvas = renderCard(
          loaded,
          order.details,
          photo,
          position,
          { width, height },
          false,
        );
        const image = await new Promise<Blob | null>((resolve) =>
          canvas!.toBlob(resolve, "image/jpeg", 0.96),
        );
        if (
          !image?.size ||
          image.type !== "image/jpeg" ||
          // The card is opaque, so a clear pixel means the canvas was lost.
          // Safari has no isContextLost().
          !canvas.getContext("2d")?.getImageData(0, 0, 1, 1).data[3]
        )
          continue;
        const name = "TolimooCard-" + order.code;
        return {
          image: new File([image], name + ".jpg", { type: image.type }),
          document: new File([pdf(image, width, height)], name + ".pdf", {
            type: "application/pdf",
          }),
          width,
        };
      } catch {
        if (scale === 1) break;
      } finally {
        if (canvas) canvas.width = 0;
      }
    }
    throw Error(
      "Impossible de préparer la carte. Fermez les autres applications et réessayez.",
    );
  } finally {
    URL.revokeObjectURL(frame);
  }
}
