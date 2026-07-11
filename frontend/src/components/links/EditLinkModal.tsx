import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { editLinkFormSchema, EditLinkFormValues } from "../../lib/validators";
import { updateLink } from "../../api/links.api";
import { useToast } from "../../hooks/useToast";
import { getApiErrorMessage } from "../../api/client";
import { Link } from "../../types";

interface EditLinkModalProps {
  isOpen: boolean;
  link: Link | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function EditLinkModal({
  isOpen,
  link,
  onClose,
  onUpdated,
}: EditLinkModalProps) {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditLinkFormValues>({
    resolver: zodResolver(editLinkFormSchema),
  });

  useEffect(() => {
    if (link) {
      reset({
        title: link.title,
        originalUrl: link.originalUrl,
        expiresAt: link.expiresAt ? link.expiresAt.slice(0, 10) : "",
      });
    }
  }, [link, reset]);

  async function onSubmit(values: EditLinkFormValues) {
    if (!link) return;
    try {
      await updateLink(link.id, {
        title: values.title,
        originalUrl: values.originalUrl,
        expiresAt: values.expiresAt
          ? new Date(values.expiresAt).toISOString()
          : null,
      });
      showToast("Link updated");
      onUpdated();
      onClose();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit link">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          id="edit-title"
          label="Title"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          id="edit-originalUrl"
          label="Original URL"
          error={errors.originalUrl?.message}
          {...register("originalUrl")}
        />
        <Input
          id="edit-expiresAt"
          type="date"
          label="Expiry date (optional)"
          error={errors.expiresAt?.message}
          {...register("expiresAt")}
        />
        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
