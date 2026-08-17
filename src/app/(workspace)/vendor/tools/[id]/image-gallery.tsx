"use client";

import { ImageIcon, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";

import {
  deleteToolImageAction,
  setMainToolImageAction,
  uploadToolImageAction,
} from "@/app/(workspace)/vendor/tools/[id]/images/actions";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState } from "@/components/ui/empty-state";
import { ToolImage } from "@/components/tools/tool-image";
import type { ToolImage as ToolImageRecord } from "@/features/tool-images/api";
import { en } from "@/i18n/messages/en";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImageGallery({
  images,
  toolId,
  toolTitle,
}: {
  images: ToolImageRecord[];
  toolId: string;
  toolTitle: string;
}) {
  const [uploadPending, setUploadPending] = useState(false);
  const [mainPending, setMainPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setMessage(en.tool.images.invalidType);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setMessage(en.tool.images.invalidSize);
      return;
    }

    setMessage(null);

    const formData = new FormData();
    formData.set("image", file);

    setUploadPending(true);
    void uploadToolImageAction(toolId, formData)
      .then((result) => {
        setMessage(result.ok ? null : result.message);
      })
      .finally(() => {
        setUploadPending(false);
      });
  };

  const handleSetMain = (imageId: string) => {
    setMessage(null);

    setMainPending(true);
    void setMainToolImageAction(toolId, imageId)
      .then((result) => {
        setMessage(result.ok ? null : result.message);
      })
      .finally(() => {
        setMainPending(false);
      });
  };

  const handleDelete = (imageId: string) => async () => {
    const result = await deleteToolImageAction(toolId, imageId);
    if (!result.ok) setMessage(result.message);
  };

  return (
    <section className="border border-charcoal/25 bg-bone-light">
      <div className="flex items-center justify-between border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
        <h2 className="text-sm font-semibold">{en.tool.images.title}</h2>
        <input
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          className="sr-only"
          onChange={handleUpload}
          ref={inputRef}
          type="file"
        />
        <Button
          disabled={uploadPending}
          onClick={() => inputRef.current?.click()}
          size="sm"
          variant="outline"
        >
          <Upload data-icon="inline-start" />
          {uploadPending ? en.tool.images.uploading : en.tool.images.upload}
        </Button>
      </div>

      <p className="border-b border-charcoal/15 px-4 py-2 text-xs text-muted-foreground">
        {en.tool.images.uploadHint}
      </p>

      {message ? (
        <p className="border-b border-destructive/35 bg-destructive/8 px-4 py-2 text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {uploadPending
          ? en.tool.images.uploading
          : mainPending
            ? "Setting main image…"
            : ""}
      </span>

      {images.length === 0 ? (
        <EmptyState
          description={en.tool.images.emptyDescription}
          icon={<ImageIcon className="size-6" />}
          title={en.tool.images.empty}
        />
      ) : (
        <ul className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => {
            const isMain = image.is_main;

            return (
              <li
                className="border border-charcoal/20 bg-bone"
                key={image.id}
              >
                <ToolImage
                  className="aspect-video w-full"
                  imageId={image.id}
                  name={toolTitle}
                />
                <div className="flex items-center justify-between gap-2 p-2">
                  {isMain ? (
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-forest">
                      {en.tool.images.main}
                    </span>
                  ) : (
                    <Button
                      disabled={mainPending}
                      onClick={() => handleSetMain(image.id)}
                      size="xs"
                      variant="ghost"
                    >
                      {en.tool.images.setMain}
                    </Button>
                  )}
                  <ConfirmButton
                    confirmLabel={en.tool.images.deletePending}
                    onConfirm={handleDelete(image.id)}
                  >
                    <Trash2 data-icon="inline-start" />
                    {en.tool.images.delete}
                  </ConfirmButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {images.length > 0 ? (
        <p className="border-t border-charcoal/15 px-4 py-2 text-xs text-muted-foreground">
          {en.tool.images.oneMainNote}
        </p>
      ) : null}
    </section>
  );
}
