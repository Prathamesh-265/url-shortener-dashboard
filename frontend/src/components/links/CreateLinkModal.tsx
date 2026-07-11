import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "../ui/Modal";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import {
  createLinkFormSchema,
  CreateLinkFormValues,
} from "../../lib/validators";
import { createLink } from "../../api/links.api";
import { useToast } from "../../hooks/useToast";
import { getApiErrorMessage } from "../../api/client";

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateLinkModal({
  isOpen,
  onClose,
  onCreated,
}: CreateLinkModalProps) {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateLinkFormValues>({
    resolver: zodResolver(createLinkFormSchema),
  });

  async function onSubmit(values: CreateLinkFormValues) {
    try {
      await createLink({
        title: values.title,
        originalUrl: values.originalUrl,
        customAlias: values.customAlias || undefined,
        expiresAt: values.expiresAt
          ? new Date(values.expiresAt).toISOString()
          : null,
      });
      showToast("Short link created");
      reset();
      onCreated();
      onClose();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  }

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create short link">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          id="title"
          label="Title"
          placeholder="Spring campaign landing page"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          id="originalUrl"
          label="Original URL"
          placeholder="https://example.com/campaign"
          error={errors.originalUrl?.message}
          {...register("originalUrl")}
        />
        <Input
          id="customAlias"
          label="Custom alias (optional)"
          placeholder="spring-2026"
          hint="3-32 characters: letters, numbers, - or _"
          error={errors.customAlias?.message}
          {...register("customAlias")}
        />
        <Input
          id="expiresAt"
          type="date"
          label="Expiry date (optional)"
          error={errors.expiresAt?.message}
          {...register("expiresAt")}
        />
        <div className="mt-1 flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Create link
          </Button>
        </div>
      </form>
    </Modal>
  );
}
